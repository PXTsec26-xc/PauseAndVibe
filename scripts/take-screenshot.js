import puppeteer from 'puppeteer-core';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function capture() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--hide-scrollbars']
  });

  const page = await browser.newPage();
  
  // 1. Homepage at 1536x1024
  await page.setViewport({ width: 1536, height: 1024, deviceScaleFactor: 1 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise(r => setTimeout(r, 800));

  const destHome1536 = path.resolve(__dirname, '../public/assets/rendered_desktop_1536.png');
  await page.screenshot({ path: destHome1536, clip: { x: 0, y: 0, width: 1536, height: 1024 } });
  console.log('Saved:', destHome1536);

  // 2. Homepage at 1024x682
  await page.setViewport({ width: 1024, height: 682, deviceScaleFactor: 1 });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  const destHomeRef = path.resolve(__dirname, '../public/assets/rendered_ref_ratio.png');
  await page.screenshot({ path: destHomeRef, clip: { x: 0, y: 0, width: 1024, height: 682 } });
  console.log('Saved:', destHomeRef);

  // 3. About Page
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto('http://localhost:5173/about', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  const destAbout = path.resolve(__dirname, '../public/assets/page_about.png');
  await page.screenshot({ path: destAbout, fullPage: false });
  console.log('Saved:', destAbout);

  // 4. Services Page (Chakra Healing)
  await page.goto('http://localhost:5173/services/chakra-healing', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  const destChakraService = path.resolve(__dirname, '../public/assets/page_services_chakra.png');
  await page.screenshot({ path: destChakraService, fullPage: false });
  console.log('Saved:', destChakraService);

  // 5. Explore Body Map
  await page.goto('http://localhost:5173/explore/emotional-body-map', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  const destBodyMap = path.resolve(__dirname, '../public/assets/page_explore_bodymap.png');
  await page.screenshot({ path: destBodyMap, fullPage: false });
  console.log('Saved:', destBodyMap);

  // 6. Sound Library
  await page.goto('http://localhost:5173/explore/sound-library', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  const destSound = path.resolve(__dirname, '../public/assets/page_explore_sound.png');
  await page.screenshot({ path: destSound, fullPage: false });
  console.log('Saved:', destSound);

  // 7. Awareness Page
  await page.goto('http://localhost:5173/awareness', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  const destAwareness = path.resolve(__dirname, '../public/assets/page_awareness.png');
  await page.screenshot({ path: destAwareness, fullPage: false });
  console.log('Saved:', destAwareness);

  // 8. Contact Page
  await page.goto('http://localhost:5173/contact', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  const destContact = path.resolve(__dirname, '../public/assets/page_contact.png');
  await page.screenshot({ path: destContact, fullPage: false });
  console.log('Saved:', destContact);

  // 9. Mobile View on Homepage
  await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  const destMobile = path.resolve(__dirname, '../public/assets/rendered_mobile.png');
  await page.screenshot({ path: destMobile, clip: { x: 0, y: 0, width: 375, height: 812 } });
  console.log('Saved:', destMobile);

  await browser.close();
  console.log('All page screenshots captured successfully!');
}

capture().catch(err => {
  console.error('Capture error:', err);
  process.exit(1);
});
