'use client';

import { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, CreditCard, ExternalLink, ArrowRight } from 'lucide-react';
import { CardSkeleton, TableSkeleton } from '@/components/ui/Skeleton';

interface Invoice {
  id: string;
  invoiceNo: string;
  amount: number;
  currency: string;
  status: 'Pending' | 'Paid' | 'Overdue';
  dueDate: string;
  paidAt?: string | null;
  paymentRef?: string | null;
  description: string;
}

interface Project {
  id: string;
  title: string;
  serviceType: string;
  description?: string;
  stage: 'Discovery' | 'Architecture & Design' | 'Development' | 'Testing & QA' | 'Live Deployment';
  progress: number;
  startDate: string;
  targetDate?: string;
  liveUrl?: string;
  invoices: Invoice[];
}

export default function ClientPortalPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/portal/projects', { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Unable to load projects. Please try again.');
        const { projects }: { projects: Project[] } = await response.json();
        if (controller.signal.aborted) return;
        setProjects(projects);
        setSelectedProject(current => projects.find(project => project.id === current?.id) ?? projects[0] ?? null);
      })
      .catch(error => {
        if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : 'Unable to load projects');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  const STAGES = [
  'Discovery',
  'Architecture & Design',
  'Development',
  'Testing & QA',
  'Live Deployment',
  ];

  const getStageIndex = (stage: string) => {
    const idx = STAGES.indexOf(stage);
    return idx === -1 ? 0 : idx;
  };

  // Calculate stats
  const totalProjects = projects.length;
  const activeProjects = projects.filter((p) => p.stage !== 'Live Deployment').length;
  const pendingInvoices = projects.flatMap((p) => p.invoices || []).filter((i) => i.status === 'Pending');
  const deliveredProjects = totalProjects - activeProjects;

  if (loadError) return <div role="alert" className="p-8"><p>{loadError}</p><button onClick={() => { setLoadError(null); setLoading(true); setAttempt(value => value + 1); }} className="mt-4 underline">Retry</button></div>;

  return (
    <div className="space-y-8">
      {/* Welcome & Overview Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.05] pb-6">
        <div>
          <h1 className="font-sans font-semibold text-2xl md:text-3xl text-[var(--text-primary)] tracking-tight">
            Projects and billing
          </h1>
          <p className="font-sans text-xs text-[var(--text-secondary)] mt-1">
            Review project milestones and invoices.
          </p>
        </div>

      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-black/40 border border-white/[0.05]">
          <div className="flex items-center justify-between text-[var(--text-muted)] font-mono text-[10px] mb-2">
            <span>Total Projects</span>
            <Briefcase className="w-4 h-4 text-[var(--accent-light)]" />
          </div>
          <div className="font-sans font-bold text-3xl text-[var(--text-primary)]">{totalProjects}</div>
          <div className="font-sans text-xs text-[var(--text-secondary)] mt-1">{activeProjects} currently in active development</div>
        </div>

        <div className="p-5 rounded-2xl bg-black/40 border border-white/[0.05]">
          <div className="flex items-center justify-between text-[var(--text-muted)] font-mono text-[10px] mb-2">
            <span>Pending Invoices</span>
            <CreditCard className="w-4 h-4 text-amber-400" />
          </div>
          <div className="font-sans font-bold text-3xl text-amber-400">{pendingInvoices.length}</div>
          <div className="font-sans text-xs text-[var(--text-secondary)] mt-1">
            Contact the studio to arrange payment
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-black/40 border border-white/[0.05]">
          <div className="flex items-center justify-between text-[var(--text-muted)] font-mono text-[10px] mb-2">
            <span>Delivered projects</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-sans font-bold text-3xl text-emerald-400">{deliveredProjects}</div>
          <div className="font-sans text-xs text-[var(--text-secondary)] mt-1">Projects in the live deployment stage</div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <div className="p-6 rounded-2xl bg-black/40 border border-white/[0.05]">
            <TableSkeleton rows={4} />
          </div>
        </div>
      ) : projects.length === 0 ? (
        <div className="p-12 rounded-2xl bg-black/40 border border-white/[0.05] text-center space-y-3">
          <p className="font-sans text-sm text-[var(--text-secondary)]">No active projects assigned to your account yet.</p>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent)] text-white font-semibold text-xs"
          >
            Request a New Project Quote <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Project Selector Tabs if multiple */}
          {projects.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2 border-b border-white/[0.05]">
              {projects.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedProject(p)}
                  className={`px-4 py-2 rounded-xl font-sans text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedProject?.id === p.id
                      ? 'bg-[var(--accent)] text-white shadow-md'
                      : 'bg-white/[0.02] border border-white/[0.05] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          )}

          {selectedProject && (
            <div className="space-y-6">
              {/* Project Main Card & Stage Tracker */}
              <div className="p-6 md:p-8 rounded-2xl bg-black/40 border border-white/[0.05] space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="px-2.5 py-1 rounded-md bg-[var(--accent-subtle)] text-[var(--accent-light)] border border-[var(--border)] font-mono text-[10px] ">
                      {selectedProject.serviceType}
                    </span>
                    <h2 className="font-sans font-bold text-xl text-[var(--text-primary)] mt-2">
                      {selectedProject.title}
                    </h2>
                    {selectedProject.description && (
                      <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-2xl leading-relaxed">
                        {selectedProject.description}
                      </p>
                    )}
                  </div>

                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] text-xs font-semibold text-[var(--text-primary)] flex items-center gap-2 shrink-0 transition-colors"
                    >
                      <span>Preview Live Deployment</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[var(--accent-light)]" />
                    </a>
                  )}
                </div>

                {/* 5-Stage Visual Progress Bar */}
                <div className="space-y-3 pt-4 border-t border-white/[0.05]">
                  <div className="flex items-center justify-between text-xs font-sans">
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      Current Stage: <strong className="text-[var(--accent-light)] font-bold">{selectedProject.stage}</strong>
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-400">{selectedProject.progress}% Completed</span>
                  </div>

                  {/* Main Progress Bar */}
                  <div className="h-2.5 rounded-full bg-white/[0.05] overflow-hidden p-0.5 border border-white/[0.05]">
                    <div
                      className="h-full rounded-full bg-[var(--accent-light)]"
                      style={{ width: `${selectedProject.progress}%` }}
                    />
                  </div>

                  {/* Stage Nodes Grid */}
                  <div className="grid grid-cols-5 gap-1 pt-3">
                    {STAGES.map((stg, i) => {
                      const currentIdx = getStageIndex(selectedProject.stage);
                      const isCompleted = i <= currentIdx;
                      const isCurrent = i === currentIdx;

                      return (
                        <div key={stg} className="text-center space-y-1.5">
                          <div
                            className={`w-full h-1.5 rounded-full transition-colors ${
                              isCurrent
                                ? 'bg-[var(--accent-light)]'
                                : isCompleted
                                ? 'bg-emerald-400'
                                : 'bg-white/[0.05]'
                            }`}
                          />
                          <span
                            className={`font-mono text-[9px] block leading-tight truncate ${
                              isCurrent
                                ? 'text-[var(--accent-light)] font-bold'
                                : isCompleted
                                ? 'text-[var(--text-secondary)]'
                                : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {stg}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Project Invoices & Payment Table */}
              <div className="p-6 rounded-2xl bg-black/40 border border-white/[0.05] space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-4">
                  <h3 className="font-sans font-bold text-base text-[var(--text-primary)] flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-amber-400" /> Invoices
                  </h3>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    Secure 256-bit Encrypted Checkout
                  </span>
                </div>

                {selectedProject.invoices?.length === 0 ? (
                  <div className="py-8 text-center text-xs font-mono text-[var(--text-muted)]">
                    No invoices issued for this project yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/[0.05] text-[var(--text-muted)] font-mono text-[10px]">
                          <th className="py-3 px-3">Invoice No</th>
                          <th className="py-3 px-3">Milestone Description</th>
                          <th className="py-3 px-3">Due Date</th>
                          <th className="py-3 px-3">Amount</th>
                          <th className="py-3 px-3">Status</th>
                          <th className="py-3 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.03]">
                        {selectedProject.invoices?.map((inv) => (
                          <tr key={inv.id} className="hover:bg-white/[0.01] transition-colors">
                            <td className="py-3.5 px-3 font-mono text-[11px] text-[var(--accent-light)] font-bold">
                              {inv.invoiceNo}
                            </td>
                            <td className="py-3.5 px-3 text-[var(--text-secondary)]">{inv.description}</td>
                            <td className="py-3.5 px-3 font-mono text-[10px] text-[var(--text-muted)]">
                              {new Date(inv.dueDate).toLocaleDateString()}
                            </td>
                            <td className="py-3.5 px-3 font-mono font-bold text-[var(--text-primary)]">
                              {new Intl.NumberFormat('en-IN', { style: 'currency', currency: /^[A-Z]{3}$/.test(inv.currency) ? inv.currency : 'INR' }).format(inv.amount)}
                            </td>
                            <td className="py-3.5 px-3">
                              <span
                                className={`px-2.5 py-1 rounded-md text-[10px] font-mono border ${
                                  inv.status === 'Paid'
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                }`}
                              >
                                {inv.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-3 text-right">
                              {inv.status === 'Paid' ? (
                                <span className="font-mono text-[10px] text-emerald-400 flex items-center justify-end gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                                </span>
                              ) : (
                                <button
                                  disabled
                                  title="Contact the studio to arrange payment"
                                  className="px-3.5 py-1.5 rounded-xl bg-[var(--accent)] text-white font-semibold text-xs shadow-md transition-colors"
                                >
                                  Online payments unavailable
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
