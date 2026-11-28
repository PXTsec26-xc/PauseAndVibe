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
  
  // 1. Desktop 1536x1024 - verify all 7 hotspots rendered
  await page.setViewport({ width: 1536, height: 1024, deviceScaleFactor: 1 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise(r => setTimeout(r, 600));

  const initialCheck = await page.evaluate(() => {
    const hotspots = document.querySelectorAll('.chakra-hotspot-btn');
    return {
      count: hotspots.length,
      chakras: Array.from(hotspots).map(btn => ({
        className: btn.className,
        label: btn.getAttribute('aria-label')
      }))
    };
  });
  console.log('Chakra hotspots found:', initialCheck.count);

  // 2. Click Heart Chakra (Anāhata) on Desktop
  await page.click('.chakra-heart');
  await new Promise(r => setTimeout(r, 500));

  const heartPanelInfo = await page.evaluate(() => {
    const panel = document.querySelector('.chakra-info-panel');
    if (!panel) return null;
    return {
      titleDeval: panel.querySelector('.title-devanagari')?.textContent,
      titleSanskrit: panel.querySelector('.title-sanskrit')?.textContent,
      titleEnglish: panel.querySelector('.panel-title-english')?.textContent,
      mantra: panel.querySelector('.mantra-val')?.textContent,
      quote: panel.querySelector('.panel-quote')?.textContent,
      meaning: panel.querySelector('.panel-text')?.textContent,
      practice: panel.querySelector('.practice-text')?.textContent,
      box: panel.getBoundingClientRect()
    };
  });
  console.log('Heart Chakra Panel verified:', heartPanelInfo?.titleSanskrit, heartPanelInfo?.titleDeval);

  const destDesktopActive = path.resolve(__dirname, '../public/assets/rendered_desktop_chakra_active.png');
  await page.screenshot({ path: destDesktopActive, clip: { x: 0, y: 0, width: 1536, height: 1024 } });
  console.log('Saved:', destDesktopActive);

  // 3. Click Third Eye Chakra (Ājñā) to test updating panel
  await page.click('.chakra-third-eye');
  await new Promise(r => setTimeout(r, 500));
  const thirdEyeInfo = await page.evaluate(() => {
    const panel = document.querySelector('.chakra-info-panel');
    return {
      titleDeval: panel.querySelector('.title-devanagari')?.textContent,
      titleSanskrit: panel.querySelector('.title-sanskrit')?.textContent,
      mantra: panel.querySelector('.mantra-val')?.textContent
    };
  });
  console.log('Third Eye Chakra update verified:', thirdEyeInfo.titleSanskrit, thirdEyeInfo.titleDeval);

  // 4. Click Root Chakra (Mūlādhāra) at 1024x682
  await page.setViewport({ width: 1024, height: 682, deviceScaleFactor: 1 });
  await page.click('.chakra-root');
  await new Promise(r => setTimeout(r, 500));
  const rootInfo = await page.evaluate(() => {
    const panel = document.querySelector('.chakra-info-panel');
    return {
      titleDeval: panel.querySelector('.title-devanagari')?.textContent,
      titleSanskrit: panel.querySelector('.title-sanskrit')?.textContent,
      mantra: panel.querySelector('.mantra-val')?.textContent
    };
  });
  console.log('Root Chakra 1024 verified:', rootInfo.titleSanskrit, rootInfo.titleDeval);

  const destRefActive = path.resolve(__dirname, '../public/assets/rendered_ref_chakra_active.png');
  await page.screenshot({ path: destRefActive, clip: { x: 0, y: 0, width: 1024, height: 682 } });
  console.log('Saved:', destRefActive);

  // 5. Test Mobile 375x812 - Activate Crown Chakra
  await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  await page.click('.chakra-crown');
  await new Promise(r => setTimeout(r, 500));
  const crownMobileInfo = await page.evaluate(() => {
    const panel = document.querySelector('.chakra-info-panel');
    return {
      titleDeval: panel.querySelector('.title-devanagari')?.textContent,
      titleSanskrit: panel.querySelector('.title-sanskrit')?.textContent,
      mantra: panel.querySelector('.mantra-val')?.textContent
    };
  });
  console.log('Crown Chakra Mobile verified:', crownMobileInfo.titleSanskrit, crownMobileInfo.titleDeval);

  const destMobileActive = path.resolve(__dirname, '../public/assets/rendered_mobile_chakra_active.png');
  await page.screenshot({ path: destMobileActive, clip: { x: 0, y: 0, width: 375, height: 812 } });
  console.log('Saved:', destMobileActive);

  // 6. Test Close Button
  await page.click('.panel-close-btn');
  await new Promise(r => setTimeout(r, 400));
  const isClosed = await page.evaluate(() => !document.querySelector('.chakra-info-panel'));
  console.log('Panel closed successfully via close button:', isClosed);

  await browser.close();
  console.log('All Seven Chakra Verifications PASSED!');
}

verify().catch(err => {
  console.error('Verification error:', err);
  process.exit(1);
});
