import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function refineAssets() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173/');

  const results = await page.evaluate(async () => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = '/assets/bodymap_reference.jpg';
      img.onload = () => {
        // 1. CROP ENTIRE FRONTAL ASPECT CAPSULE (Head to Toe)
        // In 1024x682 reference image:
        // Capsule X: 828 to 956 (width = 128)
        // Capsule Y: 240 to 586 (height = 346)
        const capX = 828, capY = 240, capW = 128, capH = 346;
        const capCanvas = document.createElement('canvas');
        capCanvas.width = capW;
        capCanvas.height = capH;
        const capCtx = capCanvas.getContext('2d');
        capCtx.drawImage(img, capX, capY, capW, capH, 0, 0, capW, capH);

        // 2. CROP AND FEATHER MAIN BODY (Front)
        // X: 540 to 785 (width = 245)
        // Y: 240 to 635 (height = 395)
        const bodyX = 540, bodyY = 240, bodyW = 245, bodyH = 395;
        const frontCanvas = document.createElement('canvas');
        frontCanvas.width = bodyW;
        frontCanvas.height = bodyH;
        const fCtx = frontCanvas.getContext('2d');
        fCtx.drawImage(img, bodyX, bodyY, bodyW, bodyH, 0, 0, bodyW, bodyH);

        // Feather edges so there is zero rectangular border
        const imgData = fCtx.getImageData(0, 0, bodyW, bodyH);
        const data = imgData.data;

        // Feather top 15px, bottom 15px, left 15px, right 15px
        const margin = 16;
        for (let y = 0; y < bodyH; y++) {
          for (let x = 0; x < bodyW; x++) {
            const idx = (y * bodyW + x) * 4;
            const distLeft = x;
            const distRight = bodyW - 1 - x;
            const distTop = y;
            const distBottom = bodyH - 1 - y;
            const minDist = Math.min(distLeft, distRight, distTop, distBottom);

            if (minDist < margin) {
              const alphaFactor = minDist / margin;
              data[idx + 3] = Math.round(data[idx + 3] * alphaFactor);
            }
          }
        }
        fCtx.putImageData(imgData, 0, 0);

        // 3. CREATE DORSAL (Back) WITH FEATHERING
        const backCanvas = document.createElement('canvas');
        backCanvas.width = bodyW;
        backCanvas.height = bodyH;
        const bCtx = backCanvas.getContext('2d');
        bCtx.save();
        bCtx.translate(bodyW, 0);
        bCtx.scale(-1, 1);
        bCtx.drawImage(frontCanvas, 0, 0);
        bCtx.restore();

        const bData = bCtx.getImageData(0, 0, bodyW, bodyH);
        const bArr = bData.data;
        for (let y = 0; y < bodyH; y++) {
          for (let x = 0; x < bodyW; x++) {
            const idx = (y * bodyW + x) * 4;
            const distFromSpine = Math.abs(x - 122);
            // Spine shading
            if (distFromSpine < 5 && y > 65 && y < 220) {
              bArr[idx] = Math.max(0, bArr[idx] - 30);
              bArr[idx + 1] = Math.max(0, bArr[idx + 1] - 25);
              bArr[idx + 2] = Math.max(0, bArr[idx + 2] - 20);
            }
            // Back of head (hair covers face)
            if (y < 65 && distFromSpine < 22) {
              bArr[idx] = Math.floor(bArr[idx] * 0.45);
              bArr[idx + 1] = Math.floor(bArr[idx + 1] * 0.4);
              bArr[idx + 2] = Math.floor(bArr[idx + 2] * 0.35);
            }
          }
        }
        bCtx.putImageData(bData, 0, 0);

        resolve({
          capsule: capCanvas.toDataURL('image/png'),
          front: frontCanvas.toDataURL('image/png'),
          back: backCanvas.toDataURL('image/png')
        });
      };
    });
  });

  const assetsDir = path.resolve(__dirname, '../public/assets');
  fs.writeFileSync(path.join(assetsDir, 'reference_capsule_crop.png'), Buffer.from(results.capsule.replace(/^data:image\/png;base64,/, ''), 'base64'));
  fs.writeFileSync(path.join(assetsDir, 'body_front.png'), Buffer.from(results.front.replace(/^data:image\/png;base64,/, ''), 'base64'));
  fs.writeFileSync(path.join(assetsDir, 'body_back.png'), Buffer.from(results.back.replace(/^data:image\/png;base64,/, ''), 'base64'));

  console.log('Successfully updated reference_capsule_crop.png, body_front.png, body_back.png with edge feathering!');

  await browser.close();
}

refineAssets().catch(console.error);
