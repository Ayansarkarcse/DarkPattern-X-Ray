import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PatternId } from "./patterns";
import type { ScanRecord, ScanSummary } from "./types";

// Scans are kept as JSON files. On a container host, mount a volume at
// XRAY_DATA_DIR to keep them across deploys.
const DIR = process.env.XRAY_DATA_DIR || path.join(process.cwd(), "data");
const SCANS = path.join(DIR, "scans");
const INDEX = path.join(DIR, "index.json");

let queue: Promise<unknown> = Promise.resolve();
/** Serialises index writes so two scans finishing together don't clobber each other. */
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

async function writeAtomic(file: string, data: string) {
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(tmp, data);
  await rename(tmp, file);
}

export function newScanId() {
  return randomBytes(6).toString("base64url");
}

async function readIndex(): Promise<ScanSummary[]> {
  try {
    return JSON.parse(await readFile(INDEX, "utf8")) as ScanSummary[];
  } catch {
    return [];
  }
}

export async function saveScan(record: ScanRecord) {
  await mkdir(SCANS, { recursive: true });
  await writeAtomic(path.join(SCANS, `${record.id}.json`), JSON.stringify(record));
  const summary: ScanSummary = {
    id: record.id,
    url: record.url,
    host: record.host,
    createdAt: record.createdAt,
    demo: record.demo,
    score: record.report.score,
    grade: record.report.grade,
    patterns: [...new Set(record.findings.map((f) => f.pattern))] as PatternId[],
    findingCount: record.findings.length,
    steps: record.steps.length,
    trueCost: record.report.trueCost ?? null,
  };
  await serial(async () => {
    const index = await readIndex();
    index.unshift(summary);
    await writeAtomic(INDEX, JSON.stringify(index.slice(0, 2000)));
  });
}

export async function getScan(id: string): Promise<ScanRecord | null> {
  if (!/^[\w-]{4,32}$/.test(id)) return null;
  try {
    return JSON.parse(await readFile(path.join(SCANS, `${id}.json`), "utf8")) as ScanRecord;
  } catch {
    return null;
  }
}

/** Every scan, newest first. */
export async function listScans(): Promise<ScanSummary[]> {
  return readIndex();
}

/** The latest scan of each site, worst first. */
export async function leaderboard(): Promise<ScanSummary[]> {
  const seen = new Set<string>();
  const latest: ScanSummary[] = [];
  for (const s of await readIndex()) {
    const key = s.demo ? new URL(s.url).pathname : s.host;
    if (seen.has(key)) continue;
    seen.add(key);
    latest.push(s);
  }
  return latest.sort((a, b) => b.score - a.score || b.findingCount - a.findingCount);
}

/** Small JSON documents kept next to the scans (accuracy results, the index of sites). */
export async function saveDoc(name: string, data: unknown) {
  await mkdir(DIR, { recursive: true });
  await writeAtomic(path.join(DIR, `${name}.json`), JSON.stringify(data, null, 1));
}

export async function loadDoc<T>(name: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(path.join(DIR, `${name}.json`), "utf8")) as T;
  } catch {
    return null;
  }
}
