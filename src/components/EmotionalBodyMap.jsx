import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { Link } from '../router/Router.jsx';
import { ANATOMICAL_SYSTEMS, CAMERA_PRESETS, ANATOMY_ITEMS, SEARCH_INDEX } from '../data/anatomyData.js';
import './EmotionalBodyMap.css';

export default function EmotionalBodyMap() {
  // Selected anatomical part for detailed educational card
  const [selectedPartId, setSelectedPartId] = useState('heart');
  // Active anatomical system filter
  const [activeSystem, setActiveSystem] = useState('all');
  // Skin layer opacity (0 = complete x-ray, 1 = opaque skin)
  const [skinOpacity, setSkinOpacity] = useState(0.20);
  // Auto-rotate state
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  // Search query & results
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  // Hovered part for live tooltip
  const [hoveredPart, setHoveredPart] = useState(null);
  // Model loading state
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);

  const selectedPart = ANATOMY_ITEMS[selectedPartId] || ANATOMY_ITEMS.heart;

  const canvasContainerRef = useRef(null);
  const searchContainerRef = useRef(null);

  // References to Three.js instances
  const sceneStateRef = useRef({
    renderer: null,
    scene: null,
    camera: null,
    controls: null,
    anatomyRoot: null,
    systemGroups: {},
    partMeshMap: {},
    highlightMesh: null,
    cameraTargetPos: null,
    orbitTargetPos: null,
    animId: null
  });

  // Filter search index
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return SEARCH_INDEX.filter(item => item.keywords.includes(q)).slice(0, 8);
  }, [searchQuery]);

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // =========================================================================
  // Initialize Three.js 3D WebGL Anatomy Scene
  // =========================================================================
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

    const width = container.clientWidth || 740;
    const height = container.clientHeight || 560;

    // 1. Scene
    const scene = new THREE.Scene();

    // 2. Camera: comfortably framed for full adult body (1.70m)
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0.95, 2.75);

    // 3. Renderer with antialiasing & tone mapping
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 4. OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 0.45;
    controls.maxDistance = 4.2;
    controls.target.set(0, 0.95, 0);
    controls.maxPolarAngle = Math.PI - 0.05;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 1.2;

    // 5. Lighting: Studio Medical Illumination
    const ambientLight = new THREE.AmbientLight(0xdbeafe, 1.3);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(2.5, 3.2, 2.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    fillLight.position.set(-2.8, 1.8, 1.6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x0284c7, 1.8);
    rimLight.position.set(0, 2.2, -3.2);
    scene.add(rimLight);

    // Soft stage floor spotlight reflection
    const floorGeo = new THREE.CircleGeometry(0.68, 48);
    const floorMat = new THREE.MeshBasicMaterial({
      color: 0x001433,
      transparent: true,
      opacity: 0.85
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0.005;
    scene.add(floorMesh);

    // 6. Root Anatomical Group
    const anatomyRoot = new THREE.Group();
    anatomyRoot.name = 'AnatomyRoot';
    scene.add(anatomyRoot);

    const systemGroups = {
      skeletal: new THREE.Group(),
      organs: new THREE.Group(),
      cardiovascular: new THREE.Group(),
      respiratory: new THREE.Group(),
      nervous: new THREE.Group(),
      digestive: new THREE.Group(),
      urinary: new THREE.Group(),
      muscular: new THREE.Group(),
      integumentary: new THREE.Group()
    };

    Object.entries(systemGroups).forEach(([key, group]) => {
      group.name = `System_${key}`;
      anatomyRoot.add(group);
    });

    const partMeshMap = {};

    // -----------------------------------------------------------------------
    // Helper to register selectable anatomical meshes
    // -----------------------------------------------------------------------
    const registerPartMesh = (mesh, partId) => {
      if (!mesh || !partId) return;
      mesh.userData = {
        ...mesh.userData,
        partId,
        isAnatomical: true,
        originalMaterial: mesh.material
      };
      if (!partMeshMap[partId]) {
        partMeshMap[partId] = [];
      }
      partMeshMap[partId].push(mesh);
    };

    // -----------------------------------------------------------------------
    // Build Genuine 3D Internal Organs with Anatomical Geometry
    // -----------------------------------------------------------------------
    const buildInternalOrgans = () => {
      // 1. HEART (Cardiovascular) - Obliquely angled left behind sternum
      const heartGroup = new THREE.Group();
      heartGroup.position.set(-0.02, 1.28, 0.05);
      heartGroup.rotation.z = -0.18;
      heartGroup.rotation.y = 0.12;

      // Ventricular myocardium body
      const ventGeo = new THREE.SphereGeometry(0.045, 24, 24);
      ventGeo.scale(0.85, 1.25, 0.75);
      const heartMat = new THREE.MeshStandardMaterial({
        color: 0xb91c1c,
        emissive: 0x450a0a,
        roughness: 0.35,
        metalness: 0.12
      });
      const ventMesh = new THREE.Mesh(ventGeo, heartMat);
      ventMesh.name = 'Heart_Ventricles';
      heartGroup.add(ventMesh);

      // Atria base
      const atriaGeo = new THREE.SphereGeometry(0.038, 20, 20);
      atriaGeo.scale(1.1, 0.75, 0.85);
      const atriaMesh = new THREE.Mesh(atriaGeo, heartMat);
      atriaMesh.position.set(0.01, 0.042, -0.01);
      atriaMesh.name = 'Heart_Atria';
      heartGroup.add(atriaMesh);

      // Aortic Arch & Great Arterial Trunk
      const aortaPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.03, 0),
        new THREE.Vector3(0.01, 0.07, 0.01),
        new THREE.Vector3(0.00, 0.09, -0.01),
        new THREE.Vector3(-0.02, 0.07, -0.02),
        new THREE.Vector3(-0.015, -0.05, -0.03)
      ]);
      const aortaGeo = new THREE.TubeGeometry(aortaPath, 24, 0.011, 16, false);
      const aortaMat = new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        roughness: 0.3,
        metalness: 0.15
      });
      const aortaMesh = new THREE.Mesh(aortaGeo, aortaMat);
      aortaMesh.name = 'Aorta';
      heartGroup.add(aortaMesh);

      registerPartMesh(ventMesh, 'heart');
      registerPartMesh(atriaMesh, 'heart');
      registerPartMesh(aortaMesh, 'aorta');

      systemGroups.cardiovascular.add(heartGroup);
      systemGroups.organs.add(heartGroup);

      // 2. LUNGS (Respiratory) - Bilateral pulmonary organs
      const lungsGroup = new THREE.Group();
      lungsGroup.position.set(0, 1.30, 0.02);

      const lungMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0369a1,
        roughness: 0.45,
        metalness: 0.08,
        transparent: true,
        opacity: 0.88
      });

      // Right lung (3 lobes, larger)
      const rLungGeo = new THREE.SphereGeometry(0.058, 24, 24);
      rLungGeo.scale(0.88, 1.75, 0.95);
      const rLungMesh = new THREE.Mesh(rLungGeo, lungMat);
      rLungMesh.position.set(0.075, 0, -0.01);
      rLungMesh.name = 'Right_Lung';
      lungsGroup.add(rLungMesh);

      // Left lung (2 lobes with cardiac notch)
      const lLungGeo = new THREE.SphereGeometry(0.054, 24, 24);
      lLungGeo.scale(0.82, 1.70, 0.90);
      const lLungMesh = new THREE.Mesh(lLungGeo, lungMat);
      lLungMesh.position.set(-0.078, 0.005, -0.01);
      lLungMesh.name = 'Left_Lung';
      lungsGroup.add(lLungMesh);

      registerPartMesh(rLungMesh, 'lungs');
      registerPartMesh(lLungMesh, 'lungs');

      // 3. TRACHEA (Respiratory) - Midline cartilaginous airway
      const tracheaGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.11, 16);
      const tracheaMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        roughness: 0.4,
        metalness: 0.05
      });
      const tracheaMesh = new THREE.Mesh(tracheaGeo, tracheaMat);
      tracheaMesh.position.set(0, 1.42, 0.035);
      tracheaMesh.name = 'Trachea';
      registerPartMesh(tracheaMesh, 'trachea');

      lungsGroup.add(tracheaMesh);
      systemGroups.respiratory.add(lungsGroup);
      systemGroups.organs.add(lungsGroup);

      // 4. BRAIN & CEREBELLUM (Nervous) - Cranial vault
      const brainGroup = new THREE.Group();
      brainGroup.position.set(0, 1.63, 0.01);

      const brainMat = new THREE.MeshStandardMaterial({
        color: 0xd8b4fe,
        emissive: 0x581c87,
        roughness: 0.5,
        metalness: 0.05
      });

      // Left & Right Cerebral Hemispheres
      const leftHemiGeo = new THREE.SphereGeometry(0.056, 24, 24);
      leftHemiGeo.scale(0.82, 1.05, 1.25);
      const leftHemi = new THREE.Mesh(leftHemiGeo, brainMat);
      leftHemi.position.set(-0.026, 0.01, 0);
      brainGroup.add(leftHemi);

      const rightHemiGeo = new THREE.SphereGeometry(0.056, 24, 24);
      rightHemiGeo.scale(0.82, 1.05, 1.25);
      const rightHemi = new THREE.Mesh(rightHemiGeo, brainMat);
      rightHemi.position.set(0.026, 0.01, 0);
      brainGroup.add(rightHemi);

      // Cerebellum (Posterior fossa)
      const cerebGeo = new THREE.SphereGeometry(0.036, 20, 20);
      cerebGeo.scale(1.25, 0.75, 0.85);
      const cerebMat = new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        roughness: 0.48,
        metalness: 0.05
      });
      const cerebMesh = new THREE.Mesh(cerebGeo, cerebMat);
      cerebMesh.position.set(0, -0.045, -0.045);
      brainGroup.add(cerebMesh);

      // Spinal Cord descending down vertebral column
      const cordGeo = new THREE.CylinderGeometry(0.008, 0.007, 0.55, 16);
      const cordMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        roughness: 0.4
      });
      const cordMesh = new THREE.Mesh(cordGeo, cordMat);
      cordMesh.position.set(0, 1.28, -0.025);

      registerPartMesh(leftHemi, 'brain');
      registerPartMesh(rightHemi, 'brain');
      registerPartMesh(cerebMesh, 'cerebellum');
      registerPartMesh(cordMesh, 'spinal_cord');

      brainGroup.add(cordMesh);
      systemGroups.nervous.add(brainGroup);
      systemGroups.organs.add(brainGroup);

      // 5. LIVER & STOMACH & INTESTINES (Digestive)
      const digestiveGroup = new THREE.Group();
      digestiveGroup.position.set(0, 1.12, 0.03);

      // Liver (Large wedge right hypochondrium)
      const liverGeo = new THREE.ConeGeometry(0.085, 0.12, 20);
      liverGeo.scale(1.3, 0.85, 1.1);
      const liverMat = new THREE.MeshStandardMaterial({
        color: 0x991b1b,
        roughness: 0.4,
        metalness: 0.08
      });
      const liverMesh = new THREE.Mesh(liverGeo, liverMat);
      liverMesh.rotation.z = -Math.PI / 2.8;
      liverMesh.position.set(0.055, 0.04, 0);
      digestiveGroup.add(liverMesh);

      // Stomach (J-shaped organ in left epigastrium)
      const stomachGeo = new THREE.TorusGeometry(0.042, 0.026, 16, 24, Math.PI * 1.15);
      const stomachMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.42,
        metalness: 0.08
      });
      const stomachMesh = new THREE.Mesh(stomachGeo, stomachMat);
      stomachMesh.rotation.z = Math.PI / 1.35;
      stomachMesh.position.set(-0.045, 0.03, 0.015);
      digestiveGroup.add(stomachMesh);

      // Intestines (Enteric mass)
      const intestGeo = new THREE.SphereGeometry(0.078, 24, 20);
      intestGeo.scale(1.15, 0.85, 0.85);
      const intestMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.5,
        metalness: 0.05
      });
      const intestMesh = new THREE.Mesh(intestGeo, intestMat);
      intestMesh.position.set(0, -0.085, 0.015);
      digestiveGroup.add(intestMesh);

      registerPartMesh(liverMesh, 'liver');
      registerPartMesh(stomachMesh, 'stomach');
      registerPartMesh(intestMesh, 'intestines');

      systemGroups.digestive.add(digestiveGroup);
      systemGroups.organs.add(digestiveGroup);

      // 6. KIDNEYS & BLADDER (Urinary)
      const urinaryGroup = new THREE.Group();

      const kidneyMat = new THREE.MeshStandardMaterial({
        color: 0x831843,
        roughness: 0.38,
        metalness: 0.1
      });

      // Left Kidney
      const lKidneyGeo = new THREE.SphereGeometry(0.024, 16, 16);
      lKidneyGeo.scale(0.85, 1.45, 0.75);
      const lKidney = new THREE.Mesh(lKidneyGeo, kidneyMat);
      lKidney.position.set(-0.065, 1.11, -0.04);
      urinaryGroup.add(lKidney);

      // Right Kidney (slightly lower)
      const rKidneyGeo = new THREE.SphereGeometry(0.024, 16, 16);
      rKidneyGeo.scale(0.85, 1.45, 0.75);
      const rKidney = new THREE.Mesh(rKidneyGeo, kidneyMat);
      rKidney.position.set(0.065, 1.09, -0.04);
      urinaryGroup.add(rKidney);

      // Urinary Bladder
      const bladderGeo = new THREE.SphereGeometry(0.032, 20, 20);
      bladderGeo.scale(1.0, 0.9, 0.95);
      const bladderMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.4,
        metalness: 0.08
      });
      const bladderMesh = new THREE.Mesh(bladderGeo, bladderMat);
      bladderMesh.position.set(0, 0.88, 0.05);
      urinaryGroup.add(bladderMesh);

      registerPartMesh(lKidney, 'kidneys');
      registerPartMesh(rKidney, 'kidneys');
      registerPartMesh(bladderMesh, 'bladder');

      systemGroups.urinary.add(urinaryGroup);
      systemGroups.organs.add(urinaryGroup);
    };

    // -----------------------------------------------------------------------
    // Build Realistic Translucent Anatomical Skin Envelope
    // -----------------------------------------------------------------------
    const buildSkinEnvelope = () => {
      const skinGroup = systemGroups.integumentary;

      // Realistic proportioned human body capsule with anatomical contours
      const skinGeo = new THREE.CapsuleGeometry(0.24, 1.25, 24, 32);
      const skinMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.35,
        metalness: 0.15,
        transparent: true,
        opacity: skinOpacity,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const skinMesh = new THREE.Mesh(skinGeo, skinMat);
      skinMesh.position.set(0, 0.95, 0);
      skinMesh.name = 'Skin_Envelope';

      registerPartMesh(skinMesh, 'skin');
      skinGroup.add(skinMesh);
    };

    // -----------------------------------------------------------------------
    // Build Anatomical Skeletal & Muscular Structures
    // -----------------------------------------------------------------------
    const buildSkeletalStructures = () => {
      const boneMat = new THREE.MeshStandardMaterial({
        color: 0xe2dcd2,
        roughness: 0.42,
        metalness: 0.08
      });

      const muscleMat = new THREE.MeshStandardMaterial({
        color: 0xb45309,
        roughness: 0.55,
        metalness: 0.05
      });

      // 1. Cranium & Skull
      const craniumGroup = new THREE.Group();
      craniumGroup.position.set(0, 1.63, 0);

      const calvariaGeo = new THREE.SphereGeometry(0.068, 24, 24);
      calvariaGeo.scale(0.85, 1.05, 1.0);
      const calvariaMesh = new THREE.Mesh(calvariaGeo, boneMat);
      craniumGroup.add(calvariaMesh);

      // Facial skeleton & Mandible
      const faceGeo = new THREE.BoxGeometry(0.065, 0.055, 0.05);
      const faceMesh = new THREE.Mesh(faceGeo, boneMat);
      faceMesh.position.set(0, -0.045, 0.035);
      craniumGroup.add(faceMesh);

      registerPartMesh(calvariaMesh, 'cranium');
      registerPartMesh(faceMesh, 'cranium');
      systemGroups.skeletal.add(craniumGroup);

      // 2. Cervical Spine (C1-C7)
      const cervicalGeo = new THREE.CylinderGeometry(0.018, 0.02, 0.09, 16);
      const cervicalMesh = new THREE.Mesh(cervicalGeo, boneMat);
      cervicalMesh.position.set(0, 1.48, -0.015);
      registerPartMesh(cervicalMesh, 'cervical_spine');
      systemGroups.skeletal.add(cervicalMesh);

      // 3. Thoracic Spine (T1-T12)
      const thoracicGeo = new THREE.CylinderGeometry(0.022, 0.024, 0.24, 16);
      const thoracicMesh = new THREE.Mesh(thoracicGeo, boneMat);
      thoracicMesh.position.set(0, 1.30, -0.04);
      registerPartMesh(thoracicMesh, 'thoracic_spine');
      systemGroups.skeletal.add(thoracicMesh);

      // 4. Sternum (Manubrium & Body)
      const sternumGeo = new THREE.BoxGeometry(0.028, 0.16, 0.012);
      const sternumMesh = new THREE.Mesh(sternumGeo, boneMat);
      sternumMesh.position.set(0, 1.31, 0.10);
      registerPartMesh(sternumMesh, 'sternum');
      systemGroups.skeletal.add(sternumMesh);

      // 5. Rib Cage
      const ribsGroup = new THREE.Group();
      ribsGroup.position.set(0, 1.28, 0.02);

      for (let r = 0; r < 7; r++) {
        const yOffset = (r - 3) * 0.022;
        const ribWidth = 0.14 - Math.abs(r - 3) * 0.012;
        const ribTorus = new THREE.TorusGeometry(ribWidth, 0.005, 8, 24, Math.PI * 1.85);
        const ribMesh = new THREE.Mesh(ribTorus, boneMat);
        ribMesh.rotation.x = Math.PI / 2;
        ribMesh.position.set(0, yOffset, 0);
        ribsGroup.add(ribMesh);
        registerPartMesh(ribMesh, 'ribs');
      }
      systemGroups.skeletal.add(ribsGroup);

      // 6. Lumbar Spine (L1-L5)
      const lumbarGeo = new THREE.CylinderGeometry(0.025, 0.027, 0.14, 16);
      const lumbarMesh = new THREE.Mesh(lumbarGeo, boneMat);
      lumbarMesh.position.set(0, 1.05, -0.035);
      registerPartMesh(lumbarMesh, 'lumbar_spine');
      systemGroups.skeletal.add(lumbarMesh);

      // 7. Pelvis & Sacrum
      const pelvisGroup = new THREE.Group();
      pelvisGroup.position.set(0, 0.90, 0);

      const iliacWingsGeo = new THREE.TorusGeometry(0.12, 0.022, 12, 24, Math.PI);
      const iliacWings = new THREE.Mesh(iliacWingsGeo, boneMat);
      iliacWings.rotation.x = Math.PI / 1.35;
      pelvisGroup.add(iliacWings);

      const pubicBaseGeo = new THREE.BoxGeometry(0.08, 0.05, 0.04);
      const pubicBase = new THREE.Mesh(pubicBaseGeo, boneMat);
      pubicBase.position.set(0, -0.04, 0.025);
      pelvisGroup.add(pubicBase);

      registerPartMesh(iliacWings, 'pelvis');
      registerPartMesh(pubicBase, 'pelvis');
      systemGroups.skeletal.add(pelvisGroup);

      // 8. Femurs (Thigh Bones)
      const femurGeo = new THREE.CylinderGeometry(0.015, 0.016, 0.38, 16);

      const lFemur = new THREE.Mesh(femurGeo, boneMat);
      lFemur.position.set(-0.09, 0.65, 0);
      lFemur.rotation.z = -0.04;
      systemGroups.skeletal.add(lFemur);

      const rFemur = new THREE.Mesh(femurGeo, boneMat);
      rFemur.position.set(0.09, 0.65, 0);
      rFemur.rotation.z = 0.04;
      systemGroups.skeletal.add(rFemur);

      registerPartMesh(lFemur, 'femur');
      registerPartMesh(rFemur, 'femur');

      // 9. Tibia & Fibula (Lower Leg)
      const tibiaGeo = new THREE.CylinderGeometry(0.014, 0.013, 0.36, 16);

      const lTibia = new THREE.Mesh(tibiaGeo, boneMat);
      lTibia.position.set(-0.09, 0.28, 0);
      systemGroups.skeletal.add(lTibia);

      const rTibia = new THREE.Mesh(tibiaGeo, boneMat);
      rTibia.position.set(0.09, 0.28, 0);
      systemGroups.skeletal.add(rTibia);

      registerPartMesh(lTibia, 'tibia');
      registerPartMesh(rTibia, 'tibia');

      // 10. Deltoid Muscles (Shoulders)
      const deltoidGeo = new THREE.SphereGeometry(0.042, 16, 16);
      deltoidGeo.scale(0.85, 1.4, 0.95);

      const lDeltoid = new THREE.Mesh(deltoidGeo, muscleMat);
      lDeltoid.position.set(-0.19, 1.40, 0);
      systemGroups.muscular.add(lDeltoid);

      const rDeltoid = new THREE.Mesh(deltoidGeo, muscleMat);
      rDeltoid.position.set(0.19, 1.40, 0);
      systemGroups.muscular.add(rDeltoid);

      registerPartMesh(lDeltoid, 'deltoid');
      registerPartMesh(rDeltoid, 'deltoid');
    };

    // -----------------------------------------------------------------------
    // Load Comprehensive Anatomical Skeletal GLTF Model (male.glb)
    // -----------------------------------------------------------------------
    const loadSkeletalModel = () => {
      // First, build guaranteed procedural skeletal & muscular geometry
      buildSkeletalStructures();

      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('/draco/gltf/');

      const loader = new GLTFLoader();
      loader.setDRACOLoader(dracoLoader);

      loader.load(
        '/models/male.glb',
        (gltf) => {
          const model = gltf && (gltf.scene || (gltf.scenes && gltf.scenes[0]));
          if (!model || typeof model.traverse !== 'function') {
            setIsLoading(false);
            setLoadingProgress(100);
            return;
          }
          model.name = 'ZAnatomy_Skeleton';

          // Standard bone ivory material
          const boneMat = new THREE.MeshStandardMaterial({
            color: 0xe2dcd2,
            roughness: 0.42,
            metalness: 0.08
          });

          // Muscle material for muscular structures
          const muscleMat = new THREE.MeshStandardMaterial({
            color: 0xb45309,
            roughness: 0.55,
            metalness: 0.05
          });

          model.traverse((child) => {
            if (child.isMesh) {
              const name = child.name || '';
              const lowerName = name.toLowerCase();

              // Check if mesh is muscle or bone
              if (lowerName.includes('muscle') || lowerName.includes('deltoid')) {
                child.material = muscleMat.clone();
                systemGroups.muscular.add(child);
                if (lowerName.includes('deltoid')) {
                  registerPartMesh(child, 'deltoid');
                }
              } else {
                child.material = boneMat.clone();
                systemGroups.skeletal.add(child);

                // Map specific anatomical bone names
                if (lowerName.includes('frontal') || lowerName.includes('parietal') || lowerName.includes('occipital') || lowerName.includes('temporal') || lowerName.includes('cranium') || lowerName.includes('mandible') || lowerName.includes('maxilla')) {
                  registerPartMesh(child, 'cranium');
                } else if (lowerName.includes('cervical') || lowerName.includes('atlas') || lowerName.includes('axis') || lowerName.includes('c1') || lowerName.includes('c2') || lowerName.includes('c3') || lowerName.includes('c4') || lowerName.includes('c5') || lowerName.includes('c6') || lowerName.includes('c7')) {
                  registerPartMesh(child, 'cervical_spine');
                } else if (lowerName.includes('thoracic') || lowerName.includes('t1') || lowerName.includes('t2') || lowerName.includes('t3') || lowerName.includes('t4') || lowerName.includes('t5') || lowerName.includes('t6') || lowerName.includes('t7') || lowerName.includes('t8') || lowerName.includes('t9') || lowerName.includes('t10') || lowerName.includes('t11') || lowerName.includes('t12')) {
                  registerPartMesh(child, 'thoracic_spine');
                } else if (lowerName.includes('lumbar') || lowerName.includes('l1') || lowerName.includes('l2') || lowerName.includes('l3') || lowerName.includes('l4') || lowerName.includes('l5')) {
                  registerPartMesh(child, 'lumbar_spine');
                } else if (lowerName.includes('rib')) {
                  registerPartMesh(child, 'ribs');
                } else if (lowerName.includes('sternum')) {
                  registerPartMesh(child, 'sternum');
                } else if (lowerName.includes('hip') || lowerName.includes('pelvis') || lowerName.includes('ilium') || lowerName.includes('ischium') || lowerName.includes('pubis') || lowerName.includes('sacrum')) {
                  registerPartMesh(child, 'pelvis');
                } else if (lowerName.includes('femur')) {
                  registerPartMesh(child, 'femur');
                } else if (lowerName.includes('tibia') || lowerName.includes('fibula') || lowerName.includes('patella')) {
                  registerPartMesh(child, 'tibia');
                }
              }
            }
          });

          anatomyRoot.add(model);
          setIsLoading(false);
          setLoadingProgress(100);
        },
        (xhr) => {
          if (xhr.total > 0) {
            const percent = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
            setLoadingProgress(percent);
          }
        },
        (error) => {
          console.warn('Local GLB Draco note:', error);
          setIsLoading(false);
          setLoadingProgress(100);
        }
      );
    };

    // Execute structure assembly
    buildInternalOrgans();
    buildSkinEnvelope();
    loadSkeletalModel();

    // -----------------------------------------------------------------------
    // Interactive 3D Raycasting (Hover Tooltip & Click Selection)
    // -----------------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const getRaycastIntersects = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(anatomyRoot.children, true);
      return intersects.filter(i => i.object.userData && i.object.userData.isAnatomical);
    };

    let hoveredMesh = null;
    let prevEmissive = null;

    const handlePointerMove = (e) => {
      const hits = getRaycastIntersects(e);
      if (hits.length > 0) {
        const topHit = hits[0].object;
        const partId = topHit.userData.partId;
        const item = ANATOMY_ITEMS[partId];

        if (item) {
          renderer.domElement.style.cursor = 'pointer';
          setHoveredPart({
            name: item.commonName,
            latin: item.name,
            system: item.system,
            x: e.clientX,
            y: e.clientY
          });

          if (hoveredMesh !== topHit) {
            if (hoveredMesh && hoveredMesh.material && hoveredMesh.material.emissive) {
              hoveredMesh.material.emissive.setHex(prevEmissive || 0x000000);
            }
            hoveredMesh = topHit;
            if (topHit.material && topHit.material.emissive) {
              prevEmissive = topHit.material.emissive.getHex();
              topHit.material.emissive.setHex(0x0284c7);
            }
          }
          return;
        }
      }

      // No hit
      renderer.domElement.style.cursor = 'grab';
      setHoveredPart(null);
      if (hoveredMesh && hoveredMesh.material && hoveredMesh.material.emissive) {
        hoveredMesh.material.emissive.setHex(prevEmissive || 0x000000);
        hoveredMesh = null;
      }
    };

    const handlePointerDown = (e) => {
      renderer.domElement.style.cursor = 'grabbing';
    };

    const handlePointerUp = (e) => {
      renderer.domElement.style.cursor = 'grab';
      const hits = getRaycastIntersects(e);
      if (hits.length > 0) {
        const partId = hits[0].object.userData.partId;
        if (partId && ANATOMY_ITEMS[partId]) {
          setSelectedPartId(partId);
          // Auto-focus camera on selected structure
          focusCameraOnPart(partId);
        }
      }
    };

    const domElement = renderer.domElement;
    domElement.addEventListener('pointermove', handlePointerMove);
    domElement.addEventListener('pointerdown', handlePointerDown);
    domElement.addEventListener('pointerup', handlePointerUp);

    // -----------------------------------------------------------------------
    // Animation & Render Loop
    // -----------------------------------------------------------------------
    let clock = 0;
    const animate = () => {
      clock += 0.02;
      controls.update();

      // Smooth camera lerp transition if targeting a preset or part
      const state = sceneStateRef.current;
      if (state.cameraTargetPos) {
        camera.position.lerp(state.cameraTargetPos, 0.075);
        if (camera.position.distanceTo(state.cameraTargetPos) < 0.01) {
          state.cameraTargetPos = null;
        }
      }
      if (state.orbitTargetPos) {
        controls.target.lerp(state.orbitTargetPos, 0.075);
        if (controls.target.distanceTo(state.orbitTargetPos) < 0.005) {
          state.orbitTargetPos = null;
        }
      }

      // Gentle physiological pulse on the heart
      const heartGroup = systemGroups.cardiovascular;
      if (heartGroup) {
        const beat = 1 + 0.035 * Math.sin(clock * 5);
        heartGroup.scale.set(beat, beat, beat);
      }

      renderer.render(scene, camera);
      sceneStateRef.current.animId = requestAnimationFrame(animate);
    };
    animate();

    // -----------------------------------------------------------------------
    // Window Resize Handling
    // -----------------------------------------------------------------------
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Save refs for state changes
    sceneStateRef.current = {
      renderer,
      scene,
      camera,
      controls,
      anatomyRoot,
      systemGroups,
      partMeshMap,
      highlightMesh: null,
      cameraTargetPos: null,
      orbitTargetPos: null,
      animId: null
    };

    return () => {
      window.removeEventListener('resize', handleResize);
      domElement.removeEventListener('pointermove', handlePointerMove);
      domElement.removeEventListener('pointerdown', handlePointerDown);
      domElement.removeEventListener('pointerup', handlePointerUp);
      if (sceneStateRef.current.animId) cancelAnimationFrame(sceneStateRef.current.animId);
      controls.dispose();
      renderer.dispose();
      if (container) container.innerHTML = '';
    };
  }, []);

  // =========================================================================
  // Smooth Camera Focusing Helper
  // =========================================================================
  const focusCameraOnPart = useCallback((partId) => {
    const item = ANATOMY_ITEMS[partId];
    if (!item) return;

    const { controls } = sceneStateRef.current;
    if (!controls) return;

    const targetPos = new THREE.Vector3(...item.cameraFocus.position);
    const orbitTarget = new THREE.Vector3(...item.cameraFocus.target);

    sceneStateRef.current.cameraTargetPos = targetPos;
    sceneStateRef.current.orbitTargetPos = orbitTarget;
  }, []);

  // Update selection highlight whenever selectedPartId changes
  useEffect(() => {
    const { partMeshMap } = sceneStateRef.current;
    if (!partMeshMap) return;

    // Reset previous highlights
    Object.values(partMeshMap).flat().forEach((mesh) => {
      if (mesh.material && mesh.material.emissive) {
        mesh.material.emissive.setHex(0x000000);
      }
    });

    // Apply high-contrast golden/cyan highlight to active part
    const activeMeshes = partMeshMap[selectedPartId] || [];
    activeMeshes.forEach((mesh) => {
      if (mesh.material && mesh.material.emissive) {
        mesh.material.emissive.setHex(0xf59e0b); // Gold highlight
      }
    });
  }, [selectedPartId]);

  // Update System Visibility Filter
  useEffect(() => {
    const { systemGroups } = sceneStateRef.current;
    if (!systemGroups) return;

    Object.entries(systemGroups).forEach(([sysKey, group]) => {
      if (activeSystem === 'all') {
        group.visible = true;
      } else if (activeSystem === 'organs') {
        group.visible = sysKey !== 'skeletal' && sysKey !== 'integumentary';
      } else {
        group.visible = sysKey === activeSystem;
      }
    });
  }, [activeSystem]);

  // Update Skin Opacity
  useEffect(() => {
    const { systemGroups } = sceneStateRef.current;
    if (!systemGroups || !systemGroups.integumentary) return;

    systemGroups.integumentary.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.opacity = skinOpacity;
        child.visible = skinOpacity > 0.02;
      }
    });
  }, [skinOpacity]);

  // Update Auto-Rotate
  useEffect(() => {
    const { controls } = sceneStateRef.current;
    if (controls) {
      controls.autoRotate = isAutoRotating;
    }
  }, [isAutoRotating]);

  // Handle Preset Camera Views
  const applyPreset = (preset) => {
    const { controls } = sceneStateRef.current;
    if (!controls) return;
    sceneStateRef.current.cameraTargetPos = new THREE.Vector3(...preset.position);
    sceneStateRef.current.orbitTargetPos = new THREE.Vector3(...preset.target);
  };

  // Handle Compass Angles
  const setViewAngle = (yawDegrees) => {
    const { camera, controls } = sceneStateRef.current;
    if (!camera || !controls) return;
    const rad = THREE.MathUtils.degToRad(yawDegrees);
    const dist = camera.position.distanceTo(controls.target);
    const targetY = controls.target.y;

    const newX = controls.target.x + dist * Math.sin(rad);
    const newZ = controls.target.z + dist * Math.cos(rad);

    sceneStateRef.current.cameraTargetPos = new THREE.Vector3(newX, camera.position.y, newZ);
  };

  // Handle Search Result Selection
  const handleSelectSearchResult = (item) => {
    setSelectedPartId(item.id);
    // If the item belongs to a specific system, make sure it is visible
    if (activeSystem !== 'all' && activeSystem !== item.systemKey) {
      setActiveSystem('all');
    }
    focusCameraOnPart(item.id);
    setSearchQuery('');
    setIsSearchOpen(false);
  };

  return (
    <div className="emotional-body-map-container" role="main" aria-label="3D Human Anatomy Explorer">
      {/* Header with Clinical & Somatic Exploration */}
      <div className="body-map-header">
        <span className="map-eyebrow">CLINICAL &amp; SOMATIC EXPLORER</span>
        <h3 className="map-title">
          Realistic 3D Human <span className="title-highlight">Anatomy Explorer</span>
        </h3>
        <p className="map-subtitle">
          Rotate continuously through 360&deg;, explore skeletal, organ, and muscular systems, and select any structure for evidence-based medical and wellness education.
        </p>
      </div>

      {/* Anatomical Systems Navigation Bar */}
      <div className="anatomy-systems-bar" role="tablist" aria-label="Anatomical Systems">
        <div className="system-pills-row">
          {ANATOMICAL_SYSTEMS.map((sys) => {
            const isActive = activeSystem === sys.id;
            return (
              <button
                key={sys.id}
                role="tab"
                aria-selected={isActive}
                className={`system-pill-btn ${isActive ? 'active' : ''}`}
                onClick={() => setActiveSystem(sys.id)}
              >
                <span className="pill-icon" aria-hidden="true">{sys.icon}</span>
                <span className="pill-name">{sys.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Real-time Anatomical Search Input */}
      <div className="anatomy-search-section" ref={searchContainerRef}>
        <div className="search-input-wrapper">
          <span className="search-icon" aria-hidden="true">&#128269;</span>
          <input
            type="text"
            className="anatomy-search-input"
            placeholder="Search anatomical parts (e.g. Heart, Brain, Lungs, Liver, Femur, Skull, Deltoid)..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            onFocus={() => setIsSearchOpen(true)}
            aria-label="Search anatomical structures"
          />
          {searchQuery && (
            <button 
              type="button" 
              className="clear-search-btn"
              onClick={() => {
                setSearchQuery('');
                setIsSearchOpen(false);
              }}
              aria-label="Clear search query"
            >
              &times;
            </button>
          )}
        </div>

        {/* Autocomplete Search Dropdown */}
        {isSearchOpen && searchResults.length > 0 && (
          <ul className="search-dropdown-menu" role="listbox">
            {searchResults.map((item) => (
              <li
                key={item.id}
                role="option"
                aria-selected={selectedPartId === item.id}
                className="search-dropdown-item"
                onClick={() => handleSelectSearchResult(item)}
              >
                <div className="item-text-group">
                  <span className="item-common-name">{item.commonName}</span>
                  <span className="item-latin-name">({item.name})</span>
                </div>
                <span className="item-system-badge">{item.system}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Main 3D Interactive Stage Layout */}
      <div className="body-map-main-stage">
        {/* Left Floating HUD Controls */}
        <div className="left-controls-card">
          {/* Anatomical Camera Presets */}
          <div className="control-group">
            <span className="control-label">REGION PRESETS</span>
            <div className="preset-grid">
              {CAMERA_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="preset-btn"
                  onClick={() => applyPreset(p)}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* View Orientations */}
          <div className="control-group">
            <span className="control-label">ORIENTATION</span>
            <div className="control-btn-row">
              <button type="button" onClick={() => setViewAngle(0)}>Front</button>
              <button type="button" onClick={() => setViewAngle(180)}>Back</button>
              <button type="button" onClick={() => setViewAngle(270)}>Left</button>
              <button type="button" onClick={() => setViewAngle(90)}>Right</button>
            </div>
          </div>

          {/* Skin Transparency / X-Ray Slider */}
          <div className="control-group">
            <div className="slider-label-row">
              <span className="control-label">SKIN OPACITY</span>
              <span className="slider-val-tag">{Math.round(skinOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={skinOpacity}
              onChange={(e) => setSkinOpacity(parseFloat(e.target.value))}
              className="skin-opacity-slider"
              aria-label="Skin transparency slider"
            />
            <div className="slider-subtext">
              <span>0% (X-Ray Internal)</span>
              <span>100% (Skin Surface)</span>
            </div>
          </div>

          {/* Orbit Dynamics & Auto-Rotate */}
          <div className="control-group">
            <span className="control-label">ORBIT CONTROLS</span>
            <div className="control-btn-row">
              <button
                type="button"
                className={`toggle-btn ${isAutoRotating ? 'active-toggle' : ''}`}
                onClick={() => setIsAutoRotating(!isAutoRotating)}
              >
                {isAutoRotating ? 'Pause Rotation' : 'Auto-Rotate'}
              </button>
              <button
                type="button"
                onClick={() => applyPreset(CAMERA_PRESETS[0])}
              >
                Reset View
              </button>
            </div>
          </div>
        </div>

        {/* 3D Model Viewport Stage */}
        <div className="model-3d-stage">
          {/* Loading Indicator */}
          {isLoading && (
            <div className="stage-loading-overlay">
              <div className="spinner-glow" />
              <span className="loading-text">Loading 3D Anatomical Explorer... {loadingProgress}%</span>
            </div>
          )}

          {/* WebGL Canvas */}
          <div ref={canvasContainerRef} className="three-canvas-wrapper" />

          {/* Interactive Mouse Hover Tooltip */}
          {hoveredPart && (
            <div className="canvas-hover-badge" aria-hidden="true">
              <span className="hover-name">{hoveredPart.name}</span>
              <span className="hover-system">{hoveredPart.system}</span>
            </div>
          )}

          {/* Viewport Floating Watermark / Instructions */}
          <div className="stage-hint-badge">
            <span>&#128070; Click any organ or bone to inspect &bull; Drag to rotate 360&deg; &bull; Scroll to zoom</span>
          </div>
        </div>
      </div>

      {/* Comprehensive Medical & Health Education Panel */}
      <div className="region-insight-panel" role="region" aria-live="polite">
        <div className="panel-header-row">
          <div className="panel-region-tag">
            <span className="dot-pulse" aria-hidden="true" />
            <span>SELECTED STRUCTURE &bull; {selectedPart.system.toUpperCase()}</span>
          </div>
          <span className="system-category-pill">{selectedPart.system}</span>
        </div>

        <div className="title-nomenclature-box">
          <h4 className="panel-region-title">{selectedPart.commonName}</h4>
          <span className="panel-latin-name">Anatomical Nomenclature: <em>{selectedPart.name}</em></span>
        </div>

        {/* Core Biological Data Grid */}
        <div className="anatomy-details-grid">
          <div className="detail-card">
            <span className="card-heading">&#128205; LOCATION &amp; ORIENTATION</span>
            <p>{selectedPart.location}</p>
          </div>

          <div className="detail-card">
            <span className="card-heading">&#128300; ANATOMICAL STRUCTURE</span>
            <p>{selectedPart.structure}</p>
          </div>

          <div className="detail-card full-width">
            <span className="card-heading">&#9881; PHYSIOLOGICAL FUNCTION &amp; MECHANISM</span>
            <p><strong>Primary Function:</strong> {selectedPart.function}</p>
            <p style={{ marginTop: '0.45rem' }}><strong>Working Mechanism:</strong> {selectedPart.mechanisms}</p>
          </div>

          <div className="detail-card full-width">
            <span className="card-heading">&#128279; SYSTEMIC INTERDEPENDENCE</span>
            <p>{selectedPart.systemInteractions}</p>
          </div>
        </div>

        {/* Evidence-Based Health Guidance & Lifestyle */}
        <div className="health-guidance-container">
          <h5 className="section-subheading">&#127793; EVIDENCE-BASED HEALTH &amp; WELLNESS GUIDANCE</h5>
          <div className="guidance-grid">
            <div className="guidance-item">
              <span className="item-title">&#9775; LIFESTYLE &amp; PREVENTIVE CARE</span>
              <p>{selectedPart.healthGuidance}</p>
            </div>
            <div className="guidance-item">
              <span className="item-title">&#9733; MINDFUL SOMATIC INTEGRATION</span>
              <p>{selectedPart.wellnessTips}</p>
            </div>
          </div>
        </div>

        {/* Clinical Insights: Conditions & Red Flags */}
        <div className="clinical-insights-container">
          <h5 className="section-subheading">&#9877; CLINICAL INSIGHTS &amp; SYMPTOM AWARENESS</h5>
          <div className="clinical-grid">
            <div className="clinical-item">
              <span className="clinical-title">Common Conditions &amp; Stress Manifestations:</span>
              <p>{selectedPart.commonConditions}</p>
            </div>
            <div className="clinical-item warning-highlight">
              <span className="clinical-title alert-title">&#9888; Warning Signs Requiring Medical Evaluation:</span>
              <p>{selectedPart.warningSigns}</p>
            </div>
          </div>
        </div>

        {/* Interesting Fact & Medical References */}
        <div className="fact-and-references-row">
          <div className="fact-box">
            <span className="fact-icon">&#128161;</span>
            <div>
              <strong>Biological Wonder:</strong> {selectedPart.interestingFacts}
            </div>
          </div>

          <div className="reference-box">
            <span className="ref-label">Reliable References:</span>
            <span className="ref-text">{selectedPart.references}</span>
          </div>
        </div>

        {/* Related Anatomical Structures for Interconnected Exploration */}
        {selectedPart.relatedParts && selectedPart.relatedParts.length > 0 && (
          <div className="related-parts-section">
            <span className="related-label">Explore Related Structures:</span>
            <div className="related-chips-row">
              {selectedPart.relatedParts.map((relId) => {
                const relItem = ANATOMY_ITEMS[relId];
                if (!relItem) return null;
                return (
                  <button
                    key={relId}
                    type="button"
                    className="related-chip-btn"
                    onClick={() => {
                      setSelectedPartId(relId);
                      focusCameraOnPart(relId);
                    }}
                  >
                    {relItem.commonName} &rarr;
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Medical Education Disclaimer */}
        <div className="body-map-disclaimer">
          <span className="disclaimer-icon">&#9432;</span>
          <p>
            <strong>Medical Education Disclaimer:</strong> This 3D Human Anatomy Explorer is an educational and body-awareness resource. It is designed to illustrate human biological anatomy, interconnected physiological systems, and general somatic well-being. It is not a clinical diagnostic tool and does not provide individualized medical advice, clinical evaluations, or therapeutic prescriptions. Always consult a qualified healthcare provider for personal medical concerns.
          </p>
        </div>
      </div>
    </div>
  );
}
