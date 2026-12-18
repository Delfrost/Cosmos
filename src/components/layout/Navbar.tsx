'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import ContactModal from './ContactModal';
import { serviceKeys, services } from '@/lib/services';

const links = [
  { label: 'Services', href: '/#services' },
  { label: 'Work', href: '/#work' },
  { label: 'About', href: '/about' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const dark = pathname === '/' || serviceKeys.some(key => services[key].href === pathname);

  return (
    <>
      <header className="site-header" data-dark={dark}>
        <nav aria-label="Main navigation" className="site-nav liquid-glass" onKeyDown={(event) => {
          if (event.key === 'Escape' && menuOpen) {
            setMenuOpen(false);
            toggle.current?.focus();
          }
        }}>
          <Link href="/" className="wordmark" onClick={() => setMenuOpen(false)}>
            <span className="studio-mark" aria-hidden="true" />
            Kestro<span className="wordmark-studios"> Studios</span>
          </Link>
          <button ref={toggle} type="button" className="nav-toggle icon-button" aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen} aria-controls="site-menu" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="site-menu" id="site-menu" data-open={menuOpen}>
            <div className="nav-links">
              {links.map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{label}</Link>)}
            </div>
            <div className="nav-actions">
              <Link href="/portal" onClick={() => setMenuOpen(false)}>Client portal</Link>
              <button type="button" className="studio-button" onClick={() => {
                if (menuOpen) toggle.current?.focus();
                setMenuOpen(false);
                setContactOpen(true);
              }}>Start a project</button>
            </div>
          </div>
        </nav>
      </header>
      {contactOpen && <ContactModal onClose={() => setContactOpen(false)} />}
    </>
  );
}
