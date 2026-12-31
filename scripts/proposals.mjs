import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { own } from "./root.mjs";

/*
 * Looks at every open proposal it has not seen yet, and shows beside it on GitHub what check.mjs and
 * ask.mjs say. GitHub runs this from main (.github/workflows/check.yml). The files of a proposal are
 * read, and nothing of it is ever run.
 *
 *   GITHUB_TOKEN=... node scripts/proposals.mjs
 *   node scripts/proposals.mjs --dry [<number>]    only prints it, also for those it has seen
 */

const NAME = "Check";
const MOST = 20;
/* GitHub takes no more notes at once, and no longer text. */
const MOST_NOTES = 50;
const MOST_TEXT = 60_000;
const OURS = ["OWNER", "MEMBER", "COLLABORATOR"];
const dry = process.argv.indexOf("--dry");
const isDry = dry > 0;
const only = isDry ? Number(process.argv[dry + 1] ?? 0) : 0;
const {
    GITHUB_TOKEN: token, GITHUB_REPOSITORY: repository = "bytevibeio/cheezer-mcp-hub", GITHUB_RUN_ID: runId,
    GITHUB_SERVER_URL: site = "https://github.com", GITHUB_API_URL: api = "https://api.github.com"
} = process.env;
/* What reads a stranger's files gets no token, and prints its notes in the form that is taken apart below. */
const env = { ...process.env, GITHUB_ACTIONS: "true" };
for (const name of ["GITHUB_TOKEN", "GITHUB_STEP_SUMMARY", "GITHUB_OUTPUT", "GITHUB_ENV"]) delete env[name];

async function github(path, body, tries = 3) {
    const response = await fetch(`${api}/repos/${repository}/${path}`, {
        method: body ? "POST" : "GET", body: body && JSON.stringify(body), signal: AbortSignal.timeout(30_000),
        headers: { "accept": "application/vnd.github+json", "user-agent": "cheezer-mcp-hub-check", ...token ? { authorization: `Bearer ${token}` } : {} }
    }).catch((error) => {
        /* While a server was asked, GitHub may have closed the connection that was open. */
        if (tries === 1) throw error;
    });
    if (!response) return github(path, body, tries - 1);
    if (!response.ok) throw new Error(`GitHub answered ${response.status} to ${path}`);

    return response.json();
}

const run = (...args) => spawnSync(process.execPath, args, { cwd: own, env, encoding: "utf8", timeout: 300_000, maxBuffer: 256 * 1024 * 1024 });
const git = (...args) => execFileSync("git", args, { cwd: own, encoding: "utf8", stdio: "pipe", maxBuffer: 256 * 1024 * 1024 }).trim();
/* The words of a stranger, as words alone: no line of them starts a command here, and none ends the block they stand in. */
const plain = text => text.replace(/[^\P{C}\n]/gu, " ").replaceAll("`", "'").replace(/^(\s*)::/gm, "$1: :").trim().slice(0, MOST_TEXT);

/* Puts the proposal into `folder` as it would be merged into what is checked out here. False where somebody else has changed the same lines. */
function merge(sha, folder) {
    /* A link in it could lead out of the folder. */
    const plainly = ["-c", "core.symlinks=false"];
    git(...plainly, "worktree", "add", "--quiet", "--detach", folder, "HEAD");
    try {
        git("-C", folder, ...plainly, "-c", "user.name=check", "-c", "user.email=check@localhost", "merge", "--quiet", "--no-ff", "--no-edit", sha);

        return true;
    } catch (error) {
        if (git("-C", folder, "diff", "--name-only", "--diff-filter=U")) return false;
        throw error;
    }
}

function lookAt({ number, head, author_association: from }) {
    git("fetch", "--quiet", "origin", `refs/pull/${number}/head`);
    if (git("rev-parse", "FETCH_HEAD") !== head.sha) return undefined;
    const place = mkdtempSync(join(tmpdir(), "proposal-"));
    const folder = join(place, "files");
    try {
        if (!merge(head.sha, folder)) return { isFine: false, title: "Please bring your branch up to date", summary: "Somebody else has changed the same lines meanwhile.", text: "", notes: [] };
        const change = ["--folder", folder, "--since", git("rev-parse", "HEAD")];
        const checked = run("scripts/check.mjs", ...change, ...OURS.includes(from) ? [] : ["--outsider"]);
        const lines = checked.stdout.split("\n");
        const notes = lines.map(line => /^::(error|warning) file=(.+?)::(.*)$/.exec(line)).filter(Boolean)
            .map(([, kind, path, text]) => ({ kind, path, text: text.replaceAll("%0A", "\n").replaceAll("%25", "%") }));
        const isFine = checked.status === 0;
        if (!isFine && notes.length === 0) throw new Error(`check.mjs did not finish: ${checked.stderr}`);
        const wrong = notes.filter(note => note.kind === "error").length;
        const asked = run("scripts/ask.mjs", ...change);

        return {
            isFine, notes,
            title: isFine ? "The files are fine" : wrong > 0 ? `${wrong} ${wrong === 1 ? "thing is" : "things are"} wrong` : "A maintainer will look at this closely",
            summary: isFine
                ? "A maintainer looks at it next."
                : wrong > 0
                    ? `The notes say what and in which file, and [CONTRIBUTING.md](${site}/${repository}/blob/main/CONTRIBUTING.md) explains every line of a file.`
                    : "Until then this check stays red. You need not do anything.",
            text: [lines.filter(line => !line.startsWith("::")).join("\n"), asked.stdout].map(plain).filter(Boolean).join("\n\n")
        };
    } finally {
        rmSync(place, { recursive: true, force: true });
        git("worktree", "prune");
    }
}

const show = ({ head }, { isFine, title, summary, text, notes }) => github("check-runs", {
    name: NAME, head_sha: head.sha, status: "completed", conclusion: isFine ? "success" : "failure",
    ...runId ? { details_url: `${site}/${repository}/actions/runs/${runId}` } : {},
    output: {
        title, summary, ...text ? { text: `\`\`\`text\n${text}\n\`\`\`` } : {},
        annotations: notes.slice(0, MOST_NOTES).map(note => ({
            path: note.path, start_line: 1, end_line: 1, annotation_level: note.kind === "error" ? "failure" : "warning", message: note.text
        }))
    }
});

function tryToLookAt(proposal, name) {
    try {
        return lookAt(proposal);
    } catch (error) {
        console.log(`${name}: ${plain(error.message).slice(0, 500)}`);

        /* Shown once, or it would fail again with every run. */
        return { isFine: false, title: "The check did not finish", summary: "That is no mistake of yours. A maintainer will look at it.", text: "", notes: [] };
    }
}

const open = await github("pulls?state=open&base=main&sort=updated&direction=desc&per_page=100");
let looked = 0;
for (const proposal of open.filter(one => !only || one.number === only)) {
    if (looked === MOST) break;
    const seen = await github(`commits/${proposal.head.sha}/check-runs?check_name=${NAME}`);
    if (seen.total_count > 0 && !isDry) continue;
    looked += 1;
    const name = `#${proposal.number} at ${proposal.head.sha.slice(0, 8)}`;
    const found = tryToLookAt(proposal, name);
    /* It has changed meanwhile: the next run looks at it. */
    if (!found) continue;
    console.log(`${name}: ${found.title}`);
    if (isDry) console.log([found.summary, ...found.notes.map(note => plain(`${note.kind} ${note.path}: ${note.text}`)), found.text].join("\n"));
    else await show(proposal, found);
}
console.log(`${open.length} open, looked at ${looked}.`);
