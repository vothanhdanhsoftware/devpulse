import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AuthMeResponse,
  AuthSessionResponse,
  WorkspaceMembershipSummary,
} from '@devpulse/shared-types';
import type { LoginInput, RegisterInput } from '@devpulse/shared-validation';
import {
  getMeApi,
  loginApi,
  logoutApi,
  refreshSessionApi,
  registerApi,
  registerSessionExpiredHandler,
} from '../apis';
import { QUERY_KEYS, STORAGE_KEYS } from '../configs';
import { pickInitialWorkspaceId } from '../utils/workspace-storage.utils';
import type { AuthContextValue } from './auth.store.types';

const EMPTY_WORKSPACES: WorkspaceMembershipSummary[] = [];

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function fetchInitialAuthSession(): Promise<AuthMeResponse | null> {
  try {
    const existingToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    if (existingToken) {
      return await getMeApi();
    }

    const refreshed = await refreshSessionApi();
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, refreshed.accessToken);
    return {
      user: refreshed.user,
      workspaces: refreshed.workspaces,
    };
  } catch {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.WORKSPACE_ID);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [currentWorkspaceId, setCurrentWorkspaceId] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEYS.WORKSPACE_ID),
  );

  const authMeQuery = useQuery<AuthMeResponse | null>({
    queryKey: QUERY_KEYS.authMe,
    queryFn: fetchInitialAuthSession,
    staleTime: 5 * 60_000,
    retry: false,
  });

  const user = authMeQuery.data?.user ?? null;
  const workspaces = authMeQuery.data?.workspaces ?? EMPTY_WORKSPACES;

  const syncSelectedWorkspace = useCallback(
    (nextWorkspaces: WorkspaceMembershipSummary[]) => {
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

  useEffect(() => {
    if (!authMeQuery.isPending) {
      syncSelectedWorkspace(workspaces);
    }
  }, [authMeQuery.isPending, workspaces, syncSelectedWorkspace]);

  const clearSessionCache = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.WORKSPACE_ID);
    setCurrentWorkspaceId(null);
    qc.removeQueries({
      predicate: (query) => query.queryKey[0] !== QUERY_KEYS.authMe[0],
    });
    qc.setQueryData<AuthMeResponse | null>(QUERY_KEYS.authMe, null);
  }, [qc]);

  useEffect(() => {
    registerSessionExpiredHandler(clearSessionCache);
    return () => registerSessionExpiredHandler(null);
  }, [clearSessionCache]);

  const applyAuthenticatedSession = useCallback(
    (session: AuthSessionResponse) => {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.accessToken);
      syncSelectedWorkspace(session.workspaces);
      qc.setQueryData<AuthMeResponse | null>(QUERY_KEYS.authMe, {
        user: session.user,
        workspaces: session.workspaces,
      });
    },
    [qc, syncSelectedWorkspace],
  );

  const loginMutation = useMutation({
    mutationFn: (input: LoginInput) => loginApi(input),
    onSuccess: applyAuthenticatedSession,
  });

  const registerMutation = useMutation({
    mutationFn: (input: RegisterInput) => registerApi(input),
    onSuccess: applyAuthenticatedSession,
  });

  const logoutMutation = useMutation({
    mutationFn: () => logoutApi(),
    onSettled: clearSessionCache,
  });

  const login = useCallback(
    async (input: LoginInput) => {
      await loginMutation.mutateAsync(input);
    },
    [loginMutation],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      await registerMutation.mutateAsync(input);
    },
    [registerMutation],
  );

  const logout = useCallback(async () => {
    await logoutMutation.mutateAsync();
  }, [logoutMutation]);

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
    await qc.invalidateQueries({ queryKey: QUERY_KEYS.authMe });
  }, [qc]);

  const currentWorkspace = useMemo(
    () => workspaces.find((ws) => ws.id === currentWorkspaceId) ?? workspaces[0] ?? null,
    [workspaces, currentWorkspaceId],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      workspaces,
      currentWorkspace,
      isLoading: authMeQuery.isPending,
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
      authMeQuery.isPending,
      login,
      register,
      logout,
      selectWorkspace,
      refreshAccount,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
