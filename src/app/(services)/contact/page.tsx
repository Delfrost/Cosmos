'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, Check, Loader2, Sparkles, Mail, MapPin,
  Github, Twitter, Linkedin, MessageSquare, Shield, Zap, Globe
} from 'lucide-react';
import Link from 'next/link';

const SERVICES = ['Gaming & Interactive', 'AI & Automation', 'Fullstack & Mobile', 'Enterprise & ERP', 'Other'];
const BUDGETS  = ['< ₹5L', '₹5L–₹15L', '₹15L–₹50L', '₹50L+', 'Not sure'];

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '', email: '', company: '',
    service: '', budget: '', message: '',
  });
  const [status, setStatus] = useState<Status>('idle');
  const [activeSection, setActiveSection] = useState<'contact' | 'auth'>('contact');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });
  const [authStatus, setAuthStatus] = useState<Status>('idle');
  const [authError, setAuthError] = useState('');

  const set = (k: keyof typeof form) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  const canSubmit = form.name.length >= 2 &&
    /\S+@\S+\.\S+/.test(form.email) &&
    !!form.service && !!form.budget &&
    form.message.length >= 10;

  const submitContact = async () => {
    setStatus('loading');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setStatus('success');
    } catch { setStatus('error'); }
  };

  const submitAuth = async () => {
    setAuthStatus('loading'); setAuthError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: authMode, ...authForm }),
      });
      const data = await res.json();
      if (!res.ok) { setAuthError(data.error ?? 'Something went wrong'); setAuthStatus('error'); return; }
      setAuthStatus('success');
    } catch { setAuthError('Network error'); setAuthStatus('error'); }
  };

  const inputCls = `w-full bg-white/[0.04] border border-white/[0.06] rounded-xl px-4 py-3.5
    text-[var(--text-primary)] text-sm placeholder:text-[var(--text-muted)]
    focus:outline-none focus:border-[#6366f1]/40 focus:bg-white/[0.06]
    transition-all duration-300`;

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] relative overflow-hidden">

      {/* Grid bg */}
      <div className="absolute inset-0 grid-pattern opacity-25 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_30%,black,transparent)]" />

      <div className="relative z-10 container mx-auto px-6 pt-32 pb-24 max-w-6xl">

        {/* ── Header ── */}
        <motion.div initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ duration:.8, ease:[0.23,1,0.32,1] }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#6366f1]/20 bg-[#6366f1]/[0.07] text-[#818cf8] text-[11px] font-mono tracking-[.08em] uppercase mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6366f1] animate-pulse" />
            Open for Projects · 2026
          </div>
          <h1 className="font-sans font-black text-5xl md:text-7xl lg:text-8xl leading-[.88] tracking-tight mb-6 uppercase">
            <span className="block text-[var(--text-primary)]">Let&apos;s Build</span>
            <span className="block text-gradient text-gradient-primary font-sans font-black">Something</span>
            <span className="block text-[var(--text-muted)]">Extraordinary.</span>
          </h1>
          <p className="text-[var(--text-secondary)] text-lg max-w-lg mx-auto leading-relaxed">
            Tell us about your vision. We&apos;ll forge it into reality.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-[1fr_380px] gap-8 items-start">

          {/* ── Left: Main form / Auth ── */}
          <motion.div initial={{ opacity:0, x:-30 }} animate={{ opacity:1, x:0 }} transition={{ duration:.9, delay:.2, ease:[0.23,1,0.32,1] }}>

            {/* Tab switcher */}
            <div className="flex gap-2 mb-8 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06] w-fit">
              {(['contact','auth'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveSection(tab)}
                  className="relative px-5 py-2 rounded-lg font-sans text-xs font-semibold tracking-wider transition-all duration-300"
                  style={{ color: activeSection === tab ? '#fff' : 'var(--text-muted)' }}
                >
                  {activeSection === tab && (
                    <motion.div layoutId="tab-bg" className="absolute inset-0 rounded-lg"
                      style={{ background:'rgba(99,102,241,0.15)', border:'1px solid rgba(99,102,241,0.3)' }}
                      transition={{ type:'spring', bounce:.15, duration:.4 }}
                    />
                  )}
                  <span className="relative z-10">{tab === 'contact' ? 'Start a Project' : 'Sign In / Register'}</span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">

              {/* ── Contact form ── */}
              {activeSection === 'contact' && status !== 'success' && (
                <motion.div key="contact-form"
                  initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-16 }}
                  transition={{ duration:.3 }}
                >
                  <div className="glass relative rounded-2xl overflow-hidden border border-white/[0.06] p-8">
                    <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#6366f1]/40 to-transparent" />

                    {/* Row 1 */}
                    <div className="grid sm:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="font-mono text-[11px] text-[var(--text-muted)] tracking-[.08em] uppercase mb-2 block">Name *</label>
                        <input className={inputCls} placeholder="Alex Johnson"
                          value={form.name} onChange={e => set('name')(e.target.value)} />
                      </div>
                      <div>
                        <label className="font-mono text-[11px] text-[var(--text-muted)] tracking-[.08em] uppercase mb-2 block">Email *</label>
                        <input className={inputCls} type="email" placeholder="alex@company.com"
                          value={form.email} onChange={e => set('email')(e.target.value)} />
                      </div>
                    </div>

                    {/* Company */}
                    <div className="mb-6">
                      <label className="font-mono text-[11px] text-[var(--text-muted)] tracking-[.08em] uppercase mb-2 block">Company</label>
                      <input className={inputCls} placeholder="Acme Inc. (optional)"
                        value={form.company} onChange={e => set('company')(e.target.value)} />
                    </div>

                    {/* Service */}
                    <div className="mb-6">
                      <label className="font-mono text-[11px] text-[var(--text-muted)] tracking-[.08em] uppercase mb-3 block">Service *</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {SERVICES.map(s => (
                          <button key={s} onClick={() => set('service')(s)}
                            className="px-3 py-2.5 rounded-xl text-xs font-sans font-semibold text-left transition-all duration-300"
                            style={{
                              background: form.service === s ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)',
                              border: `1px solid ${form.service === s ? 'rgba(99,102,241,0.45)' : 'rgba(255,255,255,0.06)'}`,
                              color: form.service === s ? '#818cf8' : 'var(--text-muted)',
                            }}
                          >{s}</button>
                        ))}
                      </div>
                    </div>

                    {/* Budget */}
                    <div className="mb-6">
                      <label className="font-mono text-[11px] text-[var(--text-muted)] tracking-[.08em] uppercase mb-3 block">Budget *</label>
                      <div className="flex flex-wrap gap-2">
                        {BUDGETS.map(b => (
                          <button key={b} onClick={() => set('budget')(b)}
                            className="px-4 py-2 rounded-lg text-xs font-mono transition-all duration-300"
                            style={{
                              background: form.budget === b ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)',
                              border: `1px solid ${form.budget === b ? 'rgba(99,102,241,0.45)' : 'rgba(255,255,255,0.06)'}`,
                              color: form.budget === b ? '#818cf8' : 'var(--text-muted)',
                            }}
                          >{b}</button>
                        ))}
                      </div>
                    </div>

                    {/* Message */}
                    <div className="mb-7">
                      <label className="font-mono text-[11px] text-[var(--text-muted)] tracking-[.08em] uppercase mb-2 block">Project Details *</label>
                      <textarea className={`${inputCls} resize-none`} rows={5}
                        placeholder="Tell us about your vision, goals, timeline, and any technical requirements..."
                        value={form.message} onChange={e => set('message')(e.target.value)}
                      />
                      <div className="flex justify-end mt-1">
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">{form.message.length} / 2000</span>
                      </div>
                    </div>

                    {status === 'error' && (
                      <p className="mb-4 text-red-400/80 text-xs font-mono">Something went wrong. Please try again.</p>
                    )}

                    <button onClick={submitContact} disabled={!canSubmit || status === 'loading'}
                      className="group relative w-full py-4 rounded-xl font-sans font-bold text-sm tracking-wider overflow-hidden disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-[#6366f1] via-[#818cf8] to-[#a78bfa]" />
                      <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
                      <span className="relative z-10 flex items-center justify-center gap-2 text-white">
                        {status === 'loading'
                          ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>
                          : <>Launch the Project <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                        }
                      </span>
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── Success state ── */}
              {activeSection === 'contact' && status === 'success' && (
                <motion.div key="success"
                  initial={{ opacity:0, scale:.95 }} animate={{ opacity:1, scale:1 }}
                  className="glass relative rounded-2xl border border-[#34d399]/20 p-12 text-center"
                >
                  <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#34d399]/50 to-transparent" />
                  <div className="w-16 h-16 rounded-full bg-[#34d399]/10 border border-[#34d399]/30 flex items-center justify-center mx-auto mb-6">
                    <Check className="w-7 h-7 text-[#34d399]" />
                  </div>
                  <h3 className="font-sans font-bold text-2xl text-[var(--text-primary)] mb-3">Message Received</h3>
                  <p className="text-[var(--text-secondary)] text-sm leading-relaxed max-w-sm mx-auto mb-8">
                    We&apos;ll review your project and reach out within <span className="text-[var(--text-primary)]">24 hours</span>. Check your inbox for a confirmation.
                  </p>
                  <button onClick={() => { setStatus('idle'); setForm({ name:'',email:'',company:'',service:'',budget:'',message:'' }); }}
                    className="px-6 py-2.5 rounded-xl text-sm font-sans font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-white/[0.06] hover:border-white/[0.12] transition-all"
                  >Submit another</button>
                </motion.div>
              )}

              {/* ── Auth form ── */}
              {activeSection === 'auth' && authStatus !== 'success' && (
                <motion.div key="auth-form"
                  initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-16 }}
                  transition={{ duration:.3 }}
                >
                  <div className="glass relative rounded-2xl overflow-hidden border border-white/[0.06] p-8 max-w-md">
                    <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#6366f1]/40 to-transparent" />

                    {/* Auth mode toggle */}
                    <div className="flex gap-1 mb-7 p-1 rounded-lg bg-white/[0.03] border border-white/[0.05] w-fit">
                      {(['login','register'] as const).map(m => (
                        <button key={m} onClick={() => { setAuthMode(m); setAuthError(''); }}
                          className="px-4 py-1.5 rounded-md font-sans text-xs font-semibold tracking-wider transition-all"
                          style={{
                            background: authMode === m ? 'rgba(99,102,241,0.2)' : 'transparent',
                            color: authMode === m ? '#818cf8' : 'var(--text-muted)',
                          }}
                        >{m === 'login' ? 'Sign In' : 'Register'}</button>
                      ))}
                    </div>

                    <div className="space-y-3">
                      {authMode === 'register' && (
                        <div>
                          <label className="font-mono text-[11px] text-[var(--text-muted)] tracking-[.08em] uppercase mb-2 block">Full Name</label>
                          <input className={inputCls} placeholder="Alex Johnson"
                            value={authForm.name} onChange={e => setAuthForm(p => ({ ...p, name: e.target.value }))} />
                        </div>
                      )}
                      <div>
                        <label className="font-mono text-[11px] text-[var(--text-muted)] tracking-[.08em] uppercase mb-2 block">Email</label>
                        <input className={inputCls} type="email" placeholder="alex@company.com"
                          value={authForm.email} onChange={e => setAuthForm(p => ({ ...p, email: e.target.value }))} />
                      </div>
                      <div>
                        <label className="font-mono text-[11px] text-[var(--text-muted)] tracking-[.08em] uppercase mb-2 block">Password</label>
                        <input className={inputCls} type="password" placeholder="Min 8 characters"
                          value={authForm.password} onChange={e => setAuthForm(p => ({ ...p, password: e.target.value }))} />
                      </div>
                    </div>

                    {authError && (
                      <p className="mt-4 text-red-400/80 text-xs font-mono">{authError}</p>
                    )}

                    <button onClick={submitAuth}
                      disabled={!authForm.email || !authForm.password || authStatus === 'loading'}
                      className="group relative w-full mt-6 py-3.5 rounded-xl font-sans font-bold text-sm tracking-wider overflow-hidden disabled:opacity-30"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-[#6366f1] to-[#818cf8]" />
                      <span className="relative z-10 flex items-center justify-center gap-2 text-white">
                        {authStatus === 'loading'
                          ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>
                          : authMode === 'login' ? 'Sign In →' : 'Create Account →'
                        }
                      </span>
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── Auth success ── */}
              {activeSection === 'auth' && authStatus === 'success' && (
                <motion.div key="auth-success"
                  initial={{ opacity:0, scale:.95 }} animate={{ opacity:1, scale:1 }}
                  className="glass relative rounded-2xl border border-[#6366f1]/25 p-10 text-center max-w-md"
                >
                  <div className="w-14 h-14 rounded-full bg-[#6366f1]/15 border border-[#6366f1]/30 flex items-center justify-center mx-auto mb-5">
                    <Check className="w-6 h-6 text-[#818cf8]" />
                  </div>
                  <h3 className="font-sans font-bold text-xl text-[var(--text-primary)] mb-2">
                    {authMode === 'login' ? 'Welcome back.' : 'Account created.'}
                  </h3>
                  <p className="text-[var(--text-secondary)] text-sm">You&apos;re now signed in.</p>
                </motion.div>
              )}

            </AnimatePresence>
          </motion.div>

          {/* ── Right: Info sidebar ── */}
          <motion.div initial={{ opacity:0, x:30 }} animate={{ opacity:1, x:0 }} transition={{ duration:.9, delay:.35, ease:[0.23,1,0.32,1] }}
            className="space-y-4"
          >

            {/* Contact info */}
            <div className="glass relative rounded-2xl border border-white/[0.06] p-6 overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#6366f1]/30 to-transparent" />
              <h3 className="font-sans font-semibold text-sm text-[var(--text-primary)] mb-5 tracking-wider">Direct Contact</h3>
              <div className="space-y-4">
                {[
                  { icon: Mail,    label:'Email',    val:'hello@kestro.dev' },
                  { icon: MessageSquare, label:'Response',val:'Within 24 hours' },
                  { icon: MapPin,  label:'Location', val:'Vadodara, India · Remote' },
                ].map(({ icon: Icon, label, val }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5 text-[#818cf8]" />
                    </div>
                    <div>
                      <div className="font-mono text-[11px] text-[var(--text-muted)] tracking-[.06em] uppercase">{label}</div>
                      <div className="text-[var(--text-secondary)] text-xs mt-0.5">{val}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Social links */}
              <div className="flex gap-2 mt-6 pt-5 border-t border-white/[0.06]">
                {[
                  { Icon: Github,   href:'https://github.com' },
                  { Icon: Twitter,  href:'https://twitter.com' },
                  { Icon: Linkedin, href:'https://linkedin.com' },
                ].map(({ Icon, href }) => (
                  <a key={href} href={href} target="_blank" rel="noopener noreferrer"
                    className="w-9 h-9 rounded-lg border border-white/[0.06] bg-white/[0.02] flex items-center justify-center text-[var(--text-muted)] hover:text-[#818cf8] hover:border-[#6366f1]/30 transition-all"
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Trust badges */}
            <div className="glass relative rounded-2xl border border-white/[0.06] p-6 overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#6366f1]/20 to-transparent" />
              <h3 className="font-sans font-semibold text-sm text-[var(--text-primary)] mb-4 tracking-wider">Why Kestro</h3>
              <div className="space-y-3">
                {[
                  { icon: Shield, label:'NDA Protected',   desc:'All projects under strict NDA' },
                  { icon: Zap,    label:'2-week Sprints',   desc:'Fast iterations, clear progress' },
                  { icon: Globe,  label:'Remote-first',    desc:'Global team, local dedication' },
                ].map(({ icon: Icon, label, desc }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-[#6366f1]/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-3 h-3 text-[#6366f1]/70" />
                    </div>
                    <div>
                      <div className="font-sans font-semibold text-xs text-[var(--text-secondary)]">{label}</div>
                      <div className="font-mono text-[11px] text-[var(--text-muted)] mt-0.5">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Services quick-links */}
            <div className="glass relative rounded-2xl border border-white/[0.06] p-6 overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#6366f1]/20 to-transparent" />
              <h3 className="font-sans font-semibold text-sm text-[var(--text-primary)] mb-4 tracking-wider">Our Services</h3>
              <div className="space-y-2">
                {[
                  { label:'Gaming & Interactive', href:'/gaming',    color:'#34d399' },
                  { label:'AI & Automation',      href:'/ai',        color:'#a78bfa' },
                  { label:'Fullstack & Mobile',   href:'/fullstack', color:'#38bdf8' },
                  { label:'Enterprise & ERP',     href:'/enterprise', color:'#f59e0b' },
                ].map(({ label, href, color }) => (
                  <Link key={href} href={href}
                    className="group flex items-center justify-between px-3 py-2.5 rounded-lg border border-white/[0.04] hover:border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.04] transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                      <span className="font-sans text-xs font-semibold text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">{label}</span>
                    </div>
                    <ArrowRight className="w-3 h-3 text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] group-hover:translate-x-0.5 transition-all" />
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}