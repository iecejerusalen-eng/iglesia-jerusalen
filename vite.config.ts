/// <reference types="vitest" />
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'
import { readFileSync } from 'node:fs'
import { publicRoutePreloads } from './scripts/public-route-preloads'

// Keep the application shell and primary public route available offline.
// Other modules remain cached on first use by src/sw.ts.
function limitPrecache(entries: Array<{ url: string; revision: string | null; size: number }>) {
  type Chunk = { file: string; imports?: string[]; css?: string[]; assets?: string[]; isEntry?: boolean };
  const chunks = JSON.parse(readFileSync(path.resolve(__dirname, process.env.AUDIT_BUILD_DIR ?? 'dist', '.vite/manifest.json'), 'utf8')) as Record<string, Chunk>;
  const required = new Set<string>(['index.html']);
  const visited = new Set<string>();
  const includeChunk = (key: string) => {
    if (visited.has(key)) return;
    visited.add(key);
    const chunk = chunks[key];
    if (!chunk) return;
    [chunk.file, ...(chunk.css ?? []), ...(chunk.assets ?? [])].forEach((file) => required.add(file));
    (chunk.imports ?? []).forEach(includeChunk);
  };
  Object.entries(chunks).forEach(([key, chunk]) => {
    if (chunk.isEntry || key.endsWith('/PublicLayout.tsx') || key.endsWith('/Home.tsx') || key.endsWith('/GlobalContextMenu.tsx')) includeChunk(key);
  });
  const shellAssets = /(?:^|\/)(?:emblema-iglesia-jerusalen-|logo-iglesia-jerusalen-horizontal-|Fachada Iglesia Jerusalén v03-).+|\.woff2$/;
  return {
    manifest: entries.filter((entry) => required.has(entry.url) || shellAssets.test(entry.url)),
    warnings: [],
  };
}

// https://vite.dev/config/
export default defineConfig({
  server: {
    watch: { ignored: ['**/LOCAL/**'] },
    hmr: process.env.PLAYWRIGHT_E2E === '1' ? false : undefined,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
    // Node 25+ Web Storage shadows jsdom's browser storage in Vitest workers.
    execArgv: Number(process.versions.node.split('.')[0]) >= 25 ? ['--no-experimental-webstorage'] : [],
    exclude: ['node_modules', 'dist', '.idea', '.git', '.cache', 'e2e/**', 'scratch/**', 'LOCAL/**', '.worktrees/**'],
  },
  plugins: [
    react(),
    tailwindcss(),
    publicRoutePreloads(),
    VitePWA({ 
      strategies: 'injectManifest',
      injectRegister: false,
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      injectManifest: {
        maximumFileSizeToCacheInBytes: 8_000_000,
        manifestTransforms: [limitPrecache],
        globPatterns: [
          '**/*.{js,css,html,woff2}',
          '**/assets/emblema-iglesia-jerusalen-*.svg',
          '**/assets/logo-iglesia-jerusalen-horizontal-*.svg',
          '**/assets/Fachada Iglesia Jerusalén v03-*.webp',
        ],
        globIgnores: [
          '**/juegos/**',
          // Los recursos educativos pesados se cachean bajo demanda por el
          // runtime CacheFirst del service worker, no durante la instalación.
          '**/documentos/**',
          '**/images/games/**',
          '**/images/bible/**',
          '**/images/historia/**',
          '**/images/galeria-2026/**',
          '**/assets/encyclopedia/**',
          // El panel administrativo se carga con lazy routes y no debe
          // instalarse en el dispositivo de cada visitante público.
          '**/assets/*Manager-*.js',
          '**/assets/Admin*.js',
          '**/assets/*Dashboard*.js',
          '**/assets/*Editor*.js',
          '**/assets/*Control*.js',
          '**/assets/*Planner*.js',
          '**/assets/ProductionBoard-*.js',
          '**/assets/IdeasBoard-*.js',
          '**/assets/*Kiosk*.js',
          '**/assets/*Settings*.js',
          '**/assets/*Builder*.js',
          '**/assets/*Gradebook*.js',
          '**/assets/*Vault*.js',
          '**/assets/*Workspace*.js',
          '**/assets/*Academic*.js',
          '**/assets/*Analytics*.js',
          '**/assets/*Campaigns*.js',
          '**/assets/*Groups*.js',
          '**/assets/*Operations*.js',
          '**/assets/*Production*.js',
          '**/assets/*Strategy*.js',
          // Módulos grandes y de carga diferida: se descargan cuando el visitante los abre.
          '**/assets/ChurchStage3D-*.js',
          '**/assets/BibleStudyHub-*.js',
          '**/assets/draco_decoder-*.js',
          '**/assets/draco_decoder-*.wasm',
          '**/draco/**',
          '**/SongViewer-*.js',
          '**/pdfEngine-*.js',
          '**/CertificatesManager-*.js',
          '**/TemplateList-*.js',
          '**/BatchGenerator-*.js',
          '**/SingleGeneratorForm-*.js',
          '**/FontManager-*.js',
          '**/maplibre-*.js',
          '**/emoji-mart-*.js',
          '**/tiptap-*.js',
          '**/charts-*.js',
          '**/jspdf*.js',
          '**/html2canvas*.js',
          '**/react-core-*.js',
        ],
      },
      manifest: {
        name: 'Iglesia del Evangelio Cuadrangular Jerusalén',
        short_name: 'Jerusalén',
        description: 'Plataforma oficial de la Iglesia del Evangelio Cuadrangular Jerusalén',
        theme_color: '#1E3A8A',
        background_color: '#F8FAFC',
        display: 'standalone',
        start_url: '/',
        id: '/',
        orientation: 'any',
        categories: ['religion', 'education', 'social'],
        icons: [
          { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: '/favicon.svg', sizes: '192x192', type: 'image/svg+xml', purpose: 'any maskable' },
          { src: '/favicon.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' }
        ],
        shortcuts: [
          { name: 'Planifica tu Visita', short_name: 'Visita', url: '/visita', description: 'Información para primeros visitantes' },
          { name: 'Eventos', short_name: 'Eventos', url: '/eventos', description: 'Ver próximos eventos' },
          { name: 'Sermones', short_name: 'Sermones', url: '/predicas', description: 'Escuchar sermones' },
          { name: 'Himnario', short_name: 'Himnario', url: '/recursos/alabanzas', description: 'Cancionero de la iglesia' }
        ]
      }
    })
  ],
  build: {
    manifest: true,
    rolldownOptions: {
      output: {
        strictExecutionOrder: true,
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [{
            name: 'icons',
            test: /lucide-react[\\/]dist[\\/]esm[\\/]icons[\\/]/,
            entriesAware: true,
            entriesAwareMergeThreshold: 12000,
          }],
        },
      },
    },
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    chunkSizeWarningLimit: 2000
  }
})
