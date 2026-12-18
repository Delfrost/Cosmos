'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, Plus, CreditCard, X } from 'lucide-react';

interface Project {
  id: string;
  title: string;
  serviceType: string;
  description?: string;
  stage: string;
  progress: number;
  startDate: string;
  targetDate?: string;
  liveUrl?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    companyName?: string;
  };
  invoices?: Array<{
    id: string;
    invoiceNo: string;
    amount: number;
    status: string;
    description: string;
  }>;
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [clients, setClients] = useState<{ id: string; name: string; email: string }[]>([]);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // New Project Modal
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [projectForm, setProjectForm] = useState({
    userId: '',
    title: '',
    serviceType: 'Fullstack & Mobile',
    description: '',
    stage: 'Development',
    progress: 25,
    liveUrl: '',
  });

  // New Invoice Modal
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceProjectId, setInvoiceProjectId] = useState<string | null>(null);
  const [invoiceForm, setInvoiceForm] = useState({
    amount: '',
    description: '',
    dueDate: '',
  });

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([fetch('/api/admin/projects', options), fetch('/api/admin/users', options)])
      .then(async ([projectResponse, userResponse]) => {
        if (!projectResponse.ok || !userResponse.ok) throw new Error('Unable to load projects and clients.');
        const [{ projects }, { users }] = await Promise.all([projectResponse.json(), userResponse.json()]);
        if (controller.signal.aborted) return;
        setProjects(projects);
        setClients(users.filter((user: { role: string }) => user.role === 'user'));
        setLoadError('');
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError('Unable to load projects and clients.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [refresh]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setFormError('');
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectForm),
      });

      if (res.ok) {
        setIsProjectModalOpen(false);
        setProjectForm({
          userId: '',
          title: '',
          serviceType: 'Fullstack & Mobile',
          description: '',
          stage: 'Development',
          progress: 25,
          liveUrl: '',
        });
        setRefresh(value => value + 1);
      } else {
        setFormError('The project couldn’t be saved.');
      }
    } catch {
      setFormError('The project couldn’t be saved.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStage = async (id: string, newStage: string, newProgress?: number) => {
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          stage: newStage,
          ...(newProgress !== undefined && { progress: newProgress }),
        }),
      });

      if (res.ok) {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === id ? { ...p, stage: newStage, ...(newProgress !== undefined && { progress: newProgress }) } : p
          )
        );
      }
    } catch (err) {
      console.error('Failed to update project stage', err);
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceProjectId || saving) return;
    setSaving(true);
    setFormError('');
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_invoice',
          projectId: invoiceProjectId,
          ...invoiceForm,
        }),
      });

      if (res.ok) {
        setIsInvoiceModalOpen(false);
        setInvoiceProjectId(null);
        setInvoiceForm({
          amount: '',
          description: '',
          dueDate: '',
        });
        setRefresh(value => value + 1);
      } else {
        setFormError('The invoice couldn’t be saved. Check the amount and due date.');
      }
    } catch {
      setFormError('The invoice couldn’t be saved.');
    } finally {
      setSaving(false);
    }
  };

  const STAGES = [
  'Discovery',
  'Architecture & Design',
  'Development',
  'Testing & QA',
  'Live Deployment',
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.05] pb-6">
        <div>
          <h1 className="font-sans font-semibold text-2xl md:text-3xl text-[var(--text-primary)] tracking-tight flex items-center gap-2.5">
            <Briefcase className="w-6 h-6 text-[var(--accent-light)]" /> Client Projects & Stage Controls
          </h1>
          <p className="font-sans text-xs text-[var(--text-secondary)] mt-1">
            Assign client builds, update development stages, and issue contract invoices.
          </p>
        </div>

        <button
          onClick={() => { setFormError(''); setIsProjectModalOpen(true); }}
          className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" /> Create Client Project
        </button>
      </div>

      {/* Projects List */}
      {loadError && <p role="alert">{loadError} <button className="underline" onClick={() => setRefresh(value => value + 1)}>Retry</button></p>}
      {loading ? (
        <div className="py-20 text-center text-xs font-mono text-[var(--text-muted)]">
          Loading client projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="p-12 rounded-2xl bg-black/40 border border-white/[0.05] text-center text-xs font-mono text-[var(--text-muted)]">
          No projects created yet. Click &quot;Create Client Project&quot; to assign your first build!
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="p-6 rounded-2xl bg-black/40 border border-white/[0.05] space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded bg-[var(--accent-subtle)] text-[var(--accent-light)] border border-[var(--border)] font-mono text-[10px]">
                      {proj.serviceType}
                    </span>
                    {proj.user && (
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        Client: {proj.user.name} ({proj.user.email})
                      </span>
                    )}
                  </div>
                  <h3 className="font-sans font-bold text-lg text-[var(--text-primary)]">{proj.title}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setInvoiceProjectId(proj.id);
                      setFormError('');
                      setInvoiceForm({ amount: '', description: '', dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10) });
                      setIsInvoiceModalOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-xs font-semibold text-amber-400 flex items-center gap-1.5 transition-colors"
                  >
                    <CreditCard className="w-3.5 h-3.5" /> Issue Invoice
                  </button>
                </div>
              </div>

              {/* Stage Selection & Progress Slider */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/[0.05]">
                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1.5">
                    Advance Development Stage
                  </label>
                  <select
                    value={proj.stage}
                    onChange={(e) => handleUpdateStage(proj.id, e.target.value)}
                    className="w-full bg-[var(--bg-primary)] border border-white/[0.06] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)]"
                  >
                    {STAGES.map((stg) => (
                      <option key={stg} value={stg}>
                        {stg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1.5 flex justify-between">
                    <span>Progress Percentage</span>
                    <span className="text-[var(--accent-light)] font-bold">{proj.progress}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={proj.progress}
                    onChange={(e) => handleUpdateStage(proj.id, proj.stage, parseInt(e.target.value))}
                    className="w-full accent-[var(--accent)]"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Create Project */}
      <AnimatePresence>
        {isProjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[var(--bg-secondary)] border border-white/[0.08] rounded-2xl p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setIsProjectModalOpen(false)}
                className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-sans font-bold text-base text-[var(--text-primary)] mb-4">
                Create New Client Project
              </h3>

              <form onSubmit={handleCreateProject} className="space-y-3">
                <div className="field">
                  <label htmlFor="project-client">Client</label>
                  <select id="project-client" required value={projectForm.userId} onChange={event => setProjectForm({ ...projectForm, userId: event.target.value })}>
                    <option value="" disabled>{clients.length ? 'Select a client' : 'No client accounts available'}</option>
                    {clients.map(client => <option key={client.id} value={client.id}>{client.name} ({client.email})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1" htmlFor="project-title">Project Title *</label>
                  <input
                    type="text"
                    required
                    id="project-title"
                    value={projectForm.title}
                    onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                    placeholder="Auto Repair ERP Suite"
                    className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1" htmlFor="project-service">Service Category</label>
                  <select
                    id="project-service"
                    value={projectForm.serviceType}
                    onChange={(e) => setProjectForm({ ...projectForm, serviceType: e.target.value })}
                    className="w-full bg-[var(--bg-primary)] border border-white/[0.06] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)]"
                  >
                    <option value="Gaming & Interactive">Gaming & Interactive</option>
                    <option value="AI & Automation">AI & Automation</option>
                    <option value="Fullstack & Mobile">Fullstack & Mobile</option>
                    <option value="Enterprise & ERP">Enterprise & ERP</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1" htmlFor="project-stage">Initial Stage</label>
                  <select
                    id="project-stage"
                    value={projectForm.stage}
                    onChange={(e) => setProjectForm({ ...projectForm, stage: e.target.value })}
                    className="w-full bg-[var(--bg-primary)] border border-white/[0.06] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)]"
                  >
                    {STAGES.map((stg) => (
                      <option key={stg} value={stg}>{stg}</option>
                    ))}
                  </select>
                </div>

                {formError && <p role="alert" className="text-red-300">{formError}</p>}
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsProjectModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white font-semibold text-xs"
                  >
                    Create Project
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Issue Invoice */}
      <AnimatePresence>
        {isInvoiceModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[var(--bg-secondary)] border border-white/[0.08] rounded-2xl p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setIsInvoiceModalOpen(false)}
                className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-sans font-bold text-base text-[var(--text-primary)] mb-4">
                Issue Contract Invoice
              </h3>

              <form onSubmit={handleCreateInvoice} className="space-y-3">
                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1" htmlFor="invoice-amount">Amount (₹ INR) *</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    id="invoice-amount"
                    value={invoiceForm.amount}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, amount: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1" htmlFor="invoice-description">Milestone Description *</label>
                  <input
                    type="text"
                    required
                    id="invoice-description"
                    value={invoiceForm.description}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, description: e.target.value })}
                    placeholder="Milestone 2: Backend Core & Database Deployment"
                    className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1" htmlFor="invoice-date">Due Date *</label>
                  <input
                    type="date"
                    required
                    id="invoice-date"
                    value={invoiceForm.dueDate}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })}
                    className="w-full bg-[var(--bg-primary)] border border-white/[0.06] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>

                {formError && <p role="alert" className="text-red-300">{formError}</p>}
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsInvoiceModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white font-semibold text-xs"
                  >
                    Issue Invoice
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
