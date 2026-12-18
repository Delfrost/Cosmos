import Link from 'next/link';

const sections = [
  {
    title: '1. Acceptance of Terms',
    content: [
      'By accessing or using the services provided by Kestro Studios ("Kestro", "we", "our"), you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not use our services.',
      'We reserve the right to modify these terms at any time. Continued use of our services after changes are posted constitutes acceptance of the revised terms. We will make reasonable efforts to notify clients of material changes.',
    ],
  },
  {
    title: '2. Services',
    content: [
      'Kestro provides digital product development services including, but not limited to, game development, AI/ML system engineering, fullstack web and application development, and technical consulting.',
      'The specific scope, deliverables, timeline, and terms for each project are defined in individual project agreements or statements of work ("SOW") agreed upon by both parties. In the event of a conflict between these general terms and a project-specific SOW, the SOW shall prevail.',
    ],
  },
  {
    title: '3. Intellectual Property',
    content: [
      'Unless otherwise specified in a project agreement, all intellectual property rights in deliverables created under a project are transferred to the client upon full payment. This includes source code, designs, documentation, and related materials.',
      'Kestro retains the right to use general knowledge, skills, techniques, and experience gained during the project, as well as any pre-existing tools, libraries, or frameworks that are not specific to the client\'s project. We may also showcase completed work in our portfolio unless a non-disclosure agreement specifies otherwise.',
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
      'Kestro\'s total liability for any claim arising from our services shall not exceed the total amount paid by the client for the specific project giving rise to the claim.',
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
      'For questions about these Terms of Service, please contact us at kestro2026@gmail.com. Kestro Studios is headquartered in Vadodara, India, and serves clients worldwide.',
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="studio-wrap">
          <h1 className="page-title">Terms of service</h1>
          <p className="studio-lead">Last updated June 2026</p>
        </div>
      </section>
      <div className="studio-wrap studio-section prose-page">
        <section><p>These Terms of Service govern the relationship between Kestro Studios and its clients. By engaging our services, you acknowledge that you have read, understood, and agree to be bound by these terms.</p></section>
        {sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.content.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </section>
        ))}
        <nav className="legal-links" aria-label="Related pages">
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
    </>
  );
}
