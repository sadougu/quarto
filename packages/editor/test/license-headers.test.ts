/*
 * license-headers.test.ts
 *
 * Copyright (C) 2027 by Posit Software, PBC
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const srcDir = fileURLToPath(new URL('../src', import.meta.url));
const kSourceFileExt = /\.(?:[cm]?[jt]sx?|css|scss)$/;
const kAgplHeaderPattern =
  /GNU Affero General Public License|agpl-3\.0|Unless you have received this program directly from (?:Posit Software|RStudio)/i;

function collectSourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (entry.isFile() && kSourceFileExt.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

test('editor source files do not carry leftover AGPL license headers', () => {
  const sourceFiles = collectSourceFiles(srcDir);
  assert.ok(sourceFiles.length > 0, `expected source files under ${srcDir}`);

  const offenders = sourceFiles
    .filter(file => kAgplHeaderPattern.test(fs.readFileSync(file, 'utf8')))
    .map(file => path.relative(srcDir, file).replace(/\\/g, '/'));

  assert.deepEqual(
    offenders,
    [],
    `Found AGPL license header(s) in MIT-licensed editor sources: ${offenders.join(', ')}`
  );
});
