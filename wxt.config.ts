import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-vue'],
  vite: () => ({
    plugins: [
      tailwindcss(),
    ],
  }),
  manifest: {
    name: 'PgAdmin Query Guardian',
    description: 'Protects against accidental destructive SQL queries in PgAdmin',
    version: '1.0.0',
    permissions: ['activeTab', 'storage'],
    
    // ✅ SUPPORTS ALL PORTS - works on any localhost/127.0.0.1 port
    // Also works on remote PgAdmin instances
    host_permissions: [
      '*://localhost/*',      // localhost:5050, localhost:8080, etc.
      '*://127.0.0.1/*',      // 127.0.0.1:5050, 127.0.0.1:3000, etc.
      '*://*.local/*',        // pgadmin.local, db.local, etc.
      'http://*/*',           // Any HTTP site (optional - for remote PgAdmin)
      'https://*/*',          // Any HTTPS site (optional - for remote PgAdmin)
    ],
  },
});