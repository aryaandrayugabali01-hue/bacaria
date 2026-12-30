import { accessSync, copyFileSync, constants } from 'node:fs';

const workerFile = 'dist/worker/index.js';
const pagesWorkerFile = 'dist/client/_worker.js';

accessSync(workerFile, constants.R_OK);
copyFileSync(workerFile, pagesWorkerFile);
console.log(`Prepared Cloudflare Pages advanced-mode Worker: ${pagesWorkerFile}`);
