import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';

function playlistApiPlugin(): Plugin {
  return {
    name: 'playlist-api-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url && req.url.startsWith('/api/playlist/')) {
          const playlistId = req.url.replace('/api/playlist/', '').split('?')[0];
          if (!playlistId) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Missing playlist ID' }));
            return;
          }

          try {
            const ytRes = await fetch(`https://www.youtube.com/playlist?list=${playlistId}`, {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept-Language': 'ar,en;q=0.9',
                'Cookie': 'CONSENT=YES+1'
              }
            });
            const html = await ytRes.text();
            const match = html.match(/ytInitialData\s*=\s*({.+?});<\/script>/);
            if (match) {
              const data = JSON.parse(match[1]);
              const items: Array<{ id: string; title: string; thumbnail: string }> = [];
              function scan(obj: any) {
                if (!obj || typeof obj !== 'object') return;
                if (obj.lockupViewModel && obj.lockupViewModel.contentId) {
                  const id = obj.lockupViewModel.contentId;
                  const title = obj.lockupViewModel.metadata?.lockupMetadataViewModel?.title?.content || 'حلقة';
                  items.push({ id, title, thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg` });
                }
                for (const k in obj) {
                  scan(obj[k]);
                }
              }
              scan(data);
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ episodes: items }));
              return;
            }
          } catch (e: any) {
            console.error('Failed to fetch playlist server-side:', e);
          }

          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Could not parse playlist' }));
          return;
        }
        next();
      });
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), playlistApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
