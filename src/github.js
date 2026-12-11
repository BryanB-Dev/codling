import { addDays, diffDays } from "./dates.js";

const API = process.env.GITHUB_API_URL || "https://api.github.com";
const GRAPHQL = process.env.GITHUB_GRAPHQL_URL || `${API}/graphql`;

async function request(url, token, init = {}) {
  const res = await fetch(url, {
    ...init,
    headers: {
      accept: "application/vnd.github+json",
      "user-agent": "codling",
      ...(token ? { authorization: `bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub API ${res.status} on ${url}: ${body.slice(0, 300)}`);
  }
  return res.json();
}

const CALENDAR_QUERY = `
query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
}`;

/**
 * Daily contribution counts between two dates (inclusive), as date -> count.
 * GitHub caps one query at a year, so longer spans are fetched in chunks.
 */
export async function fetchContributions(token, login, from, to) {
  const days = {};
  for (let start = from; diffDays(start, to) >= 0; start = addDays(start, 365)) {
    let end = addDays(start, 364);
    if (diffDays(end, to) < 0) end = to;
    const json = await request(GRAPHQL, token, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        query: CALENDAR_QUERY,
        variables: { login, from: `${start}T00:00:00Z`, to: `${end}T23:59:59Z` },
      }),
    });
    if (json.errors?.length) throw new Error(`GitHub GraphQL: ${json.errors.map((e) => e.message).join("; ")}`);
    if (!json.data?.user) throw new Error(`GitHub user "${login}" not found`);
    for (const week of json.data.user.contributionsCollection.contributionCalendar.weeks) {
      for (const d of week.contributionDays) days[d.date] = d.contributionCount;
    }
  }
  return days;
}

/** The language used by most of the user's own recently pushed repositories. */
export async function fetchTopLanguage(token, login) {
  const repos = await request(
    `${API}/users/${encodeURIComponent(login)}/repos?type=owner&sort=pushed&per_page=100`,
    token,
  );
  const counts = {};
  for (const r of repos) {
    if (r.fork || !r.language) continue;
    counts[r.language] = (counts[r.language] ?? 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
