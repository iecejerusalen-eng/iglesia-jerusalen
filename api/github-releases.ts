type Request = {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
};

type Response = {
  status: (code: number) => Response;
  json: (value: unknown) => void;
  setHeader: (key: string, value: string) => void;
};

interface GitHubAsset {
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
  assets: GitHubAsset[];
}

const DEFAULT_REPO = 'iecejerusalen-eng/jerusalen-control';
const REPO_PATTERN = /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/;
const SEMVER_PATTERN = /^v?(\d+)\.(\d+)\.(\d+)/;

function singleQuery(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

function parseSemver(tag: string): [number, number, number] | null {
  const match = SEMVER_PATTERN.exec(tag.trim());
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function compareSemverDesc(a: GitHubRelease, b: GitHubRelease): number {
  const aHasAssets = a.assets.length > 0 ? 1 : 0;
  const bHasAssets = b.assets.length > 0 ? 1 : 0;
  if (aHasAssets !== bHasAssets) {
    return bHasAssets - aHasAssets;
  }

  const av = parseSemver(a.tag_name);
  const bv = parseSemver(b.tag_name);
  if (av && bv) {
    if (av[0] !== bv[0]) return bv[0] - av[0];
    if (av[1] !== bv[1]) return bv[1] - av[1];
    if (av[2] !== bv[2]) return bv[2] - av[2];
  } else if (av && !bv) {
    return -1;
  } else if (!av && bv) {
    return 1;
  }

  const aTime = a.published_at ? Date.parse(a.published_at) : 0;
  const bTime = b.published_at ? Date.parse(b.published_at) : 0;
  return bTime - aTime;
}

async function fetchReleases(repo: string, token?: string): Promise<globalThis.Response> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'IglesiaJerusalen-Web/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return fetch(`https://api.github.com/repos/${repo}/releases?per_page=10`, {
    headers,
    signal: AbortSignal.timeout(8000),
  });
}

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Usa GET.' });
  }

  const rawRepo = singleQuery(req.query?.repo).trim();
  const repo = rawRepo || DEFAULT_REPO;
  if (!REPO_PATTERN.test(repo)) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).json({ error: 'Repositorio inválido. Usa usuario/repositorio.' });
  }

  const forceRefresh = singleQuery(req.query?.refresh) === '1';

  try {
    const token = process.env.GITHUB_TOKEN?.trim();
    const isDefaultPublicRepo = repo.toLowerCase() === DEFAULT_REPO.toLowerCase();

    // Evita un intento 401 innecesario cuando GITHUB_TOKEN en Vercel está vencido y el repo es público.
    let upstream = isDefaultPublicRepo
      ? await fetchReleases(repo)
      : token
        ? await fetchReleases(repo, token)
        : await fetchReleases(repo);

    if (isDefaultPublicRepo && token && !upstream.ok && (upstream.status === 403 || upstream.status === 404)) {
      upstream = await fetchReleases(repo, token);
    } else if (!isDefaultPublicRepo && token && !upstream.ok && (upstream.status === 401 || upstream.status === 403)) {
      upstream = await fetchReleases(repo);
    }

    if (!upstream.ok) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(upstream.status).json({
        error:
          upstream.status === 404
            ? `Repositorio "${repo}" no encontrado o privado.`
            : upstream.status === 403
              ? 'Límite temporal de consultas de GitHub API alcanzado.'
              : `GitHub respondió HTTP ${upstream.status}.`,
        repo,
        releases: [],
      });
    }

    const channel = singleQuery(req.query?.channel).trim().toLowerCase();
    const data = (await upstream.json()) as GitHubRelease[];
    const releases = (Array.isArray(data) ? data : [])
      .filter((r) => !r.draft)
      .filter((r) => (channel === 'stable' ? !r.prerelease : true))
      .sort(compareSemverDesc);

    res.setHeader(
      'Cache-Control',
      forceRefresh
        ? 'no-store'
        : 'public, s-maxage=120, stale-while-revalidate=600'
    );
    return res.status(200).json({ repo, channel: channel || 'all', releases });
  } catch (err) {
    console.error('Error consultando GitHub Releases', repo, err);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({
      error: 'No se pudo consultar GitHub Releases desde el servidor.',
      repo,
      releases: [],
    });
  }
}
