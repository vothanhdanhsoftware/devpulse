import { AuthProvider } from './features/auth/hooks/auth-context';
import { AppRouter } from './routes/app-router';

export function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
