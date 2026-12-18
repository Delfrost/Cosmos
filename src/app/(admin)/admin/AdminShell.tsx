'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SignOutButton from '@/components/layout/SignOutButton';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, BookOpen, Mic, Shield, Menu, X, UserPlus, Briefcase } from 'lucide-react';

export default function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createAdminOpen, setCreateAdminOpen] = useState(false);

  // New Admin Modal state
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [createMsg, setCreateMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [creating, setCreating] = useState(false);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateMsg(null);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newAdminName,
          email: newAdminEmail,
          password: newAdminPassword,
          role: 'admin',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create admin user');
      }
      setCreateMsg({ type: 'success', text: `Admin user ${newAdminName} created successfully!` });
      setNewAdminEmail('');
      setNewAdminName('');
      setNewAdminPassword('');
      setTimeout(() => setCreateAdminOpen(false), 1500);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setCreateMsg({ type: 'error', text: err.message });
      } else {
        setCreateMsg({ type: 'error', text: 'Failed to create user' });
      }
    } finally {
      setCreating(false);
    }
  };

  const navItems = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Lead logbook', href: '/admin/logbook', icon: BookOpen },
    { name: 'Voice entry', href: '/admin/voice', icon: Mic },
    { name: 'Projects', href: '/admin/projects', icon: Briefcase },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col md:flex-row relative">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-[var(--bg-secondary)]/80 border-r border-white/[0.05] p-5 shrink-0 justify-between min-h-screen">
        <div>
          {/* Brand */}
          <div className="flex items-center justify-between pb-6 mb-6 border-b border-white/[0.05]">
            <Link href="/admin/dashboard" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[var(--accent-subtle)] border border-[var(--border)] flex items-center justify-center text-[var(--accent-light)]">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <div className="font-sans font-bold text-sm text-[var(--text-primary)] tracking-tight">
                  Kestro Admin
                </div>
                <div className="font-mono text-[9px] text-[var(--text-muted)] tracking-wider">
                  Workspace
                </div>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-sans font-semibold tracking-wide transition-colors ${
                    active
                      ? 'bg-[var(--accent-subtle)] text-[var(--accent-light)] border border-[var(--border)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.03]'
                  }`}
                >
                  <item.icon className={`w-4 h-4 ${active ? 'text-[var(--accent-light)]' : 'text-[var(--text-muted)]'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info & Logout */}
        <div className="pt-4 border-t border-white/[0.05] space-y-3">
          <div className="px-2">
            <div className="font-mono text-[10px] text-[var(--text-muted)]">Active Admin</div>
            <div className="font-sans text-xs font-semibold text-[var(--text-primary)] truncate">{email}</div>
          </div>

          <button
            onClick={() => setCreateAdminOpen(true)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-sans font-semibold text-[var(--accent-light)] bg-[var(--accent-subtle)] hover:bg-[var(--accent-subtle)] transition-colors border border-[var(--border)]"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create Admin Account</span>
          </button>

          <SignOutButton destination="/admin/login" />
        </div>
      </aside>

      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[var(--bg-secondary)] border-b border-white/[0.05] sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-[var(--accent-light)]" />
          <span className="font-sans font-bold text-sm">Kestro Admin</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-[var(--text-secondary)]">
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-14 z-30 bg-[var(--bg-primary)]/95 p-6 flex flex-col justify-between">
          <nav className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-[var(--text-primary)] bg-white/[0.02] border border-white/[0.05]"
              >
                <item.icon className="w-5 h-5 text-[var(--accent-light)]" />
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="space-y-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setCreateAdminOpen(true);
              }}
              className="w-full py-3 rounded-xl bg-[var(--accent-subtle)] text-[var(--accent-light)] font-semibold text-xs border border-[var(--border)] flex justify-center items-center gap-2"
            >
              <UserPlus className="w-4 h-4" /> Create Admin Account
            </button>
            <SignOutButton destination="/admin/login" />
          </div>
        </div>
      )}

      {/* Main Content View */}
      <main className="flex-1 min-w-0 p-6 md:p-10">{children}</main>

      {/* Modal: Create New Admin User */}
      <AnimatePresence>
        {createAdminOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[var(--bg-secondary)] border border-white/[0.08] rounded-2xl p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setCreateAdminOpen(false)}
                className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 mb-4">
                <UserPlus className="w-5 h-5 text-[var(--accent-light)]" />
                <h3 className="font-sans font-bold text-base text-[var(--text-primary)]">Create New Admin Account</h3>
              </div>

              {createMsg && (
                <div
                  className={`p-3 rounded-xl mb-4 text-xs font-sans ${
                    createMsg.type === 'success'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}
                >
                  {createMsg.text}
                </div>
              )}

              <form onSubmit={handleCreateAdmin} className="space-y-3">
                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Name</label>
                  <input
                    type="text"
                    required
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="Jane Smith"
                    className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Admin Email</label>
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="jane@kestro.studio"
                    className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Initial Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCreateAdminOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:bg-white/[0.04]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white font-semibold text-xs disabled:opacity-50"
                  >
                    {creating ? 'Creating...' : 'Create Admin'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
