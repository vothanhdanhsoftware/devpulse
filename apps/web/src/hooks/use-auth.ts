import { useContext } from 'react';
import { AuthContext } from '../stores/auth.store';
import type { AuthContextValue } from '../stores/auth.store.types';

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
