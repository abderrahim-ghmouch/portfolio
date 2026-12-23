/**
 * Continuous yellow PCB circuit bus running seamlessly across all 5 horizontal
 * slides inside OnePage.tsx (viewBox 0..5000 x 0..900 -> 1000 units per page):
 *   Home (0..1000) -> Projects (1000..2000) -> About (2000..3000)
 *   -> Work/Timeline (3000..4000): routes UP off top edge at entry, leaving the
 *      timeline clean, then re-emerges from bottom edge before Contact
 *   -> Contact (4000..5000): terminal fan-out cluster
 */

// Segment A: Home -> Projects -> About -> routes UP out the top edge at Timeline entry
const ENTRY_TRACES = [
  "M 760 440 L 980 440 L 1060 360 L 1820 360 L 1900 440 L 2740 440 L 2980 200 L 2980 0",
  "M 790 462 L 990 462 L 1070 382 L 1810 382 L 1890 462 L 2750 462 L 3004 208 L 3004 0",
  "M 810 484 L 1000 484 L 1080 404 L 1800 404 L 1880 484 L 2760 484 L 3028 216 L 3028 0",
  "M 830 506 L 1010 506 L 1090 426 L 1790 426 L 1870 506 L 2770 506 L 3052 224 L 3052 0",
  "M 850 528 L 1020 528 L 1100 448 L 1780 448 L 1860 528 L 2780 528 L 3076 232 L 3076 0",
  "M 880 550 L 1030 550 L 1110 470 L 1770 470 L 1850 550 L 2790 550 L 3100 240 L 3100 0",
];

// Segment B: Re-emerges from bottom-left heading into Contact -> fanned-out terminal cluster
const EXIT_TRACES = [
  "M 3890 900 L 3890 540 L 4000 430 L 4560 430",
  "M 3914 900 L 3914 552 L 4014 452 L 4630 452 L 4700 382 L 4860 382",
  "M 3938 900 L 3938 564 L 4028 474 L 4680 474 L 4770 564 L 4890 564",
  "M 3962 900 L 3962 576 L 4042 496 L 4600 496 L 4670 426 L 4790 426",
  "M 3986 900 L 3986 588 L 4056 518 L 4650 518 L 4720 588 L 4820 588",
  "M 4010 900 L 4010 600 L 4070 540 L 4520 540 L 4590 610 L 4700 610",
];

// Branching 45° spurs with solid dots or hollow rings across the pages
const SPURS: Array<{ d: string; cx: number; cy: number; hollow?: boolean }> = [
  // Home exit spurs (right edge of Home slide)
  { d: "M 760 440 L 700 380 L 640 380", cx: 640, cy: 380, hollow: true },
  { d: "M 850 528 L 780 598 L 710 598", cx: 710, cy: 598 },
  { d: "M 920 440 L 970 390 L 970 290 L 1020 240", cx: 1020, cy: 240, hollow: true },

  // Projects slide branches (1000..2000)
  { d: "M 1220 360 L 1280 300 L 1280 220", cx: 1280, cy: 220 },
  { d: "M 1420 470 L 1480 530 L 1480 620 L 1540 680", cx: 1540, cy: 680, hollow: true },
  { d: "M 1590 360 L 1640 310 L 1720 310", cx: 1720, cy: 310 },
  { d: "M 1680 470 L 1620 530 L 1560 530", cx: 1560, cy: 530 },

  // About slide branches (2000..3000)
  { d: "M 2180 440 L 2240 380 L 2240 280 L 2290 230", cx: 2290, cy: 230, hollow: true },
  { d: "M 2360 550 L 2420 610 L 2490 610", cx: 2490, cy: 610 },
  { d: "M 2540 440 L 2600 380 L 2680 380", cx: 2680, cy: 380 },
  { d: "M 2640 550 L 2590 600 L 2590 690", cx: 2590, cy: 690, hollow: true },

  // Small spur marking the upward departure at Timeline left edge (keeps middle clear)
  { d: "M 2980 180 L 2930 130 L 2880 130", cx: 2880, cy: 130 },
  // Small spur marking the bottom-left re-entry heading into Contact
  { d: "M 3890 710 L 3830 770 L 3780 770", cx: 3780, cy: 770, hollow: true },

  // Contact slide terminal fan-out cluster (4000..5000) matching reference
  { d: "M 4210 430 L 4270 370 L 4270 260", cx: 4270, cy: 260 },
  { d: "M 4340 430 L 4410 360 L 4410 290 L 4460 240", cx: 4460, cy: 240, hollow: true },
  { d: "M 4420 540 L 4480 600 L 4480 700", cx: 4480, cy: 700 },
  { d: "M 4560 430 L 4630 360 L 4720 360", cx: 4720, cy: 360 },
  { d: "M 4650 518 L 4700 468 L 4810 468", cx: 4810, cy: 468, hollow: true },
  { d: "M 4770 564 L 4820 614 L 4820 710", cx: 4820, cy: 710 },
  { d: "M 4860 382 L 4910 332 L 4950 332", cx: 4950, cy: 332 },
  { d: "M 4890 564 L 4940 514 L 4970 514", cx: 4970, cy: 514, hollow: true },
];

const ALL_MAIN_TRACES = [...ENTRY_TRACES, ...EXIT_TRACES];

export function PageCircuitBus() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 5000 900"
      preserveAspectRatio="none"
      className="page-circuit-bus pointer-events-none absolute inset-0 z-0 h-full w-full"
      fill="none"
    >
      {/* Subtle drop-shadow under bus lines */}
      <g
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pcb-bus-base"
      >
        {ALL_MAIN_TRACES.map((d, i) => (
          <path key={`m-${i}`} d={d} vectorEffect="non-scaling-stroke" />
        ))}
        {SPURS.map((s, i) => (
          <path key={`s-${i}`} d={s.d} vectorEffect="non-scaling-stroke" />
        ))}
      </g>

      {/* Travelling energy pulses racing smoothly along both segments */}
      <g
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pcb-bus-pulses"
      >
        {ALL_MAIN_TRACES.map((d, i) => (
          <path
            key={`p-${i}`}
            d={d}
            pathLength={100}
            className="pcb-bus-pulse"
            style={{
              animationDuration: `${(i < 6 ? 6.8 : 5.4) + (i % 3) * 1.2}s`,
              animationDelay: `${-i * 1.15}s`,
            }}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>

      {/* Solid dots & hollow ring pads */}
      <g className="pcb-bus-nodes">
        {SPURS.map((s, i) =>
          s.hollow ? (
            <circle
              key={`nh-${i}`}
              cx={s.cx}
              cy={s.cy}
              r="7.5"
              className="pcb-node-hollow"
              vectorEffect="non-scaling-stroke"
            />
          ) : (
            <circle
              key={`ns-${i}`}
              cx={s.cx}
              cy={s.cy}
              r="6.5"
              className="pcb-node-solid"
              vectorEffect="non-scaling-stroke"
            />
          ),
        )}
      </g>
    </svg>
  );
}
