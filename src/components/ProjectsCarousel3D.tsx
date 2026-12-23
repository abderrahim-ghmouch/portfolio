import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import * as THREE from "three";
import { Link, useNavigate } from "react-router-dom";
import type { ProjectItem } from "../data/profile";

export interface CarouselEntry {
  to: string;
  title: string;
  description: string;
  icon: ProjectItem["icon"] | "plus";
  year?: string;
  tech?: string[];
  cta: string;
  shade: [string, string, string];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawIcon(
  ctx: CanvasRenderingContext2D,
  icon: CarouselEntry["icon"],
  cx: number,
  cy: number,
) {
  ctx.save();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.translate(cx, cy);

  if (icon === "plus") {
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(18, 0);
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 18);
    ctx.stroke();
  } else if (icon === "layers") {
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(22, -6);
    ctx.lineTo(0, 6);
    ctx.lineTo(-22, -6);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-22, 4);
    ctx.lineTo(0, 16);
    ctx.lineTo(22, 4);
    ctx.stroke();
  } else if (icon === "rocket") {
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.quadraticCurveTo(14, -8, 12, 12);
    ctx.lineTo(0, 20);
    ctx.lineTo(-12, 12);
    ctx.quadraticCurveTo(-14, -8, 0, -22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -4, 4.5, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // sparkles
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(5, -5);
    ctx.lineTo(20, 0);
    ctx.lineTo(5, 5);
    ctx.lineTo(0, 20);
    ctx.lineTo(-5, 5);
    ctx.lineTo(-20, 0);
    ctx.lineTo(-5, -5);
    ctx.closePath();
    ctx.stroke();
  }

  ctx.restore();
}

