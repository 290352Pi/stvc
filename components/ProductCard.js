'use client';

import { RULES } from '@/lib/calc';

const baht = (n) => '฿' + n.toLocaleString('th-TH');

// การ์ดสินค้า 1 รายการ: ชื่อ ราคา ช่องกรอกจำนวน และข้อความ validation
export default function ProductCard({ product, value, error, onChange }) {
  const inputId = `qty-${product.id}`;
  const step = (d) => {
    const cur = Number(value);
    const base = Number.isFinite(cur) && value !== '' ? cur : 0;
    onChange(product.id, String(Math.max(1, Math.min(RULES.maxQty, base + d))));
  };
  const hasValue = value !== '' && !error;

  return (
    <div className={`rounded-2xl border bg-white p-3 ${error ? 'border-brand' : 'border-amber-100'}`}>
      <div className="flex items-center gap-3">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-cream text-3xl" aria-hidden>
          {product.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-bold">{product.name}</p>
          <p className="truncate text-xs text-stone-500">{product.desc}</p>
          <p className="mt-0.5 font-bold text-brand">{baht(product.price)}</p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-sm text-stone-600">จำนวน</label>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => step(-1)} disabled={!hasValue || Number(value) <= 1}
            aria-label={`ลดจำนวน ${product.name}`}
            className="h-11 w-11 rounded-full border border-amber-200 text-xl font-bold disabled:opacity-30">−</button>
          <input id={inputId} type="number" inputMode="numeric" step="1" placeholder="0"
            value={value} onChange={(e) => onChange(product.id, e.target.value)}
            aria-invalid={!!error} aria-describedby={error ? `${inputId}-err` : undefined}
            className={`h-11 w-16 rounded-xl border bg-white text-center text-base font-bold outline-none focus:ring-2 focus:ring-brand/40 ${error ? 'border-brand' : 'border-amber-200'}`} />
          <button type="button" onClick={() => step(1)} aria-label={`เพิ่มจำนวน ${product.name}`}
            className="h-11 w-11 rounded-full bg-brand text-xl font-bold text-white">+</button>
        </div>
      </div>

      {error && (
        <p id={`${inputId}-err`} role="alert" className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-brand">
          ⚠️ {error}
        </p>
      )}
    </div>
  );
}
