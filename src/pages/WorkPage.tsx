import { useEffect } from 'react';
import { motion } from 'motion/react';
import { profile } from '../data/profile';

export function WorkPage() {
  useEffect(() => {
    document.title = `${profile.name} — ${profile.sections.work}`;
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      aria-labelledby="work-heading"
      className="space-y-8"
    >
      <h2 id="work-heading" className="text-xl font-bold text-fg">
        {profile.sections.work}
      </h2>

      <div className="space-y-10">
        {profile.work.map((job) => (
          <article key={`${job.company}-${job.role}`} className="space-y-3">
            <span className="inline-block rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
              {job.company}
            </span>
            <h3 className="font-display text-lg font-medium text-fg sm:text-xl">
              {job.role} <span className="text-fg-muted">|</span>{' '}
              <span className="font-sans text-sm font-normal text-fg-muted sm:text-[15px]">
                {job.period}
              </span>
            </h3>
            <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-fg/90 marker:text-accent/70 sm:text-base">
              {job.bullets.map((bullet, index) => (
                <li key={index}>{bullet}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </motion.section>
  );
}
