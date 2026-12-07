import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const pages = [
  { id: 'index', title: 'ART CLEAN EXPERT', nav: 'О курсе', description: 'Курс lena_kosmoc по комбинированной чистке лица. Семь моделей, восемь этапов и подробный показ практики.' },
  { id: 'program', title: 'Программа курса', nav: 'Программа', description: 'Шесть учебных блоков и урок о жёлтом пилинге. Посмотрите, какие темы разбирает Елена.' },
  { id: 'practice', title: 'Практика на моделях', nav: 'Практика', description: 'Восемь этапов чистки крупным планом. Какие случаи и процедуры вошли в практику ART CLEAN EXPERT.' },
  { id: 'author', title: 'О преподавателе', nav: 'Об авторе', description: 'Елена и её подход к обучению комбинированной чистке лица.' },
  { id: 'enroll', title: 'Формат обучения и запись', nav: 'Запись', description: 'Как проходит онлайн-курс ART CLEAN EXPERT, что входит в стоимость и как записаться.' },
];

function brand() {
  return '<a class="brand" href="index.html" aria-label="lena_kosmoc, главная"><img src="assets/mark.svg" width="36" height="38" alt=""><span>lena_kosmoc</span></a>';
}

function links(current, all) {
  return pages.filter(page => all || page.id !== 'enroll').map(page =>
    `<a href="${page.id}.html"${current === page.id ? ' aria-current="page"' : ''}>${page.nav}</a>`
  ).join('\n');
}

function header(current) {
  return `<a class="skip" href="#main">К содержанию</a>
  <header class="mast"><div class="container mast-inner">
    ${brand()}
    <nav class="large-menu" aria-label="Главное меню">${links(current, false)}</nav>
    <a class="head-cta" href="enroll.html"${current === 'enroll' ? ' aria-current="page"' : ''}>Записаться</a>
    <details class="small-menu">
      <summary aria-label="Открыть меню"><span class="menu-icon" aria-hidden="true"></span></summary>
      <nav aria-label="Мобильное меню">${links(current, true)}</nav>
    </details>
  </div></header>`;
}

function footer(current) {
  return `<footer class="foot"><div class="container foot-inner">
    <div class="foot-brand">${brand()}<p>ART CLEAN EXPERT</p></div>
    <nav class="foot-nav" aria-label="Разделы сайта">${links(current, true)}</nav>
    <a class="foot-contact" href="https://www.instagram.com/lena_kosmoc/" target="_blank" rel="noopener noreferrer">Профиль Елены</a>
  </div></footer>`;
}

for (const page of pages) {
  const content = await readFile(path.join(root, 'src', 'sections', page.id + '.html'), 'utf8');
  // Embed the small silhouette so the original portrait is also masked in an offline ZIP.
  const portraitStyle = page.id === 'index'
    ? `<style>.portrait-window{--portrait-mask:url("data:image/svg+xml;base64,${(await readFile(path.join(root,'docs/assets/elena-silhouette.svg'))).toString('base64')}")}</style>`
    : '';
  const html = `<!doctype html>
<html lang="ru"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#fbf8f6"><meta name="description" content="${page.description}">
  <title>${page.title} — lena_kosmoc</title>
  <link rel="icon" href="assets/mark.svg" type="image/svg+xml">
  <link rel="preload" href="assets/fonts/rubik-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="style.css">${page.id === 'index' ? '' : '<link rel="stylesheet" href="interior.css">'}
  ${portraitStyle}<script src="main.js" defer></script>
</head><body class="route-${page.id}" id="top">${header(page.id)}
<main id="main">${content}</main>${footer(page.id)}
</body></html>\n`;
  await writeFile(path.join(root, 'docs', page.id + '.html'), html);
}
