'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Mic, MicOff, Save, CheckCircle2, AlertCircle, RefreshCw, FileText } from 'lucide-react';

interface SpeechResult { isFinal: boolean; [index: number]: { transcript: string } }
interface SpeechEvent { resultIndex: number; results: { length: number; [index: number]: SpeechResult } }
interface Recognition {
  continuous: boolean; interimResults: boolean; lang: string;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void;
}
type SpeechWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };

interface ExtractedData {
  companyName: string;
  contactName: string;
  phone?: string | null;
  email?: string | null;
  businessType: string;
  projectInterest: string;
  status: string;
  notes: string;
}

export default function VoiceEntryPage() {
  const router = useRouter();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<Recognition | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: SpeechEvent) => {
          let currentInterim = '';
          let finalTrans = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTrans += event.results[i][0].transcript + ' ';
            } else {
              currentInterim += event.results[i][0].transcript;
            }
          }

          if (finalTrans) {
            setTranscript((prev) => (prev + ' ' + finalTrans).trim());
          }
          setInterimTranscript(currentInterim);
        };

        recognition.onerror = (event: { error: string }) => {
          // Use console.warn instead of console.error to avoid Next.js dev overlay triggers
          console.warn('Speech recognition event:', event.error);
          if (event.error === 'network') {
            setError('network');
          } else if (event.error !== 'no-speech') {
            setError(event.error);
          }
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
    return () => { recognitionRef.current?.stop(); recognitionRef.current = null; };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      setError('not-supported');
      return;
    }

    setError(null);
    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch {
        // quiet catch
      }
      setIsListening(false);
    } else {
      setSavedSuccess(false);
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn('Speech start error:', err);
        setIsListening(false);
      }
    }
  };

  const loadSampleTranscript = () => {
    setTranscript("Just visited Apex Motors Garage. Spoke to Rajesh Kumar. Phone is 9876543210. Auto repair shop interested in an Inventory & Billing ERP system. Follow up next Monday.");
    setError(null);
  };

  const handleProcessTranscript = async () => {
    const fullText = (transcript + ' ' + interimTranscript).trim();
    if (!fullText) {
      setError('Please record speech or enter text into the transcript box first.');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/voice/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: fullText }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'AI transcription parsing failed');
      }

      setExtractedData(data.data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to extract structured data');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveToLogbook = async () => {
    if (!extractedData) return;
    setSaving(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/logbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...extractedData,
          source: 'Voice',
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save to logbook');
      }

      setSavedSuccess(true);
      setTimeout(() => {
        router.push('/admin/logbook');
      }, 1200);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Save failed');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-white/[0.05] pb-6">
        <h1 className="font-sans font-semibold text-2xl md:text-3xl text-[var(--text-primary)] tracking-tight flex items-center gap-2.5">
          <Mic className="w-6 h-6 text-[var(--accent-light)]" /> Voice entry
        </h1>
        <p className="font-sans text-xs text-[var(--text-secondary)] mt-1">
          Record or paste visit notes, then review the extracted details before saving them.
        </p>
      </div>

      {/* Speech Error / Fallback Notice */}
      {error && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-sans space-y-2">
          <div className="flex items-center justify-between font-semibold text-amber-400">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                {error === 'network'
                  ? 'Speech recognition is unavailable'
                  : error === 'not-supported'
                  ? 'Web Speech API is not supported in this browser'
                  : `Notice: ${error}`}
              </span>
            </div>
            <button
              onClick={loadSampleTranscript}
              className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-[11px] font-semibold flex items-center gap-1 transition-colors"
            >
              <FileText className="w-3 h-3" /> Insert Sample Visit Notes
            </button>
          </div>

          <p className="pl-6 text-[11px] text-[var(--text-secondary)] leading-relaxed">
            You can still type or paste your notes and use Extract lead details.
          </p>
        </div>
      )}

      {savedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-sans flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Lead saved. Opening the logbook…</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Step 1: Voice Recorder / Speech Input Card */}
        <div className="bg-black/40 border border-white/[0.05] rounded-2xl p-6 space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-[10px] tracking-wider text-[var(--accent-light)]">
                Visit notes
              </span>
              {isListening && (
                <span className="flex items-center gap-1.5 font-mono text-[10px] text-red-400">
                  <span className="w-2 h-2 rounded-full bg-red-500" /> Recording
                </span>
              )}
            </div>

            {/* Big Mic Circle */}
            <div className="flex justify-center py-4">
              <button
                type="button"
                onClick={toggleListening}
                aria-label={isListening ? 'Stop recording' : 'Start recording'}
                className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-colors duration-500 shadow-2xl ${
                  isListening
                    ? 'bg-red-500/20 border-2 border-red-500 text-red-400'
                    : 'bg-[var(--accent-subtle)] border-2 border-[var(--border)] text-[var(--accent-light)]'
                }`}
              >
                {isListening ? <MicOff className="w-9 h-9" /> : <Mic className="w-9 h-9" />}
              </button>
            </div>

            <p className="text-center font-mono text-[11px] text-[var(--text-muted)] mb-4">
              {isListening ? 'Click to stop recording' : 'Use the microphone or type your notes'}
            </p>

            {/* Editable Transcript Textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="visit-notes" className="block text-sm text-[var(--text-secondary)]">
                  Transcript
                </label>
                <button
                  type="button"
                  onClick={loadSampleTranscript}
                  className="font-mono text-[10px] text-[var(--accent-light)] hover:underline flex items-center gap-1"
                >
                  <FileText className="w-3 h-3" /> Insert Sample
                </button>
              </div>

              <textarea
                id="visit-notes"
                rows={5}
                value={transcript + (interimTranscript ? ' ' + interimTranscript : '')}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Example: Just visited Joe's Garage. Spoke to Joe Smith. Phone is 555-0199. Auto repair shop interested in an ERP system. Follow up next week."
                className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl p-3.5 text-xs text-[var(--text-primary)] placeholder:text-[#55555e] focus:outline-none focus:border-[var(--border)]"
              />
            </div>
          </div>

          <button
            onClick={handleProcessTranscript}
            disabled={isProcessing || (!transcript && !interimTranscript)}
            className="w-full py-3.5 px-4 rounded-xl bg-[var(--accent)] font-sans font-semibold text-xs text-white flex items-center justify-center gap-2 transition-colors disabled:opacity-40"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Extracting lead details…
              </>
            ) : (
              <>
                Extract lead details
              </>
            )}
          </button>
        </div>

        {/* Step 2: Extracted Fields Review Card */}
        <div className="bg-black/40 border border-white/[0.05] rounded-2xl p-6 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-[10px] tracking-wider text-[var(--accent-light)]">
                Review lead details
              </span>
              {extractedData && (
                <span className="font-mono text-[10px] text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                </span>
              )}
            </div>

            {!extractedData ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 border border-dashed border-white/[0.06] rounded-xl text-[var(--text-muted)] space-y-2">
                <p className="font-mono text-xs">Extract details from your notes to review them here.</p>
              </div>
            ) : (
              <div className="space-y-3 font-sans text-xs">
                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Company / Place Name</label>
                  <input
                    type="text"
                    value={extractedData.companyName}
                    onChange={(e) => setExtractedData({ ...extractedData, companyName: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2 text-[var(--text-primary)]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Contact Name</label>
                    <input
                      type="text"
                      value={extractedData.contactName}
                      onChange={(e) => setExtractedData({ ...extractedData, contactName: e.target.value })}
                      className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2 text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Phone</label>
                    <input
                      type="text"
                      value={extractedData.phone || ''}
                      onChange={(e) => setExtractedData({ ...extractedData, phone: e.target.value })}
                      className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2 text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Business Type</label>
                    <input
                      type="text"
                      value={extractedData.businessType}
                      onChange={(e) => setExtractedData({ ...extractedData, businessType: e.target.value })}
                      className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2 text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Project Interest</label>
                    <input
                      type="text"
                      value={extractedData.projectInterest}
                      onChange={(e) => setExtractedData({ ...extractedData, projectInterest: e.target.value })}
                      className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2 text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[var(--text-muted)] mb-1">Notes / Summary</label>
                  <textarea
                    rows={2}
                    value={extractedData.notes}
                    onChange={(e) => setExtractedData({ ...extractedData, notes: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg px-3 py-2 text-[var(--text-primary)]"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleSaveToLogbook}
            disabled={!extractedData || saving}
            className="w-full py-3.5 px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/30 font-sans font-semibold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-30"
          >
            {saving ? (
            'Saving to Database...'
            ) : (
              <>
                <Save className="w-4 h-4" /> Save lead
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
