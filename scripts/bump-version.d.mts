export type BumpLevel = "none" | "patch" | "minor" | "major";

export interface ParsedCommit {
  hash: string;
  shortHash: string;
  rawSubject: string;
  type: string | null;
  scope: string | null;
  description: string;
}

export interface ArchivedChange {
  name: string;
  dir: string;
  title: string;
  createdAt: number;
  breaking: boolean;
  released: boolean;
  commits: string[];
}

export interface ReleasePlan {
  latestTag: string | null;
  pkgVersion: string;
  changes: ArchivedChange[];
  skipped: ArchivedChange[];
  looseCommits: ParsedCommit[];
  level: BumpLevel;
  next: { version: string; declared: boolean } | null;
}

export function parseSemver(version: string): [number, number, number];
export function compareSemver(a: string, b: string): number;
export function incrementSemver(version: string, level: BumpLevel): string;
export function parseConventionalCommit(commit: { hash?: string; subject?: string }): ParsedCommit;
export function isReleaseCommit(subject: string): boolean;
export function isBreakingProposal(text: string): boolean;
export function changeNameFromArchiveDir(dir: string): string;
export function changeTitle(name: string, creatingSubject: string | null): string;
export function determineBumpLevel(changes: Pick<ArchivedChange, "breaking">[], looseCommits: ParsedCommit[]): BumpLevel;
export function resolveNextVersion(input: {
  pkgVersion: string;
  tagVersion: string | null;
  level: BumpLevel;
}): { version: string; declared: boolean } | null;
export function formatChangelogSection(
  version: string,
  input: { changes: Pick<ArchivedChange, "name" | "title" | "breaking">[]; looseCommits: ParsedCommit[] },
  dateStr?: string
): { fullSection: string; body: string };
export function prependChangelog(existingContent: string, newSection: string): string;
export function getLatestSemverTag(cwd: string): string | null;
export function getArchivedChanges(tag: string | null, cwd: string): ArchivedChange[];
export function planRelease(cwd: string): ReleasePlan;
