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
import { Link, Navigate, useParams } from 'react-router-dom';
import { EntranceItem } from '../components/Entrance';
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
  const infoCount =
    (liveUrl ? 1 : 0) + (year ? 1 : 0) + (users ? 1 : 0);
  const hasInfo = infoCount > 0;
  const hasRightColumn = hasInfo || tech.length > 0;

  const totalItems =
    2 +
    (aboutText ? 2 : 0) +
    (features.length > 0 ? 1 + features.length : 0) +
    (hasInfo ? 1 + infoCount : 0) +
    (tech.length > 0 ? 2 : 0);

  let cursor = 0;
  const backIdx = cursor++;
  const bannerIdx = cursor++;
  const aboutHeadingIdx = aboutText ? cursor++ : -1;
  const aboutParaIdx = aboutText ? cursor++ : -1;
  const featuresHeadingIdx = features.length > 0 ? cursor++ : -1;
  const featuresStartIdx = cursor;
  cursor += features.length;
  const infoHeadingIdx = hasInfo ? cursor++ : -1;
  const liveUrlIdx = liveUrl ? cursor++ : -1;
  const yearIdx = year ? cursor++ : -1;
  const usersIdx = users ? cursor++ : -1;
  const techHeadingIdx = tech.length > 0 ? cursor++ : -1;
  const techListIdx = tech.length > 0 ? cursor++ : -1;

  return (
    <article className="space-y-8">
      <EntranceItem index={backIdx} total={totalItems}>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          Back to Projects
        </Link>
      </EntranceItem>

      <EntranceItem index={bannerIdx} total={totalItems}>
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
      </EntranceItem>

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
              <EntranceItem
                as="h3"
                id="detail-about-heading"
                index={aboutHeadingIdx}
                total={totalItems}
                className="text-lg font-bold text-fg"
              >
                About
              </EntranceItem>
              <EntranceItem
                as="p"
                index={aboutParaIdx}
                total={totalItems}
                className="text-[15px] leading-relaxed text-fg/85 sm:text-base"
              >
                {aboutText}
              </EntranceItem>
            </section>
          )}

          {features.length > 0 && (
            <section aria-labelledby="detail-features-heading" className="space-y-3">
              <EntranceItem
                as="h3"
                id="detail-features-heading"
                index={featuresHeadingIdx}
                total={totalItems}
                className="text-lg font-bold text-fg"
              >
                Key Features
              </EntranceItem>
              <ul className="space-y-2.5 text-[15px] leading-relaxed text-fg/85 sm:text-base">
                {features.map((feature, index) => {
                  const itemIdx = featuresStartIdx + index;
                  return (
                    <EntranceItem
                      key={index}
                      as="li"
                      index={itemIdx}
                      total={totalItems}
                      className="flex items-start gap-2.5"
                    >
                      <Check
                        className="mt-1 h-4 w-4 shrink-0 text-accent"
                        strokeWidth={2}
                      />
                      <span>{feature}</span>
                    </EntranceItem>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        {hasRightColumn && (
          <aside className="space-y-8">
            {hasInfo && (
              <section aria-labelledby="detail-info-heading" className="space-y-3">
                <EntranceItem
                  as="h3"
                  id="detail-info-heading"
                  index={infoHeadingIdx}
                  total={totalItems}
                  className="text-lg font-bold text-fg"
                >
                  Info
                </EntranceItem>
                <ul className="space-y-3 text-sm text-fg/85 sm:text-[15px]">
                  {liveUrl && (
                    <EntranceItem as="li" index={liveUrlIdx} total={totalItems}>
                      <a
                        href={liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
                      >
                        Visit Live Site
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                      </a>
                    </EntranceItem>
                  )}
                  {year && (
                    <EntranceItem
                      as="li"
                      index={yearIdx}
                      total={totalItems}
                      className="flex items-center gap-2"
                    >
                      <Calendar
                        className="h-4 w-4 shrink-0 text-fg-muted"
                        strokeWidth={1.75}
                      />
                      <span>{year}</span>
                    </EntranceItem>
                  )}
                  {users && (
                    <EntranceItem
                      as="li"
                      index={usersIdx}
                      total={totalItems}
                      className="flex items-center gap-2"
                    >
                      <Users
                        className="h-4 w-4 shrink-0 text-fg-muted"
                        strokeWidth={1.75}
                      />
                      <span>{users} users</span>
                    </EntranceItem>
                  )}
                </ul>
              </section>
            )}

            {tech.length > 0 && (
              <section aria-labelledby="detail-tech-heading" className="space-y-3">
                <EntranceItem
                  as="h3"
                  id="detail-tech-heading"
                  index={techHeadingIdx}
                  total={totalItems}
                  className="text-lg font-bold text-fg"
                >
                  Tech
                </EntranceItem>
                <EntranceItem index={techListIdx} total={totalItems}>
                  <ul className="flex flex-wrap gap-2">
                    {tech.map((item) => (
                      <li
                        key={item}
                        className="rounded-full bg-fg px-3 py-1 text-xs font-medium text-bg"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </EntranceItem>
              </section>
            )}
          </aside>
        )}
      </div>
    </article>
  );
}
