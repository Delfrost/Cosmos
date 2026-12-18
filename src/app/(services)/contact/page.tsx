import Link from 'next/link';
import ContactForm from '@/components/layout/ContactForm';

export default function ContactPage() {
  return (
    <>
      <section className="page-hero">
        <div className="studio-wrap">
          <h1 className="page-title">Tell us about your project</h1>
          <p className="studio-lead">Share what you’re building, who it’s for and any timing or budget you already have in mind.</p>
        </div>
      </section>
      <section className="studio-wrap studio-section contact-grid" aria-label="Project inquiry">
        <ContactForm />
        <aside className="contact-aside">
          <h2>Contact the studio</h2>
          <p><a href="mailto:kestro2026@gmail.com">kestro2026@gmail.com</a></p>
          <p>Already working with us? <Link href="/client/login">Sign in to the client portal</Link>.</p>
        </aside>
      </section>
    </>
  );
}
