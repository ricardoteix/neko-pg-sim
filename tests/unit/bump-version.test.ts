import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  changeNameFromArchiveDir,
  changeTitle,
  compareSemver,
  determineBumpLevel,
  formatChangelogSection,
  incrementSemver,
  isBreakingProposal,
  parseConventionalCommit,
  parseSemver,
  planRelease,
  prependChangelog,
  resolveNextVersion
} from "../../scripts/bump-version.mjs";

describe("funções de versão", () => {
  it("lê, compara e incrementa versões", () => {
    expect(parseSemver("v1.2.3")).toEqual([1, 2, 3]);
    expect(compareSemver("1.10.0", "1.9.9")).toBeGreaterThan(0);
    expect(incrementSemver("1.2.3", "minor")).toBe("1.3.0");
    expect(incrementSemver("1.2.3", "major")).toBe("2.0.0");
    expect(incrementSemver("1.2.3", "patch")).toBe("1.2.4");
  });

  it("só considera **BREAKING** fora de código e comentários", () => {
    expect(isBreakingProposal("- **BREAKING** muda o formato salvo")).toBe(true);
    expect(isBreakingProposal("com `**BREAKING**` no proposal.md → major")).toBe(false);
    expect(isBreakingProposal("<!-- Mark breaking changes with **BREAKING** -->")).toBe(false);
  });

  it("tira a data do nome da pasta e escolhe o texto da change", () => {
    expect(changeNameFromArchiveDir("2026-12-16-add-dark-mode")).toBe("add-dark-mode");
    expect(changeTitle("add-dark-mode", "feat: add dark mode")).toBe("add dark mode");
    expect(changeTitle("add-dark-mode", "docs: propose dark mode")).toBe("add-dark-mode");
    expect(changeTitle("add-dark-mode", null)).toBe("add-dark-mode");
  });

  it("decide o nível pelas changes e, sem elas, pelas correções", () => {
    const fix = parseConventionalCommit({ hash: "a".repeat(40), subject: "fix: x" });
    const feat = parseConventionalCommit({ hash: "b".repeat(40), subject: "feat: y" });
    expect(determineBumpLevel([{ breaking: false }, { breaking: false }], [fix])).toBe("minor");
    expect(determineBumpLevel([{ breaking: false }, { breaking: true }], [])).toBe("major");
    expect(determineBumpLevel([], [feat, fix])).toBe("patch");
    expect(determineBumpLevel([], [feat])).toBe("none");
  });

  it("publica a versão declarada no package.json", () => {
    expect(resolveNextVersion({ pkgVersion: "1.0.0", tagVersion: "0.2.0", level: "none" })).toEqual({ version: "1.0.0", declared: true });
    expect(resolveNextVersion({ pkgVersion: "1.0.0", tagVersion: "1.0.0", level: "minor" })).toEqual({ version: "1.1.0", declared: false });
    expect(resolveNextVersion({ pkgVersion: "1.0.0", tagVersion: "1.0.0", level: "none" })).toBeNull();
  });

  it("monta e insere a seção do CHANGELOG", () => {
    const { fullSection } = formatChangelogSection(
      "1.1.0",
      {
        changes: [{ name: "add-dark-mode", title: "add dark mode", breaking: false }],
        looseCommits: [
          parseConventionalCommit({ hash: "1234567890", subject: "fix: show >= as typed" }),
          parseConventionalCommit({ hash: "abcdef1234", subject: "feat(editor): run statement at cursor" }),
          parseConventionalCommit({ hash: "ffffff0000", subject: "chore: tidy" })
        ]
      },
      "2026-12-20"
    );
    expect(fullSection).toBe(
      [
        "## [v1.1.0] - 2026-12-20",
        "",
        "### Features",
        "",
        "- add dark mode (`add-dark-mode`)",
        "",
        "### Bug Fixes",
        "",
        "- show >= as typed (`1234567`)",
        "",
        "### Other Changes",
        "",
        "- **editor:** run statement at cursor (`abcdef1`)",
        ""
      ].join("\n")
    );
    const merged = prependChangelog("# Changelog\n\nIntro.\n\n## [v1.0.0] - 2026-12-16\n", fullSection);
    expect(merged.indexOf("## [v1.1.0]")).toBeLessThan(merged.indexOf("## [v1.0.0]"));
    expect(merged.startsWith("# Changelog\n\nIntro.")).toBe(true);
  });
});

