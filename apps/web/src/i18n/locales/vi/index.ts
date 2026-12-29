import { authVi } from './auth';
import { commonVi } from './common';
import { dashboardVi } from './dashboard';
import { layoutVi } from './layout';
import { workspaceVi } from './workspace';

export const vi = {
  ...commonVi,
  ...layoutVi,
  ...authVi,
  ...dashboardVi,
  ...workspaceVi,
} as const;
