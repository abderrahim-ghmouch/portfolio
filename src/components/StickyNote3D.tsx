import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { drawCpuCircuitOnCanvas } from './CpuCircuit';

interface StickyNote3DProps {
  year: string;
  title: string;
  place: string;
  lines: string[];
  isDark: boolean;
  variant?: number;
  curlAmount?: number;
  className?: string;
}

function drawStickyCanvas(
  year: string,
  title: string,
  place: string,
  lines: string[],
  isDark: boolean,
  variant: number,
): HTMLCanvasElement {
  const w = 1024;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Base paper color
  ctx.fillStyle = isDark ? '#25262a' : '#f4f2ec';
  ctx.fillRect(0, 0, w, h);

  // Subtle top adhesive band tint
  const bandGrad = ctx.createLinearGradient(0, 0, 0, 96);
  bandGrad.addColorStop(0, isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.045)');
  bandGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(0, 0, w, 96);

  // Subtle paper grain speckles
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const a = Math.random() * 0.045;
    ctx.fillStyle = isDark ? `rgba(255,255,255,${a})` : `rgba(30,28,24,${a})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Electric yellow paper border
  ctx.strokeStyle = isDark ? 'rgba(250, 204, 21, 0.65)' : 'rgba(138, 101, 0, 0.55)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  // CPU circuit design behind text
  drawCpuCircuitOnCanvas(ctx, w, h, variant, isDark);

  // Year eyebrow
  ctx.fillStyle = '#b3202a';
  ctx.font = '600 28px "Atkinson Hyperlegible", system-ui, sans-serif';
  ctx.fillText(year.toUpperCase(), 76, 128);

  // Title
  ctx.fillStyle = isDark ? '#f5f5f5' : '#1c1c1f';
  ctx.font = '600 66px "Fraunces", Georgia, serif';
  ctx.fillText(title, 76, 210);

  // Place
  ctx.fillStyle = isDark ? '#a6adb8' : '#5a6270';
  ctx.font = '500 32px "Atkinson Hyperlegible", system-ui, sans-serif';
  ctx.fillText(place, 76, 266);

  // Wrapped body lines
  ctx.fillStyle = isDark ? 'rgba(242,243,245,0.92)' : 'rgba(28,28,31,0.9)';
  ctx.font = '400 36px "Atkinson Hyperlegible", system-ui, sans-serif';

  const maxWidth = w - 152;
  const lineHeight = 52;
  let cursorY = 356;

  for (const paragraph of lines) {
    const words = paragraph.split(/\s+/);
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, 76, cursorY);
        line = word;
        cursorY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, 76, cursorY);
      cursorY += lineHeight + 18;
    }
  }

  // Hint footer
  ctx.fillStyle = isDark ? '#9ca3af' : '#5a6270';
  ctx.font = '400 24px "Atkinson Hyperlegible", system-ui, sans-serif';
  ctx.fillText('Click or press Esc to stick back', 76, h - 64);

  return canvas;
}

export function StickyNote3D({
  year,
  title,
  place,
  lines,
  isDark,
  variant = 0,
  curlAmount = 0.55,
  className = '',
}: StickyNote3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = host.clientWidth || 480;
    const height = host.clientHeight || 360;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.z = 5.4;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    const textureCanvas = drawStickyCanvas(year, title, place, lines, isDark, variant);
    const texture = new THREE.CanvasTexture(textureCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const noteW = 4.2;
    const noteH = 3.15;
    const geometry = new THREE.PlaneGeometry(noteW, noteH, 14, 12);
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const baseZ = new Float32Array(pos.count);

    // Precompute curled bottom sticky-note shape (top pinned flat, bottom bends gently forward)
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      // 0 at top edge, 1 at bottom edge
      const normFromTop = Math.max(0, Math.min(1, (noteH / 2 - vy) / noteH));
      // Slight extra lift on bottom-right corner
      const cornerBoost = Math.max(0, (vx + noteW / 2) / noteW);
      const bend =
        Math.pow(normFromTop, 2.2) * (0.28 + cornerBoost * 0.24) * curlAmount;
      baseZ[i] = bend;
      pos.setZ(i, bend);
    }
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.9,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const ambient = new THREE.AmbientLight(0xffffff, isDark ? 1.15 : 1.05);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, isDark ? 0.9 : 0.7);
    keyLight.position.set(2.5, 4, 6);
    scene.add(keyLight);

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let rafId = 0;
    let disposed = false;
    const startTime = performance.now();

    const render = (now: number) => {
      if (disposed || document.hidden) {
        rafId = 0;
        return;
      }
      const elapsed = (now - startTime) * 0.001;

      if (!prefersReducedMotion) {
        // Gentle breathing curl on bottom edge
        const wave = Math.sin(elapsed * 1.9) * 0.045;
        for (let i = 0; i < pos.count; i++) {
          const vy = pos.getY(i);
          const normFromTop = Math.max(0, Math.min(1, (noteH / 2 - vy) / noteH));
          pos.setZ(i, baseZ[i] + Math.pow(normFromTop, 2) * wave);
        }
        pos.needsUpdate = true;
        geometry.computeVertexNormals();

        // Subtle hand-held tilt following pointer
        const targetRotY = pointerRef.current.x * 0.22;
        const targetRotX = -pointerRef.current.y * 0.16;
        mesh.rotation.y += (targetRotY - mesh.rotation.y) * 0.1;
        mesh.rotation.x += (targetRotX - mesh.rotation.x) * 0.1;
      }

      renderer.render(scene, camera);
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!disposed && !rafId && !prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    const handleMove = (event: MouseEvent) => {
      const rect = host.getBoundingClientRect();
      pointerRef.current.x =
        ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointerRef.current.y =
        ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };

    const handleResize = () => {
      const nw = host.clientWidth || 480;
      const nh = host.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    host.addEventListener('mousemove', handleMove);
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);
    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      host.removeEventListener('mousemove', handleMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      texture.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [curlAmount, isDark, lines, place, title, variant, year]);

  return (
    <div
      ref={hostRef}
      className={`h-[340px] w-full max-w-[min(520px,92vw)] sm:h-[390px] ${className}`}
    />
  );
}
