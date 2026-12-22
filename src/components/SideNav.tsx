import { Briefcase, CircleUserRound, Folder, Home, Send } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/projects', label: 'Projects', icon: Folder },
  { to: '/about', label: 'About', icon: CircleUserRound },
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/work', label: 'Work', icon: Briefcase },
  { to: '/contact', label: 'Contact', icon: Send },
];

export function SideNav() {
  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-5 left-1/2 z-20 flex -translate-x-1/2 flex-row items-center gap-1.5 rounded-2xl border border-white/10 bg-[#181818]/90 p-2 backdrop-blur-sm md:bottom-auto md:left-6 md:top-1/2 md:translate-x-0 md:-translate-y-1/2 md:flex-col md:gap-2 md:rounded-2xl md:p-2"
    >
      {navItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          aria-label={label}
          title={label}
          className={({ isActive }) =>
            [
              'flex h-10 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[#181818]',
              isActive
                ? 'bg-accent text-[#111]'
                : 'text-fg/80 hover:bg-white/10 hover:text-fg',
            ].join(' ')
          }
        >
          <Icon className="h-[19px] w-[19px]" strokeWidth={1.75} />
        </NavLink>
      ))}
    </nav>
  );
}
