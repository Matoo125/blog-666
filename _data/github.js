import { readFile } from "node:fs/promises";

// Facts about each project's public GitHub repo, fetched when the site builds
// and keyed by the "repo" value ("owner/name") in projects.json.
// A repo that can't be read is left out, so GitHub problems never fail a build.

const API = process.env.GITHUB_API_URL || "https://api.github.com";
const TIMEOUT_MS = 10_000;
const MIN_LANGUAGE_SHARE = 0.05;

async function get(path) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "eleventy-build"
  };
  // Optional: raises the rate limit from 60 to 1,000+ requests an hour
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const response = await fetch(`${API}/repos/${path}`, {
    headers,
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}`);
  return response.json();
}

function topLanguages(bytesByLanguage) {
  const entries = Object.entries(bytesByLanguage);
  const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  return entries
    .filter(([, bytes]) => bytes / total >= MIN_LANGUAGE_SHARE)
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({ name, percent: Math.round((bytes / total) * 100) }));
}

async function fetchRepo(name) {
  const [repo, languages, releases] = await Promise.all([
    get(name),
    get(`${name}/languages`),
    get(`${name}/releases?per_page=5`)
  ]);
  if (repo.private) throw new Error(`${name} is private`);

  const release = releases.find((item) => !item.draft);
  const license = repo.license?.spdx_id;

  return {
    url: repo.html_url,
    updated: repo.pushed_at,
    stars: repo.stargazers_count,
    license: license && license !== "NOASSERTION" ? license : null,
    languages: topLanguages(languages),
    release: release
      ? {
          name: release.name || release.tag_name,
          url: release.html_url,
          prerelease: release.prerelease
        }
      : null
  };
}

async function fetchAll() {
  const projects = JSON.parse(await readFile(new URL("./projects.json", import.meta.url), "utf8"));
  const names = [...new Set(projects.map((project) => project.repo).filter(Boolean))];
  const facts = {};

  await Promise.all(names.map(async (name) => {
    try {
      facts[name] = await fetchRepo(name);
    } catch (error) {
      console.warn(`[github] No facts for ${name}: ${error.message}`);
    }
  }));

  return facts;
}

// Fetched once per process, so --serve doesn't ask GitHub again on every rebuild
let facts;

export default function() {
  facts ??= fetchAll();
  return facts;
}
