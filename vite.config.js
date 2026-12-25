import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { portfolioConfig } from './src/data/config.js';
import { buildAgentJson, buildLlmsTxt, buildLlmsFullTxt } from './src/utils/agentExport.js';

function agentEndpointsPlugin() {
  const getFiles = () => ({
    'llms.txt': {
      content: buildLlmsTxt(portfolioConfig),
      contentType: 'text/plain; charset=utf-8'
    },
    'llms-full.txt': {
      content: buildLlmsFullTxt(portfolioConfig),
      contentType: 'text/markdown; charset=utf-8'
    },
    'agent.json': {
      content: JSON.stringify(buildAgentJson(portfolioConfig), null, 2),
      contentType: 'application/json; charset=utf-8'
    },
    '.well-known/agent.json': {
      content: JSON.stringify(buildAgentJson(portfolioConfig), null, 2),
      contentType: 'application/json; charset=utf-8'
    }
  });

  return {
    name: 'agent-endpoints-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url || '').split('?')[0].replace(/^\/+/, '');
        const files = getFiles();
        if (files[urlPath]) {
          res.setHeader('Content-Type', files[urlPath].contentType);
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.end(files[urlPath].content);
          return;
        }
        next();
      });
    },
    generateBundle() {
      const files = getFiles();
      for (const [fileName, fileData] of Object.entries(files)) {
        this.emitFile({
          type: 'asset',
          fileName,
          source: fileData.content
        });
      }
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), agentEndpointsPlugin()]
});
