import React, { useState, useEffect, useRef } from 'react';
import { IconArrowRight } from './Icons';

/**
 * Header — landing page navigation only.
 * Shows brand, a Capabilities anchor, and the "Use aarthik" login button.
 * The post-login console has its own header inside Console.jsx.
 */
export default function Header({
  onOpenLogin,
  onScrollToCapabilities,
  isSkipped = false,
}) {
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 40) {
        // At the very top of page, always visible
        setVisible(true);
      } else if (currentScrollY > lastScrollY.current + 8) {
        // Scrolling DOWN -> disappear
        setVisible(false);
      } else if (currentScrollY < lastScrollY.current - 8) {
        // Scrolling UP -> appear slowly
        setVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogoClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 w-full bg-transparent border-none transition-all duration-700 ease-out select-none pointer-events-auto ${
        visible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      } ${!isSkipped ? 'animate-abyss-subtext' : ''}`}
    >
      <div className="w-full px-4 sm:px-8 md:px-12 h-16 sm:h-20 flex items-center justify-between gap-4 min-w-0">
        {/* Brand with signature square cyan period — moved cleanly to the left */}
        <div
          onClick={handleLogoClick}
          className="flex items-baseline gap-1.5 shrink-0 cursor-pointer group"
        >
          <span className="font-sans font-semibold text-xl sm:text-2xl tracking-[-0.04em] text-white group-hover:text-white/90 transition-colors">
            aarthik
          </span>
          <span className="font-sans font-bold text-xl sm:text-2xl text-[#2FD3F2] drop-shadow-[0_0_12px_rgba(47,211,242,0.8)]">
            .
          </span>
          <span className="hidden lg:inline-block ml-2 font-sans text-[11px] tracking-[0.2em] text-[#9492AB] uppercase font-normal">
            money, made visible
          </span>
        </div>

        {/* Subtle anchor navigation / calm breathing space */}
        <div className="hidden md:flex items-center gap-6 justify-center flex-1">
          <button
            onClick={onScrollToCapabilities}
            className="text-xs font-sans text-[#9492AB] hover:text-white transition-colors"
          >
            Capabilities
          </button>
          <span className="text-white/10">•</span>
          <span className="text-xs font-sans text-[#9492AB]/60">
            Offline First • Pure Mathematical Truth
          </span>
        </div>

        {/* Right Action: "Use aarthik" login button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            id="btn-use-aarthik"
            onClick={onOpenLogin}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-white/20 bg-white/10 hover:bg-white text-white hover:text-black font-sans text-xs sm:text-sm font-semibold tracking-tight transition-all duration-200 backdrop-blur-md shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_30px_rgba(255,255,255,0.35)] hover:scale-105 active:scale-95"
          >
            <span>Use aarthik</span>
            <IconArrowRight className="w-3.5 h-3.5 stroke-current stroke-[2.5]" />
          </button>
        </div>
      </div>
    </header>
  );
}
