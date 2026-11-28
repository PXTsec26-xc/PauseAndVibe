import puppeteer from 'puppeteer-core';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function captureCard() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--hide-scrollbars']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1200, deviceScaleFactor: 1 });
  await page.goto('http://localhost:5173/explore/emotional-body-map', { waitUntil: 'networkidle0' });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise(r => setTimeout(r, 1500));

  // Screenshot specifically of the container
  const container = await page.$('.emotional-body-map-container');
  if (container) {
    const destContainer = path.resolve(__dirname, '../public/assets/rendered_bodymap_card.png');
    await container.screenshot({ path: destContainer });
    console.log('Saved container card:', destContainer);
  }

  // Also test rotation to 45 deg and screenshot
  const rightBtn = await page.$('.control-btn-row button:last-child');
  if (rightBtn) {
    await rightBtn.click();
    await new Promise(r => setTimeout(r, 600));
    const destRotated = path.resolve(__dirname, '../public/assets/rendered_bodymap_card_rotated.png');
    await container.screenshot({ path: destRotated });
    console.log('Saved rotated card:', destRotated);
  }

  // Mobile screenshot
  await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1200));
  const mobileContainer = await page.$('.emotional-body-map-container');
  if (mobileContainer) {
    const destMobile = path.resolve(__dirname, '../public/assets/rendered_bodymap_mobile_card.png');
    await mobileContainer.screenshot({ path: destMobile });
    console.log('Saved mobile container card:', destMobile);
  }

  await browser.close();
}

captureCard().catch(console.error);
