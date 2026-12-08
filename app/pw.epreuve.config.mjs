import base from './pw.local.config.mjs'
export default { ...base, webServer: { command: 'npx vite preview --port 4341 --strictPort', url: 'http://localhost:4341/', reuseExistingServer: true }, use: { ...base.use, baseURL: 'http://localhost:4341/' } }
