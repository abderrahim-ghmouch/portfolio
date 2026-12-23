import type { CSSProperties, ReactNode } from 'react';
import { Wrench } from 'lucide-react';

interface TechPreset {
  lightColor: string;
  darkColor: string;
  logo: ReactNode;
}

function getTechPreset(name: string): TechPreset {
  const key = name.toLowerCase().trim();

  if (key.includes('react')) {
    return {
      lightColor: '#0284c7',
      darkColor: '#61dafb',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.7" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.7" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.7" transform="rotate(120 12 12)" />
        </svg>
      ),
    };
  }

  if (key.includes('next')) {
    return {
      lightColor: '#18181b',
      darkColor: '#e4e4e7',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10a9.97 9.97 0 0 0 6.133-2.104L9.28 8.353V15.5a.75.75 0 0 1-1.5 0V7.3a.75.75 0 0 1 1.337-.463l9.946 12.164A9.973 9.973 0 0 0 22 12c0-5.523-4.477-10-10-10Zm3.9 5.5v5.65l-1.5-1.93V7.5a.75.75 0 0 1 1.5 0Z" />
        </svg>
      ),
    };
  }

  if (key.includes('vue')) {
    return {
      lightColor: '#059669',
      darkColor: '#42b883',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <path d="M2 3.5h4l6 10.4L18 3.5h4L12 20.8 2 3.5Z" opacity="0.92" />
          <path d="M6.8 3.5h3.5L12 6.4l1.7-2.9h3.5L12 12.5 6.8 3.5Z" opacity="0.45" />
        </svg>
      ),
    };
  }

  if (key.includes('tailwind')) {
    return {
      lightColor: '#0284c7',
      darkColor: '#38bdf8',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <path d="M12 6c-2.667 0-4.333 1.333-5 4 1-1.333 2.167-1.833 3.5-1.5.76.19 1.305.742 1.906 1.353C13.385 10.847 14.518 12 17 12c2.667 0 4.333-1.333 5-4-1 1.333-2.167 1.833-3.5 1.5-.76-.19-1.305-.742-1.906-1.353C15.615 7.153 14.482 6 12 6ZM7 12c-2.667 0-4.333 1.333-5 4 1-1.333 2.167-1.833 3.5-1.5.76.19 1.305.742 1.906 1.353C8.385 16.847 9.518 18 12 18c2.667 0 4.333-1.333 5-4-1 1.333-2.167 1.833-3.5 1.5-.76-.19-1.305-.742-1.906-1.353C10.615 13.153 9.482 12 7 12Z" />
        </svg>
      ),
    };
  }

  if (key.includes('javascript')) {
    return {
      lightColor: '#ca8a04',
      darkColor: '#f7df1e',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <rect x="2.5" y="2.5" width="19" height="19" rx="3" opacity="0.2" stroke="currentColor" strokeWidth="1.5" />
          <text
            x="12"
            y="16.5"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            JS
          </text>
        </svg>
      ),
    };
  }

  if (key.includes('typescript')) {
    return {
      lightColor: '#1d4ed8',
      darkColor: '#3b82f6',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <rect x="2.5" y="2.5" width="19" height="19" rx="3" opacity="0.2" stroke="currentColor" strokeWidth="1.5" />
          <text
            x="12"
            y="16.5"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            TS
          </text>
        </svg>
      ),
    };
  }

  if (key.includes('php')) {
    return {
      lightColor: '#5b5fc7',
      darkColor: '#989ee3',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <ellipse cx="12" cy="12" rx="10.2" ry="5.8" opacity="0.18" stroke="currentColor" strokeWidth="1.4" />
          <text
            x="12"
            y="14.5"
            textAnchor="middle"
            fontSize="7.4"
            fontStyle="italic"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            php
          </text>
        </svg>
      ),
    };
  }

  if (key.includes('laravel')) {
    return {
      lightColor: '#dc2626',
      darkColor: '#ff3b30',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round">
          <path d="M4 5.5 7.5 3.5 11 5.5v8.2l5-2.8V7.2L19.5 5l3.5 2.1v6.2l-7 4-5-2.8L4 18.6V5.5Z" transform="translate(-1.5 0.5)" />
          <path d="M4 5.5 7.5 7.6 11 5.5M7.5 7.6v11M16 10.9l3.5 2.1 3.5-2.1M19.5 13v4.3" transform="translate(-1.5 0.5)" opacity="0.8" />
        </svg>
      ),
    };
  }

  if (key.includes('express')) {
    return {
      lightColor: '#18181b',
      darkColor: '#e4e4e7',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 13h7.5c0-3.2-1.7-5-3.75-5S3 9.8 3 13s1.8 5 4.2 5c1.5 0 2.7-.6 3.3-1.6" />
          <path d="M13 8l7.5 10M20.5 8 13 18" />
        </svg>
      ),
    };
  }

  if (key.includes('nest')) {
    return {
      lightColor: '#be123c',
      darkColor: '#ff2e63',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <path d="M12.2 2.4c-2.8 0-4.9 1.2-6.3 2.9-.8.9-1.9 1.3-2.9 1.5.5 1.1 1.2 2 2.1 2.6-.7 1.3-1.1 2.9-.9 4.7.3 3.2 2.7 6.1 6.1 7.2 2.4.8 5.2.5 7.4-.9 1.8-1.2 3.1-3.1 3.3-5.4.2-2.7-1.1-5.1-3.1-6.5.2-.9.1-1.9-.3-2.9-.8.1-1.6.4-2.2.8-.9-.6-2-1-3.2-1ZM9.8 10.6c.7 0 1.2.5 1.2 1.1s-.5 1.1-1.2 1.1-1.1-.5-1.1-1.1.5-1.1 1.1-1.1Zm4.6 0c.7 0 1.1.5 1.1 1.1s-.5 1.1-1.1 1.1-1.2-.5-1.2-1.1.5-1.1 1.2-1.1Zm-2.3 3.2 1.3 1.4-1.3.9-1.3-.9 1.3-1.4Z" />
        </svg>
      ),
    };
  }

  if (key.includes('postgres')) {
    return {
      lightColor: '#2563eb',
      darkColor: '#60a5fa',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4.5c3.5 0 6.5 2.2 6.5 6 0 2.5-1.1 4.8-2.6 6.2-.5.5-1.1.3-1.2-.3l-.4-2.6" />
          <path d="M12 4.5c-3.5 0-6.5 2.2-6.5 6 0 2.5 1.1 4.8 2.6 6.2.5.5 1.1.3 1.2-.3l.4-2.6" />
          <path d="M9.7 13.8c.5 3.3 1.1 6.7 2.8 6.7 1.2 0 1.9-1.2 1.9-3" />
          <circle cx="9.6" cy="9.6" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="14.4" cy="9.6" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      ),
    };
  }

  if (key.includes('mongo')) {
    return {
      lightColor: '#15803d',
      darkColor: '#4ade80',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <path d="M12.2 2.2S7.1 7.6 7.1 13.2c0 3.7 2.2 6.1 4.4 7.3l.3 1.3h.8l.2-1.3c2.2-1.2 4.4-3.6 4.4-7.3 0-5.6-5-11-5-11Zm0 16.5V7.8c1.5 1.8 3.2 4.2 3.2 5.9 0 2.4-1.3 4-3.2 5Z" />
        </svg>
      ),
    };
  }

  if (key.includes('mysql')) {
    return {
      lightColor: '#0369a1',
      darkColor: '#38bdf8',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 16.5c1.8-4.5 5-8.5 10.2-9.5 1.8-.3 3.8.2 5.3 1.4-2.2.2-3.7 1.3-4.3 3.1 1.6-.2 2.9.3 3.8 1.5-2.6.2-4.6 1.2-6 3.5" />
          <circle cx="15" cy="9.2" r="0.7" fill="currentColor" stroke="none" />
          <path d="M4 18.5c2.2-1.2 4.5-1.2 6.7 0 2.2 1.2 4.5 1.2 6.7 0" opacity="0.55" />
        </svg>
      ),
    };
  }

  if (key.includes('sqlite') || key.includes('sqllite')) {
    return {
      lightColor: '#0284c7',
      darkColor: '#38bdf8',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="6" rx="7" ry="2.8" />
          <path d="M5 6v12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8V6" />
          <path d="M5 12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8" />
        </svg>
      ),
    };
  }

  if (key.includes('gitlab')) {
    return {
      lightColor: '#ea580c',
      darkColor: '#fc6d26',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <path d="M21.4 13.3 20.1 9.3l-2-6.1a.6.6 0 0 0-1.1 0l-2 6.1H9l-2-6.1a.6.6 0 0 0-1.1 0l-2 6.1-1.3 4a.9.9 0 0 0 .3 1l9.1 6.6 9.1-6.6a.9.9 0 0 0 .3-1Z" />
        </svg>
      ),
    };
  }

  if (key.includes('github')) {
    return {
      lightColor: '#18181b',
      darkColor: '#f4f4f5',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <path d="M12 2C6.477 2 2 6.589 2 12.248c0 4.53 2.865 8.374 6.839 9.73.5.095.682-.222.682-.494 0-.244-.009-.89-.014-1.747-2.782.619-3.369-1.374-3.369-1.374-.455-1.184-1.111-1.5-1.111-1.5-.908-.636.069-.623.069-.623 1.004.072 1.532 1.056 1.532 1.056.892 1.566 2.341 1.114 2.91.852.091-.662.349-1.114.635-1.37-2.221-.259-4.555-1.138-4.555-5.066 0-1.119.39-2.033 1.029-2.75-.103-.259-.446-1.301.098-2.712 0 0 .84-.276 2.75 1.05a9.35 9.35 0 0 1 2.504-.345c.85.004 1.705.118 2.504.345 1.909-1.326 2.747-1.05 2.747-1.05.546 1.411.203 2.453.1 2.712.64.717 1.028 1.631 1.028 2.75 0 3.938-2.338 4.804-4.566 5.058.359.317.679.941.679 1.897 0 1.37-.012 2.475-.012 2.811 0 .274.18.594.688.493C19.138 20.618 22 16.776 22 12.248 22 6.589 17.523 2 12 2Z" />
        </svg>
      ),
    };
  }

  if (key === 'git' || key.includes('git ')) {
    return {
      lightColor: '#dc2626',
      darkColor: '#f05032',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <path d="M21.6 11.1 12.9 2.4a1.4 1.4 0 0 0-1.9 0L9.2 4.2l2.3 2.3a1.65 1.65 0 0 1 2.1 2.1l2.2 2.2a1.65 1.65 0 1 1-1 .9l-2-2v5.3a1.65 1.65 0 1 1-1.35-.05V9.5a1.65 1.65 0 0 1-.9-2.16L8.25 5.1 2.4 11a1.4 1.4 0 0 0 0 1.9l8.7 8.7a1.4 1.4 0 0 0 1.9 0l8.6-8.6a1.4 1.4 0 0 0 0-1.9Z" />
        </svg>
      ),
    };
  }

  if (key.includes('docker')) {
    return {
      lightColor: '#0284c7',
      darkColor: '#2496ed',
      logo: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
          <path d="M13 7h2.4v2.3H13V7Zm-3 0h2.4v2.3H10V7Zm-3 0h2.4v2.3H7V7Zm3-3h2.4v2.3H10V4Zm-3 6h2.4v2.3H7V10Zm3 0h2.4v2.3H10V10Zm3 0h2.4v2.3H13V10Zm-9 0h2.4v2.3H4V10Zm18.2 1.7c-.5-.4-1.7-.5-2.6-.3-.1-.9-.7-1.7-1.4-2.3l-.3-.2-.2.3c-.4.7-.5 1.9-.1 2.6-.3.2-1 .4-1.9.4H2.3c-.2 1.3-.1 3 .7 4.4.9 1.6 2.5 2.7 4.7 3 2.7.3 5.2.1 7.2-.8 1.8-.8 3.2-2.2 4.1-4.1.9.1 2.2.1 3-1 .1-.2.5-.9.5-1.1l-.3-.9Z" />
        </svg>
      ),
    };
  }

  return {
    lightColor: '#8A5A36',
    darkColor: '#d4a373',
    logo: <Wrench className="h-4 w-4" strokeWidth={1.9} />,
  };
}

function getPulseDelay(label: string): string {
  let hash = 0;
  for (let i = 0; i < label.length; i += 1) {
    hash = (hash * 31 + label.charCodeAt(i)) % 32;
  }
  return `${(hash * 0.1).toFixed(1)}s`;
}

export function TechTag({ label }: { label: string }) {
  const preset = getTechPreset(label);
  const style = {
    '--tech-color-light': preset.lightColor,
    '--tech-color-dark': preset.darkColor,
    '--tech-delay': getPulseDelay(label),
  } as CSSProperties;

  return (
    <li
      tabIndex={0}
      style={style}
      className="tech-neon-tag relative inline-flex cursor-default items-center gap-2.5 rounded-md border px-4 py-2.5 text-[15px] font-medium text-[#1c1c1f] dark:text-[#f2f3f5]"
    >
      <span aria-hidden="true" className="tech-neon-icon inline-flex shrink-0 items-center justify-center">
        {preset.logo}
      </span>
      <span className="tech-neon-label">{label}</span>
    </li>
  );
}
