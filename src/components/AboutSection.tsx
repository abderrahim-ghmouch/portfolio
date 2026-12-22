import { EntranceItem, getEntranceDelay } from './Entrance';
import { RichText } from './Mark';

interface AboutSectionProps {
  heading: string;
  paragraphs: string[];
  startIndex?: number;
  totalItems?: number;
}

export function AboutSection({
  heading,
  paragraphs,
  startIndex = 0,
  totalItems = 1 + paragraphs.length,
}: AboutSectionProps) {
  return (
    <section aria-labelledby="about-heading" className="space-y-4">
      <EntranceItem
        as="h2"
        id="about-heading"
        index={startIndex}
        total={totalItems}
        className="text-xl font-bold text-fg"
      >
        {heading}
      </EntranceItem>
      <div className="space-y-4 text-[15px] leading-relaxed text-fg/90 sm:text-base">
        {paragraphs.map((paragraph, index) => {
          const itemIndex = startIndex + 1 + index;
          return (
            <EntranceItem
              key={index}
              as="p"
              index={itemIndex}
              total={totalItems}
            >
              <RichText
                text={paragraph}
                appearDelay={getEntranceDelay(itemIndex, totalItems) + 0.52}
              />
            </EntranceItem>
          );
        })}
      </div>
    </section>
  );
}
