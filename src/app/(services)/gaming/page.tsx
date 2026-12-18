import ServicePage from '@/components/layout/ServicePage';
import SpaceShooterGame from '@/components/interactive/SpaceShooterGame';
import { services } from '@/lib/services';

export const metadata = { title: 'Gaming & interactive | Kestro Studios', description: services.gaming.introduction };

export default function GamingPage() {
  return <ServicePage service="gaming"><SpaceShooterGame /></ServicePage>;
}
