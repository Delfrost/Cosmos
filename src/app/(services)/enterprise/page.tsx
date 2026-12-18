import ServicePage from '@/components/layout/ServicePage';
import { ErpWalkthrough } from '@/components/interactive/ServiceWalkthroughs';
import { services } from '@/lib/services';

export const metadata = { title: 'Enterprise & ERP | Kestro Studios', description: services.enterprise.introduction };

export default function EnterprisePage() {
  return <ServicePage service="enterprise"><ErpWalkthrough /></ServicePage>;
}
