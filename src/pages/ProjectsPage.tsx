import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Layers,
  Plus,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { EntranceItem } from '../components/Entrance';
import { MarkerText } from '../components/MarkerText';
import { profile, type ProjectIcon } from '../data/profile';

const iconMap: Record<ProjectIcon, typeof Rocket> = {
  rocket: Rocket,
  layers: Layers,
  sparkles: Sparkles,
};

interface FutTheme {
  accent: string;
  deep: string;
  light: string;
}

const FUT_THEMES: FutTheme[] = [
  { accent: '#facc15', deep: '#713f12', light: '#fef08a' },
  { accent: '#38bdf8', deep: '#0c4a6e', light: '#bae6fd' },
  { accent: '#34d399', deep: '#064e3b', light: '#a7f3d0' },
  { accent: '#c084fc', deep: '#4c1d95', light: '#f3e8ff' },
];

interface FutEntry {
  to: string;
  title: string;
  description: string;
  icon: ProjectIcon | 'plus';
  image?: string;
  tech: string[];
  cta: string;
  theme: FutTheme;
}

export function ProjectsPage() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    document.title = `${profile.name} — ${profile.sections.projects}`;
  }, []);

  const entries = useMemo<FutEntry[]>(() => {
    const list: FutEntry[] = profile.projects.map((project, index) => ({
      to: `/projects/${project.slug}`,
      title: project.title,
      description: project.description,
      icon: project.icon,
      image: project.image,
      tech: project.tech ?? [],
      cta: 'Open details',
      theme: FUT_THEMES[index % FUT_THEMES.length],
    }));

    list.push({
      to: '/contact',
      title: 'New Project',
      description: "Have an idea? Let's build something unforgettable.",
      icon: 'plus',
      tech: ['React', 'TypeScript', 'NestJS'],
      cta: 'Contact me',
      theme: FUT_THEMES[list.length % FUT_THEMES.length],
    });

    return list;
  }, []);

  const count = entries.length;
  const activeEntry = entries[activeIndex] ?? entries[0];

  const step = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + count) % count);
  };

  const handlePackMove = (event: MouseEvent<HTMLAnchorElement>) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / Math.max(1, rect.width);
    const py = (event.clientY - rect.top) / Math.max(1, rect.height);
    const tiltX = ((0.5 - py) * 16).toFixed(2);
    const tiltY = ((px - 0.5) * 18).toFixed(2);
    el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
    el.style.transform = `translate3d(0, 0, 28px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.03)`;
  };

  const handlePackLeave = (event: MouseEvent<HTMLAnchorElement>) => {
    event.currentTarget.style.transform = 'translate3d(0, 0, 0) scale(1)';
  };

  return (
    <section aria-labelledby="projects-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <EntranceItem
          as="h2"
          id="projects-heading"
          index={0}
          total={2}
          className="text-3xl font-bold text-fg sm:text-4xl"
        >
          <MarkerText color="#3b82f6" delay={0.22} tilt="up">
            {profile.sections.projects}
          </MarkerText>
        </EntranceItem>
        <p className="text-sm text-muted">Click the card to open</p>
      </div>

      <div
        className="fut-stage flex flex-col items-center justify-center py-4 sm:py-6"
        style={{ '--stage-accent': activeEntry.theme.accent } as CSSProperties}
      >
        {/* Full-height soft beams fading into the page from left & right */}
        <span aria-hidden="true" className="fut-floodlight fut-floodlight-left" />
        <span aria-hidden="true" className="fut-floodlight fut-floodlight-right" />

        {/* Side arrows flanking the centered vertical stack */}
        <div className="relative z-10 flex w-full items-center justify-center gap-4 sm:gap-10">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous card"
            className="neon-flash-btn relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-border bg-surface/80 text-fg backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={1.8} />
          </button>

          {/* Centered stack: each card behind is 22px higher and 6% smaller */}
          <div className="fut-deck-3d relative flex h-[540px] w-[360px] items-end justify-center sm:h-[570px] sm:w-[400px]">
            {entries.map((entry, idx) => {
              const offset = (idx - activeIndex + count) % count;
              const isFront = offset === 0;
              const Icon =
                entry.icon === 'plus'
                  ? Plus
                  : (iconMap[entry.icon] ?? Sparkles);

              const ty = -offset * 22;
              const scale = Math.max(0.7, 1 - offset * 0.06);
              const zIndex = count - offset;
              const opacity = isFront ? 1 : Math.max(0.42, 0.9 - offset * 0.16);
              const brightness = isFront ? 1 : Math.max(0.55, 0.88 - offset * 0.11);

              const style = {
                '--card-accent': entry.theme.accent,
                '--card-deep': entry.theme.deep,
                '--card-light': entry.theme.light,
                position: 'absolute',
                zIndex,
                opacity,
                transform: `translate3d(0, ${ty}px, 0) scale(${scale})`,
                filter: `brightness(${brightness})`,
              } as CSSProperties;

              const slabContent = (
                <>
                  {/* Diagonal glare, glossy sweep & 3D specular spotlight */}
                  <span aria-hidden="true" className="fut-slab-glare" />
                  <span aria-hidden="true" className="fut-slab-shine" />
                  <span aria-hidden="true" className="fut-slab-spot" />

                  {/* Top label inside the plastic holder */}
                  <div className="fut-slab-label relative z-10 mt-1.5 mb-2.5 flex items-center justify-center px-3 py-2">
                    <span
                      className="truncate font-display text-sm font-semibold tracking-wider uppercase"
                      style={{ color: entry.theme.light }}
                    >
                      {entry.title}
                    </span>
                  </div>

                  {/* Card inside the clear plastic holder */}
                  <div className="fut-card-shell relative z-10 mb-1.5">
                    <div className="fut-card-inner flex h-[395px] w-[312px] flex-col justify-between p-5 text-white sm:h-[420px] sm:w-[350px]">
                      {/* Big project image (or icon fallback) */}
                      <div
                        className="relative flex h-[240px] w-full items-center justify-center overflow-hidden rounded-md border bg-black/45 sm:h-[262px]"
                        style={{
                          borderColor: `${entry.theme.light}55`,
                          boxShadow: `inset 0 0 28px -8px ${entry.theme.accent}`,
                        }}
                      >
                        {entry.image ? (
                          <img
                            src={entry.image}
                            alt={entry.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Icon
                            className="h-24 w-24 sm:h-28 sm:w-28"
                            style={{
                              color: entry.theme.light,
                              filter: `drop-shadow(0 0 16px ${entry.theme.accent})`,
                            }}
                            strokeWidth={1.5}
                          />
                        )}
                      </div>

                      <p className="mt-3 line-clamp-2 text-center text-sm leading-relaxed text-white/85">
                        {entry.description}
                      </p>

                      {/* 3 tech tags */}
                      <div className="mt-3 flex items-center justify-center gap-2">
                        {entry.tech.slice(0, 3).map((item) => (
                          <span
                            key={item}
                            className="truncate border px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-white/95"
                            style={{
                              borderColor: `${entry.theme.accent}66`,
                              backgroundColor: `${entry.theme.accent}20`,
                            }}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              );

              return isFront ? (
                <Link
                  key={entry.to}
                  to={entry.to}
                  data-front="true"
                  onMouseMove={handlePackMove}
                  onMouseLeave={handlePackLeave}
                  style={style}
                  className="fut-slab block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {slabContent}
                </Link>
              ) : (
                <button
                  key={entry.to}
                  type="button"
                  data-front="false"
                  aria-label={`Bring ${entry.title} to front`}
                  onClick={() => setActiveIndex(idx)}
                  style={style}
                  className="fut-slab block cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {slabContent}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next card"
            className="neon-flash-btn relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border border-border bg-surface/80 text-fg backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowRight className="h-5 w-5" strokeWidth={1.8} />
          </button>
        </div>

        {/* Single CTA button below */}
        <div className="relative z-10 mt-6">
          <Link
            to={activeEntry.to}
            className="neon-flash-btn relative inline-flex items-center gap-2 border border-transparent bg-accent px-6 py-3 text-xs font-bold tracking-wider text-bg uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {activeEntry.cta}
            <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
          </Link>
        </div>
      </div>
    </section>
  );
}
