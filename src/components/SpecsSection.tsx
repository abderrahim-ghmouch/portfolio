import type { SpecItem } from '../data/profile';

interface SpecsSectionProps {
  heading: string;
  specs: SpecItem[];
}

export function SpecsSection({ heading, specs }: SpecsSectionProps) {
  return (
    <section aria-labelledby="specs-heading" className="space-y-4">
      <h2 id="specs-heading" className="text-xl font-bold text-fg">
        {heading}
      </h2>
      <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-fg/90 marker:text-fg/60 sm:text-base">
        {specs.map((spec) => (
          <li key={spec.label}>
            {spec.label}: {spec.value}
          </li>
        ))}
      </ul>
    </section>
  );
}
