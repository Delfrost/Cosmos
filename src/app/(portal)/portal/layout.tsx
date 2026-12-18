import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import SignOutButton from '@/components/layout/SignOutButton';

export default async function ClientPortalLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/client/login');

  return (
    <>
      <header className="workspace-header">
        <Link className="wordmark" href="/portal"><span className="studio-mark" aria-hidden="true" /> Client portal</Link>
        <div>
          <span className="workspace-email">{session.email}</span>
          <Link className="button-quiet" href="/contact">Contact</Link>
          <SignOutButton destination="/client/login" />
        </div>
      </header>
      <main className="workspace-main">{children}</main>
    </>
  );
}
