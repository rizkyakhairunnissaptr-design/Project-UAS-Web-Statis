import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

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
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(2, 132, 199, 0.22)');
    grad.addColorStop(0.5, 'rgba(6, 182, 212, 0.10)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function HeroNodeSculpture3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const mount = mountRef.current;
    if (!container || !mount) return;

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

      const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;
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
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.5 : 2)
      );
      renderer.setClearColor(0x000000, 0);

      const canvas = renderer.domElement;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      mount.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
      camera.position.set(4.1, 3.1, 4.7);
      camera.lookAt(0, 0.05, 0);

      // Procedural studio reflections on desktop only (avoid mobile main-thread PMREM stall)
      if (!isMobileViewport && !isSoftwareGl) {
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
        scene.environment = envTarget.texture;
        roomEnv.dispose();
        pmremGenerator.dispose();
      }

      // 3-Point studio lighting rig
      const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0xcbd5e1, isMobileViewport ? 1.15 : 0.9);
      scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(5, 7, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x06b6d4, 1.35);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x38bdf8, 1.1, 18);
    fillLight.position.set(2.5, -1.5, 3.5);
    scene.add(fillLight);

    // Master sculpture group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.8, 3.8);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.32;
    scene.add(contactShadow);

    // Materials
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
      opacity: 0.55,
    });

    const darkWireMat = new THREE.LineBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.45,
    });

    // Stack of 3 architectural hyperscale compute layers
    const layerConfigs = [
      { y: -0.68, size: 2.05, depth: 0.18, mat: basePlateMat, edgeMat: darkWireMat },
      { y: -0.05, size: 1.72, depth: 0.16, mat: midGlassMat, edgeMat: wireMat },
      { y: 0.58, size: 1.38, depth: 0.14, mat: topPlateMat, edgeMat: darkWireMat },
    ];

    const layerMeshes: THREE.Group[] = [];
    const disposableGeometries: THREE.BufferGeometry[] = [shadowGeo];
    const disposableMaterials: THREE.Material[] = [
      shadowMat,
      basePlateMat,
      midGlassMat,
      topPlateMat,
      blueAccentMat,
      cyanCoreMat,
      wireMat,
      darkWireMat,
    ];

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

      const plateMesh = new THREE.Mesh(extrudeGeo, cfg.mat);
      layerGroup.add(plateMesh);

      const edges = new THREE.EdgesGeometry(extrudeGeo, 28);
      disposableGeometries.push(edges);
      const edgeLine = new THREE.LineSegments(edges, cfg.edgeMat);
      layerGroup.add(edgeLine);

      // Rack blade louver strips on base & top layers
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

      rootGroup.add(layerGroup);
      layerMeshes.push(layerGroup);
    });

    // Vertical optical fiber conduits at 4 corners
    const conduitGeo = new THREE.CylinderGeometry(0.026, 0.026, 1.32, 12);
    const nodeCapGeo = new THREE.SphereGeometry(0.065, 16, 16);
    disposableGeometries.push(conduitGeo, nodeCapGeo);

    const cornerOffsets: [number, number][] = [
      [-0.58, -0.58],
      [0.58, -0.58],
      [0.58, 0.58],
      [-0.58, 0.58],
    ];
    cornerOffsets.forEach(([x, z], idx) => {
      const pillar = new THREE.Mesh(conduitGeo, idx % 2 === 0 ? cyanCoreMat : blueAccentMat);
      pillar.position.set(x, -0.05, z);
      rootGroup.add(pillar);

      const topNode = new THREE.Mesh(nodeCapGeo, cyanCoreMat);
      topNode.position.set(x, 0.72, z);
      rootGroup.add(topNode);
    });

    // Central floating AI/Cloud Core crystal above top layer
    const coreGeo = new THREE.OctahedronGeometry(0.28, 0);
    const coreWireGeo = new THREE.EdgesGeometry(coreGeo);
    disposableGeometries.push(coreGeo, coreWireGeo);

    const coreCrystal = new THREE.Mesh(coreGeo, cyanCoreMat);
    coreCrystal.position.set(0, 1.1, 0);
    const coreWire = new THREE.LineSegments(coreWireGeo, wireMat);
    coreCrystal.add(coreWire);
    rootGroup.add(coreCrystal);

    // Precision orbital telemetry rings
    const ringOuterGeo = new THREE.TorusGeometry(1.55, 0.012, 12, 96);
    const ringInnerGeo = new THREE.TorusGeometry(1.18, 0.01, 12, 80);
    disposableGeometries.push(ringOuterGeo, ringInnerGeo);

    const ringOuter = new THREE.Mesh(ringOuterGeo, blueAccentMat);
    ringOuter.rotation.x = Math.PI / 2.25;
    ringOuter.rotation.y = Math.PI / 10;
    rootGroup.add(ringOuter);

    const ringInner = new THREE.Mesh(ringInnerGeo, cyanCoreMat);
    ringInner.rotation.x = Math.PI / 1.85;
    ringInner.rotation.z = -Math.PI / 8;
    rootGroup.add(ringInner);

    // Orbiting satellite nodes
    const satelliteGeo = new THREE.IcosahedronGeometry(0.08, 0);
    disposableGeometries.push(satelliteGeo);
    const satellites: { mesh: THREE.Mesh; radius: number; speed: number; phase: number; yAmp: number }[] = [
      { mesh: new THREE.Mesh(satelliteGeo, cyanCoreMat), radius: 1.55, speed: 0.55, phase: 0, yAmp: 0.22 },
      { mesh: new THREE.Mesh(satelliteGeo, blueAccentMat), radius: 1.55, speed: 0.55, phase: Math.PI, yAmp: 0.22 },
      { mesh: new THREE.Mesh(satelliteGeo, cyanCoreMat), radius: 1.18, speed: -0.75, phase: Math.PI / 2, yAmp: 0.15 },
    ];
    satellites.forEach((s) => rootGroup.add(s.mesh));

    // Resize observer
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

    // Pointer parallax handlers
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTarget.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerLeave = () => {
      pointerTarget.current.x = 0;
      pointerTarget.current.y = 0;
    };

    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);

    // WebGL context loss guard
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
        const elapsed = clock.getElapsedTime();

        if (!prefersReducedMotion) {
          const targetRotY = elapsed * 0.22 + pointerTarget.current.x * 0.38;
          const targetRotX = pointerTarget.current.y * 0.18;
          rootGroup.rotation.y = THREE.MathUtils.damp(rootGroup.rotation.y, targetRotY, 4.5, dt);
          rootGroup.rotation.x = THREE.MathUtils.damp(rootGroup.rotation.x, targetRotX, 4.5, dt);

          coreCrystal.rotation.y = elapsed * 0.9;
          coreCrystal.position.y = 1.12 + Math.sin(elapsed * 2.1) * 0.06;

          ringOuter.rotation.z = elapsed * 0.16;
          ringInner.rotation.y = -elapsed * 0.24;

          layerMeshes.forEach((layer, idx) => {
            const baseY = layerConfigs[idx].y;
            layer.position.y = baseY + Math.sin(elapsed * 1.4 + idx * 0.9) * 0.028;
          });

          satellites.forEach((sat) => {
            const angle = elapsed * sat.speed + sat.phase;
            sat.mesh.position.set(
              Math.cos(angle) * sat.radius,
              Math.sin(angle * 1.4) * sat.yAmp,
              Math.sin(angle) * sat.radius
            );
            sat.mesh.rotation.y = elapsed * 1.2;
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
      renderer.render(scene, camera);
    } else if (isSoftwareGl) {
      afterDraw(renderFrame);
    } else {
      frameId = requestAnimationFrame(renderFrame);
    }

    cleanupHandlers = () => {
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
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

    initTimer = window.setTimeout(initScene, 80);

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
      ref={containerRef}
      className="relative w-full h-[360px] sm:h-[430px] lg:h-[470px] rounded-xl border border-slate-200 bg-sky-50/40 overflow-hidden select-none"
      aria-label="Interactive 3D Cloud and Data Center Infrastructure Visualization"
    >
      {/* Subtle architectural corner markers */}
      <div
        className="absolute inset-0 bg-arch-grid-subtle opacity-70 pointer-events-none"
        aria-hidden="true"
      />

      {webglUnavailable ? (
        <div className="relative z-10 w-full h-full flex items-center justify-center p-8">
          <svg
            viewBox="0 0 320 280"
            className="w-full max-w-[280px] h-auto"
            role="img"
            aria-label="Isometric Cloud Architecture Diagram"
          >
            <polygon points="160,36 270,96 160,156 50,96" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
            <polygon points="160,84 270,144 160,204 50,144" fill="#E0F2FE" stroke="#06B6D4" strokeWidth="2" />
            <polygon points="160,132 270,192 160,252 50,192" fill="#F8FAFC" stroke="#0284C7" strokeWidth="2" />
          </svg>
        </div>
      ) : (
        <div ref={mountRef} className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing" />
      )}

      {/* Clean non-blur footer caption inside pedestal (no backdrop-blur over WebGL) */}
      <div className="absolute inset-x-4 bottom-4 z-20 flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-white/95 border border-slate-200/90 text-xs pointer-events-none">
        <span className="font-medium text-slate-700">
          Hyperscale Cloud &amp; Node Topology
        </span>
        <span className="font-mono text-[11px] font-medium text-cyan-600 tabular-nums">
          3-Tier · Interactive
        </span>
      </div>
    </div>
  );
}
