import type { ReactNode } from "react";
import { JsWorkflowBg } from "./JsWorkflowBg";
import { MuteButton } from "./MuteButton";
import { PullCord } from "./PullCord";
import { SideNav, type SectionId } from "./SideNav";

interface LayoutProps {
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
  children: ReactNode;
}

export function Layout({
  activeSection,
  onSelectSection,
  children,
}: LayoutProps) {
  return (
    <div className="relative min-h-screen overflow-x-hidden text-fg">
      <JsWorkflowBg />
      <div aria-hidden="true" className="paper-grain" />
      <div aria-hidden="true" className="lamp-glow" />
      <PullCord />
      <SideNav
        activeSection={activeSection}
        onSelectSection={onSelectSection}
      />
      <MuteButton />
      {children}
    </div>
  );
}
