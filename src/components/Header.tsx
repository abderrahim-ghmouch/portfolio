import { Link } from 'react-router-dom';

interface HeaderProps {
  name: string;
  title: string;
}

export function Header({ name, title }: HeaderProps) {
  return (
    <header className="mb-12 text-center sm:mb-16">
      <Link
        to="/"
        className="group inline-block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-[#111]"
      >
        <h1 className="font-display text-4xl font-medium tracking-tight text-fg transition-colors group-hover:text-accent sm:text-5xl md:text-[56px] md:leading-[1.1]">
          {name}
        </h1>
        <p className="mt-2.5 text-sm font-normal tracking-wide text-fg/90 sm:text-[15px]">
          {title}
        </p>
      </Link>
    </header>
  );
}
