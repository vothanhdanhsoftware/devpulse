export type SdkSnippetTab = 'nestjs' | 'express' | 'http';

export type ShowcaseTab = 'dashboard' | 'monitors' | 'telemetry' | 'alerts';

export interface LandingAuthAwareProps {
  isAuthenticated: boolean;
}
