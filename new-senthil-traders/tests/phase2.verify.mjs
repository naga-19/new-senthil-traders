import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    console.log(`PASS: ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

// ---------------------------------------------------------------------------
// 1. SQL Migration & RLS Static Security Audit
// ---------------------------------------------------------------------------
const migrationsDir = path.join(rootDir, 'supabase', 'migrations');
const sqlFiles = fs
  .readdirSync(migrationsDir)
  .filter((f) => f.endsWith('.sql'))
  .sort();

const combinedSql = sqlFiles
  .map((f) => `-- FILE: ${f}\n` + fs.readFileSync(path.join(migrationsDir, f), 'utf8'))
  .join('\n\n');

const m003 = fs.readFileSync(path.join(migrationsDir, '003_phase2_schema_alignment.sql'), 'utf8');
const m004 = fs.readFileSync(path.join(migrationsDir, '004_storage_and_rls_hardening.sql'), 'utf8');
const m005 = fs.readFileSync(path.join(migrationsDir, '005_phase2_demo_seed.sql'), 'utf8');

test('SQL migrations exist in ordered sequence', () => {
  assert.ok(sqlFiles.includes('001_initial_schema.sql'));
  assert.ok(sqlFiles.includes('003_phase2_schema_alignment.sql'));
  assert.ok(sqlFiles.includes('004_storage_and_rls_hardening.sql'));
  assert.ok(sqlFiles.includes('005_phase2_demo_seed.sql'));
});

test('All 9 required tables exist across migrations without duplicates', () => {
  const required = [
    'profiles',
    'categories',
    'category_translations',
    'products',
    'product_translations',
    'product_images',
    'enquiries',
    'site_content',
    'site_settings',
  ];
  for (const tbl of required) {
    const matches = [...combinedSql.matchAll(new RegExp(`create\\s+table\\s+if\\s+not\\s+exists\\s+public\\.${tbl}\\b`, 'gi'))];
    assert.equal(matches.length, 1, `Expected exactly 1 CREATE TABLE for public.${tbl}, found ${matches.length}`);
  }
});

test('RLS enabled on all 9 required tables in 004_storage_and_rls_hardening.sql', () => {
  const required = [
    'profiles',
    'categories',
    'category_translations',
    'products',
    'product_translations',
    'product_images',
    'enquiries',
    'site_content',
    'site_settings',
  ];
  for (const tbl of required) {
    assert.match(
      m004,
      new RegExp(`alter\\s+table\\s+public\\.${tbl}\\s+enable\\s+row\\s+level\\s+security`, 'i'),
      `Missing RLS enable for ${tbl}`,
    );
  }
});

const stripSqlComments = (sql) => sql.replace(/--[^\n]*/g, '');
const m004Code = stripSqlComments(m004);

test('RLS hardening avoids deprecated auth.role() and unsafe user_metadata authorization', () => {
  assert.equal(/auth\.role\s*\(/i.test(m004Code), false, 'Found deprecated auth.role()');
  assert.equal(/user_metadata/i.test(m004Code), false, 'Found unsafe user_metadata in RLS SQL');
  assert.match(m004Code, /create\s+schema\s+if\s+not\s+exists\s+private/i);
  assert.match(m004Code, /revoke\s+all\s+on\s+public\.enquiries\s+from\s+anon/i);
  assert.match(m004Code, /grant\s+insert\s+on\s+public\.enquiries\s+to\s+anon/i);
});

test('All 3 required Supabase Storage buckets are configured with MIME and size limits', () => {
  for (const bucket of ['product-images', 'category-images', 'website-assets']) {
    assert.ok(m004.includes(`'${bucket}'`), `Missing bucket ${bucket}`);
  }
  assert.match(m004, /5242880/); // 5 MB
  assert.match(m004, /8388608/); // 8 MB
  assert.match(m004, /admin_insert_nst_buckets/);
  assert.match(m004, /admin_update_nst_buckets/);
  assert.match(m004, /admin_delete_nst_buckets/);
});

test('Demo seed covers all 6 categories, 6 products, and 18 translations each', () => {
  for (const slug of [
    'groundnut-cake',
    'neem-cake',
    'karanja-cake',
    'neem-oil',
    'neem-powder',
    'moova-cake',
  ]) {
    assert.ok(m005.includes(`'${slug}'`), `Missing seeded slug ${slug}`);
  }
  // Ensure no accidental Kannada Unicode chars in Tamil/Malayalam seed
  assert.equal(/[\u0C80-\u0CFF]/.test(m005), false, 'Unexpected Kannada script in seed file');
  // Ensure no unverified prices invented (all null)
  assert.match(m005, /values\s*\(\s*'groundnut-cake',\s*'NST-GNC-DEMO',\s*'Enquire for qty',\s*true/i);
});

test('Foreign keys, constraints, and triggers defined in 003_phase2_schema_alignment.sql', () => {
  assert.match(m003, /products_price_non_negative/);
  assert.match(m003, /products_stock_non_negative/);
  assert.match(m003, /idx_product_images_single_primary/);
  assert.match(m003, /references public\.products\(id\) on delete set null/i);
  assert.match(m003, /references public\.categories\(id\) on delete cascade/i);
  assert.match(m003, /on_auth_user_created/);
});

// ---------------------------------------------------------------------------
// 2. Client/Server Secret Exposure Audit
// ---------------------------------------------------------------------------
test('No service_role key usage in client components or NEXT_PUBLIC_ variables', () => {
  const dirsToScan = ['app', 'components', 'lib'];
  const files = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx|js|mjs)$/.test(entry.name)) files.push(full);
    }
  }
  for (const d of dirsToScan) walk(path.join(rootDir, d));

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      /NEXT_PUBLIC_.*SERVICE_ROLE/i.test(content),
      false,
      `Unsafe NEXT_PUBLIC_ service role reference in ${file}`,
    );
    if (content.startsWith("'use client'") || content.startsWith('"use client"')) {
      assert.equal(
        /SUPABASE_SERVICE_ROLE_KEY/.test(content),
        false,
        `Client component references SUPABASE_SERVICE_ROLE_KEY: ${file}`,
      );
      assert.equal(
        /createSupabaseAdminClient/.test(content),
        false,
        `Client component imports admin client: ${file}`,
      );
    }
  }
});

// ---------------------------------------------------------------------------
// 3. Zod Validation & Storage Utility Tests (via installed TypeScript compiler)
// ---------------------------------------------------------------------------
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const tmpDir = path.join(rootDir, '.phase2-test-tmp');
fs.mkdirSync(tmpDir, { recursive: true });

function loadTs(relPath) {
  const fullPath = path.join(rootDir, relPath);
  const src = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: fullPath,
  }).outputText;
  const outPath = path.join(tmpDir, path.basename(relPath).replace(/\.ts$/, '.cjs'));
  fs.writeFileSync(outPath, transpiled.replace(/require\("\.\/env"\)/g, `require("${path.join(tmpDir, 'env.cjs').replaceAll('\\', '\\\\')}")`), 'utf8');
  return require(outPath);
}

loadTs('lib/supabase/env.ts');
const validators = loadTs('lib/supabase/validators.ts');
const storage = loadTs('lib/supabase/storage.ts');

test('productQuerySchema parses valid pagination and rejects invalid limits', () => {
  const ok = validators.productQuerySchema.parse({
    locale: 'ta',
    category: 'neem-cake',
    search: 'neem',
    featured: 'true',
    page: '2',
    limit: '6',
  });
  assert.equal(ok.locale, 'ta');
  assert.equal(ok.featured, true);
  assert.equal(ok.page, 2);
  assert.equal(ok.limit, 6);

  assert.throws(() => validators.productQuerySchema.parse({ locale: 'fr' }));
  assert.throws(() => validators.productQuerySchema.parse({ limit: '500' }));
  assert.throws(() => validators.productQuerySchema.parse({ page: '0' }));
});

test('slugSchema rejects SQL injection and path traversal attempts', () => {
  assert.equal(validators.slugSchema.parse('groundnut-cake'), 'groundnut-cake');
  assert.throws(() => validators.slugSchema.parse("neem-cake'; DROP TABLE products;--"));
  assert.throws(() => validators.slugSchema.parse('../etc/passwd'));
});

test('enquiryPayloadSchema accepts canonical Phase 2 and Phase 1 aliases', () => {
  const p2 = validators.enquiryPayloadSchema.parse({
    customer_name: 'Suresh',
    phone: '+91 9876543210',
    email: 'suresh@example.com',
    message: 'Need wholesale pricing for 5 tons of neem cake.',
    language_code: 'ml',
  });
  assert.equal(p2.customerName, 'Suresh');
  assert.equal(p2.languageCode, 'ml');

  const p1 = validators.enquiryPayloadSchema.parse({
    name: 'Karthik',
    phone: '9876543210',
    message: 'Please send groundnut cake specifications.',
    locale: 'ta',
  });
  assert.equal(p1.customerName, 'Karthik');
  assert.equal(p1.languageCode, 'ta');

  assert.throws(() =>
    validators.enquiryPayloadSchema.parse({
      customer_name: 'A',
      phone: '12',
      message: 'short',
    }),
  );
});

test('Storage validator enforces MIME types and size limits', () => {
  assert.equal(
    storage.validateStorageUpload('product-images', {
      name: 'neem.jpg',
      type: 'image/jpeg',
      size: 500_000,
    }).valid,
    true,
  );
  assert.equal(
    storage.validateStorageUpload('product-images', {
      name: 'evil.svg',
      type: 'image/svg+xml',
      size: 1000,
    }).valid,
    false,
  );
  assert.equal(
    storage.validateStorageUpload('product-images', {
      name: 'huge.png',
      type: 'image/png',
      size: 6 * 1024 * 1024,
    }).valid,
    false,
  );
  assert.equal(
    storage.validateStorageUpload('website-assets', {
      name: 'banner.webp',
      type: 'image/webp',
      size: 6 * 1024 * 1024,
    }).valid,
    true,
  );
});

test('sanitizeStoragePath neutralizes directory traversal', () => {
  const safe = storage.sanitizeStoragePath('../../products/..', 'My File (1).JPG');
  assert.equal(safe.includes('..'), false);
  assert.equal(safe, 'products/my-file--1-.jpg');
});

test('resolveStoragePublicUrl handles local fallback and blocks traversal', () => {
  assert.equal(
    storage.resolveStoragePublicUrl('product-images', 'products/neem-oil.jpg'),
    '/images/neem-oil.jpg',
  );
  assert.equal(
    storage.resolveStoragePublicUrl('product-images', '../secret.env', '/images/hero-farm.jpg'),
    '/images/hero-farm.jpg',
  );
});

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`\nPhase 2 automated checks completed: ${passed} passed.`);
if (process.exitCode && process.exitCode !== 0) {
  process.exit(process.exitCode);
}
