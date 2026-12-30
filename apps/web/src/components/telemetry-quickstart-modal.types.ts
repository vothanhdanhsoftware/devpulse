export type QuickstartLanguage = 'nestjs' | 'express' | 'python' | 'go' | 'php' | 'curl';

export interface TelemetryQuickstartModalProps {
  open: boolean;
  apiKey?: string;
  onClose: () => void;
}
