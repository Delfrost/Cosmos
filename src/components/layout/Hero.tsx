'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import HeroScene from '../interactive/HeroScene';

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: [0.23, 1, 0.32, 1] as const },
});

export default function Hero() {
  return (
    <section className="relative w-full min-h-screen flex items-center justify-start overflow-hidden bg-[var(--bg-primary)]">
      {/* Three.js Interactive Particle Background */}
      <HeroScene />

      {/* Subtle radial gradient overlays */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.08),transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_0%_0%,rgba(129,140,248,0.04),transparent_60%)] pointer-events-none" />

      {/* Subtle grid */}
      <div className="absolute inset-0 grid-pattern opacity-[0.15] [mask-image:radial-gradient(ellipse_80%_80%_at_30%_50%,black_30%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 text-left px-6 sm:px-12 lg:px-20 max-w-5xl pt-32 pb-24">
        {/* Status badge */}
        <motion.div {...fadeUp(0.2)}
          className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-white/[0.05] bg-white/[0.02] backdrop-blur-sm text-xs text-[var(--text-secondary)] mb-8 font-mono"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
          <span className="tracking-wide">Accepting Enterprise Partners · 2026</span>
        </motion.div>

        {/* Headline */}
        <motion.h1 {...fadeUp(0.35)} className="mb-8 select-none">
          <span className="block font-sans font-black text-4xl md:text-6xl lg:text-7xl xl:text-8xl tracking-tight text-[var(--text-primary)] leading-[0.98] mb-2 uppercase">
            WE ENGINEER
          </span>
          <span className="block font-sans font-extrabold text-4xl md:text-6xl lg:text-7xl xl:text-8xl leading-[0.95] text-[var(--text-primary)] uppercase tracking-tight">
            the Extraordinary.
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p {...fadeUp(0.5)}
          className="text-[var(--text-secondary)] text-base md:text-lg max-w-xl leading-relaxed mb-10"
        >
          Custom game engines, responsive AI systems, scale-invariant mobile applications, and secure ERP platforms — designed and shipped by Kestro.
        </motion.p>

        {/* CTA buttons */}
        <motion.div {...fadeUp(0.65)}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-16"
        >
          <Link href="#services"
            className="group flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-sans font-semibold text-sm text-white bg-gradient-to-r from-[#6366f1] to-[#818cf8] hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300"
          >
            Explore Capabilities
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <Link href="/contact"
            className="flex items-center justify-center px-7 py-3.5 rounded-xl font-sans font-semibold text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-white/[0.05] hover:border-white/[0.10] bg-white/[0.01] hover:bg-white/[0.03] transition-all duration-300"
          >
            Get in Touch
          </Link>
        </motion.div>

        {/* Stats row */}
        <motion.div {...fadeUp(0.8)}
          className="flex items-center gap-6 sm:gap-12 pt-8 border-t border-white/[0.05] max-w-md"
        >
          {[
            { value: '60+',  label: 'Engagements' },
            { value: '5+',   label: 'Years Active' },
            { value: '100%', label: 'Uptime SLA' },
          ].map(({ value, label }, i) => (
            <div key={label} className="flex items-center gap-6 sm:gap-12">
              {i > 0 && <div className="w-px h-8 bg-white/[0.05]" />}
              <div>
                <div className="font-sans text-xl font-bold text-[var(--text-primary)]">{value}</div>
                <div className="font-mono text-[9px] text-[var(--text-muted)] tracking-wider uppercase mt-1">{label}</div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-[var(--bg-primary)] to-transparent pointer-events-none" />

      {/* Scroll hint */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}
        className="absolute bottom-8 left-12 flex flex-col items-center gap-2"
      >
        <motion.div
          className="w-px h-8 origin-top"
          style={{ background: 'linear-gradient(to bottom, rgba(99,102,241,0.4), transparent)' }}
          animate={{ scaleY: [1, 0.3, 1], opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </motion.div>
    </section>
  );
}