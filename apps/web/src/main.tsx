import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { App } from './App';
import { applyThemeCssVariables, queryClient } from './configs';
import { ToastProvider } from './provider';
import { LocaleProvider } from './stores';
import './styles.css';

applyThemeCssVariables();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </LocaleProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
