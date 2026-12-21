import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vercel serves /about from about/index.html and unknown paths from 404.html. This makes
// `vite preview` do the same, so local checks see what visitors get.
const staticHosting = {
  name: 'static-hosting-preview',
  configurePreviewServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [path, query] = req.url.split('?');
      if (!/\.\w+$/.test(path) && !path.endsWith('/')) req.url = `${path}/${query ? `?${query}` : ''}`;
      next();
    });
  },
};

export default defineConfig(({ command, isPreview }) => ({
  appType: command === 'serve' && !isPreview ? 'spa' : 'mpa',
  plugins: [react(), staticHosting],
}));
