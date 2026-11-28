import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function generate() {
  const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await puppeteer.launch({
    executablePath: edgePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173/');

  const glbBase64 = await page.evaluate(async () => {
    // Import Three.js and GLTFExporter from node_modules via Vite
    const THREE = await import('/node_modules/three/build/three.module.js');
    const { GLTFExporter } = await import('/node_modules/three/examples/jsm/exporters/GLTFExporter.js');

    const root = new THREE.Group();
    root.name = 'HumanMaleBody';

    const skinMaterial = new THREE.MeshStandardMaterial({
      color: 0xc89772,
      roughness: 0.48,
      metalness: 0.06,
      name: 'SkinMaterial'
    });

    const shortsMaterial = new THREE.MeshStandardMaterial({
      color: 0x181e28,
      roughness: 0.75,
      metalness: 0.1,
      name: 'ShortsMaterial'
    });

    const hairMaterial = new THREE.MeshStandardMaterial({
      color: 0x221a15,
      roughness: 0.8,
      metalness: 0.05,
      name: 'HairMaterial'
    });

    // 1. HEAD & NECK
    const headGroup = new THREE.Group();
    headGroup.name = 'HeadRegion';
    headGroup.position.set(0, 1.70, 0);

    const skullGeo = new THREE.SphereGeometry(0.11, 32, 28);
    skullGeo.scale(0.85, 1.05, 0.95);
    const skullMesh = new THREE.Mesh(skullGeo, skinMaterial);
    skullMesh.position.set(0, 0.02, 0);
    headGroup.add(skullMesh);

    const jawGeo = new THREE.CylinderGeometry(0.08, 0.055, 0.09, 24);
    jawGeo.scale(0.88, 1, 0.95);
    const jawMesh = new THREE.Mesh(jawGeo, skinMaterial);
    jawMesh.position.set(0, -0.055, 0.02);
    headGroup.add(jawMesh);

    const hairGeo = new THREE.SphereGeometry(0.113, 24, 20);
    hairGeo.scale(0.88, 0.95, 0.96);
    const hairMesh = new THREE.Mesh(hairGeo, hairMaterial);
    hairMesh.position.set(0, 0.045, -0.01);
    headGroup.add(hairMesh);

    const neckGeo = new THREE.CylinderGeometry(0.065, 0.08, 0.14, 24);
    const neckMesh = new THREE.Mesh(neckGeo, skinMaterial);
    neckMesh.position.set(0, -0.14, -0.01);
    headGroup.add(neckMesh);

    root.add(headGroup);

    // 2. TORSO
    const torsoGroup = new THREE.Group();
    torsoGroup.name = 'TorsoRegion';

    const chestGeo = new THREE.CylinderGeometry(0.20, 0.165, 0.28, 32);
    chestGeo.scale(1.15, 1, 0.72);
    const chestMesh = new THREE.Mesh(chestGeo, skinMaterial);
    chestMesh.position.set(0, 1.38, 0);
    torsoGroup.add(chestMesh);

    const pecGeo = new THREE.SphereGeometry(0.095, 24, 20);
    pecGeo.scale(1.0, 0.75, 0.55);
    const leftPec = new THREE.Mesh(pecGeo, skinMaterial);
    leftPec.position.set(-0.095, 1.39, 0.065);
    torsoGroup.add(leftPec);

    const rightPec = new THREE.Mesh(pecGeo, skinMaterial);
    rightPec.position.set(0.095, 1.39, 0.065);
    torsoGroup.add(rightPec);

    const absGeo = new THREE.CylinderGeometry(0.165, 0.155, 0.24, 32);
    absGeo.scale(1.02, 1, 0.68);
    const absMesh = new THREE.Mesh(absGeo, skinMaterial);
    absMesh.position.set(0, 1.15, 0);
    torsoGroup.add(absMesh);

    for (let row = 0; row < 3; row++) {
      const yPos = 1.23 - row * 0.06;
      const absPackGeo = new THREE.SphereGeometry(0.04, 16, 12);
      absPackGeo.scale(1.1, 0.75, 0.4);

      const leftAb = new THREE.Mesh(absPackGeo, skinMaterial);
      leftAb.position.set(-0.045, yPos, 0.055);
      torsoGroup.add(leftAb);

      const rightAb = new THREE.Mesh(absPackGeo, skinMaterial);
      rightAb.position.set(0.045, yPos, 0.055);
      torsoGroup.add(rightAb);
    }

    const trapGeo = new THREE.CylinderGeometry(0.08, 0.22, 0.12, 24);
    trapGeo.scale(1.18, 1, 0.65);
    const trapMesh = new THREE.Mesh(trapGeo, skinMaterial);
    trapMesh.position.set(0, 1.48, -0.015);
    torsoGroup.add(trapMesh);

    root.add(torsoGroup);

    // 3. PELVIS & SHORTS
    const pelvisGroup = new THREE.Group();
    pelvisGroup.name = 'PelvisRegion';

    const shortsBaseGeo = new THREE.CylinderGeometry(0.158, 0.168, 0.18, 32);
    shortsBaseGeo.scale(1.08, 1, 0.75);
    const shortsBase = new THREE.Mesh(shortsBaseGeo, shortsMaterial);
    shortsBase.position.set(0, 0.96, 0);
    pelvisGroup.add(shortsBase);

    const legShortGeo = new THREE.CylinderGeometry(0.098, 0.092, 0.12, 24);
    legShortGeo.scale(1, 1, 0.92);

    const leftShort = new THREE.Mesh(legShortGeo, shortsMaterial);
    leftShort.position.set(-0.09, 0.85, 0);
    pelvisGroup.add(leftShort);

    const rightShort = new THREE.Mesh(legShortGeo, shortsMaterial);
    rightShort.position.set(0.09, 0.85, 0);
    pelvisGroup.add(rightShort);

    root.add(pelvisGroup);

    // 4. SHOULDERS & ARMS
    const armAngle = 0.30;
    [-1, 1].forEach(side => {
      const armGroup = new THREE.Group();
      armGroup.name = side === -1 ? 'LeftArm' : 'RightArm';
      armGroup.position.set(side * 0.23, 1.44, 0);
      armGroup.rotation.z = -side * armAngle;

      const deltGeo = new THREE.SphereGeometry(0.075, 24, 20);
      deltGeo.scale(0.85, 1.1, 0.9);
      const delt = new THREE.Mesh(deltGeo, skinMaterial);
      armGroup.add(delt);

      const bicepGeo = new THREE.CylinderGeometry(0.058, 0.050, 0.28, 24);
      bicepGeo.scale(1, 1, 0.9);
      const bicep = new THREE.Mesh(bicepGeo, skinMaterial);
      bicep.position.set(0, -0.16, 0);
      armGroup.add(bicep);

      const elbowGeo = new THREE.SphereGeometry(0.048, 16, 16);
      const elbow = new THREE.Mesh(elbowGeo, skinMaterial);
      elbow.position.set(0, -0.30, 0);
      armGroup.add(elbow);

      const forearmGeo = new THREE.CylinderGeometry(0.048, 0.038, 0.26, 24);
      forearmGeo.scale(1, 1, 0.88);
      const forearm = new THREE.Mesh(forearmGeo, skinMaterial);
      forearm.position.set(0, -0.44, 0);
      armGroup.add(forearm);

      const handGeo = new THREE.BoxGeometry(0.042, 0.11, 0.022);
      const hand = new THREE.Mesh(handGeo, skinMaterial);
      hand.position.set(0, -0.61, 0.005);
      armGroup.add(hand);

      root.add(armGroup);
    });

    // 5. LEGS & FEET
    [-1, 1].forEach(side => {
      const legGroup = new THREE.Group();
      legGroup.name = side === -1 ? 'LeftLeg' : 'RightLeg';
      const legX = side * 0.095;
      legGroup.position.set(legX, 0.80, 0);

      const thighGeo = new THREE.CylinderGeometry(0.088, 0.065, 0.38, 28);
      thighGeo.scale(1, 1, 0.95);
      const thigh = new THREE.Mesh(thighGeo, skinMaterial);
      thigh.position.set(0, -0.16, 0);
      legGroup.add(thigh);

      const kneeGeo = new THREE.SphereGeometry(0.060, 20, 18);
      kneeGeo.scale(0.95, 1, 1.05);
      const knee = new THREE.Mesh(kneeGeo, skinMaterial);
      knee.position.set(0, -0.37, 0.008);
      legGroup.add(knee);

      const calfGeo = new THREE.CylinderGeometry(0.062, 0.042, 0.36, 24);
      calfGeo.scale(0.95, 1, 1.05);
      const calf = new THREE.Mesh(calfGeo, skinMaterial);
      calf.position.set(0, -0.56, -0.005);
      legGroup.add(calf);

      const ankleGeo = new THREE.SphereGeometry(0.042, 16, 16);
      const ankle = new THREE.Mesh(ankleGeo, skinMaterial);
      ankle.position.set(0, -0.74, 0);
      legGroup.add(ankle);

      const footGeo = new THREE.BoxGeometry(0.070, 0.045, 0.17);
      const foot = new THREE.Mesh(footGeo, skinMaterial);
      foot.position.set(0, -0.78, 0.045);
      legGroup.add(foot);

      root.add(legGroup);
    });

    // Export using browser native ArrayBuffer / FileReader
    const exporter = new GLTFExporter();
    return new Promise((resolve, reject) => {
      exporter.parse(
        root,
        (gltf) => {
          // gltf is ArrayBuffer
          const bytes = new Uint8Array(gltf);
          let binary = '';
          for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
          }
          resolve(btoa(binary));
        },
        reject,
        { binary: true }
      );
    });
  });

  const modelsDir = path.resolve(__dirname, '../public/models');
  if (!fs.existsSync(modelsDir)) {
    fs.mkdirSync(modelsDir, { recursive: true });
  }
  const destPath = path.join(modelsDir, 'male.glb');
  fs.writeFileSync(destPath, Buffer.from(glbBase64, 'base64'));
  console.log('Successfully saved public/models/male.glb! Size:', fs.statSync(destPath).size, 'bytes');

  await browser.close();
}

generate().catch(err => {
  console.error('Generation error:', err);
  process.exit(1);
});
