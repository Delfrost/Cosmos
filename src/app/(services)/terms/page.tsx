import Link from 'next/link';

const sections = [
  {
    title: '1. Acceptance of Terms',
    content: [
      'By accessing or using the services provided by Astra Digital ("Astra", "we", "our"), you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not use our services.',
      'We reserve the right to modify these terms at any time. Continued use of our services after changes are posted constitutes acceptance of the revised terms. We will make reasonable efforts to notify clients of material changes.',
    ],
  },
  {
    title: '2. Services',
    content: [
      'Astra provides digital product development services including, but not limited to, game development, AI/ML system engineering, fullstack web and application development, and technical consulting.',
      'The specific scope, deliverables, timeline, and terms for each project are defined in individual project agreements or statements of work ("SOW") agreed upon by both parties. In the event of a conflict between these general terms and a project-specific SOW, the SOW shall prevail.',
    ],
  },
  {
    title: '3. Intellectual Property',
    content: [
      'Unless otherwise specified in a project agreement, all intellectual property rights in deliverables created under a project are transferred to the client upon full payment. This includes source code, designs, documentation, and related materials.',
      'Astra retains the right to use general knowledge, skills, techniques, and experience gained during the project, as well as any pre-existing tools, libraries, or frameworks that are not specific to the client\'s project. We may also showcase completed work in our portfolio unless a non-disclosure agreement specifies otherwise.',
    ],
  },
  {
    title: '4. Payment Terms',
    content: [
      'Payment terms are defined in each project agreement. Unless otherwise specified, we operate on a milestone-based payment structure with an initial deposit required before work begins.',
      'Invoices are due within 14 days of issuance unless otherwise agreed. Late payments may incur interest at a rate of 1.5% per month. We reserve the right to pause or suspend work on a project if payments are significantly overdue.',
      'All fees are quoted in USD unless otherwise specified. Clients are responsible for any applicable taxes, duties, or levies in their jurisdiction.',
    ],
  },
  {
    title: '5. Limitation of Liability',
    content: [
      'Astra\'s total liability for any claim arising from our services shall not exceed the total amount paid by the client for the specific project giving rise to the claim.',
      'We shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to loss of profits, data, business opportunities, or goodwill, regardless of whether we have been advised of the possibility of such damages.',
      'We do not guarantee that our deliverables will be error-free, but we commit to addressing bugs and issues within a reasonable warranty period as defined in the project agreement.',
    ],
  },
  {
    title: '6. Confidentiality',
    content: [
      'Both parties agree to maintain the confidentiality of proprietary information shared during the course of a project. This includes, but is not limited to, business strategies, technical specifications, user data, and financial information.',
      'Confidentiality obligations survive the termination of any project agreement for a period of two (2) years, unless a separate non-disclosure agreement specifies a different duration.',
    ],
  },
  {
    title: '7. Termination',
    content: [
      'Either party may terminate a project agreement with 30 days\' written notice. Upon termination, the client shall pay for all work completed up to the date of termination.',
      'We may terminate services immediately if the client breaches any material term of these Terms of Service or a project agreement, or if payment is overdue by more than 30 days.',
      'Upon termination, we will deliver all completed work product and assist with reasonable transition activities.',
    ],
  },
  {
    title: '8. Governing Law',
    content: [
      'These Terms of Service are governed by and construed in accordance with the laws of India. Any disputes arising from these terms or our services shall be subject to the exclusive jurisdiction of the courts in Vadodara, Gujarat, India.',
      'For international clients, we are open to agreeing on alternative dispute resolution mechanisms, including arbitration, as specified in individual project agreements.',
    ],
  },
  {
    title: '9. Contact',
    content: [
      'For questions about these Terms of Service, please contact us at hello@astra.dev. Astra Digital is headquartered in Vadodara, India, and serves clients worldwide.',
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="absolute inset-0 grid-pattern opacity-20 [mask-image:radial-gradient(ellipse_60%_40%_at_50%_20%,black,transparent)]" />

      <div className="container-narrow pt-36 pb-24 relative z-10">
        {/* Header */}
        <div className="mb-16">
          <span className="font-mono text-[11px] tracking-[.08em] text-[var(--text-muted)] uppercase">Legal</span>
          <h1 className="font-serif text-4xl md:text-5xl tracking-tight mt-3 mb-4">Terms of Service</h1>
          <p className="text-[var(--text-secondary)] text-sm">
            Last updated: June 2026 · Astra Digital
          </p>
        </div>

        {/* Intro */}
        <div className="mb-12 text-[var(--text-secondary)] text-[15px] leading-relaxed max-w-2xl">
          <p>
            These Terms of Service govern the relationship between Astra Digital and its clients. By engaging our services, you acknowledge that you have read, understood, and agree to be bound by these terms.
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-10">
          {sections.map((section) => (
            <div key={section.title} className="border-t border-white/[0.06] pt-8">
              <h2 className="font-sans font-semibold text-lg text-[var(--text-primary)] mb-4">
                {section.title}
              </h2>
              <div className="space-y-4">
                {section.content.map((paragraph, i) => (
                  <p key={i} className="text-[var(--text-secondary)] text-[15px] leading-relaxed max-w-2xl">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer nav */}
        <div className="mt-16 pt-8 border-t border-white/[0.06] flex items-center justify-between">
          <Link href="/privacy" className="font-sans text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
            ← Privacy Policy
          </Link>
          <Link href="/contact" className="font-sans text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
            Contact Us →
          </Link>
        </div>
      </div>
    </main>
  );
}
