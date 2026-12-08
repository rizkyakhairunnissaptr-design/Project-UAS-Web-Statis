import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface HeroCloudBackdrop3DProps {
  paused?: boolean;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createRoundedPlateShape(size: number, radius: number): THREE.Shape {
  const half = size / 2;
  const r = Math.min(radius, half * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);
  return shape;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
    grad.addColorStop(0, 'rgba(2, 132, 199, 0.24)');
    grad.addColorStop(0.55, 'rgba(6, 182, 212, 0.11)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Reusable math objects outside animation loop (zero per-frame GC)
const _dummy = new THREE.Object3D();
const _packetPos = new THREE.Vector3();

export function HeroCloudBackdrop3D({ paused = false }: HeroCloudBackdrop3DProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const pausedRef = useRef(paused);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const mount = mountRef.current;
    if (!wrapper || !mount) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let disposed = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let envTarget: THREE.WebGLRenderTarget | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let frameId = 0;
    let initTimer = 0;
    let cleanupHandlers: (() => void) | null = null;

    const initScene = () => {
      if (disposed) return;

      const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 1024;
      const isSoftwareGl = isMobileViewport ? false : detectSoftwareWebGL();
      const useLightweightGlass = isSoftwareGl || isMobileViewport;

      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: !isSoftwareGl,
          powerPreference: isMobileViewport ? 'default' : 'high-performance',
        });
      } catch {
        setWebglUnavailable(true);
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.5 : 2)
      );
      renderer.setClearColor(0xf8fafc, 0);

      const canvas = renderer.domElement;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      mount.appendChild(canvas);

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0xf8fafc, 0.042);

      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
      camera.position.set(0, 1.55, 9.2);
      camera.lookAt(0, 0.15, 0);

      if (!isMobileViewport && !isSoftwareGl) {
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
        scene.environment = envTarget.texture;
        roomEnv.dispose();
        pmremGenerator.dispose();
      }

      // Three-point architectural lighting rig
      const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0xcbd5e1, isMobileViewport ? 1.2 : 0.95);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
      keyLight.position.set(6, 9, 6);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x06b6d4, 1.35);
      rimLight.position.set(-7, 4, -5);
      scene.add(rimLight);

      const fillLight = new THREE.PointLight(0x38bdf8, 1.15, 24);
      fillLight.position.set(3.2, 0.5, 4.5);
      scene.add(fillLight);

      const disposableGeometries: THREE.BufferGeometry[] = [];
      const disposableMaterials: THREE.Material[] = [];

      // -----------------------------------------------------------------------
      // 1. FULL-HERO DIGITAL CLOUD INFRASTRUCTURE WAVE TERRAIN
      // -----------------------------------------------------------------------
      const segX = isMobileViewport ? 28 : 44;
      const segZ = isMobileViewport ? 18 : 26;
      const waveGeo = new THREE.PlaneGeometry(32, 18, segX, segZ);
      waveGeo.rotateX(-Math.PI / 2);
      disposableGeometries.push(waveGeo);

      const wavePosAttr = waveGeo.attributes.position as THREE.BufferAttribute;
      const waveBaseY = new Float32Array(wavePosAttr.count);
      for (let i = 0; i < wavePosAttr.count; i++) {
        waveBaseY[i] = wavePosAttr.getY(i);
      }

      const waveWireMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.42,
      });
      disposableMaterials.push(waveWireMat);

      const waveTerrain = new THREE.Mesh(waveGeo, waveWireMat);
      waveTerrain.position.set(0, -2.55, -2.8);
      scene.add(waveTerrain);

      // Floating glowing grid intersection pulses across full hero floor
      const nodeDotGeo = new THREE.OctahedronGeometry(0.052, 0);
      const nodeDotMat = new THREE.MeshBasicMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.6,
      });
      disposableGeometries.push(nodeDotGeo);
      disposableMaterials.push(nodeDotMat);

      const terrainStep = isMobileViewport ? 4 : 3;
      const dotIndices: number[] = [];
      for (let i = 0; i < wavePosAttr.count; i += terrainStep) {
        dotIndices.push(i);
      }
      const terrainDots = new THREE.InstancedMesh(nodeDotGeo, nodeDotMat, dotIndices.length);
      terrainDots.frustumCulled = false;
      terrainDots.position.copy(waveTerrain.position);
      scene.add(terrainDots);

      // -----------------------------------------------------------------------
      // 2. FULL-WIDTH FLOATING CLOUD COMPUTE NODES (INSTANCED MESH)
      // -----------------------------------------------------------------------
      const cloudNodeGeo = new THREE.OctahedronGeometry(0.16, 0);
      const cloudNodeMat = new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        metalness: 0.15,
        roughness: 0.22,
        clearcoat: 0.7,
        transparent: true,
        opacity: 0.88,
      });
      disposableGeometries.push(cloudNodeGeo);
      disposableMaterials.push(cloudNodeMat);

      const cloudCount = isMobileViewport ? 22 : 34;
      const cloudInstanced = new THREE.InstancedMesh(cloudNodeGeo, cloudNodeMat, cloudCount);
      cloudInstanced.frustumCulled = false;

      const cloudSeeds: {
        x: number;
        y: number;
        z: number;
        scale: number;
        speed: number;
        phase: number;
      }[] = [];

      const cloudPalette = [
        new THREE.Color(0x0284c7),
        new THREE.Color(0x06b6d4),
        new THREE.Color(0xbae6fd),
        new THREE.Color(0x38bdf8),
      ];

      for (let i = 0; i < cloudCount; i++) {
        // Deterministic spatial distribution spanning full hero width
        const t = i / cloudCount;
        const x = -8.4 + t * 16.8 + Math.sin(i * 2.7) * 0.9;
        const y = -1.1 + Math.cos(i * 1.9) * 2.4;
        const z = -5.2 + (i % 5) * 1.25;
        const scale = 0.65 + (i % 4) * 0.25;
        cloudSeeds.push({
          x,
          y,
          z,
          scale,
          speed: 0.45 + (i % 5) * 0.12,
          phase: i * 0.75,
        });
        cloudInstanced.setColorAt(i, cloudPalette[i % cloudPalette.length]);
      }
      if (cloudInstanced.instanceColor) cloudInstanced.instanceColor.needsUpdate = true;
      scene.add(cloudInstanced);

      // -----------------------------------------------------------------------
      // 3. GLOBAL FIBER-OPTIC DATA STREAM ARCS & LIVE DATA PACKETS
      // -----------------------------------------------------------------------
      const hubAnchor = isMobileViewport
        ? new THREE.Vector3(0.4, 0.9, -1.8)
        : new THREE.Vector3(2.85, 0.2, 0.2);

      const arcEndpoints: THREE.Vector3[] = [
        new THREE.Vector3(-8.5, 1.9, -3.5),
        new THREE.Vector3(-6.2, -1.6, -2.0),
        new THREE.Vector3(-3.0, 2.7, -4.4),
        new THREE.Vector3(-0.8, -1.9, -1.5),
        new THREE.Vector3(7.4, 2.4, -3.2),
        new THREE.Vector3(7.8, -1.4, -1.8),
      ];

      const arcCurves: THREE.CatmullRomCurve3[] = [];
      const arcLineMat = new THREE.LineBasicMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.44,
      });
      const arcTubeMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.26,
      });
      disposableMaterials.push(arcLineMat, arcTubeMat);

      arcEndpoints.forEach((endPt, idx) => {
        const midPt = new THREE.Vector3()
          .addVectors(endPt, hubAnchor)
          .multiplyScalar(0.5);
        midPt.y += idx % 2 === 0 ? 1.45 : -0.95;
        midPt.z += idx % 2 === 0 ? -0.8 : 0.6;

        const curve = new THREE.CatmullRomCurve3([endPt, midPt, hubAnchor.clone()]);
        arcCurves.push(curve);

        const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.014, 6, false);
        disposableGeometries.push(tubeGeo);
        scene.add(new THREE.Mesh(tubeGeo, arcTubeMat));

        const pts = curve.getPoints(40);
        const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        disposableGeometries.push(lineGeo);
        scene.add(new THREE.Line(lineGeo, arcLineMat));
      });

      // Animated data packets streaming continuously along optical arcs
      const packetGeo = new THREE.SphereGeometry(0.068, 10, 10);
      const packetMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.92,
      });
      disposableGeometries.push(packetGeo);
      disposableMaterials.push(packetMat);

      const packetsPerArc = 2;
      const totalPackets = arcCurves.length * packetsPerArc;
      const packetInstanced = new THREE.InstancedMesh(packetGeo, packetMat, totalPackets);
      packetInstanced.frustumCulled = false;
      scene.add(packetInstanced);

      // -----------------------------------------------------------------------
      // 4. SIGNATURE 3-TIER HYPERSCALE DATA CENTER & CLOUD CORE SCULPTURE
      // -----------------------------------------------------------------------
      const heroGroup = new THREE.Group();
      heroGroup.position.copy(hubAnchor);
      heroGroup.scale.setScalar(isMobileViewport ? 0.78 : 1.05);
      scene.add(heroGroup);

      const shadowTex = createContactShadowTexture();
      const shadowGeo = new THREE.PlaneGeometry(3.8, 3.8);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.85,
      });
      disposableGeometries.push(shadowGeo);
      disposableMaterials.push(shadowMat);

      const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.y = -1.32;
      heroGroup.add(contactShadow);

      const basePlateMat = new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        metalness: 0.18,
        roughness: 0.25,
        clearcoat: 0.7,
        clearcoatRoughness: 0.18,
      });

      const midGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        metalness: 0.05,
        roughness: 0.12,
        transparent: true,
        opacity: useLightweightGlass ? 0.78 : 0.88,
        transmission: useLightweightGlass ? 0 : 0.45,
        thickness: 0.4,
        ior: 1.48,
        clearcoat: 0.9,
      });

      const topPlateMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.1,
        roughness: 0.16,
        transparent: true,
        opacity: 0.94,
        clearcoat: 0.85,
      });

      const blueAccentMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        metalness: 0.45,
        roughness: 0.22,
      });

      const cyanCoreMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.55,
        metalness: 0.25,
        roughness: 0.18,
      });

      const wireMat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.58,
      });

      const darkWireMat = new THREE.LineBasicMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.45,
      });

      disposableMaterials.push(
        basePlateMat,
        midGlassMat,
        topPlateMat,
        blueAccentMat,
        cyanCoreMat,
        wireMat,
        darkWireMat
      );

      const layerConfigs = [
        { y: -0.68, size: 2.02, depth: 0.18, mat: basePlateMat, edgeMat: darkWireMat },
        { y: -0.05, size: 1.68, depth: 0.16, mat: midGlassMat, edgeMat: wireMat },
        { y: 0.58, size: 1.34, depth: 0.14, mat: topPlateMat, edgeMat: darkWireMat },
      ];

      const layerMeshes: THREE.Group[] = [];

      layerConfigs.forEach((cfg, idx) => {
        const layerGroup = new THREE.Group();
        layerGroup.position.y = cfg.y;

        const shape = createRoundedPlateShape(cfg.size, 0.16);
        const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
          depth: cfg.depth,
          bevelEnabled: true,
          bevelThickness: 0.025,
          bevelSize: 0.025,
          bevelSegments: 2,
        });
        extrudeGeo.rotateX(Math.PI / 2);
        extrudeGeo.center();
        disposableGeometries.push(extrudeGeo);

        layerGroup.add(new THREE.Mesh(extrudeGeo, cfg.mat));

        const edges = new THREE.EdgesGeometry(extrudeGeo, 28);
        disposableGeometries.push(edges);
        layerGroup.add(new THREE.LineSegments(edges, cfg.edgeMat));

        const bladeGeo = new THREE.BoxGeometry(cfg.size * 0.52, 0.045, 0.06);
        disposableGeometries.push(bladeGeo);
        [-0.24, 0, 0.24].forEach((offsetZ, bIdx) => {
          const blade = new THREE.Mesh(
            bladeGeo,
            idx === 1 || bIdx === 1 ? cyanCoreMat : blueAccentMat
          );
          blade.position.set(0, cfg.depth * 0.5 + 0.03, offsetZ * cfg.size * 0.55);
          layerGroup.add(blade);
        });

        heroGroup.add(layerGroup);
        layerMeshes.push(layerGroup);
      });

      const conduitGeo = new THREE.CylinderGeometry(0.026, 0.026, 1.32, 12);
      const nodeCapGeo = new THREE.SphereGeometry(0.065, 16, 16);
      disposableGeometries.push(conduitGeo, nodeCapGeo);

      const cornerOffsets: [number, number][] = [
        [-0.56, -0.56],
        [0.56, -0.56],
        [0.56, 0.56],
        [-0.56, 0.56],
      ];
      cornerOffsets.forEach(([x, z], idx) => {
        const pillar = new THREE.Mesh(conduitGeo, idx % 2 === 0 ? cyanCoreMat : blueAccentMat);
        pillar.position.set(x, -0.05, z);
        heroGroup.add(pillar);

        const topNode = new THREE.Mesh(nodeCapGeo, cyanCoreMat);
        topNode.position.set(x, 0.72, z);
        heroGroup.add(topNode);
      });

      const coreGeo = new THREE.OctahedronGeometry(0.28, 0);
      const coreWireGeo = new THREE.EdgesGeometry(coreGeo);
      disposableGeometries.push(coreGeo, coreWireGeo);

      const coreCrystal = new THREE.Mesh(coreGeo, cyanCoreMat);
      coreCrystal.position.set(0, 1.12, 0);
      coreCrystal.add(new THREE.LineSegments(coreWireGeo, wireMat));
      heroGroup.add(coreCrystal);

      const ringOuterGeo = new THREE.TorusGeometry(1.52, 0.012, 12, 96);
      const ringInnerGeo = new THREE.TorusGeometry(1.16, 0.01, 12, 80);
      disposableGeometries.push(ringOuterGeo, ringInnerGeo);

      const ringOuter = new THREE.Mesh(ringOuterGeo, blueAccentMat);
      ringOuter.rotation.x = Math.PI / 2.25;
      ringOuter.rotation.y = Math.PI / 10;
      heroGroup.add(ringOuter);

      const ringInner = new THREE.Mesh(ringInnerGeo, cyanCoreMat);
      ringInner.rotation.x = Math.PI / 1.85;
      ringInner.rotation.z = -Math.PI / 8;
      heroGroup.add(ringInner);

      const satelliteGeo = new THREE.IcosahedronGeometry(0.08, 0);
      disposableGeometries.push(satelliteGeo);
      const satellites = [
        { mesh: new THREE.Mesh(satelliteGeo, cyanCoreMat), radius: 1.52, speed: 0.55, phase: 0, yAmp: 0.22 },
        { mesh: new THREE.Mesh(satelliteGeo, blueAccentMat), radius: 1.52, speed: 0.55, phase: Math.PI, yAmp: 0.22 },
        { mesh: new THREE.Mesh(satelliteGeo, cyanCoreMat), radius: 1.16, speed: -0.75, phase: Math.PI / 2, yAmp: 0.15 },
      ];
      satellites.forEach((s) => heroGroup.add(s.mesh));

      // Responsive resizing
      const handleResize = () => {
        const width = mount.clientWidth;
        const height = mount.clientHeight;
        if (!renderer || width <= 0 || height <= 0) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      handleResize();

      resizeObserver = new ResizeObserver(() => {
        handleResize();
      });
      resizeObserver.observe(mount);

      // Full-hero mouse/pointer parallax
      const handlePointerMove = (e: PointerEvent) => {
        const rect = wrapper.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointerTarget.current.x = THREE.MathUtils.clamp(nx, -1, 1);
        pointerTarget.current.y = THREE.MathUtils.clamp(ny, -1, 1);
      };

      window.addEventListener('pointermove', handlePointerMove, { passive: true });

      let contextLost = false;
      const handleContextLost = (e: Event) => {
        e.preventDefault();
        contextLost = true;
      };
      const handleContextRestored = () => {
        contextLost = false;
      };
      canvas.addEventListener('webglcontextlost', handleContextLost);
      canvas.addEventListener('webglcontextrestored', handleContextRestored);

      if (!isSoftwareGl && !isMobileViewport) {
        renderer.compile(scene, camera);
      }

      const clock = new THREE.Clock();
      let simTime = 0;

      const afterDraw = (cb: () => void) => {
        if (!renderer) return;
        const gl = renderer.getContext() as WebGL2RenderingContext | null;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const renderFrame = () => {
        if (disposed || !renderer) return;
        if (!contextLost) {
          const dt = Math.min(clock.getDelta(), 0.05);
          const isStatic = prefersReducedMotion || pausedRef.current;

          if (!isStatic) {
            simTime += dt;
          }

          // Smooth camera drift + pointer parallax across full hero canvas
          const targetCamX = pointerTarget.current.x * 0.55 + Math.sin(simTime * 0.25) * 0.28;
          const targetCamY = 1.55 - pointerTarget.current.y * 0.28 + Math.cos(simTime * 0.3) * 0.1;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.2, dt || 0.016);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.2, dt || 0.016);
          camera.lookAt(0.4, 0.1, 0);

          if (!isStatic || simTime === 0) {
            // Update undulating digital infrastructure terrain wave
            for (let i = 0; i < wavePosAttr.count; i++) {
              const vx = wavePosAttr.getX(i);
              const vz = wavePosAttr.getZ(i);
              const wave =
                Math.sin(vx * 0.32 + simTime * 0.85) * 0.36 +
                Math.cos(vz * 0.42 - simTime * 0.65) * 0.28;
              wavePosAttr.setY(i, waveBaseY[i] + wave);
            }
            wavePosAttr.needsUpdate = true;

            for (let d = 0; d < dotIndices.length; d++) {
              const idx = dotIndices[d];
              _dummy.position.set(
                wavePosAttr.getX(idx),
                wavePosAttr.getY(idx) + 0.04,
                wavePosAttr.getZ(idx)
              );
              _dummy.rotation.set(0, simTime * 0.7 + d, 0);
              _dummy.scale.setScalar(0.85 + 0.25 * Math.sin(simTime * 1.4 + d));
              _dummy.updateMatrix();
              terrainDots.setMatrixAt(d, _dummy.matrix);
            }
            terrainDots.instanceMatrix.needsUpdate = true;

            // Update floating cloud compute nodes
            for (let i = 0; i < cloudCount; i++) {
              const seed = cloudSeeds[i];
              _dummy.position.set(
                seed.x + Math.sin(simTime * 0.35 + seed.phase) * 0.28,
                seed.y + Math.cos(simTime * seed.speed + seed.phase) * 0.22,
                seed.z
              );
              _dummy.rotation.set(simTime * 0.35 + seed.phase, simTime * 0.5 + seed.phase, 0);
              _dummy.scale.setScalar(seed.scale);
              _dummy.updateMatrix();
              cloudInstanced.setMatrixAt(i, _dummy.matrix);
            }
            cloudInstanced.instanceMatrix.needsUpdate = true;

            // Animate streaming optical data packets along spline curves
            let pIdx = 0;
            for (let a = 0; a < arcCurves.length; a++) {
              const curve = arcCurves[a];
              for (let k = 0; k < packetsPerArc; k++) {
                const progress = (simTime * 0.24 + a * 0.17 + k * 0.5) % 1;
                curve.getPointAt(progress, _packetPos);
                _dummy.position.copy(_packetPos);
                _dummy.rotation.set(0, 0, 0);
                _dummy.scale.setScalar(0.85 + Math.sin(progress * Math.PI) * 0.55);
                _dummy.updateMatrix();
                packetInstanced.setMatrixAt(pIdx, _dummy.matrix);
                pIdx++;
              }
            }
            packetInstanced.instanceMatrix.needsUpdate = true;

            // Animate primary 3-tier Hyperscale Cloud Sculpture
            const targetRotY = simTime * 0.22 + pointerTarget.current.x * 0.35;
            const targetRotX = pointerTarget.current.y * 0.14;
            heroGroup.rotation.y = THREE.MathUtils.damp(
              heroGroup.rotation.y,
              targetRotY,
              4.2,
              dt || 0.016
            );
            heroGroup.rotation.x = THREE.MathUtils.damp(
              heroGroup.rotation.x,
              targetRotX,
              4.2,
              dt || 0.016
            );

            coreCrystal.rotation.y = simTime * 0.9;
            coreCrystal.position.y = 1.12 + Math.sin(simTime * 2.1) * 0.06;

            ringOuter.rotation.z = simTime * 0.16;
            ringInner.rotation.y = -simTime * 0.24;

            layerMeshes.forEach((layer, idx) => {
              const baseY = layerConfigs[idx].y;
              layer.position.y = baseY + Math.sin(simTime * 1.4 + idx * 0.9) * 0.028;
            });

            satellites.forEach((sat) => {
              const angle = simTime * sat.speed + sat.phase;
              sat.mesh.position.set(
                Math.cos(angle) * sat.radius,
                Math.sin(angle * 1.4) * sat.yAmp,
                Math.sin(angle) * sat.radius
              );
              sat.mesh.rotation.y = simTime * 1.2;
            });
          }

          renderer.render(scene, camera);
        }

        if (prefersReducedMotion) return;

        if (isSoftwareGl) {
          afterDraw(renderFrame);
        } else {
          frameId = requestAnimationFrame(renderFrame);
        }
      };

      if (prefersReducedMotion) {
        renderFrame();
      } else if (isSoftwareGl) {
        afterDraw(renderFrame);
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }

      cleanupHandlers = () => {
        window.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('webglcontextlost', handleContextLost);
        canvas.removeEventListener('webglcontextrestored', handleContextRestored);

        disposableGeometries.forEach((g) => g.dispose());
        disposableMaterials.forEach((m) => m.dispose());
        shadowTex.dispose();
        envTarget?.dispose();
        renderer?.dispose();
        if (canvas.parentNode === mount) {
          mount.removeChild(canvas);
        }
      };
    };

    initTimer = window.setTimeout(initScene, 60);

    return () => {
      disposed = true;
      window.clearTimeout(initTimer);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver?.disconnect();
      cleanupHandlers?.();
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {webglUnavailable ? (
        <div className="w-full h-full flex items-center justify-end pr-8 lg:pr-20 opacity-45">
          <svg
            viewBox="0 0 360 300"
            className="w-full max-w-[340px] h-auto"
            role="presentation"
          >
            <polygon points="180,36 290,96 180,156 70,96" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
            <polygon points="180,86 290,146 180,206 70,146" fill="#E0F2FE" stroke="#06B6D4" strokeWidth="2" />
            <polygon points="180,136 290,196 180,256 70,196" fill="#F8FAFC" stroke="#0284C7" strokeWidth="2" />
          </svg>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-full" />
      )}
    </div>
  );
}
