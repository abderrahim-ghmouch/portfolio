interface TraceDef {
  d: string;
  endX: number;
  endY: number;
  length: number;
}

interface ViaDef {
  x: number;
  y: number;
  r?: number;
}

interface MiniChipDef {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CircuitVariant {
  chipX: number;
  chipY: number;
  flipX?: boolean;
  flipY?: boolean;
  traces: TraceDef[];
  vias: ViaDef[];
  miniChips?: MiniChipDef[];
}

export const CPU_CIRCUIT_VARIANTS: CircuitVariant[] = [
  {
    chipX: 204,
    chipY: 14,
    traces: [
      { d: 'M204 20 H156 L132 44 H74', endX: 74, endY: 44, length: 140 },
      { d: 'M204 27 H168 L148 47 H112 L96 63 H62', endX: 62, endY: 63, length: 158 },
      { d: 'M204 34 H178 L162 50 H136', endX: 136, endY: 50, length: 75 },
      { d: 'M210 40 V62 L188 84 V120', endX: 188, endY: 120, length: 92 },
      { d: 'M217 40 V74 L199 92 H152 L138 106 H96', endX: 96, endY: 106, length: 168 },
      { d: 'M224 40 V66 L242 84 V122', endX: 242, endY: 122, length: 92 },
      { d: 'M230 22 H246 L252 28 V54', endX: 252, endY: 54, length: 52 },
      { d: 'M156 44 L144 56 V88 L128 104', endX: 128, endY: 104, length: 72 },
    ],
    vias: [
      { x: 156, y: 44, r: 1.9 },
      { x: 132, y: 44, r: 1.7 },
      { x: 112, y: 47, r: 1.6 },
      { x: 188, y: 84, r: 1.8 },
      { x: 152, y: 92, r: 1.7 },
      { x: 44, y: 118, r: 2.2 },
    ],
    miniChips: [{ x: 24, y: 106, w: 16, h: 12 }],
  },
  {
    chipX: 204,
    chipY: 14,
    flipY: true,
    traces: [
      { d: 'M204 20 H164 L140 44 H88', endX: 88, endY: 44, length: 126 },
      { d: 'M204 27 H172 L152 47 H124 L106 65 H58', endX: 58, endY: 65, length: 160 },
      { d: 'M204 34 H182 L166 50 V72', endX: 166, endY: 72, length: 68 },
      { d: 'M210 40 V74 L188 96 H142 L126 112 H76', endX: 76, endY: 112, length: 186 },
      { d: 'M217 40 V66 L201 82 V118', endX: 201, endY: 118, length: 86 },
      { d: 'M224 40 V62 L240 78 V108', endX: 240, endY: 108, length: 76 },
      { d: 'M230 28 H248 L254 34 V62', endX: 254, endY: 62, length: 54 },
      { d: 'M142 96 L130 84 H98 L82 68', endX: 82, endY: 68, length: 72 },
    ],
    vias: [
      { x: 140, y: 44, r: 1.8 },
      { x: 124, y: 47, r: 1.6 },
      { x: 188, y: 96, r: 1.9 },
      { x: 142, y: 96, r: 1.7 },
      { x: 98, y: 84, r: 1.6 },
    ],
    miniChips: [{ x: 22, y: 20, w: 14, h: 14 }],
  },
  {
    chipX: 204,
    chipY: 14,
    flipX: true,
    traces: [
      { d: 'M204 20 H152 L128 44 H66', endX: 66, endY: 44, length: 148 },
      { d: 'M204 27 H166 L146 47 H106 L88 65 H52', endX: 52, endY: 65, length: 166 },
      { d: 'M204 34 H180 L166 48 V78 L152 92', endX: 152, endY: 92, length: 90 },
      { d: 'M210 40 V68 L192 86 V122', endX: 192, endY: 122, length: 90 },
      { d: 'M217 40 V76 L201 92 H160 L144 108 H84', endX: 84, endY: 108, length: 182 },
      { d: 'M224 40 V60 L242 78 V116', endX: 242, endY: 116, length: 84 },
      { d: 'M230 20 H248 L254 26 V50', endX: 254, endY: 50, length: 50 },
      { d: 'M128 44 V68 L112 84 H74', endX: 74, endY: 84, length: 84 },
    ],
    vias: [
      { x: 128, y: 44, r: 1.9 },
      { x: 106, y: 47, r: 1.6 },
      { x: 192, y: 86, r: 1.8 },
      { x: 160, y: 92, r: 1.7 },
      { x: 112, y: 84, r: 1.6 },
    ],
    miniChips: [{ x: 20, y: 104, w: 18, h: 12 }],
  },
  {
    chipX: 204,
    chipY: 14,
    flipX: true,
    flipY: true,
    traces: [
      { d: 'M204 20 H162 L138 44 H78', endX: 78, endY: 44, length: 136 },
      { d: 'M204 27 H170 L150 47 H116 L96 67 H56', endX: 56, endY: 67, length: 162 },
      { d: 'M204 34 H182 L168 48 H144 L132 60', endX: 132, endY: 60, length: 82 },
      { d: 'M210 40 V66 L190 86 H154 L138 102 H80', endX: 80, endY: 102, length: 164 },
      { d: 'M217 40 V74 L199 92 V122', endX: 199, endY: 122, length: 90 },
      { d: 'M224 40 V60 L244 80 V110', endX: 244, endY: 110, length: 78 },
      { d: 'M230 26 H246 L252 32 V58', endX: 252, endY: 58, length: 52 },
      { d: 'M154 86 L140 72 H110 L96 58', endX: 96, endY: 58, length: 70 },
    ],
    vias: [
      { x: 138, y: 44, r: 1.8 },
      { x: 150, y: 47, r: 1.6 },
      { x: 190, y: 86, r: 1.9 },
      { x: 154, y: 86, r: 1.7 },
      { x: 110, y: 72, r: 1.6 },
    ],
    miniChips: [{ x: 24, y: 22, w: 16, h: 12 }],
  },
];

const CHIP_PINS =
  'M6 -3 V0 M13 -3 V0 M20 -3 V0 M6 26 V29 M13 26 V29 M20 26 V29 M-3 6 H0 M-3 13 H0 M-3 20 H0 M26 6 H29 M26 13 H29 M26 20 H29';

export function CpuCircuit({ variant = 0 }: { variant?: number }) {
  const cfg = CPU_CIRCUIT_VARIANTS[variant % CPU_CIRCUIT_VARIANTS.length];
  const scaleX = cfg.flipX ? -1 : 1;
  const scaleY = cfg.flipY ? -1 : 1;
  const delay = `${(variant * 0.55).toFixed(2)}s`;

  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 260 140"
        preserveAspectRatio="none"
        className="cpu-circuit pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden rounded-sm opacity-[0.28]"
        style={{
          transform: `scale(${scaleX}, ${scaleY})`,
        }}
      >
      {/* Base circuit traces */}
      {cfg.traces.map((trace, i) => (
        <path
          key={`base-${i}`}
          d={trace.d}
          fill="none"
          stroke="var(--cpu-color)"
          strokeWidth={1.1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {/* Travelling current pulse (stroke-dashoffset, CSS only) */}
      {cfg.traces.map((trace, i) => (
        <path
          key={`pulse-${i}`}
          d={trace.d}
          fill="none"
          stroke="var(--cpu-color)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={`22 ${trace.length + 40}`}
          className="cpu-pulse"
          style={{
            ['--cpu-len' as string]: `${trace.length + 62}`,
            animationDelay: `${(i * 0.18).toFixed(2)}s`,
          }}
        />
      ))}

      {/* Intermediate via pads */}
      {cfg.vias.map((via, i) => (
        <circle
          key={`via-${i}`}
          cx={via.x}
          cy={via.y}
          r={via.r ?? 1.7}
          fill="var(--cpu-color)"
          fillOpacity={0.35}
          stroke="var(--cpu-color)"
          strokeWidth={0.8}
        />
      ))}

      {/* Small round end nodes + tiny spark */}
      {cfg.traces.map((trace, i) => (
        <g key={`node-${i}`}>
          <circle
            cx={trace.endX}
            cy={trace.endY}
            r={2.5}
            fill="none"
            stroke="var(--cpu-color)"
            strokeWidth={1.1}
          />
          <circle
            cx={trace.endX}
            cy={trace.endY}
            r={3.2}
            fill="var(--cpu-color)"
            className="cpu-spark"
            style={{
              animationDelay: `${(i * 0.18 + 0.72).toFixed(2)}s`,
            }}
          />
        </g>
      ))}

      {/* Secondary mini chips / pads */}
      {cfg.miniChips?.map((mc, i) => (
        <g key={`mini-${i}`} transform={`translate(${mc.x}, ${mc.y})`}>
          <rect
            x="0"
            y="0"
            width={mc.w}
            height={mc.h}
            rx="1.5"
            fill="none"
            stroke="var(--cpu-color)"
            strokeWidth={1}
          />
          <rect
            x="3"
            y="3"
            width={mc.w - 6}
            height={mc.h - 6}
            rx="0.8"
            fill="var(--cpu-color)"
            fillOpacity={0.22}
          />
          <path
            d={`M${mc.w * 0.3} -2.5 V0 M${mc.w * 0.7} -2.5 V0 M${mc.w * 0.3} ${mc.h} V${mc.h + 2.5} M${mc.w * 0.7} ${mc.h} V${mc.h + 2.5} M-2.5 ${mc.h * 0.5} H0 M${mc.w} ${mc.h * 0.5} H${mc.w + 2.5}`}
            stroke="var(--cpu-color)"
            strokeWidth={0.9}
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* Main CPU chip in corner */}
      <g transform={`translate(${cfg.chipX}, ${cfg.chipY})`}>
        <path
          d={CHIP_PINS}
          stroke="var(--cpu-color)"
          strokeWidth={1.1}
          strokeLinecap="round"
        />
        <rect
          x="0"
          y="0"
          width="26"
          height="26"
          rx="3"
          fill="none"
          stroke="var(--cpu-color)"
          strokeWidth={1.3}
        />
        <rect
          x="6.5"
          y="6.5"
          width="13"
          height="13"
          rx="1.5"
          fill="var(--cpu-color)"
          fillOpacity={0.22}
          stroke="var(--cpu-color)"
          strokeWidth={0.9}
        />
      </g>
    </svg>

      {/* Electric yellow border */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
      >
        <rect
          x="0.5"
          y="0.5"
          width="calc(100% - 1px)"
          height="calc(100% - 1px)"
          rx="3"
          fill="none"
          stroke="var(--cpu-color)"
          strokeOpacity="0.45"
          strokeWidth="1.25"
        />
        <rect
          x="0.5"
          y="0.5"
          width="calc(100% - 1px)"
          height="calc(100% - 1px)"
          rx="3"
          fill="none"
          pathLength={100}
          stroke="var(--cpu-color)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="16 84"
          className="cpu-border-pulse"
          style={{ animationDelay: delay }}
        />
        <rect
          x="0.5"
          y="0.5"
          width="calc(100% - 1px)"
          height="calc(100% - 1px)"
          rx="3"
          fill="none"
          pathLength={100}
          stroke="var(--cpu-color)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray="5 95"
          className="cpu-border-spark"
          style={{ animationDelay: delay }}
        />
      </svg>
    </>
  );
}

/**
 * Draws the same CPU circuit design onto a 2D canvas (used on the grabbed 3D sticky note)
 * so the design stays on the card after clicking and bends with the curled paper.
 */
export function drawCpuCircuitOnCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  variant: number,
  isDark: boolean,
) {
  const cfg = CPU_CIRCUIT_VARIANTS[variant % CPU_CIRCUIT_VARIANTS.length];
  const color = isDark ? '#facc15' : '#8a6500';
  const sx = width / 260;
  const sy = height / 140;

  ctx.save();
  ctx.globalAlpha = 0.26;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Mirror transforms matching the SVG
  ctx.translate(cfg.flipX ? width : 0, cfg.flipY ? height : 0);
  ctx.scale(cfg.flipX ? -sx : sx, cfg.flipY ? -sy : sy);

  // Traces
  ctx.lineWidth = 1.15;
  for (const trace of cfg.traces) {
    const p = new Path2D(trace.d);
    ctx.stroke(p);
  }

  // Vias
  ctx.lineWidth = 0.8;
  for (const via of cfg.vias) {
    ctx.beginPath();
    ctx.arc(via.x, via.y, via.r ?? 1.7, 0, Math.PI * 2);
    ctx.globalAlpha = 0.1;
    ctx.fill();
    ctx.globalAlpha = 0.26;
    ctx.stroke();
  }

  // End nodes
  ctx.lineWidth = 1.15;
  for (const trace of cfg.traces) {
    ctx.beginPath();
    ctx.arc(trace.endX, trace.endY, 2.6, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Mini chips
  if (cfg.miniChips) {
    for (const mc of cfg.miniChips) {
      ctx.save();
      ctx.translate(mc.x, mc.y);
      ctx.lineWidth = 1;
      ctx.strokeRect(0, 0, mc.w, mc.h);
      ctx.globalAlpha = 0.08;
      ctx.fillRect(3, 3, mc.w - 6, mc.h - 6);
      ctx.globalAlpha = 0.26;
      const pins = new Path2D(
        `M${mc.w * 0.3} -2.5 V0 M${mc.w * 0.7} -2.5 V0 M${mc.w * 0.3} ${mc.h} V${mc.h + 2.5} M${mc.w * 0.7} ${mc.h} V${mc.h + 2.5} M-2.5 ${mc.h * 0.5} H0 M${mc.w} ${mc.h * 0.5} H${mc.w + 2.5}`,
      );
      ctx.stroke(pins);
      ctx.restore();
    }
  }

  // Main CPU chip
  ctx.save();
  ctx.translate(cfg.chipX, cfg.chipY);
  ctx.lineWidth = 1.15;
  ctx.stroke(new Path2D(CHIP_PINS));
  ctx.lineWidth = 1.35;
  ctx.strokeRect(0, 0, 26, 26);
  ctx.globalAlpha = 0.09;
  ctx.fillRect(6.5, 6.5, 13, 13);
  ctx.globalAlpha = 0.26;
  ctx.lineWidth = 0.9;
  ctx.strokeRect(6.5, 6.5, 13, 13);
  ctx.restore();

  ctx.restore();
}
