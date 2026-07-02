'use client';

import { motion } from 'framer-motion';
import { Target, Lightbulb, Shield, Gem, MapPin, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const values = [
  {
    title: 'Precision',
    desc: 'Every pixel, every line of code, every interaction — crafted with surgical attention to detail. We don\'t ship "good enough".',
    icon: Target,
    color: '#6366f1',
  },
  {
    title: 'Innovation',
    desc: 'We push boundaries with emerging technologies — AI, real-time systems, and immersive experiences that define the next generation.',
    icon: Lightbulb,
    color: '#34d399',
  },
  {
    title: 'Integrity',
    desc: 'Transparent communication, honest timelines, and NDA-protected partnerships. Trust is the foundation of everything we build.',
    icon: Shield,
    color: '#a78bfa',
  },
  {
    title: 'Craftsmanship',
    desc: 'We treat software as an art form. Clean architecture, elegant solutions, and systems designed to endure — not just ship.',
    icon: Gem,
    color: '#38bdf8',
  },
];

const team = [
  { role: 'Founder & Lead Engineer', initials: 'AK' },
  { role: 'Design Director', initials: 'RS' },
  { role: 'AI & ML Lead', initials: 'PV' },
  { role: 'Game Systems Architect', initials: 'NS' },
  { role: 'Backend Engineer', initials: 'DM' },
  { role: 'DevOps & Infrastructure', initials: 'SK' },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.7, ease: [0.23, 1, 0.32, 1] as const },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">

      {/* ── HERO ── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-30 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,black,transparent)]" />
        <div className="container-narrow pt-36 pb-20 relative z-10">
          <motion.div {...fadeUp} className="text-center">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#6366f1]/20 bg-[#6366f1]/[0.07] text-[#818cf8] text-[11px] font-mono tracking-[.08em] uppercase mb-8">
              About Us
            </span>
            <h1 className="font-sans font-black text-5xl md:text-7xl leading-[.9] tracking-tight mb-6 uppercase">
              <span className="block text-[var(--text-primary)]">Building the</span>
              <span className="block text-gradient text-gradient-primary font-sans font-black">Future, Together.</span>
            </h1>
            <p className="text-[var(--text-secondary)] text-lg max-w-xl mx-auto leading-relaxed">
              Kestro — derived from kinetic and orchestrator. We forge digital products that are both powerful and elegant.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── STORY ── */}
      <section className="section-padding border-t border-white/[0.06]">
        <div className="container-narrow">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div {...fadeUp}>
              <span className="font-mono text-[11px] tracking-[.08em] text-[var(--text-muted)] uppercase">Our Story</span>
              <h2 className="font-sans font-semibold text-3xl md:text-4xl mt-3 mb-6 text-[var(--text-primary)]">
                Where ancient innovation meets modern technology
              </h2>
              <div className="space-y-4 text-[var(--text-secondary)] text-[15px] leading-relaxed">
                <p>
                  Kestro was born from a simple conviction: the best digital products emerge when engineering excellence meets creative ambition. Founded in Vadodara, India, we carry forward a tradition of innovation that stretches back millennia.
                </p>
                <p>
                  From immersive game worlds to intelligent AI systems and scalable fullstack platforms, we partner with ambitious teams worldwide to build technology that matters — systems that are precise, performant, and built to endure.
                </p>
                <p>
                  We&apos;re a small, focused team by design. Every project gets our full attention, our best thinking, and our relentless commitment to quality.
                </p>
              </div>
            </motion.div>

            <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.15 }}>
              <div className="glass rounded-2xl border border-white/[0.06] p-8 space-y-6">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#6366f1]/20 to-transparent" />
                {[
                  { label: 'Founded', value: '2024' },
                  { label: 'Projects Delivered', value: '40+' },
                  { label: 'Client Retention', value: '95%' },
                  { label: 'Avg. Response Time', value: '<4 hours' },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between py-3 border-b border-white/[0.06] last:border-0">
                    <span className="font-mono text-[11px] text-[var(--text-muted)] tracking-[.06em] uppercase">{label}</span>
                    <span className="font-sans font-semibold text-lg text-gradient text-gradient-primary">{value}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── VALUES ── */}
      <section className="section-padding border-t border-white/[0.06]">
        <div className="container-narrow">
          <motion.div {...fadeUp} className="text-center mb-14">
            <span className="font-mono text-[11px] tracking-[.08em] text-[var(--text-muted)] uppercase">Core Values</span>
            <h2 className="font-sans font-semibold text-3xl md:text-4xl mt-3 text-[var(--text-primary)]">
              What drives us
            </h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 gap-4">
            {values.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.7, ease: [0.23, 1, 0.32, 1] as const }}
                className="group p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-500"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-5 transition-all group-hover:scale-110"
                  style={{ background: `${v.color}15`, color: v.color }}
                >
                  <v.icon className="w-5 h-5" />
                </div>
                <h3 className="font-sans font-semibold text-base text-[var(--text-primary)] mb-2">{v.title}</h3>
                <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TEAM ── */}
      <section className="section-padding border-t border-white/[0.06]">
        <div className="container-narrow">
          <motion.div {...fadeUp} className="text-center mb-14">
            <span className="font-mono text-[11px] tracking-[.08em] text-[var(--text-muted)] uppercase">The Team</span>
            <h2 className="font-sans font-semibold text-3xl md:text-4xl mt-3 text-[var(--text-primary)]">
              Small team. Big impact.
            </h2>
            <p className="text-[var(--text-secondary)] text-base mt-4 max-w-md mx-auto">
              Every member is a specialist. No middle management — just builders shipping great products.
            </p>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {team.map((member, i) => (
              <motion.div
                key={member.role}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.7, ease: [0.23, 1, 0.32, 1] as const }}
                className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] text-center"
              >
                <div className="w-14 h-14 rounded-full bg-[var(--bg-surface)] border border-white/[0.06] flex items-center justify-center mx-auto mb-4">
                  <span className="font-mono text-sm text-[var(--text-secondary)]">{member.initials}</span>
                </div>
                <div className="font-sans font-semibold text-sm text-[var(--text-primary)]">{member.role}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LOCATION / CTA ── */}
      <section className="section-padding border-t border-white/[0.06]">
        <div className="container-narrow">
          <motion.div {...fadeUp} className="text-center">
            <div className="inline-flex items-center gap-2 text-[var(--text-secondary)] text-sm mb-8">
              <MapPin className="w-4 h-4 text-[#6366f1]" />
              Vadodara, India · Working worldwide
            </div>
            <h2 className="font-sans font-extrabold text-3xl md:text-5xl tracking-tight mb-6 text-[var(--text-primary)] uppercase">
              Ready to build <span className="font-sans font-black text-gradient text-gradient-primary">something extraordinary?</span>
            </h2>
            <p className="text-[var(--text-secondary)] text-base max-w-md mx-auto mb-10">
              Let&apos;s talk about your next project. We respond within 24 hours.
            </p>
            <Link href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-sans font-bold text-sm tracking-wider text-white bg-gradient-to-r from-[#6366f1] to-[#818cf8] hover:opacity-90 transition-opacity"
            >
              Start a Conversation <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
