import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * AbyssDiamondCanvas
 * Generates an interactive, ASCII/glyph-dithered shining diamond emerging from the cosmic abyss.
 * Directly recreates the user's provided artifact image:
 * - 4-facet dithered isometric rhombus
 *   • Top-Right: Brilliant White / Ice Lavender bloom with horizontal light bleed streaks
 *   • Top-Left: Phosphor Emerald/Jade matrix glyphs
 *   • Bottom-Left: Cosmic Indigo / Purple dither
 *   • Bottom-Right: Faint matrix green stipple dots & pluses
 * - Smooth emergence from stars in the abyss (normal-to-slow speed, ~3.5s)
 * - Continuous shining shimmer, breathing pulse, and film grain texture
 * - Interactive cursor parallax tilt & mouse proximity glow
 * - Persistent fixed background that stays in space after scrolling
 */
export default function AbyssDiamondCanvas() {
  const canvasRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const mousePos = useRef({ x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 });
  const [hasEmerged, setHasEmerged] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e) => {
      mousePos.current.targetX = e.clientX / width;
      mousePos.current.targetY = e.clientY / height;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Click impulse (ripple wave through diamond)
    let impulse = 0;
    const handleClick = () => {
      impulse = 1.0;
    };
    window.addEventListener('click', handleClick);

    // Character sets matching density in reference
    const GLYPHS_BLOOM = ['@', '%', '0', 'O', '#', '&', '$'];
    const GLYPHS_GREEN = ['%', '*', '+', '#', '=', 'x'];
    const GLYPHS_PURPLE = ['+', '*', 'z', 's', '~', '-'];
    const GLYPHS_FAINT = ['+', '.', ':', '-', '·'];

    // Generate Diamond Grid
    const gridSize = 41; // High resolution 41x41 matrix for rich glyph detail
    const diamondPoints = [];
    const halfGrid = Math.floor(gridSize / 2);

    for (let row = -halfGrid; row <= halfGrid; row++) {
      for (let col = -halfGrid; col <= halfGrid; col++) {
        // Rhombus boundary: |row| + |col| <= halfGrid
        const manhattan = Math.abs(row) + Math.abs(col);
        if (manhattan <= halfGrid) {
          const normX = col / halfGrid;
          const normY = row / halfGrid;

          let facet = 'faint';
          let baseColor = { r: 60, g: 120, b: 80 };
          let glyphList = GLYPHS_FAINT;
          let hasHorizontalStreak = false;
          let intensity = 1.0;

          // 1. Top-Right Facet (Brilliant White / Ice Lilac Bloom with Horizontal Streaks)
          if (col >= 0 && row <= 0) {
            facet = 'top-right';
            const depth = 1 - (col - row) / (halfGrid * 2);
            baseColor = { r: 255, g: 252, b: 255 };
            glyphList = depth > 0.35 ? GLYPHS_BLOOM : GLYPHS_GREEN;
            hasHorizontalStreak = true;
            intensity = 1.6;
          }
          // 2. Top-Left Facet (Phosphor Emerald / Jade Green)
          else if (col <= 0 && row <= 0) {
            facet = 'top-left';
            baseColor = { r: 85, g: 225, b: 155 };
            glyphList = GLYPHS_GREEN;
            intensity = 1.15;
          }
          // 3. Bottom-Left Facet (Deep Cosmic Violet / Indigo Dither)
          else if (col <= 0 && row >= 0) {
            facet = 'bottom-left';
            baseColor = { r: 185, g: 170, b: 245 };
            glyphList = GLYPHS_PURPLE;
            intensity = 0.95;
          }
          // 4. Bottom-Right Facet (Faint Phosphor Stipple Pluses and Dots)
          else {
            facet = 'bottom-right';
            baseColor = { r: 70, g: 185, b: 125 };
            glyphList = GLYPHS_FAINT;
            intensity = 0.85;
          }

          // Celestial emergence timing from the abyss
          // Center and top-right illuminate first, then spread outward
          const distFromCore = Math.hypot(normX, normY);
          const emergenceDelay = distFromCore * 1900 + Math.random() * 900;

          diamondPoints.push({
            normX,
            normY,
            row,
            col,
            facet,
            baseColor,
            glyphList,
            hasHorizontalStreak,
            intensity,
            glyph: glyphList[Math.floor(Math.random() * glyphList.length)],
            emergenceDelay,
            shimmerSpeed: 0.0018 + Math.random() * 0.0028,
            shimmerOffset: Math.random() * Math.PI * 2,
            initialStarX: (Math.random() - 0.5) * 3.0,
            initialStarY: (Math.random() - 0.5) * 3.0,
          });
        }
      }
    }

    // Background cosmic floating stars in deep void
    const backgroundStars = [];
    for (let i = 0; i < 110; i++) {
      backgroundStars.push({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.5 + 0.15,
        twinkleSpeed: 0.001 + Math.random() * 0.0025,
        seed: Math.random() * 100,
      });
    }

    const startTime = performance.now();
    const emergenceDuration = 3800; // Smooth 3.8s normal-to-slow emergence from abyss
    const isInstant = shouldReduceMotion || (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('emerged') === 'true');

    const render = (now) => {
      const elapsed = isInstant ? 6000 : (now - startTime);
      const emergenceProgress = Math.min(elapsed / emergenceDuration, 1);
      // Smooth cubic bezier easing
      const easeEmergence = 1 - Math.pow(1 - emergenceProgress, 3);

      if (emergenceProgress >= 1 && !hasEmerged) {
        setHasEmerged(true);
      }

      // Decay impulse
      if (impulse > 0) impulse *= 0.95;

      // Mouse smoothing
      mousePos.current.x += (mousePos.current.targetX - mousePos.current.x) * 0.06;
      mousePos.current.y += (mousePos.current.targetY - mousePos.current.y) * 0.06;

      const tiltX = (mousePos.current.x - 0.5) * 24;
      const tiltY = (mousePos.current.y - 0.5) * 16;

      ctx.clearRect(0, 0, width, height);

      // 1. Deep Space True Black Void
      ctx.fillStyle = '#030305';
      ctx.fillRect(0, 0, width, height);

      // Centered position (stays fixed even when user scrolls down)
      const diamondRadius = Math.min(width, height) * (width < 640 ? 0.38 : 0.33);
      const cx = width / 2 + tiltX;
      const cy = height * (width < 640 ? 0.38 : 0.39) + tiltY;

      // 2. Diffuse Cosmic Radial Bloom
      const bloomRadius = diamondRadius * 1.35;
      const gradient = ctx.createRadialGradient(
        cx + diamondRadius * 0.28,
        cy - diamondRadius * 0.28,
        diamondRadius * 0.05,
        cx,
        cy,
        bloomRadius
      );
      gradient.addColorStop(0, `rgba(220, 205, 255, ${0.22 * easeEmergence})`);
      gradient.addColorStop(0.3, `rgba(78, 186, 135, ${0.08 * easeEmergence})`);
      gradient.addColorStop(0.65, `rgba(20, 20, 35, ${0.04 * easeEmergence})`);
      gradient.addColorStop(1, 'rgba(3, 3, 5, 0)');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, bloomRadius, 0, Math.PI * 2);
      ctx.fill();

      // 3. Render Faint Cosmic Abyss Stars
      backgroundStars.forEach((star) => {
        const starBrightness = (Math.sin(now * star.twinkleSpeed + star.seed) + 1) * 0.5;
        ctx.fillStyle = `rgba(215, 215, 240, ${star.alpha * starBrightness * (0.2 + 0.8 * easeEmergence)})`;
        ctx.fillRect(star.x * width, star.y * height, star.size, star.size);
      });

      // 4. Render Diamond Glyphs (Coalescing from Abyss Stars)
      ctx.font = 'bold 11px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // CRT glitch line trigger
      const isGlitchFrame = Math.sin(now * 0.007) > 0.988;
      const glitchShift = isGlitchFrame ? (Math.random() - 0.5) * 16 : 0;

      diamondPoints.forEach((pt) => {
        const pointElapsed = Math.max(0, elapsed - pt.emergenceDelay);
        const ptProgress = Math.min(pointElapsed / 1800, 1);
        const ptEase = 1 - Math.pow(1 - ptProgress, 2);

        if (ptProgress <= 0) return; // Star not yet resolved

        // Position coordinates from abyss star drifting into diamond crystal lattice
        const targetX = cx + pt.normX * diamondRadius;
        const targetY = cy + pt.normY * diamondRadius;

        const curX = targetX + pt.initialStarX * diamondRadius * 0.5 * (1 - ptEase) + (pt.hasHorizontalStreak ? glitchShift : 0);
        const curY = targetY + pt.initialStarY * diamondRadius * 0.5 * (1 - ptEase);

        // Continuous breathing shimmer
        const shimmer = (Math.sin(now * pt.shimmerSpeed + pt.shimmerOffset) + 1) * 0.5;

        // Interactive mouse proximity illumination
        const dx = curX - (mousePos.current.x * width);
        const dy = curY - (mousePos.current.y * height);
        const distToMouse = Math.hypot(dx, dy);
        const mouseGlow = Math.max(0, 1 - distToMouse / (diamondRadius * 0.95)) * 0.45;

        // Shockwave ripple from click
        const impulseWave = impulse * Math.sin(distToMouse * 0.05 - now * 0.01) * 0.3;

        // Total alpha for this glyph with boosted contrast
        const effectiveEase = shouldReduceMotion ? 1 : ptEase;
        const alpha = Math.min(
          1,
          (0.42 + shimmer * 0.46 + mouseGlow + impulseWave) * pt.intensity * effectiveEase
        );

        const { r, g, b } = pt.baseColor;

        // Occasional glyph character matrix mutation
        if (Math.random() < 0.0018) {
          pt.glyph = pt.glyphList[Math.floor(Math.random() * pt.glyphList.length)];
        }

        // Horizontal Light Bleed Bloom Streaks (Top-Right Facet as in reference image)
        if (pt.hasHorizontalStreak && ptEase > 0.4) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const streakLen = diamondRadius * (0.35 + shimmer * 0.3);
          const streakGrad = ctx.createLinearGradient(curX, curY, curX + streakLen, curY);
          streakGrad.addColorStop(0, `rgba(250, 245, 255, ${0.55 * ptEase})`);
          streakGrad.addColorStop(0.35, `rgba(200, 182, 255, ${0.25 * ptEase})`);
          streakGrad.addColorStop(1, 'rgba(200, 182, 255, 0)');

          ctx.fillStyle = streakGrad;
          ctx.fillRect(curX, curY - 1, streakLen, 2);
          ctx.restore();
        }

        // Draw the glyph character
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.fillText(pt.glyph, curX, curY);

        // Specular glow on brightest bloom characters
        if (pt.hasHorizontalStreak && shimmer > 0.7) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = `rgba(255, 255, 255, ${0.45 * ptEase})`;
          ctx.fillText(pt.glyph, curX, curY);
          ctx.restore();
        }
      });

      // 5. Film Grain Simulation Pass (Subtle 35mm film grain texture)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
      const grainDots = 45;
      for (let g = 0; g < grainDots; g++) {
        const gx = Math.random() * width;
        const gy = Math.random() * height;
        ctx.fillRect(gx, gy, 1, 1);
      }

      if (!shouldReduceMotion) {
        animationId = requestAnimationFrame(render);
      }
    };

    if (shouldReduceMotion) {
      // Immediately render fully emerged diamond for reduced motion
      render(startTime + emergenceDuration + 5000);
    } else {
      animationId = requestAnimationFrame(render);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [shouldReduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 w-full h-full"
      style={{
        background: '#030305',
      }}
    />
  );
}
