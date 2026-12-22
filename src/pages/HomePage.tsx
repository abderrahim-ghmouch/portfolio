import { useEffect } from 'react';
import { motion } from 'motion/react';
import { profile } from '../data/profile';

export function HomePage() {
  useEffect(() => {
    document.title = `${profile.name} — ${profile.title}`;
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-xl space-y-5 pt-4 text-center"
    >
      <p className="text-base leading-relaxed text-fg/90 sm:text-lg">
        {profile.home.intro}
      </p>
      <p className="text-sm text-fg-muted sm:text-[15px]">
        {profile.home.highlight}
      </p>
    </motion.section>
  );
}
