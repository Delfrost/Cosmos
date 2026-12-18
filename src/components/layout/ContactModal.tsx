'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import ContactForm from './ContactForm';

export default function ContactModal({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog ref={dialog} className="contact-dialog liquid-glass" aria-labelledby="contact-dialog-title" onClose={onClose}>
      <div className="dialog-heading">
        <h2 id="contact-dialog-title">Discuss a project</h2>
        <form method="dialog"><button className="icon-button" type="submit" aria-label="Close contact form"><X size={20} /></button></form>
      </div>
      <ContactForm />
    </dialog>
  );
}
