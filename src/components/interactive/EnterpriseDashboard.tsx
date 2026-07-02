'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Server, Cpu, Database, RefreshCw, CheckCircle, Shield } from 'lucide-react';

const stats = [
  { label: 'ERP Sync Latency', value: '45ms', sub: 'Optimal', icon: Server, color: 'var(--enterprise)' },
  { label: 'Active Pipeline Nodes', value: '1,280', sub: '99.99% operational', icon: Cpu, color: '#10b981' },
  { label: 'Data Warehouse Vol', value: '12.4 TB', sub: 'Synced real-time', icon: Database, color: '#3b82f6' },
];

export default function EnterpriseDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [syncTime, setSyncTime] = useState(new Date().toLocaleTimeString());
  const [usersCount, setUsersCount] = useState(14050);
  const [logs, setLogs] = useState([
    { id: 1, type: 'SAP Sync', time: '12:04:15', status: 'completed', message: 'Synced 1,450 purchase orders successfully.' },
    { id: 2, type: 'CRM Pipeline', time: '12:04:10', status: 'completed', message: 'Processed lead scoring for 280 prospects.' },
    { id: 3, type: 'Database Migration', time: '12:03:55', status: 'info', message: 'Auto-scaled active data shards to 8 instances.' },
  ]);

  useEffect(() => {
    // Live counter and log simulator
    const interval = setInterval(() => {
      setSyncTime(new Date().toLocaleTimeString());
      setUsersCount(prev => prev + Math.floor(Math.random() * 4) + 1);

      // Randomly append new log item
      const types = ['ERP Sync', 'SAP Ledger', 'Salesforce Pipeline', 'Warehouse Sync', 'AWS Autoscaling'];
      const actions = [
        'Updated master inventories.',
        'Pushed regional ledger reports to database.',
        'Processed customer records batch.',
        'Scaled instances for high throughput.',
        'Consolidated payroll sheets.',
      ];
      const newLog = {
        id: Date.now(),
        type: types[Math.floor(Math.random() * types.length)],
        time: new Date().toLocaleTimeString(),
        status: 'completed',
        message: actions[Math.floor(Math.random() * actions.length)],
      };
      setLogs(prev => [newLog, ...prev.slice(0, 5)]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full bg-[var(--bg-secondary)] border border-white/[0.05] rounded-2xl overflow-hidden shadow-2xl">
      {/* Header bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.05] bg-white/[0.01]">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[var(--enterprise)]" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Kestro Enterprise Hub
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-[10px] text-[var(--text-muted)] flex items-center gap-1.5">
            <RefreshCw className="w-3 h-3 animate-spin text-[var(--enterprise)]" /> Last update: {syncTime}
          </span>
        </div>
      </div>

      <div className="p-6">
        {/* Navigation tabs */}
        <div className="flex items-center gap-2 mb-6 border-b border-white/[0.03] pb-4">
          {['overview', 'logs', 'scalability'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="relative px-4 py-2 font-mono text-[11px] tracking-wider uppercase transition-colors"
              style={{
                color: activeTab === tab ? 'var(--enterprise)' : 'var(--text-muted)',
              }}
            >
              {activeTab === tab && (
                <motion.div
                  layoutId="dash-tab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--enterprise)]"
                  transition={{ type: 'spring', bounce: 0.1, duration: 0.4 }}
                />
              )}
              {tab}
            </button>
          ))}
        </div>

        {/* Content container */}
        <div className="min-h-[220px]">
          {activeTab === 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Main metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {stats.map((stat, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl border border-white/[0.04] bg-white/[0.01] hover:border-[var(--enterprise)]/20 hover:bg-white/[0.02] transition-all group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-sans text-[11px] text-[var(--text-secondary)]">{stat.label}</span>
                      <stat.icon className="w-4 h-4 transition-colors group-hover:text-[var(--enterprise)]" style={{ color: stat.color }} />
                    </div>
                    <div className="font-sans font-bold text-xl text-[var(--text-primary)] mb-1">
                      {stat.value}
                    </div>
                    <div className="font-mono text-[9px] text-[var(--text-muted)]">
                      {stat.sub}
                    </div>
                  </div>
                ))}
              </div>

              {/* Chart & Live Count */}
              <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4">
                {/* SVG Graph */}
                <div className="p-4 rounded-xl border border-white/[0.04] bg-white/[0.01]">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">Pipeline Load Trends</span>
                    <span className="font-mono text-[10px] text-emerald-400 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> Stable
                    </span>
                  </div>
                  <div className="h-28 w-full relative">
                    <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                      {/* Gradient */}
                      <defs>
                        <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--enterprise)" stopOpacity="0.15" />
                          <stop offset="100%" stopColor="var(--enterprise)" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {/* Chart Line */}
                      <path
                        d="M0,25 Q15,10 30,22 T60,5 T90,15 L100,8 L100,30 L0,30 Z"
                        fill="url(#chart-grad)"
                      />
                      <path
                        d="M0,25 Q15,10 30,22 T60,5 T90,15 L100,8"
                        fill="none"
                        stroke="var(--enterprise)"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                      {/* Grid Lines */}
                      <line x1="0" y1="10" x2="100" y2="10" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" strokeDasharray="2" />
                      <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" strokeDasharray="2" />
                    </svg>
                  </div>
                </div>

                {/* Integration Status Card */}
                <div className="p-4 rounded-xl border border-white/[0.04] bg-[var(--enterprise)]/[0.01] flex flex-col justify-between">
                  <div>
                    <h4 className="font-sans font-bold text-xs text-[var(--text-primary)] mb-2 flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-[var(--enterprise)]" /> Active Database Shards
                    </h4>
                    <p className="text-[var(--text-secondary)] text-[11px] leading-relaxed">
                      Custom ERP orchestrator connecting PostgreSQL node instances and SAP cloud containers.
                    </p>
                  </div>
                  <div className="border-t border-white/[0.03] pt-3 mt-4 flex items-center justify-between">
                    <div className="font-mono text-[9px] text-[var(--text-muted)] uppercase">Active Users (INR System)</div>
                    <div className="font-mono text-xs font-bold text-[var(--enterprise)]">
                      {usersCount.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'logs' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-2 font-mono text-[10px]"
            >
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-lg border border-white/[0.03] bg-white/[0.01] flex items-start gap-4 transition-all hover:bg-white/[0.02]"
                >
                  <span className="text-[var(--text-muted)] shrink-0">{log.time}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-[var(--enterprise)]">{log.type}</span>
                      <span className="px-1.5 py-0.5 rounded text-[8px] tracking-wider uppercase bg-emerald-500/10 text-emerald-400">
                        {log.status}
                      </span>
                    </div>
                    <p className="text-[var(--text-secondary)] leading-relaxed">{log.message}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'scalability' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div className="p-4 rounded-xl border border-white/[0.04] bg-white/[0.01]">
                <Shield className="w-5 h-5 text-[var(--enterprise)] mb-3" />
                <h4 className="font-sans font-bold text-xs text-[var(--text-primary)] mb-2">
                  Fail-Safe Redundancy
                </h4>
                <p className="text-[var(--text-secondary)] text-[11px] leading-relaxed">
                  Automatic data backup loops configured locally and to remote cluster mirrors. In case of offline events, local state fallbacks write logs instantly.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-white/[0.04] bg-white/[0.01]">
                <Server className="w-5 h-5 text-[var(--enterprise)] mb-3" />
                <h4 className="font-sans font-bold text-xs text-[var(--text-primary)] mb-2">
                  SLA Compliance
                </h4>
                <p className="text-[var(--text-secondary)] text-[11px] leading-relaxed">
                  Maintaining 99.99% active database connection uptime and latency tolerances. Guaranteed compliance with enterprise load requirements.
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
