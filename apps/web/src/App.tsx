import { AppRouter } from './routes/app-router';
import { AuthProvider } from './stores';

export function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