function createFaceTexture(
  entry: CarouselEntry,
  index: number,
): THREE.CanvasTexture {
  const w = 640;
  const h = 640;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Monochrome gradient background
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, entry.shade[0]);
  grad.addColorStop(0.55, entry.shade[1]);
  grad.addColorStop(1, entry.shade[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Light grain
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle = `rgba(255,255,255,${(Math.random() * 0.045).toFixed(3)})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle top highlight sheen
  const sheen = ctx.createLinearGradient(0, 0, 0, h * 0.42);
  sheen.addColorStop(0, "rgba(255,255,255,0.12)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h * 0.42);

  // Crisp inner frame
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 18, 18, w - 36, h - 36, 26);
  ctx.stroke();

  // Icon box
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  drawRoundedRect(ctx, 52, 54, 96, 96, 22);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  drawIcon(ctx, entry.icon, 100, 102);

  // Index / year badge
  ctx.fillStyle = "rgba(255,255,255,0.68)";
  ctx.font = '600 22px "Atkinson Hyperlegible", system-ui, sans-serif';
  ctx.textAlign = "right";
  ctx.fillText(entry.year ?? `0${index + 1}`, w - 54, 106);
  ctx.textAlign = "left";

  // Title
  ctx.fillStyle = "#ffffff";
  ctx.font = '600 56px "Fraunces", Georgia, serif';
  ctx.fillText(entry.title, 52, 240);

  // Description wrapped
  ctx.fillStyle = "rgba(255,255,255,0.86)";
  ctx.font = '400 28px "Atkinson Hyperlegible", system-ui, sans-serif';
  const words = entry.description.split(/\s+/);
  let line = "";
  let cursorY = 300;
  const maxWidth = w - 104;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, 52, cursorY);
      line = word;
      cursorY += 40;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 52, cursorY);

  // Tech pills
  if (entry.tech && entry.tech.length > 0) {
    let tx = 52;
    const ty = h - 148;
    ctx.font = '500 20px "Atkinson Hyperlegible", system-ui, sans-serif';
    for (const label of entry.tech.slice(0, 3)) {
      const tw = ctx.measureText(label).width + 32;
      if (tx + tw > w - 52) break;
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      drawRoundedRect(ctx, tx, ty, tw, 40, 20);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fillText(label, tx + 16, ty + 27);
      tx += tw + 12;
    }
  }

  // Bottom CTA bar
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, h - 86);
  ctx.lineTo(w - 52, h - 86);
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = '600 24px "Atkinson Hyperlegible", system-ui, sans-serif';
  ctx.fillText(`${entry.cta}  ↗`, 52, h - 44);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function ProjectsCarousel3D({ entries }: { entries: CarouselEntry[] }) {
  const navigate = useNavigate();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; moved: boolean }>({
    active: false,
    startX: 0,
    moved: false,
  });

  useEffect(() => {
    activeRef.current = activeIndex;
  }, [activeIndex]);

  const step = (delta: number) => {
    setActiveIndex((prev) => {
      const next = (prev + delta + entries.length) % entries.length;
      return next;
    });
  };

  // Keyboard arrows handled at the page level; keep button/drag controls here.

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = host.clientWidth || 880;
    const height = host.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.12, 8.6);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.05);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(3.5, 4.5, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xcfe4ff, 0.55);
    rimLight.position.set(-4, -1, 4);
    scene.add(rimLight);

    const boxGeom = new THREE.BoxGeometry(2.75, 2.75, 0.42);
    const sideMat = new THREE.MeshStandardMaterial({
      color: 0x1e1f22,
      roughness: 0.45,
      metalness: 0.25,
    });

    const textures: THREE.CanvasTexture[] = [];
    const faceMats: THREE.MeshStandardMaterial[] = [];
    const meshes: THREE.Mesh[] = [];

    entries.forEach((entry, i) => {
      const tex = createFaceTexture(entry, i);
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      textures.push(tex);

      const frontMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.38,
        metalness: 0.12,
      });
      faceMats.push(frontMat);

      const mesh = new THREE.Mesh(boxGeom, [
        sideMat,
        sideMat,
        sideMat,
        sideMat,
        frontMat,
        sideMat,
      ]);
      mesh.userData = { index: i };
      scene.add(mesh);
      meshes.push(mesh);
    });

    const raycaster = new THREE.Raycaster();
    const mouseNdc = new THREE.Vector2();

    const handlePointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointerRef.current.x =
        ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointerRef.current.y =
        ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (dragRef.current.active) {
        if (Math.abs(event.clientX - dragRef.current.startX) > 12) {
          dragRef.current.moved = true;
        }
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      dragRef.current = { active: true, startX: event.clientX, moved: false };
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = event.clientX - dragRef.current.startX;
      const wasDrag = dragRef.current.moved && Math.abs(dx) > 48;
      dragRef.current.active = false;

      if (wasDrag) {
        setActiveIndex((prev) =>
          dx < 0
            ? (prev + 1) % entries.length
            : (prev - 1 + entries.length) % entries.length,
        );
        return;
      }

      const rect = host.getBoundingClientRect();
      mouseNdc.x =
        ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      mouseNdc.y =
        -((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(mouseNdc, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.index as number;
        if (hitIdx === activeRef.current) {
          navigate(entries[hitIdx].to);
        } else {
          setActiveIndex(hitIdx);
        }
      }
    };

    const handleResize = () => {
      const nw = host.clientWidth || 880;
      const nh = host.clientHeight || 420;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    host.addEventListener("pointermove", handlePointerMove);
    host.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("resize", handleResize);

    const spacing = 3.25;
    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      const t = (now - startTime) * 0.001;
      const current = activeRef.current;

      meshes.forEach((mesh, i) => {
        let offset = i - current;
        if (offset > entries.length / 2) offset -= entries.length;
        if (offset < -entries.length / 2) offset += entries.length;

        const absOff = Math.abs(offset);
        const isCenter = offset === 0;

        const targetX = offset * spacing;
        const targetZ = isCenter ? 0.9 : -1.1 - (absOff - 1) * 0.7;
        const targetY = Math.sin(t * 1.4 + i * 1.1) * (isCenter ? 0.06 : 0.03);
        const targetScale = isCenter
          ? 1.06
          : Math.max(0.72, 0.86 - (absOff - 1) * 0.1);
        const targetRotY = isCenter
          ? pointerRef.current.x * 0.14
          : -Math.sign(offset) * 0.42;
        const targetRotX = isCenter ? -pointerRef.current.y * 0.1 : 0;

        mesh.position.x += (targetX - mesh.position.x) * 0.09;
        mesh.position.y += (targetY - mesh.position.y) * 0.09;
        mesh.position.z += (targetZ - mesh.position.z) * 0.09;
        mesh.rotation.y += (targetRotY - mesh.rotation.y) * 0.09;
        mesh.rotation.x += (targetRotX - mesh.rotation.x) * 0.09;

        const nextScale = mesh.scale.x + (targetScale - mesh.scale.x) * 0.09;
        mesh.scale.set(nextScale, nextScale, nextScale);
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("resize", handleResize);
      textures.forEach((tex) => tex.dispose());
      faceMats.forEach((mat) => mat.dispose());
      sideMat.dispose();
      boxGeom.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [entries, navigate]);

  const activeEntry = entries[activeIndex];

  return (
    <div className="space-y-3">
      <div
        ref={hostRef}
        className="relative h-[clamp(360px,62dvh,580px)] w-full cursor-grab select-none active:cursor-grabbing"
        aria-label="3D horizontal project boxes carousel"
      />

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-4">
        <div className="min-w-0">
          <p className="font-display text-lg font-medium text-fg sm:text-xl">
            {activeEntry.title}
          </p>
          <p className="text-sm text-muted">{activeEntry.description}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous project"
            className="neon-flash-btn relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
          </button>

          <div className="flex items-center gap-1.5 px-1">
            {entries.map((entry, idx) => (
              <button
                key={entry.to}
                type="button"
                aria-label={`Show ${entry.title}`}
                aria-current={idx === activeIndex ? "true" : undefined}
                onClick={() => setActiveIndex(idx)}
                className={[
                  "h-2 cursor-pointer rounded-full transition-all duration-300",
                  idx === activeIndex
                    ? "w-6 bg-fg"
                    : "w-2 bg-fg/25 hover:bg-fg/50",
                ].join(" ")}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next project"
            className="neon-flash-btn relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
          </button>

          <Link
            to={activeEntry.to}
            className="neon-flash-btn relative ml-1 inline-flex items-center gap-1.5 rounded-full border border-transparent bg-fg px-4 py-2 text-xs font-semibold text-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {activeEntry.cta}
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
          </Link>
        </div>
      </div>
    </div>
  );
}
