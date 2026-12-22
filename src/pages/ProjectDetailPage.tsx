import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Layers,
  Rocket,
  Sparkles,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { profile, type ProjectIcon } from '../data/profile';

const iconMap: Record<ProjectIcon, typeof Rocket> = {
  rocket: Rocket,
  layers: Layers,
  sparkles: Sparkles,
};

const grainBackground =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = profile.projects.find((item) => item.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    if (project) {
      document.title = `${project.title} — ${profile.name}`;
    }
  }, [project]);

  if (!project) {
    return <Navigate to="/projects" replace />;
  }

  const Icon = iconMap[project.icon] ?? Sparkles;
  const aboutText = project.about?.trim() || '';
  const features = (project.features ?? []).filter((f) => f.trim().length > 0);
  const tech = (project.tech ?? []).filter((t) => t.trim().length > 0);
  const liveUrl = project.url?.trim() || '';
  const year = project.year?.trim() || '';
  const users = project.users?.trim() || '';
  const hasInfo = Boolean(liveUrl || year || users);
  const hasRightColumn = hasInfo || tech.length > 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-8"
    >
      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-[#111]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        Back to Projects
      </Link>

      <div
        className="relative overflow-hidden rounded-2xl border border-white/10 p-6 sm:p-8"
        style={{ background: project.gradient }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay"
          style={{ backgroundImage: grainBackground }}
        />
        <div className="relative z-10 flex items-center gap-4 sm:gap-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-black/25 text-white sm:h-16 sm:w-16">
            <Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.75} />
          </div>
          <h2 className="font-display text-2xl font-medium text-white sm:text-3xl">
            {project.title}
          </h2>
        </div>
      </div>

      <div
        className={
          hasRightColumn
            ? 'grid grid-cols-1 gap-8 md:grid-cols-[1.5fr_1fr] md:gap-10'
            : 'space-y-8'
        }
      >
        <div className="space-y-8">
          {aboutText && (
            <section aria-labelledby="detail-about-heading" className="space-y-3">
              <h3 id="detail-about-heading" className="text-lg font-bold text-fg">
                About
              </h3>
              <p className="text-[15px] leading-relaxed text-fg/85 sm:text-base">
                {aboutText}
              </p>
            </section>
          )}

          {features.length > 0 && (
            <section aria-labelledby="detail-features-heading" className="space-y-3">
              <h3
                id="detail-features-heading"
                className="text-lg font-bold text-fg"
              >
                Key Features
              </h3>
              <ul className="space-y-2.5 text-[15px] leading-relaxed text-fg/85 sm:text-base">
                {features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-accent"
                      strokeWidth={2}
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {hasRightColumn && (
          <aside className="space-y-8">
            {hasInfo && (
              <section aria-labelledby="detail-info-heading" className="space-y-3">
                <h3 id="detail-info-heading" className="text-lg font-bold text-fg">
                  Info
                </h3>
                <ul className="space-y-3 text-sm text-fg/85 sm:text-[15px]">
                  {liveUrl && (
                    <li>
                      <a
                        href={liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
                      >
                        Visit Live Site
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                      </a>
                    </li>
                  )}
                  {year && (
                    <li className="flex items-center gap-2">
                      <Calendar
                        className="h-4 w-4 shrink-0 text-fg-muted"
                        strokeWidth={1.75}
                      />
                      <span>{year}</span>
                    </li>
                  )}
                  {users && (
                    <li className="flex items-center gap-2">
                      <Users
                        className="h-4 w-4 shrink-0 text-fg-muted"
                        strokeWidth={1.75}
                      />
                      <span>{users} users</span>
                    </li>
                  )}
                </ul>
              </section>
            )}

            {tech.length > 0 && (
              <section aria-labelledby="detail-tech-heading" className="space-y-3">
                <h3 id="detail-tech-heading" className="text-lg font-bold text-fg">
                  Tech
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {tech.map((item) => (
                    <li
                      key={item}
                      className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#111]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        )}
      </div>
    </motion.article>
  );
}
