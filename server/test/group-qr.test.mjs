// End-to-end test for Single Group QR (ADMIT N):
// 1-form checkout -> 1 Pass (groupSize=8) -> partial/full gate check-in -> exact footfall -> anti-over-admit race check.
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import assert from 'assert/strict';

const SERVER = new URL('../', import.meta.url);
const imp = (p) => import(new URL(p, SERVER).href);

const mongod = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
const { default: mongoose } = await imp('node_modules/mongoose/index.js');
await mongoose.connect(mongod.getUri());

const { Event } = await imp('src/models/Event.js');
const { Order } = await imp('src/models/Order.js');
const { Pass } = await imp('src/models/Pass.js');
const { LedgerEntry } = await imp('src/models/LedgerEntry.js');
const { ScanLog } = await imp('src/models/ScanLog.js');
await Promise.all([Order.init(), Pass.init(), LedgerEntry.init(), ScanLog.init()]);
const { AdminSettings } = await imp('src/models/AdminSettings.js');
const { createOrder } = await imp('src/controllers/order.controller.js');
const { completeOrderAndIssuePass } = await imp('src/services/ledger.service.js');
const { scanPass, getGateStats } = await imp('src/controllers/gate.controller.js');
const { generateQRToken } = await imp('src/services/qr.service.js');
const { getISTDateString } = await imp('src/utils/date.utils.js');
const { clearConfigCache } = await imp('src/services/configCache.js');

process.env.ALLOW_MOCK_PAYMENTS = '1';

const call = async (fn, req) => {
  let out;
  const res = { status() { return this; }, json(b) { out = b; return this; } };
  await fn({ query: {}, body: {}, user: { _id: new mongoose.Types.ObjectId(), role: 'SUPER_ADMIN', name: 'tester' }, ...req }, res);
  if (!out?.ok) throw new Error(JSON.stringify(out?.error || out));
  return out.data;
};

const today = getISTDateString();
const shift = (n) => { const d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const s = await AdminSettings.getSettings();
s.eventDays = [1, 2, 3].map(d => ({ day: d, date: shift(d - 1), label: `Day ${d}` }));
s.markModified('eventDays');
await s.save();
clearConfigCache();

await Event.create({
  eventId: 'group-fest',
  name: 'Group Fest',
  venue: 'Kolkata',
  basePricePaise: 5000,
  platformFeePaise: 200,
  reentryMode: 'WRISTBAND',
  status: 'ACTIVE',
  onlineSalesEnabled: true
});

let passed = 0;
const t = async (name, fn) => { await fn(); passed++; console.log('  ✔', name); };

console.log('Single Group QR (ADMIT 8)');
let createdOrderId;
let groupPass;
let qrToken;

await t('1-form group order of 8 creates order without email or 8 attendee forms', async () => {
  const data = await call(createOrder, {
    body: {
      eventId: 'group-fest',
      name: 'Sourav Dey',
      phone: '9876543210',
      email: '',
      tierId: 'general',
      isGroupBooking: true,
      passesCount: 8,
      attendees: [{ name: 'Sourav Dey', phone: '9876543210', email: '', groupIndex: 1 }]
    }
  });
  assert.equal(data.passesCount, 8);
  assert.equal(data.amountPaise, 8 * (5000 + 200));
  createdOrderId = data.orderId;
});

await t('settlement issues 1 single Pass with groupSize=8', async () => {
  const settled = await completeOrderAndIssuePass({ orderId: createdOrderId, paymentId: 'TXN-GRP-8' });
  assert.equal(settled.passes.length, 1);
  groupPass = settled.pass;
  assert.equal(groupPass.groupSize, 8);
  assert.equal(groupPass.isGroupPass, true);
  qrToken = generateQRToken(groupPass._id.toString(), groupPass.qrNonce);
});

await t('first gate scan prompts volunteer with 8 of 8 remaining', async () => {
  const res = await call(scanPass, { body: { qrToken, mode: 'ENTRY', gateId: 'Gate 1' } });
  assert.equal(res.result, 'GROUP_CHECKIN_PROMPT');
  assert.equal(res.groupSize, 8);
  assert.equal(res.remaining, 8);
  assert.equal(await ScanLog.countDocuments({ orderId: createdOrderId }), 0);
});

await t('partial admit (5 of 8) logs 5 footfall and leaves 3 remaining', async () => {
  const res = await call(scanPass, { body: { orderId: createdOrderId, mode: 'ENTRY', gateId: 'Gate 1', admitCount: 5 } });
  assert.equal(res.result, 'ENTRY_OK');
  assert.equal(res.admitCount, 5);
  assert.equal(res.remainingAfter, 3);
  assert.equal(await ScanLog.countDocuments({ orderId: createdOrderId, result: 'ENTRY_OK', isFirstEntryOfDay: true }), 5);
});

await t('second gate scan prompts with 3 of 8 remaining', async () => {
  const res = await call(scanPass, { body: { qrToken, mode: 'ENTRY', gateId: 'Gate 2' } });
  assert.equal(res.result, 'GROUP_CHECKIN_PROMPT');
  assert.equal(res.usedToday, 5);
  assert.equal(res.remaining, 3);
});

await t('concurrent scans for remaining 3 admit only once (anti-over-admit)', async () => {
  const [a, b] = await Promise.all([
    call(scanPass, { body: { orderId: createdOrderId, mode: 'ENTRY', gateId: 'Gate 1', admitCount: 3 } }),
    call(scanPass, { body: { orderId: createdOrderId, mode: 'ENTRY', gateId: 'Gate 2', admitCount: 3 } })
  ]);
  const results = [a.result, b.result].sort();
  assert.deepEqual(results, ['ALREADY_USED_TODAY', 'ENTRY_OK']);
  assert.equal(await ScanLog.countDocuments({ orderId: createdOrderId, result: 'ENTRY_OK', isFirstEntryOfDay: true }), 8);
});

await t('gate stats report full 8 footfall and repeat scan is blocked', async () => {
  const stats = await call(getGateStats, {});
  assert.equal(stats.todayFootfall, 8);
  const res = await call(scanPass, { body: { qrToken, mode: 'ENTRY', gateId: 'Gate 1' } });
  assert.equal(res.result, 'ALREADY_USED_TODAY');
});

console.log(`\n${passed} checks passed`);
await mongoose.disconnect();
await mongod.stop();
