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
      'To exercise any of these rights, please contact us at kestro2026@gmail.com. We will respond to your request within 30 days.',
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
      'If you have questions or concerns about this Privacy Policy or our data practices, please contact us at kestro2026@gmail.com. Kestro Studios is based in Vadodara, India, and operates globally.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <section className="page-hero">
        <div className="studio-wrap">
          <h1 className="page-title">Privacy policy</h1>
          <p className="studio-lead">Last updated June 2026</p>
        </div>
      </section>
      <div className="studio-wrap studio-section prose-page">
        <section><p>At Kestro Studios (&ldquo;Kestro&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;), we are committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, and safeguard your data when you interact with our website and services.</p></section>
        {sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.content.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </section>
        ))}
        <nav className="legal-links" aria-label="Related pages">
          <Link href="/terms">Terms of service</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
    </>
  );
}
