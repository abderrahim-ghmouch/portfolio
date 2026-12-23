import { useEffect, useRef, useState } from 'react';

interface CasablancaCircuitMapProps {
  pulseKey: number;
  handshake: boolean;
}

const MOSQUE_TRACES = [
  // Minaret traces
  'M 270 118 H 294 L 306 130 V 170',
  'M 340 120 V 164 L 326 178 V 210',
  'M 274 148 H 302 L 314 160 V 192',
  'M 332 146 H 316 L 300 162 V 196',
  'M 282 186 H 320 L 332 198 V 228',
  'M 272 214 H 298 L 312 228 H 338',
  'M 294 238 V 258 H 328',
  // Base hall traces
  'M 186 286 H 236 L 252 302 H 290',
  'M 212 318 H 264 L 284 298 V 274',
  'M 232 342 H 286 L 306 322 H 352',
  'M 318 272 V 302 L 340 324 H 374',
  'M 358 270 L 382 294 V 332',
  'M 392 272 V 310 L 414 332 H 434',
  'M 192 332 H 230 L 244 346',
  'M 286 350 V 326 L 304 308',
  'M 334 350 V 330 L 350 314',
];

const TWIN_LEFT_TRACES = [
  'M 102 196 H 134 L 146 208 V 244',
  'M 148 214 H 116 L 106 224 V 276',
  'M 104 252 H 130 L 142 264 V 312',
  'M 148 286 H 118 L 108 296 V 336',
  'M 118 320 H 146',
];

const TWIN_RIGHT_TRACES = [
  'M 164 198 H 192 L 204 210 V 256',
  'M 206 232 H 178 L 166 244 V 292',
  'M 166 268 H 194 L 206 280 V 324',
  'M 204 306 H 174 L 164 316 V 342',
];

const GATE_TRACES = [
  'M 380 296 H 404 L 416 308 V 336',
  'M 382 326 H 404 L 412 318',
  'M 468 296 H 446 L 434 308 V 324',
  'M 476 312 H 458 L 448 322 V 344',
  'M 454 340 H 482',
  'M 412 288 V 306',
];

const LIGHTHOUSE_TRACES = [
  'M 526 244 V 274 L 534 282 V 314',
  'M 544 250 V 278 L 538 284 V 328',
  'M 522 302 H 532 L 540 310',
  'M 520 330 H 548',
  'M 522 342 H 544',
];

