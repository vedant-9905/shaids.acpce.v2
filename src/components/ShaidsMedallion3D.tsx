"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";

const LEFT_META = [
  { label: "FOUNDED", value: "EST. 2021" },
  { label: "DISCIPLINE", value: "B.E. AI & DATA SCIENCE" },
] as const;

const RIGHT_META = [
  { label: "FOCUS", value: "ML · NN · DL · NLP · BIG DATA" },
  { label: "COHORT", value: "120 ANNUAL INTAKE" },
] as const;

function createDiscGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.05,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, "rgba(14, 118, 255, 0.34)");
    grad.addColorStop(0.5, "rgba(14, 118, 255, 0.10)");
    grad.addColorStop(1, "rgba(14, 118, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createEnameledCoinTexture(
  img: HTMLImageElement,
  maxAnisotropy: number,
  paddingFraction = 0.16
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Crisp enameled white base with whisper-soft edge bevel shading
    const bg = ctx.createRadialGradient(
      size * 0.45,
      size * 0.42,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.5
    );
    bg.addColorStop(0, "#ffffff");
    bg.addColorStop(0.84, "#f8fbff");
    bg.addColorStop(1, "#e5eef9");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Subtle hairline inner ring matching machined coin aesthetic
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.455, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(14, 118, 255, 0.18)";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Aspect-preserving centered logo inside padded safe circle
    const maxDraw = size * (1 - paddingFraction * 2);
    const scale = Math.min(maxDraw / img.naturalWidth, maxDraw / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    ctx.drawImage(img, (size - drawW) / 2, (size - drawH) / 2, drawW, drawH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Full-width interactive Three.js SHAIDS centerpiece:
 * - Sleek, properly proportioned machined-chrome medallion (72 fluted edge teeth,
 *   beveled chrome rim outside the full SHAIDS ring artwork, recessed blue inlay,
 *   clearcoat optical glass faces).
 * - Full gimbal-lock-free quaternion all-axis rotation (X pitch, Y yaw, Z roll via rim drag).
 * - Procedural PMREM studio lighting (zero external HDR requests, CSP-safe).
 */
export default function ShaidsMedallion3D() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      queueMicrotask(() => setFallback(true));
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setFallback(true));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.setClearColor(0x000000, 0);

    const rect = host.getBoundingClientRect();
    const initialW = Math.max(1, rect.width);
    const initialH = Math.max(1, rect.height);
    const getCameraZ = (w: number) => (w < 560 ? 6.8 : w < 900 ? 6.0 : 5.4);

    renderer.setSize(initialW, initialH, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, initialW / initialH, 0.1, 100);
    camera.position.set(0, 0, getCameraZ(initialW));

    // Procedural studio environment for crisp chrome reflections (zero external asset requests)
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0c2856);

    const softboxes: Array<{
      size: [number, number, number];
      pos: [number, number, number];
      color: number;
    }> = [
      { size: [16, 14, 1], pos: [0, 9, 4], color: 0xbfdbfe },
      { size: [10, 14, 1], pos: [10, 3, 6], color: 0xffffff },
      { size: [10, 12, 1], pos: [-10, 0, 5], color: 0x3b82f6 },
      { size: [18, 16, 1], pos: [0, -8, 3], color: 0xf1f5f9 },
      { size: [8, 8, 1], pos: [0, 2, -10], color: 0x93c5fd },
    ];
    const envGeometries: THREE.BufferGeometry[] = [];
    const envMaterials: THREE.Material[] = [];

    for (const box of softboxes) {
      const g = new THREE.BoxGeometry(...box.size);
      const m = new THREE.MeshBasicMaterial({ color: box.color });
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(...box.pos);
      mesh.lookAt(0, 0, 0);
      envScene.add(mesh);
      envGeometries.push(g);
      envMaterials.push(m);
    }

    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;

    // Balanced studio lights
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.25);
    keyLight.position.set(4.5, 5.5, 6);
    scene.add(keyLight);

    const coolRim = new THREE.DirectionalLight(0x60a5fa, 1.65);
    coolRim.position.set(-5.5, 1.5, -4);
    scene.add(coolRim);

    const underBounce = new THREE.DirectionalLight(0xe0f2fe, 0.85);
    underBounce.position.set(0, -5, 3);
    scene.add(underBounce);

    const ambient = new THREE.AmbientLight(0xdbeafe, 0.72);
    scene.add(ambient);

    // Master Medallion Assembly (sleek balanced coin proportions)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const coinGroup = new THREE.Group();
    rootGroup.add(coinGroup);

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xeaf2fc,
      metalness: 0.96,
      roughness: 0.14,
      envMapIntensity: 1.35,
    });

    const brushedSteelMat = new THREE.MeshStandardMaterial({
      color: 0xbcd0ea,
      metalness: 0.92,
      roughness: 0.28,
      envMapIntensity: 1.15,
    });

    const accentBlueMat = new THREE.MeshStandardMaterial({
      color: 0x0e76ff,
      metalness: 0.84,
      roughness: 0.22,
      emissive: 0x0e5bd8,
      emissiveIntensity: 0.28,
    });

    const faceMatFront = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.18,
      roughness: 0.28,
      envMapIntensity: 0.85,
    });

    const faceMatBack = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.18,
      roughness: 0.28,
      envMapIntensity: 0.85,
    });

    const glassLensMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0f7ff,
      transparent: true,
      opacity: 0.09,
      roughness: 0.04,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
      envMapIntensity: 1.45,
    });

    const loader = new THREE.TextureLoader();
    let logoTexture: THREE.Texture | null = null;
    loader.load(
      "/images/shaids-logo.png",
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        tex.center.set(0.5, 0.5);
        tex.needsUpdate = true;
        logoTexture = tex;

        faceMatFront.map = tex;
        faceMatFront.needsUpdate = true;
        faceMatBack.map = tex;
        faceMatBack.needsUpdate = true;
      },
      undefined,
      () => {
        setFallback(true);
      }
    );

    // Sleek precision coin dimensions (radius 1.24, thickness 0.16 → clean ~1:15 profile)
    const discRadius = 1.24;
    const discThickness = 0.16;

    const discGeo = new THREE.CylinderGeometry(discRadius, discRadius, discThickness, 96, 1);
    const discMesh = new THREE.Mesh(discGeo, [brushedSteelMat, chromeMat, chromeMat]);
    discMesh.rotation.x = Math.PI / 2;
    coinGroup.add(discMesh);

    // 72 machined fluted coin ridges around circumference
    const ridgeCount = 72;
    const ridgeGeo = new THREE.BoxGeometry(0.024, 0.028, discThickness * 0.84);
    const ridgeMesh = new THREE.InstancedMesh(ridgeGeo, chromeMat, ridgeCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < ridgeCount; i++) {
      const angle = (i / ridgeCount) * Math.PI * 2;
      const r = discRadius + 0.006;
      dummy.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
      dummy.rotation.set(0, 0, angle);
      dummy.updateMatrix();
      ridgeMesh.setMatrixAt(i, dummy.matrix);
    }
    ridgeMesh.instanceMatrix.needsUpdate = true;
    coinGroup.add(ridgeMesh);

    // Full unclipped SHAIDS emblem artwork (471x472 square image maps cleanly 1:1)
    const emblemGeo = new THREE.CircleGeometry(discRadius - 0.02, 96);
    const frontEmblem = new THREE.Mesh(emblemGeo, faceMatFront);
    frontEmblem.position.z = discThickness / 2 + 0.005;
    coinGroup.add(frontEmblem);

    const backEmblem = new THREE.Mesh(emblemGeo, faceMatBack);
    backEmblem.position.z = -(discThickness / 2 + 0.005);
    backEmblem.rotation.y = Math.PI;
    coinGroup.add(backEmblem);

    // Subtle clearcoat optical glass face sheen
    const lensGeo = new THREE.CircleGeometry(discRadius - 0.015, 96);
    const frontLens = new THREE.Mesh(lensGeo, glassLensMat);
    frontLens.position.z = discThickness / 2 + 0.016;
    coinGroup.add(frontLens);

    const backLens = new THREE.Mesh(lensGeo, glassLensMat);
    backLens.position.z = -(discThickness / 2 + 0.016);
    backLens.rotation.y = Math.PI;
    coinGroup.add(backLens);

    // Chrome rim bezel sits OUTSIDE the artwork border so no text is ever clipped
    const bezelGeo = new THREE.TorusGeometry(discRadius + 0.01, 0.042, 24, 128);
    const frontBezel = new THREE.Mesh(bezelGeo, chromeMat);
    frontBezel.position.z = discThickness / 2 - 0.004;
    coinGroup.add(frontBezel);

    const backBezel = new THREE.Mesh(bezelGeo, chromeMat);
    backBezel.position.z = -(discThickness / 2 - 0.004);
    coinGroup.add(backBezel);

    // Recessed anodized #0e76ff equator ring right around the outer rim
    const equatorGeo = new THREE.TorusGeometry(discRadius + 0.026, 0.011, 12, 128);
    const equatorRing = new THREE.Mesh(equatorGeo, accentBlueMat);
    coinGroup.add(equatorRing);

    // Satellite 3D Mini Coins (ACM top-left & ACPCE bottom-right, between texts & main medallion)
    const miniRadius = 0.44;
    const miniThickness = 0.085;
    const miniDiscGeo = new THREE.CylinderGeometry(miniRadius, miniRadius, miniThickness, 64, 1);
    const miniRidgeCount = 48;
    const miniRidgeGeo = new THREE.BoxGeometry(0.014, 0.018, miniThickness * 0.84);
    const miniEmblemGeo = new THREE.CircleGeometry(miniRadius - 0.014, 64);
    const miniLensGeo = new THREE.CircleGeometry(miniRadius - 0.01, 64);
    const miniBezelGeo = new THREE.TorusGeometry(miniRadius + 0.008, 0.024, 18, 96);
    const miniEquatorGeo = new THREE.TorusGeometry(miniRadius + 0.018, 0.007, 10, 96);

    let disposed = false;
    let baseSatY = 0.56;
    const satelliteTextures: THREE.CanvasTexture[] = [];
    const satelliteMaterials: THREE.MeshStandardMaterial[] = [];

    const buildSatelliteCoin = (
      imgPath: string,
      paddingFraction: number,
      initTiltY: number,
      initTiltX: number
    ) => {
      const mount = new THREE.Group();
      const body = new THREE.Group();
      mount.add(body);

      const frontMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.12,
        roughness: 0.24,
        envMapIntensity: 0.85,
      });
      const backMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.12,
        roughness: 0.24,
        envMapIntensity: 0.85,
      });
      satelliteMaterials.push(frontMat, backMat);

      const mDisc = new THREE.Mesh(miniDiscGeo, [brushedSteelMat, chromeMat, chromeMat]);
      mDisc.rotation.x = Math.PI / 2;
      body.add(mDisc);

      const mRidges = new THREE.InstancedMesh(miniRidgeGeo, chromeMat, miniRidgeCount);
      for (let i = 0; i < miniRidgeCount; i++) {
        const angle = (i / miniRidgeCount) * Math.PI * 2;
        const r = miniRadius + 0.004;
        dummy.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
        dummy.rotation.set(0, 0, angle);
        dummy.updateMatrix();
        mRidges.setMatrixAt(i, dummy.matrix);
      }
      mRidges.instanceMatrix.needsUpdate = true;
      body.add(mRidges);

      const mFront = new THREE.Mesh(miniEmblemGeo, frontMat);
      mFront.position.z = miniThickness / 2 + 0.004;
      body.add(mFront);

      const mBack = new THREE.Mesh(miniEmblemGeo, backMat);
      mBack.position.z = -(miniThickness / 2 + 0.004);
      mBack.rotation.y = Math.PI;
      body.add(mBack);

      const mFrontLens = new THREE.Mesh(miniLensGeo, glassLensMat);
      mFrontLens.position.z = miniThickness / 2 + 0.011;
      body.add(mFrontLens);

      const mBackLens = new THREE.Mesh(miniLensGeo, glassLensMat);
      mBackLens.position.z = -(miniThickness / 2 + 0.011);
      mBackLens.rotation.y = Math.PI;
      body.add(mBackLens);

      const mFrontBezel = new THREE.Mesh(miniBezelGeo, chromeMat);
      mFrontBezel.position.z = miniThickness / 2 - 0.002;
      body.add(mFrontBezel);

      const mBackBezel = new THREE.Mesh(miniBezelGeo, chromeMat);
      mBackBezel.position.z = -(miniThickness / 2 - 0.002);
      body.add(mBackBezel);

      const mEquator = new THREE.Mesh(miniEquatorGeo, accentBlueMat);
      body.add(mEquator);

      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (disposed) return;
        const tex = createEnameledCoinTexture(
          img,
          renderer.capabilities.getMaxAnisotropy(),
          paddingFraction
        );
        satelliteTextures.push(tex);
        frontMat.map = tex;
        frontMat.needsUpdate = true;
        backMat.map = tex;
        backMat.needsUpdate = true;
      };
      img.src = imgPath;

      // Apply subtle inviting tilt
      const qInit = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(initTiltX, initTiltY, 0)
      );
      body.quaternion.copy(qInit);

      scene.add(mount);
      return { mount, body };
    };

    const acmCoin = buildSatelliteCoin("/images/acm-logo.png", 0.16, 0.24, 0.08);
    const acpceCoin = buildSatelliteCoin("/images/acpce-logo.png", 0.15, -0.24, -0.06);

    let satBobAmp = 0.24;
    const applySatelliteLayout = (w: number) => {
      if (w < 640) {
        baseSatY = 0.56;
        satBobAmp = 0.18;
        acmCoin.mount.position.set(-1.52, baseSatY, 0.18);
        acmCoin.mount.scale.setScalar(0.68);
        acpceCoin.mount.position.set(1.52, -baseSatY, 0.18);
        acpceCoin.mount.scale.setScalar(0.68);
      } else if (w < 1024) {
        baseSatY = 0.5;
        satBobAmp = 0.22;
        acmCoin.mount.position.set(-1.82, baseSatY, 0.2);
        acmCoin.mount.scale.setScalar(0.82);
        acpceCoin.mount.position.set(1.82, -baseSatY, 0.2);
        acpceCoin.mount.scale.setScalar(0.82);
      } else if (w < 1380) {
        baseSatY = 0.44;
        satBobAmp = 0.24;
        acmCoin.mount.position.set(-1.98, baseSatY, 0.22);
        acmCoin.mount.scale.setScalar(0.92);
        acpceCoin.mount.position.set(1.98, -baseSatY, 0.22);
        acpceCoin.mount.scale.setScalar(0.92);
      } else {
        baseSatY = 0.44;
        satBobAmp = 0.24;
        acmCoin.mount.position.set(-2.3, baseSatY, 0.22);
        acmCoin.mount.scale.setScalar(1.0);
        acpceCoin.mount.position.set(2.3, -baseSatY, 0.22);
        acpceCoin.mount.scale.setScalar(1.0);
      }
    };
    applySatelliteLayout(initialW);

    // Soft cobalt backlight halo
    const glowTex = createDiscGlowTexture();
    const glowGeo = new THREE.PlaneGeometry(4.4, 4.4);
    const glowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const glowPlane = new THREE.Mesh(glowGeo, glowMat);
    glowPlane.position.set(0, 0, -1.2);
    scene.add(glowPlane);

    // Full Gimbal-Lock-Free Quaternion All-Axis Rotation (X Pitch, Y Yaw, Z Roll)
    const axisX = new THREE.Vector3(1, 0, 0);
    const axisY = new THREE.Vector3(0, 1, 0);
    const axisZ = new THREE.Vector3(0, 0, 1);
    const deltaQ = new THREE.Quaternion();
    const identityQ = new THREE.Quaternion();
    const restQ = new THREE.Quaternion();

    type CoinController = {
      mount: THREE.Group;
      body: THREE.Group;
      baseHitRadius: number;
      velX: number;
      velY: number;
      velZ: number;
      idleTime: number;
      isDragging: boolean;
    };

    const shaidsCtrl: CoinController = {
      mount: rootGroup,
      body: coinGroup,
      baseHitRadius: discRadius + 0.08,
      velX: 0,
      velY: 0.004,
      velZ: 0,
      idleTime: 0,
      isDragging: false,
    };
    const acmCtrl: CoinController = {
      mount: acmCoin.mount,
      body: acmCoin.body,
      baseHitRadius: miniRadius + 0.14,
      velX: 0,
      velY: -0.003,
      velZ: 0,
      idleTime: 0,
      isDragging: false,
    };
    const acpceCtrl: CoinController = {
      mount: acpceCoin.mount,
      body: acpceCoin.body,
      baseHitRadius: miniRadius + 0.14,
      velX: 0,
      velY: 0.003,
      velZ: 0,
      idleTime: 0,
      isDragging: false,
    };
    const allCoins: CoinController[] = [shaidsCtrl, acmCtrl, acpceCtrl];
    const satelliteCoins: CoinController[] = [acmCtrl, acpceCtrl];

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const worldPos = new THREE.Vector3();
    const hitSphere = new THREE.Sphere();
    const hitPoint = new THREE.Vector3();

    let activeCoin: CoinController | null = null;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const applyQuaternionDelta = (
      target: THREE.Group,
      rx: number,
      ry: number,
      rz: number
    ) => {
      if (Math.abs(ry) > 1e-6) {
        deltaQ.setFromAxisAngle(axisY, ry);
        target.quaternion.premultiply(deltaQ);
      }
      if (Math.abs(rx) > 1e-6) {
        deltaQ.setFromAxisAngle(axisX, rx);
        target.quaternion.premultiply(deltaQ);
      }
      if (Math.abs(rz) > 1e-6) {
        deltaQ.setFromAxisAngle(axisZ, rz);
        target.quaternion.premultiply(deltaQ);
      }
      target.quaternion.normalize();
    };

    // Slight inviting initial 3/4 perspective tilt on the main medallion
    applyQuaternionDelta(shaidsCtrl.body, -0.1, 0.22, 0.02);

    const pickCoinAtPointer = (clientX: number, clientY: number): CoinController => {
      const bounds = host.getBoundingClientRect();
      pointerNdc.x = ((clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1;
      pointerNdc.y = -(((clientY - bounds.top) / Math.max(1, bounds.height)) * 2 - 1);
      raycaster.setFromCamera(pointerNdc, camera);

      // Check satellite coins first since they sit in front at z > 0
      for (const ctrl of satelliteCoins) {
        ctrl.mount.getWorldPosition(worldPos);
        hitSphere.set(worldPos, ctrl.baseHitRadius * ctrl.mount.scale.x);
        if (raycaster.ray.intersectSphere(hitSphere, hitPoint)) {
          return ctrl;
        }
      }
      return shaidsCtrl;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = pickCoinAtPointer(e.clientX, e.clientY);
      activeCoin = target;
      target.isDragging = true;
      target.velX = 0;
      target.velY = 0;
      target.velZ = 0;
      target.idleTime = 0;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      host.setPointerCapture?.(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!activeCoin) return;
      activeCoin.idleTime = 0;
      const bounds = host.getBoundingClientRect();
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      // Project the active coin's own world center so rim-drag induces Z-roll around THAT coin
      activeCoin.mount.getWorldPosition(worldPos);
      worldPos.project(camera);
      const cx = bounds.left + (worldPos.x * 0.5 + 0.5) * bounds.width;
      const cy = bounds.top + (-worldPos.y * 0.5 + 0.5) * bounds.height;
      const coinScreenRadius = Math.max(
        38,
        (activeCoin === shaidsCtrl ? 0.5 : 0.22) * bounds.height
      );
      const rx = (e.clientX - cx) / coinScreenRadius;
      const ry = (e.clientY - cy) / coinScreenRadius;
      const dist = Math.hypot(rx, ry);

      const dYaw = dx * 0.0095;
      const dPitch = dy * 0.0095;
      const dRoll =
        dist > 0.42 ? -((rx * dy - ry * dx) / Math.max(1, dist)) * 0.007 : 0;

      applyQuaternionDelta(activeCoin.body, dPitch, dYaw, dRoll);

      activeCoin.velX = Math.max(-0.18, Math.min(0.18, dPitch));
      activeCoin.velY = Math.max(-0.18, Math.min(0.18, dYaw));
      activeCoin.velZ = Math.max(-0.14, Math.min(0.14, dRoll));
    };

    const releaseActiveCoin = (pointerId?: number) => {
      if (activeCoin) {
        activeCoin.isDragging = false;
        activeCoin = null;
      }
      if (pointerId !== undefined && host.hasPointerCapture?.(pointerId)) {
        host.releasePointerCapture(pointerId);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      releaseActiveCoin(e.pointerId);
    };

    const handlePointerLeave = () => {
      releaseActiveCoin();
    };

    host.addEventListener("pointerdown", handlePointerDown);
    host.addEventListener("pointermove", handlePointerMove);
    host.addEventListener("pointerup", handlePointerUp);
    host.addEventListener("pointercancel", handlePointerUp);
    host.addEventListener("pointerleave", handlePointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        camera.aspect = w / h;
        camera.position.z = getCameraZ(w);
        camera.updateProjectionMatrix();
        applySatelliteLayout(w);
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(host);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (document.visibilityState !== "visible") {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const damp = 1 - Math.exp(-dt * 1.45);
      for (const ctrl of allCoins) {
        if (!ctrl.isDragging) {
          ctrl.idleTime += dt;
          ctrl.velX += (0 - ctrl.velX) * damp;
          ctrl.velY += (0 - ctrl.velY) * damp;
          ctrl.velZ += (0 - ctrl.velZ) * damp;
          applyQuaternionDelta(
            ctrl.body,
            ctrl.velX * dt * 60,
            ctrl.velY * dt * 60,
            ctrl.velZ * dt * 60
          );

          // Gradually unwind each coin independently back to upright front-facing logo
          if (ctrl.idleTime > 1.5) {
            restQ.copy(identityQ);
            const settleRamp = Math.min(1, (ctrl.idleTime - 1.5) / 2.2);
            const settleAlpha = 1 - Math.exp(-dt * (1.05 * settleRamp));
            if (ctrl.body.quaternion.dot(restQ) < 0) {
              restQ.set(-restQ.x, -restQ.y, -restQ.z, -restQ.w);
            }
            ctrl.body.quaternion.slerp(restQ, settleAlpha).normalize();
          }
        }
      }

      // Independent centered float & breathing tilt on the main SHAIDS medallion
      const bob = Math.sin(elapsed * 1.3) * 0.075;
      rootGroup.position.y = bob;
      rootGroup.rotation.y = Math.sin(elapsed * 0.65) * 0.045;
      rootGroup.rotation.x = Math.cos(elapsed * 0.55) * 0.025;

      // Prominent continuous up-down floating on the two smaller coins (independent phase & speed)
      acmCoin.mount.position.y = baseSatY + Math.sin(elapsed * 1.45) * satBobAmp;
      acmCoin.mount.rotation.y = Math.sin(elapsed * 0.8 + 0.6) * 0.14;
      acmCoin.mount.rotation.x = Math.cos(elapsed * 0.68 + 0.4) * 0.06;

      acpceCoin.mount.position.y = -baseSatY + Math.sin(elapsed * 1.25 + Math.PI) * satBobAmp;
      acpceCoin.mount.rotation.y = Math.sin(elapsed * 0.72 + 2.1) * 0.14;
      acpceCoin.mount.rotation.x = Math.cos(elapsed * 0.6 + 1.8) * 0.06;

      // Subtle glow intensity pulse with main medallion spin velocity
      const spinMag = Math.hypot(shaidsCtrl.velX, shaidsCtrl.velY, shaidsCtrl.velZ);
      glowMat.opacity = 0.58 + Math.min(0.3, spinMag * 2.4) + Math.sin(elapsed * 1.8) * 0.05;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      host.removeEventListener("pointerdown", handlePointerDown);
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerup", handlePointerUp);
      host.removeEventListener("pointercancel", handlePointerUp);
      host.removeEventListener("pointerleave", handlePointerLeave);

      discGeo.dispose();
      ridgeGeo.dispose();
      emblemGeo.dispose();
      lensGeo.dispose();
      bezelGeo.dispose();
      equatorGeo.dispose();
      miniDiscGeo.dispose();
      miniRidgeGeo.dispose();
      miniEmblemGeo.dispose();
      miniLensGeo.dispose();
      miniBezelGeo.dispose();
      miniEquatorGeo.dispose();
      glowGeo.dispose();

      chromeMat.dispose();
      brushedSteelMat.dispose();
      accentBlueMat.dispose();
      faceMatFront.dispose();
      faceMatBack.dispose();
      glassLensMat.dispose();
      glowMat.dispose();
      satelliteMaterials.forEach((m) => m.dispose());

      glowTex.dispose();
      logoTexture?.dispose();
      satelliteTextures.forEach((t) => t.dispose());

      envGeometries.forEach((g) => g.dispose());
      envMaterials.forEach((m) => m.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div className="relative w-full py-16 px-6 flex items-center justify-center gap-6 sm:gap-10">
        <div className="relative -translate-y-6 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white shadow-[0_10px_24px_rgba(12,40,104,0.18)] ring-2 ring-[#dce6f4]">
          <Image
            src="/images/acm-logo.png"
            alt="ACM Logo"
            fill
            sizes="64px"
            className="object-contain p-2.5"
          />
        </div>
        <div className="relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center">
          <Image
            src="/images/shaids-logo.png"
            alt="SHAIDS Emblem"
            fill
            sizes="160px"
            className="object-contain drop-shadow-[0_14px_30px_rgba(12,40,104,0.22)]"
          />
        </div>
        <div className="relative translate-y-6 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white shadow-[0_10px_24px_rgba(12,40,104,0.18)] ring-2 ring-[#dce6f4]">
          <Image
            src="/images/acpce-logo.png"
            alt="ACPCE Institutional Logo"
            fill
            sizes="64px"
            className="object-contain p-2.5"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[300px] sm:h-[340px] md:h-[380px]">
      {/* Flanking Unboxed Editorial Telemetry Specs (Desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex flex-col justify-center gap-8 absolute inset-y-0 left-8 xl:left-12 z-10"
      >
        {LEFT_META.map((item) => (
          <div key={item.label} className="space-y-1.5">
            <div className="font-mono text-[11.5px] font-medium uppercase tracking-[1.4px] text-[#0a2a60]/65">
              {item.label}
            </div>
            <div className="font-mono text-[15px] font-semibold uppercase tracking-[1.1px] text-[#071e46]/90">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex flex-col justify-center items-end text-right gap-8 absolute inset-y-0 right-8 xl:right-12 z-10"
      >
        {RIGHT_META.map((item) => (
          <div key={item.label} className="space-y-1.5">
            <div className="font-mono text-[11.5px] font-medium uppercase tracking-[1.4px] text-[#0a2a60]/65">
              {item.label}
            </div>
            <div className="font-mono text-[15px] font-semibold uppercase tracking-[1.1px] text-[#071e46]/90">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Full-Width All-Axis Interactive WebGL Stage */}
      <div
        ref={hostRef}
        role="img"
        aria-label="Interactive all-axis 3D SHAIDS metallic medallion"
        className="relative w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
      />

      <p
        aria-hidden="true"
        className="pointer-events-none lg:hidden absolute bottom-3 inset-x-0 text-center font-mono text-[9.5px] uppercase tracking-[1.4px] text-[#0a2a60]/55"
      >
        Drag any axis to rotate · rim to roll
      </p>
    </div>
  );
}
