import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const ts = require('typescript');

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
// 1. Required Admin Routes Check
// ---------------------------------------------------------------------------
const requiredPages = [
  'app/admin/login/page.tsx',
  'app/admin/(protected)/dashboard/page.tsx',
  'app/admin/(protected)/products/page.tsx',
  'app/admin/(protected)/products/new/page.tsx',
  'app/admin/(protected)/products/[id]/edit/page.tsx',
  'app/admin/(protected)/categories/page.tsx',
  'app/admin/(protected)/translations/page.tsx',
  'app/admin/(protected)/media/page.tsx',
  'app/admin/(protected)/enquiries/page.tsx',
  'app/admin/(protected)/orders/page.tsx',
  'app/admin/(protected)/content/page.tsx',
  'app/admin/(protected)/settings/page.tsx',
  'app/admin/(protected)/profile/page.tsx',
];

test('All 13 required admin routes exist', () => {
  for (const rel of requiredPages) {
    assert.equal(fs.existsSync(path.join(rootDir, rel)), true, `Missing route file: ${rel}`);
  }
});

// ---------------------------------------------------------------------------
// 2. Server-side Authorization Coverage Audit
// ---------------------------------------------------------------------------
test('Every admin API route (except logout) enforces requireAdminApi()', () => {
  const apiDir = path.join(rootDir, 'app', 'api', 'admin');
  const routeFiles = [];
  function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name === 'route.ts') routeFiles.push(full);
    }
  }
  walk(apiDir);
  assert.ok(routeFiles.length >= 10, `Expected >=10 admin API routes, found ${routeFiles.length}`);

  for (const file of routeFiles) {
    if (file.endsWith(path.join('logout', 'route.ts'))) continue;
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(
      content.includes('requireAdminApi()'),
      `Missing requireAdminApi() in ${path.relative(rootDir, file)}`,
    );
    assert.equal(
      content.includes('createSupabaseAdminClient'),
      false,
      `Admin API route should not bypass RLS with service role: ${file}`,
    );
  }
});

test('Protected admin layout enforces requireAdminPage() and login disables public signup', () => {
  const layout = fs.readFileSync(
    path.join(rootDir, 'app', 'admin', '(protected)', 'layout.tsx'),
    'utf8',
  );
  assert.ok(layout.includes('requireAdminPage()'));

  const loginForm = fs.readFileSync(
    path.join(rootDir, 'components', 'admin', 'LoginForm.tsx'),
    'utf8',
  );
  assert.equal(/\.signUp\s*\(/.test(loginForm), false, 'Public admin signup must never exist');
});

test('Migration 008 defines immutable admin_activity_logs, active check, SEO fields, and enquiry statuses', () => {
  const m008 = fs.readFileSync(
    path.join(rootDir, 'supabase', 'migrations', '008_phase3_admin_audit_and_fields.sql'),
    'utf8',
  );
  assert.match(m008, /create table if not exists public\.admin_activity_logs/i);
  assert.match(m008, /alter table public\.admin_activity_logs enable row level security/i);
  assert.match(m008, /p\.is_active = true/i);
  assert.match(m008, /'in_progress'/);
  assert.match(m008, /'resolved'/);
  assert.match(m008, /seo_title/);
  assert.match(m008, /seo_description/);
  // Audit log must not grant UPDATE or DELETE
  assert.equal(/grant\s+.*(update|delete).*on\s+public\.admin_activity_logs/i.test(m008), false);
});

// ---------------------------------------------------------------------------
// 3. Phase 3 Zod Validator Unit Tests
// ---------------------------------------------------------------------------
const tmpDir = path.join(rootDir, '.phase3-test-tmp');
fs.mkdirSync(tmpDir, { recursive: true });
const validatorsSrc = fs.readFileSync(path.join(rootDir, 'lib', 'admin', 'validators.ts'), 'utf8');
const transpiled = ts.transpileModule(validatorsSrc, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    esModuleInterop: true,
  },
}).outputText;
const outFile = path.join(tmpDir, 'validators.cjs');
fs.writeFileSync(outFile, transpiled, 'utf8');
const v = require(outFile);

const validCatId = '11111111-1111-4111-8111-111111111111';
const validProduct = {
  category_id: validCatId,
  slug: 'groundnut-cake',
  sku: 'NST-001',
  price: '1250.5',
  currency: 'INR',
  unit: 'per 50 kg bag',
  stock_quantity: '25',
  is_active: true,
  is_featured: false,
  translations: {
    en: { name: 'Groundnut Cake', short_description: '', description: '', seo_title: '', seo_description: '' },
    ta: { name: 'நிலக்கடலை புண்ணாக்கு', short_description: '', description: '', seo_title: '', seo_description: '' },
    ml: { name: 'നിലക്കടല പിണ്ണാക്ക്', short_description: '', description: '', seo_title: '', seo_description: '' },
  },
};

test('adminProductInputSchema accepts valid trilingual product and transforms numeric fields', () => {
  const parsed = v.adminProductInputSchema.parse(validProduct);
  assert.equal(parsed.price, 1250.5);
  assert.equal(parsed.stock_quantity, 25);
});

test('adminProductInputSchema rejects negative price, negative stock, bad slug, and missing Tamil name', () => {
  assert.throws(() => v.adminProductInputSchema.parse({ ...validProduct, price: -5 }));
  assert.throws(() => v.adminProductInputSchema.parse({ ...validProduct, stock_quantity: -1 }));
  assert.throws(() => v.adminProductInputSchema.parse({ ...validProduct, slug: 'Bad Slug!' }));
  assert.throws(() =>
    v.adminProductInputSchema.parse({
      ...validProduct,
      translations: { ...validProduct.translations, ta: { name: '' } },
    }),
  );
});

test('adminEnquiryUpdateSchema supports all required workflow statuses and rejects unknown status', () => {
  for (const st of ['new', 'contacted', 'in_progress', 'resolved', 'closed', 'spam']) {
    const out = v.adminEnquiryUpdateSchema.parse({ status: st, internal_notes: 'Called buyer.' });
    assert.equal(out.status, st);
  }
  assert.throws(() => v.adminEnquiryUpdateSchema.parse({ status: 'hacked' }));
});

test('adminOrderUpdateSchema and adminBulkProductStatusSchema validate cleanly', () => {
  assert.equal(v.adminOrderUpdateSchema.parse({ status: 'confirmed' }).status, 'confirmed');
  assert.equal(
    v.adminBulkProductStatusSchema.parse({ ids: [validCatId], is_active: false }).ids.length,
    1,
  );
  assert.throws(() => v.adminBulkProductStatusSchema.parse({ ids: [], is_active: true }));
});

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`\nPhase 3 automated checks completed: ${passed} passed.`);
if (process.exitCode && process.exitCode !== 0) {
  process.exit(process.exitCode);
}
