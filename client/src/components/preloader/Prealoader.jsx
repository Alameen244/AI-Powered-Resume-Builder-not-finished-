import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import "./Preloader.css";

export default function Preloader({ onRevealStart, onComplete }) {
  const [done, setDone] = useState(false);
  const rootRef = useRef(null);
  const lettersRef = useRef(null);
  const countRef = useRef(null);
  const barRef = useRef(null);
  const panelTopRef = useRef(null);
  const panelBottomRef = useRef(null);

  const brand = "MyResumeIsCooked";

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const id = requestAnimationFrame(() => {
        onRevealStart?.();
        onComplete?.();
      });
      return () => cancelAnimationFrame(id);
    }

    const ctx = gsap.context(() => {
      const letters = lettersRef.current.querySelectorAll(".letter");
      const counter = { val: 0 };

      const tl = gsap.timeline({
        defaults: { ease: "expo.out" },
        onComplete: () => {
          setDone(true);
          onComplete?.();
        },
      });

      tl.fromTo(
        letters,
        {
          yPercent: 115,
          opacity: 0,
          filter: "blur(6px)",
        },
        {
          yPercent: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.78,
          stagger: 0.026,
        },
      )
        .to(
          counter,
          {
            val: 100,
            duration: 0.72,
            ease: "power2.inOut",
            onUpdate: () => {
              if (countRef.current) {
                countRef.current.textContent = String(Math.floor(counter.val)).padStart(2, "0");
              }
            },
          },
          0.12,
        )
        .fromTo(
          barRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.78, ease: "power2.inOut" },
          0.12,
        )
        .to(
          letters,
          {
            opacity: 0,
            yPercent: -24,
            filter: "blur(4px)",
            duration: 0.34,
            ease: "power2.in",
          },
          "+=0.08",
        )
        .to(
          [".preloader__meta", ".preloader__progress"],
          {
            opacity: 0,
            duration: 0.24,
          },
          "<",
        )
        .call(() => onRevealStart?.(), [], "-=0.05")
        .to(
          panelTopRef.current,
          {
            yPercent: -100,
            duration: 0.85,
            ease: "power4.inOut",
          },
          "wipe",
        )
        .to(
          panelBottomRef.current,
          {
            yPercent: 100,
            duration: 0.85,
            ease: "power4.inOut",
          },
          "wipe",
        );
    }, rootRef);

    return () => ctx.revert();
  }, [onComplete, onRevealStart]);

  return (
    <div
      ref={rootRef}
      className={`preloader ${done ? "preloader--done" : ""}`}
      aria-hidden="true"
    >
      <div ref={panelTopRef} className="preloader__panel preloader__panel--top" />
      <div ref={panelBottomRef} className="preloader__panel preloader__panel--bottom" />

      <div className="preloader__content">
        <div ref={lettersRef} className="preloader__brand">
          {brand.split("").map((ch, i) => (
            <span className="letter" key={i}>
              {ch}
            </span>
          ))}
        </div>
        <div className="preloader__progress">
          <span ref={barRef} className="preloader__progress-bar" />
        </div>
        <div className="preloader__meta">
          <span ref={countRef}>00</span>
          <span className="preloader__meta-label">loading builder</span>
        </div>
      </div>
    </div>
  );
}
