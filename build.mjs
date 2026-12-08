import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';

const root = path.dirname(fileURLToPath(import.meta.url));
const sourceDir = path.join(root, 'src', 'landing');
const outputDir = path.join(root, 'docs');
const canonicalUrl = 'https://signatureq.github.io/art-clean-expert/';

// Read every source before writing output, so a missing input cannot leave a
// partially updated site. Assets are maintained separately in docs/assets.
const sourceNames = ['index.html', 'styles.css', 'app.js', 'review.html'];
const sources = Object.fromEntries(await Promise.all(sourceNames.map(async name =>
  [name, await readFile(path.join(sourceDir, name))]
)));

function versionFor(bytes) {
  return createHash('sha256').update(bytes).digest('hex').slice(0, 10);
}

function versionedLink(html, tag, attribute, filename) {
  const escapedName = filename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `(<${tag}\\b[^>]*?\\b${attribute}\\s*=\\s*)(["'])(?:\\./)?${escapedName}(?:[?#][^"']*)?\\2`,
    'gi'
  );
  let matches = 0;
  const result = html.replace(pattern, (_, prefix, quote) => {
    matches += 1;
    return `${prefix}${quote}${filename}?v=${versionFor(sources[filename])}${quote}`;
  });
  if (!matches) {
    throw new Error(`src/landing/index.html must contain a relative ${attribute}="${filename}" link.`);
  }
  return result;
}

// The landing source is a complete HTML document. Preserve its layout, head,
// navigation and relative media URLs; only refresh the CSS/JS cache keys.
let index = sources['index.html'].toString('utf8');
index = versionedLink(index, 'link', 'href', 'styles.css');
index = versionedLink(index, 'script', 'src', 'app.js');

const redirects = [
  { file: 'program.html', anchor: 'program', title: 'Программа курса', link: 'Посмотреть программу моего курса' },
  { file: 'practice.html', anchor: 'practice', title: 'Практика на моделях', link: 'Посмотреть, как я показываю практику' },
  { file: 'author.html', anchor: 'author', title: 'Обо мне', link: 'Перейти к рассказу обо мне' },
  { file: 'enroll.html', anchor: 'purchase', title: 'Запись на курс', link: 'Перейти к записи на мой курс' },
];

function redirectPage({ anchor, title, link }) {
  const target = `index.html#${anchor}`;
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} — ART CLEAN EXPERT</title>
  <link rel="canonical" href="${canonicalUrl}">
  <meta http-equiv="refresh" content="0;url=${target}">
  <meta name="robots" content="noindex,follow">
  <style>body{max-width:40rem;margin:10vh auto;padding:1.5rem;font:1rem/1.6 system-ui,sans-serif;background:#f6f4f0;color:#19191b}h1{line-height:1.2}a{color:inherit;text-underline-offset:.2em}a:focus-visible{outline:2px solid currentColor;outline-offset:5px}</style>
</head>
<body>
  <main>
    <h1>${title}</h1>
    <p>Этот раздел теперь находится на главной странице моего курса.</p>
    <p><a href="${target}">${link}</a></p>
  </main>
</body>
</html>
`;
}

const outputs = [
  ['index.html', index],
  ['styles.css', sources['styles.css']],
  ['app.js', sources['app.js']],
  ['review.html', sources['review.html']],
  ['.nojekyll', ''],
  ...redirects.map(page => [page.file, redirectPage(page)]),
];

await mkdir(outputDir, { recursive: true });
await Promise.all(outputs.map(([name, content]) =>
  writeFile(path.join(outputDir, name), content)
));
console.log(`Built ${outputs.length} files in docs/ from src/landing/.`);