export function CasablancaCircuitMap({
  pulseKey,
  handshake,
}: CasablancaCircuitMapProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.12 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure
      ref={rootRef}
      data-visible={inView || true ? 'true' : 'false'}
      data-handshake={handshake ? 'true' : 'false'}
      className="casa-skyline-wrap relative w-full"
    >
      <svg
        viewBox="0 0 600 410"
        className="casa-skyline-svg block h-auto w-full overflow-visible"
        role="img"
        aria-label="Live circuit skyline of Casablanca with Hassan II Mosque, Twin Center, Medina Gate, El Hank Lighthouse beams over the sea, and a moving red tramway"
      >
        <defs>
          <clipPath id="casa-tram-clip">
            <rect x="0" y="0" width="600" height="410" />
          </clipPath>

          {/* Lighthouse sweeping sea beams */}
          <linearGradient id="casa-beam-left" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.82" />
            <stop offset="35%" stopColor="#c084fc" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="casa-beam-right" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.82" />
            <stop offset="35%" stopColor="#c084fc" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="casa-sea-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* CASABLANCA glowing circuit title with travelling energy pulse */}
        <g aria-hidden="true">
          <text
            x="300"
            y="54"
            textAnchor="middle"
            className="casa-skyline-title-base"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fontSize="38"
            fontWeight="700"
            letterSpacing="10"
          >
            CASABLANCA
          </text>
          <text
            x="300"
            y="54"
            textAnchor="middle"
            className="casa-skyline-title-energy"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fontSize="38"
            fontWeight="700"
            letterSpacing="10"
          >
            CASABLANCA
          </text>
        </g>

        {/* === EL HANK LIGHTHOUSE (Manara) — Sea beams === */}
        <g className="casa-manara-beams" transform="translate(535, 198)">
          <g className="casa-beam-sweep">
            {/* Left sweeping beam */}
            <polygon
              points="0,-4 -155,-44 -155,34 0,6"
              fill="url(#casa-beam-left)"
            />
            {/* Right sweeping beam */}
            <polygon
              points="0,-4 105,-34 105,28 0,6"
              fill="url(#casa-beam-right)"
            />
            {/* Sharp guiding ray lines */}
            <line x1="0" y1="0" x2="-150" y2="-22" stroke="#fef9c3" strokeWidth="1" strokeOpacity="0.55" />
            <line x1="0" y1="0" x2="100" y2="-16" stroke="#fef9c3" strokeWidth="1" strokeOpacity="0.55" />
          </g>
        </g>

        {/* Subtle shimmering Atlantic sea band around lighthouse base */}
        <g className="casa-sea-band">
          <rect x="478" y="346" width="116" height="24" rx="4" fill="url(#casa-sea-grad)" />
          <path
            d="M 484 354 Q 498 349 512 354 T 540 354 T 568 354 T 592 354"
            fill="none"
            className="casa-sea-wave"
            strokeWidth="1.4"
          />
          <path
            d="M 490 362 Q 508 358 526 362 T 562 362 T 588 362"
            fill="none"
            className="casa-sea-wave casa-sea-wave-alt"
            strokeWidth="1.2"
          />
        </g>

        {/* === HASSAN II MOSQUE (Gold / Yellow) === */}
        <g className="casa-building casa-gold">
          {/* Minaret top spire */}
          <polygon
            points="286,104 307,84 328,104 328,118 286,118"
            className="casa-bldg-fill casa-stroke-gold"
            strokeWidth="2.4"
          />
          {/* Minaret shaft */}
          <rect
            x="264"
            y="118"
            width="86"
            height="146"
            className="casa-bldg-fill casa-stroke-gold"
            strokeWidth="2.6"
          />
          {/* Base prayer hall */}
          <polygon
            points="178,278 194,264 432,264 448,278 448,354 178,354"
            className="casa-bldg-fill casa-stroke-gold"
            strokeWidth="2.6"
          />
          {/* Gold circuit traces + energy pulses */}
          <path d="M 294 108 L 320 112" className="casa-pcb-trace casa-trace-gold" />
          {MOSQUE_TRACES.map((d, i) => (
            <g key={`mq-${i}`}>
              <path d={d} className="casa-pcb-trace casa-trace-gold" />
              <path
                d={d}
                pathLength={100}
                className="casa-energy-pulse casa-pulse-gold"
                style={{
                  animationDuration: `${(2.4 + (i % 5) * 0.45).toFixed(2)}s`,
                  animationDelay: `${(-i * 0.35).toFixed(2)}s`,
                }}
              />
            </g>
          ))}
          {/* Highlighted via nodes */}
          {[
            [270, 118], [306, 170], [326, 210], [282, 186], [338, 228],
            [236, 286], [284, 274], [352, 322], [382, 332], [434, 332], [244, 346],
          ].map(([cx, cy], i) => (
            <circle key={`mn-${i}`} cx={cx} cy={cy} r="2.3" className="casa-dot-gold" />
          ))}
        </g>

        {/* === TWIN CENTER (Cyan / Blue) === */}
        <g className="casa-building casa-blue">
          {/* Left angled tower */}
          <polygon
            points="92,190 150,174 150,354 92,354"
            className="casa-bldg-fill casa-stroke-blue"
            strokeWidth="2.6"
          />
          {/* Right angled tower */}
          <polygon
            points="158,174 214,190 214,354 158,354"
            className="casa-bldg-fill casa-stroke-blue"
            strokeWidth="2.6"
          />
          {[...TWIN_LEFT_TRACES, ...TWIN_RIGHT_TRACES].map((d, i) => (
            <g key={`tw-${i}`}>
              <path d={d} className="casa-pcb-trace casa-trace-blue" />
              <path
                d={d}
                pathLength={100}
                className="casa-energy-pulse casa-pulse-blue"
                style={{
                  animationDuration: `${(2.2 + (i % 4) * 0.4).toFixed(2)}s`,
                  animationDelay: `${(-i * 0.42).toFixed(2)}s`,
                }}
              />
            </g>
          ))}
          {[
            [146, 244], [106, 276], [142, 312], [118, 320],
            [204, 256], [166, 292], [206, 324], [164, 342],
          ].map(([cx, cy], i) => (
            <circle key={`tn-${i}`} cx={cx} cy={cy} r="2.2" className="casa-dot-blue" />
          ))}
        </g>

        {/* === BAB MARRAKECH / MEDINA GATE (Emerald Green) === */}
        <g className="casa-building casa-green">
          <path
            d="M 372 354 V 286 H 394 V 274 H 416 V 286 H 426 V 274 H 448 V 286 H 460 V 274 H 482 V 286 H 494 V 354 H 458 V 326 Q 433 298 408 326 V 354 Z"
            className="casa-bldg-fill casa-stroke-green"
            strokeWidth="2.6"
          />
          {GATE_TRACES.map((d, i) => (
            <g key={`gt-${i}`}>
              <path d={d} className="casa-pcb-trace casa-trace-green" />
              <path
                d={d}
                pathLength={100}
                className="casa-energy-pulse casa-pulse-green"
                style={{
                  animationDuration: `${(2.3 + (i % 3) * 0.5).toFixed(2)}s`,
                  animationDelay: `${(-i * 0.38).toFixed(2)}s`,
                }}
              />
            </g>
          ))}
          {[[380, 296], [416, 336], [468, 296], [448, 344], [482, 340]].map(([cx, cy], i) => (
            <circle key={`gn-${i}`} cx={cx} cy={cy} r="2.2" className="casa-dot-green" />
          ))}
        </g>

        {/* === EL HANK LIGHTHOUSE / MANARA (Violet / Purple) === */}
        <g className="casa-building casa-purple">
          {/* Tower body */}
          <polygon
            points="521,226 549,226 557,354 513,354"
            className="casa-bldg-fill casa-stroke-purple"
            strokeWidth="2.5"
          />
          {/* Balcony */}
          <rect
            x="512"
            y="214"
            width="46"
            height="12"
            className="casa-bldg-fill casa-stroke-purple"
            strokeWidth="2.4"
          />
          {/* Lantern room (glowing bright like a sea beacon) */}
          <rect
            x="523"
            y="188"
            width="24"
            height="26"
            className="casa-beacon-glass casa-stroke-purple"
            strokeWidth="2.2"
          />
          {/* Dome cap */}
          <polygon
            points="520,188 535,168 550,188"
            className="casa-bldg-fill casa-stroke-purple"
            strokeWidth="2.4"
          />
          {LIGHTHOUSE_TRACES.map((d, i) => (
            <g key={`lh-${i}`}>
              <path d={d} className="casa-pcb-trace casa-trace-purple" />
              <path
                d={d}
                pathLength={100}
                className="casa-energy-pulse casa-pulse-purple"
                style={{
                  animationDuration: `${(2.1 + (i % 3) * 0.45).toFixed(2)}s`,
                  animationDelay: `${(-i * 0.35).toFixed(2)}s`,
                }}
              />
            </g>
          ))}
          {[[526, 244], [534, 314], [538, 328], [548, 330]].map(([cx, cy], i) => (
            <circle key={`ln-${i}`} cx={cx} cy={cy} r="2.1" className="casa-dot-purple" />
          ))}
        </g>

        {/* === VERTICAL POWER TIES TO BOTTOM RAIL === */}
        <line x1="307" y1="354" x2="307" y2="374" className="casa-rail-gold" strokeWidth="2.2" />
        <circle cx="307" cy="374" r="4" className="casa-bldg-fill casa-stroke-gold" strokeWidth="1.8" />
        <line x1="433" y1="354" x2="433" y2="374" className="casa-rail-green" strokeWidth="2.2" />
        <circle cx="433" cy="374" r="4" className="casa-bldg-fill casa-stroke-green" strokeWidth="1.8" />
        <line x1="535" y1="354" x2="535" y2="374" className="casa-rail-purple" strokeWidth="2.2" />
        <circle cx="535" cy="374" r="4" className="casa-bldg-fill casa-stroke-purple" strokeWidth="1.8" />

        {/* === BOTTOM CIRCUIT RAIL WITH LIVE ENERGY FLOW === */}
        <line x1="12" y1="374" x2="588" y2="374" className="casa-rail-gold" strokeWidth="2.2" />
        <path
          d="M 12 384 H 192 L 200 379 H 408 L 416 384 H 588"
          fill="none"
          className="casa-rail-gold"
          strokeWidth="2.2"
        />
        <line
          x1="12"
          y1="374"
          x2="588"
          y2="374"
          pathLength={100}
          className="casa-energy-pulse casa-rail-pulse"
        />

        {/* Extra focus/success surge along the rail */}
        {pulseKey > 0 && (
          <line
            key={`surge-${pulseKey}`}
            x1="12"
            y1="374"
            x2="588"
            y2="374"
            pathLength={100}
            className="casa-focus-surge"
          />
        )}

        {/* === MOVING RED CASA TRAMWAY === */}
        <g clipPath="url(#casa-tram-clip)">
          <g className="casa-tram-mover">
            {/* Pantograph */}
            <path
              d="M 78 336 L 90 326 L 102 336 M 78 326 H 102"
              fill="none"
              stroke="#ef4444"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Car 1 */}
            <g transform="translate(0, 336)">
              <path d="M 4 0 H 52 L 56 6 V 32 H 0 V 6 Z" fill="#dc2626" stroke="#f87171" strokeWidth="1.2" />
              <rect x="6" y="7" width="10" height="9" rx="1" fill="#fca5a5" />
              <rect x="20" y="7" width="10" height="9" rx="1" fill="#fca5a5" />
              <rect x="34" y="7" width="10" height="9" rx="1" fill="#fca5a5" />
              <rect x="47" y="7" width="6" height="9" rx="1" fill="#fecaca" />
              <circle cx="14" cy="34" r="4" fill="#18181b" stroke="#f87171" strokeWidth="1.5" />
              <circle cx="42" cy="34" r="4" fill="#18181b" stroke="#f87171" strokeWidth="1.5" />
            </g>
            {/* Coupler */}
            <rect x="56" y="352" width="6" height="6" fill="#991b1b" />
            {/* Car 2 */}
            <g transform="translate(62, 336)">
              <path d="M 0 0 H 56 V 32 H 0 Z" fill="#dc2626" stroke="#f87171" strokeWidth="1.2" />
              <rect x="6" y="7" width="10" height="9" rx="1" fill="#fca5a5" />
              <rect x="23" y="7" width="10" height="9" rx="1" fill="#fca5a5" />
              <rect x="40" y="7" width="10" height="9" rx="1" fill="#fca5a5" />
              <circle cx="14" cy="34" r="4" fill="#18181b" stroke="#f87171" strokeWidth="1.5" />
              <circle cx="42" cy="34" r="4" fill="#18181b" stroke="#f87171" strokeWidth="1.5" />
            </g>
            {/* Coupler */}
            <rect x="118" y="352" width="6" height="6" fill="#991b1b" />
            {/* Car 3 */}
            <g transform="translate(124, 336)">
              <path d="M 0 0 H 52 L 56 6 V 32 H 0 Z" fill="#dc2626" stroke="#f87171" strokeWidth="1.2" />
              <rect x="5" y="7" width="10" height="9" rx="1" fill="#fca5a5" />
              <rect x="19" y="7" width="10" height="9" rx="1" fill="#fca5a5" />
              <rect x="33" y="7" width="10" height="9" rx="1" fill="#fca5a5" />
              <circle cx="14" cy="34" r="4" fill="#18181b" stroke="#f87171" strokeWidth="1.5" />
              <circle cx="42" cy="34" r="4" fill="#18181b" stroke="#f87171" strokeWidth="1.5" />
              {/* Headlight glow */}
              <circle cx="55" cy="24" r="2.2" fill="#fef08a" className="casa-tram-headlight" />
            </g>
          </g>
        </g>
      </svg>
    </figure>
  );
}
