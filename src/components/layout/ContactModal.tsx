'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, Check, Loader2 } from 'lucide-react';
import Link from 'next/link';

const SERVICES = ['Gaming & Interactive', 'AI & Automation', 'Fullstack & Mobile', 'Enterprise & ERP', 'Other'];
const BUDGETS  = ['< ₹5L', '₹5L–₹15L', '₹15L–₹50L', '₹50L+', 'Not sure'];

interface Props {
  open: boolean;
  onClose: () => void;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function ContactModal({ open, onClose }: Props) {
  const [step,    setStep]    = useState(1);
  const [status,  setStatus]  = useState<Status>('idle');
  const [form,    setForm]    = useState({
    name: '', email: '', company: '',
    service: '', budget: '', message: '',
  });

  /* Lock body scroll */
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else      document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  /* Reset on open */
  useEffect(() => {
    if (open) {
      setStep(1);
      setStatus('idle');
      setForm({ name: '', email: '', company: '', service: '', budget: '', message: '' });
    }
  }, [open]);

  /* Close on Escape */
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [onClose]);

  const set = (k: keyof typeof form) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  const next = () => setStep(s => Math.min(s + 1, 3));
  const back = () => setStep(s => Math.max(s - 1, 1));

  const canNext = () => {
    if (step === 1) return form.name.length >= 2 && /\S+@\S+\.\S+/.test(form.email);
    if (step === 2) return !!form.service && !!form.budget;
    return form.message.length >= 10;
  };

