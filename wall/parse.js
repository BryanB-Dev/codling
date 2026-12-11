// Reads who wants to be on the wall from issue bodies.

const USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export function isUsername(value) {
  return typeof value === "string" && USERNAME.test(value);
}

/** Splits an issue form body into { heading: answer }. */
export function sections(body = "") {
  const out = {};
  const parts = String(body).split(/^###\s+(.+)$/m);
  for (let i = 1; i < parts.length; i += 2) {
    const answer = parts[i + 1].trim();
    out[parts[i].trim().toLowerCase()] = answer === "_No response_" ? "" : answer;
  }
  return out;
}

/** "octocat", "@octocat" or "https://github.com/octocat" -> "octocat". */
export function cleanUsername(raw = "") {
  const value = String(raw).trim();
  const fromUrl = value.match(/github\.com\/([^/\s?#)]+)/i);
  const name = (fromUrl ? fromUrl[1] : value).replace(/^@/, "").trim();
  return isUsername(name) ? name : null;
}

/** Folder of the codling in the profile repository; defaults to "codling". */
export function cleanPath(raw = "") {
  const value = String(raw).trim().replace(/^\.?\/+|\/+$/g, "");
  if (!value) return "codling";
  if (!/^[\w.-]+(\/[\w.-]+)*$/.test(value) || value.split("/").includes("..")) return null;
  return value;
}

const MAINTAINERS = ["OWNER", "MEMBER", "COLLABORATOR"];

/**
 * The entry an issue asks for, or null when it isn't a wall request.
 * Wall issues come from the "wall" form; show-off issues count too.
 * An issue opened by someone else comes back with an `error`.
 */
export function entryFromIssue(issue) {
  const labels = (issue.labels ?? []).map((l) => (typeof l === "string" ? l : l.name));
  if (labels.includes("hidden") || issue.pull_request) return null;
  const title = issue.title ?? "";
  const isWall = labels.includes("wall") || /^wall:/i.test(title);
  const isShowOff = labels.includes("show-off") || /^my codling:/i.test(title);
  if (!isWall && !isShowOff) return null;

  const s = sections(issue.body);
  const raw = s["your github username"] ?? s["your github profile"] ?? "";
  const user = cleanUsername(raw) ?? (isWall ? cleanUsername(title.replace(/^wall:/i, "")) : null);
  if (!user) return null;
  const path = cleanPath(s["folder (only if you changed `path`)"] ?? "");
  if (!path) return null;
  // Only you can put your codling on the wall (or the maintainers, for you).
  const author = issue.user?.login ?? "";
  if (author.toLowerCase() !== user.toLowerCase() && !MAINTAINERS.includes(issue.author_association)) {
    return { user, path, issue: issue.number, error: `only @${user} can add their own codling to the wall. Open the issue from their account` };
  }
  return { user, path, issue: issue.number };
}
