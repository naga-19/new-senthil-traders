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
// 1. Phase 4 SQL Migration & Route Coverage Checks
// ---------------------------------------------------------------------------
test('Migration 009 defines all Phase 4 tables, atomic RPCs, and hides cost price via RLS', () => {
  const m009 = fs.readFileSync(
    path.join(rootDir, 'supabase', 'migrations', '009_phase4_variants_pricing_inventory.sql'),
    'utf8',
  );
  for (const tbl of [
    'packaging_types',
    'product_variants',
    'product_prices',
    'product_price_history',
    'inventory',
    'inventory_transactions',
  ]) {
    assert.match(m009, new RegExp(`create table if not exists public\\.${tbl}\\b`, 'i'));
    assert.match(m009, new RegExp(`alter table public\\.${tbl} enable row level security`, 'i'));
  }
  assert.match(m009, /create or replace function public\.record_inventory_transaction/i);
  assert.match(m009, /for update/i); // Row-level lock preventing concurrent stock races
  assert.match(m009, /create or replace function public\.set_variant_price/i);
  assert.match(m009, /price_type in \('retail', 'wholesale', 'bulk', 'discount'\)/i);
  assert.match(m009, /revoke all on public\.inventory from anon/i);
  assert.match(m009, /revoke all on public\.inventory_transactions from anon/i);
});

test('All Phase 4 admin routes and API endpoints exist and enforce requireAdminApi()', () => {
  for (const rel of [
    'app/admin/(protected)/variants/page.tsx',
    'app/admin/(protected)/pricing/page.tsx',
    'app/admin/(protected)/inventory/page.tsx',
    'app/admin/(protected)/reports/page.tsx',
  ]) {
    assert.equal(fs.existsSync(path.join(rootDir, rel)), true, `Missing ${rel}`);
  }

  for (const api of [
    'app/api/admin/variants/route.ts',
    'app/api/admin/variants/[id]/route.ts',
    'app/api/admin/packaging/route.ts',
    'app/api/admin/packaging/[id]/route.ts',
    'app/api/admin/pricing/route.ts',
    'app/api/admin/inventory/transactions/route.ts',
    'app/api/admin/inventory/[variantId]/route.ts',
    'app/api/admin/products/[id]/duplicate/route.ts',
    'app/api/admin/products/import/route.ts',
    'app/api/admin/reports/export/route.ts',
  ]) {
    const content = fs.readFileSync(path.join(rootDir, api), 'utf8');
    assert.ok(content.includes('requireAdminApi()'), `Missing requireAdminApi() in ${api}`);
  }
});

