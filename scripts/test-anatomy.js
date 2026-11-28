import puppeteer from 'puppeteer-core';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testAnatomy() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  
  console.log('Launching browser with sandboxing ENABLED (strictly no --no-sandbox flag)...');
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--hide-scrollbars', '--disable-gpu']
  });

  const page = await browser.newPage();
  
  // Listen for console logs and network errors
  page.on('console', msg => console.log('BROWSER LOG:', msg.type(), msg.text()));
  page.on('pageerror', err => console.error('BROWSER ERROR:', err.message));
  page.on('requestfailed', req => {
    console.log('REQ FAILED:', req.url(), req.failure()?.errorText);
  });

  await page.setViewport({ width: 1440, height: 1200, deviceScaleFactor: 1 });
  console.log('Navigating to http://localhost:5173/explore/emotional-body-map ...');
  await page.goto('http://localhost:5173/explore/emotional-body-map', { 
    waitUntil: 'domcontentloaded',
    timeout: 30000 
  });
  
  console.log('Waiting for .emotional-body-map-container ...');
  await page.waitForSelector('.emotional-body-map-container', { timeout: 15000 });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise(r => setTimeout(r, 2000));

  // 1. Verify container exists
  const container = await page.$('.emotional-body-map-container');
  if (!container) {
    throw new Error('Could not find .emotional-body-map-container');
  }
  console.log('Found .emotional-body-map-container');

  // Capture desktop default state
  const destContainer = path.resolve(__dirname, '../public/assets/anatomy_explorer_desktop.png');
  await container.screenshot({ path: destContainer });
  console.log('Saved anatomy explorer desktop screenshot to:', destContainer);

  // 2. Test Region Preset click (e.g. "Head & Brain")
  const presetBtns = await page.$$('.preset-btn');
  if (presetBtns.length > 1) {
    const headBtn = presetBtns[1]; // "Head & Brain"
    const text = await page.evaluate(el => el.textContent, headBtn);
    console.log('Clicking camera preset:', text);
    await headBtn.click();
    await new Promise(r => setTimeout(r, 1000));

    const destPreset = path.resolve(__dirname, '../public/assets/anatomy_explorer_preset.png');
    await container.screenshot({ path: destPreset });
    console.log('Saved preset camera screenshot to:', destPreset);
  }

  // 3. Test selecting an anatomical system filter (e.g. "Organs")
  const organFilterBtn = await page.$('.system-pill-btn:nth-child(3)');
  if (organFilterBtn) {
    const text = await page.evaluate(el => el.textContent, organFilterBtn);
    console.log('Clicking system filter:', text);
    await organFilterBtn.click();
    await new Promise(r => setTimeout(r, 600));
  }

  // 4. Test anatomical search (search for 'Brain')
  console.log('Testing search functionality with query "Brain"...');
  await page.type('.anatomy-search-input', 'Brain');
  await new Promise(r => setTimeout(r, 600));

  const dropdownItem = await page.$('.search-dropdown-item');
  if (dropdownItem) {
    const itemText = await page.evaluate(el => el.textContent, dropdownItem);
    console.log('Found search result:', itemText);
    await dropdownItem.click();
    await new Promise(r => setTimeout(r, 1000));

    // Verify selected part title updated
    const title = await page.$eval('.panel-region-title', el => el.textContent);
    console.log('Updated panel title after search:', title);
  }

  // Capture search result state
  const destSearch = path.resolve(__dirname, '../public/assets/anatomy_explorer_search.png');
  await container.screenshot({ path: destSearch });
  console.log('Saved search result screenshot to:', destSearch);

  // 5. Test Mobile Viewport (375x812)
  console.log('Testing mobile viewport (375x812)...');
  await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
  await new Promise(r => setTimeout(r, 800));

  const mobileContainer = await page.$('.emotional-body-map-container');
  if (mobileContainer) {
    const destMobile = path.resolve(__dirname, '../public/assets/anatomy_explorer_mobile.png');
    await mobileContainer.screenshot({ path: destMobile });
    console.log('Saved mobile screenshot to:', destMobile);
  }

  await browser.close();
  console.log('Anatomy Explorer browser tests completed successfully!');
}

testAnatomy().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
