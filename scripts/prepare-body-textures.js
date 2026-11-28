import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function prepareTextures() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173/');

  const frontBase64 = await page.evaluate(async () => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = '/assets/bodymap_reference.jpg';
      img.onload = () => {
        // Crop exactly the human body area:
        // Top crown: Y = 246
        // Bottom feet: Y = 624 (feet end cleanly before floor puddle)
        // Left hand: X = 548
        // Right hand: X = 776
        const sx = 546, sy = 246, sw = 232, sh = 378;

        const canvas = document.createElement('canvas');
        canvas.width = sw;
        canvas.height = sh;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

        const imgData = ctx.getImageData(0, 0, sw, sh);
        const data = imgData.data;

        // Flood fill from corners to accurately detect background
        const visited = new Uint8Array(sw * sh);
        const queue = [];

        // Add top, left, right edge pixels
        for (let x = 0; x < sw; x++) {
          queue.push([x, 0]);
          visited[x] = 1;
        }
        for (let y = 0; y < sh; y++) {
          queue.push([0, y]);
          queue.push([sw - 1, y]);
          visited[y * sw] = 1;
          visited[y * sw + sw - 1] = 1;
        }

        // Color check: is it dark navy background?
        function isBackground(idx) {
          const r = data[idx], g = data[idx + 1], b = data[idx + 2];
          // Body skin has warm tones (r > b) or golden/orange/red.
          // Dark shorts have neutral dark grey (r ~ g ~ b).
          // Navy background has b distinctly greater than r and g, or very dark navy.
          if (b > r + 15 && b > g + 8) return true;
          if (r < 35 && g < 45 && b < 85) return true;
          if (b > 60 && r < 40) return true;
          return false;
        }

        let head = 0;
        while (head < queue.length) {
          const [cx, cy] = queue[head++];
          const idx = (cy * sw + cx) * 4;

          if (isBackground(idx)) {
            data[idx + 3] = 0; // Transparent

            // Check 4 neighbors
            const neighbors = [
              [cx + 1, cy],
              [cx - 1, cy],
              [cx, cy + 1],
              [cx, cy - 1]
            ];
            for (const [nx, ny] of neighbors) {
              if (nx >= 0 && nx < sw && ny >= 0 && ny < sh) {
                const nPos = ny * sw + nx;
                if (!visited[nPos]) {
                  visited[nPos] = 1;
                  queue.push([nx, ny]);
                }
              }
            }
          }
        }

        // Clean floor below feet: below y = 370, if not skin colored, make transparent
        for (let y = 368; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            const idx = (y * sw + x) * 4;
            const r = data[idx], g = data[idx+1], b = data[idx+2];
            // Feet are between x: 60..170
            if (x < 65 || x > 170 || (b > r && b > 50)) {
              data[idx + 3] = 0;
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
    });
  });

  const dest = path.resolve(__dirname, '../public/assets/male_front_texture.png');
  fs.writeFileSync(dest, Buffer.from(frontBase64.replace(/^data:image\/png;base64,/, ''), 'base64'));
  console.log('Saved refined public/assets/male_front_texture.png');

  await browser.close();
}

prepareTextures().catch(console.error);
