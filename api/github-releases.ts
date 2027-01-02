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

function singleQuery(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Usa GET.' });
  }

  const rawRepo = singleQuery(req.query?.repo).trim();
  const repo = rawRepo || DEFAULT_REPO;
  if (!REPO_PATTERN.test(repo)) {
    return res.status(400).json({ error: 'Repositorio inválido. Usa usuario/repositorio.' });
  }

  const forceRefresh = singleQuery(req.query?.refresh) === '1';
  res.setHeader(
    'Cache-Control',
    forceRefresh
      ? 'no-store'
      : 'public, s-maxage=120, stale-while-revalidate=600'
  );

  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'IglesiaJerusalen-Web/1.0',
    };
    const token = process.env.GITHUB_TOKEN?.trim();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const upstream = await fetch(
      `https://api.github.com/repos/${repo}/releases?per_page=6`,
      {
        headers,
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!upstream.ok) {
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

    const data = (await upstream.json()) as GitHubRelease[];
    const releases = Array.isArray(data) ? data.filter((r) => !r.draft) : [];
    return res.status(200).json({ repo, releases });
  } catch (err) {
    console.error('Error consultando GitHub Releases', repo, err);
    return res.status(502).json({
      error: 'No se pudo consultar GitHub Releases desde el servidor.',
      repo,
      releases: [],
    });
  }
}
