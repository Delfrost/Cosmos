'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Search, Plus, Trash2, Edit3, X, Phone, Mail } from 'lucide-react';

interface LogbookEntry {
  id: string;
  companyName: string;
  contactName: string;
  phone?: string;
  email?: string;
  businessType: string;
  projectInterest: string;
  status: string;
  source: string;
  notes?: string;
  createdAt: string;
}

export default function LogbookPage() {
  const [entries, setEntries] = useState<LogbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    companyName: '',
    contactName: '',
    phone: '',
    email: '',
    businessType: 'Garage',
    projectInterest: 'ERP',
    status: 'Follow-up',
    source: 'Manual',
    notes: '',
  });

  const fetchEntries = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '15',
        search,
        status: statusFilter,
        source: sourceFilter,
      });
      const res = await fetch(`/api/admin/logbook?${params}`, { signal });
      if (res.ok) {
        const data = await res.json();
        if (signal?.aborted) return;
        setEntries(data.entries || []);
        setTotalPages(data.pagination?.totalPages || 1);
      }
    } catch (err) {
      if (!signal?.aborted) console.error('Failed to fetch logbook entries', err);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [page, search, statusFilter, sourceFilter]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => void fetchEntries(controller.signal), 180);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [fetchEntries]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/logbook/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e)));
      }
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this logbook entry?')) return;
    try {
      const res = await fetch(`/api/admin/logbook/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setEntries((prev) => prev.filter((e) => e.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete entry', err);
    }
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/admin/logbook/${editingId}` : '/api/admin/logbook';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setEditingId(null);
        resetForm();
        fetchEntries();
      }
    } catch (err) {
      console.error('Failed to save logbook entry', err);
    }
  };

  const resetForm = () => {
    setForm({
      companyName: '',
      contactName: '',
      phone: '',
      email: '',
      businessType: 'Garage',
      projectInterest: 'ERP',
      status: 'Follow-up',
      source: 'Manual',
      notes: '',
    });
  };

  const openEditModal = (entry: LogbookEntry) => {
    setEditingId(entry.id);
    setForm({
      companyName: entry.companyName,
      contactName: entry.contactName,
      phone: entry.phone || '',
      email: entry.email || '',
      businessType: entry.businessType,
      projectInterest: entry.projectInterest,
      status: entry.status,
      source: entry.source,
      notes: entry.notes || '',
    });
    setIsModalOpen(true);
  };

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
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.05] pb-6">
        <div>
          <h1 className="font-sans font-semibold text-2xl md:text-3xl text-[var(--text-primary)] tracking-tight flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-[var(--accent-light)]" /> Client Logbook CRM
          </h1>
          <p className="font-sans text-xs text-[var(--text-secondary)] mt-1">
            Comprehensive database of sales visits, client interactions, and web inquiries.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setEditingId(null);
            setIsModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add New Visit Log
        </button>
      </div>

      {/* Search and Filters Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search company, contact, or notes..."
            value={search}
            onChange={(e) => { setPage(1); setSearch(e.target.value); }}
            className="w-full bg-black/40 border border-white/[0.06] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[#55555e] focus:border-[var(--border)] focus:outline-none"
          />
        </div>

        {/* Filter: Status */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => { setPage(1); setStatusFilter(e.target.value); }}
            className="w-full bg-black/40 border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--border)] focus:outline-none appearance-none"
          >
            <option value="">All Statuses</option>
            <option value="Interested">Interested</option>
            <option value="Follow-up">Follow-up Required</option>
            <option value="Closed">Closed / Converted</option>
            <option value="Not Interested">Not Interested</option>
            <option value="Web Inquiry">Web Inquiry</option>
          </select>
        </div>

        {/* Filter: Source */}
        <div className="relative">
          <select
            value={sourceFilter}
            onChange={(e) => { setPage(1); setSourceFilter(e.target.value); }}
            className="w-full bg-black/40 border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--border)] focus:outline-none appearance-none"
          >
            <option value="">All Sources</option>
            <option value="Manual">Manual Sales Visit</option>
            <option value="Voice">Voice Automated Entry</option>
            <option value="Web Inquiry">Web Inquiry Form</option>
          </select>
        </div>
      </div>

      {/* Main CRM Logbook Table */}
      <div className="bg-black/40 border border-white/[0.05] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-xs font-mono text-[var(--text-muted)]">
            Fetching Logbook Records...
          </div>
        ) : entries.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <p className="text-xs font-mono text-[var(--text-muted)]">No logbook entries found matching your query.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.05] text-[var(--text-muted)] font-mono text-[10px] bg-white/[0.01]">
                  <th className="py-3.5 px-4">Company / Place</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Phone / Email</th>
                  <th className="py-3.5 px-4">Industry</th>
                  <th className="py-3.5 px-4">Project Interest</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Source</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                {entries.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="py-3.5 px-4 font-sans font-bold text-[var(--text-primary)]">
                      {item.companyName}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--text-secondary)] font-semibold">{item.contactName}</td>
                    <td className="py-3.5 px-4 text-[var(--text-muted)] font-mono text-[11px]">
                      {item.phone && <div className="flex items-center gap-1"><Phone className="w-3 h-3 text-[var(--accent-light)]" /> {item.phone}</div>}
                      {item.email && <div className="flex items-center gap-1 mt-0.5"><Mail className="w-3 h-3 text-[var(--accent-light)]" /> {item.email}</div>}
                      {!item.phone && !item.email && '—'}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-[var(--text-secondary)]">{item.businessType}</td>
                    <td className="py-3.5 px-4 text-[var(--text-secondary)] font-semibold">{item.projectInterest}</td>
                    <td className="py-3.5 px-4">
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        className={`px-2 py-1 rounded-md border text-[10px] font-mono focus:outline-none bg-black/50 ${statusBadgeColor(
                          item.status
                        )}`}
                      >
                        <option value="Interested">Interested</option>
                        <option value="Follow-up">Follow-up</option>
                        <option value="Closed">Closed</option>
                        <option value="Not Interested">Not Interested</option>
                        <option value="Web Inquiry">Web Inquiry</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[10px] text-[var(--text-muted)]">{item.source}</td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] text-[var(--text-secondary)] hover:text-white transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/[0.05] font-mono text-xs text-[var(--text-muted)]">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] disabled:opacity-30"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] disabled:opacity-30"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Add/Edit Logbook Entry */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-[var(--bg-secondary)] border border-white/[0.08] rounded-2xl p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-sans font-bold text-base text-[var(--text-primary)] mb-4">
                {editingId ? 'Edit Logbook Entry' : 'Create Sales Log Entry'}
              </h3>

              <form onSubmit={handleSaveEntry} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Company / Place Name *</label>
                    <input
                      type="text"
                      required
                      value={form.companyName}
                      onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                      placeholder="Joe's Garage"
                      className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Contact Name *</label>
                    <input
                      type="text"
                      required
                      value={form.contactName}
                      onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                      placeholder="Joe Smith"
                      className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="555-0199"
                      className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Email Address</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="joe@garage.com"
                      className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Business Type *</label>
                    <input
                      type="text"
                      required
                      value={form.businessType}
                      onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                      placeholder="Garage / Cafe / Retail"
                      className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Project Interest *</label>
                    <input
                      type="text"
                      required
                      value={form.projectInterest}
                      onChange={(e) => setForm({ ...form, projectInterest: e.target.value })}
                      placeholder="ERP / Web Development / Game"
                      className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full bg-[var(--bg-primary)] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                    >
                      <option value="Interested">Interested</option>
                      <option value="Follow-up">Follow-up</option>
                      <option value="Closed">Closed</option>
                      <option value="Not Interested">Not Interested</option>
                      <option value="Web Inquiry">Web Inquiry</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Source</label>
                    <select
                      value={form.source}
                      onChange={(e) => setForm({ ...form, source: e.target.value })}
                      className="w-full bg-[var(--bg-primary)] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                    >
                      <option value="Manual">Manual Sales Visit</option>
                      <option value="Voice">Voice Automated Entry</option>
                      <option value="Web Inquiry">Web Inquiry Form</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Visit Notes & Summary</label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Enter visit details or follow up requirements..."
                    className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:bg-white/[0.04]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white font-semibold text-xs"
                  >
                    Save Log Record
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
