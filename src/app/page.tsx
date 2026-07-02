'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, Shield, Zap, Globe, ChevronDown, Sparkles, 
  Gamepad2, Code2, Bot, Layers, Terminal, CheckCircle2, Play, 
  ArrowUpRight, MessageSquare 
} from 'lucide-react';
import Link from 'next/link';
import Hero from "@/components/layout/Hero";
import Services from "@/components/layout/Services";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 25 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { delay, duration: 0.7, ease: [0.23, 1, 0.32, 1] as const },
});

/* ── MOCK PORTFOLIO PROJECTS ── */
const featuredProject = {
  title: 'Apex ERP Core',
  category: 'Enterprise & ERP',
  desc: 'Scale-invariant supply chain management hub built for national distribution logistics. Integrates custom SAP sync middleware and edge database sharding with zero data loss fallbacks.',
  tech: ['PostgreSQL', 'SAP Cloud Connect', 'Salesforce API', 'AWS ECS', 'Docker'],
  color: 'var(--enterprise)',
  serviceLink: '/enterprise',
  stat: '99.99% Synced Uptime',
};

const secondaryProjects = [
  {
    title: 'Aether Arena',
    category: 'Gaming & Interactive',
    desc: 'Immersive WebGL multiplayer PVP RPG client rendering at silky-smooth 60fps across web platforms.',
    tech: ['Three.js', 'WebGL', 'Photon Core', 'C# Shader Code'],
    color: 'var(--gaming)',
    serviceLink: '/gaming',
    stat: '10k+ concurrent sessions',
  },
  {
    title: 'Cognitive OS',
    category: 'AI & Automation',
    desc: 'Autonomous multi-agent orchestration platform executing complex cross-department enterprise operations.',
    tech: ['GPT-4o API', 'LangGraph', 'Vector DB', 'FastAPI'],
    color: 'var(--ai)',
    serviceLink: '/ai',
    stat: '85% automation efficiency',
  },
];

/* ── STATIC PARTNERS LIST (Replaces Marquee) ── */
const partners = [
  { name: 'AETHER.IO', icon: Layers },
  { name: 'VOLTA', icon: Zap },
  { name: 'APEX CORP', icon: Globe },
  { name: 'VERIDIAN', icon: Sparkles },
  { name: 'KRYPTON', icon: Terminal },
];

