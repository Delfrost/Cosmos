'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, Mic, ArrowUpRight, Users, Clock, CheckCircle2, Globe, TrendingUp } from 'lucide-react';

interface Stats {
  total: number;
  newThisWeek: number;
  followUpsPending: number;
  closedDeals: number;
  statusBreakdown: Record<string, number>;
  sourceBreakdown: Record<string, number>;
}

interface LogbookItem {
  id: string;
  companyName: string;
  contactName: string;
  phone?: string;
  email?: string;
  businessType: string;
  projectInterest: string;
  status: string;
  source: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentEntries, setRecentEntries] = useState<LogbookItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [statsRes, entriesRes] = await Promise.all([
          fetch('/api/admin/logbook/stats'),
          fetch('/api/admin/logbook?limit=5&sort=desc'),
        ]);

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        if (entriesRes.ok) {
          const entriesData = await entriesRes.json();
          setRecentEntries(entriesData.entries || []);
        }
      } catch (err) {
        console.error('Failed to load dashboard', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  const statusBadgeColor = (status: string) => {
    switch (status) {
      case 'Interested':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Follow-up':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Closed':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'Not Interested':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Web Inquiry':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.05] pb-6">
        <div>
          <h1 className="font-sans font-semibold text-2xl md:text-3xl text-[var(--text-primary)] tracking-tight">
            Executive Control Terminal
          </h1>
          <p className="font-sans text-xs text-[var(--text-secondary)] mt-1">
            Real-time sales logbook metrics, voice transcription feed, and inquiry pipeline.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/voice"
            className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white font-semibold text-xs flex items-center gap-2 transition-colors"
          >
            <Mic className="w-4 h-4" /> Voice Entry
          </Link>
          <Link
            href="/admin/logbook"
            className="px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] text-[var(--text-primary)] font-semibold text-xs flex items-center gap-2 transition-colors"
          >
            <BookOpen className="w-4 h-4 text-[var(--accent-light)]" /> Open Logbook
          </Link>
        </div>
      </div>

      {/* Metric Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'Total Logbook Leads',
            value: loading ? '...' : stats?.total ?? 0,
            sub: 'All registered client leads',
            icon: Users,
            color: 'text-[var(--accent-light)]',
          },
          {
            title: 'New This Week',
            value: loading ? '...' : stats?.newThisWeek ?? 0,
            sub: 'Recent visits & inquiries',
            icon: TrendingUp,
            color: 'text-emerald-400',
          },
          {
            title: 'Follow-ups Pending',
            value: loading ? '...' : stats?.followUpsPending ?? 0,
            sub: 'Requires sales action',
            icon: Clock,
            color: 'text-amber-400',
          },
          {
            title: 'Closed Contracts',
            value: loading ? '...' : stats?.closedDeals ?? 0,
            sub: 'Successful conversions',
            icon: CheckCircle2,
            color: 'text-indigo-400',
          },
        ].map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.4 }}
            className="p-5 rounded-2xl bg-black/40 border border-white/[0.05] relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[10px] text-[var(--text-muted)] tracking-wider">
                {card.title}
              </span>
              <card.icon className={`w-4 h-4 ${card.color}`} />
            </div>
            <div className="font-sans font-bold text-3xl text-[var(--text-primary)] mb-1">{card.value}</div>
            <div className="font-sans text-[11px] text-[var(--text-secondary)]">{card.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Recent Entries & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
        {/* Recent Entries Table */}
        <div className="bg-black/40 border border-white/[0.05] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.05] pb-4">
            <h2 className="font-sans font-bold text-base text-[var(--text-primary)] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--accent-light)]" /> Recent Logbook Entries
            </h2>
            <Link
              href="/admin/logbook"
              className="text-xs font-semibold text-[var(--accent-light)] hover:underline flex items-center gap-1"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs font-mono text-[var(--text-muted)]">
              Loading entries...
            </div>
          ) : recentEntries.length === 0 ? (
            <div className="py-12 text-center text-xs font-mono text-[var(--text-muted)]">
              No logbook entries found. Create your first visit log or voice entry!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.05] text-[var(--text-muted)] font-mono text-[10px]">
                    <th className="py-3 px-2">Company / Place</th>
                    <th className="py-3 px-2">Contact Name</th>
                    <th className="py-3 px-2">Industry</th>
                    <th className="py-3 px-2">Interest</th>
                    <th className="py-3 px-2">Status</th>
                    <th className="py-3 px-2">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.03]">
                  {recentEntries.map((item) => (
                    <tr key={item.id} className="hover:bg-white/[0.01] transition-colors">
                      <td className="py-3 px-2 font-sans font-semibold text-[var(--text-primary)]">
                        {item.companyName}
                      </td>
                      <td className="py-3 px-2 text-[var(--text-secondary)]">{item.contactName}</td>
                      <td className="py-3 px-2 text-[var(--text-muted)] font-mono text-[11px]">{item.businessType}</td>
                      <td className="py-3 px-2 text-[var(--text-secondary)]">{item.projectInterest}</td>
                      <td className="py-3 px-2">
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[10px] font-mono ${statusBadgeColor(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-mono text-[10px] text-[var(--text-muted)]">{item.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Lead Source Breakdown Panel */}
        <div className="bg-black/40 border border-white/[0.05] rounded-2xl p-6 space-y-6 flex flex-col justify-between">
          <div>
            <h2 className="font-sans font-bold text-base text-[var(--text-primary)] mb-1 flex items-center gap-2">
              <Globe className="w-4 h-4 text-[var(--accent-light)]" /> Lead Sources
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mb-6">Categorized logbook intake channels</p>

            <div className="space-y-4 font-mono text-xs">
              {[
                { label: 'Voice Automated Entry', key: 'Voice', color: 'bg-[var(--accent)]' },
                { label: 'Manual Sales Visit', key: 'Manual', color: 'bg-emerald-500' },
                { label: 'Web Form Inquiry', key: 'Web Inquiry', color: 'bg-purple-500' },
              ].map((item) => {
                const count = stats?.sourceBreakdown?.[item.key] ?? 0;
                const pct = stats?.total ? Math.round((count / stats.total) * 100) : 0;
                return (
                  <div key={item.key} className="space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[var(--text-secondary)]">{item.label}</span>
                      <span className="text-[var(--text-primary)] font-bold">{count} ({pct}%)</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.05] overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full transition-colors duration-500`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--accent)]/[0.05] border border-[var(--border)]">
            <h4 className="font-sans font-bold text-xs text-[var(--accent-light)] mb-1">Intelligent Voice Assistant Ready</h4>
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
              Record spoken visit summaries anywhere from your mobile device. Gemini 2.0 Flash automatically extracts lead details.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
