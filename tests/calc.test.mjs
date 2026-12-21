import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate, parseQty } from '../lib/calc.js';

test('validation: ติดลบ / 0 / ทศนิยม / เกินจำกัด / ว่าง', () => {
  assert.equal(parseQty('-2').error, 'จำนวนต้องไม่ติดลบ');
  assert.match(parseQty('0').error, /มากกว่า 0/);
  assert.match(parseQty('1.5').error, /จำนวนเต็ม/);
  assert.match(parseQty('99').error, /ไม่เกิน/);
  assert.equal(parseQty('').error, null);
  assert.deepEqual(parseQty('3'), { qty: 3, error: null });
});

test('ยอด < 500 ไม่มีส่วนลด จ่ายเต็ม', () => {
  const r = calculate({ cookie: 2 });           // 360
  assert.equal(r.discount, 0); assert.equal(r.total, 360);
  assert.equal(r.mode, 'full'); assert.equal(r.payNow, 360); assert.equal(r.balance, 0);
});

test('ยอด >= 500 ลด 10%', () => {
  const r = calculate({ cake: 2 });             // 700 -> -70
  assert.equal(r.discount, 70); assert.equal(r.total, 630);
});

test('ยอด >= 1000 ลด 15% และมัดจำ 50%', () => {
  const r = calculate({ gift: 2 });             // 1180 -> -177 = 1003
  assert.equal(r.discount, 177); assert.equal(r.total, 1003);
  assert.equal(r.mode, 'deposit'); assert.equal(r.payNow, 502); assert.equal(r.balance, 501);
});

test('คุกกี้ 3 กล่องขึ้นไป ลดเพิ่ม 10% เฉพาะคุกกี้ (ซ้อนกับส่วนลดยอดรวม)', () => {
  const r = calculate({ cookie: 3 });           // 540: tier 54 + cookie 54
  assert.equal(r.discount, 108); assert.equal(r.total, 432);
});

test('โค้ด: ยอดไม่ถึงขั้นต่ำถูกปฏิเสธ, ถึงขั้นต่ำลด 50', () => {
  assert.equal(calculate({ cookie: 2 }, { coupon: 'stvc2027' }).couponStatus.ok, false);
  const r = calculate({ cake: 3 }, { coupon: 'stvc2027' }); // 1050: 157 + 50
  assert.equal(r.couponStatus.ok, true); assert.equal(r.discount, 158 + 50); // round(157.5)=158
  assert.equal(calculate({ cake: 3 }, { coupon: 'XXX' }).couponStatus.ok, false);
});

test('ค่าจัดส่ง: คิด 60 ถ้าหลังลด < 1500, ฟรีถ้า >= 1500, รับเองไม่คิด', () => {
  assert.equal(calculate({ cake: 1 }, { ship: 'delivery' }).delivery, 60);
  assert.equal(calculate({ cake: 1 }, { ship: 'pickup' }).delivery, 0);
  const big = calculate({ gift: 3 }, { ship: 'delivery' }); // 1770-265=1505
  assert.equal(big.delivery, 0); assert.equal(big.freeDelivery, true);
});

test('ตะกร้าว่าง = 0 ทั้งหมด', () => {
  const r = calculate({}, { ship: 'delivery' });
  assert.equal(r.total, 0); assert.equal(r.delivery, 0); assert.equal(r.mode, 'none');
});
