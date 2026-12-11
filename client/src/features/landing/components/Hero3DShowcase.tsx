import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { GitFork, Star } from 'lucide-react';

const SPECIMEN_HANDLES = [
  { handle: 'torvalds', name: 'Linus Torvalds', repos: '7', stars: '188k', commits: '4,218', topLang: 'C' },
  { handle: 'gaearon', name: 'Dan Abramov', repos: '268', stars: '74k', commits: '1,940', topLang: 'TypeScript' },
  { handle: 'sindresorhus', name: 'Sindre Sorhus', repos: '1,120', stars: '490k', commits: '5,830', topLang: 'TypeScript' },
] as const;

// 10x4 mini 3D relief grid pattern
const WAVE_PATTERN = [
  [1, 2, 0, 3, 4, 2, 1, 3, 4, 2],
  [2, 4, 3, 1, 2, 4, 3, 2, 1, 3],
  [0, 3, 4, 2, 1, 3, 4, 4, 2, 1],
  [1, 2, 1, 4, 3, 2, 2, 3, 4, 2],
] as const;

const LEVEL_BG: Record<number, string> = {
  0: 'bg-concrete/20',
  1: 'bg-signal/35',
  2: 'bg-signal/60',
  3: 'bg-signal/85',
  4: 'bg-signal',
};

export function Hero3DShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);

  // Pointer-driven 3D tilt
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-14, 14]), {
    stiffness: 160,
    damping: 20,
  });
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [12, -12]), {
    stiffness: 160,
    damping: 20,
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SPECIMEN_HANDLES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  const specimen = SPECIMEN_HANDLES[activeIndex] ?? SPECIMEN_HANDLES[0];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[290px] items-center justify-center px-3 py-4 sm:min-h-[340px] sm:px-0"
      style={{ perspective: '1100px' }}
    >
      {/* Subtle 3D floor grid plane */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-4 bottom-2 h-28 border border-concrete/60 bg-chalk/60"
        style={{
          transform: 'rotateX(68deg) scale(0.95)',
          transformOrigin: 'center bottom',
          backgroundImage:
            'linear-gradient(to right, rgba(184,181,172,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(184,181,172,0.45) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Floating 3D Card Assembly */}
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        animate={{
          y: [0, -8, 0],
        }}
        transition={{
          y: {
            duration: 4.5,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
        className="relative w-full max-w-[390px]"
      >
        {/* Rear 3D shadow slab */}
        <div
          aria-hidden
          className="absolute inset-0 border border-carbon/30 bg-signal/90"
          style={{
            transform: 'translateZ(-22px) translate(10px, 10px)',
          }}
        />

        {/* Main Carbon Card */}
        <div
          className="relative border border-carbon bg-carbon p-5 text-chalk shadow-hard"
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between border-b border-chalk/15 pb-3.5"
            style={{ transform: 'translateZ(18px)' }}
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center border border-signal bg-signal font-mono text-xs font-bold text-chalk">
                {specimen.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')}
              </div>
              <div>
                <p className="font-display text-sm font-bold leading-tight text-chalk">{specimen.name}</p>
                <p className="font-mono text-[11px] text-concrete">@{specimen.handle}</p>
              </div>
            </div>
          </div>

          {/* 3D Floating Metric Tiles */}
          <div
            className="mt-4 grid grid-cols-3 gap-2"
            style={{ transform: 'translateZ(26px)' }}
          >
            <div className="border border-chalk/15 bg-chalk/5 p-2.5">
              <p className="font-mono text-[9px] uppercase tracking-wider text-concrete">Repos</p>
              <p className="mt-1 font-mono text-base font-bold text-chalk">{specimen.repos}</p>
            </div>
            <div className="border border-chalk/15 bg-chalk/5 p-2.5">
              <p className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-concrete">
                <Star className="h-2.5 w-2.5 text-signal" /> Stars
              </p>
              <p className="mt-1 font-mono text-base font-bold text-chalk">{specimen.stars}</p>
            </div>
            <div className="border border-chalk/15 bg-chalk/5 p-2.5">
              <p className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-concrete">
                <GitFork className="h-2.5 w-2.5 text-signal" /> Stack
              </p>
              <p className="mt-1 truncate font-mono text-sm font-bold text-signal">{specimen.topLang}</p>
            </div>
          </div>

          {/* Animated 3D Wave Contribution Matrix */}
          <div
            className="mt-4 border border-chalk/15 bg-chalk/[0.03] p-3"
            style={{ transform: 'translateZ(20px)' }}
          >
            <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-concrete">
              <span>365D ACTIVITY WAVE</span>
              <span className="text-chalk">{specimen.commits} commits</span>
            </div>
            <div className="grid grid-cols-10 gap-1.5" style={{ perspective: '400px' }}>
              {WAVE_PATTERN.flatMap((row, rIdx) =>
                row.map((level, cIdx) => (
                  <motion.div
                    key={`${rIdx}-${cIdx}`}
                    animate={{
                      scaleY: [1, 1.35, 1],
                      opacity: level === 0 ? [0.35, 0.55, 0.35] : [0.75, 1, 0.75],
                    }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      delay: (rIdx * 0.12 + cIdx * 0.09) % 1.4,
                      ease: 'easeInOut',
                    }}
                    className={`h-3 w-full border border-carbon/40 ${LEVEL_BG[level] ?? 'bg-concrete/20'}`}
                    style={{ transformOrigin: 'bottom center' }}
                  />
                )),
              )}
            </div>
          </div>

          {/* Specimen Switcher Dots (interactive) */}
          <div
            className="mt-3.5 flex items-center justify-between pt-1"
            style={{ transform: 'translateZ(14px)' }}
          >
            <span className="font-mono text-[10px] uppercase tracking-wider text-concrete">
              Move cursor to tilt
            </span>
            <div className="flex items-center gap-1.5">
              {SPECIMEN_HANDLES.map((item, idx) => (
                <button
                  key={item.handle}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Preview ${item.handle}`}
                  className={`h-1.5 transition-all ${
                    idx === activeIndex ? 'w-5 bg-signal' : 'w-2 bg-chalk/30 hover:bg-chalk/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
