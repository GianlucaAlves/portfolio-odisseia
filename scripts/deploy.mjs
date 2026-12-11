// Publish dist/ to the gh-pages branch of origin (GitHub Pages "deploy from branch").
// Usage: npm run deploy   (runs tests and the build first)
import { execFileSync } from "node:child_process";
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// only npm needs a shell on Windows (npm.cmd); git gets its args unsplit
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: "inherit", shell: cmd === "npm" && process.platform === "win32" });
const out = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8" }).trim();

const remote = out("git", ["remote", "get-url", "origin"]);
const rev = out("git", ["rev-parse", "--short", "HEAD"]);
if (out("git", ["status", "--porcelain"])) console.warn("warning: uncommitted changes will be deployed but are not in", rev);

run("npm", ["test"]);
run("npm", ["run", "build"]);

const dist = "dist";
writeFileSync(join(dist, ".nojekyll"), ""); // serve files as-is (no Jekyll processing)
if (existsSync(join(dist, ".git"))) rmSync(join(dist, ".git"), { recursive: true, force: true });

// dist/ becomes a throwaway one-commit repo; gh-pages only ever holds build output
run("git", ["init", "-q", "-b", "gh-pages"], dist);
run("git", ["add", "-A"], dist);
run("git", ["-c", "user.name=Gianluca Alves", "-c", "user.email=alves.gian@ymail.com", "commit", "-q", "-m", `Deploy ${rev}`], dist);
run("git", ["push", "-q", "--force", remote, "gh-pages"], dist);
rmSync(join(dist, ".git"), { recursive: true, force: true });
console.log(`deployed ${rev} to gh-pages`);
