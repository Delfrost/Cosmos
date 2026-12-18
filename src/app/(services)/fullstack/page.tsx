import ServicePage from '@/components/layout/ServicePage';
import { WebWalkthrough } from '@/components/interactive/ServiceWalkthroughs';
import { services } from '@/lib/services';

export const metadata = { title: 'Web & mobile development | Kestro Studios', description: services.fullstack.introduction };

export default function FullstackPage() {
  return <ServicePage service="fullstack"><WebWalkthrough /></ServicePage>;
}
