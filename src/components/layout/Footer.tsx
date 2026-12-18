import Link from 'next/link';
import { serviceKeys, services } from '@/lib/services';

const groups = [
  { title: 'Services', links: serviceKeys.map(key => [services[key].title, services[key].href]) },
  { title: 'Studio', links: [['About', '/about'], ['Contact', '/contact'], ['Client portal', '/portal']] },
  { title: 'Legal', links: [['Privacy', '/privacy'], ['Terms', '/terms']] },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="studio-wrap">
        <div className="footer-grid">
          <div>
            <Link className="wordmark" href="/"><span className="studio-mark" aria-hidden="true" /> Kestro Studios</Link>
            <a className="footer-email" href="mailto:kestro2026@gmail.com">kestro2026@gmail.com</a>
          </div>
          {groups.map(({ title, links }) => (
            <div key={title}>
              <h2>{title}</h2>
              <ul>{links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
            </div>
          ))}
        </div>
        <p className="footer-legal">© {new Date().getFullYear()} Kestro Studios</p>
      </div>
    </footer>
  );
}
