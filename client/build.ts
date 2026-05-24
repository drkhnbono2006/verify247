import { build } from 'esbuild';

build({
  entryPoints: ['client/src/index.ts'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2015'],
  outfile: 'dist/client/av.js',
}).then(() => {
  console.log('Client bundle built: dist/client/av.js');
}).catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
