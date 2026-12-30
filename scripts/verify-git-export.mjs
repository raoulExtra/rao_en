import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const root = process.cwd();
const committedDir = path.join(root, 'data');
const temporaryDir = await mkdtemp(path.join(os.tmpdir(), 'rao-en-export-'));

try {
  await run(process.execPath, [path.join(root, 'scripts/export-git.mjs'), temporaryDir], { cwd: root });
  const expected = (await readdir(committedDir)).filter((file) => file.endsWith('.jsonl')).sort();
  const actual = (await readdir(temporaryDir)).filter((file) => file.endsWith('.jsonl')).sort();
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    throw new Error(`Export file list differs: expected ${expected.join(', ')}, got ${actual.join(', ')}`);
  }
  for (const file of expected) {
    const [left, right] = await Promise.all([
      readFile(path.join(committedDir, file)),
      readFile(path.join(temporaryDir, file)),
    ]);
    if (!left.equals(right)) throw new Error(`Committed export differs: data/${file}`);
  }
  console.log('Git export is reproducible and matches data/.');
} finally {
  await rm(temporaryDir, { recursive: true, force: true });
}
