import { useEffect, useRef, useState } from "react";
import { Briefcase, CircleUserRound, Folder, Home, Send } from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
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

// High-sensitivity macOS Dock magnification tuning
const DOCK_BASE_SIZE = 48;
const DOCK_MAX_SIZE = 82;
const DOCK_SENSITIVITY_RADIUS = 150;
const DOCK_SPRING = { mass: 0.22, stiffness: 650, damping: 26 };

function useCanMagnify() {
  const [canMagnify, setCanMagnify] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setCanMagnify(mq.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setCanMagnify(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return canMagnify;
}

interface DockItemProps {
  id: SectionId;
  label: string;
  icon: typeof Home;
  isActive: boolean;
  mouseX: MotionValue<number>;
  magnifyEnabled: boolean;
  prefersReducedMotion: boolean;
  onSelect: () => void;
}

function DockItem({
  label,
  icon: Icon,
  isActive,
  mouseX,
  magnifyEnabled,
  prefersReducedMotion,
  onSelect,
}: DockItemProps) {
  const ref = useRef<HTMLButtonElement>(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds || !Number.isFinite(val)) return DOCK_SENSITIVITY_RADIUS * 2;
    return val - bounds.x - bounds.width / 2;
  });

  const targetSize = useTransform(
    distance,
    [-DOCK_SENSITIVITY_RADIUS, 0, DOCK_SENSITIVITY_RADIUS],
    [DOCK_BASE_SIZE, DOCK_MAX_SIZE, DOCK_BASE_SIZE],
  );
  const smoothSize = useSpring(targetSize, DOCK_SPRING);

  const targetIconSize = useTransform(
    distance,
    [-DOCK_SENSITIVITY_RADIUS, 0, DOCK_SENSITIVITY_RADIUS],
    [22, 36, 22],
  );
  const smoothIconSize = useSpring(targetIconSize, DOCK_SPRING);

  return (
    <div className="relative flex flex-col items-center">
      <motion.button
        ref={ref}
        type="button"
        onClick={onSelect}
        aria-label={label}
        aria-current={isActive ? "true" : undefined}
        style={
          magnifyEnabled
            ? { width: smoothSize, height: smoothSize }
            : { width: 44, height: 44 }
        }
        whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
        className={[
          "macos-dock-item group relative flex cursor-pointer items-center justify-center rounded-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
          isActive ? "macos-dock-item-active" : "",
        ].join(" ")}
      >
        {/* macOS floating tooltip above icon */}
        <span
          role="tooltip"
          className="macos-dock-tooltip pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-medium tracking-wide"
        >
          {label}
        </span>

        {/* Specular icon glyph */}
        <motion.span
          style={
            magnifyEnabled
              ? { width: smoothIconSize, height: smoothIconSize }
              : { width: 20, height: 20 }
          }
          className="relative z-10 flex items-center justify-center"
        >
          <Icon className="h-full w-full" strokeWidth={1.85} />
        </motion.span>
      </motion.button>

      {/* Active running-app dot beneath icon */}
      <span className="mt-1 flex h-1.5 w-full items-center justify-center">
        {isActive && (
          <motion.span
            layoutId={prefersReducedMotion ? undefined : "dock-active-dot"}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 520, damping: 32 }
            }
            className="h-1 w-1 rounded-full bg-accent shadow-[0_0_8px_rgba(250,204,21,0.9)]"
          />
        )}
      </span>
    </div>
  );
}

interface SideNavProps {
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
}

export function SideNav({ activeSection, onSelectSection }: SideNavProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const canMagnify = useCanMagnify();
  const magnifyEnabled = canMagnify && !prefersReducedMotion;
  const mouseX = useMotionValue(Infinity);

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
    <div className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 max-w-[calc(100vw-20px)]">
      <motion.nav
        aria-label="Primary"
        onMouseMove={
          magnifyEnabled ? (event) => mouseX.set(event.clientX) : undefined
        }
        onMouseLeave={
          magnifyEnabled ? () => mouseX.set(Infinity) : undefined
        }
        className="macos-dock flex flex-row items-end gap-1.5 px-2.5 pt-2 pb-1 sm:gap-2 sm:px-3"
      >
        {navItems.map(({ id, to, label, icon }) => (
          <DockItem
            key={id}
            id={id}
            label={label}
            icon={icon}
            isActive={currentActive === id}
            mouseX={mouseX}
            magnifyEnabled={magnifyEnabled}
            prefersReducedMotion={prefersReducedMotion}
            onSelect={() => handleClick(id, to)}
          />
        ))}
      </motion.nav>
    </div>
  );
}
