import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  AuthUserSummary,
  WorkspaceMembershipSummary,
} from '@devpulse/shared-types';
import type { LoginInput, RegisterInput } from '@devpulse/shared-validation';
import {
  registerSessionExpiredHandler,
  STORAGE_KEYS,
} from '../../../lib/api-client';
import {
  getMeApi,
  loginApi,
  logoutApi,
  refreshSessionApi,
  registerApi,
} from '../api/auth.api';
import type { AuthContextValue } from '../types/auth-context.types';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function pickInitialWorkspaceId(
  workspaces: WorkspaceMembershipSummary[],
): string | null {
  if (workspaces.length === 0) {
    return null;
  }
  const saved = localStorage.getItem(STORAGE_KEYS.WORKSPACE_ID);
  if (saved && workspaces.some((ws) => ws.id === saved)) {
    return saved;
  }
  return workspaces[0].id;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceMembershipSummary[]>([]);
  const [currentWorkspaceId, setCurrentWorkspaceId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applyAccountState = useCallback(
    (nextUser: AuthUserSummary, nextWorkspaces: WorkspaceMembershipSummary[]) => {
      setUser(nextUser);
      setWorkspaces(nextWorkspaces);
      const selectedId = pickInitialWorkspaceId(nextWorkspaces);
      setCurrentWorkspaceId(selectedId);
      if (selectedId) {
        localStorage.setItem(STORAGE_KEYS.WORKSPACE_ID, selectedId);
      } else {
        localStorage.removeItem(STORAGE_KEYS.WORKSPACE_ID);
      }
    },
    [],
  );

  const clearState = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.WORKSPACE_ID);
    setUser(null);
    setWorkspaces([]);
    setCurrentWorkspaceId(null);
  }, []);

  useEffect(() => {
    registerSessionExpiredHandler(clearState);
    return () => registerSessionExpiredHandler(null);
  }, [clearState]);

  useEffect(() => {
    let isMounted = true;

    async function bootstrap() {
      try {
        const existingToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
        if (existingToken) {
          const me = await getMeApi();
          if (isMounted) {
            applyAccountState(me.user, me.workspaces);
          }
          return;
        }

        const refreshed = await refreshSessionApi();
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, refreshed.accessToken);
        if (isMounted) {
          applyAccountState(refreshed.user, refreshed.workspaces);
        }
      } catch {
        if (isMounted) {
          clearState();
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void bootstrap();

    return () => {
      isMounted = false;
    };
  }, [applyAccountState, clearState]);

  const login = useCallback(
    async (input: LoginInput) => {
      const session = await loginApi(input);
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.accessToken);
      applyAccountState(session.user, session.workspaces);
    },
    [applyAccountState],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const session = await registerApi(input);
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.accessToken);
      applyAccountState(session.user, session.workspaces);
    },
    [applyAccountState],
  );

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } finally {
      clearState();
    }
  }, [clearState]);

  const selectWorkspace = useCallback(
    (workspaceId: string) => {
      if (workspaces.some((ws) => ws.id === workspaceId)) {
        setCurrentWorkspaceId(workspaceId);
        localStorage.setItem(STORAGE_KEYS.WORKSPACE_ID, workspaceId);
      }
    },
    [workspaces],
  );

  const refreshAccount = useCallback(async () => {
    const me = await getMeApi();
    applyAccountState(me.user, me.workspaces);
  }, [applyAccountState]);

  const currentWorkspace = useMemo(
    () => workspaces.find((ws) => ws.id === currentWorkspaceId) ?? workspaces[0] ?? null,
    [workspaces, currentWorkspaceId],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      workspaces,
      currentWorkspace,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      selectWorkspace,
      refreshAccount,
    }),
    [
      user,
      workspaces,
      currentWorkspace,
      isLoading,
      login,
      register,
      logout,
      selectWorkspace,
      refreshAccount,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
