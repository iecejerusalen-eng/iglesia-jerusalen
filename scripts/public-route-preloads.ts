import type { Plugin } from 'vite'

// Start fetching the public layout and home modules alongside the entry.
// The router still owns loading and rendering, including on private routes.
export function publicRoutePreloads(): Plugin {
  return {
    name: 'public-route-preloads',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const html = bundle['index.html']
        if (!html || html.type !== 'asset' || typeof html.source !== 'string') return
        const assets = Object.values(bundle).filter(item => item.type === 'asset')
        const small = assets.find(item => /(?:^|\/)Fachada Iglesia Jerusalén v03-480-[^/]+\.webp$/.test(item.fileName))?.fileName
        const medium = assets.find(item => /(?:^|\/)Fachada Iglesia Jerusalén v03-800-[^/]+\.webp$/.test(item.fileName))?.fileName
        const full = assets.find(item => /(?:^|\/)Fachada Iglesia Jerusalén v03-[^-/]+\.webp$/.test(item.fileName))?.fileName
        if (!small || !medium || !full) return
        const sourceSet = ['/' + encodeURI(small) + ' 480w', '/' + encodeURI(medium) + ' 800w', '/' + encodeURI(full) + ' 1448w'].join(', ')
        const script = `<script>if(location.pathname==='/'){const h=document.createElement('link');h.rel='preload';h.as='image';h.fetchPriority='high';h.imageSrcset=${JSON.stringify(sourceSet)};h.imageSizes='100vw';document.head.appendChild(h)}</script>`
        html.source = html.source.replace(/(<meta\s+name="viewport"[^>]+>)/i, tag => tag + script)
      },
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context) {
        const bundle = context.bundle
        if (!bundle) return
        const chunks = Object.values(bundle).filter(item => item.type === 'chunk')
        const fontPreloads = Object.values(bundle)
          .filter(item => item.type === 'asset' && /(?:^|\/)(?:inter|playfair-display)-latin-wght-normal-[^/]+\.woff2$/.test(item.fileName))
          .map(item => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/${item.fileName}">`)
          .join('')
        const find = (suffix: string) => chunks.find(chunk =>
          chunk.facadeModuleId?.replaceAll('\\', '/').endsWith(suffix))
        const layout = find('/src/layouts/PublicLayout.tsx')
        const home = find('/src/pages/public/Home.tsx')
        const admin = find('/src/routes/AdminRoutes.tsx')
        const adminLayout = find('/src/layouts/AdminLayout.tsx')
        const contextMenu = find('/src/components/common/GlobalContextMenu.tsx')
        if (!layout || !home) return

        const filesFor = (entry: typeof layout) => {
          const files = new Set<string>()
          const visited = new Set<string>()
          const collect = (file: string) => {
            if (visited.has(file)) return
            visited.add(file)
            const chunk = bundle[file]
            if (!chunk || chunk.type !== 'chunk' || chunk.isEntry) return
            files.add(chunk.fileName)
            const metadata = (chunk as typeof chunk & { viteMetadata?: { importedCss: Set<string> } }).viteMetadata
            metadata?.importedCss.forEach(css => files.add(css))
            chunk.imports.forEach(collect)
          }
          collect(entry.fileName)
          return [...files]
        }
        const layoutFiles = filesFor(layout)
        const homeFiles = filesFor(home).filter(file => !layoutFiles.includes(file))
        const adminFiles = [...new Set([...(admin ? filesFor(admin) : []), ...(adminLayout ? filesFor(adminLayout) : [])])]
        const sharedFiles = contextMenu ? filesFor(contextMenu) : []
        const script = `(()=>{const p=location.pathname;let files;if(/^\\/admin(\\/|$)/.test(p))files=${JSON.stringify(adminFiles)};else if(/^\\/lms(\\/|$)/.test(p))files=[];else files=${JSON.stringify(layoutFiles)}.concat(p==='/'?${JSON.stringify(homeFiles)}:[]);for(const f of new Set(${JSON.stringify(sharedFiles)}.concat(files))){const l=document.createElement('link');l.rel=f.endsWith('.css')?'preload':'modulepreload';if(f.endsWith('.css'))l.as='style';l.crossOrigin='anonymous';l.href='/'+f;document.head.appendChild(l)}})()`
        // Keep the character declaration within the first 1024 bytes.
        return html.replace(/(<meta\s+charset=["']?[^>]+>)/i, tag => `${tag}${fontPreloads}<script>${script}</script>`)
      },
    },
  }
}
