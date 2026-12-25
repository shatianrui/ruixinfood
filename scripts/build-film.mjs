import fs from 'node:fs/promises';
import path from 'node:path';
import * as esbuild from 'esbuild';

const FILM_DIR = path.resolve('dist/film');

async function build() {
  await fs.mkdir(FILM_DIR, { recursive: true });

  await esbuild.build({
    entryPoints: ['src/film/main.js'],
    bundle: true,
    minify: true,
    target: ['es2020'],
    outfile: path.join(FILM_DIR, 'film.bundle.js'),
  });

  await fs.copyFile('src/film/index.html', path.join(FILM_DIR, 'index.html'));
  console.log('Built 3D film bundle into:', FILM_DIR);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
