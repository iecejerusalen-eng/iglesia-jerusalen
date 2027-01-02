import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Home,
  KeyRound,
  Monitor,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface GitHubAsset {
  name: string;
  browser_download_url: string;
  size: number;
}

interface GitHubRelease {
  tag_name: string;
  name?: string;
  published_at?: string;
  body?: string;
  html_url: string;
  assets: GitHubAsset[];
}

const GITHUB_REPO = 'iecejerusalen-eng/jerusalen-control';
const RELEASES_PAGE_URL = `https://github.com/${GITHUB_REPO}/releases`;
const LATEST_RELEASE_API = `/api/github-releases?repo=${encodeURIComponent(GITHUB_REPO)}`;

function formatSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso?: string): string {
  if (!iso) return '';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('es-EC', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

const FEATURES = [
  {
    icon: Monitor,
    title: 'Control remoto P2P y Tailscale',
    description:
      'Captura y controla equipos de cabina desde LAN o Tailscale con transporte binario JPEG de baja latencia.',
  },
  {
    icon: Radio,
    title: 'Puente Broadcast OBS y ProPresenter',
    description:
      'Envía letras, versículos, alertas y temporizadores en tiempo real por SSE y genera código QR para escenario.',
  },
  {
    icon: Home,
    title: 'Home Assistant integrado',
    description:
      'Controla luces del altar, auditorio, aire acondicionado y escenas de culto desde una sola ventana.',
  },
  {
    icon: KeyRound,
    title: 'Bóveda de Windows',
    description:
      'Almacena contraseñas y tokens cifrados mediante Windows Credential Manager con auto-carga al iniciar.',
  },
  {
    icon: Sparkles,
    title: 'Acabado nativo Acrylic / Mica',
    description:
      'Interfaz en Rust + Tauri v2 con transparencia real de Windows 11, barra personalizada y bajo consumo de RAM.',
  },
  {
    icon: RefreshCw,
    title: 'Actualización automática',
    description:
      'Comprueba nuevas versiones en GitHub Releases al abrir la aplicación y permite descargarlas e instalarlas con un clic.',
  },
];

export default function AppsPage() {
  const [release, setRelease] = useState<GitHubRelease | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [downloadingAuto, setDownloadingAuto] = useState(false);

  useEffect(() => {
    let active = true;
    const loadRelease = async () => {
      try {
        const res = await fetch(LATEST_RELEASE_API, {
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (!res.ok) {
          if (active) {
            setStatusMessage(
              res.status === 404
                ? 'La primera publicación en GitHub Releases aún está en preparación.'
                : `No se pudo consultar la última versión (HTTP ${res.status}).`
            );
          }
          return;
        }
        const payload = (await res.json()) as {
          releases?: GitHubRelease[];
          error?: string;
        };
        const list = Array.isArray(payload.releases) ? payload.releases : [];
        const latest = list.find((r) => !(r as { prerelease?: boolean }).prerelease) ?? list[0] ?? null;
        if (active) {
          setRelease(latest);
          if (!latest) {
            setStatusMessage(
              payload.error || 'La primera publicación en GitHub Releases aún está en preparación.'
            );
          }
        }
      } catch {
        if (active) {
          setStatusMessage('No se pudo conectar con GitHub Releases en este momento.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadRelease();
    return () => {
      active = false;
    };
  }, []);

  const exeAsset = release?.assets.find((a) => a.name.toLowerCase().endsWith('.exe'));
  const msiAsset = release?.assets.find((a) => a.name.toLowerCase().endsWith('.msi'));
  const apkAsset = release?.assets.find((a) => a.name.toLowerCase().endsWith('.apk'));
  const checksumAsset = release?.assets.find(
    (a) => a.name.toLowerCase() === 'sha256sums.txt'
  );
  const primaryAsset = exeAsset ?? msiAsset ?? null;

  const handleAutoDownload = async () => {
    setDownloadingAuto(true);
    try {
      let target = primaryAsset;
      if (!target) {
        const res = await fetch(LATEST_RELEASE_API, {
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (!res.ok) {
          setStatusMessage(`No se encontró un instalador listo en GitHub Releases (HTTP ${res.status}).`);
          return;
        }
        const payload = (await res.json()) as { releases?: GitHubRelease[] };
        const list = Array.isArray(payload.releases) ? payload.releases : [];
        const latest = list[0];
        target =
          latest?.assets.find((a) => a.name.toLowerCase().endsWith('.exe')) ??
          latest?.assets.find((a) => a.name.toLowerCase().endsWith('.msi')) ??
          null;
      }
      if (!target) {
        setStatusMessage('El último release aún no tiene un instalador .exe o .msi adjunto.');
        return;
      }
      const anchor = document.createElement('a');
      anchor.href = target.browser_download_url;
      anchor.download = target.name;
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setStatusMessage(`Descarga automática iniciada: ${target.name} (${formatSize(target.size)}).`);
    } catch {
      setStatusMessage('No se pudo iniciar la descarga automática desde GitHub Releases.');
    } finally {
      setDownloadingAuto(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Helmet>
        <title>Apps y Descargas | Iglesia Jerusalén</title>
        <meta
          name="description"
          content="Descarga Jerusalén Control para Windows: centro de comando nativo en Rust con OBS, ProPresenter, Tailscale, Home Assistant y actualización automática."
        />
      </Helmet>

      <div className="relative overflow-hidden py-14 sm:py-20">
        <div className="pointer-events-none absolute inset-x-0 -top-20 -z-0 h-96 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.12),transparent_42%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.1),transparent_38%)]" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Herramientas oficiales
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              Jerusalén Control
            </h1>
            <p className="mt-4 text-base text-slate-600 dark:text-slate-300 sm:text-lg">
              Centro de comando de escritorio construido en Rust y Tauri v2 para operar la cabina,
              equipos en red, pantallas de escenario y transmisión de Iglesia Jerusalén.
            </p>
          </div>

          <section className="mt-10 rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {apkAsset ? 'Windows 10 / 11 & Android' : 'Windows 10 / 11 (x64)'}
                  </span>
                  {release?.tag_name && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {release.tag_name}
                    </span>
                  )}
                </div>

                <h2 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">
                  {loading
                    ? 'Consultando la última versión disponible...'
                    : release
                      ? `Última versión publicada: ${release.name || release.tag_name}`
                      : 'Descarga directa desde GitHub Releases'}
                </h2>

                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {release?.published_at
                    ? `Publicada el ${formatDate(release.published_at)} · Actualización automática incluida en la app.`
                    : statusMessage ||
                      'Incluye instalador NSIS (.exe) e instalador empresarial Windows Installer (.msi).'}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={downloadingAuto || loading}
                  onClick={() => void handleAutoDownload()}
                  className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-colors hover:bg-blue-700 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  {downloadingAuto
                    ? 'Iniciando descarga...'
                    : primaryAsset
                      ? `Descargar automáticamente (${release?.tag_name ?? 'última'})`
                      : 'Descargar automáticamente'}
                </button>

                {exeAsset && (
                  <a
                    href={exeAsset.browser_download_url}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
                  >
                    <Download className="h-4 w-4" />
                    .exe ({formatSize(exeAsset.size)})
                  </a>
                )}

                {msiAsset && (
                  <a
                    href={msiAsset.browser_download_url}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
                  >
                    <Download className="h-4 w-4" />
                    .msi ({formatSize(msiAsset.size)})
                  </a>
                )}

                {apkAsset && (
                  <a
                    href={apkAsset.browser_download_url}
                    className="inline-flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                  >
                    <Download className="h-4 w-4" />
                    Android .apk ({formatSize(apkAsset.size)})
                  </a>
                )}

                {checksumAsset && (
                  <a
                    href={checksumAsset.browser_download_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-3 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    SHA-256
                  </a>
                )}

                <a
                  href={`https://github.com/${GITHUB_REPO}/attestations`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-violet-500/25 bg-violet-500/10 px-3.5 py-3 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-500/20 dark:text-violet-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  SLSA Provenance
                </a>

                <a
                  href={release?.html_url ?? RELEASES_PAGE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-transparent px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
                >
                  Ver notas de versión
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {release?.body && (
              <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-white/10">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  Novedades de {release.tag_name}
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">
                  {release.body}
                </p>
              </div>
            )}
          </section>

          <section className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-3xl border border-white/70 bg-white/75 p-6 shadow-md backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/60"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
}
