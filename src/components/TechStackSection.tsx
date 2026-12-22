import type { StackCategory } from '../data/profile';

interface TechStackSectionProps {
  heading: string;
  categories: StackCategory[];
}

export function TechStackSection({ heading, categories }: TechStackSectionProps) {
  return (
    <section aria-labelledby="stack-heading" className="space-y-4">
      <h2 id="stack-heading" className="text-xl font-bold text-fg">
        {heading}
      </h2>
      <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-fg/90 marker:text-fg/60 sm:text-base">
        {categories.map((group) => (
          <li key={group.category}>
            {group.category}: {group.items.join(', ')}
          </li>
        ))}
      </ul>
    </section>
  );
}
