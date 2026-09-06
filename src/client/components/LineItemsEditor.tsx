import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { fmtFull } from "./ui";

export interface LineItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
  taxPct: number;
}

interface Props {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
  discount: number;
  onDiscountChange: (v: number) => void;
}

export function calcTotals(items: LineItem[], discount: number) {
  const subtotal = items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.rate) || 0), 0);
  const taxAmount = items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.rate) || 0) * ((Number(i.taxPct) || 0) / 100), 0);
  const discountAmount = subtotal * ((Number(discount) || 0) / 100);
  const total = subtotal + taxAmount - discountAmount;
  return { subtotal, taxAmount, discountAmount, total };
}

export default function LineItemsEditor({ items, onChange, discount, onDiscountChange }: Props) {
  function addItem() {
    onChange([...items, { id: crypto.randomUUID(), description: "", qty: 1, rate: 0, taxPct: 18 }]);
  }

  function removeItem(id: string) {
    onChange(items.filter((i) => i.id !== id));
  }

  function updateItem(id: string, field: string, val: string | number) {
    onChange(items.map((i) => i.id === id ? { ...i, [field]: val } : i));
  }

  const { subtotal, taxAmount, discountAmount, total } = calcTotals(items, discount);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-medium">Line Items</p>
        <button onClick={addItem} className="flex items-center gap-1.5 text-xs text-indigo-600 font-medium hover:underline">
          <Plus size={12} />Add item
        </button>
      </div>

      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
        <div className="grid grid-cols-12 gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 uppercase tracking-wide">
          <div className="col-span-5">Description</div>
          <div className="col-span-2">Qty</div>
          <div className="col-span-2">Rate (₹)</div>
          <div className="col-span-2">GST %</div>
          <div className="col-span-1" />
        </div>

        {items.length === 0 && (
          <div className="px-3 py-4 text-center text-xs text-gray-400">No items yet. Click "Add item" to start.</div>
        )}

        {items.map((item) => (
          <div key={item.id} className="grid grid-cols-12 gap-2 px-3 py-2.5 border-b border-gray-100 dark:border-gray-800 last:border-0 items-center">
            <div className="col-span-5">
              <input
                className="w-full px-2 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-300 focus:border-indigo-400 transition-all"
                placeholder="Service description"
                value={item.description}
                onChange={(e) => updateItem(item.id, "description", e.target.value)}
              />
            </div>
            <div className="col-span-2">
              <input type="number" min="0" className="w-full px-2 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono focus:outline-none focus:ring-1 focus:ring-indigo-300 transition-all" value={item.qty} onChange={(e) => updateItem(item.id, "qty", Math.max(0, Number(e.target.value)))} />
            </div>
            <div className="col-span-2">
              <input type="number" min="0" className="w-full px-2 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono focus:outline-none focus:ring-1 focus:ring-indigo-300 transition-all" value={item.rate} onChange={(e) => updateItem(item.id, "rate", Math.max(0, Number(e.target.value)))} />
            </div>
            <div className="col-span-2">
              <select className="w-full px-2 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-indigo-300 transition-all" value={item.taxPct} onChange={(e) => updateItem(item.id, "taxPct", Number(e.target.value))}>
                {[0, 5, 12, 18, 28].map((t) => <option key={t} value={t}>{t}%</option>)}
              </select>
            </div>
            <div className="col-span-1 flex justify-end">
              <button onClick={() => removeItem(item.id)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-red-500 transition-colors">
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-1.5 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Subtotal</span>
          <span className="font-mono font-semibold">{fmtFull(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">GST</span>
          <span className="font-mono font-semibold">{fmtFull(taxAmount)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-500">Discount</span>
          <div className="flex items-center gap-2">
            <input type="number" min="0" max="100" className="w-16 px-2 py-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded text-xs font-mono text-right focus:outline-none focus:ring-1 focus:ring-indigo-300 transition-all" value={discount} onChange={(e) => onDiscountChange(Math.min(100, Math.max(0, Number(e.target.value) || 0)))} />
            <span className="text-xs text-gray-400">%</span>
            {discountAmount > 0 && <span className="font-mono text-red-500 text-xs">−{fmtFull(discountAmount)}</span>}
          </div>
        </div>
        <div className="flex justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
          <span className="font-semibold">Total</span>
          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 text-base">{fmtFull(total)}</span>
        </div>
      </div>
    </div>
  );
}
