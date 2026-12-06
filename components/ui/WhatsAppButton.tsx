"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { whatsappHref } from "@/lib/site-config";
import { WhatsAppIcon } from "./Icons";

const EMOJIS = ["👋", "💬", "🤝", "✨", "📞", "😊"];
const BURST_EVERY_MS = 7000;
const GREETING_DELAY_MS = 4000;
const GREETING_VISIBLE_MS = 9000;
const GREETING_KEY = "classone-wa-greeting-seen";

type Particle = { id: number; emoji: string; drift: number; delay: number; rotate: number };

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Floating WhatsApp button. Fades in once the visitor starts scrolling, then:
 *  - emojis float up out of it every few seconds (and on hover),
 *  - a soft pulse ring ripples behind it,
 *  - a one-time greeting bubble pops out (once per browser session).
 * For visitors who prefer reduced motion, the automatic effects (periodic emojis, pulse,
 * wiggle) are off; the emoji pop still plays when they hover or tap the button themselves,
 * since that motion is triggered by their own action.
 */
export function WhatsAppButton() {
  const [visible, setVisible] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [greeting, setGreeting] = useState(false);
  const nextId = useRef(0);
  const lastUserBurst = useRef(0);
  const pathname = usePathname();

  useEffect(() => {
    const update = () => {
      // Home page: wait until the hero is partly scrolled; elsewhere: always visible.
      setVisible(pathname !== "/" || window.scrollY > window.innerHeight * 0.25);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  /** `byUser`: triggered by hover/tap, so it still plays when the visitor prefers reduced motion. */
  const burst = useCallback((count = 3, byUser = false) => {
    if (!byUser && prefersReducedMotion()) return;
    const start = Math.floor(Math.random() * EMOJIS.length);
    const fresh: Particle[] = Array.from({ length: count }, (_, i) => ({
      id: nextId.current++,
      emoji: EMOJIS[(start + i) % EMOJIS.length],
      drift: Math.round((Math.random() - 0.5) * 60), // px left/right
      delay: i * 180, // ms, staggered
      rotate: Math.round((Math.random() - 0.5) * 40), // deg
    }));
    setParticles((p) => [...p, ...fresh].slice(-12));
  }, []);

  /** Hover and tap both fire on touch screens; ignore the second within a moment. */
  const userBurst = () => {
    const now = Date.now();
    if (now - lastUserBurst.current < 900) return;
    lastUserBurst.current = now;
    burst(4, true);
  };

  const removeParticle = (id: number) => setParticles((p) => p.filter((x) => x.id !== id));

  // Periodic emoji bursts while the button is on screen and the tab is visible.
  useEffect(() => {
    if (!visible) return;
    const first = window.setTimeout(() => burst(3), 1200);
    const loop = window.setInterval(() => {
      if (document.visibilityState === "visible") burst(3);
    }, BURST_EVERY_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(loop);
    };
  }, [visible, burst]);

  // One-time greeting bubble per session.
  useEffect(() => {
    if (!visible) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem(GREETING_KEY) === "1";
    } catch {
      /* storage blocked: show it anyway */
    }
    if (seen) return;
    const show = window.setTimeout(() => {
      setGreeting(true);
      try {
        sessionStorage.setItem(GREETING_KEY, "1");
      } catch {
        /* ignore */
      }
    }, GREETING_DELAY_MS);
    return () => window.clearTimeout(show);
  }, [visible]);

  useEffect(() => {
    if (!greeting) return;
    const hide = window.setTimeout(() => setGreeting(false), GREETING_VISIBLE_MS);
    return () => window.clearTimeout(hide);
  }, [greeting]);

  const showGreeting = greeting && visible;

  return (
    <div
      className={`fixed bottom-5 right-5 z-40 transition-[opacity,transform] duration-800 ease-brand md:bottom-8 md:right-8 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      {/* Greeting bubble */}
      <div
        className={`absolute bottom-full right-0 mb-4 w-[220px] origin-bottom-right transition-[opacity,transform] duration-500 ease-brand ${
          showGreeting ? "scale-100 opacity-100" : "pointer-events-none scale-90 opacity-0"
        }`}
        aria-hidden={!showGreeting}
      >
        <div className="relative rounded-2xl rounded-br-sm bg-white px-4 py-3 pr-8 text-[13px] leading-snug text-[#111] shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
          <p className="font-semibold">Hi there 👋</p>
          <p className="mt-0.5 text-[#444]">Need HR help? Chat with us on WhatsApp.</p>
          <button
            type="button"
            onClick={() => setGreeting(false)}
            aria-label="Close message"
            tabIndex={showGreeting ? 0 : -1}
            className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full text-[#888] hover:bg-black/5 hover:text-[#111]"
          >
            ×
          </button>
        </div>
      </div>

      {/* Floating emojis */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {particles.map((p) => (
          <span
            key={p.id}
            onAnimationEnd={() => removeParticle(p.id)}
            className="wa-emoji absolute left-1/2 top-1/2 text-xl"
            style={
              {
                "--wa-drift": `${p.drift}px`,
                "--wa-rotate": `${p.rotate}deg`,
                animationDelay: `${p.delay}ms`,
              } as React.CSSProperties
            }
          >
            {p.emoji}
          </span>
        ))}
      </div>

      {/* Pulse ring */}
      <span aria-hidden className="wa-pulse pointer-events-none absolute inset-0 rounded-full bg-[#25D366]" />

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        tabIndex={visible ? 0 : -1}
        onMouseEnter={userBurst}
        onTouchStart={userBurst}
        onClick={() => setGreeting(false)}
        className="wa-wiggle group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-transform duration-600 ease-brand hover:scale-[1.06] focus-visible:outline-white"
      >
        <WhatsAppIcon className="h-7 w-7" />
        {!showGreeting && (
          <span
            role="tooltip"
            className="pointer-events-none absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 translate-x-1 whitespace-nowrap bg-charcoal px-3 py-2 font-sans text-xs font-medium uppercase tracking-wide2 text-fg opacity-0 transition-[opacity,transform] duration-600 ease-brand group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 md:block"
          >
            Chat with us
          </span>
        )}
      </a>
    </div>
  );
}
