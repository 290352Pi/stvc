// ตรรกะคำนวณราคาและส่วนลดทั้งหมด (ฟังก์ชันล้วน ทดสอบได้โดยไม่ต้องมี UI)

export const PRODUCTS = [
  { id: 'cake', name: 'เค้กเนยสด', desc: '1 ปอนด์ หอมเนยแท้', price: 350, emoji: '🎂' },
  { id: 'cookie', name: 'คุกกี้เนย', desc: 'กล่องละ 12 ชิ้น', price: 180, emoji: '🍪' },
  { id: 'panettone', name: 'พานาโทน', desc: 'ผลไม้อบแห้งและอัลมอนด์', price: 420, emoji: '🍞' },
  { id: 'brownie', name: 'บราวนี่ช็อกโกแลต', desc: 'กล่อง 6 ชิ้น', price: 150, emoji: '🍫' },
  { id: 'gift', name: 'ชุดของขวัญปีใหม่', desc: 'เค้ก + คุกกี้ + การ์ด', price: 590, emoji: '🎁' },
];

export const RULES = {
  maxQty: 50,
  deliveryFee: 60,
  freeDeliveryAt: 1500,
  depositAt: 1000,
  depositRate: 0.5,
  coupon: { code: 'STVC2027', amount: 50, minSubtotal: 800 },
};

/** ตรวจสอบค่าที่ผู้ใช้กรอก (string) -> { qty, error } ; ช่องว่าง = ยังไม่สั่ง (ไม่ error) */
export function parseQty(raw) {
  const s = String(raw ?? '').trim();
  if (s === '') return { qty: 0, error: null };
  const n = Number(s);
  if (!Number.isFinite(n)) return { qty: 0, error: 'กรุณากรอกเป็นตัวเลข' };
  if (n < 0) return { qty: 0, error: 'จำนวนต้องไม่ติดลบ' };
  if (n === 0) return { qty: 0, error: 'จำนวนต้องมากกว่า 0 (ลบช่องนี้ออกหากไม่ต้องการสั่ง)' };
  if (!Number.isInteger(n)) return { qty: 0, error: 'จำนวนต้องเป็นจำนวนเต็ม' };
  if (n > RULES.maxQty) return { qty: 0, error: `สั่งได้ไม่เกิน ${RULES.maxQty} ชิ้นต่อรายการ` };
  return { qty: n, error: null };
}

/** ส่วนลดตามยอดรวม: >=1000 ลด 15%, >=500 ลด 10%, อื่น ๆ 0 */
export function tierRate(subtotal) {
  if (subtotal >= 1000) return 0.15;
  if (subtotal >= 500) return 0.1;
  return 0;
}

export function nextTier(subtotal) {
  if (subtotal < 500) return { at: 500, rate: 10 };
  if (subtotal < 1000) return { at: 1000, rate: 15 };
  return null;
}

/**
 * @param {Record<string, number>} qtys  จำนวนที่ผ่านการตรวจสอบแล้ว
 * @param {{ship:'pickup'|'delivery', coupon?:string}} opts
 */
export function calculate(qtys, { ship = 'pickup', coupon = '' } = {}) {
  let subtotal = 0, items = 0;
  for (const p of PRODUCTS) {
    const q = qtys[p.id] || 0;
    subtotal += q * p.price;
    items += q;
  }

  const lines = [];

  // 1) ส่วนลดตามยอดรวม
  const rate = tierRate(subtotal);
  const tierAmt = Math.round(subtotal * rate);
  if (tierAmt > 0) lines.push({ key: 'tier', label: `ยอดรวมถึงเกณฑ์ ลด ${Math.round(rate * 100)}%`, amount: tierAmt });

  // 2) ส่วนลดตามจำนวนชิ้น: คุกกี้เนย 3 กล่องขึ้นไป ลด 10% เฉพาะคุกกี้
  const cookie = PRODUCTS.find((p) => p.id === 'cookie');
  const cookieQty = qtys.cookie || 0;
  const cookieAmt = cookieQty >= 3 ? Math.round(cookieQty * cookie.price * 0.1) : 0;
  if (cookieAmt > 0) lines.push({ key: 'cookie', label: 'คุกกี้เนย 3 กล่องขึ้นไป ลด 10%', amount: cookieAmt });

  // 3) โค้ดส่วนลด (ต้องมียอดขั้นต่ำ)
  const code = coupon.trim().toUpperCase();
  let couponStatus = { ok: null, text: '' };
  let couponAmt = 0;
  if (code) {
    if (code !== RULES.coupon.code) couponStatus = { ok: false, text: 'ไม่พบโค้ดนี้' };
    else if (subtotal < RULES.coupon.minSubtotal)
      couponStatus = { ok: false, text: `ใช้ได้เมื่อยอดซื้อ ≥ ${RULES.coupon.minSubtotal} บาท (ขาดอีก ${RULES.coupon.minSubtotal - subtotal} บาท)` };
    else {
      couponAmt = RULES.coupon.amount;
      couponStatus = { ok: true, text: `ใช้โค้ดสำเร็จ ลด ${couponAmt} บาท` };
      lines.push({ key: 'coupon', label: `โค้ด ${RULES.coupon.code}`, amount: couponAmt });
    }
  }

  const discount = Math.min(subtotal, tierAmt + cookieAmt + couponAmt);
  const afterDiscount = subtotal - discount;

  // 4) ค่าจัดส่ง: ฟรีเมื่อยอดหลังหักส่วนลด >= 1500
  let delivery = 0;
  if (ship === 'delivery' && subtotal > 0) delivery = afterDiscount >= RULES.freeDeliveryAt ? 0 : RULES.deliveryFee;
  const freeDelivery = ship === 'delivery' && subtotal > 0 && delivery === 0;

  const total = afterDiscount + delivery;

  // 5) มัดจำ: ยอดสุทธิ >= 1000 จ่ายมัดจำ 50% ที่เหลือจ่ายวันรับ; น้อยกว่านั้นจ่ายเต็ม
  let mode = 'none', payNow = 0;
  if (total > 0 && total >= RULES.depositAt) { mode = 'deposit'; payNow = Math.ceil(total * RULES.depositRate); }
  else if (total > 0) { mode = 'full'; payNow = total; }

  return { subtotal, items, lines, discount, afterDiscount, delivery, freeDelivery, total, mode, payNow, balance: total - payNow, couponStatus, next: nextTier(subtotal) };
}
