// Calcula a próxima versão a partir das changes do OpenSpec arquivadas desde a última tag.
// Baseado em scripts/bump-version.mjs do Neko Model, que usa só Conventional Commits.
//
//   node scripts/bump-version.mjs              prévia (não altera nada)
//   node scripts/bump-version.mjs --apply      atualiza package.json, package-lock.json e CHANGELOG.md
//
// Regras:
//   - change arquivada com **BREAKING** no proposal.md → major; senão → minor (uma versão por execução);
//   - sem change, com commits fix:/perf:/revert: → patch;
//   - sem change e sem correções → nenhuma versão (os commits esperam a próxima change);
//   - versão do package.json maior que a última tag → publicada como está (versão declarada).
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const CONVENTIONAL_HEADER_RE = /^([a-zA-Z]+)(?:\(([^)]+)\))?(!)?:\s+(.+)$/;
const SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)$/;
const ARCHIVE_DIR = "openspec/changes/archive";
const ARCHIVED_PROPOSAL_RE = /^openspec\/changes\/archive\/([^/]+)\/proposal\.md$/;
const FIX_TYPES = new Set(["fix", "perf", "revert"]);
const LEVELS = ["none", "patch", "minor", "major"];

export function parseSemver(version) {
  const match = String(version).trim().match(SEMVER_RE);
  if (!match) throw new Error(`Versão inválida: "${version}"`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** >0 se a > b, <0 se a < b, 0 se iguais. */
export function compareSemver(a, b) {
  const [aMaj, aMin, aPat] = parseSemver(a);
  const [bMaj, bMin, bPat] = parseSemver(b);
  return aMaj - bMaj || aMin - bMin || aPat - bPat;
}

export function incrementSemver(version, level) {
  const [major, minor, patch] = parseSemver(version);
  switch (level) {
    case "major":
      return `${major + 1}.0.0`;
    case "minor":
      return `${major}.${minor + 1}.0`;
    case "patch":
      return `${major}.${minor}.${patch + 1}`;
    case "none":
      return `${major}.${minor}.${patch}`;
    default:
      throw new Error(`Nível desconhecido: "${level}"`);
  }
}

export function parseConventionalCommit({ hash = "", subject = "" }) {
  const rawSubject = subject.trim();
  const match = rawSubject.match(CONVENTIONAL_HEADER_RE);
  return {
    hash,
    shortHash: hash.slice(0, 7),
    rawSubject,
    type: match ? match[1].toLowerCase() : null,
    scope: match?.[2]?.trim() ?? null,
    description: match ? match[4].trim() : rawSubject
  };
}

export function isReleaseCommit(subject) {
  return subject.includes("[skip ci]") || /^chore\(release\):/i.test(subject);
}

/** `**BREAKING**` fora de código e de comentários marca uma mudança incompatível, como pede o OpenSpec. */
export function isBreakingProposal(text) {
  const prose = String(text)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`\n]*`/g, "");
  return /\*\*BREAKING\*\*/.test(prose);
}

/** `2026-12-16-add-dark-mode` → `add-dark-mode`. */
export function changeNameFromArchiveDir(dir) {
  return dir.replace(/^\d{4}-\d{2}-\d{2}-/, "");
}

/** Texto da change no CHANGELOG: o commit feat:/fix: que a criou ou, na falta dele, o nome. */
export function changeTitle(name, creatingSubject) {
  const parsed = creatingSubject ? parseConventionalCommit({ subject: creatingSubject }) : null;
  return parsed && (parsed.type === "feat" || parsed.type === "fix") ? parsed.description : name;
}

/**
 * Nível da próxima versão. `changes`: changes arquivadas com trabalho novo no período;
 * `looseCommits`: commits que não pertencem a nenhuma delas.
 */
export function determineBumpLevel(changes, looseCommits) {
  if (changes.length > 0) return changes.some((c) => c.breaking) ? "major" : "minor";
  const hasFix = looseCommits.some((c) => !isReleaseCommit(c.rawSubject) && FIX_TYPES.has(c.type));
  return hasFix ? "patch" : "none";
}

/**
 * Próxima versão, ou null se não houver. A versão do package.json maior que a última tag
 * (ou sem nenhuma tag) é publicada como está.
 */
export function resolveNextVersion({ pkgVersion, tagVersion, level }) {
  if (!tagVersion || compareSemver(pkgVersion, tagVersion) > 0) {
    return { version: pkgVersion, declared: true };
  }
  if (level === "none") return null;
  return { version: incrementSemver(tagVersion, level), declared: false };
}

export function formatChangelogSection(version, { changes, looseCommits }, dateStr = new Date().toISOString().slice(0, 10)) {
  const loose = looseCommits.filter((c) => !isReleaseCommit(c.rawSubject));
  const line = (c) => `- ${c.scope ? `**${c.scope}:** ` : ""}${c.description} (\`${c.shortHash}\`)`;
  const changeLine = (c) => `- ${c.title} (\`${c.name}\`)`;

  const sections = [];
  const breaking = changes.filter((c) => c.breaking);
  if (breaking.length) sections.push(`### BREAKING CHANGES\n\n${breaking.map(changeLine).join("\n")}`);
  if (changes.length) sections.push(`### Features\n\n${changes.map(changeLine).join("\n")}`);
  const fixes = loose.filter((c) => FIX_TYPES.has(c.type));
  if (fixes.length) sections.push(`### Bug Fixes\n\n${fixes.map(line).join("\n")}`);
  const others = loose.filter((c) => c.type === "feat");
  if (others.length) sections.push(`### Other Changes\n\n${others.map(line).join("\n")}`);

  const body = sections.join("\n\n");
  return { fullSection: `## [v${version}] - ${dateStr}\n\n${body}\n`, body };
}

export function prependChangelog(existingContent, newSection) {
  const header = "# Changelog\n\nAll notable changes to this project will be documented in this file.\n";
  if (!existingContent || !existingContent.trim()) return `${header}\n${newSection}`;
  const firstReleaseIdx = existingContent.search(/^## \[/m);
  if (firstReleaseIdx !== -1) {
    const before = existingContent.slice(0, firstReleaseIdx).trimEnd();
    const after = existingContent.slice(firstReleaseIdx);
    return `${before}\n\n${newSection}\n${after}`;
  }
  return `${existingContent.trimEnd()}\n\n${newSection}`;
}

// ---------- git ----------

function runGit(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf-8" }).trim();
}

function gitSucceeds(args, cwd) {
  try {
    execFileSync("git", args, { cwd, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function lines(text) {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}

export function getLatestSemverTag(cwd) {
  try {
    return lines(runGit(["tag", "--list", "v[0-9]*.[0-9]*.[0-9]*", "--sort=-v:refname"], cwd)).find((t) => SEMVER_RE.test(t)) ?? null;
  } catch {
    return null;
  }
}

function getCommitsSince(tag, cwd) {
  const raw = runGit(["log", "--reverse", tag ? `${tag}..HEAD` : "HEAD", "--format=%H%x1f%s%x1e"], cwd);
  return raw
    .split("\x1e")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [hash = "", subject = ""] = entry.split("\x1f");
      return parseConventionalCommit({ hash: hash.trim(), subject });
    });
}

/** Changes arquivadas no período, com o que é preciso para o CHANGELOG e os commits que são delas. */
export function getArchivedChanges(tag, cwd) {
  const range = tag ? `${tag}..HEAD` : "HEAD";
  const added = lines(runGit(["log", range, "--no-renames", "--diff-filter=A", "--name-only", "--format=", "--", ARCHIVE_DIR], cwd));
  const dirs = [...new Set(added.map((p) => ARCHIVED_PROPOSAL_RE.exec(p)?.[1]).filter(Boolean))].sort();

  return dirs.map((dir) => {
    const name = changeNameFromArchiveDir(dir);
    const activePath = `openspec/changes/${name}/`;
    const archivedPath = `${ARCHIVE_DIR}/${dir}/`;
    const proposalPath = resolve(cwd, archivedPath, "proposal.md");
    const proposal = existsSync(proposalPath) ? readFileSync(proposalPath, "utf-8") : "";
    // O commit que criou a change; se ela foi criada e arquivada no mesmo commit, é ele
    const firstAdd = (path) =>
      lines(runGit(["log", "--no-renames", "--diff-filter=A", "--format=%ct%x1f%s", "--", path], cwd)).at(-1)?.split("\x1f");
    const [createdAt = "0", creating = null] = firstAdd(`${activePath}proposal.md`) ?? firstAdd(`${archivedPath}proposal.md`) ?? [];
    // Já publicada = existia na última tag e não foi alterada desde então (o arquivamento só move a pasta)
    const existedAtTag = Boolean(tag) && gitSucceeds(["cat-file", "-e", `${tag}:${activePath}proposal.md`], cwd);
    const work = lines(runGit(["log", range, "--no-renames", "--diff-filter=AM", "--format=%H", "--", activePath], cwd));
    const commits = lines(runGit(["log", range, "--no-renames", "--format=%H", "--", activePath, archivedPath], cwd));
    return {
      name,
      dir,
      title: changeTitle(name, creating),
      createdAt: Number(createdAt),
      breaking: isBreakingProposal(proposal),
      released: existedAtTag && work.length === 0,
      commits
    };
  }).sort((a, b) => a.createdAt - b.createdAt || a.name.localeCompare(b.name));
}

/** Tudo o que define a próxima versão, sem alterar arquivos. */
export function planRelease(cwd) {
  const pkg = JSON.parse(readFileSync(resolve(cwd, "package.json"), "utf-8"));
  const latestTag = getLatestSemverTag(cwd);
  const archived = getArchivedChanges(latestTag, cwd);
  const changes = archived.filter((c) => !c.released);
  const changeCommits = new Set(archived.flatMap((c) => c.commits));
  const looseCommits = getCommitsSince(latestTag, cwd).filter((c) => !changeCommits.has(c.hash) && !isReleaseCommit(c.rawSubject));
  const level = determineBumpLevel(changes, looseCommits);
  const next = resolveNextVersion({ pkgVersion: pkg.version, tagVersion: latestTag?.replace(/^v/, "") ?? null, level });
  return { latestTag, pkgVersion: pkg.version, changes, skipped: archived.filter((c) => c.released), looseCommits, level, next };
}

// ---------- CLI ----------

function writeJsonVersion(filePath, version, isLockfile = false) {
  if (!existsSync(filePath)) return;
  const data = JSON.parse(readFileSync(filePath, "utf-8"));
  data.version = version;
  if (isLockfile && data.packages?.[""]) data.packages[""].version = version;
  writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf-8");
}

function writeGithubOutput(outputPath, values) {
  if (!outputPath) return;
  appendFileSync(outputPath, `${Object.entries(values).map(([k, v]) => `${k}=${v}`).join("\n")}\n`, "utf-8");
}

function parseCliArgs(argv) {
  const opts = { apply: false, githubOutput: process.env.GITHUB_OUTPUT || null, notesFile: null, cwd: process.cwd() };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--apply") opts.apply = true;
    else if (arg === "--dry-run") opts.apply = false;
    else if (arg === "--github-output" && argv[i + 1]) opts.githubOutput = argv[++i];
    else if (arg === "--notes-file" && argv[i + 1]) opts.notesFile = argv[++i];
    else if (arg === "--cwd" && argv[i + 1]) opts.cwd = resolve(argv[++i]);
  }
  return opts;
}

function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  const plan = planRelease(opts.cwd);
  const since = plan.latestTag || "o início";
  for (const c of plan.skipped) console.log(`[bump-version] ${c.name}: arquivada sem trabalho novo desde ${since}; já saiu em versão anterior.`);

  if (!plan.next) {
    console.log(`[bump-version] Nenhuma change arquivada nem correção desde ${since} (atual: v${plan.pkgVersion}). Sem nova versão.`);
    if (plan.looseCommits.length) console.log(`[bump-version] ${plan.looseCommits.length} commit(s) esperando a próxima change.`);
    if (opts.apply) writeGithubOutput(opts.githubOutput, { bumped: "false", version: plan.pkgVersion, tag: `v${plan.pkgVersion}`, bump_level: "none" });
    return;
  }

  const { version, declared } = plan.next;
  const tag = `v${version}`;
  const { fullSection, body } = formatChangelogSection(version, plan);
  const reason = declared ? "versão declarada no package.json" : `${plan.level} (${plan.changes.length} change(s) arquivada(s))`;
  console.log(`[bump-version] ${since} → ${tag}: ${reason}.`);

  if (!opts.apply) {
    console.log(`\n--- Prévia do CHANGELOG ---\n${fullSection}`);
    return;
  }

  writeJsonVersion(resolve(opts.cwd, "package.json"), version);
  writeJsonVersion(resolve(opts.cwd, "package-lock.json"), version, true);
  const changelogPath = resolve(opts.cwd, "CHANGELOG.md");
  const existing = existsSync(changelogPath) ? readFileSync(changelogPath, "utf-8") : "";
  writeFileSync(changelogPath, prependChangelog(existing, fullSection), "utf-8");
  if (opts.notesFile) writeFileSync(resolve(opts.cwd, opts.notesFile), `${body}\n`, "utf-8");
  writeGithubOutput(opts.githubOutput, { bumped: "true", version, tag, bump_level: declared ? "declared" : plan.level });
  console.log(`[bump-version] package.json, package-lock.json e CHANGELOG.md atualizados para ${tag}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
