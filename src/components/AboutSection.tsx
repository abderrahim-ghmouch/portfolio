interface AboutSectionProps {
  heading: string;
  paragraphs: string[];
}

export function AboutSection({ heading, paragraphs }: AboutSectionProps) {
  return (
    <section aria-labelledby="about-heading" className="space-y-4">
      <h2 id="about-heading" className="text-xl font-bold text-fg">
        {heading}
      </h2>
      <div className="space-y-4 text-[15px] leading-relaxed text-fg/90 sm:text-base">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
