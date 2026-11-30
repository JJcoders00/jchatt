import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'apk-mime-type',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url && (req.url.endsWith('.apk') || req.url.includes('jchatt.apk'))) {
            const apkFile = path.resolve(__dirname, 'public/jchatt.apk');
            if (fs.existsSync(apkFile)) {
              const stat = fs.statSync(apkFile);
              res.writeHead(200, {
                'Content-Type': 'application/vnd.android.package-archive',
                'Content-Disposition': 'attachment; filename="jchatt.apk"',
                'Content-Length': stat.size
              });
              fs.createReadStream(apkFile).pipe(res);
              return;
            }
          }
          next();
        });
      }
    }
  ],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/ws': {
        target: 'ws://127.0.0.1:5174',
        ws: true,
        changeOrigin: true
      },
      '/api': {
        target: 'http://127.0.0.1:5174',
        changeOrigin: true
      }
    },
    watch: {
      ignored: ['**/android/**', '**/dist/**']
    }
  }
})