  const submit = async () => {
    setStatus('loading');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  const inputCls = `w-full bg-white/[0.04] border border-white/[0.06] rounded-xl px-4 py-3
    text-[var(--text-primary)] text-sm placeholder:text-[var(--text-muted)]
    focus:outline-none focus:border-[#6366f1]/50 focus:bg-white/[0.06]
    transition-all duration-300`;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[9990] bg-black/70 backdrop-blur-md"
          />

          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className="fixed inset-0 z-[9991] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="relative w-full max-w-lg pointer-events-auto rounded-2xl overflow-hidden border border-white/[0.06]"
              style={{
                background: 'linear-gradient(135deg, var(--bg-elevated) 0%, var(--bg-primary) 100%)',
                boxShadow: '0 40px 120px rgba(0,0,0,0.8), 0 0 0 1px rgba(99,102,241,0.08)',
              }}
            >
              {/* Top glow */}
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#6366f1]/50 to-transparent" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-32 bg-[#6366f1]/[0.06] blur-[60px] pointer-events-none" />

              {/* Header */}
              <div className="relative flex items-center justify-between px-7 pt-7 pb-5 border-b border-white/[0.06]">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                    <span className="font-mono text-[11px] text-[var(--accent-light)] tracking-[0.08em] uppercase">Start a Project</span>
                  </div>
                  <h2 className="font-sans font-bold text-xl text-[var(--text-primary)] tracking-tight">
                    {status === 'success' ? "We'll be in touch." : "Let's build something."}
                  </h2>
                </div>
                <button onClick={onClose}
                  className="w-8 h-8 rounded-lg border border-white/[0.06] bg-white/[0.03] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-white/[0.12] transition-all"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Step indicator */}
              {status !== 'success' && (
                <div className="flex gap-1.5 px-7 pt-5">
                  {[1, 2, 3].map(s => (
                    <div key={s} className="flex-1 h-0.5 rounded-full overflow-hidden bg-white/[0.06]">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: 'linear-gradient(90deg, #6366f1, #818cf8)' }}
                        initial={{ width: 0 }}
                        animate={{ width: step >= s ? '100%' : '0%' }}
                        transition={{ duration: 0.4 }}
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="px-7 pt-6 pb-7">
                <AnimatePresence mode="wait">

                  {/* ── Step 1: Contact info ── */}
                  {status !== 'success' && step === 1 && (
                    <motion.div key="s1"
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.25 }} className="space-y-3"
                    >
                      <p className="text-[var(--text-secondary)] text-sm mb-5">Who are we building for?</p>
                      <input className={inputCls} placeholder="Full name *" value={form.name}
                        onChange={e => set('name')(e.target.value)} />
                      <input className={inputCls} placeholder="Work email *" type="email" value={form.email}
                        onChange={e => set('email')(e.target.value)} />
                      <input className={inputCls} placeholder="Company (optional)" value={form.company}
                        onChange={e => set('company')(e.target.value)} />
                    </motion.div>
                  )}

                  {/* ── Step 2: Service & budget ── */}
                  {status !== 'success' && step === 2 && (
                    <motion.div key="s2"
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.25 }}
                    >
                      <p className="text-[var(--text-secondary)] text-sm mb-5">What are you looking to build?</p>
                      <div className="grid grid-cols-2 gap-2 mb-5">
                        {SERVICES.map(s => (
                          <button key={s} onClick={() => set('service')(s)}
                            className="px-3 py-2.5 rounded-xl text-xs font-sans font-semibold tracking-wide text-left transition-all duration-300"
                            style={{
                              background: form.service === s ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)',
                              border: `1px solid ${form.service === s ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.06)'}`,
                              color: form.service === s ? '#818cf8' : 'var(--text-secondary)',
                            }}
                          >{s}</button>
                        ))}
                      </div>
                      <p className="text-[var(--text-secondary)] text-sm mb-3">Project budget</p>
                      <div className="flex flex-wrap gap-2">
                        {BUDGETS.map(b => (
                          <button key={b} onClick={() => set('budget')(b)}
                            className="px-3 py-2 rounded-lg text-xs font-mono tracking-wide transition-all duration-300"
                            style={{
                              background: form.budget === b ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)',
                              border: `1px solid ${form.budget === b ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.06)'}`,
                              color: form.budget === b ? '#818cf8' : 'var(--text-secondary)',
                            }}
                          >{b}</button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* ── Step 3: Message ── */}
                  {status !== 'success' && step === 3 && (
                    <motion.div key="s3"
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.25 }}
                    >
                      <p className="text-[var(--text-secondary)] text-sm mb-5">Tell us about the project</p>
                      <textarea className={`${inputCls} resize-none`} rows={5}
                        placeholder="Describe your vision, goals, timeline... *"
                        value={form.message} onChange={e => set('message')(e.target.value)}
                      />
                      {status === 'error' && (
                        <p className="mt-3 text-red-400/80 text-xs font-mono">Something went wrong. Please try again or email us directly.</p>
                      )}
                    </motion.div>
                  )}

                  {/* ── Success ── */}
                  {status === 'success' && (
                    <motion.div key="success"
                      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-6"
                    >
                      <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-5">
                        <Check className="w-6 h-6 text-emerald-400" />
                      </div>
                      <p className="text-[var(--text-secondary)] text-sm leading-relaxed max-w-xs mx-auto mb-6">
                        Confirmed! We&apos;ll review your project and reach out within <span className="text-[var(--text-primary)]">24 hours</span>.
                      </p>
                      <div className="flex gap-3 justify-center">
                        <button onClick={onClose}
                          className="px-5 py-2.5 rounded-xl text-sm font-sans font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-white/[0.06] hover:border-white/[0.12] transition-all"
                        >Close</button>
                        <Link href="/contact" onClick={onClose}
                          className="px-5 py-2.5 rounded-xl text-sm font-sans font-semibold text-[var(--accent-light)] border border-[#6366f1]/30 hover:border-[#6366f1]/60 hover:bg-[#6366f1]/[0.08] transition-all"
                        >Full contact page →</Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Nav buttons */}
                {status !== 'success' && (
                  <div className="flex items-center justify-between mt-6 pt-5 border-t border-white/[0.06]">
                    <button onClick={back}
                      className={`text-sm font-sans text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors ${step === 1 ? 'invisible' : ''}`}
                    >← Back</button>

                    {step < 3 ? (
                      <button onClick={next} disabled={!canNext()}
                        className="group relative px-6 py-2.5 rounded-xl font-sans font-semibold text-sm tracking-wide overflow-hidden disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-[#6366f1] to-[#818cf8]" />
                        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
                        <span className="relative z-10 flex items-center gap-2 text-white">
                          Continue <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </button>
                    ) : (
                      <button onClick={submit} disabled={!canNext() || status === 'loading'}
                        className="group relative px-6 py-2.5 rounded-xl font-sans font-semibold text-sm tracking-wide overflow-hidden disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-[#6366f1] to-[#818cf8]" />
                        <span className="relative z-10 flex items-center gap-2 text-white">
                          {status === 'loading'
                            ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Sending...</>
                            : <>Submit <ArrowRight className="w-3.5 h-3.5" /></>
                          }
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}