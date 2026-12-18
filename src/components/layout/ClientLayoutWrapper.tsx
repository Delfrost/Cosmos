'use client';

import { usePathname } from 'next/navigation';
import { MotionConfig } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';

export default function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const area = pathname.split('/')[1];
  const privateArea = ['admin', 'portal', 'client'].includes(area);
  const signIn = pathname === '/admin/login' || pathname === '/client/login';

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main-content">Skip to content</a>
      {privateArea ? <div id="main-content" className={signIn ? undefined : 'workspace min-h-screen'} tabIndex={-1}>{children}</div> : (
        <>
          <Navbar />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <Footer />
        </>
      )}
    </MotionConfig>
  );
}
