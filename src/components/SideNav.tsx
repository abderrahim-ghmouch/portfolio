import { Briefcase, CircleUserRound, Folder, Home, Send } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useLocation, useNavigate } from "react-router-dom";

export type SectionId = "home" | "projects" | "about" | "work" | "contact";

export const navItems: Array<{
  id: SectionId;
  to: string;
  label: string;
  icon: typeof Home;
}> = [
  { id: "home", to: "/", label: "Home", icon: Home },
  { id: "projects", to: "/projects", label: "Projects", icon: Folder },
  { id: "about", to: "/about", label: "About", icon: CircleUserRound },
  { id: "work", to: "/work", label: "Work", icon: Briefcase },
  { id: "contact", to: "/contact", label: "Contact", icon: Send },
];

interface SideNavProps {
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
}

export function SideNav({ activeSection, onSelectSection }: SideNavProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isDetailRoute = pathname.startsWith("/projects/");

  const currentActive: SectionId = isDetailRoute ? "projects" : activeSection;

  const handleClick = (id: SectionId, to: string) => {
    if (isDetailRoute) {
      navigate(to);
      return;
    }

    onSelectSection(id);
    if (pathname !== to) {
      window.history.replaceState(null, "", to);
    }
  };

  return (
    <div className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 max-w-[calc(100vw-24px)]">
      <nav
        aria-label="Primary"
        className="flex flex-row items-center gap-1 rounded-2xl border border-border bg-surface/92 p-1.5 backdrop-blur-sm sm:gap-1.5 sm:p-2"
      >
        {navItems.map(({ id, to, label, icon: Icon }) => {
          const isActive = currentActive === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleClick(id, to)}
              aria-current={isActive ? "true" : undefined}
              className={[
                "neon-flash-btn relative flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border border-transparent px-2.5 py-1.5 text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:flex-row sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs",
                isActive ? "text-[#111111]" : "text-fg/75 hover:text-fg",
              ].join(" ")}
            >
              {isActive && (
                <motion.span
                  layoutId={
                    prefersReducedMotion ? undefined : "bottom-nav-active"
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 360, damping: 32 }
                  }
                  className="absolute inset-0 rounded-xl border border-black/12 bg-[#f4f4f5] dark:border-transparent dark:bg-white"
                />
              )}
              <Icon
                className="relative z-10 h-4 w-4 shrink-0 sm:h-[17px] sm:w-[17px]"
                strokeWidth={1.85}
              />
              <span className="relative z-10 whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
