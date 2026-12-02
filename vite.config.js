import { defineConfig } from 'vite';

// GitHub Pages publica este repositório em /LifeOS/.
// Em outros provedores, a aplicação continua usando a raiz.
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/LifeOS/' : '/',
});
