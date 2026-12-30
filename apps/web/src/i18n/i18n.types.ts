import type alertVi from './locales/vi/alert.json';
import type apiKeyVi from './locales/vi/api-key.json';
import type authVi from './locales/vi/auth.json';
import type commonVi from './locales/vi/common.json';
import type dashboardVi from './locales/vi/dashboard.json';
import type incidentVi from './locales/vi/incident.json';
import type landingVi from './locales/vi/landing.json';
import type layoutVi from './locales/vi/layout.json';
import type monitorVi from './locales/vi/monitor.json';
import type projectVi from './locales/vi/project.json';
import type telemetryVi from './locales/vi/telemetry.json';
import type workspaceVi from './locales/vi/workspace.json';

export type I18nResources = {
  common: typeof commonVi;
  layout: typeof layoutVi;
  auth: typeof authVi;
  dashboard: typeof dashboardVi;
  workspace: typeof workspaceVi;
  project: typeof projectVi;
  apiKey: typeof apiKeyVi;
  monitor: typeof monitorVi;
  incident: typeof incidentVi;
  landing: typeof landingVi;
  alert: typeof alertVi;
  telemetry: typeof telemetryVi;
};

export type I18nNamespace = keyof I18nResources;

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: I18nResources;
  }
}
