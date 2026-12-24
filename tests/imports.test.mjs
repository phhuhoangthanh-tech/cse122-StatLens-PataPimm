// Trang trắng vì import một tên không được xuất: kiểm mọi import tĩnh và liên kết cục bộ.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .filter((e) => !['.git', 'node_modules', 'tests', 'docs', '.kombai'].includes(e.name))
  .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const files = walk('.').filter((f) => /\.(m?js|html)$/.test(f));
const read = (f) => fs.readFileSync(f, 'utf8');
const exportsOf = (f) => new Set([
  ...[...read(f).matchAll(/^export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([\w$]+)/gm)].map((m) => m[1]),
  ...[...read(f).matchAll(/^export\s*\{([^}]*)\}/gm)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(/\s+as\s+/).pop())),
  ...(/^export default/m.test(read(f)) ? ['default'] : [])
]);

test('mọi import tĩnh trỏ tới tệp và tên xuất có thật', () => {
  const problems = files.flatMap((f) => [...read(f).matchAll(/(?:import|export)\s*(?:([\w$]+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*['"](\.[^'"]+)['"]/g)]
    .flatMap(([, fallback, named = '', spec]) => {
      const target = path.join(path.dirname(f), spec);
      if (!fs.existsSync(target)) return [`${f}: thiếu tệp ${spec}`];
      const has = exportsOf(target);
      return [...named.split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean), ...(fallback ? ['default'] : [])]
        .filter((name) => !has.has(name)).map((name) => `${f}: ${spec} không xuất ${name}`);
    }));
  assert.deepEqual(problems, []);
});

test('liên kết và tài nguyên cục bộ trong HTML đều tồn tại', () => {
  const broken = files.filter((f) => f.endsWith('.html')).flatMap((f) => [...read(f).matchAll(/(?:src|href)=["'](\.{1,2}\/[^"'#?$]+)/g)]
    .filter(([, ref]) => !fs.existsSync(path.join(path.dirname(f), ref))).map(([, ref]) => `${f}: ${ref}`));
  assert.deepEqual(broken, []);
});