/* ── FAQ ── */
const faqs = [
  {
    q: 'How do you structure client engagements?',
    a: 'We work in dedicated two-week sprints or fixed-scope releases depending on project requirements. This keeps milestones transparent, schedules predictable, and provides you with direct engineering access at every step.',
  },
  {
    q: 'Do you sign NDAs before project discovery?',
    a: 'Yes, 100% of our engagements are protected under strict NDA guidelines. Your intellectual property and data assets are completely secure from initial consultation to final handoff.',
  },
  {
    q: 'What is your core technology stack?',
    a: 'We specialize in Next.js/React, TypeScript, Go, Python, PostgreSQL, Redis, Docker, AWS, Unity, WebGL, and custom LLM integrations.',
  },
  {
    q: 'How long do typical projects take to ship?',
    a: 'Production-ready MVPs ship within 4 to 6 weeks. More complex enterprise integrations or full-scale multiplayer clients typically span 2 to 4 months.',
  },
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Hero Section */}
      <Hero />

      {/* Partners Grid (Clean static strip, not scrolling template) */}
      <section className="py-10 border-y border-white/[0.04] bg-white/[0.01]">
        <div className="container-narrow flex flex-wrap items-center justify-between gap-8 md:gap-12">
          <p className="font-mono text-[10px] text-[var(--text-muted)] tracking-wider uppercase">
            Engineering partners for scaling teams:
          </p>
          <div className="flex flex-wrap items-center gap-8 md:gap-12">
            {partners.map((partner, idx) => (
              <div key={idx} className="flex items-center gap-2 text-white/30 hover:text-white/60 transition-colors select-none">
                <partner.icon className="w-3.5 h-3.5" />
                <span className="font-sans font-bold text-xs tracking-wider">{partner.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <div id="services">
        <Services />
      </div>

      {/* Asymmetric Portfolio Showcase */}
      <section className="section-padding border-t border-white/[0.05] relative overflow-hidden bg-[var(--bg-primary)]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-indigo-500/[0.02] blur-[140px] pointer-events-none" />
        <div className="absolute inset-0 grid-pattern [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,black,transparent)] pointer-events-none" />

        <div className="container-narrow relative">
          {/* Section Header */}
          <motion.div {...fadeUp(0.1)} className="mb-16 text-left">
            <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--text-muted)] block mb-4">
              Selected Work
            </span>
            <h2 className="font-sans font-black text-4xl md:text-5xl leading-[0.95] tracking-tight uppercase">
              FEATURED <span className="text-gradient text-gradient-primary font-sans font-black">PROJECTS.</span>
            </h2>
            <p className="text-[var(--text-secondary)] text-sm max-w-md mt-4 leading-relaxed">
              We design and ship high-end digital products that set new benchmarks in engineering excellence.
            </p>
          </motion.div>

          {/* Asymmetric Grid */}
          <div className="space-y-6">
            {/* Primary Full Width Card */}
            <motion.div
              {...fadeUp(0.15)}
              className="group relative rounded-2xl border border-white/[0.05] bg-white/[0.01] overflow-hidden p-8 md:p-12 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 items-center hover:border-amber-500/20 transition-all duration-300"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div>
                <div className="flex items-center gap-1.5 mb-5 font-mono text-[10px]" style={{ color: featuredProject.color }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: featuredProject.color }} />
                  {featuredProject.category}
                </div>
                <h3 className="font-sans font-black text-2xl md:text-3xl text-[var(--text-primary)] mb-4 tracking-tight uppercase">
                  {featuredProject.title}
                </h3>
                <p className="text-[var(--text-secondary)] text-xs md:text-sm leading-relaxed mb-6 max-w-lg">
                  {featuredProject.desc}
                </p>
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {featuredProject.tech.map((t) => (
                    <span key={t} className="tag text-[9.5px] px-2 py-0.5">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t lg:border-t-0 lg:border-l border-white/[0.04] pt-6 lg:pt-0 lg:pl-8 flex flex-col justify-between h-full">
                <div>
                  <span className="font-mono text-[9px] text-[var(--text-muted)] tracking-wider uppercase">Key Performance Metric</span>
                  <div className="text-xl font-bold text-[var(--text-primary)] mt-1">{featuredProject.stat}</div>
                </div>
                <Link
                  href={featuredProject.serviceLink}
                  className="flex items-center gap-1.5 mt-8 font-sans text-xs font-bold text-[var(--text-secondary)] group-hover:text-white transition-colors"
                >
                  View Capabilities <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>
            </motion.div>

            {/* Secondary Column Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {secondaryProjects.map((proj, i) => (
                <motion.div
                  key={proj.title}
                  {...fadeUp(0.2 + i * 0.1)}
                  className="group relative rounded-2xl border border-white/[0.05] bg-white/[0.01] overflow-hidden p-8 flex flex-col justify-between hover:border-indigo-500/20 transition-all duration-300"
                >
                  <div>
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    <div className="flex items-center gap-1.5 mb-5 font-mono text-[10px]" style={{ color: proj.color }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: proj.color }} />
                      {proj.category}
                    </div>

                    <h3 className="font-sans font-bold text-xl text-[var(--text-primary)] mb-3 uppercase tracking-tight">
                      {proj.title}
                    </h3>

                    <p className="text-[var(--text-secondary)] text-xs leading-relaxed mb-6">
                      {proj.desc}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-8">
                      {proj.tech.map((t) => (
                        <span key={t} className="tag text-[9.5px] px-2 py-0.5">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-white/[0.04] pt-5 mt-auto flex items-center justify-between">
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">{proj.stat}</span>
                    <Link
                      href={proj.serviceLink}
                      className="flex items-center gap-1 font-mono text-[10.5px] text-[var(--text-secondary)] group-hover:text-white transition-colors"
                    >
                      View Stack <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Methodology Section */}
      <section className="section-padding border-t border-white/[0.05] bg-white/[0.01] relative overflow-hidden">
        <div className="container-narrow relative">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-16 items-start">
            
            {/* Left side */}
            <motion.div {...fadeUp(0.1)} className="sticky top-28">
              <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--text-muted)] block mb-4">
                Our Methodology
              </span>
              <h2 className="font-sans font-black text-4xl md:text-5xl leading-[0.95] tracking-tight uppercase mb-6">
                Engineered <br/>
                <span className="text-gradient text-gradient-primary font-sans font-black">For Speed.</span>
              </h2>
              <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-8 max-w-sm">
                We believe in transparency, high velocity, and no-compromise craftsmanship. Here is how we build.
              </p>
              <div className="flex flex-col gap-3">
                {[
                  'Strict NDA protection on all work',
                  'Bi-weekly staging deployment reviews',
                  'Direct engineer-to-client messaging lines',
                  'Full source code ownership transfer'
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right side steps */}
            <div className="space-y-4">
              {[
                {
                  num: '01',
                  title: 'Discovery & Architecture',
                  desc: 'We define specifications, map database structures, and build the technical roadmap. We avoid handwaves; everything is modeled strictly before production begins.',
                },
                {
                  num: '02',
                  title: 'Iterative Engineering Sprints',
                  desc: 'We execute in focused 2-week sprints. Every milestone ends with a functional deploy. You see the product compile and run in real-time.',
                },
                {
                  num: '03',
                  title: 'Rigorous Scale & Launch',
                  desc: 'We run load tests, audit API boundaries, optimize edge cache latency, and deploy. We then transfer source repositories and documentation smoothly.',
                },
              ].map((step, idx) => (
                <motion.div
                  key={step.num}
                  {...fadeUp(0.15 + idx * 0.08)}
                  className="p-6 rounded-2xl border border-white/[0.05] bg-[var(--bg-secondary)] flex gap-6"
                >
                  <span className="font-mono text-2xl font-bold text-indigo-400/40">{step.num}</span>
                  <div>
                    <h3 className="font-sans font-bold text-base text-[var(--text-primary)] mb-2">
                      {step.title}
                    </h3>
                    <p className="text-[var(--text-secondary)] text-xs leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Spotlight (Refined single large quote layout, not boxes grid) */}
      <section className="section-padding border-t border-white/[0.05] bg-[var(--bg-primary)]">
        <div className="container-narrow">
          <motion.div {...fadeUp(0.1)} className="text-center mb-12">
            <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--text-muted)] block mb-4">
              Client Spotlight
            </span>
            <h2 className="font-sans font-black text-3xl uppercase tracking-tight text-[var(--text-primary)]">
              Proven Performance
            </h2>
          </motion.div>

          <motion.div 
            {...fadeUp(0.15)}
            className="max-w-3xl mx-auto text-center"
          >
            <MessageSquare className="w-8 h-8 text-indigo-400/30 mx-auto mb-6" />
            <blockquote className="text-[var(--text-primary)] text-lg md:text-xl font-medium leading-relaxed italic mb-8">
              &ldquo;Kestro operates at a level of precision we haven&apos;t seen in other agencies. They didn&apos;t just build our database architecture; they redesigned our operational efficiency from scratch.&rdquo;
            </blockquote>
            <div>
              <div className="font-sans font-bold text-sm text-[var(--text-primary)]">
                Devendra Sharma
              </div>
              <div className="font-mono text-[10px] text-[var(--text-muted)] mt-1 uppercase tracking-wider">
                CTO, Vanguard Tech
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="section-padding border-t border-white/[0.05] bg-white/[0.01]">
        <div className="container-narrow max-w-3xl">
          {/* Header */}
          <motion.div {...fadeUp(0.1)} className="text-center mb-16">
            <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--text-muted)] block mb-4">
              Common Questions
            </span>
            <h2 className="font-sans font-black text-3xl uppercase tracking-tight text-[var(--text-primary)]">
              Frequently Asked Questions
            </h2>
          </motion.div>

          {/* Accordion List */}
          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <motion.div
                  key={idx}
                  {...fadeUp(0.1 + idx * 0.06)}
                  className="rounded-2xl border border-white/[0.05] bg-white/[0.01] overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between text-left transition-colors hover:bg-white/[0.01]"
                  >
                    <span className="font-sans font-bold text-sm text-[var(--text-primary)] pr-4">
                      {faq.q}
                    </span>
                    <motion.div
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="text-[var(--text-muted)] shrink-0"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </motion.div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                      >
                        <div className="px-6 pb-6 pt-1 text-[var(--text-secondary)] text-xs leading-relaxed border-t border-white/[0.03]">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}