import { chromium } from 'playwright';

const URL = 'http://127.0.0.1:8080';
const OUT = 'smoke-shots';
const fs = await import('node:fs');
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(URL, { waitUntil: 'networkidle' });
await page.getByText('落魄公主爱烧烤').first().waitFor();
await page.screenshot({ path: `${OUT}/01-menu.png` });
console.log('menu OK');

await page.getByRole('button', { name: /语文森林|语文/ }).first().click();
await page.getByText('部编版二上').waitFor();
await page.screenshot({ path: `${OUT}/02-subject-map.png` });
console.log('subject map OK');

await page.getByRole('button', { name: /小蝌蚪找妈妈/ }).first().click();
await page.getByText(/第 1 \/ 5 题/).waitFor();
await page.screenshot({ path: `${OUT}/03-playing.png` });
await page.locator('button').filter({ hasText: /^[ABCD]/ }).first().click();
await page.getByText(/答对啦|正确答案是/).waitFor();
await page.screenshot({ path: `${OUT}/04-feedback.png` });
console.log('playing OK');

// Inject a fully-collected daily save and test the drag puzzle.
await page.evaluate(() => {
  const today = new Date();
  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const pieces = Object.fromEntries(['chinese', 'math', 'english', 'encyclopedia'].map((id) => [id, { got: true, from: 'l01', ts: Date.now() }]));
  localStorage.setItem('haiziwang_v1', JSON.stringify({
    version: 1,
    progress: { stars: {}, totalQ: 0, rightQ: 0, wrongBank: [] },
    daily: { date, passedKeys: {}, passedCount: 4, pieces, cashEligible: true, cashConfirmed: false, couponIssued: false },
    puzzle: { placed: { chinese: false, math: false, english: false, encyclopedia: false }, assembledAt: null, lastCouponId: null },
    wallet: { cash: 0, bbq: 0 },
    coupons: [], confirmLog: [], history: {},
  }));
});
await page.reload({ waitUntil: 'networkidle' });
await page.getByRole('button', { name: /去拼/ }).first().click();
await page.getByText('拼出烧烤图').waitFor();
await page.screenshot({ path: `${OUT}/05-puzzle-empty.png` });
console.log('puzzle screen OK');

const subjects = [
  ['语文', '左上'],
  ['数学', '右上'],
  ['英语', '左下'],
  ['百科', '右下'],
];
for (const [name, slotLabel] of subjects) {
  const piece = page.locator(`[aria-label*="拖动${name}拼片"]`);
  const slot = page.locator(`[aria-label*="${name}拼图位置：${slotLabel}"]`);
  const pb = await piece.boundingBox();
  const sb = await slot.boundingBox();
  if (!pb || !sb) throw new Error(`missing piece/slot for ${name}`);
  await page.mouse.move(pb.x + pb.width / 2, pb.y + pb.height / 2);
  await page.mouse.down();
  await page.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(350);
}
await page.getByText('烧烤券到手！').waitFor({ timeout: 5000 });
await page.screenshot({ path: `${OUT}/06-puzzle-done.png` });
console.log('puzzle assemble OK');

await page.getByRole('button', { name: /去找爸爸妈妈确认/ }).click();
await page.getByText('我的奖励').waitFor();
await page.screenshot({ path: `${OUT}/07-reward.png` });
console.log('reward OK');

if (errors.length) {
  console.error('PAGE ERRORS:', errors);
  process.exitCode = 1;
} else {
  console.log('NO PAGE ERRORS');
}
await browser.close();
