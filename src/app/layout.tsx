import type { Metadata } from 'next';
import './globals.css';
import ClientLayoutWrapper from '@/components/layout/ClientLayoutWrapper';

const description = 'Kestro Studios builds games, AI workflows, web and mobile applications, and enterprise systems.';

export const metadata: Metadata = {
  title: 'Kestro Studios | Software engineering',
  description,
  openGraph: { title: 'Kestro Studios | Software engineering', description, type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><ClientLayoutWrapper>{children}</ClientLayoutWrapper></body>
    </html>
  );
}
