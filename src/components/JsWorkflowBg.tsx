export function JsWorkflowBg() {
  return (
    <div aria-hidden="true" className="js-workflow-bg">
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        fill="none"
      >
        <defs>
          <pattern
            id="js-wf-grid"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 48 0 L 0 0 0 48"
              className="js-wf-grid-line"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>

        {/* Subtle blueprint grid */}
        <rect width="1600" height="900" fill="url(#js-wf-grid)" />

        {/* Soft ambient radial light behind schema */}
        <ellipse
          cx="800"
          cy="450"
          rx="540"
          ry="310"
          className="js-wf-glow"
        />

        {/* Orthogonal schematic connector paths */}
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Call Stack -> Web APIs */}
          <path d="M 330 280 H 540 L 570 250 H 710" className="js-wf-line" />
          <path d="M 330 280 H 540 L 570 250 H 710" pathLength={100} className="js-wf-pulse js-wf-p1" />

          {/* Web APIs -> Microtask Queue */}
          <path d="M 960 250 H 1110 L 1140 280 H 1260" className="js-wf-line" />
          <path d="M 960 250 H 1110 L 1140 280 H 1260" pathLength={100} className="js-wf-pulse js-wf-p2" />

          {/* Microtask Queue -> Event Loop */}
          <path d="M 1365 360 V 480 L 1325 520 H 920" className="js-wf-line" />
          <path d="M 1365 360 V 480 L 1325 520 H 920" pathLength={100} className="js-wf-pulse js-wf-p3" />

          {/* Web APIs -> Callback Queue */}
          <path d="M 835 330 V 410 L 805 440 H 590 V 600" className="js-wf-line" />
          <path d="M 835 330 V 410 L 805 440 H 590 V 600" pathLength={100} className="js-wf-pulse js-wf-p4" />

          {/* Callback Queue -> Event Loop */}
          <path d="M 695 660 H 760 L 790 630 V 585" className="js-wf-line" />
          <path d="M 695 660 H 760 L 790 630 V 585" pathLength={100} className="js-wf-pulse js-wf-p2" />

          {/* Event Loop -> Call Stack */}
          <path d="M 745 520 H 240 L 210 490 V 360" className="js-wf-line" />
          <path d="M 745 520 H 240 L 210 490 V 360" pathLength={100} className="js-wf-pulse js-wf-p5" />

          {/* Event Loop -> Render / DOM */}
          <path d="M 885 560 L 920 595 V 660 H 1160" className="js-wf-line" />
          <path d="M 885 560 L 920 595 V 660 H 1160" pathLength={100} className="js-wf-pulse js-wf-p1" />

          {/* Top decorative bus line: JS Source -> AST -> Bundle */}
          <path d="M 110 130 H 460 L 490 100 H 1080 L 1110 130 H 1490" className="js-wf-line-dim" />
          <path d="M 110 130 H 460 L 490 100 H 1080 L 1110 130 H 1490" pathLength={100} className="js-wf-pulse js-wf-p4" />

          {/* Bottom decorative bus line */}
          <path d="M 120 790 H 520 L 550 820 H 1040 L 1070 790 H 1480" className="js-wf-line-dim" />
          <path d="M 120 790 H 520 L 550 820 H 1040 L 1070 790 H 1480" pathLength={100} className="js-wf-pulse js-wf-p3" />
        </g>

        {/* Junction nodes */}
        <g className="js-wf-node">
          <circle cx="540" cy="280" r="4" />
          <circle cx="1140" cy="280" r="4" />
          <circle cx="1325" cy="520" r="4" />
          <circle cx="590" cy="440" r="4" />
          <circle cx="240" cy="520" r="4" />
          <circle cx="920" cy="595" r="4" />
        </g>

        {/* === Schematic Nodes === */}
        {/* 1. CALL STACK */}
        <g transform="translate(110, 200)">
          <rect width="220" height="160" rx="4" className="js-wf-box" />
          <text x="16" y="26" className="js-wf-label">CALL STACK</text>
          <rect x="16" y="42" width="188" height="24" rx="2" className="js-wf-slot" />
          <text x="26" y="58" className="js-wf-code">render()</text>
          <rect x="16" y="74" width="188" height="24" rx="2" className="js-wf-slot" />
          <text x="26" y="90" className="js-wf-code">handleClick(e)</text>
          <rect x="16" y="106" width="188" height="24" rx="2" className="js-wf-slot" />
          <text x="26" y="122" className="js-wf-code">main()</text>
        </g>

        {/* 2. WEB APIs */}
        <g transform="translate(710, 175)">
          <rect width="250" height="155" rx="4" className="js-wf-box" />
          <text x="16" y="26" className="js-wf-label">WEB APIs</text>
          <rect x="16" y="42" width="218" height="26" rx="2" className="js-wf-slot" />
          <text x="26" y="59" className="js-wf-code">fetch('/api/data')</text>
          <rect x="16" y="76" width="218" height="26" rx="2" className="js-wf-slot" />
          <text x="26" y="93" className="js-wf-code">setTimeout(cb, 0)</text>
          <rect x="16" y="110" width="218" height="26" rx="2" className="js-wf-slot" />
          <text x="26" y="127" className="js-wf-code">DOM Events</text>
        </g>

        {/* 3. MICROTASK QUEUE */}
        <g transform="translate(1260, 200)">
          <rect width="230" height="160" rx="4" className="js-wf-box" />
          <text x="16" y="26" className="js-wf-label">MICROTASK QUEUE</text>
          <rect x="16" y="46" width="198" height="28" rx="2" className="js-wf-slot" />
          <text x="26" y="64" className="js-wf-code">Promise.then()</text>
          <rect x="16" y="84" width="198" height="28" rx="2" className="js-wf-slot" />
          <text x="26" y="102" className="js-wf-code">async / await</text>
          <text x="16" y="140" className="js-wf-sub">PRIORITY: HIGH</text>
        </g>

        {/* 4. EVENT LOOP (center rotating ring) */}
        <g transform="translate(835, 520)">
          <circle r="86" className="js-wf-loop-track" />
          <g className="js-wf-loop-spin">
            <circle
              r="76"
              pathLength={100}
              className="js-wf-loop-arc"
              strokeDasharray="24 26 16 34"
            />
          </g>
          <circle r="48" className="js-wf-box" />
          <text y="-4" textAnchor="middle" className="js-wf-label">
            EVENT
          </text>
          <text y="14" textAnchor="middle" className="js-wf-label">
            LOOP
          </text>
        </g>

        {/* 5. CALLBACK QUEUE */}
        <g transform="translate(460, 600)">
          <rect width="235" height="118" rx="4" className="js-wf-box" />
          <text x="16" y="26" className="js-wf-label">TASK QUEUE</text>
          <rect x="16" y="42" width="203" height="26" rx="2" className="js-wf-slot" />
          <text x="26" y="59" className="js-wf-code">timerCallback()</text>
          <rect x="16" y="76" width="203" height="26" rx="2" className="js-wf-slot" />
          <text x="26" y="93" className="js-wf-code">onMessage(evt)</text>
        </g>

        {/* 6. RENDER / DOM */}
        <g transform="translate(1160, 600)">
          <rect width="250" height="118" rx="4" className="js-wf-box" />
          <text x="16" y="26" className="js-wf-label">RENDER / DOM</text>
          <rect x="16" y="42" width="218" height="26" rx="2" className="js-wf-slot" />
          <text x="26" y="59" className="js-wf-code">Style → Layout → Paint</text>
          <rect x="16" y="76" width="218" height="26" rx="2" className="js-wf-slot" />
          <text x="26" y="93" className="js-wf-code">requestAnimationFrame</text>
        </g>

        {/* Subtle corner JS tags */}
        <text x="116" y="114" className="js-wf-sub">ECMASCRIPT RUNTIME</text>
        <text x="1340" y="114" className="js-wf-sub">ASYNC PIPELINE</text>
      </svg>
    </div>
  );
}
