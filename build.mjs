import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';

const root = path.dirname(fileURLToPath(import.meta.url));
const pages = [
  { id: 'index', title: 'Мастерство комбинированной чистки лица', nav: 'О курсе', description: 'На моём курсе по комбинированной чистке лица я показываю все восемь этапов на 7 реальных моделях.' },
  { id: 'program', title: 'Программа курса', nav: 'Программа', description: 'Я собрала шесть учебных блоков о комбинированной чистке и отдельный урок о жёлтом пилинге.', layout: 'program.css' },
  { id: 'practice', title: 'Практика на моделях', nav: 'Практика', description: 'На 7 моделях я показываю восемь этапов чистки крупным планом. Сравните мою работу с разными состояниями кожи, мужскую чистку и чистку спины.', layout: 'practice.css' },
  { id: 'author', title: 'Обо мне', nav: 'Обо мне', description: 'Я Елена Климова, практикующий косметолог со стажем 13 лет. Рассказываю, как отзывы клиенток помогли мне пересмотреть выбор пилингов и чему я теперь учу на курсе.', layout: 'author-enroll.css' },
  { id: 'enroll', title: 'Формат обучения и запись', nav: 'Запись', description: 'Рассказываю, как проходит мой курс ART CLEAN EXPERT, что входит в стоимость и как записаться через директ.', layout: 'author-enroll.css' },
];

const siteName = 'Art Clean Expert';
async function assetUrl(name) {
  const bytes = await readFile(path.join(root, 'docs', name));
  const version = createHash('sha256').update(bytes).digest('hex').slice(0, 10);
  return name + '?v=' + version;
}

const brandMark = await assetUrl('assets/ac-monogram.svg');
const commonStyle = await assetUrl('style.css');
const insideStyle = await assetUrl('interior.css');
const script = await assetUrl('main.js');
function brand() {
  return `<a class="brand" href="index.html" aria-label="${siteName}, главная"><img src="${brandMark}" width="40" height="40" alt=""><span class="brand-name" lang="en">Art Clean <span>Expert</span></span></a>`;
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
    ${brand()}
    <nav class="foot-nav" aria-label="Разделы сайта">${links(current, true)}</nav>
    <a class="foot-contact" href="https://www.instagram.com/lena_kosmoc/" target="_blank" rel="noopener noreferrer">Мой профиль @lena_kosmoc</a>
  </div></footer>`;
}

for (const page of pages) {
  let content = await readFile(path.join(root, 'src', 'sections', page.id + '.html'), 'utf8');
  // Browsers restrict local subtitle files when the site is opened from the ZIP.
  for (const [attribute, file] of content.matchAll(/src="(assets\/video\/[\w-]+\.vtt)"/g)) {
    const captions = await readFile(path.join(root, 'docs', file));
    content = content.replace(attribute, `src="data:text/vtt;base64,${captions.toString('base64')}"`);
  }
  // Embed the small silhouette so the original portrait is also masked in an offline ZIP.
  const portraitStyle = page.id === 'index'
    ? `<style>.portrait-window{--portrait-mask:url("data:image/svg+xml;base64,${(await readFile(path.join(root,'docs/assets/elena-silhouette.svg'))).toString('base64')}")}</style>`
    : '';
  const html = `<!doctype html>
<html lang="ru"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#151618"><meta name="description" content="${page.description}">
  <title>${page.id === 'index' ? siteName + ' — ' + page.title : page.title + ' — ' + siteName}</title>
  <link rel="icon" href="${brandMark}" type="image/svg+xml">
  <link rel="preload" href="assets/fonts/rubik-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${commonStyle}">${page.layout ? `<link rel="stylesheet" href="${insideStyle}"><link rel="stylesheet" href="${await assetUrl(page.layout)}">` : ''}
  ${portraitStyle}<script src="${script}" defer></script>
</head><body class="route-${page.id}" id="top">${header(page.id)}
<main id="main">${content}</main>${footer(page.id)}
</body></html>\n`;
  await writeFile(path.join(root, 'docs', page.id + '.html'), html);
}
