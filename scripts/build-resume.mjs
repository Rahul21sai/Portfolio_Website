import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'resume', 'Naga_Sai_Rahul_Vudumula_Amazon_SDE_Resume.pdf');
const output = join(root, 'public', 'resume.pdf');

if (!existsSync(source)) throw new Error(`Resume source not found: ${source}`);

mkdirSync(dirname(output), { recursive: true });
copyFileSync(source, output);
console.log(`synced ${source} -> ${output}`);
