const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const portadas = {
  es: '/',
  en: '/en/learn-languages/',
  de: '/de/sprachen-lernen/',
  fr: '/fr/apprendre-une-langue/',
  bg: '/bg/nauchi-ezik/',
};
const portada = (lengua) => read(path.join(portadas[lengua], 'index.html'));

test('the main download actions open the App Store directly', () => {
  // The link may carry the campaign (`?pt=…&ct=…`), so App Store Connect can tell which part of the site works.
  const store = 'https://apps\\.apple\\.com/app/id6815879332(\\?[^"]*)?';
  for (const lengua of Object.keys(portadas)) {
    const page = portada(lengua);
    assert.match(page, new RegExp(`class="[^"]*nav-cta[^"]*" href="${store}"`));
    assert.match(page, new RegExp(`class="[^"]*hero-store[^"]*" href="${store}"`));
  }
});

test('visitors can find cookie information without an active signup form', () => {
  const page = read('index.html');
  assert.match(page, /href="\/cookies\/"/);
  assert.doesNotMatch(page, /sibforms\.com|<form[\s>]/);
  assert.match(read('cookies/index.html'), /Cloudflare/);
});

test('the blog has a crawlable guide and no third-party font request', () => {
  const home = read('index.html');
  const blog = read('blog/index.html');
  const guide = read('blog/como-recordar-vocabulario/index.html');
  const sitemap = read('sitemap.xml');
  assert.match(home, /href="\/blog\/"/);
  assert.match(blog, /href="\/blog\/como-recordar-vocabulario\/"/);
  assert.match(guide, /<link rel="canonical" href="https:\/\/rivalword\.online\/blog\/como-recordar-vocabulario\/"/);
  assert.match(sitemap, /\/blog\/como-recordar-vocabulario\//);
  assert.doesNotMatch(home, /fonts\.googleapis\.com/);
});

test('each language has its own front page and they all point to each other', () => {
  const sitemap = read('sitemap.xml');
  for (const lengua of Object.keys(portadas)) {
    const page = portada(lengua);
    assert.match(page, new RegExp(`<html lang="${lengua}">`));
    assert.match(page, new RegExp(`<link rel="canonical" href="https://rivalword\\.online${portadas[lengua]}"`));
    assert.match(sitemap, new RegExp(`<loc>https://rivalword\\.online${portadas[lengua]}</loc>`));
    for (const otra of Object.keys(portadas))
      assert.match(page, new RegExp(`hreflang="${otra}" href="https://rivalword\\.online${portadas[otra]}"`));
  }
});

test('the demo has the two answers of the app, not the four of the old cards', () => {
  const page = read('index.html') + read('assets/site.js');
  assert.match(page, /No lo sabía/);
  assert.match(page, /"Lo sabía"/);
  assert.doesNotMatch(page, /[Mm]uy difícil|ArrowUp|ArrowDown/);
});
