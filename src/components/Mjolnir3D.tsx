import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Mjolnir3DProps {
  isDark: boolean;
  striking: boolean;
}

export function Mjolnir3D({ isDark, striking }: Mjolnir3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    isDark,
    striking,
    hovered: false,
    strikeStart: 0,
  });

  stateRef.current.isDark = isDark;
  if (striking && !stateRef.current.striking) {
    stateRef.current.strikeStart = performance.now();
  }
  stateRef.current.striking = striking;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const size = 112;
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.1, 5.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.65);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(3.2, 4.5, 4.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.4);
    rimLight.position.set(-3.5, 1.8, -2.5);
    scene.add(rimLight);

    const thunderLight = new THREE.PointLight(0xfacc15, 2.2, 8);
    thunderLight.position.set(0.4, 0.8, 2.2);
    scene.add(thunderLight);

    // Hammer group
    const hammer = new THREE.Group();
    hammer.rotation.z = -0.34;
    hammer.rotation.x = 0.22;
    scene.add(hammer);

    // Materials
    const steelMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x94a3b8 : 0x64748b,
      metalness: 0.92,
      roughness: 0.24,
    });

    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x475569 : 0x334155,
      metalness: 0.88,
      roughness: 0.34,
    });

    const collarMat = new THREE.MeshStandardMaterial({
      color: 0xd4a373,
      metalness: 0.85,
      roughness: 0.28,
    });

    const leatherMat = new THREE.MeshStandardMaterial({
      color: 0x5c331c,
      metalness: 0.12,
      roughness: 0.78,
    });

    const runeMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 1.8,
      metalness: 0.2,
      roughness: 0.2,
    });

    // Bevelled Hammer Head (ExtrudeGeometry)
    const headShape = new THREE.Shape();
    const hw = 0.78;
    const hh = 0.42;
    const ch = 0.14;
    headShape.moveTo(-hw + ch, hh);
    headShape.lineTo(hw - ch, hh);
    headShape.lineTo(hw, hh - ch);
    headShape.lineTo(hw, -hh + ch);
    headShape.lineTo(hw - ch, -hh);
    headShape.lineTo(-hw + ch, -hh);
    headShape.lineTo(-hw, -hh + ch);
    headShape.lineTo(-hw, hh - ch);
    headShape.closePath();

    const headGeo = new THREE.ExtrudeGeometry(headShape, {
      depth: 0.76,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 2,
    });
    headGeo.center();

    const headMesh = new THREE.Mesh(headGeo, steelMat);
    headMesh.position.y = 0.62;
    hammer.add(headMesh);

    // Engraved side bands on hammer head
    const bandGeo = new THREE.BoxGeometry(0.11, 0.9, 0.94);
    const leftBand = new THREE.Mesh(bandGeo, darkSteelMat);
    leftBand.position.set(-0.56, 0.62, 0);
    hammer.add(leftBand);

    const rightBand = new THREE.Mesh(bandGeo, darkSteelMat);
    rightBand.position.set(0.56, 0.62, 0);
    hammer.add(rightBand);

    // Glowing yellow lightning rune on front & back faces
    const boltShape = new THREE.Shape();
    boltShape.moveTo(0.06, 0.26);
    boltShape.lineTo(-0.14, 0.02);
    boltShape.lineTo(0.01, 0.02);
    boltShape.lineTo(-0.08, -0.26);
    boltShape.lineTo(0.15, 0.04);
    boltShape.lineTo(0.0, 0.04);
    boltShape.closePath();

    const boltGeo = new THREE.ExtrudeGeometry(boltShape, {
      depth: 0.025,
      bevelEnabled: false,
    });
    boltGeo.center();

    const frontBolt = new THREE.Mesh(boltGeo, runeMat);
    frontBolt.position.set(0, 0.62, 0.465);
    hammer.add(frontBolt);

    const backBolt = new THREE.Mesh(boltGeo, runeMat);
    backBolt.position.set(0, 0.62, -0.465);
    backBolt.rotation.y = Math.PI;
    hammer.add(backBolt);

    // Top metallic cap
    const topCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.09, 12),
      collarMat,
    );
    topCap.position.y = 1.13;
    hammer.add(topCap);

    // Neck collar
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.14, 0.16, 16),
      collarMat,
    );
    collar.position.y = 0.08;
    hammer.add(collar);

    // Leather-wrapped handle
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.118, 1.18, 18),
      leatherMat,
    );
    handle.position.y = -0.58;
    hammer.add(handle);

    // Torus grip wraps
    const wrapGeo = new THREE.TorusGeometry(0.12, 0.022, 8, 20);
    for (let i = 0; i < 6; i += 1) {
      const wrap = new THREE.Mesh(wrapGeo, i % 2 === 0 ? collarMat : darkSteelMat);
      wrap.rotation.x = Math.PI / 2 + 0.12;
      wrap.position.y = -0.18 - i * 0.16;
      hammer.add(wrap);
    }

    // Metallic pommel
    const pommel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.13, 0.2, 16),
      steelMat,
    );
    pommel.position.y = -1.2;
    hammer.add(pommel);

    // Leather wrist strap loop
    const strap = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.024, 8, 24),
      leatherMat,
    );
    strap.position.set(0, -1.42, 0);
    strap.rotation.y = Math.PI / 4;
    hammer.add(strap);

    // Hover listener on parent button
    const onEnter = () => {
      stateRef.current.hovered = true;
    };
    const onLeave = () => {
      stateRef.current.hovered = false;
    };
    container.addEventListener('pointerenter', onEnter);
    container.addEventListener('pointerleave', onLeave);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderStatic = () => {
      hammer.rotation.y = 0.45;
      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      renderStatic();
    } else {
      const animate = () => {
        rafId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const s = stateRef.current;

        steelMat.color.setHex(s.isDark ? 0xa3b3c6 : 0x64748b);
        darkSteelMat.color.setHex(s.isDark ? 0x475569 : 0x334155);

        // Idle float + spin (faster on hover)
        const baseSpin = s.hovered ? 2.4 : 0.75;
        let targetRotZ = -0.32 + Math.sin(t * 1.4) * 0.05;
        let targetRotX = 0.22 + Math.cos(t * 1.1) * 0.06;
        let targetY = Math.sin(t * 1.9) * 0.09;
        let glowIntensity = s.hovered ? 3.2 : 1.7 + Math.sin(t * 2.8) * 0.35;
        let pointIntensity = s.hovered ? 5.5 : 2.3 + Math.sin(t * 2.8) * 0.45;

        // Strike slam animation
        if (s.striking) {
          const elapsed = (performance.now() - s.strikeStart) / 520;
          const p = Math.min(1, Math.max(0, elapsed));
          if (p < 0.32) {
            // Wind up
            const k = p / 0.32;
            targetRotZ = -0.32 - k * 0.85;
            targetY = k * 0.22;
          } else if (p < 0.62) {
            // Strike down
            const k = (p - 0.32) / 0.3;
            targetRotZ = -1.17 + k * 1.75;
            targetY = 0.22 - k * 0.34;
          } else {
            // Settle back
            const k = (p - 0.62) / 0.38;
            targetRotZ = 0.58 - k * 0.9;
            targetY = -0.12 + k * 0.12;
          }
          glowIntensity = 5.5;
          pointIntensity = 12 * (1 - p * 0.45);
        }

        hammer.rotation.y += baseSpin * 0.016;
        hammer.rotation.z += (targetRotZ - hammer.rotation.z) * 0.2;
        hammer.rotation.x += (targetRotX - hammer.rotation.x) * 0.16;
        hammer.position.y += (targetY - hammer.position.y) * 0.18;

        runeMat.emissiveIntensity +=
          (glowIntensity - runeMat.emissiveIntensity) * 0.22;
        thunderLight.intensity +=
          (pointIntensity - thunderLight.intensity) * 0.24;

        renderer.render(scene, camera);
      };
      animate();
    }

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('pointerenter', onEnter);
      container.removeEventListener('pointerleave', onLeave);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-auto h-[112px] w-[112px] cursor-pointer"
    />
  );
}
