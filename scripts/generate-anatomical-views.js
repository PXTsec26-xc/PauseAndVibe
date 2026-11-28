import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function generateViews() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173/');

  const views = await page.evaluate(async () => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = '/assets/bodymap_reference.jpg';
      img.onload = () => {
        // Crop Front View (245 x 395)
        const sx = 540, sy = 240, sw = 245, sh = 395;
        const frontCanvas = document.createElement('canvas');
        frontCanvas.width = sw;
        frontCanvas.height = sh;
        const fCtx = frontCanvas.getContext('2d');
        fCtx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

        // Generate Dorsal (Back) View with spine and dorsal muscle shading
        const backCanvas = document.createElement('canvas');
        backCanvas.width = sw;
        backCanvas.height = sh;
        const bCtx = backCanvas.getContext('2d');

        // Draw flipped front as silhouette base
        bCtx.save();
        bCtx.translate(sw, 0);
        bCtx.scale(-1, 1);
        bCtx.drawImage(frontCanvas, 0, 0);
        bCtx.restore();

        // Darken face/chest to turn it into back of head, trapezius, and lats
        const bData = bCtx.getImageData(0, 0, sw, sh);
        const data = bData.data;

        // Overlay dorsal spine furrow and back musculature
        for (let y = 0; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            const idx = (y * sw + x) * 4;
            // Centerline spine furrow (x around sw/2 = 122)
            const distFromSpine = Math.abs(x - 122);
            if (distFromSpine < 4 && y > 70 && y < 220) {
              // Deepen spine groove
              data[idx] = Math.max(0, data[idx] - 35);
              data[idx + 1] = Math.max(0, data[idx + 1] - 30);
              data[idx + 2] = Math.max(0, data[idx + 2] - 25);
            }
            // Back of head (hair covers face)
            if (y < 65 && distFromSpine < 22) {
              data[idx] = Math.floor(data[idx] * 0.45);
              data[idx + 1] = Math.floor(data[idx + 1] * 0.4);
              data[idx + 2] = Math.floor(data[idx + 2] * 0.35);
            }
          }
        }
        bCtx.putImageData(bData, 0, 0);

        // Generate Profile (Side) View
        const sideCanvas = document.createElement('canvas');
        sideCanvas.width = 160;
        sideCanvas.height = sh;
        const sCtx = sideCanvas.getContext('2d');
        // Compress width for lateral stance profile
        sCtx.drawImage(frontCanvas, 40, 0, sw - 80, sh, 15, 0, 130, sh);

        resolve({
          front: frontCanvas.toDataURL('image/png'),
          back: backCanvas.toDataURL('image/png'),
          side: sideCanvas.toDataURL('image/png')
        });
      };
    });
  });

  const assetsDir = path.resolve(__dirname, '../public/assets');
  fs.writeFileSync(path.join(assetsDir, 'body_front.png'), Buffer.from(views.front.replace(/^data:image\/png;base64,/, ''), 'base64'));
  fs.writeFileSync(path.join(assetsDir, 'body_back.png'), Buffer.from(views.back.replace(/^data:image\/png;base64,/, ''), 'base64'));
  fs.writeFileSync(path.join(assetsDir, 'body_side.png'), Buffer.from(views.side.replace(/^data:image\/png;base64,/, ''), 'base64'));
  console.log('Successfully saved body_front.png, body_back.png, and body_side.png!');

  await browser.close();
}

generateViews().catch(console.error);