test('Public variants module never queries or exposes cost or min_selling prices', () => {
  const src = fs.readFileSync(path.join(rootDir, 'lib', 'supabase', 'variants.ts'), 'utf8');
  assert.equal(/findPrice\(['"]cost['"]\)/.test(src), false);
  assert.equal(/findPrice\(['"]min_selling['"]\)/.test(src), false);
  assert.equal(/costPrice/.test(src), false);
});

// ---------------------------------------------------------------------------
// 2. Phase 4 Validators & CSV Security Unit Tests
// ---------------------------------------------------------------------------
const tmpDir = path.join(rootDir, '.phase4-test-tmp');
fs.mkdirSync(tmpDir, { recursive: true });

function loadTs(relPath) {
  const src = fs.readFileSync(path.join(rootDir, relPath), 'utf8');
  const out = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const target = path.join(tmpDir, path.basename(relPath).replace(/\.ts$/, '.cjs'));
  fs.writeFileSync(target, out, 'utf8');
  return require(target);
}

const v = loadTs('lib/phase4/validators.ts');
const csv = loadTs('lib/phase4/csv.ts');
const uuid = '11111111-1111-4111-8111-111111111111';

test('packagingTypeSchema validates units, MOQ, and bulk quantity rules', () => {
  const ok = v.packagingTypeSchema.parse({
    name: '50 KG Gunny',
    unit: 'KG',
    net_weight: '50',
    packaging_cost: '25',
    min_order_quantity: '2',
    bulk_order_quantity: '20',
    is_active: true,
  });
  assert.equal(ok.net_weight, 50);
  assert.throws(() =>
    v.packagingTypeSchema.parse({
      name: 'Bad Bulk',
      unit: 'KG',
      net_weight: 50,
      min_order_quantity: 20,
      bulk_order_quantity: 5,
    }),
  );
  assert.throws(() =>
    v.packagingTypeSchema.parse({ name: 'Bad Unit', unit: 'GALLON', net_weight: 5 }),
  );
});

test('inventoryTransactionSchema allows negative only on stock_adjustment and blocks zero', () => {
  assert.equal(
    v.inventoryTransactionSchema.parse({
      variant_id: uuid,
      transaction_type: 'stock_received',
      quantity: '25',
    }).quantity,
    25,
  );
  assert.equal(
    v.inventoryTransactionSchema.parse({
      variant_id: uuid,
      transaction_type: 'stock_adjustment',
      quantity: '-5',
    }).quantity,
    -5,
  );
  assert.throws(() =>
    v.inventoryTransactionSchema.parse({
      variant_id: uuid,
      transaction_type: 'stock_sold',
      quantity: '-5',
    }),
  );
  assert.throws(() =>
    v.inventoryTransactionSchema.parse({
      variant_id: uuid,
      transaction_type: 'stock_received',
      quantity: '0',
    }),
  );
});

test('variantPriceUpdateSchema rejects negative prices', () => {
  assert.equal(
    v.variantPriceUpdateSchema.parse({
      variant_id: uuid,
      price_type: 'wholesale',
      amount: '1850.5',
    }).amount,
    1850.5,
  );
  assert.throws(() =>
    v.variantPriceUpdateSchema.parse({
      variant_id: uuid,
      price_type: 'retail',
      amount: '-10',
    }),
  );
});

test('CSV utilities round-trip quotes/commas and neutralize formula injection', () => {
  const output = csv.buildCsv(
    ['sku', 'name', 'note'],
    [
      ['NST-1', 'Groundnut, 50 KG', '=SUM(A1:A2)'],
      ['NST-2', 'Neem "Pure"', '+CMD|calc'],
    ],
  );
  assert.ok(output.includes(`"'=SUM(A1:A2)"`) === false); // No extra quotes around single-quoted cell
  assert.ok(output.includes(`'=SUM(A1:A2)`));
  assert.ok(output.includes(`'+CMD|calc`));

  const parsed = csv.parseCsv(output);
  assert.equal(parsed.rows.length, 2);
  assert.equal(parsed.rows[0].name, 'Groundnut, 50 KG');
  assert.equal(parsed.rows[1].name, 'Neem "Pure"');
});

test('generateUniqueSku produces clean uppercase SKU strings', () => {
  const sku = csv.generateUniqueSku('Groundnut Cake', '50kg');
  assert.match(sku, /^NST-[A-Z0-9-]+-50KG$/);
});

// ---------------------------------------------------------------------------
// 3. Phase 4 Final Technical Corrections Regression Checks (P4-FIX-001..004)
// ---------------------------------------------------------------------------
test('P4-FIX-001..004 migration 011 enforces RPC-only writes, atomic RPCs, and parent locking', () => {
  const m011 = fs.readFileSync(
    path.join(rootDir, 'supabase', 'migrations', '011_phase4_final_fixes.sql'),
    'utf8',
  );
  // P4-FIX-001: Atomic create_variant_with_inventory
  assert.match(m011, /create or replace function public\.create_variant_with_inventory/i);
  // P4-FIX-002: Direct writes revoked & insert policies dropped
  for (const pol of [
    'inventory_tx_insert_admin',
    'product_price_history_insert_admin',
    'inventory_insert_admin',
    'inventory_update_admin',
    'product_prices_insert_admin',
    'product_prices_update_admin',
    'product_prices_delete_admin',
  ]) {
    assert.match(m011, new RegExp(`drop policy if exists "${pol}"`, 'i'));
  }
  for (const tbl of [
    'inventory_transactions',
    'product_price_history',
    'inventory',
    'product_prices',
  ]) {
    assert.match(
      m011,
      new RegExp(`revoke insert, update, delete, truncate on public\\.${tbl} from public, anon, authenticated`, 'i'),
    );
  }
  // Every SECURITY DEFINER RPC enforces private.is_admin() and empty search_path
  const definerCount = (m011.match(/^\s*security definer\s*$/gim) ?? []).length;
  const searchPathCount = (m011.match(/^\s*set search_path = ''\s*$/gim) ?? []).length;
  const adminCheckCount = (m011.match(/if not \(select private\.is_admin\(\)\) then/gi) ?? []).length;
  assert.equal(definerCount, 6, `Expected 6 SECURITY DEFINER RPCs, found ${definerCount}`);
  assert.equal(searchPathCount, 6, `Expected 6 empty search_path clauses, found ${searchPathCount}`);
  assert.equal(adminCheckCount, 6, `Expected 6 private.is_admin() guards, found ${adminCheckCount}`);
  // P4-FIX-003: Atomic update_variant_with_inventory, update_inventory_settings, delete_variant_safely
  assert.match(m011, /create or replace function public\.update_variant_with_inventory/i);
  assert.match(m011, /create or replace function public\.update_inventory_settings/i);
  assert.match(m011, /create or replace function public\.delete_variant_safely/i);
  // P4-FIX-004: set_variant_price locks parent product_variants row FOR UPDATE
  const priceFnMatch = m011.match(/function public\.set_variant_price[\s\S]*?\$\$;/i);
  assert.ok(priceFnMatch, 'set_variant_price not found in migration 011');
  assert.match(priceFnMatch[0], /from public\.product_variants[\s\S]*?for update/i);
  assert.match(priceFnMatch[0], /Retail price.*must be greater than existing discount price/i);
});

test('Variant and inventory API routes no longer perform unchecked direct mutations', () => {
  const createRoute = fs.readFileSync(
    path.join(rootDir, 'app/api/admin/variants/route.ts'),
    'utf8',
  );
  const updateRoute = fs.readFileSync(
    path.join(rootDir, 'app/api/admin/variants/[id]/route.ts'),
    'utf8',
  );
  const invSettingsRoute = fs.readFileSync(
    path.join(rootDir, 'app/api/admin/inventory/[variantId]/route.ts'),
    'utf8',
  );

  assert.ok(createRoute.includes("rpc('create_variant_with_inventory'"));
  assert.equal(createRoute.includes("from('inventory').insert"), false);

  assert.ok(updateRoute.includes("rpc('update_variant_with_inventory'"));
  assert.ok(updateRoute.includes("rpc('delete_variant_safely'"));
  assert.equal(updateRoute.includes("from('inventory')"), false);

  assert.ok(invSettingsRoute.includes("rpc('update_inventory_settings'"));
  assert.equal(invSettingsRoute.includes("from('inventory')"), false);
});

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`\nPhase 4 automated checks completed: ${passed} passed.`);
if (process.exitCode && process.exitCode !== 0) {
  process.exit(process.exitCode);
}
