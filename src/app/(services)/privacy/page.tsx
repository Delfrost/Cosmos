import Link from 'next/link';

const sections = [
  {
    title: '1. Information We Collect',
    content: [
      'We collect information you provide directly to us, including your name, email address, company name, and any messages or project details submitted through our contact forms.',
      'We automatically collect certain technical information when you visit our website, including your IP address, browser type, operating system, referring URLs, and pages viewed. This data is collected through standard server logs and analytics tools.',
      'If you subscribe to our newsletter, we store your email address for the sole purpose of delivering updates and communications you have opted into.',
    ],
  },
  {
    title: '2. How We Use Your Information',
    content: [
      'We use the information we collect to respond to your inquiries and provide the services you request, communicate with you about projects, updates, and promotions (with your consent), improve and optimise our website and services, comply with legal obligations and enforce our terms of service.',
      'We do not sell, rent, or trade your personal information to third parties for marketing purposes.',
    ],
  },
  {
    title: '3. Data Protection',
    content: [
      'We implement industry-standard security measures to protect your personal information, including encryption in transit (TLS/SSL), secure data storage with access controls, and regular security audits of our systems.',
      'While we strive to protect your personal information, no method of electronic transmission or storage is 100% secure. We cannot guarantee absolute security but are committed to maintaining the highest practical standards.',
    ],
  },
  {
    title: '4. Third-Party Services',
    content: [
      'Our website may use third-party services for analytics (such as Vercel Analytics), hosting infrastructure, and communication tools. These services may collect and process data in accordance with their own privacy policies.',
      'We carefully vet all third-party providers to ensure they maintain appropriate data protection standards. We encourage you to review the privacy policies of any third-party services linked from our website.',
    ],
  },
  {
    title: '5. Cookies',
    content: [
      'We use essential cookies to ensure our website functions correctly. These cookies do not track your browsing activity across other websites.',
      'Analytics cookies may be used to understand how visitors interact with our website. You can control cookie preferences through your browser settings. Disabling cookies may affect certain website functionality.',
    ],
  },
  {
    title: '6. Your Rights',
    content: [
      'You have the right to access the personal data we hold about you, request correction of inaccurate data, request deletion of your data (subject to legal obligations), opt out of marketing communications at any time, and request a copy of your data in a portable format.',
      'To exercise any of these rights, please contact us at hello@astra.dev. We will respond to your request within 30 days.',
    ],
  },
  {
    title: '7. Data Retention',
    content: [
      'We retain your personal information only for as long as necessary to fulfil the purposes outlined in this policy, comply with legal obligations, or resolve disputes. Contact form submissions are retained for the duration of any resulting business relationship plus an additional period as required by law.',
    ],
  },
  {
    title: '8. Changes to This Policy',
    content: [
      'We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the updated policy on our website with a revised effective date. Your continued use of our services after changes are posted constitutes acceptance of the updated policy.',
    ],
  },
  {
    title: '9. Contact',
    content: [
      'If you have questions or concerns about this Privacy Policy or our data practices, please contact us at hello@astra.dev. Astra Digital is based in Vadodara, India, and operates globally.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="absolute inset-0 grid-pattern opacity-20 [mask-image:radial-gradient(ellipse_60%_40%_at_50%_20%,black,transparent)]" />

      <div className="container-narrow pt-36 pb-24 relative z-10">
        {/* Header */}
        <div className="mb-16">
          <span className="font-mono text-[11px] tracking-[.08em] text-[var(--text-muted)] uppercase">Legal</span>
          <h1 className="font-serif text-4xl md:text-5xl tracking-tight mt-3 mb-4">Privacy Policy</h1>
          <p className="text-[var(--text-secondary)] text-sm">
            Last updated: June 2026 · Astra Digital
          </p>
        </div>

        {/* Intro */}
        <div className="mb-12 text-[var(--text-secondary)] text-[15px] leading-relaxed max-w-2xl">
          <p>
            At Astra Digital (&ldquo;Astra&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;), we are committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, and safeguard your data when you interact with our website and services.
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
          <Link href="/terms" className="font-sans text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
            Terms of Service →
          </Link>
          <Link href="/contact" className="font-sans text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
            Contact Us →
          </Link>
        </div>
      </div>
    </main>
  );
}
