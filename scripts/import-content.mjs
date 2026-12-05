import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { readContent, saveContent } from './editor-store.mjs';
const filename = process.argv[2];
if (!filename) { console.error('Usage: npm run content:import -- /absolute/path/export.json'); process.exit(1); }
const root = fileURLToPath(new URL('../', import.meta.url));
const parsed = JSON.parse(await readFile(filename, 'utf8'));
const current = await readContent(root);
await saveContent(root, parsed.content || parsed, current.revision);
console.log('Imported content into content.js; previous local file backed up in .editor-backups/. Nothing uploaded.');
