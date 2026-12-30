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
    <div className="min-h-screen bg-layout text-base">
      <LandingHeader isAuthenticated={isAuthenticated} />
      <main>
        <LandingHero isAuthenticated={isAuthenticated} />
        <LandingShowcase />
        <LandingFeatures />
        <LandingSdkSection />
        <LandingWorkflow isAuthenticated={isAuthenticated} />
      </main>
      <LandingFooter />
    </div>
  );
}
