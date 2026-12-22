import { useEffect } from 'react';
import { motion } from 'motion/react';
import { AboutSection } from '../components/AboutSection';
import { SpecsSection } from '../components/SpecsSection';
import { TechStackSection } from '../components/TechStackSection';
import { profile } from '../data/profile';

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
};

const transition = {
  duration: 0.4,
  ease: [0.22, 1, 0.36, 1] as const,
};

export function AboutPage() {
  useEffect(() => {
    document.title = `${profile.name} — ${profile.sections.about}`;
  }, []);

  return (
    <div className="space-y-12">
      <motion.div {...fadeUp} transition={{ ...transition, delay: 0 }}>
        <AboutSection
          heading={profile.sections.about}
          paragraphs={profile.about}
        />
      </motion.div>
      <motion.div {...fadeUp} transition={{ ...transition, delay: 0.06 }}>
        <SpecsSection
          heading={profile.sections.specs}
          specs={profile.specs}
        />
      </motion.div>
      <motion.div {...fadeUp} transition={{ ...transition, delay: 0.12 }}>
        <TechStackSection
          heading={profile.sections.stack}
          categories={profile.stack}
        />
      </motion.div>
    </div>
  );
}
