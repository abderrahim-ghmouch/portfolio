import { Link, useLocation } from 'react-router-dom';
import { EntranceItem } from './Entrance';

interface HeaderProps {
  name: string;
  title: string;
}

function renderSegmentedName(name: string) {
  const parts: Array<{ text: string; className?: string }> = [];
  const tokens: Array<{ match: string; className: string }> = [
    { match: 'rr', className: 'fluorescent-group fluorescent-rr' },
    { match: 'Ghmouch', className: 'fluorescent-group fluorescent-ghmouch' },
  ];

  let remaining = name;
  while (remaining.length > 0) {
    let earliestIdx = -1;
    let earliestToken: (typeof tokens)[number] | null = null;

    for (const token of tokens) {
      const idx = remaining.indexOf(token.match);
      if (idx !== -1 && (earliestIdx === -1 || idx < earliestIdx)) {
        earliestIdx = idx;
        earliestToken = token;
      }
    }

    if (earliestIdx === -1 || !earliestToken) {
      parts.push({ text: remaining });
      break;
    }

    if (earliestIdx > 0) {
      parts.push({ text: remaining.slice(0, earliestIdx) });
    }
    parts.push({
      text: earliestToken.match,
      className: earliestToken.className,
    });
    remaining = remaining.slice(earliestIdx + earliestToken.match.length);
  }

  return parts.map((part, idx) =>
    part.className ? (
      <span key={idx} className={part.className}>
        {part.text}
      </span>
    ) : (
      <span key={idx}>{part.text}</span>
    ),
  );
}

export function Header({ name, title }: HeaderProps) {
  const { pathname } = useLocation();
  const isWork = pathname === '/work';

  return (
    <header className={isWork ? 'mb-6 text-center sm:mb-7' : 'mb-12 text-center sm:mb-16'}>
      <Link
        to="/"
        className="group inline-block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
      >
        <EntranceItem
          as="h1"
          index={0}
          total={2}
          className="fluorescent-name font-display text-4xl font-medium tracking-tight sm:text-5xl md:text-[56px] md:leading-[1.1]"
        >
          <span className="sr-only">{name}</span>
          <span aria-hidden="true">{renderSegmentedName(name)}</span>
        </EntranceItem>
        <EntranceItem
          as="p"
          index={1}
          total={2}
          className="mt-2.5 text-sm font-normal tracking-wide text-fg/90 sm:text-[15px]"
        >
          {title}
        </EntranceItem>
      </Link>
    </header>
  );
}
