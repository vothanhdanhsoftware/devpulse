const path = require('node:path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    path.resolve(__dirname, 'index.html'),
    path.resolve(__dirname, 'src/**/*.{ts,tsx}'),
  ],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        primary: 'var(--dp-color-primary)',
        success: 'var(--dp-color-success)',
        warning: 'var(--dp-color-warning)',
        error: 'var(--dp-color-error)',
        info: 'var(--dp-color-info)',
        base: 'var(--dp-color-text)',
        secondary: 'var(--dp-color-text-secondary)',
        muted: 'var(--dp-color-text-muted)',
        subtle: 'var(--dp-color-text-subtle)',
        inverse: 'var(--dp-color-text-inverse)',
        layout: 'var(--dp-color-bg-layout)',
        surface: 'var(--dp-color-bg-container)',
        sider: 'var(--dp-color-bg-sider)',
        'auth-from': 'var(--dp-color-auth-from)',
        'auth-to': 'var(--dp-color-auth-to)',
        border: 'var(--dp-color-border)',
        'brand-accent': 'var(--dp-color-brand-accent)',
      },
      boxShadow: {
        auth: '0 20px 40px rgba(0, 0, 0, 0.25)',
      },
    },
  },
  plugins: [],
};
