import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FolderGit2,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';

interface GitHubReleaseAsset {
  id: number;
  name: string;
  size: number;
  download_count: number;
  browser_download_url: string;
}

interface GitHubRelease {
  id: number;
  tag_name: string;
  name: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  html_url: string;
  body: string | null;
  assets: GitHubReleaseAsset[];
}

const DEFAULT_REPO = 'iecejerusalen-eng/jerusalen-control';
const REPO_STORAGE_KEY = 'iglesia_apps_github_repo';
const REPO_PATTERN = /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/;

function formatMb(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateEs(iso: string | null): string {
  if (!iso) return 'Sin fecha';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'Sin fecha';
  return parsed.toLocaleDateString('es-EC', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatReleaseTitle(release: GitHubRelease): string {
  const rawName = (release.name ?? '').trim();
  const normalized = rawName.toLowerCase();
  if (normalized.includes('jerusalén control') || normalized.includes('jerusalen control')) {
    return rawName;
  }
  return `Jerusalén Control ${rawName || release.tag_name}`;
}

function readStoredRepo(): string {
  try {
    const saved = window.localStorage.getItem(REPO_STORAGE_KEY);
    if (saved && REPO_PATTERN.test(saved.trim())) return saved.trim();
  } catch {
    // Fallback al repositorio oficial por defecto
  }
  return DEFAULT_REPO;
}

export default function AppsHub() {
  const [repoInput, setRepoInput] = useState<string>(() => readStoredRepo());
  const [activeRepo, setActiveRepo] = useState<string>(() => readStoredRepo());
  const [releases, setReleases] = useState<GitHubRelease[]>([]);
  const [channel, setChannel] = useState<'stable' | 'beta'>('stable');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [downloadingAuto, setDownloadingAuto] = useState<boolean>(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetchReleases = useCallback(async (repo: string, forceRefresh = false) => {
    const cleanRepo = repo.trim();
    if (!REPO_PATTERN.test(cleanRepo)) {
      setError('El formato del repositorio debe ser usuario/repositorio.');
      setReleases([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ repo: cleanRepo });
      if (forceRefresh) qs.set('refresh', '1');
      const response = await fetch(`/api/github-releases?${qs.toString()}`, {
        cache: forceRefresh ? 'no-store' : 'default',
      });

      const payload = (await response.json()) as {
        releases?: GitHubRelease[];
        error?: string;
      };

      if (!response.ok) {
        setReleases([]);
        setError(payload.error || `No se pudo consultar GitHub Releases (HTTP ${response.status}).`);
        return;
      }

      const published = Array.isArray(payload.releases)
        ? payload.releases.filter((r) => !r.draft)
        : [];
      setReleases(published);
      setLastCheckedAt(
        new Date().toLocaleTimeString('es-EC', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    } catch {
      setReleases([]);
      setError('No se pudo conectar con /api/github-releases.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchReleases(activeRepo);
  }, [activeRepo, fetchReleases]);

  const visibleReleases = useMemo(() => {
    return channel === 'stable' ? releases.filter((r) => !r.prerelease) : releases;
  }, [releases, channel]);

  const latestRelease = useMemo(() => {
    if (visibleReleases.length === 0) return null;
    return visibleReleases[0];
  }, [visibleReleases]);

  const previousReleases = useMemo(() => {
    if (!latestRelease) return [];
    return visibleReleases.filter((r) => r.id !== latestRelease.id).slice(0, 5);
  }, [latestRelease, visibleReleases]);

  const exeAsset = latestRelease?.assets.find((a) => a.name.toLowerCase().endsWith('.exe'));
  const msiAsset = latestRelease?.assets.find((a) => a.name.toLowerCase().endsWith('.msi'));
  const checksumAsset = latestRelease?.assets.find(
    (a) => a.name.toLowerCase() === 'sha256sums.txt'
  );
  const totalDownloads = useMemo(() => {
    return releases.reduce(
      (sum, rel) => sum + rel.assets.reduce((aSum, asset) => aSum + asset.download_count, 0),
      0
    );
  }, [releases]);

  const primaryAsset = exeAsset ?? msiAsset ?? null;

  const triggerBrowserDownload = (url: string, fileName: string) => {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const handleAutoDownload = async () => {
    setDownloadingAuto(true);
    setActionMessage(null);
    setError(null);
    try {
      let target = primaryAsset;
      if (!target) {
        const res = await fetch(
          `/api/github-releases?repo=${encodeURIComponent(activeRepo)}&refresh=1`,
          { cache: 'no-store' }
        );
        const payload = (await res.json()) as {
          releases?: GitHubRelease[];
          error?: string;
        };
        if (!res.ok) {
          setError(
            payload.error ||
              `No se encontró un instalador listo en ${activeRepo} (HTTP ${res.status}).`
          );
          return;
        }
        const list = Array.isArray(payload.releases) ? payload.releases : [];
        const latest = list.find((r) => !r.prerelease) ?? list[0] ?? null;
        if (latest) {
          setReleases(list);
          target =
            latest.assets.find((a) => a.name.toLowerCase().endsWith('.exe')) ??
            latest.assets.find((a) => a.name.toLowerCase().endsWith('.msi')) ??
            null;
        }
      }
      if (!target) {
        setError('El último release aún no tiene un instalador .exe o .msi adjunto.');
        return;
      }
      triggerBrowserDownload(target.browser_download_url, target.name);
      setActionMessage(`Descarga automática iniciada: ${target.name} (${formatMb(target.size)})`);
    } catch {
      setError('No se pudo iniciar la descarga automática desde GitHub Releases.');
    } finally {
      setDownloadingAuto(false);
    }
  };

  const handleCopyDownloadUrl = async () => {
    const url = primaryAsset?.browser_download_url ?? `https://github.com/${activeRepo}/releases/latest`;
    try {
      await navigator.clipboard.writeText(url);
      setActionMessage('Enlace directo de descarga copiado al portapapeles.');
    } catch {
      setError('No se pudo copiar el enlace al portapapeles.');
    }
  };

  const handleSaveRepo = (event: React.FormEvent) => {
    event.preventDefault();
    const clean = repoInput.trim();
    if (!REPO_PATTERN.test(clean)) {
      setError('Ingresa un repositorio válido en formato usuario/repositorio.');
      return;
    }
    try {
      window.localStorage.setItem(REPO_STORAGE_KEY, clean);
    } catch {
      // Ignorar si almacenamiento local está restringido
    }
    setActiveRepo(clean);
  };

  return (
    <div className="relative mx-auto max-w-6xl space-y-6 pb-10">
      <div className="pointer-events-none absolute inset-x-0 -top-20 -z-10 h-96 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.11),transparent_38%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.09),transparent_35%)]" />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            Sistema · Distribución
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Apps
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Descarga siempre la última versión de Jerusalén Control directamente desde GitHub Releases.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/apps"
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-700 backdrop-blur-xl transition-colors hover:bg-white dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Ver página pública /apps
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            disabled={loading}
            onClick={() => void fetchReleases(activeRepo, true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar desde GitHub
          </button>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex items-center gap-4 rounded-3xl border border-white/70 bg-white/70 p-5 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Monitor className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Última versión
            </p>
            <p className="mt-0.5 truncate font-mono text-lg font-bold text-slate-900 dark:text-white">
              {latestRelease ? latestRelease.tag_name : loading ? 'Consultando...' : 'Sin release'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-3xl border border-white/70 bg-white/70 p-5 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Download className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Descargas totales
            </p>
            <p className="mt-0.5 tabular-nums text-lg font-bold text-slate-900 dark:text-white">
              {totalDownloads}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-3xl border border-white/70 bg-white/70 p-5 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400">
            <FolderGit2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Repositorio conectado
            </p>
            <p className="mt-0.5 truncate font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
              {activeRepo}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-white/70 bg-white/70 p-6 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Windows 10 / 11 (x64)
              </span>
              {latestRelease && !latestRelease.prerelease && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Estable
                </span>
              )}
              {latestRelease?.prerelease && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-300">
                  Beta
                </span>
              )}
              <div className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/60 p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
                {(['stable', 'beta'] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    aria-pressed={channel === ch}
                    onClick={() => setChannel(ch)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                      channel === ch
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {ch === 'stable' ? 'Estable' : 'Beta'}
                  </button>
                ))}
              </div>
              {lastCheckedAt && (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Verificado a las {lastCheckedAt}
                </span>
              )}
            </div>

            <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
              {latestRelease ? formatReleaseTitle(latestRelease) : 'Jerusalén Control'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {latestRelease
                ? `Publicado el ${formatDateEs(latestRelease.published_at)}. Los enlaces descargan siempre la última versión subida a GitHub.`
                : error || 'Conecta el repositorio donde se publican los instaladores de GitHub Releases.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={downloadingAuto || loading}
              onClick={() => void handleAutoDownload()}
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              {downloadingAuto
                ? 'Iniciando descarga...'
                : primaryAsset
                  ? `Descargar automáticamente (${latestRelease?.tag_name ?? 'última'})`
                  : 'Descargar automáticamente'}
            </button>

            <button
              type="button"
              onClick={() => void handleCopyDownloadUrl()}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
            >
              <Copy className="h-4 w-4" />
              Copiar enlace
            </button>

            {exeAsset && (
              <a
                href={exeAsset.browser_download_url}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
              >
                <Download className="h-4 w-4" />
                .exe ({formatMb(exeAsset.size)})
              </a>
            )}

            {msiAsset && (
              <a
                href={msiAsset.browser_download_url}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
              >
                <Download className="h-4 w-4" />
                .msi ({formatMb(msiAsset.size)})
              </a>
            )}

            {checksumAsset && (
              <a
                href={checksumAsset.browser_download_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                SHA-256
              </a>
            )}

            <a
              href={`https://github.com/${activeRepo}/attestations`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-violet-500/25 bg-violet-500/10 px-3.5 py-2.5 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-500/20 dark:text-violet-300"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              SLSA Provenance
            </a>
          </div>
        </div>

        {actionMessage && (
          <p className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {actionMessage}
          </p>
        )}

        {latestRelease?.body && (
          <div className="mt-5 border-t border-slate-200/70 pt-4 dark:border-white/10">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
              Notas de la versión
            </p>
            <p className="mt-2 whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">
              {latestRelease.body}
            </p>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border border-white/70 bg-white/70 p-6 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            Conexión con GitHub
          </p>
          <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
            Repositorio fuente de Releases
          </h3>
          <form onSubmit={handleSaveRepo} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              aria-label="Repositorio GitHub de la app"
              value={repoInput}
              onChange={(e) => setRepoInput(e.target.value)}
              placeholder="iecejerusalen-eng/jerusalen-control"
              className="flex-1 rounded-xl border border-slate-300 bg-white/80 px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100"
            />
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
            >
              Conectar
            </button>
          </form>
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-slate-200/70 bg-slate-100/60 p-3 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
            <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
            <div>
              <p className="font-medium text-slate-800 dark:text-slate-200">
                Publicar una nueva versión
              </p>
              <p className="mt-0.5">
                Cada vez que subas un release con <code className="font-mono">.exe</code> y{' '}
                <code className="font-mono">.msi</code> usando <code className="font-mono">publicar-github.ps1</code>, esta
                página y la app de escritorio detectan la actualización automáticamente.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/70 bg-white/70 p-6 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            Historial
          </p>
          <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
            Versiones anteriores
          </h3>
          {previousReleases.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
              {loading ? 'Cargando historial...' : 'No hay versiones anteriores publicadas.'}
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200/70 dark:divide-white/10">
              {previousReleases.map((rel) => {
                const rollbackAsset =
                  rel.assets.find((a) => a.name.toLowerCase().endsWith('.exe')) ??
                  rel.assets.find((a) => a.name.toLowerCase().endsWith('.msi')) ??
                  null;
                return (
                  <li key={rel.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-slate-900 dark:text-white">
                        {rel.tag_name}
                      </span>
                      {rel.prerelease && (
                        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-300">
                          Beta
                        </span>
                      )}
                      <span className="text-slate-500 dark:text-slate-400">
                        {formatDateEs(rel.published_at)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      {rollbackAsset && (
                        <a
                          href={rollbackAsset.browser_download_url}
                          className="inline-flex items-center gap-1 font-medium text-emerald-600 hover:text-emerald-500 dark:text-emerald-400"
                        >
                          <Download className="h-3 w-3" />
                          Rollback
                        </a>
                      )}
                      <a
                        href={rel.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
                      >
                        Ver
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
