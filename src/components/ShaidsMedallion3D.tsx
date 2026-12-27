"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";

const LEFT_META = [
  { label: "FOUNDED", value: "EST. 2021" },
  { label: "DISCIPLINE", value: "B.E. AI & DATA SCIENCE" },
  { label: "CAMPUS", value: "ACPCE · NAVI MUMBAI" },
] as const;

const RIGHT_META = [
  { label: "FOCUS", value: "ML · CV · NLP · BIG DATA" },
  { label: "COHORT", value: "120 ANNUAL INTAKE" },
  { label: "CONTROLS", value: "DRAG ANY AXIS · RIM TO ROLL" },
] as const;

function createShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, "rgba(8, 30, 74, 0.34)");
    grad.addColorStop(0.45, "rgba(12, 46, 108, 0.14)");
    grad.addColorStop(1, "rgba(12, 46, 108, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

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

/**
 * Full-width interactive Three.js SHAIDS centerpiece:
 * - Sleek, properly proportioned machined-chrome medallion (72 fluted edge teeth,
 *   beveled chrome rim outside the full SHAIDS ring artwork, recessed blue inlay,
 *   clearcoat optical glass faces, grounded soft contact shadow).
 * - Full gimbal-lock-free quaternion all-axis rotation (X pitch, Y yaw, Z roll via rim drag).
 * - Clean flanking 3D tensor wave strands (no orbiting rings, no atom dots/satellites).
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
    const getCameraZ = (w: number) => (w < 560 ? 9.2 : w < 900 ? 8.2 : 7.4);

    renderer.setSize(initialW, initialH, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, initialW / initialH, 0.1, 100);
    camera.position.set(0, 0.05, getCameraZ(initialW));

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
    rootGroup.position.y = 0.08;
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
    glowPlane.position.set(0, 0.08, -1.2);
    scene.add(glowPlane);

    // Grounded soft contact shadow comfortably below coin with zero clipping
    const shadowTex = createShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.6, 0.62);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.position.set(0, -1.58, 0);
    scene.add(shadowPlane);

    // Flanking Smooth 3D Tensor Wave Strands (pure curves, zero orbiting rings or atom dots)
    const waveGroup = new THREE.Group();
    scene.add(waveGroup);

    const strandCount = 11;
    const segments = 64;
    const waveGeometries: THREE.BufferGeometry[] = [];
    const waveMaterials: THREE.LineBasicMaterial[] = [];
    const waveLines: Array<{
      geo: THREE.BufferGeometry;
      mat: THREE.LineBasicMaterial;
      baseY: number;
      phase: number;
      z: number;
      amp: number;
      freq: number;
      baseOpacity: number;
    }> = [];

    for (let i = 0; i < strandCount; i++) {
      const t = i / (strandCount - 1) - 0.5;
      const positions = new Float32Array((segments + 1) * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const baseOpacity = 0.14 + (1 - Math.abs(t) * 1.65) * 0.24;
      const mat = new THREE.LineBasicMaterial({
        color: i % 3 === 0 ? 0x0e76ff : i % 3 === 1 ? 0x1e40af : 0x3b82f6,
        transparent: true,
        opacity: Math.max(0.08, baseOpacity),
        depthWrite: false,
      });
      const line = new THREE.Line(geo, mat);
      waveGroup.add(line);
      waveGeometries.push(geo);
      waveMaterials.push(mat);
      waveLines.push({
        geo,
        mat,
        baseY: t * 2.15,
        phase: i * 0.55,
        z: -1.6 - Math.abs(t) * 1.4,
        amp: 0.16 + (i % 4) * 0.055,
        freq: 0.55 + (i % 3) * 0.18,
        baseOpacity: Math.max(0.08, baseOpacity),
      });
    }

    // Subtle flanking vertical telemetry bars (architectural rhythm on both sides)
    const barCount = 24;
    const barGeo = new THREE.BoxGeometry(0.018, 1, 0.018);
    const barMat = new THREE.MeshBasicMaterial({
      color: 0x1d4ed8,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const barMeta: Array<{ x: number; z: number; phase: number; baseH: number }> = [];
    for (let i = 0; i < barCount; i++) {
      const side: -1 | 1 = i < barCount / 2 ? -1 : 1;
      const idx = i % (barCount / 2);
      barMeta.push({
        x: side * (2.55 + idx * 0.34),
        z: -2.1 - (idx % 3) * 0.3,
        phase: idx * 0.48 + (side === 1 ? 1.6 : 0),
        baseH: 0.22 + ((idx * 37) % 9) * 0.08,
      });
    }
    const barInstanced = new THREE.InstancedMesh(barGeo, barMat, barCount);
    waveGroup.add(barInstanced);

    // Full Gimbal-Lock-Free Quaternion All-Axis Rotation (X Pitch, Y Yaw, Z Roll)
    const axisX = new THREE.Vector3(1, 0, 0);
    const axisY = new THREE.Vector3(0, 1, 0);
    const axisZ = new THREE.Vector3(0, 0, 1);
    const deltaQ = new THREE.Quaternion();
    const identityQ = new THREE.Quaternion();
    const restQ = new THREE.Quaternion();

    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let velX = 0;
    let velY = 0.004;
    let velZ = 0;
    let waveEnergy = 0;
    let idleTime = 0;

    const applyRotation = (rx: number, ry: number, rz: number) => {
      if (Math.abs(ry) > 1e-6) {
        deltaQ.setFromAxisAngle(axisY, ry);
        coinGroup.quaternion.premultiply(deltaQ);
      }
      if (Math.abs(rx) > 1e-6) {
        deltaQ.setFromAxisAngle(axisX, rx);
        coinGroup.quaternion.premultiply(deltaQ);
      }
      if (Math.abs(rz) > 1e-6) {
        deltaQ.setFromAxisAngle(axisZ, rz);
        coinGroup.quaternion.premultiply(deltaQ);
      }
      coinGroup.quaternion.normalize();
    };

    // Slight inviting initial 3/4 perspective tilt
    applyRotation(-0.1, 0.22, 0.02);

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      velX = 0;
      velY = 0;
      velZ = 0;
      idleTime = 0;
      waveEnergy = Math.max(waveEnergy, 0.55);
      host.setPointerCapture?.(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      idleTime = 0;
      const bounds = host.getBoundingClientRect();
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      // Normalized lever arm from stage center — dragging near the outer rim induces natural Z-axis roll
      const cx = bounds.left + bounds.width / 2;
      const cy = bounds.top + bounds.height / 2;
      const minDim = Math.max(120, Math.min(bounds.width, bounds.height));
      const rx = (e.clientX - cx) / (minDim * 0.5);
      const ry = (e.clientY - cy) / (minDim * 0.5);
      const dist = Math.hypot(rx, ry);

      const dYaw = dx * 0.0085;
      const dPitch = dy * 0.0085;
      const dRoll =
        dist > 0.42 ? -((rx * dy - ry * dx) / Math.max(1, dist)) * 0.0065 : 0;

      applyRotation(dPitch, dYaw, dRoll);

      velX = Math.max(-0.18, Math.min(0.18, dPitch));
      velY = Math.max(-0.18, Math.min(0.18, dYaw));
      velZ = Math.max(-0.14, Math.min(0.14, dRoll));

      const speed = Math.hypot(dx, dy);
      if (speed > 2) {
        waveEnergy = Math.min(1.4, waveEnergy + speed * 0.012);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (host.hasPointerCapture?.(e.pointerId)) {
        host.releasePointerCapture(e.pointerId);
      }
    };

    const handlePointerLeave = () => {
      isDragging = false;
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

      if (!isDragging) {
        idleTime += dt;
        const damp = 1 - Math.exp(-dt * 1.45);
        velX += (0 - velX) * damp;
        velY += (0 - velY) * damp;
        velZ += (0 - velZ) * damp;
        applyRotation(velX * dt * 60, velY * dt * 60, velZ * dt * 60);

        // Gradually unwind all axes (X pitch, Y yaw, Z roll) back to straight, upright front-facing logo
        if (idleTime > 1.5) {
          restQ.copy(identityQ);
          const settleRamp = Math.min(1, (idleTime - 1.5) / 2.2);
          const settleAlpha = 1 - Math.exp(-dt * (1.05 * settleRamp));
          // Choose shortest quaternion hemisphere path so it never spins the long way around
          if (coinGroup.quaternion.dot(restQ) < 0) {
            restQ.set(-restQ.x, -restQ.y, -restQ.z, -restQ.w);
          }
          coinGroup.quaternion.slerp(restQ, settleAlpha).normalize();
        }
      }

      waveEnergy = waveEnergy > 0.01 ? waveEnergy * Math.exp(-dt * 1.4) : 0;

      // Gentle float, whisper-soft alive breathing tilt, & synced contact shadow
      const bob = Math.sin(elapsed * 1.3) * 0.075;
      rootGroup.position.y = 0.08 + bob;
      rootGroup.rotation.y = Math.sin(elapsed * 0.65) * 0.045;
      rootGroup.rotation.x = Math.cos(elapsed * 0.55) * 0.025;
      const shadowScale = 1 - bob * 0.6;
      shadowPlane.scale.set(shadowScale, shadowScale, 1);
      shadowMat.opacity = 0.85 - bob * 0.9;

      // Subtle glow intensity pulse with spin velocity
      const spinMag = Math.hypot(velX, velY, velZ);
      glowMat.opacity = 0.58 + Math.min(0.3, spinMag * 2.4) + Math.sin(elapsed * 1.8) * 0.05;

      // Update smooth 3D tensor wave strands spanning left-to-right behind the medallion
      const span = 14.5;
      for (let i = 0; i < waveLines.length; i++) {
        const wl = waveLines[i];
        const pos = wl.geo.attributes.position.array as Float32Array;
        for (let s = 0; s <= segments; s++) {
          const u = s / segments;
          const x = (u - 0.5) * span;
          // Envelope smoothly lifts on left/right sides and calms behind the center medallion
          const sideEnvelope = Math.min(1, Math.max(0.18, (Math.abs(x) - 0.9) / 2.2));
          const amp = (wl.amp + waveEnergy * 0.24) * sideEnvelope;
          const y =
            wl.baseY +
            Math.sin(x * wl.freq + elapsed * (1.2 + i * 0.06) + wl.phase) * amp +
            Math.cos(x * wl.freq * 0.5 - elapsed * 0.8 + wl.phase) * amp * 0.45;
          const z = wl.z + Math.sin(x * 0.35 + elapsed * 0.7 + wl.phase) * 0.28;
          const base = s * 3;
          pos[base] = x;
          pos[base + 1] = y;
          pos[base + 2] = z;
        }
        wl.geo.attributes.position.needsUpdate = true;
        wl.mat.opacity = Math.min(0.68, wl.baseOpacity + waveEnergy * 0.24);
      }

      // Animate flanking telemetry bars
      for (let i = 0; i < barMeta.length; i++) {
        const bm = barMeta[i];
        const h = bm.baseH * (0.45 + 0.65 * Math.abs(Math.sin(elapsed * 1.35 + bm.phase)));
        dummy.position.set(bm.x, -1.42 + h / 2, bm.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, h + waveEnergy * 0.28, 1);
        dummy.updateMatrix();
        barInstanced.setMatrixAt(i, dummy.matrix);
      }
      barInstanced.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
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
      glowGeo.dispose();
      shadowGeo.dispose();
      barGeo.dispose();
      waveGeometries.forEach((g) => g.dispose());

      chromeMat.dispose();
      brushedSteelMat.dispose();
      accentBlueMat.dispose();
      faceMatFront.dispose();
      faceMatBack.dispose();
      glassLensMat.dispose();
      glowMat.dispose();
      shadowMat.dispose();
      barMat.dispose();
      waveMaterials.forEach((m) => m.dispose());

      glowTex.dispose();
      shadowTex.dispose();
      logoTexture?.dispose();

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
      <div className="relative w-full py-16 px-6 flex items-center justify-center">
        <div className="relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center">
          <Image
            src="/images/shaids-logo.png"
            alt="SHAIDS Emblem"
            fill
            sizes="160px"
            className="object-contain drop-shadow-[0_14px_30px_rgba(12,40,104,0.22)]"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[380px] sm:h-[440px] md:h-[500px]">
      {/* Flanking Unboxed Editorial Telemetry Specs (Desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex flex-col justify-center gap-6 absolute inset-y-0 left-8 xl:left-12 z-10"
      >
        {LEFT_META.map((item) => (
          <div key={item.label} className="space-y-1">
            <div className="font-mono text-[9.5px] font-medium uppercase tracking-[1.4px] text-[#0a2a60]/60">
              {item.label}
            </div>
            <div className="font-mono text-[11.5px] font-semibold uppercase tracking-[1.2px] text-[#071e46]/85">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex flex-col justify-center items-end text-right gap-6 absolute inset-y-0 right-8 xl:right-12 z-10"
      >
        {RIGHT_META.map((item) => (
          <div key={item.label} className="space-y-1">
            <div className="font-mono text-[9.5px] font-medium uppercase tracking-[1.4px] text-[#0a2a60]/60">
              {item.label}
            </div>
            <div className="font-mono text-[11.5px] font-semibold uppercase tracking-[1.2px] text-[#071e46]/85">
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
