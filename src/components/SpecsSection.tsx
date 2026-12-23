import type { SpecItem } from '../data/profile';
import { EntranceItem, getEntranceDelay } from './Entrance';
import { RichText } from './Mark';
import { MarkerText } from './MarkerText';
import { QuillSignature } from './QuillSignature';

interface SpecsSectionProps {
  heading: string;
  specs: SpecItem[];
  startIndex?: number;
  totalItems?: number;
}

export function SpecsSection({
  heading,
  specs,
  startIndex = 0,
  totalItems = 1 + specs.length,
}: SpecsSectionProps) {
  return (
    <section aria-labelledby="specs-heading" className="space-y-4">
      <EntranceItem
        as="h2"
        id="specs-heading"
        index={startIndex}
        total={totalItems}
        className="text-xl font-bold text-fg"
      >
        <MarkerText color="#eab308" delay={getEntranceDelay(startIndex, totalItems) + 0.25} tilt="down">
          {heading}
        </MarkerText>
      </EntranceItem>
      <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-fg/90 marker:text-fg/60 sm:text-base">
        {specs.map((spec, index) => {
          const itemIndex = startIndex + 1 + index;
          const appearDelay = getEntranceDelay(itemIndex, totalItems) + 0.52;
          const isLanguages = spec.label.toLowerCase() === 'languages';

          return (
            <EntranceItem
              key={spec.label}
              as="li"
              index={itemIndex}
              total={totalItems}
            >
              <RichText text={spec.label} appearDelay={appearDelay} />:{' '}
              {isLanguages ? (
                <span className="inline-flex flex-wrap items-center gap-x-2">
                  <span>Arabic (native)</span>
                  <QuillSignature />
                </span>
              ) : (
                <RichText text={spec.value} appearDelay={appearDelay} />
              )}
            </EntranceItem>
          );
        })}
      </ul>
    </section>
  );
}
