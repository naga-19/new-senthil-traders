'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, Upload, AlertTriangle, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';

export interface LowStockItem {
  sku: string;
  variant_name: string;
  available_quantity: number;
  reorder_level: number;
  stock_status: 'low_stock' | 'out_of_stock';
}

export default function ReportsClient({ lowStock }: { lowStock: LowStockItem[] }) {
  const router = useRouter();
  const { notify } = useToast();
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{
    imported: number;
    failed: number;
    errors: Array<{ row: number; error: string }>;
  } | null>(null);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) return;
    setImporting(true);
    setResult(null);
    try {
      const fd = new FormData();
      fd.append('file', csvFile);
      const res = await fetch('/api/admin/products/import', { method: 'POST', body: fd });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Import failed.');
      setResult({ imported: j.imported, failed: j.failed, errors: j.errors ?? [] });
      notify(`Imported ${j.imported} product(s).`, j.failed > 0 ? 'info' : 'success');
      setCsvFile(null);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Import failed.', 'error');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* CSV Exports */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { type: 'template', label: 'CSV Import Template', desc: 'Blank column template' },
          { type: 'catalogue', label: 'Product Catalogue', desc: 'EN/TA/ML products & SKUs' },
          { type: 'inventory', label: 'Inventory Report', desc: 'On-hand, reserved & status' },
          { type: 'prices', label: 'Price List', desc: 'All variant price tiers' },
        ].map((exp) => (
          <Card key={exp.type}>
            <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
              <div>
                <FileSpreadsheet className="h-5 w-5 text-forest-700" />
                <h2 className="mt-2 font-display text-base font-bold text-forest-950">
                  {exp.label}
                </h2>
                <p className="text-xs text-muted">{exp.desc}</p>
              </div>
              <a
                href={`/api/admin/reports/export?type=${exp.type}`}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-forest-200 bg-forest-50 px-3 text-xs font-semibold text-forest-900 hover:bg-forest-100"
              >
                <Download className="h-3.5 w-3.5" /> Download CSV
              </a>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* CSV Import */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-forest-700" />
            Bulk Import Products (CSV)
          </CardTitle>
          <CardDescription>
            Max 200 rows / 2 MB per file. Validates SKU/slug uniqueness, category existence,
            non-negative prices, and EN/TA/ML names.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleImport} className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="file"
              accept=".csv,text/csv"
              className="input-field max-w-md py-2 text-xs"
              onChange={(e) => setCsvFile(e.target.files?.[0] ?? null)}
            />
            <Button type="submit" disabled={importing || !csvFile}>
              <Upload className="h-4 w-4" />
              {importing ? 'Importing…' : 'Import CSV'}
            </Button>
          </form>

          {result && (
            <div className="space-y-3 rounded-xl border border-sage-200 bg-sage-50 p-4 text-sm">
              <p className="font-semibold text-forest-950">
                Imported: {result.imported} · Skipped / Failed: {result.failed}
              </p>
              {result.errors.length > 0 && (
                <ul className="max-h-48 list-disc space-y-1 overflow-y-auto pl-5 text-xs text-red-700">
                  {result.errors.map((e, idx) => (
                    <li key={idx}>
                      <strong>Row {e.row}:</strong> {e.error}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Low Stock Report */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            Low Stock &amp; Out-of-Stock Report
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-y border-sage-200 bg-sage-50 text-xs font-semibold uppercase text-muted">
              <tr>
                <th className="p-4">SKU</th>
                <th className="p-4">Variant</th>
                <th className="p-4">Available</th>
                <th className="p-4">Reorder Level</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100">
              {lowStock.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted">
                    All variants are above their reorder levels.
                  </td>
                </tr>
              ) : (
                lowStock.map((item) => (
                  <tr key={item.sku}>
                    <td className="p-4 font-mono text-xs">{item.sku}</td>
                    <td className="p-4 font-semibold text-forest-950">{item.variant_name}</td>
                    <td className="p-4">{item.available_quantity}</td>
                    <td className="p-4 text-muted">{item.reorder_level}</td>
                    <td className="p-4">
                      <Badge variant={item.stock_status === 'out_of_stock' ? 'danger' : 'warning'}>
                        {item.stock_status === 'out_of_stock' ? 'Out of Stock' : 'Low Stock'}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
