import type {
  AuthUserSummary,
  WorkspaceMembershipSummary,
} from '@devpulse/shared-types';
import type { LoginInput, RegisterInput } from '@devpulse/shared-validation';

export interface AuthContextValue {
  user: AuthUserSummary | null;
  workspaces: WorkspaceMembershipSummary[];
  currentWorkspace: WorkspaceMembershipSummary | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  selectWorkspace: (workspaceId: string) => void;
  refreshAccount: () => Promise<void>;
}
