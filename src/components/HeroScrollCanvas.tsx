"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const TOTAL_FRAMES = 180;
const SEQUENCE_DIRECTORY = "/Hero-Sequence/lakefront-walkthrough-hd-v1";
const MOBILE_QUERY = "(max-width: 767px) and (orientation: portrait)";

function frameUrl(index: number, mobile = false) {
  const directory = SEQUENCE_DIRECTORY + (mobile ? "/mobile" : "/desktop");
  return directory + "/frame-" + String(index + 1).padStart(3, "0") + ".avif";
}

export default function HeroScrollCanvas() {
  const spacerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const isHolding = scrollProgress >= 0.98;

  useEffect(() => {
    const spacer = spacerRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!spacer || !canvas || !context) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileViewport = window.matchMedia(MOBILE_QUERY);
    let cleanupAnimation: (() => void) | undefined;

    function startAnimation(section: HTMLDivElement, surface: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
      const mobile = mobileViewport.matches;
      const lookAhead = mobile ? 7 : 12;
      const requestLimit = mobile ? 3 : 5;
      const frames = new Map<number, HTMLImageElement>();
      const pending = new Map<number, HTMLImageElement>();
      const failed = new Set<number>();
      let frameRequest = 0;
      let scrollChanged = true;
      let isVisible = true;
      let progress = 0;
      let painted = -1;
      let previousProgress = -1;
      let target = 0;
      let disposed = false;
      let lastTick = 0;
      let direction = 1;

      function schedule() {
        if (!disposed && !frameRequest) frameRequest = requestAnimationFrame(update);
      }

      function load(index: number, urgent: boolean) {
        if (frames.has(index) || pending.has(index) || failed.has(index)) return;
        const image = new Image();
        image.decoding = "async";
        image.fetchPriority = urgent ? "high" : "auto";
        pending.set(index, image);
        image.onload = async () => {
          await image.decode().catch(() => undefined);
          if (disposed) return;
          pending.delete(index);
          frames.set(index, image);
          schedule();
        };
        image.onerror = () => {
          pending.delete(index);
          failed.add(index);
          schedule();
        };
        image.src = frameUrl(index, mobile);
      }

      function paint(index: number, image: HTMLImageElement) {
        const width = surface.clientWidth;
        const height = surface.clientHeight;
        if (!width || !height) return;
        const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.75 : 2, Math.sqrt(5_000_000 / (width * height)));
        const pixelWidth = Math.round(width * dpr);
        const pixelHeight = Math.round(height * dpr);
        if (surface.width !== pixelWidth || surface.height !== pixelHeight) {
          surface.width = pixelWidth;
          surface.height = pixelHeight;
          painted = -1;
        }
        if (painted === index) return;
        const scale = Math.max(pixelWidth / image.naturalWidth, pixelHeight / image.naturalHeight);
        const drawWidth = image.naturalWidth * scale;
        const drawHeight = image.naturalHeight * scale;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(image, (pixelWidth - drawWidth) / 2, (pixelHeight - drawHeight) / 2, drawWidth, drawHeight);
        painted = index;
      }

      function update(now: number) {
        frameRequest = 0;
        if (scrollChanged) {
          scrollChanged = false;
          const bounds = section.getBoundingClientRect();
          isVisible = bounds.bottom > 0 && bounds.top < window.innerHeight;
          const distance = bounds.height - surface.clientHeight;
          target = distance > 0 ? Math.max(0, Math.min(1, -bounds.top / distance)) : 0;
        }
        if (!isVisible) {
          lastTick = 0;
          return;
        }
        const elapsed = Math.min(lastTick ? now - lastTick : 16.7, 48);
        const blend = 1 - Math.exp(-elapsed / 62);
        const delta = target - progress;
        progress = Math.abs(delta) < 0.0008 ? target : progress + delta * blend;
        lastTick = progress === target ? 0 : now;
        const index = Math.round(progress * (TOTAL_FRAMES - 1));
        const targetIndex = Math.round(target * (TOTAL_FRAMES - 1));
        if (delta !== 0) direction = Math.sign(delta);
        const candidates = [index, index + direction, targetIndex];
        const preloadDistance = index === 0 && targetIndex === 0 ? 3 : lookAhead;
        for (let distance = 1; distance <= preloadDistance; distance++) {
          if (distance > 1) candidates.push(index + distance * direction);
          if (distance <= 4) candidates.push(index - distance * direction);
        }
        for (const candidate of candidates) {
          if (pending.size >= requestLimit) break;
          if (candidate >= 0 && candidate < TOTAL_FRAMES) load(candidate, candidate === index || candidate === targetIndex);
        }
        let nearest = -1;
        let nearestDistance = Number.POSITIVE_INFINITY;
        for (const frame of frames.keys()) {
          const distance = Math.abs(frame - index);
          if (distance < nearestDistance || (distance === nearestDistance && frame === painted)) {
            nearest = frame;
            nearestDistance = distance;
          }
          if (frame !== painted && distance > lookAhead + 6 && Math.abs(frame - targetIndex) > 4) frames.delete(frame);
        }
        const image = frames.get(nearest);
        if (image) paint(nearest, image);
        if (progress !== previousProgress) {
          previousProgress = progress;
          setScrollProgress(progress);
        }
        if (progress !== target) schedule();
      }

      function measure() {
        scrollChanged = true;
        schedule();
      }

      window.addEventListener("scroll", measure, { passive: true });
      const resize = new ResizeObserver(measure);
      resize.observe(surface);
      measure();

      return () => {
        disposed = true;
        window.removeEventListener("scroll", measure);
        resize.disconnect();
        cancelAnimationFrame(frameRequest);
        for (const image of pending.values()) {
          image.onload = null;
          image.onerror = null;
          image.removeAttribute("src");
        }
      };
    }

    function syncPreference() {
      cleanupAnimation?.();
      cleanupAnimation = undefined;
      if (!preference.matches && spacer && canvas && context) cleanupAnimation = startAnimation(spacer, canvas, context);
    }

    syncPreference();
    preference.addEventListener("change", syncPreference);
    mobileViewport.addEventListener("change", syncPreference);
    return () => {
      cleanupAnimation?.();
      preference.removeEventListener("change", syncPreference);
      mobileViewport.removeEventListener("change", syncPreference);
    };
  }, []);


  /* ─── Compute overlay values ─── */
  const p = scrollProgress;

  /* Phase 1: Main Title ("Designing Spaces That Inspire") */
  const textOpacity = p < 0.32 ? 1 : p < 0.40 ? 1 - (p - 0.32) / 0.08 : 0;
  const textY = p < 0.32 ? 0 : -40 * Math.min(1, (p - 0.32) / 0.08);
  const textRotateX = p < 0.08 ? 15 - (p / 0.08) * 15 : p < 0.32 ? 0 : -8 * Math.min(1, (p - 0.32) / 0.08);
  const textScale = p < 0.08 ? 0.85 + (p / 0.08) * 0.15 : p < 0.32 ? 1 : 1 + Math.min(0.06, (p - 0.32) / 0.08 * 0.06);

  const subOpacity = p < 0.07 ? 0 : p < 0.15 ? (p - 0.07) / 0.08 : p < 0.32 ? 1 : p < 0.40 ? 1 - (p - 0.32) / 0.08 : 0;
  const subY = p < 0.07 ? 60 : p < 0.15 ? 60 - ((p - 0.07) / 0.08) * 60 : 0;


  const scrollHintOpacity = p < 0.015 ? 1 : p < 0.07 ? 1 - (p - 0.015) / 0.055 : 0;
  const lineWidth = p < 0.07 ? 0 : p < 0.17 ? ((p - 0.07) / 0.1) * 120 : 120;

  /* Phase 2: Mid Tagline ("Crafted with Passion & Precision") */
  const tagOpacity = p < 0.38 ? 0 : p < 0.46 ? (p - 0.38) / 0.08 : p < 0.58 ? 1 : p < 0.65 ? 1 - (p - 0.58) / 0.07 : 0;
  const tagY = p < 0.38 ? 70 : p < 0.48 ? 70 - ((p - 0.38) / 0.1) * 70 : p < 0.58 ? 0 : -40 * ((p - 0.58) / 0.07);
  const tagScale = p < 0.38 ? 0.85 : p < 0.48 ? 0.85 + ((p - 0.38) / 0.1) * 0.15 : 1;
  const tagRotateZ = p < 0.38 ? -3 : p < 0.48 ? -3 + ((p - 0.38) / 0.1) * 3 : 0;

  /* Phase 3: Background Opening Cover (Matching last frame background color #0C0B0A) */
  const coverBgOpacity = p < 0.58 ? 0 : p < 0.68 ? (p - 0.58) / 0.10 : 1;
  const coverClipRadius = p < 0.58 ? 0 : Math.min(150, ((p - 0.58) / 0.10) * 150);

  /* Phase 3 Staggered Element Reveals (unveils sequentially on scroll) */
  // 1. Overline Badge ("LUXURY ARCHITECTURAL & INTERIORS")
  const badgeOpacity = p < 0.64 ? 0 : p < 0.71 ? (p - 0.64) / 0.07 : 1;
  const badgeY = p < 0.64 ? 40 : p < 0.71 ? 40 - ((p - 0.64) / 0.07) * 40 : 0;

  // 2. CENTURIO Stencil Title
  const stencilOpacity = p < 0.69 ? 0 : p < 0.77 ? (p - 0.69) / 0.08 : 1;
  const stencilY = p < 0.69 ? 50 : p < 0.77 ? 50 - ((p - 0.69) / 0.08) * 50 : 0;
  const stencilScale = p < 0.69 ? 0.85 : p < 0.77 ? 0.85 + ((p - 0.69) / 0.08) * 0.15 : 1;

  // 3. Sub-headline ("INTERIOR DESIGNS • JAIPUR")
  const subTagOpacity = p < 0.76 ? 0 : p < 0.83 ? (p - 0.76) / 0.07 : 1;
  const subTagY = p < 0.76 ? 35 : p < 0.83 ? 35 - ((p - 0.76) / 0.07) * 35 : 0;

  // 4. Glass Description Panel ("Your Vision, Our Creation...")
  const descOpacity = p < 0.81 ? 0 : p < 0.88 ? (p - 0.81) / 0.07 : 1;
  const descY = p < 0.81 ? 30 : p < 0.88 ? 30 - ((p - 0.81) / 0.07) * 30 : 0;

  // 5. CTA Buttons (Enlarged & Prominent)
  const buttonsOpacity = p < 0.86 ? 0 : p < 0.94 ? (p - 0.86) / 0.08 : 1;
  const buttonsY = p < 0.86 ? 40 : p < 0.94 ? 40 - ((p - 0.86) / 0.08) * 40 : 0;
  const buttonsScale = p < 0.86 ? 0.9 : p < 0.94 ? 0.9 + ((p - 0.86) / 0.08) * 0.1 : 1;

  const cornerOpacity = p < 0.08 ? 0 : p < 0.14 ? (p - 0.08) / 0.06 : p < 0.32 ? 0.7 : p < 0.40 ? 0.7 * (1 - (p - 0.32) / 0.08) : 0;
  const cornerEndOpacity = p < 0.72 ? 0 : p < 0.80 ? (p - 0.72) / 0.08 : 0.7;


  /* ─── Shared 3D text style ─── */
  const perspective = "perspective(1200px)";

  return (
    <div ref={spacerRef} className="cinematic-sequence">
      <div className="cinematic-stage bg-charcoal">
          <picture>
            <source media={MOBILE_QUERY} srcSet={frameUrl(0, true)} />
            {/* eslint-disable-next-line @next/next/no-img-element -- the poster is already encoded per viewport */}
            <img src={frameUrl(0)} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" alt="" />
          </picture>
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full cinematic-motion" />
          <div className="cinematic-static">
            <p>Centurio Designs · Jaipur</p>
            <h1>Designing Spaces That Inspire</h1>
            <Link href="/contact" className="studio-button">Start your project</Link>
          </div>
          <div className="cinematic-motion cinematic-overlays">
          {/* Heavy Vignette */}
          <div className="absolute inset-0 pointer-events-none z-10" style={{
            background: "radial-gradient(ellipse at center, rgba(0,0,0,0.32) 18%, rgba(0,0,0,0.15) 52%, rgba(0,0,0,0.72) 100%)"
          }} />

          {/* ═══ Smooth Background Cover (Matching last frame color #0C0B0A, opening after Passion & Precision) ═══ */}
          <div
            className="absolute inset-0 pointer-events-none z-20 transition-all ease-out"
            style={{
              backgroundColor: "#0C0B0A",
              opacity: coverBgOpacity,
              clipPath: `circle(${coverClipRadius}% at 50% 50%)`,
            }}
          />

          {/* Gold Progress Bar */}
          <div className="absolute top-0 left-0 right-0 h-[3px] z-50 bg-white/5">
            <div className="h-full bg-gradient-to-r from-gold-dark via-gold to-gold-light origin-left" style={{ transform: `scaleX(${p})` }} />
          </div>

          {/* ═══ Corner Decorations (Phase 1) ═══ */}
          <div style={{ opacity: cornerOpacity }} className="absolute inset-0 z-40 pointer-events-none">
            <div className="absolute top-8 left-8 md:top-12 md:left-12">
              <div className="w-16 h-[1.5px] bg-gradient-to-r from-gold to-transparent" />
              <div className="w-[1.5px] h-16 bg-gradient-to-b from-gold to-transparent" />
            </div>
            <div className="absolute top-8 right-8 md:top-12 md:right-12">
              <div className="w-16 h-[1.5px] bg-gradient-to-l from-gold to-transparent ml-auto" />
              <div className="w-[1.5px] h-16 bg-gradient-to-b from-gold to-transparent ml-auto" />
            </div>
            <div className="absolute bottom-8 left-8 md:bottom-12 md:left-12">
              <div className="w-[1.5px] h-16 bg-gradient-to-t from-gold to-transparent" />
              <div className="w-16 h-[1.5px] bg-gradient-to-r from-gold to-transparent" />
            </div>
            <div className="absolute bottom-8 right-8 md:bottom-12 md:right-12">
              <div className="w-[1.5px] h-16 bg-gradient-to-t from-gold to-transparent ml-auto" />
              <div className="w-16 h-[1.5px] bg-gradient-to-l from-gold to-transparent ml-auto" />
            </div>
          </div>

          {/* ═══ Corner Decorations (End Phase) ═══ */}
          <div style={{ opacity: cornerEndOpacity }} className="absolute inset-0 z-40 pointer-events-none">
            <div className="absolute top-8 left-8 md:top-12 md:left-12">
              <div className="w-16 h-[1.5px] bg-gradient-to-r from-gold to-transparent" />
              <div className="w-[1.5px] h-16 bg-gradient-to-b from-gold to-transparent" />
            </div>
            <div className="absolute top-8 right-8 md:top-12 md:right-12">
              <div className="w-16 h-[1.5px] bg-gradient-to-l from-gold to-transparent ml-auto" />
              <div className="w-[1.5px] h-16 bg-gradient-to-b from-gold to-transparent ml-auto" />
            </div>
            <div className="absolute bottom-8 left-8 md:bottom-12 md:left-12">
              <div className="w-[1.5px] h-16 bg-gradient-to-t from-gold to-transparent" />
              <div className="w-16 h-[1.5px] bg-gradient-to-r from-gold to-transparent" />
            </div>
            <div className="absolute bottom-8 right-8 md:bottom-12 md:right-12">
              <div className="w-[1.5px] h-16 bg-gradient-to-t from-gold to-transparent ml-auto" />
              <div className="w-16 h-[1.5px] bg-gradient-to-l from-gold to-transparent ml-auto" />
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* PHASE 1: MAIN TITLE — Clean & Dramatic Intro (No Buttons)  */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{ zIndex: 45 }}>

            {/* Decorative top line */}
            <div style={{ opacity: textOpacity, width: `${lineWidth}px` }}
              className="h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent mb-6 transition-all" />

            {/* Overline */}
            <div style={{ opacity: subOpacity, transform: `translateY(${subY}px)` }}
              className="text-center px-4 mb-4">
              <span className="inline-block px-5 py-2 border border-gold/40 rounded-full text-gold text-[10px] sm:text-xs tracking-[0.45em] uppercase font-poppins backdrop-blur-md bg-black/40 shadow-lg shadow-black/50">
                <span className="inline-block w-1.5 h-1.5 bg-gold rounded-full mr-3 animate-pulse" />
                Premium Interior Design Studio
              </span>
            </div>

            {/* Main Title */}
            <div className="text-center px-4"
              style={{
                opacity: textOpacity,
                transform: `translateY(${textY}px) ${perspective} rotateX(${textRotateX}deg) scale(${textScale})`,
                transformStyle: "preserve-3d",
              }}>
              <h1 className="font-playfair text-[2.8rem] sm:text-6xl md:text-7xl lg:text-8xl xl:text-[7.5rem] text-white leading-[0.95] tracking-tight"
                style={{
                  textShadow: "0 0 80px rgba(200,169,106,0.4), 0 4px 30px rgba(0,0,0,0.8), 0 0 120px rgba(200,169,106,0.2)",
                  WebkitTextStroke: "0.5px rgba(255,255,255,0.15)",
                }}>
                <span className="block" style={{ transform: "translateZ(40px)" }}>Designing</span>
                <span className="block" style={{ transform: "translateZ(60px)" }}>Spaces</span>
                <span className="gold-text block mt-2 italic font-bold" style={{ transform: "translateZ(80px)", fontSize: "1.05em" }}>That Inspire.</span>
              </h1>
            </div>

            {/* Subtitle */}
            <div className="text-center px-4 mt-8"
              style={{ opacity: subOpacity, transform: `translateY(${subY}px)` }}>
              <div className="inline-block backdrop-blur-md bg-black/40 rounded-2xl px-8 py-4 border border-gold/20 shadow-xl">
                <p className="text-gray-200 text-sm sm:text-base md:text-lg lg:text-xl font-poppins font-light tracking-wider leading-relaxed max-w-2xl">
                  Premium Interior Design &amp; Architectural Solutions in
                  <span className="text-gold font-medium"> Jaipur</span>
                </p>
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* PHASE 2: MID TAGLINE — Perspective Tilt + Stagger Reveal    */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{
            zIndex: 45,
            opacity: tagOpacity,
            transform: `translateY(${tagY}px) scale(${tagScale}) rotate(${tagRotateZ}deg)`,
          }}>
            <div className="text-center px-4">
              {/* Decorative badge */}
              <div className="inline-flex items-center gap-3 mb-8 px-6 py-2.5 rounded-full border border-gold/30 backdrop-blur-md bg-black/40">
                <div className="w-8 h-[1px] bg-gold/60" />
                <span className="text-gold text-[10px] tracking-[0.5em] uppercase font-poppins font-medium">Since 2015</span>
                <div className="w-8 h-[1px] bg-gold/60" />
              </div>

              <h2 className="font-playfair text-[2.5rem] sm:text-5xl md:text-6xl lg:text-7xl xl:text-[6rem] text-white leading-[1.05]"
                style={{
                  transform: `perspective(1000px) rotateX(${5 - tagScale * 5}deg)`,
                  textShadow: "0 0 60px rgba(200,169,106,0.35), 0 8px 40px rgba(0,0,0,0.5), 0 2px 0 rgba(200,169,106,0.1)",
                }}>
                <span className="block font-light tracking-wide" style={{ transform: "translateZ(20px)" }}>Crafted with</span>
                <span className="gold-text block mt-3 italic font-bold" style={{ transform: "translateZ(50px)", fontSize: "1.08em" }}>
                  Passion &amp; Precision
                </span>
              </h2>

              {/* Decorative bottom elements */}
              <div className="flex items-center justify-center gap-4 mt-10">
                <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-gold" />
                <div className="w-2 h-2 rounded-full border border-gold/60" />
                <div className="w-2 h-2 bg-gold/40 rotate-45" />
                <div className="w-2 h-2 rounded-full border border-gold/60" />
                <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-gold" />
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* PHASE 3: END REVEAL — SCROLL-STAGGERED REVEALS & ULTRA-PROMINENT CTAS */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{ zIndex: 45 }}>
            <div className="cinematic-final text-center px-4 max-w-5xl">

              {/* 1. Overline Badge */}
              <div
                className="inline-flex items-center gap-3 mb-2 transition-all duration-300"
                style={{ opacity: badgeOpacity, transform: `translateY(${badgeY}px)` }}
              >
                <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-gold" />
                <span className="text-gold text-[10px] sm:text-xs tracking-[0.6em] uppercase font-poppins font-semibold">
                  LUXURY ARCHITECTURAL &amp; INTERIORS
                </span>
                <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-gold" />
              </div>

              {/* 2. DYNAMIC STENCIL WORD "CENTURIO" WITH PARALLAX FRAME 180 REVEAL */}
              <div
                className="relative my-2 inline-block transition-all duration-300"
                style={{
                  opacity: stencilOpacity,
                  transform: `translateY(${stencilY}px) scale(${stencilScale})`,
                }}
              >
                <p
                  className="font-playfair font-black text-[clamp(2.65rem,11vw,3.8rem)] sm:text-7xl md:text-8xl lg:text-[10rem] xl:text-[12.5rem] tracking-tight uppercase leading-none select-none transition-all duration-500"
                  style={{
                    backgroundImage: "url(" + frameUrl(TOTAL_FRAMES - 1) + ")",
                    backgroundSize: "115% 115%",
                    backgroundPosition: `center ${50 + (p - 0.7) * 60}%`,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                    WebkitTextStroke: "2.5px #D4AF37",
                    filter: "drop-shadow(0 0 50px rgba(200,169,106,0.5)) drop-shadow(0 20px 40px rgba(0,0,0,0.95))",
                  }}
                >
                  CENTURIO
                </p>
                {/* Subtle metallic gold shimmer bar */}
                <div className="absolute -inset-2 pointer-events-none rounded-2xl border border-gold/20 opacity-40 blur-[1px]" />
              </div>

              {/* 3. Sub-headline Location */}
              <div
                className="mt-1 mb-5 transition-all duration-300"
                style={{ opacity: subTagOpacity, transform: `translateY(${subTagY}px)` }}
              >
                <span className="text-gray-300 text-xs sm:text-sm md:text-base tracking-[0.5em] uppercase font-poppins font-light">
                  INTERIOR DESIGNS &bull; <span className="text-gold font-medium">JAIPUR</span>
                </span>
              </div>

              {/* 4. Glass Description Panel with Feature Chips */}
              <div
                className="inline-block backdrop-blur-xl bg-black/75 rounded-2xl px-4 sm:px-8 py-3 sm:py-5 border border-gold/30 mb-3 sm:mb-8 shadow-2xl transition-all duration-300 max-w-2xl mx-auto"
                style={{ opacity: descOpacity, transform: `translateY(${descY}px)` }}
              >
                <p className="text-gray-200 text-xs sm:text-sm md:text-base font-poppins font-light tracking-wide leading-relaxed mb-4">
                  Where spatial minimalism meets Italian craft. Experience your residence before construction with interactive <span className="text-gold font-medium">WebGL 3D digital twin visualization</span>.
                </p>

                {/* Feature Highlight Badges */}
                <div className="hidden sm:flex flex-wrap items-center justify-center gap-2 pt-1 border-t border-white/10">
                  <span className="text-[10px] font-mono text-gold bg-gold/10 border border-gold/25 px-3 py-1 rounded-full">
                    Minimal Penthouses
                  </span>
                  <span className="text-[10px] font-mono text-gold bg-gold/10 border border-gold/25 px-3 py-1 rounded-full">
                    WebGL 3D Twin
                  </span>
                  <span className="text-[10px] font-mono text-gold bg-gold/10 border border-gold/25 px-3 py-1 rounded-full">
                    Italian Marble
                  </span>
                  <span className="text-[10px] font-mono text-gold bg-gold/10 border border-gold/25 px-3 py-1 rounded-full">
                    10-Year SLA
                  </span>
                </div>
              </div>

              {/* 5. ATTRACTIVE & ENLARGED LUXURY CTA BUTTONS */}
              <div
                className="cinematic-actions flex flex-wrap items-center justify-center gap-2 sm:gap-4 pointer-events-auto mt-2"
                style={{
                  opacity: buttonsOpacity,
                  visibility: buttonsOpacity > 0.05 ? "visible" : "hidden",
                  transform: `translateY(${buttonsY}px) scale(${buttonsScale})`,
                }}
              >
                {/* Primary CTA: START YOUR PROJECT -> */}
                <Link href="/contact"
                  className="group relative px-8 py-4 sm:px-10 sm:py-4.5 rounded-full text-xs sm:text-sm font-poppins font-bold tracking-[0.2em] uppercase overflow-hidden transition-all duration-500 hover:scale-105 active:scale-95 border border-gold/40 shadow-[0_0_40px_rgba(197,160,89,0.4)]"
                  style={{
                    background: "linear-gradient(135deg, #D4AF37 0%, #FFF3D6 45%, #AA7C11 100%)",
                    color: "#0C0B0A",
                  }}>
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />
                  <span className="relative z-10 flex items-center gap-2.5">
                    Start Your Project
                    <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5 text-[#0C0B0A]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </span>
                </Link>

                {/* Secondary CTA: 360° INSPECTOR */}
                <Link href="/inspector"
                  className="group relative px-8 py-4 sm:px-10 sm:py-4.5 rounded-full text-xs sm:text-sm font-poppins font-bold tracking-[0.2em] uppercase border border-gold/50 text-gold hover:border-gold hover:text-white hover:scale-105 active:scale-95 transition-all duration-500 backdrop-blur-md bg-black/60 shadow-xl overflow-hidden">
                  <span className="absolute inset-0 bg-gold/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  <span className="relative z-10 flex items-center gap-2">
                    360° Studio Inspector
                  </span>
                </Link>

                {/* Tertiary CTA: VIEW PORTFOLIO */}
                <Link href="/portfolio"
                  className="group relative px-8 py-4 sm:px-10 sm:py-4.5 rounded-full text-xs sm:text-sm font-poppins font-bold tracking-[0.2em] uppercase border border-white/20 text-gray-200 hover:border-white hover:text-white hover:scale-105 active:scale-95 transition-all duration-500 backdrop-blur-md bg-black/40 overflow-hidden">
                  <span className="relative z-10 flex items-center gap-2">
                    View Portfolio
                  </span>
                </Link>
              </div>

            </div>
          </div>

          {/* Scroll Hint */}
          {scrollHintOpacity > 0.01 && !isHolding && (
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-3 pointer-events-none"
              style={{ opacity: scrollHintOpacity }}>
              <span className="text-white text-[11px] tracking-[0.25em] uppercase font-poppins">Scroll to Explore</span>
              <div className="w-6 h-10 border-2 border-white/20 rounded-full flex justify-center backdrop-blur-sm">
                <div className="w-1.5 h-3 bg-gold rounded-full mt-2" style={{ animation: "scrollBounce 2s ease-in-out infinite" }} />
              </div>
            </div>
          )}
          </div>
      </div>
    </div>
  );
}
