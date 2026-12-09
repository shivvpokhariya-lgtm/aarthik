import React, { useState, useEffect } from 'react';
import Header from './Header';
import RibbonGlow from './RibbonGlow';
import CapabilityShowcase from './CapabilityShowcase';
import { IconArrowRight } from './Icons';

/**
 * LandingPage — the public face of Aarthik.
 * Information only: what it is, what it can do. No product UI here.
 * The operational console lives behind login in Console.jsx.
 */
export default function LandingPage({ onOpenLogin }) {
  // Check if skip requested via URL (e.g. for testing)
  const [isSkipped, setIsSkipped] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('skip') === 'true';
    }
    return false;
  });

  // Awaken immediately on any user scroll or gesture
  useEffect(() => {
    if (isSkipped) return;
    const handleActivity = () => setIsSkipped(true);
    window.addEventListener('scroll', handleActivity, { passive: true, once: true });
    window.addEventListener('wheel', handleActivity, { passive: true, once: true });
    window.addEventListener('touchmove', handleActivity, { passive: true, once: true });
    return () => {
      window.removeEventListener('scroll', handleActivity);
      window.removeEventListener('wheel', handleActivity);
      window.removeEventListener('touchmove', handleActivity);
    };
  }, [isSkipped]);

  const scrollToCapabilities = () => {
    const el = document.getElementById('capabilities');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-black text-[#F8F7FF] flex flex-col relative w-full max-w-full overflow-x-hidden font-sans">
      {/* Living Ribbon Glow WebGL2 Interactive Background — smoothly awakens from black abyss */}
      <div
        className={`fixed inset-0 pointer-events-none z-0 ${
          isSkipped ? 'opacity-100' : 'animate-abyss-bg'
        }`}
      >
        <RibbonGlow />
      </div>

      {/* Auto-Hiding Navigation Bar */}
      <Header
        onOpenLogin={onOpenLogin}
        onScrollToCapabilities={scrollToCapabilities}
        isSkipped={isSkipped}
      />

      {/* SECTION 1: THE OPENING PRESENTATION HERO (From the Abyss) */}
      <section
        id="hero"
        onClick={() => setIsSkipped(true)}
        className="h-screen w-full relative flex items-center justify-center text-center z-10 px-4 select-none cursor-default overflow-hidden"
      >
        {/* Main Brand Title 'aarthik.' in the EXACT DEAD CENTER of the screen */}
        <div className="flex flex-col items-center justify-center">
          <div
            className={`flex items-baseline justify-center ${
              isSkipped ? 'opacity-100 transform-none filter-none' : 'animate-abyss-title'
            }`}
          >
            <h1 className="font-sans font-semibold text-7xl sm:text-9xl md:text-[11.5rem] tracking-[-0.045em] leading-none text-white select-none drop-shadow-[0_0_80px_rgba(255,255,255,0.25)]">
              aarthik
            </h1>
            {/* Signature square period in electric cyan glow */}
            <span className="font-sans font-bold text-7xl sm:text-9xl md:text-[11.5rem] leading-none text-[#2FD3F2] drop-shadow-[0_0_40px_rgba(47,211,242,0.95)] ml-[0.03em]">
              .
            </span>
          </div>

          {/* Subtitle in Authentic Geist */}
          <p
            className={`font-sans font-normal text-xs sm:text-sm tracking-[0.25em] text-[#C8B6FF] uppercase mt-5 sm:mt-7 drop-shadow-[0_0_16px_rgba(200,182,255,0.35)] ${
              isSkipped ? 'opacity-100 transform-none' : 'animate-abyss-subtext'
            }`}
          >
            money, made visible
          </p>
        </div>

        {/* Anchored Bottom Mission Statement & Action Controls */}
        <div
          className={`absolute bottom-6 sm:bottom-10 left-0 right-0 flex flex-col items-center px-4 ${
            isSkipped ? 'opacity-100 transform-none' : 'animate-abyss-subtext'
          }`}
        >
          <p className="font-sans text-xs sm:text-sm text-[#9492AB] font-normal max-w-xl text-center leading-relaxed mb-4">
            A private financial assistant engineered for India.{' '}
            <span className="text-white font-medium">Zero bank logins. Your ledger stays on your machine. Pure mathematical truth.</span>
          </p>

          <div className="flex items-center justify-center gap-3 mb-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenLogin();
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-white/90 text-black font-sans text-xs sm:text-sm font-semibold tracking-tight transition-all duration-200 shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95"
            >
              <span>Use aarthik</span>
              <IconArrowRight className="w-3.5 h-3.5 stroke-black stroke-[2.5]" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                scrollToCapabilities();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 bg-white/[0.03] hover:bg-white/10 text-white font-sans text-xs sm:text-sm font-medium tracking-tight transition-all duration-200 backdrop-blur-md hover:border-white/30"
            >
              <span>Explore Capabilities</span>
              <span className="text-[#2FD3F2]">↓</span>
            </button>
          </div>

          <div
            onClick={(e) => {
              e.stopPropagation();
              scrollToCapabilities();
            }}
            className="inline-flex items-center gap-1.5 cursor-pointer text-[#9492AB] hover:text-white transition-colors"
          >
            <span className="font-sans text-[11px] tracking-wider uppercase">Scroll to explore</span>
            <span className="animate-bounce text-[#2FD3F2] text-xs">↓</span>
          </div>
        </div>
      </section>

      {/* SECTION 2: SCROLL-DRIVEN CAPABILITIES & PRODUCT PRESENTATION */}
      <CapabilityShowcase onOpenLogin={onOpenLogin} />

      {/* Minimal Transparent Footer */}
      <footer className="relative z-10 w-full border-t border-white/5 py-12 px-4 sm:px-8 text-center text-xs font-sans text-[#9492AB] select-none bg-transparent">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-baseline gap-1.5">
            <span className="font-sans font-semibold text-lg text-white">aarthik</span>
            <span className="font-sans font-bold text-lg text-[#2FD3F2]">.</span>
            <span className="ml-2 font-sans text-[10px] text-[#9492AB] tracking-widest uppercase font-medium">
              LOCAL-FIRST FINANCIAL SOVEREIGNTY
            </span>
          </div>
          <p className="font-sans text-xs text-[#9492AB]">
            Zero bank scraping • En-IN standard numbering • SQLite isolated on your machine
          </p>
        </div>
      </footer>
    </div>
  );
}
