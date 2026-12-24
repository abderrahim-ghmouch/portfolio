import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Header } from "../components/Header";
import { PageCircuitBus } from "../components/PageCircuitBus";
import { navItems, type SectionId } from "../components/SideNav";
import { profile } from "../data/profile";
import { AboutPage } from "./AboutPage";
import { ContactPage } from "./ContactPage";
import { HomePage } from "./HomePage";
import { ProjectsPage } from "./ProjectsPage";
import { WorkPage } from "./WorkPage";

interface OnePageProps {
  activeSection: SectionId;
  onActiveSectionChange: (id: SectionId) => void;
}

const SECTION_IDS: SectionId[] = [
  "home",
  "projects",
  "about",
  "work",
  "contact",
];
const WHEEL_LOCK_MS = 600;
const SWIPE_THRESHOLD_PX = 48;

function useIsPagedDesktop() {
  const [paged, setPaged] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 900px) and (min-height: 700px)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px) and (min-height: 700px)");
    setPaged(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setPaged(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return paged;
}

export function OnePage({
  activeSection,
  onActiveSectionChange,
}: OnePageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isPagedDesktop = useIsPagedDesktop();
  const activeIndex = Math.max(0, SECTION_IDS.indexOf(activeSection));

  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const lockRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Prevent browser body scrollbar / overscroll bounce on paged desktop
  useEffect(() => {
    if (!isPagedDesktop) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevOverscroll = document.documentElement.style.overscrollBehavior;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";
    window.scrollTo(0, 0);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overscrollBehavior = prevOverscroll;
    };
  }, [isPagedDesktop]);

  const goToIndex = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(SECTION_IDS.length - 1, nextIndex));
      const nextId = SECTION_IDS[clamped];
      const nextItem = navItems.find((item) => item.id === nextId);
      activeIndexRef.current = clamped;
      onActiveSectionChange(nextId);

      if (nextItem) {
        if (window.location.pathname !== nextItem.to) {
          window.history.replaceState(null, "", nextItem.to);
        }
        document.title =
          nextId === "home"
            ? profile.name
            : `${profile.name} — ${nextItem.label}`;
      }
      if (!isPagedDesktop) {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    },
    [isPagedDesktop, onActiveSectionChange, prefersReducedMotion],
  );

  const stepPage = useCallback(
    (delta: number) => {
      if (lockRef.current) return;
      const nextIdx = activeIndexRef.current + delta;
      if (nextIdx < 0 || nextIdx >= SECTION_IDS.length) return;

      lockRef.current = true;
      goToIndex(nextIdx);

      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
      lockTimerRef.current = window.setTimeout(() => {
        lockRef.current = false;
        lockTimerRef.current = null;
      }, WHEEL_LOCK_MS);
    },
    [goToIndex],
  );

  useEffect(() => {
    return () => {
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
    };
  }, []);

  // Desktop: one wheel notch or trackpad swipe (up/down or sideways) moves one page
  useEffect(() => {
    if (!isPagedDesktop) return;

    const handleWheel = (event: WheelEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("textarea")) return;
      if (document.querySelector('[role="dialog"]')) return;

      const absX = Math.abs(event.deltaX);
      const absY = Math.abs(event.deltaY);
      if (absX < 2 && absY < 2) return;

      event.preventDefault();
      if (lockRef.current) return;

      const primaryDelta = absX > absY ? event.deltaX : event.deltaY;
      stepPage(primaryDelta > 0 ? 1 : -1);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [isPagedDesktop, stepPage]);

  // Keyboard arrows (ignore while typing in inputs/textareas)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (document.querySelector('[role="dialog"]')) return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepPage(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepPage(-1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [stepPage]);

  // Touch horizontal swipe on mobile / short screens
  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const t = event.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current) return;
    const t = event.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (
      Math.abs(dx) > SWIPE_THRESHOLD_PX &&
      Math.abs(dx) > Math.abs(dy) * 1.35
    ) {
      stepPage(dx < 0 ? 1 : -1);
    }
  };

  const renderSlide = (
    id: SectionId,
    content: ReactNode,
    widthClass: string,
  ) => {
    const isActive = activeSection === id;
    return (
      <section
        key={id}
        id={id}
        aria-hidden={!isActive}
        style={{ width: "20%", flexShrink: 0 }}
        className={[
          "relative z-10 px-6 sm:px-10 lg:px-16 xl:px-20",
          isPagedDesktop
            ? "flex h-full items-center justify-center overflow-hidden pb-20 pt-1"
            : "min-h-full overflow-y-auto pb-28 pt-2",
          isActive ? "" : "section-paused",
        ].join(" ")}
      >
        <div className={`mx-auto w-full ${widthClass}`}>{content}</div>
      </section>
    );
  };

  return (
    <div
      className={[
        "relative z-10 flex w-full flex-col",
        isPagedDesktop ? "h-[100dvh] overflow-hidden" : "min-h-[100dvh]",
      ].join(" ")}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Compact Header appears once at the top */}
      <Header name={profile.name} title={profile.title} flashKey={activeSection} />

      {/* Horizontal pager viewport */}
      <div className="relative min-h-0 flex-1 overflow-x-hidden">
        <div
          className={[
            "relative",
            isPagedDesktop ? "flex h-full" : "flex min-h-[calc(100dvh-100px)]",
          ].join(" ")}
          style={{
            width: "500%",
            transform: `translate3d(-${activeIndex * 20}%, 0, 0)`,
            transition: prefersReducedMotion
              ? "none"
              : "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)",
            willChange: "transform",
          }}
        >
          {/* Continuous yellow PCB circuit schema passing through all 5 pages */}
          <PageCircuitBus />
          {renderSlide("home", <HomePage />, "max-w-[1720px]")}
          {renderSlide("projects", <ProjectsPage />, "max-w-[1720px]")}
          {renderSlide("about", <AboutPage />, "max-w-[1720px]")}
          {renderSlide("work", <WorkPage />, "max-w-[1760px]")}
          {renderSlide(
            "contact",
            <ContactPage isActive={activeSection === "contact"} />,
            "max-w-[1640px]",
          )}
        </div>
      </div>

      {/* Left / Right page arrows */}
      {activeIndex > 0 && (
        <button
          type="button"
          onClick={() => stepPage(-1)}
          aria-label="Previous page"
          className="neon-flash-btn fixed left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-surface/85 text-fg backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:left-4"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
        </button>
      )}
      {activeIndex < SECTION_IDS.length - 1 && (
        <button
          type="button"
          onClick={() => stepPage(1)}
          aria-label="Next page"
          className="neon-flash-btn fixed right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-surface/85 text-fg backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:right-4"
        >
          <ChevronRight className="h-5 w-5" strokeWidth={1.8} />
        </button>
      )}
    </div>
  );
}
