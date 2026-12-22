import { useEffect } from 'react';
import { AboutSection } from '../components/AboutSection';
import { SpecsSection } from '../components/SpecsSection';
import { TechStackSection } from '../components/TechStackSection';
import { profile } from '../data/profile';

export function AboutPage() {
  useEffect(() => {
    document.title = `${profile.name} — ${profile.sections.about}`;
  }, []);

  const aboutCount = 1 + profile.about.length;
  const specsCount = 1 + profile.specs.length;
  const stackCount = 1 + profile.stack.length;
  const totalItems = aboutCount + specsCount + stackCount;

  return (
    <div className="space-y-12">
      <AboutSection
        heading={profile.sections.about}
        paragraphs={profile.about}
        startIndex={0}
        totalItems={totalItems}
      />
      <SpecsSection
        heading={profile.sections.specs}
        specs={profile.specs}
        startIndex={aboutCount}
        totalItems={totalItems}
      />
      <TechStackSection
        heading={profile.sections.stack}
        categories={profile.stack}
        startIndex={aboutCount + specsCount}
        totalItems={totalItems}
      />
    </div>
  );
}
