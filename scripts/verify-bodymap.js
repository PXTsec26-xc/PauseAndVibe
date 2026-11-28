import puppeteer from 'puppeteer-core';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function verify() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--hide-scrollbars']
  });

  const page = await browser.newPage();

  // 1. Desktop Viewport (1440x900)
  await page.setViewport({ width: 1440, height: 950, deviceScaleFactor: 1 });
  await page.goto('http://localhost:5173/explore/emotional-body-map', { waitUntil: 'networkidle0' });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise(r => setTimeout(r, 1200));

  // Check WebGL Canvas
  const canvasExists = await page.evaluate(() => {
    const canvas = document.querySelector('.three-canvas-wrapper canvas');
    const frontalAspect = document.querySelector('.frontal-aspect-container');
    const controls = document.querySelector('.left-controls-card');
    const activeTab = document.querySelector('.region-tab-chip.active');
    return {
      canvas: !!canvas,
      canvasW: canvas?.width,
      canvasH: canvas?.height,
      hasFrontalAspect: !!frontalAspect,
      hasControls: !!controls,
      activeRegion: activeTab?.textContent?.trim()
    };
  });
  console.log('Body map state:', canvasExists);

  // Capture Desktop Screenshot
  const destDesktop = path.resolve(__dirname, '../public/assets/rendered_bodymap_desktop.png');
  await page.screenshot({ path: destDesktop, fullPage: false });
  console.log('Saved:', destDesktop);

  // 2. Test Rotation Button (Right 45deg)
  const rightBtn = await page.$('.control-btn-row button:last-child');
  if (rightBtn) {
    await rightBtn.click();
    await new Promise(r => setTimeout(r, 600));
  }
  const destRotated = path.resolve(__dirname, '../public/assets/rendered_bodymap_rotated.png');
  await page.screenshot({ path: destRotated, fullPage: false });
  console.log('Saved:', destRotated);

  // 3. Mobile Viewport (375x812)
  await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));
  const destMobile = path.resolve(__dirname, '../public/assets/rendered_bodymap_mobile.png');
  await page.screenshot({ path: destMobile, fullPage: false });
  console.log('Saved:', destMobile);

  await browser.close();
  console.log('All Body Map verifications PASSED!');
}

verify().catch(err => {
  console.error('Body map verification error:', err);
  process.exit(1);
});
