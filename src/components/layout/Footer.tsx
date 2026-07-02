'use client';

import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Github, Twitter, Linkedin, Mail, ArrowUpRight, MapPin, Zap, Shield, Globe } from 'lucide-react';

const links = {
  Services: [
    { label: 'Gaming & Interactive', href: '/gaming', color: 'var(--gaming)' },
    { label: 'AI & Automation', href: '/ai', color: 'var(--ai)' },
    { label: 'Fullstack & Mobile', href: '/fullstack', color: 'var(--fullstack)' },
    { label: 'Enterprise & ERP', href: '/enterprise', color: 'var(--enterprise)' },
  ],
  Company: [
    { label: 'About Us', href: '/about', color: 'var(--text-primary)' },
    { label: 'Careers', href: '/careers', color: 'var(--text-primary)' },
    { label: 'Blog', href: '/blog', color: 'var(--text-primary)' },
    { label: 'Contact', href: '/contact', color: 'var(--text-primary)' },
  ],
  Legal: [
    { label: 'Privacy', href: '/privacy', color: 'var(--text-primary)' },
    { label: 'Terms', href: '/terms', color: 'var(--text-primary)' },
  ],
};

const socials = [
  { Icon: Github, href: 'https://github.com', label: 'GitHub' },
  { Icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
  { Icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
  { Icon: Mail, href: 'mailto:hello@kestro.dev', label: 'Email' },
];

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const y = useTransform(scrollYProgress, [0, 1], [50, 0]);
  const op = useTransform(scrollYProgress, [0, 0.3], [0, 1]);
  const year = new Date().getFullYear();

  return (
    <footer
      ref={ref}
      className="relative overflow-hidden border-t border-white/[0.05] bg-[var(--bg-primary)]"
    >
      {/* Subtle ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[250px] rounded-full bg-accent/[0.05] blur-[120px]" />
      </div>

      {/* CTA Banner */}
      <motion.div style={{ y, opacity: op }} className="container-narrow pt-24 pb-16">
        <div className="relative rounded-2xl border border-white/[0.05] overflow-hidden p-10 md:p-14">
          {/* Banner gradient tint */}
          <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/[0.06] via-transparent to-accent-light/[0.04]" />
          </div>
          {/* Grid pattern */}
          <div className="absolute inset-0 grid-pattern opacity-40" />

          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-10">
            <div>
              {/* Available badge */}
              <div className="flex items-center gap-2 mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-dot" />
                <span className="font-mono text-[11px] text-[var(--text-muted)] tracking-[0.08em] uppercase">
                  Available Now
                </span>
              </div>

              {/* Heading */}
              <h3 className="font-sans font-extrabold text-3xl md:text-4xl leading-[0.95] tracking-tight text-[var(--text-primary)] mb-4 uppercase">
                Ready to build<br />
                <span className="text-gradient text-gradient-fade font-sans font-black">
                  something extraordinary?
                </span>
              </h3>

              {/* Description */}
              <p className="text-[var(--text-secondary)] text-sm max-w-md leading-relaxed">
                Kestro turns complexity into competitive advantage. Let&apos;s forge your digital
                reality together.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/contact"
                className="group relative px-7 py-3.5 rounded-xl font-sans font-semibold text-sm tracking-wide overflow-hidden text-white"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-accent to-accent-light" />
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-15 transition-opacity duration-300" />
                <span className="relative z-10">Start a Project →</span>
              </Link>
              <Link
                href="/about"
                className="px-7 py-3.5 rounded-xl font-sans font-semibold text-sm tracking-wide text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Links Section */}
      <div className="container-narrow pb-14">
        <div className="flex flex-col md:flex-row justify-between gap-14 mb-14">
          {/* Brand Column */}
          <div className="max-w-xs">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-light flex items-center justify-center">
                <span className="font-sans font-bold text-xs text-white">K</span>
              </div>
              <div>
                <div className="font-sans font-bold text-sm tracking-[0.12em] text-[var(--text-primary)]">
                  KESTRO
                </div>
                <div className="font-mono text-[11px] text-[var(--text-muted)] tracking-[0.08em]">
                  STUDIOS
                </div>
              </div>
            </div>

            <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-5">
              We build digital products that define the future — immersive 3D experiences, enterprise
              AI, and systems that scale.
            </p>

            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] mb-6">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="font-mono tracking-[0.04em]">
                Vadodara, India · Remote worldwide
              </span>
            </div>

            {/* Social Icons */}
            <div className="flex gap-2.5">
              {socials.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-lg border border-white/[0.05] bg-white/[0.02] flex items-center justify-center text-[var(--text-muted)] hover:text-accent-light hover:border-white/[0.10] hover:bg-white/[0.04] transition-all duration-300"
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Links Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-10">
            {Object.entries(links).map(([cat, items]) => (
              <div key={cat}>
                <h4 className="font-mono text-[11px] text-[var(--text-muted)] tracking-[0.08em] uppercase mb-5">
                  {cat}
                </h4>
                <ul className="space-y-3.5">
                  {items.map(({ label, href, color }) => (
                    <li key={label}>
                      <Link
                        href={href}
                        className="group flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-300"
                      >
                        <span
                          className="w-1 h-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                          style={{ background: color }}
                        />
                        {label}
                        <ArrowUpRight
                          className="w-3 h-3 opacity-0 group-hover:opacity-100 group-hover:-translate-y-px group-hover:translate-x-px transition-all duration-300"
                          style={{ color }}
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/[0.05] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-mono text-[11px] text-[var(--text-muted)]">
            © {year} Kestro Studios · All rights reserved
          </p>
          <div className="flex items-center gap-5">
            {[
              { icon: Shield, t: 'NDA Protected' },
              { icon: Globe, t: 'Remote-first' },
              { icon: Zap, t: '2-week Sprints' },
            ].map(({ icon: Ic, t }) => (
              <div key={t} className="flex items-center gap-1.5">
                <Ic className="w-3 h-3 text-[var(--text-muted)]" />
                <span className="font-mono text-[11px] text-[var(--text-muted)] tracking-[0.04em]">
                  {t}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}