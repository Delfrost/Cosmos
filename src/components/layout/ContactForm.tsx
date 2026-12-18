'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { serviceKeys, services } from '@/lib/services';

const serviceOptions = [...serviceKeys.map(key => services[key].title), 'Other'];
const budgets = ['< ₹5L', '₹5L–₹15L', '₹15L–₹50L', '₹50L+', 'Not sure'];

export default function ContactForm() {
  const [status, setStatus] = useState<'ready' | 'sending' | 'sent' | 'error'>('ready');
  const pending = useRef(false);
  const formId = useId();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    const details = Object.fromEntries(new FormData(event.currentTarget));
    setStatus('sending');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details),
      });
      setStatus(response.ok ? 'sent' : 'error');
    } catch {
      setStatus('error');
    } finally {
      pending.current = false;
    }
  }

  if (status === 'sent') return <p role="status">Your inquiry is in. We’ll follow up by email.</p>;

  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="contact-fields">
        <label className="field">Name<input name="name" autoComplete="name" minLength={2} maxLength={80} required /></label>
        <label className="field">Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      </div>
      <label className="field"><span>Company <small>(optional)</small></span><input name="company" autoComplete="organization" maxLength={80} /></label>
      <div className="contact-fields">
        <div className="field"><label htmlFor={formId + '-service'}>Service</label><select id={formId + '-service'} name="service" defaultValue="" required>
          <option value="" disabled>Select a service</option>
          {serviceOptions.map(service => <option key={service}>{service}</option>)}
        </select></div>
        <div className="field"><label htmlFor={formId + '-budget'}>Budget</label><select id={formId + '-budget'} name="budget" defaultValue="" required>
          <option value="" disabled>Select a range</option>
          {budgets.map(budget => <option key={budget}>{budget}</option>)}
        </select></div>
      </div>
      <label className="field">Project details<textarea name="message" rows={4} minLength={10} maxLength={2000} required /></label>
      {status === 'error' && <p className="form-error" role="alert">Your inquiry couldn’t be sent. Try again or email the studio directly.</p>}
      <button className="studio-button" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send inquiry'}</button>
    </form>
  );
}
