import { Outlet } from 'react-router-dom';
import { profile } from '../data/profile';
import { Header } from './Header';
import { SideNav } from './SideNav';
import { Starfield } from './Starfield';

export function Layout() {
  return (
    <div className="relative min-h-screen bg-[#111] text-fg">
      <Starfield />
      <SideNav />

      <div className="relative z-10 mx-auto w-full max-w-[720px] px-6 pt-10 pb-28 sm:px-8 sm:pt-12 md:pb-20">
        <Header name={profile.name} title={profile.title} />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
