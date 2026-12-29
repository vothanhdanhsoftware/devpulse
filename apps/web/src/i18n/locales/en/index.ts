import { authEn } from './auth';
import { commonEn } from './common';
import { dashboardEn } from './dashboard';
import { layoutEn } from './layout';
import { workspaceEn } from './workspace';

export const en = {
  ...commonEn,
  ...layoutEn,
  ...authEn,
  ...dashboardEn,
  ...workspaceEn,
};
