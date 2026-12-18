import React from 'react';
import { motion } from 'framer-motion';

/**
 * Animated ambient SVG network, orbital rings, and floating vector accents for the Hero section.
 */
export function HeroFloatingGraphics() {
  return (
    <div className="cs-hero-graphics" aria-hidden="true">
      <svg
        className="cs-hero-mesh-svg"
        viewBox="0 0 1440 620"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="csOrbBlue" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="csOrbEmerald" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="csOrbViolet" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="csLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#34d399" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        <circle cx="220" cy="140" r="210" fill="url(#csOrbBlue)" className="cs-svg-orb-1" />
        <circle cx="1210" cy="170" r="230" fill="url(#csOrbViolet)" className="cs-svg-orb-2" />
        <circle cx="960" cy="480" r="190" fill="url(#csOrbEmerald)" className="cs-svg-orb-3" />

        <g stroke="url(#csLineGrad)" strokeWidth="1.5" strokeDasharray="6 6">
          <path d="M80 420 Q 340 280 620 350 T 1180 260 T 1410 340" />
          <path d="M120 180 Q 440 90 760 190 T 1340 130" />
        </g>

        <g className="cs-svg-nodes">
          <circle cx="340" cy="315" r="5" fill="#38bdf8" />
          <circle cx="620" cy="350" r="6" fill="#34d399" />
          <circle cx="940" cy="295" r="5" fill="#fbbf24" />
          <circle cx="1180" cy="260" r="6" fill="#a78bfa" />
          <circle cx="760" cy="190" r="4.5" fill="#38bdf8" />
        </g>
      </svg>

      {/* Floating decorative vector illustration cards (desktop only) */}
      <motion.div
        className="cs-float-badge cs-float-badge-left"
        animate={{ y: [-8, 8, -8] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <rect width="28" height="28" rx="8" fill="rgba(16,185,129,0.2)" />
          <path d="M8.5 14.5L12 18L19.5 10.5" stroke="#10b981" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div>
          <span className="cs-float-title">100% Verified</span>
          <span className="cs-float-sub">Direct Company HR</span>
        </div>
      </motion.div>

      <motion.div
        className="cs-float-badge cs-float-badge-right"
        animate={{ y: [8, -8, 8] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <rect width="28" height="28" rx="8" fill="rgba(245,158,11,0.2)" />
          <path d="M14 7V21M9 12L14 7L19 12" stroke="#f59e0b" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div>
          <span className="cs-float-title">Zero Commission</span>
          <span className="cs-float-sub">Fast Career Growth</span>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Smooth SVG wave divider between themed page sections.
 */
export function SectionWaveDivider({ fill = '#eef2ff', flip = false }) {
  return (
    <div
      className={`cs-wave-divider ${flip ? 'is-flipped' : ''}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1440 54" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
        <path
          d="M0 24C240 54 480 54 720 27C960 0 1200 0 1440 27V54H0V24Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

/**
 * Stylized animated SVG network graphic for Maharashtra Industrial Hubs.
 */
export function MaharashtraHubsMapGraphic() {
  const nodes = [
    { x: 110, y: 84, label: 'Mumbai', color: '#4f46e5' },
    { x: 245, y: 54, label: 'Nashik', color: '#06b6d4' },
    { x: 215, y: 120, label: 'Pune', color: '#2563eb' },
    { x: 420, y: 68, label: 'Aurangabad', color: '#8b5cf6' },
    { x: 270, y: 162, label: 'Sangli', color: '#10b981' },
    { x: 195, y: 168, label: 'Kolhapur', color: '#f59e0b' }
  ];

  return (
    <div className="cs-hubs-graphic-wrap" aria-hidden="true">
      <svg
        className="cs-hubs-svg"
        viewBox="0 0 540 205"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="hubRouteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#10b981" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        <rect x="8" y="8" width="524" height="189" rx="20" fill="rgba(255,255,255,0.75)" stroke="rgba(16,185,129,0.22)" />

        <g stroke="url(#hubRouteGrad)" strokeWidth="2" strokeDasharray="5 5" className="cs-hub-routes">
          <path d="M110 84 L215 120 L245 54 L420 68 L215 120 L270 162 L195 168 L215 120" />
          <path d="M110 84 L245 54" />
          <path d="M270 162 L420 68" />
        </g>

        {nodes.map((node) => (
          <g key={node.label} className="cs-hub-node">
            <circle cx={node.x} cy={node.y} r="13" fill={node.color} fillOpacity="0.14" className="cs-hub-pulse" />
            <circle cx={node.x} cy={node.y} r="5.5" fill={node.color} stroke="#ffffff" strokeWidth="2" />
            <text
              x={node.x}
              y={node.y - 12}
              textAnchor="middle"
              fill="#0f172a"
              fontSize="11"
              fontWeight="700"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
