import { ArrowUp } from 'lucide-react';
import { BackTopButton } from '../../components/ui';
import { useAuth } from '../../hooks';
import {
  LandingFeatures,
  LandingFooter,
  LandingHeader,
  LandingHero,
  LandingSdkSection,
  LandingShowcase,
  LandingWorkflow,
} from './components';

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen overflow-x-clip bg-layout text-base">
      <LandingHeader isAuthenticated={isAuthenticated} />
      <main>
        <LandingHero isAuthenticated={isAuthenticated} />
        <LandingShowcase />
        <LandingFeatures />
        <LandingSdkSection />
        <LandingWorkflow isAuthenticated={isAuthenticated} />
      </main>
      <LandingFooter />
      <BackTopButton type="primary" visibilityHeight={300} icon={<ArrowUp size={16} />} />
    </div>
  );
}
