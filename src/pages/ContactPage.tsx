import {
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import { ArrowUpRight, Instagram, Linkedin, Send, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { CasablancaCircuitMap } from "../components/CasablancaCircuitMap";
import { EntranceItem } from "../components/Entrance";
import { MarkerText } from "../components/MarkerText";
import { profile } from "../data/profile";

const SocialBadge3D = lazy(() =>
  import("../components/SocialBadge3D").then((m) => ({
    default: m.SocialBadge3D,
  })),
);

type FormStatus = "idle" | "submitting" | "success" | "error";

const inputClasses =
  "glass-input w-full rounded-xl px-4 py-2.5 text-base text-fg placeholder:text-fg-muted";

interface SocialActionButtonProps {
  href: string;
  brand: "linkedin" | "instagram";
  label: string;
  hint: string;
  fallbackIcon: typeof Linkedin;
  variant: "primary" | "secondary";
  prefersReducedMotion: boolean;
  shouldRender3D: boolean;
  isActive: boolean;
  onPulse: () => void;
}

function SocialActionButton({
  href,
  brand,
  label,
  hint,
  fallbackIcon: FallbackIcon,
  variant,
  prefersReducedMotion,
  shouldRender3D,
  isActive,
  onPulse,
}: SocialActionButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [hovered, setHovered] = useState(false);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 20, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 320, damping: 20, mass: 0.4 });

  const handleMouseMove = (event: MouseEvent<HTMLAnchorElement>) => {
    if (prefersReducedMotion || !ref.current) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    rawX.set(dx * 0.14);
    rawY.set(dy * 0.2);
  };

  const handleMouseEnter = () => {
    setHovered(true);
    onPulse();
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
  };

  const isPrimary = variant === "primary";

  return (
    <motion.a
      ref={ref}
      href={href}
      target="_blank"
      rel="noreferrer"
      style={prefersReducedMotion ? undefined : { x, y }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onFocus={handleMouseEnter}
      onBlur={() => setHovered(false)}
      onMouseLeave={handleMouseLeave}
      className={[
        "neon-flash-btn group relative flex cursor-pointer items-center justify-between gap-3 overflow-hidden px-5 py-3.5 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        isPrimary
          ? "border border-transparent bg-accent text-bg"
          : "border border-border bg-surface text-fg hover:text-accent",
      ].join(" ")}
    >
      <span className="relative z-10 flex items-center gap-3">
        {shouldRender3D ? (
          <Suspense
            fallback={
              <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center border border-accent/30 bg-bg/10">
                <FallbackIcon className="h-5 w-5" strokeWidth={2} />
              </span>
            }
          >
            <SocialBadge3D brand={brand} hovered={hovered} active={isActive} />
          </Suspense>
        ) : (
          <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center border border-accent/30 bg-bg/10">
            <FallbackIcon className="h-5 w-5" strokeWidth={2} />
          </span>
        )}

        {/* Stacked label that rolls up on hover to show action hint */}
        <span className="relative flex h-6 flex-col overflow-hidden text-left leading-6">
          <span className="text-lg transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-full">
            {label}
          </span>
          <span
            aria-hidden="true"
            className={[
              "text-sm font-semibold tracking-wide transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-full",
              isPrimary ? "text-bg/90" : "text-accent",
            ].join(" ")}
          >
            {hint}
          </span>
        </span>
      </span>

      <ArrowUpRight
        aria-hidden="true"
        className="relative z-10 h-5 w-5 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        strokeWidth={2.2}
      />
    </motion.a>
  );
}

export function ContactPage({ isActive = true }: { isActive?: boolean }) {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [pulseKey, setPulseKey] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [hasVisited, setHasVisited] = useState(isActive);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (isActive) setHasVisited(true);
  }, [isActive]);

  const triggerHandPulse = () => {
    setPulseKey((k) => k + 1);
  };

  useEffect(() => {
    document.title = `${profile.name} — ${profile.sections.contact}`;
  }, []);

  useEffect(() => {
    if (!showForm) return;
    const timer = window.setTimeout(
      () => nameInputRef.current?.focus(),
      prefersReducedMotion ? 0 : 120,
    );
    return () => window.clearTimeout(timer);
  }, [showForm, prefersReducedMotion]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      company: String(formData.get("company") ?? ""),
      message: String(formData.get("message") ?? ""),
    };

    try {
      const response = await fetch(profile.contact.formspreeEndpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          data?.error || "Something went wrong. Please try again.",
        );
      }

      form.reset();
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not send your message. Please try again.",
      );
    }
  };

  const totalItems = 5;

  return (
    <section
      aria-labelledby="contact-heading"
      className="grid grid-cols-1 items-center gap-10 md:grid-cols-[0.95fr_1.35fr] md:gap-12"
    >
      {/* Left column: cleanly swaps between 3D social buttons and top-to-bottom email form */}
      <div className="max-h-[calc(100dvh-160px)] overflow-y-auto pr-1">
        <AnimatePresence mode="wait" initial={false}>
          {!showForm ? (
            <motion.div
              key="contact-socials-view"
              initial={
                prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: -18 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 20 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.24, ease: [0.23, 1, 0.32, 1] }
              }
              className="space-y-6"
            >
              <EntranceItem
                as="h2"
                id="contact-heading"
                index={0}
                total={totalItems}
                className="text-3xl font-bold leading-tight text-fg sm:text-4xl"
              >
                <MarkerText color="#a855f7" delay={0.28} tilt="up">
                  Reach me on LinkedIn or Instagram
                </MarkerText>
              </EntranceItem>

              <EntranceItem
                index={1}
                total={totalItems}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                <SocialActionButton
                  href={profile.contact.socials.linkedin}
                  brand="linkedin"
                  label="LinkedIn"
                  hint="Connect · New tab"
                  fallbackIcon={Linkedin}
                  variant="primary"
                  prefersReducedMotion={prefersReducedMotion}
                  shouldRender3D={hasVisited}
                  isActive={isActive}
                  onPulse={triggerHandPulse}
                />
                <SocialActionButton
                  href={profile.contact.socials.instagram}
                  brand="instagram"
                  label="Instagram"
                  hint="DM me · New tab"
                  fallbackIcon={Instagram}
                  variant="secondary"
                  prefersReducedMotion={prefersReducedMotion}
                  shouldRender3D={hasVisited}
                  isActive={isActive}
                  onPulse={triggerHandPulse}
                />
              </EntranceItem>

              <EntranceItem index={2} total={totalItems} className="pt-1">
                <button
                  type="button"
                  aria-expanded={showForm}
                  aria-controls="contact-email-form"
                  onClick={() => setShowForm(true)}
                  className="cursor-pointer text-sm font-medium text-fg/75 underline decoration-accent/60 underline-offset-4 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  Still prefer email?
                </button>
              </EntranceItem>
            </motion.div>
          ) : (
            <motion.div
              key="contact-email-view"
              initial={
                prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: -36 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -28 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.3, ease: [0.23, 1, 0.32, 1] }
              }
              className="relative border border-accent/35 bg-[#080b10]/90 p-5 shadow-[0_24px_56px_-18px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(250,204,21,0.35)] backdrop-blur-xl sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                <div>
                  <h2 id="contact-heading" className="text-xl font-bold text-fg">
                    Send an email
                  </h2>
                  <p className="mt-0.5 text-xs text-fg-muted">
                    Replies typically within 24 hours.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-surface/60 px-3 py-1.5 text-xs font-semibold text-fg/80 transition-colors hover:border-accent/60 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.2} />
                  Hide form
                </button>
              </div>

              <form
                id="contact-email-form"
                onSubmit={handleSubmit}
                onFocus={triggerHandPulse}
                className="space-y-3.5"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="name"
                      className="block text-xs font-semibold uppercase tracking-wider text-fg/80"
                    >
                      Name
                    </label>
                    <input
                      ref={nameInputRef}
                      id="name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Your name"
                      className={inputClasses}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="email"
                      className="block text-xs font-semibold uppercase tracking-wider text-fg/80"
                    >
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      className={inputClasses}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="company"
                    className="block text-xs font-semibold uppercase tracking-wider text-fg/80"
                  >
                    Company
                  </label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    placeholder="Your company (optional)"
                    className={inputClasses}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="message"
                    className="block text-xs font-semibold uppercase tracking-wider text-fg/80"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    required
                    placeholder="Tell me about your project or role..."
                    className={`${inputClasses} max-h-[140px] resize-y overflow-y-auto`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="neon-flash-btn relative inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-transparent bg-accent px-6 py-3.5 text-base font-bold text-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-4 w-4" strokeWidth={2.2} />
                  {status === "submitting" ? "Sending..." : "Send Message"}
                </button>

                {status === "success" && (
                  <p role="status" className="text-sm font-medium text-accent">
                    Thanks! Your message has been sent.
                  </p>
                )}
                {status === "error" && (
                  <p role="alert" className="text-sm text-fg/80">
                    {errorMessage}
                  </p>
                )}
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right column: circuit-board Casablanca map */}
      <EntranceItem
        index={4}
        total={totalItems}
        className="flex flex-col items-center justify-center"
      >
        <CasablancaCircuitMap
          pulseKey={pulseKey}
          handshake={status === "success"}
          isActive={isActive}
        />
      </EntranceItem>
    </section>
  );
}
