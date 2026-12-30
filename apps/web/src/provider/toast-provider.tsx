import type { ReactElement } from 'react';
import { Toaster } from 'sonner';
import type { ToastProviderProps } from './toast-provider.types';

export function ToastProvider({ children }: ToastProviderProps): ReactElement {
  return (
    <>
      {children}
      <Toaster richColors expand closeButton position="top-right" theme="light" />
    </>
  );
}
