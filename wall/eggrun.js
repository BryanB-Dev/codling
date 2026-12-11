// Checks a claimed egg date against the owner's GitHub Actions history.
//
// The action lays the egg on its very first run, so an honest egg date is the
// day the codling action first ran. Run dates and commits are set by GitHub,
// so unlike state.json they can't be backdated. Two things are checked:
//
// - a successful run on the egg date (or the day before, for a run queued
//   just before midnight UTC) whose workflow file, at that run's commit, used
//   the action;
// - no earlier successful run of that workflow used the action. Otherwise any
//   day the codling ever ran could be picked, and the luckiest one kept.
//
// Reading the file at each run's commit also means that adding the action to
// an old workflow doesn't turn its past runs into codling runs.

import { addDays } from "../src/dates.js";

/** A workflow step that runs the codling action. */
export const USES_CODLING = /^\s*(?:-\s*)?uses:\s*["']?bryanb-dev\/codling@/im;

const WORKFLOW_PATH = /^\.github\/workflows\/[\w.-]+\.ya?ml$/;

/**
 * @param {object} gh
 * @param {() => Promise<{id: number, path: string}[]>} gh.workflows
 * @param {(path: string, ref: string) => Promise<string|null>} gh.file the file at a ref, or null
 * @param {(id: number, from: string, to: string) => Promise<{head_sha: string, created_at: string}[]>} gh.runsBetween runs created from `from` to `to`, both included
 * @param {(id: number, before: string) => Promise<{head_sha: string}|null>} gh.lastRunBefore the latest run created before `before`
 * @param {string} branch the default branch
 * @param {string} day the claimed egg date
 */
export async function firstCodlingRunOn(gh, branch, day) {
  const uses = async (path, ref) => USES_CODLING.test((await gh.file(path, ref)) ?? "");
  for (const wf of await gh.workflows()) {
    if (!WORKFLOW_PATH.test(wf.path)) continue;
    if (!(await uses(wf.path, branch))) continue;
    const runs = await gh.runsBetween(wf.id, addDays(day, -1), day);
    let ranThatDay = false;
    for (const run of runs) {
      if (await uses(wf.path, run.head_sha)) {
        ranThatDay = true;
        break;
      }
    }
    if (!ranThatDay) continue;
    const before = await gh.lastRunBefore(wf.id, addDays(day, -1));
    if (before && (await uses(wf.path, before.head_sha))) continue;
    return true;
  }
  return false;
}
