import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { formatINR } from '../utils/formatters';

export default function MoneyField({
  income = 0,
  expenses = 0,
  remaining = 0,
  categories = [],
  selectedCategory = null,
  onSelectCategory = () => {},
  isOverBudget = false,
}) {
  const canvasRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [hoveredCategory, setHoveredCategory] = useState(null);

  // Animated counting for the focal number
  const [displayNumber, setDisplayNumber] = useState(remaining);
  const animFrameRef = useRef(null);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayNumber(remaining);
      return;
    }

    if (displayNumber === 0 && remaining !== 0) {
      setDisplayNumber(remaining);
      return;
    }

    const startVal = displayNumber;
    const endVal = remaining;
    const duration = 500; // ms
    const startTime = performance.now();

    const animateNumber = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Custom easing cubic-bezier(0.2, 0.8, 0.2, 1)
      const ease = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.round(startVal + (endVal - startVal) * ease);
      setDisplayNumber(currentVal);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animateNumber);
      }
    };

    animFrameRef.current = requestAnimationFrame(animateNumber);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [remaining, shouldReduceMotion]);

  // Canvas particle and flowing lines simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    let width = (canvas.width = canvas.parentElement.clientWidth);
    let height = (canvas.height = canvas.parentElement.clientHeight || 540);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight || 540;
    };
    window.addEventListener('resize', handleResize);

    // Number of particles proportional to amount
    const particleCount = 42;
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: width * (0.3 + Math.random() * 0.4),
        y: Math.random() * height * 0.4,
        speed: 0.35 + Math.random() * 0.45,
        radius: 1 + Math.random() * 1.5,
        type: i % 3 === 0 ? 'income' : 'expense',
        categoryIndex: i % Math.max(categories.length, 1),
        progress: Math.random(),
        seed: Math.random() * 100,
      });
    }

    let t = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // Draw flowing streamlines
      // 1. Income streams from top down to center
      const activeCat = hoveredCategory || selectedCategory;

      categories.forEach((cat, idx) => {
        const isTarget = activeCat ? cat.name === activeCat : true;
        const alpha = activeCat ? (isTarget ? 0.75 : 0.08) : 0.25;
        const strokeColor = isTarget && activeCat ? '#2FD3F2' : '#26243A';

        // Angle around center for category destination
        const total = categories.length || 1;
        const angle = ((idx / total) * Math.PI) + (Math.PI * 0.1); // lower half semicircle
        const destX = cx + Math.cos(angle) * (width * 0.38);
        const destY = cy + Math.sin(angle) * (height * 0.35);

        ctx.beginPath();
        ctx.strokeStyle = strokeColor;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = isTarget && activeCat ? 1.5 : 1;

        // Flow curve from center outward to category
        const cp1x = cx + Math.cos(angle) * (width * 0.15) + (Math.sin(t * 0.002 + idx) * 12);
        const cp1y = cy + Math.sin(angle) * (height * 0.15);

        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(cp1x, cp1y, destX, destY);
        ctx.stroke();
      });

      // Income incoming flow from top (electric cyan filaments)
      ctx.beginPath();
      ctx.strokeStyle = activeCat ? 'rgba(47, 211, 242, 0.45)' : 'rgba(47, 211, 242, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.4;
      const topWave = Math.sin(t * 0.0015) * 20;
      ctx.moveTo(cx - 30 + topWave, 0);
      ctx.bezierCurveTo(cx - 20, cy * 0.5, cx, cy * 0.8, cx, cy);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx + 30 - topWave, 0);
      ctx.bezierCurveTo(cx + 20, cy * 0.5, cx, cy * 0.8, cx, cy);
      ctx.stroke();

      // Draw moving particles
      if (!shouldReduceMotion) {
        t += 1;
        particles.forEach((p) => {
          p.progress += (p.speed * 0.004);
          if (p.progress > 1) p.progress = 0;

          let px, py;
          const targetCat = categories[p.categoryIndex]?.name;
          const isTarget = activeCat ? targetCat === activeCat : true;

          if (p.type === 'income') {
            // Moves from top (y=0) to center (cx, cy) in Electric Cyan
            const prog = p.progress;
            px = cx + Math.sin(t * 0.003 + p.seed) * 35 * (1 - prog);
            py = prog * cy;
            ctx.fillStyle = '#2FD3F2';
            ctx.globalAlpha = activeCat ? (isTarget ? 0.85 : 0.1) : 0.55;
          } else {
            // Moves from center (cx, cy) outward to category in Electric Violet
            const total = categories.length || 1;
            const angle = ((p.categoryIndex / total) * Math.PI) + (Math.PI * 0.1);
            const destX = cx + Math.cos(angle) * (width * 0.38);
            const destY = cy + Math.sin(angle) * (height * 0.35);

            const prog = p.progress;
            px = cx + (destX - cx) * prog + Math.sin(t * 0.003 + p.seed) * 8 * prog;
            py = cy + (destY - cy) * prog + Math.cos(t * 0.003 + p.seed) * 8 * prog;
            ctx.fillStyle = isTarget && activeCat ? '#7B61FF' : '#5A5480';
            ctx.globalAlpha = activeCat ? (isTarget ? 0.9 : 0.08) : 0.4;
          }

          ctx.beginPath();
          ctx.arc(px, py, isTarget && activeCat ? p.radius * 1.4 : p.radius, 0, Math.PI * 2);
          ctx.fill();
        });

        animationId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [categories, hoveredCategory, selectedCategory, shouldReduceMotion]);

  return (
    <div className="relative w-full max-w-full min-w-0 h-[520px] md:h-[580px] flex flex-col items-center justify-center overflow-hidden bg-transparent select-none">
      {/* Subtle radial ambient glow complementing Ribbon Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle 500px at 50% 46%, rgba(47, 211, 242, 0.09) 0%, rgba(123, 97, 255, 0.05) 40%, rgba(8, 7, 13, 0) 75%)',
        }}
      />

      {/* Interactive Canvas for Streamlines */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Central Focal Object Floating Over Ribbon Glow */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-full w-full mx-auto min-w-0">
        {/* Subtle Eyebrow */}
        <span className="font-mono text-micro tracking-[0.25em] uppercase text-text-secondary mb-2">
          {selectedCategory ? `FILTERED // ${selectedCategory.toUpperCase()}` : 'MONEY VISIBLE // CURRENT CASH'}
        </span>

        {/* High-Contrast Focal Number floating gracefully over the ribbon glow */}
        <motion.div
          layout
          initial={false}
          animate={{
            opacity: 1,
            scale: 1,
            color: isOverBudget ? '#F43F5E' : '#F8F7FF',
          }}
          transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
          className={`font-display text-[10.5vw] sm:text-[8.5vw] md:text-[7.5vw] lg:text-[96px] font-extralight tracking-tight drop-shadow-[0_0_45px_rgba(47,211,242,0.45)] leading-none my-2 max-w-full truncate px-1 ${
            isOverBudget ? 'animate-[pulse_3s_cubic-bezier(0.2,0.8,0.2,1)_1]' : ''
          }`}
        >
          {formatINR(displayNumber)}
        </motion.div>

        {/* Quiet Sub-label with In/Out summary */}
        <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-6 mt-3 sm:mt-4 text-text-secondary text-[11px] sm:text-sm font-mono max-w-full">
          <div className="flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1 bg-surface/75 border border-cyan/30 backdrop-blur-md shadow-[0_0_15px_rgba(47,211,242,0.15)]">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
            <span className="text-cyan">INFLOW {formatINR(income)}</span>
          </div>
          <span className="hidden sm:inline text-border">|</span>
          <div className="flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1 bg-surface/75 border border-purple/30 backdrop-blur-md shadow-[0_0_15px_rgba(123,97,255,0.15)]">
            <span className="w-1.5 h-1.5 rounded-full bg-purple" />
            <span className="text-purple">OUTFLOW {formatINR(expenses)}</span>
          </div>
        </div>

        {/* Category Satellite Pull-Points Orbiting Below */}
        <div className="mt-6 sm:mt-8 flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 max-w-full w-full px-2">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.name;
            const isHovered = hoveredCategory === cat.name;

            return (
              <button
                key={cat.name}
                type="button"
                onMouseEnter={() => setHoveredCategory(cat.name)}
                onMouseLeave={() => setHoveredCategory(null)}
                onClick={() => onSelectCategory(isSelected ? null : cat.name)}
                className={`group px-2 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-mono transition-all duration-200 border ${
                  isSelected
                    ? 'border-ember text-ember bg-ember-dim'
                    : isHovered
                    ? 'border-text-secondary text-text-primary bg-surface'
                    : 'border-border text-text-secondary hover:border-border-focus bg-surface/50'
                }`}
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
                }}
              >
                <span className="mr-1.5 opacity-60">●</span>
                <span>{cat.name}</span>
                <span className="ml-1.5 sm:ml-2 opacity-50 group-hover:opacity-100">
                  {formatINR(cat.amount)}
                </span>
              </button>
            );
          })}
        </div>

        {selectedCategory && (
          <button
            onClick={() => onSelectCategory(null)}
            className="mt-3 text-micro font-mono uppercase tracking-wider text-ember hover:underline"
          >
            ✕ Reset Filter
          </button>
        )}
      </div>
    </div>
  );
}
