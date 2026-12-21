const baht = (n) => '฿' + n.toLocaleString('th-TH');

function Row({ label, value, className = '' }) {
  return (
    <div className={`flex justify-between gap-3 py-1 text-sm ${className}`}>
      <span className="min-w-0">{label}</span>
      <span className="shrink-0">{value}</span>
    </div>
  );
}

// การ์ดสรุปยอด: ยอดรวม ส่วนลดตามเงื่อนไข ค่าจัดส่ง มัดจำ และยอดคงเหลือ
export default function SummaryCard({ result, ship }) {
  const r = result;
  return (
    <div className="rounded-2xl border border-amber-100 bg-white p-4">
      <Row label={`ยอดสินค้า (${r.items} ชิ้น)`} value={baht(r.subtotal)} />
      {r.lines.length === 0 ? (
        <Row label="ยังไม่มีส่วนลด" value="฿0" className="text-stone-400" />
      ) : (
        r.lines.map((l) => <Row key={l.key} label={l.label} value={`−${baht(l.amount)}`} className="text-pine" />)
      )}
      {ship === 'delivery' && (
        <Row label={<>ค่าจัดส่ง {r.freeDelivery && <span className="ml-1 rounded-full bg-pine/10 px-2 text-xs text-pine">ฟรี</span>}</>} value={baht(r.delivery)} />
      )}
      <div className="mt-2 flex justify-between border-t border-dashed border-amber-200 pt-3 text-lg font-bold">
        <span>ยอดสุทธิ</span><span>{baht(r.total)}</span>
      </div>
      {r.mode === 'deposit' && (
        <>
          <Row label="มัดจำวันนี้ (50%)" value={baht(r.payNow)} className="font-bold text-brand" />
          <Row label="ชำระคงเหลือวันรับสินค้า" value={baht(r.balance)} />
        </>
      )}
      {r.mode === 'full' && (
        <>
          <Row label="ชำระเต็มจำนวน" value={baht(r.payNow)} className="font-bold text-brand" />
          <p className="text-xs text-stone-500">ยอดสุทธิตั้งแต่ ฿1,000 ชำระมัดจำ 50% ได้</p>
        </>
      )}
    </div>
  );
}
