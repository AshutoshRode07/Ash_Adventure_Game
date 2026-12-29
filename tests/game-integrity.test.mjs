import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';

const EXPECTED_SHA256 = {
  'public/standard/index.html': '7a498f27f1d3e49eb261f28950ce12e711017d95e08714cfa3433cf439492d35',
  'public/se-edition/index.html': '2e3b149b956be94d93d8d12051c1ec84b93945eb737a85d080a3ff4454ddc000'
};

for (const [relPath, expectedHash] of Object.entries(EXPECTED_SHA256)) {
  test(`${relPath} matches protected SHA-256 checksum`, () => {
    const fileUrl = new URL(`../${relPath}`, import.meta.url);
    const bytes = fs.readFileSync(fileUrl);
    const actualHash = crypto.createHash('sha256').update(bytes).digest('hex');
    assert.equal(actualHash, expectedHash);
  });
}
