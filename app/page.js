'use client';

import { useMemo, useState } from 'react';
import ProductCard from '@/components/ProductCard';
import SummaryCard from '@/components/SummaryCard';
import { PRODUCTS, parseQty, calculate } from '@/lib/calc';

const baht = (n) => '฿' + n.toLocaleString('th-TH');
const TITLES = ['① เลือกสินค้า', '② สรุปยอดและส่วนลด', '③ ยืนยันคำสั่งซื้อ'];

export default function Page() {
  const [step, setStep] = useState(0);
  const [raw, setRaw] = useState({});          // ค่าที่ผู้ใช้พิมพ์ (string)
  const [ship, setShip] = useState('pickup');  // pickup | delivery
  const [coupon, setCoupon] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const [order, setOrder] = useState(null);

  // คำนวณแบบเรียลไทม์ทุกครั้งที่ค่าเปลี่ยน
  const parsed = useMemo(() => Object.fromEntries(PRODUCTS.map((p) => [p.id, parseQty(raw[p.id])])), [raw]);
  const qtys = useMemo(() => Object.fromEntries(PRODUCTS.map((p) => [p.id, parsed[p.id].qty])), [parsed]);
  const result = useMemo(() => calculate(qtys, { ship, coupon }), [qtys, ship, coupon]);
  const hasError = PRODUCTS.some((p) => parsed[p.id].error);

  const nameErr = name.trim().length < 2 ? 'กรุณากรอกชื่อผู้จอง' : '';
  const phoneErr = /^0\d{9}$/.test(phone.replace(/[-\s]/g, '')) ? '' : 'เบอร์โทรต้องเป็นตัวเลข 10 หลัก ขึ้นต้นด้วย 0';

  const canNext = step < 2 ? result.items > 0 && !hasError : true;

  function confirm() {
    setTouched(true);
    if (nameErr || phoneErr || result.items === 0) return;
    setOrder({
      id: 'NY' + Date.now().toString().slice(-6),
      name: name.trim(), ship, total: result.total, payNow: result.payNow, balance: result.balance, mode: result.mode,
      status: result.mode === 'deposit' ? 'รอชำระมัดจำ' : 'รอชำระเงิน',
    });
  }
  function reset() {
    setStep(0); setRaw({}); setShip('pickup'); setCoupon(''); setName(''); setPhone(''); setTouched(false); setOrder(null);
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[390px] flex-col bg-cream shadow-xl">
      <header className="bg-gradient-to-br from-brand to-brand2 px-4 pb-4 pt-5 text-white">
        <p className="text-xs opacity-85">🎄 โปรโมชันเทศกาลปีใหม่ 2027</p>
        <h1 className="text-xl font-bold leading-tight">STVC New Year Treats</h1>
        <div className="mt-3 flex gap-1.5" aria-hidden>
          {[0, 1, 2].map((i) => <i key={i} className={`h-1 flex-1 rounded ${i <= step ? 'bg-yellow-300' : 'bg-white/30'}`} />)}
        </div>
      </header>

      <main className="flex-1 space-y-3 px-4 pb-28 pt-4">
        {!order && <h2 className="text-lg font-bold">{TITLES[step]}</h2>}

        {step === 0 && (
          <>
            {PRODUCTS.map((p) => (
              <ProductCard key={p.id} product={p} value={raw[p.id] ?? ''} error={parsed[p.id].error}
                onChange={(id, v) => setRaw((s) => ({ ...s, [id]: v }))} />
            ))}
            {hasError && <p role="alert" className="text-sm text-brand">กรุณาแก้ไขจำนวนที่ไม่ถูกต้องก่อนไปต่อ</p>}
            <div className="rounded-2xl border border-amber-100 bg-white p-4 text-xs text-stone-600">
              <b className="text-sm text-stone-800">เงื่อนไขส่วนลด</b>
              <p className="mt-1">• ยอดรวม ≥ ฿500 ลด 10% / ≥ ฿1,000 ลด 15%</p>
              <p>• คุกกี้เนย 3 กล่องขึ้นไป ลดเพิ่ม 10% เฉพาะคุกกี้</p>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div className="rounded-2xl border border-amber-100 bg-white p-4">
              {result.next ? (
                <>
                  <p className="text-sm font-bold">ซื้อเพิ่มอีก {baht(result.next.at - result.subtotal)} ลด {result.next.rate}%</p>
                  <div className="my-2 h-2 overflow-hidden rounded bg-amber-100">
                    <div className="h-full bg-pine transition-all" style={{ width: `${Math.min(100, (result.subtotal / result.next.at) * 100)}%` }} />
                  </div>
                  <p className="text-xs text-stone-500">{baht(result.subtotal)} / {baht(result.next.at)}</p>
                </>
              ) : <p className="text-sm font-bold">🎉 ได้ส่วนลดสูงสุด 15% แล้ว</p>}
            </div>

            <fieldset className="rounded-2xl border border-amber-100 bg-white p-4">
              <legend className="px-1 text-sm font-bold">วิธีรับสินค้า</legend>
              <div className="grid grid-cols-2 gap-2">
                {[['pickup', 'รับที่จุดจำหน่าย (ฟรี)'], ['delivery', 'จัดส่ง +฿60']].map(([v, t]) => (
                  <button key={v} type="button" onClick={() => setShip(v)} aria-pressed={ship === v}
                    className={`min-h-12 rounded-xl border-2 px-2 text-sm ${ship === v ? 'border-brand bg-red-50 font-bold' : 'border-amber-100'}`}>{t}</button>
                ))}
              </div>
              <p className="mt-2 text-xs text-stone-500">จัดส่งฟรีเมื่อยอดสุทธิก่อนค่าส่ง ≥ ฿1,500</p>
            </fieldset>

            <div className="rounded-2xl border border-amber-100 bg-white p-4">
              <label htmlFor="coupon" className="text-sm font-bold">โค้ดส่วนลด</label>
              <input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="เช่น STVC2027" autoCapitalize="characters"
                className="mt-2 h-12 w-full rounded-xl border border-amber-200 px-3 text-base outline-none focus:ring-2 focus:ring-brand/40" />
              {result.couponStatus.text && (
                <p className={`mt-2 text-xs ${result.couponStatus.ok ? 'text-pine' : 'text-brand'}`}>{result.couponStatus.text}</p>
              )}
            </div>

            <SummaryCard result={result} ship={ship} />
          </>
        )}

        {step === 2 && !order && (
          <>
            <div className="rounded-2xl border border-amber-100 bg-white p-4">
              <label htmlFor="name" className="text-sm font-bold">ชื่อผู้จอง</label>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="ชื่อ-นามสกุล"
                className="mt-1 h-12 w-full rounded-xl border border-amber-200 px-3 text-base outline-none focus:ring-2 focus:ring-brand/40" />
              {touched && nameErr && <p role="alert" className="mt-1 text-xs text-brand">{nameErr}</p>}
              <label htmlFor="phone" className="mt-3 block text-sm font-bold">เบอร์โทร</label>
              <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="0812345678"
                className="mt-1 h-12 w-full rounded-xl border border-amber-200 px-3 text-base outline-none focus:ring-2 focus:ring-brand/40" />
              {touched && phoneErr && <p role="alert" className="mt-1 text-xs text-brand">{phoneErr}</p>}
            </div>
            <SummaryCard result={result} ship={ship} />
          </>
        )}

        {order && (
          <div className="space-y-3 text-center">
            <div className="text-5xl">✅</div>
            <h2 className="text-xl font-bold">รับคำสั่งจองแล้ว</h2>
            <div className="space-y-1 rounded-2xl border-2 border-dashed border-gold bg-white p-4 text-left text-sm">
              <div className="flex justify-between"><span>รหัสคำสั่งซื้อ</span><b>{order.id}</b></div>
              <div className="flex justify-between"><span>ผู้จอง</span><span>{order.name}</span></div>
              <div className="flex justify-between"><span>วิธีรับ</span><span>{order.ship === 'pickup' ? 'รับที่จุดจำหน่าย' : 'จัดส่ง'}</span></div>
              <div className="flex justify-between"><span>สถานะ</span><b className="text-pine">{order.status}</b></div>
              <div className="flex justify-between border-t border-dashed pt-2"><span>ยอดสุทธิ</span><b>{baht(order.total)}</b></div>
              <div className="flex justify-between text-brand"><span>ต้องชำระตอนนี้</span><b>{baht(order.payNow)}</b></div>
              <div className="flex justify-between"><span>คงเหลือวันรับสินค้า</span><b>{baht(order.balance)}</b></div>
            </div>
            <p className="text-xs text-stone-500">ต้นแบบเพื่อการเรียน ยังไม่มีการชำระเงินหรือส่งคำสั่งซื้อจริง</p>
            <button type="button" onClick={reset} className="min-h-12 w-full rounded-2xl bg-brand font-bold text-white">จองรายการใหม่</button>
          </div>
        )}
      </main>

      {!order && (
        <nav className="fixed inset-x-0 bottom-0 z-10 mx-auto flex w-full max-w-[390px] items-center gap-3 border-t border-amber-100 bg-white px-4 py-3">
          <div className="min-w-0 flex-1 text-xs text-stone-500">ยอดสุทธิ<b className="block text-xl text-stone-900">{baht(result.total)}</b></div>
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)}
              className="min-h-12 rounded-2xl border-2 border-brand px-4 font-bold text-brand">ย้อนกลับ</button>
          )}
          <button type="button" disabled={!canNext} onClick={() => (step < 2 ? setStep(step + 1) : confirm())}
            className="min-h-12 rounded-2xl bg-brand px-5 font-bold text-white disabled:opacity-40">
            {step < 2 ? 'ถัดไป' : 'ยืนยันการจอง'}
          </button>
        </nav>
      )}
    </div>
  );
}
