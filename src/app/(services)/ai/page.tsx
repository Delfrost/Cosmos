import ServicePage from '@/components/layout/ServicePage';
import { AiWalkthrough } from '@/components/interactive/ServiceWalkthroughs';
import { services } from '@/lib/services';

export const metadata = { title: 'AI & automation | Kestro Studios', description: services.ai.introduction };

export default function AIPage() {
  return <ServicePage service="ai"><AiWalkthrough /></ServicePage>;
}
