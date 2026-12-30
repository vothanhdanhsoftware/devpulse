import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { I18nResources } from './i18n.types';
import { DEFAULT_LOCALE, getCurrentLocale } from './locale';
import alertEn from './locales/en/alert.json';
import apiKeyEn from './locales/en/api-key.json';
import authEn from './locales/en/auth.json';
import commonEn from './locales/en/common.json';
import dashboardEn from './locales/en/dashboard.json';
import incidentEn from './locales/en/incident.json';
import landingEn from './locales/en/landing.json';
import layoutEn from './locales/en/layout.json';
import monitorEn from './locales/en/monitor.json';
import projectEn from './locales/en/project.json';
import telemetryEn from './locales/en/telemetry.json';
import workspaceEn from './locales/en/workspace.json';
import alertVi from './locales/vi/alert.json';
import apiKeyVi from './locales/vi/api-key.json';
import authVi from './locales/vi/auth.json';
import commonVi from './locales/vi/common.json';
import dashboardVi from './locales/vi/dashboard.json';
import incidentVi from './locales/vi/incident.json';
import landingVi from './locales/vi/landing.json';
import layoutVi from './locales/vi/layout.json';
import monitorVi from './locales/vi/monitor.json';
import projectVi from './locales/vi/project.json';
import telemetryVi from './locales/vi/telemetry.json';
import workspaceVi from './locales/vi/workspace.json';

const viResources: I18nResources = {
  common: commonVi,
  layout: layoutVi,
  auth: authVi,
  dashboard: dashboardVi,
  workspace: workspaceVi,
  project: projectVi,
  apiKey: apiKeyVi,
  monitor: monitorVi,
  incident: incidentVi,
  landing: landingVi,
  alert: alertVi,
  telemetry: telemetryVi,
};

/** Ràng kiểu chặt: thiếu bất kỳ key lồng nhau nào ở `en/*.json` so với `vi/*.json` sẽ báo lỗi biên dịch. */
const enResources: I18nResources = {
  common: commonEn,
  layout: layoutEn,
  auth: authEn,
  dashboard: dashboardEn,
  workspace: workspaceEn,
  project: projectEn,
  apiKey: apiKeyEn,
  monitor: monitorEn,
  incident: incidentEn,
  landing: landingEn,
  alert: alertEn,
  telemetry: telemetryEn,
};

void i18n.use(initReactI18next).init({
  resources: {
    vi: viResources,
    en: enResources,
  },
  lng: getCurrentLocale(),
  fallbackLng: DEFAULT_LOCALE,
  defaultNS: 'common',
  ns: [
    'common',
    'layout',
    'auth',
    'dashboard',
    'workspace',
    'project',
    'apiKey',
    'monitor',
    'incident',
    'landing',
    'alert',
    'telemetry',
  ],
  interpolation: {
    escapeValue: false,
  },
});

export { i18n };
