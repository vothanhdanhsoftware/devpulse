import type { authVi } from '../vi/auth';

export const authEn: Record<keyof typeof authVi, string> = {
  'auth.login.title': 'Sign in',
  'auth.login.subtitle': 'Access your application monitoring dashboard',
  'auth.login.submit': 'Sign in',
  'auth.login.success': 'Signed in successfully',
  'auth.login.failed': 'Sign in failed',
  'auth.login.noAccount': "Don't have an account?",
  'auth.login.registerLink': 'Create free account',

  'auth.register.title': 'Create DevPulse account',
  'auth.register.subtitle': 'Set up your first monitoring workspace in 30 seconds',
  'auth.register.submit': 'Sign up & open Dashboard',
  'auth.register.success': 'Account and workspace created!',
  'auth.register.failed': 'Registration failed',
  'auth.register.hasAccount': 'Already have an account?',
  'auth.register.loginLink': 'Sign in',

  'auth.field.fullName': 'Full name',
  'auth.field.fullNamePlaceholder': 'Jane Doe',
  'auth.field.fullNameRequired': 'Please enter your full name',
  'auth.field.fullNameMin': 'Full name must be at least 2 characters',
  'auth.field.email': 'Email',
  'auth.field.emailPlaceholder': 'you@company.com',
  'auth.field.emailRequired': 'Please enter your email',
  'auth.field.emailInvalid': 'Invalid email address',
  'auth.field.password': 'Password',
  'auth.field.passwordRequired': 'Please enter your password',
  'auth.field.passwordMin': 'Password must be at least 8 characters',
  'auth.field.passwordMinPlaceholder': 'At least 8 characters',
  'auth.field.workspaceOptional': 'First workspace name (optional)',
  'auth.field.workspacePlaceholder': 'e.g. Smart HACCP Team',
};
