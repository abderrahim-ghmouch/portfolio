import { lazy, Suspense, useEffect, useMemo } from 'react';
import { ArrowUpRight, Layers, Plus, Rocket, Sparkles } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { EntranceItem } from '../components/Entrance';
import { MarkerText } from '../components/MarkerText';
import type { CarouselEntry } from '../components/ProjectsCarousel3D';
import { profile, type ProjectIcon } from '../data/profile';

const ProjectsCarousel3D = lazy(() =>
  import('../components/ProjectsCarousel3D').then((m) => ({
    default: m.ProjectsCarousel3D,
  })),
);

const iconMap: Record<ProjectIcon, typeof Rocket> = {
  rocket: Rocket,
  layers: Layers,
  sparkles: Sparkles,
};

const BOX_SHADES: Array<[string, string, string]> = [
  ['#1c1c1e', '#323338', '#121214'],
  ['#222428', '#3c3e45', '#151618'],
  ['#191a1c', '#2e3035', '#0f1012'],
  ['#1f2329', '#39414d', '#14171c'],
];

export function ProjectsPage() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    document.title = `${profile.name} — ${profile.sections.projects}`;
  }, []);

  const entries = useMemo<CarouselEntry[]>(() => {
    const list: CarouselEntry[] = profile.projects.map((project, index) => ({
      to: `/projects/${project.slug}`,
      title: project.title,
      description: project.description,
      icon: project.icon,
      year: project.year,
      tech: project.tech,
      cta: 'Open project',
      shade: BOX_SHADES[index % BOX_SHADES.length],
    }));

    list.push({
      to: '/contact',
      title: 'New Project',
      description: "I'm always exploring new ideas.",
      icon: 'plus',
      year: 'Next',
      tech: ['React', 'TypeScript', 'NestJS'],
      cta: "Let's connect",
      shade: BOX_SHADES[list.length % BOX_SHADES.length],
    });

    return list;
  }, []);

  return (
    <section aria-labelledby="projects-heading" className="space-y-6">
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
        {!prefersReducedMotion && (
          <p className="text-sm text-muted">
            Drag, click, or use arrow keys to browse
          </p>
        )}
      </div>

      {prefersReducedMotion ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {entries.map((entry) => {
            const Icon = entry.icon === 'plus' ? Plus : (iconMap[entry.icon] ?? Sparkles);
            return (
              <Link
                key={entry.to}
                to={entry.to}
                className="group flex aspect-square flex-col justify-between rounded-2xl border border-border p-5 text-white transition-colors hover:border-fg/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                style={{
                  background: `linear-gradient(135deg, ${entry.shade[0]} 0%, ${entry.shade[1]} 55%, ${entry.shade[2]} 100%)`,
                }}
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-black/25">
                    <Icon className="h-6 w-6" strokeWidth={1.75} />
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-medium">{entry.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                    {entry.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <Suspense
          fallback={
            <div className="flex h-[340px] w-full items-center justify-center rounded-2xl border border-border bg-card/40 text-sm text-muted sm:h-[420px]">
              Loading 3D projects…
            </div>
          }
        >
          <ProjectsCarousel3D entries={entries} />
        </Suspense>
      )}
    </section>
  );
}
