'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Gamepad2, Code2, Bot, ArrowRight, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';
import ContactModal from '@/components/layout/ContactModal';

const navItems = [
  { name: 'Gaming',            href: '/gaming',     icon: Gamepad2, color: 'var(--gaming)' },
  { name: 'AI & Automation',   href: '/ai',         icon: Bot,      color: 'var(--ai)' },
  { name: 'Fullstack & Mobile', href: '/fullstack',  icon: Code2,    color: 'var(--fullstack)' },
  { name: 'Enterprise & ERP',  href: '/enterprise', icon: Layers,   color: 'var(--enterprise)' },
];

export default function Navbar() {
  const [open,      setOpen]      = useState(false);
  const [scrolled,  setScrolled]  = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      <ContactModal open={modalOpen} onClose={() => setModalOpen(false)} />

      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
        className="fixed left-0 right-0 z-50 flex justify-center px-4 top-4"
      >
        <div className="w-full max-w-5xl flex items-center justify-between px-5 py-3 rounded-2xl bg-black/45 backdrop-blur-xl border border-white/[0.05] shadow-[0_8px_32px_rgba(0,0,0,0.37)] transition-all duration-300">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-1.5 group">
            <div>
              <div className="flex items-center gap-1">
                <span className="font-sans text-sm font-bold tracking-[0.08em] text-[var(--text-primary)] group-hover:text-white transition-colors">
                  KESTRO
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] group-hover:bg-[var(--accent-light)] transition-colors" />
              </div>
              <div className="font-mono text-[9px] text-[var(--text-muted)] tracking-[0.06em]">
                STUDIOS
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1 bg-white/[0.03] rounded-xl px-1 py-1 border border-white/[0.06]">
            {navItems.map(item => {
              const active = pathname === item.href;
              return (
                <Link key={item.name} href={item.href}
                  className={cn(
                    'relative flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-sans font-semibold tracking-wide transition-all duration-300',
                    active ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {active && (
                    <motion.div layoutId="nav-bg"
                      className="absolute inset-0 rounded-lg bg-[var(--accent)] border border-[var(--accent-light)]/20"
                      transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
                    />
                  )}
                  <item.icon className="w-3.5 h-3.5 relative z-10" style={{ color: active ? '#fff' : item.color }} />
                  <span className="relative z-10">{item.name}</span>
                </Link>
              );
            })}
          </div>

          {/* CTA — triggers modal */}
          <div className="hidden md:block">
            <button
              onClick={() => setModalOpen(true)}
              className="group relative flex items-center gap-2 px-6 py-2.5 rounded-xl font-sans text-xs font-semibold tracking-wide overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#6366f1] to-[#818cf8]" />
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
              <span className="relative z-10 text-white">Get in Touch</span>
              <ArrowRight className="relative z-10 w-3.5 h-3.5 text-white group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* Mobile toggle */}
          <button onClick={() => setOpen(!open)}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <AnimatePresence mode="wait">
              {open
                ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}><X size={15} /></motion.div>
                : <motion.div key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}><Menu size={15} /></motion.div>
              }
            </AnimatePresence>
          </button>
        </div>
      </motion.nav>

      {/* Mobile slide panel */}
      <AnimatePresence>
        {open && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 md:hidden bg-black/60 backdrop-blur-sm"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 z-40 md:hidden w-[280px] bg-[var(--bg-secondary)] border-l border-white/[0.06]"
            >
              <div className="pt-24 px-6 flex flex-col gap-2">
                {navItems.map((item, i) => {
                  const active = pathname === item.href;
                  return (
                    <motion.div key={item.name}
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06, ease: [0.23, 1, 0.32, 1] }}
                    >
                      <Link href={item.href} onClick={() => setOpen(false)}
                        className={cn(
                          'flex items-center gap-3 p-4 rounded-xl border transition-all',
                          active
                            ? 'bg-[var(--accent)]/10 border-[var(--accent)]/20 text-[var(--text-primary)]'
                            : 'bg-white/[0.02] border-white/[0.06] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        )}
                      >
                        <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-white/[0.04]">
                          <item.icon className="w-4 h-4" style={{ color: item.color }} />
                        </div>
                        <span className="font-sans font-semibold text-sm">{item.name}</span>
                      </Link>
                    </motion.div>
                  );
                })}

                <motion.button
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                  onClick={() => { setOpen(false); setModalOpen(true); }}
                  className="w-full py-3.5 mt-3 rounded-xl font-sans font-semibold tracking-wide text-white text-sm bg-gradient-to-r from-[#6366f1] to-[#818cf8]"
                >
                  Get in Touch →
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}