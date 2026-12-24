import { useEffect, useRef } from "react";
import * as THREE from "three";

interface SocialBadge3DProps {
  brand: "linkedin" | "instagram";
  hovered: boolean;
  active?: boolean;
}

function createBrandTexture(brand: "linkedin" | "instagram") {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  if (brand === "linkedin") {
    // Bold brushed yellow/dark contrast plate for LinkedIn
    ctx.fillStyle = "#0b0e14";
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, size - 28, size - 28);

    ctx.fillStyle = "#facc15";
    ctx.font = "900 132px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("in", size / 2, size / 2 + 8);
  } else {
    // Sleek dark + yellow/cyan neon camera glyph for Instagram
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, "#141822");
    grad.addColorStop(1, "#090b10");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, size - 28, size - 28);

    // Camera rounded square
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(54, 54, size - 108, size - 108, 34);
    ctx.stroke();

    // Lens circle
    ctx.strokeStyle = "#67e8f9";
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 34, 0, Math.PI * 2);
    ctx.stroke();

    // Flash dot
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(size - 82, 82, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function SocialBadge3D({
  brand,
  hovered,
  active = true,
}: SocialBadge3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(hovered);
  const activeRef = useRef(active);
  const resumeRef = useRef<(() => void) | null>(null);
  hoveredRef.current = hovered;
  activeRef.current = active;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = 52;
    const height = 52;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.1);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Metallic 3D cube tile with front/back textured faces
    const texture = createBrandTexture(brand);
    const sideMat = new THREE.MeshStandardMaterial({
      color: brand === "linkedin" ? 0xfacc15 : 0x22d3ee,
      metalness: 0.78,
      roughness: 0.24,
      emissive: brand === "linkedin" ? 0x6b5300 : 0x0b4b58,
      emissiveIntensity: 0.45,
    });
    const faceMat = new THREE.MeshStandardMaterial({
      map: texture ?? undefined,
      color: 0xffffff,
      metalness: 0.35,
      roughness: 0.32,
      emissive: 0x3f3200,
      emissiveIntensity: 0.28,
    });

    const geometry = new THREE.BoxGeometry(1.75, 1.75, 0.42);
    const mesh = new THREE.Mesh(geometry, [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      faceMat,
      faceMat,
    ]);
    scene.add(mesh);

    const ambient = new THREE.AmbientLight(0xffffff, 1.25);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xfffbeb, 2.2);
    key.position.set(2.5, 3, 4);
    scene.add(key);

    const rim = new THREE.PointLight(
      brand === "linkedin" ? 0xfacc15 : 0x22d3ee,
      4,
      10,
    );
    rim.position.set(-2.5, -1.5, 2.5);
    scene.add(rim);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let rafId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const animate = () => {
      if (disposed || !activeRef.current || document.hidden) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (reducedMotion) {
        mesh.rotation.set(0.08, -0.14, 0);
      } else {
        const targetRotY = hoveredRef.current
          ? Math.sin(t * 3.4) * 0.42 + 0.22
          : Math.sin(t * 1.15) * 0.24;
        const targetRotX = hoveredRef.current
          ? Math.cos(t * 2.8) * 0.22 - 0.08
          : Math.cos(t * 0.9) * 0.1;
        mesh.rotation.y += (targetRotY - mesh.rotation.y) * 0.12;
        mesh.rotation.x += (targetRotX - mesh.rotation.x) * 0.12;
        const targetScale = hoveredRef.current ? 1.12 : 1;
        mesh.scale.x += (targetScale - mesh.scale.x) * 0.14;
        mesh.scale.y += (targetScale - mesh.scale.y) * 0.14;
        mesh.scale.z += (targetScale - mesh.scale.z) * 0.14;
        sideMat.emissiveIntensity = hoveredRef.current ? 1.1 : 0.45;
      }

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (!disposed && !rafId && activeRef.current && !document.hidden) {
        animate();
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    };

    resumeRef.current = startLoop;
    document.addEventListener("visibilitychange", onVisibility);
    renderer.render(scene, camera);
    startLoop();

    return () => {
      disposed = true;
      resumeRef.current = null;
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(rafId);
      geometry.dispose();
      sideMat.dispose();
      faceMat.dispose();
      texture?.dispose();
      renderer.dispose();
    };
  }, [brand]);

  // Resume rendering cleanly when returning to the Contact slide
  useEffect(() => {
    if (active) {
      resumeRef.current?.();
    }
  }, [active]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="h-[52px] w-[52px] shrink-0"
    />
  );
}
