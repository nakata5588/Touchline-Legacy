import { mkdir, readdir, readFile, writeFile, cp, rm } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { join } from 'node:path';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
async function compile(directory) {
  const input = new URL(directory + '/', root);
  const output = new URL(directory.replace(/^src\//, '') + '/', dist);
  await mkdir(output, { recursive: true });
  for (const entry of await readdir(input, { withFileTypes: true })) {
    if (entry.isDirectory()) await compile(join(directory, entry.name));
    else if (entry.name.endsWith('.ts')) {
      const source = await readFile(new URL(entry.name, input), 'utf8');
      const js = stripTypeScriptTypes(source, { mode: 'strip' }).replace(/(from\s+['"][^'"]+)\.ts(['"])/g, '$1.js$2');
      await writeFile(new URL(entry.name.replace(/\.ts$/, '.js'), output), js);
    }
  }
}
for (const directory of ['src/core', 'src/data', 'src/adapters']) await compile(directory);
for (const name of ['index.html', 'app.js', 'styles.css']) await cp(new URL('src/ui/' + name, root), new URL(name, dist));
console.log('Browser build: dist/index.html');
