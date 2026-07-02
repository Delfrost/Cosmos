'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Gamepad2, Code2, Bot, ArrowUpRight, Zap, Shield, Globe, Layers } from 'lucide-react';

const services = [
  {
    title: 'Gaming & Interactive',
    sub: 'Build Worlds',
    desc: 'Immersive 3D environments, physics engines, and real-time WebGL experiences that blur the line between digital and real.',
    href: '/gaming',
    icon: Gamepad2,
    color: 'var(--gaming)',
    tag: 'Gaming',
    stat: '60fps',
    statLabel: 'guaranteed',
    tags: ['Unity', 'Unreal', 'WebGL', 'VR/AR'],
    delay: 0,
  },
  {
    title: 'AI & Automation',
    sub: 'Think Smarter',
    desc: 'Autonomous agents, LLM integrations, and intelligent pipelines that transform how your business operates.',
    href: '/ai',
    icon: Bot,
    color: 'var(--ai)',
    tag: 'AI',
    stat: '10×',
    statLabel: 'efficiency',
    tags: ['GPT-4', 'Agents', 'RAG', 'Pipelines'],
    delay: 0.1,
  },
  {
    title: 'Fullstack & Mobile',
    sub: 'Scale Fast',
    desc: 'High-performance React/Next.js dashboards, Swift/Kotlin native mobile apps, and scalable edge database architectures.',
    href: '/fullstack',
    icon: Code2,
    color: 'var(--fullstack)',
    tag: 'Fullstack',
    stat: '99.9%',
    statLabel: 'uptime SLA',
    tags: ['Next.js', 'React Native', 'Swift', 'Docker'],
    delay: 0.2,
  },
  {
    title: 'Enterprise & ERP',
    sub: 'Orchestrate Operations',
    desc: 'Bespoke supply chain systems, SAP/Salesforce cloud integrations, secure financial databases, and fail-safe middleware.',
    href: '/enterprise',
    icon: Layers,
    color: 'var(--enterprise)',
    tag: 'Enterprise',
    stat: '99.99%',
    statLabel: 'guaranteed SLA',
    tags: ['SAP Sync', 'Salesforce', 'Postgres', 'Security'],
    delay: 0.3,
  },
];

function ServiceCard({ svc }: { svc: (typeof services)[0] }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: svc.delay, duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
    >
      <Link href={svc.href} className="block h-full">
        <div
          className="relative h-full rounded-2xl overflow-hidden border transition-all duration-500 bg-black/25 backdrop-blur-lg"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={{
            borderColor: hovered
              ? `color-mix(in srgb, ${svc.color} 25%, transparent)`
              : 'rgba(255,255,255,0.04)',
            background: hovered
              ? `radial-gradient(ellipse 100% 80% at 50% -10%, color-mix(in srgb, ${svc.color} 8%, transparent) 0%, transparent 75%), rgba(255, 255, 255, 0.02)`
              : 'rgba(255, 255, 255, 0.01)',
            boxShadow: hovered 
              ? `0 20px 40px rgba(0,0,0,0.5), 0 0 24px color-mix(in srgb, ${svc.color} 4%, transparent)`
              : 'none',
          }}
        >
          <div className="p-7 sm:p-8 flex flex-col h-full">
            {/* Tag pill */}
            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md mb-6 w-fit font-mono text-[10px] tracking-[0.04em] transition-all duration-300"
              style={{
                color: svc.color,
                background: `color-mix(in srgb, ${svc.color} 6%, transparent)`,
                border: `1px solid color-mix(in srgb, ${svc.color} 12%, transparent)`,
              }}
            >
              <Zap className="w-2.5 h-2.5" /> {svc.tag}
            </div>

            {/* Icon */}
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-all duration-500"
              style={{
                background: `color-mix(in srgb, ${svc.color} 6%, transparent)`,
              }}
            >
              <svc.icon className="w-5 h-5" style={{ color: svc.color }} />
            </div>

            {/* Title */}
            <h3 className="font-sans font-bold text-lg text-[var(--text-primary)] mb-2 leading-tight">
              {svc.title}
            </h3>

            {/* Description */}
            <p className="text-[var(--text-secondary)] text-xs leading-relaxed mb-6 flex-1">
              {svc.desc}
            </p>

            {/* Technology tags */}
            <div className="flex flex-wrap gap-1.5 mb-6">
              {svc.tags.map((t) => (
                <span key={t} className="tag text-[10px] px-2 py-0.5 bg-white/[0.02] border border-white/[0.04] rounded text-[var(--text-secondary)]">
                  {t}
                </span>
              ))}
            </div>

            {/* Bottom row */}
            <div className="flex items-end justify-between mt-auto">
              <div>
                <div className="font-sans font-bold text-xl" style={{ color: svc.color }}>
                  {svc.stat}
                </div>
                <div className="font-mono text-[9px] text-[var(--text-muted)] tracking-[0.06em] uppercase">
                  {svc.statLabel}
                </div>
              </div>
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300"
                style={{
                  background: hovered
                    ? `color-mix(in srgb, ${svc.color} 10%, transparent)`
                    : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${
                    hovered
                      ? `color-mix(in srgb, ${svc.color} 20%, transparent)`
                      : 'rgba(255,255,255,0.05)'
                  }`,
                }}
              >
                <ArrowUpRight className="w-4 h-4" style={{ color: hovered ? svc.color : 'var(--text-muted)' }} />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function Services() {
  return (
    <section className="relative section-padding px-6 overflow-hidden bg-[var(--bg-primary)]">
      {/* Subtle ambient */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-accent/[0.03] blur-[120px]" />
      </div>
      <div className="absolute inset-0 grid-pattern [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent)]" />

      <div className="container-narrow relative">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
          className="mb-16"
        >
          <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--text-muted)] mb-4 block">
            Capabilities
          </span>
          <h2 className="font-sans font-extrabold text-4xl md:text-5xl leading-[0.95] tracking-tight mb-5 uppercase">
            <span className="text-[var(--text-primary)]">What we </span>
            <span className="font-sans font-black text-gradient text-gradient-fade">build.</span>
          </h2>
          <p className="text-[var(--text-secondary)] text-sm max-w-lg leading-relaxed">
            We architect end-to-end ecosystems. Pick a domain to explore our engineering standards.
          </p>
        </motion.div>

        {/* Cards Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {services.map((s) => (
            <ServiceCard key={s.title} svc={s} />
          ))}
        </div>

        {/* Trust strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-10 p-5 rounded-2xl border border-white/[0.05] bg-[var(--bg-secondary)] flex flex-col sm:flex-row items-center justify-between gap-5"
        >
          <div className="flex items-center gap-6 flex-wrap justify-center sm:justify-start">
            {[
              { icon: Shield, label: 'NDA Protected' },
              { icon: Globe, label: 'Remote-first' },
              { icon: Zap, label: '2-week Sprints' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2">
                <Icon className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span className="font-mono text-[11px] text-[var(--text-muted)] tracking-[0.06em]">
                  {label}
                </span>
              </div>
            ))}
          </div>
          <Link
            href="/contact"
            className="group flex items-center gap-2 px-5 py-2.5 rounded-xl font-sans text-xs font-semibold tracking-wide text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-white/[0.05] hover:border-white/[0.10] transition-all"
          >
            Start a Project
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}