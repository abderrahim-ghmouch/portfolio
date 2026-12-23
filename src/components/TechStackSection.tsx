import { Fragment } from 'react';
import type { StackCategory } from '../data/profile';
import { EntranceItem, getEntranceDelay } from './Entrance';
import { RichText } from './Mark';
import { MarkerText } from './MarkerText';

interface TechStackSectionProps {
  heading: string;
  categories: StackCategory[];
  startIndex?: number;
  totalItems?: number;
}

export function TechStackSection({
  heading,
  categories,
  startIndex = 0,
  totalItems = 1 + categories.length,
}: TechStackSectionProps) {
  return (
    <section aria-labelledby="stack-heading" className="space-y-4">
      <EntranceItem
        as="h2"
        id="stack-heading"
        index={startIndex}
        total={totalItems}
        className="text-xl font-bold text-fg"
      >
        <MarkerText color="#22c55e" delay={getEntranceDelay(startIndex, totalItems) + 0.25} tilt="up">
          {heading}
        </MarkerText>
      </EntranceItem>
      <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-fg/90 marker:text-fg/60 sm:text-base">
        {categories.map((group, index) => {
          const itemIndex = startIndex + 1 + index;
          const appearDelay = getEntranceDelay(itemIndex, totalItems) + 0.52;
          const nonEmptyItems = group.items.filter((i) => i.trim().length > 0);

          return (
            <EntranceItem
              key={group.category}
              as="li"
              index={itemIndex}
              total={totalItems}
            >
              <RichText text={group.category} appearDelay={appearDelay} />:{' '}
              {nonEmptyItems.map((item, idx) => (
                <Fragment key={`${item}-${idx}`}>
                  {idx > 0 && ', '}
                  <RichText text={item} appearDelay={appearDelay} />
                </Fragment>
              ))}
            </EntranceItem>
          );
        })}
      </ul>
    </section>
  );
}