describe("planRelease em um repositório", () => {
  let repo = "";
  const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf-8" }).trim();
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), text);
  };
  const commit = (subject: string) => {
    git("add", "-A");
    git("commit", "-q", "--allow-empty", "-m", subject);
  };
  const propose = (name: string, subject: string, proposal = "## Why\n\nPorque sim.\n") => {
    write(`openspec/changes/${name}/proposal.md`, proposal);
    write(`src/${name}.ts`, "export {};\n");
    commit(subject);
  };
  const archive = (name: string) => {
    mkdirSync(join(repo, "openspec/changes/archive"), { recursive: true });
    renameSync(join(repo, `openspec/changes/${name}`), join(repo, `openspec/changes/archive/2026-12-20-${name}`));
    commit(`chore: archive ${name}`);
  };

  const setup = (version = "1.0.0") => {
    repo = mkdtempSync(join(tmpdir(), "bump-version-"));
    git("init", "-q");
    git("config", "user.email", "test@example.com");
    git("config", "user.name", "Test");
    git("config", "commit.gpgsign", "false");
    git("config", "core.autocrlf", "false");
    git("config", "tag.gpgsign", "false");
    write("package.json", JSON.stringify({ name: "x", version }, null, 2));
    commit("feat: first");
    git("tag", "-a", `v${version}`, "-m", "release");
  };

  afterEach(() => {
    if (repo) rmSync(repo, { recursive: true, force: true });
    repo = "";
  });

  it("change arquivada sobe minor; feat solto vai para Other Changes", () => {
    setup();
    propose("add-dark-mode", "feat: add dark mode");
    write("src/cursor.ts", "export {};\n");
    commit("feat: run statement at cursor");
    write("src/fix.ts", "export {};\n");
    commit("fix: show >= as typed");
    archive("add-dark-mode");
    const plan = planRelease(repo);
    expect(plan.next).toEqual({ version: "1.1.0", declared: false });
    expect(plan.changes.map((c) => [c.name, c.title])).toEqual([["add-dark-mode", "add dark mode"]]);
    expect(plan.looseCommits.map((c) => c.description)).toEqual(["run statement at cursor", "show >= as typed"]);
  });

  it("duas changes no mesmo push geram uma versão, major com **BREAKING**", () => {
    setup();
    propose("add-a", "feat: add a");
    propose("change-format", "feat: change saved format", "## What Changes\n\n- **BREAKING** novo formato\n");
    archive("add-a");
    archive("change-format");
    const plan = planRelease(repo);
    expect(plan.next).toEqual({ version: "2.0.0", declared: false });
    expect(plan.changes.map((c) => c.name)).toEqual(["add-a", "change-format"]);
  });

  it("só correções sobem patch; só feat solto não gera versão", () => {
    setup();
    write("src/a.ts", "export {};\n");
    commit("feat: loose feature");
    expect(planRelease(repo).next).toBeNull();
    write("src/b.ts", "export {};\n");
    commit("fix: small fix");
    expect(planRelease(repo).next).toEqual({ version: "1.0.1", declared: false });
  });

  it("change que já saiu em versão anterior não conta de novo", () => {
    setup("0.2.0");
    git("tag", "-d", "v0.2.0");
    propose("add-charts", "feat: add charts");
    git("tag", "-a", "v0.2.0", "-m", "release");
    archive("add-charts");
    const plan = planRelease(repo);
    expect(plan.skipped.map((c) => c.name)).toEqual(["add-charts"]);
    expect(plan.next).toBeNull();
  });

  it("change criada e arquivada no mesmo commit conta, com o texto desse commit", () => {
    setup();
    write("openspec/changes/archive/2026-12-20-add-versioning/proposal.md", "## Why\n\nVersões.\n");
    commit("feat: release a version when changes are archived");
    const plan = planRelease(repo);
    expect(plan.next).toEqual({ version: "1.1.0", declared: false });
    expect(plan.changes.map((c) => c.title)).toEqual(["release a version when changes are archived"]);
  });

  it("change criada e arquivada no mesmo commit conta, com o texto desse commit", () => {
    setup();
    write("openspec/changes/archive/2026-12-20-add-versioning/proposal.md", "## Why\n\nVersões.\n");
    commit("feat: release a version when changes are archived");
    const plan = planRelease(repo);
    expect(plan.next).toEqual({ version: "1.1.0", declared: false });
    expect(plan.changes.map((c) => c.title)).toEqual(["release a version when changes are archived"]);
  });

  it("publica a versão declarada com o que veio desde a última tag", () => {
    setup("0.2.0");
    propose("add-tabs", "feat: open scripts in tabs");
    archive("add-tabs");
    write("package.json", JSON.stringify({ name: "x", version: "1.0.0" }, null, 2));
    commit("chore: declare 1.0.0");
    const plan = planRelease(repo);
    expect(plan.next).toEqual({ version: "1.0.0", declared: true });
    expect(formatChangelogSection("1.0.0", plan, "2026-12-16").body).toContain("- open scripts in tabs (`add-tabs`)");
  });
});
