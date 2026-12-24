import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const EXE = process.env.USERPROFILE + '/AppData/Local/ms-playwright/chromium-1259/chrome-win64/chrome.exe';
const URL = 'http://127.0.0.1:5173/';
const OUT = 'D:/remotion/public/azore';
const LAND = { width: 932, height: 430 };
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: EXE });
const context = await browser.newContext({ viewport: LAND, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await context.addInitScript(() => {
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
  try {
    localStorage.clear();
    localStorage.setItem('azore_world_visited', 'true');
    localStorage.setItem('azore_world_wins', '27');
    localStorage.setItem('azore_world_highest_streak', '8');
  } catch {}
});
const page = await context.newPage();
await page.goto(URL, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(900);
await page.mouse.click(LAND.width / 2, LAND.height / 2);
await page.waitForFunction(() => !document.querySelector('.azore-intro'), null, { timeout: 8000 });
await page.waitForSelector('.az-name-input', { timeout: 8000 });
await page.waitForTimeout(900);
await page.screenshot({ path: `${OUT}/mobile-username.png` });
console.log('username screenshot saved');

await page.locator('.az-name-input').fill('Kerwin Noha');
await page.getByRole('button', { name: /Let's Play/ }).click();
await page.waitForFunction(() => !document.querySelector('.az-name-input'), null, { timeout: 8000 });
await page.waitForTimeout(700);
await page.locator('button[aria-label="Open leaderboard"]').click();
await page.waitForSelector('.az-lb-card', { timeout: 8000 });
await page.waitForFunction(() => document.querySelectorAll('.az-lb-row').length > 0, null, { timeout: 8000 });
await page.waitForTimeout(900);
await page.screenshot({ path: `${OUT}/mobile-leaderboard.png` });
const info = await page.evaluate(() => ({
  rows: document.querySelectorAll('.az-lb-row').length,
  podium: [...document.querySelectorAll('.az-lb-pod')].map((p) => p.textContent),
  banner: document.querySelector('.az-lb-rank')?.textContent,
  count: document.querySelector('.az-lb-count')?.textContent,
  note: document.querySelector('.az-lb-note')?.textContent ?? null,
  me: document.querySelector('.az-lb-row.me')?.textContent,
}));
console.log('leaderboard screenshot saved', JSON.stringify(info));
await browser.close();
