'use client';

import { motion } from 'framer-motion';
import { Database, Shield, Server, RefreshCw, Layers, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import EnterpriseDashboard from '@/components/interactive/EnterpriseDashboard';

const features = [
  {
    title: 'Custom ERP Solutions',
    desc: 'Fully bespoke ledger, payroll, inventory, and supply chain orchestration software mapped to your internal specifications.',
    icon: Layers,
  },
  {
    title: 'SAP & CRM Pipelines',
    desc: 'Bi-directional sync modules connecting your Salesforce, SAP, Oracle, or Microsoft Dynamics databases in real-time.',
    icon: RefreshCw,
  },
  {
    title: 'Fail-Safe Autoscaling',
    desc: 'High-throughput sharded database pipelines designed on AWS, GCP, or Azure with auto-failover redundancies.',
    icon: Server,
  },
];

const capabilities = [
  'Custom SAP / Salesforce integrations',
  'Automated master-ledger synchronizations',
  'Scale-invariant database sharding (Postgres/Oracle)',
  'High-compliance data protection (SOC2, GDPR)',
  'Sub-50ms queue transaction pipelines',
  'Robust offline local-caching fallbacks',
];

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: [0.23, 1, 0.32, 1] as const },
});

export default function EnterprisePage() {
  return (
    <main className="min-h-screen bg-enterprise text-[var(--text-primary)]">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-[0.15] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,black,transparent)] pointer-events-none" />

        <div className="container mx-auto px-6 pt-24 pb-12 lg:pt-32 lg:pb-16 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] items-center gap-12 relative z-10">
          {/* Text content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--enterprise)]/20 bg-[var(--enterprise)]/[0.04] text-[var(--enterprise)] text-[11px] font-mono tracking-wider uppercase mb-6">
              <Database className="w-3.5 h-3.5" /> High-Throughput Architectures
            </div>
            <h1 className="font-sans font-black text-4xl md:text-6xl leading-[0.95] tracking-tight mb-6 uppercase">
              <span className="block text-[var(--text-muted)]">Scale-Invariant</span>
              <span className="block text-gradient text-gradient-fade font-sans font-black">Enterprise</span>
              <span className="block text-[var(--text-primary)]">Systems.</span>
            </h1>
            <p className="text-[var(--text-secondary)] text-sm md:text-base leading-relaxed mb-8 max-w-lg">
              We design and ship high-end ERP synchronization middleware, database architectures, and CRM adapters built for zero data loss.
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              <Link
                href="/contact"
                className="group relative px-6 py-3.5 rounded-xl font-sans font-bold text-xs tracking-wider text-white overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[var(--enterprise)] to-[#a78bfa]" />
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
                <span className="relative z-10 flex items-center gap-1.5">
                  Initiate Discovery <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/[0.05] max-w-md">
              {[
                { val: '500+', lab: 'Sync Pipelines' },
                { val: '99.99%', lab: 'Uptime SLA' },
                { val: '< 50ms', lab: 'Processing Latency' },
              ].map((stat, i) => (
                <div key={i}>
                  <div className="font-sans text-lg md:text-xl font-bold text-[var(--text-primary)]">{stat.val}</div>
                  <div className="font-mono text-[9px] text-[var(--text-muted)] tracking-wider uppercase mt-1 leading-none">{stat.lab}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Interactive dashboard element */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1], delay: 0.15 }}
            className="w-full flex justify-center"
          >
            <EnterpriseDashboard />
          </motion.div>
        </div>
      </section>

      {/* Grid Features */}
      <section className="py-20 border-t border-white/[0.05] bg-white/[0.01]">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feat, i) => (
              <motion.div
                key={i}
                {...fadeUp(0.1 + i * 0.08)}
                className="p-6 rounded-2xl border border-white/[0.05] bg-[var(--bg-secondary)]"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--enterprise)]/10 border border-[var(--enterprise)]/20 flex items-center justify-center mb-5">
                  <feat.icon className="w-5 h-5 text-[var(--enterprise)]" />
                </div>
                <h3 className="font-sans font-bold text-base text-[var(--text-primary)] mb-3">{feat.title}</h3>
                <p className="text-[var(--text-secondary)] text-xs leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities List */}
      <section className="py-24 border-t border-white/[0.05]">
        <div className="container mx-auto px-6 max-w-3xl">
          <motion.div {...fadeUp(0.1)} className="text-center mb-12">
            <h2 className="font-sans font-extrabold text-3xl uppercase tracking-tight text-[var(--text-primary)]">
              Enterprise Integration Capabilities
            </h2>
            <p className="text-[var(--text-secondary)] text-xs mt-2">
              Our engineering standards are built for strict compliance and zero bottlenecks.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {capabilities.map((cap, i) => (
              <motion.div
                key={i}
                {...fadeUp(0.15 + i * 0.05)}
                className="flex items-center gap-3 p-4 rounded-xl border border-white/[0.03] bg-white/[0.01]"
              >
                <CheckCircle2 className="w-4 h-4 text-[var(--enterprise)] shrink-0" />
                <span className="font-sans text-xs text-[var(--text-secondary)]">{cap}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
