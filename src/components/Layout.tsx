import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { profile } from '../data/profile';
import { Header } from './Header';
import { PullCord } from './PullCord';
import { SideNav } from './SideNav';

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isWork = pathname === '/work';
  const isHome = pathname === '/';

  return (
    <div className="relative min-h-screen text-fg">
      <div aria-hidden="true" className="paper-grain" />
      <div aria-hidden="true" className="lamp-glow" />
      <PullCord />
      <SideNav />

      <div
        className={[
          'relative z-10 mx-auto px-6 sm:px-8',
          isWork
            ? 'w-full min-[900px]:w-[min(1500px,calc(100%-180px))] pt-6 pb-24 sm:pt-7 md:pb-8'
            : isHome
              ? 'w-full max-w-[1200px] pt-8 pb-24 sm:pt-10 md:pb-12'
              : 'w-full max-w-[720px] pt-10 pb-28 sm:pt-12 md:pb-20',
        ].join(' ')}
      >
        <Header name={profile.name} title={profile.title} />
        <main>{children}</main>
      </div>
    </div>
  );
}
