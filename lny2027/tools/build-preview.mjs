// プレビュー（lny2027/index.html）と、BUILD.md の入力表を作るスクリプト
//   node lny2027/tools/build-preview.mjs
// 元データ：drupal/blocks/*.html（テキストブロックにそのまま貼る HTML）と drupal/entries.json（フォーム入力内容）
// プレビューは Drupal の出力マークアップ（kix_ui）を近似して組み立てる。本番の見た目は kix_ui テーマの CSS で決まる
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const entries = JSON.parse(read('drupal/entries.json'));

// ---- ページ構成（Layout Builder に上から順に置くブロック） ----
export const LAYOUT = [
  { no: '01', name: 'KV・タイトル・開催状況', type: 'text', file: '01-kv.html', block: { class: 'bg-white pt-10' } },
  { no: '02', name: 'ページ内ナビ', type: 'page_nav_links', data: 'pageNav', block: { class: 'overflow-hidden' } },
  { no: '03', name: 'キャンペーン概要', type: 'text', file: '03-about.html', block: { class: 'bg-white py-10' } },
  { no: '04', name: '参加方法（3ステップ）', type: 'cards', data: 'steps', title: '参加方法はかんたん3ステップ',
    block: { class: 'bg-grey-100 py-10', id: 'lny-how' }, cols: { sm: 12, md: 4, lg: 4 }, cardClass: 'bg-white text-center', icon: true, after: '04-how-note.html' },
  { no: '05', name: '景品', type: 'text', file: '05-prize.html', block: { class: 'bg-white py-10' } },
  { no: '06', name: '抽選会場MAP', type: 'text', file: '06-map.html', block: { class: 'bg-grey-100 py-10' } },
  { no: '07', name: 'こんなレシートも対象（KDF事前予約＋ブティック）', type: 'cards', data: 'receipts', title: 'こんなレシートも抽選の対象です',
    block: { class: 'bg-white py-10', id: 'lny-more' }, cols: { sm: 12, md: 6, lg: 6 } },
  { no: '08', name: '春節おすすめ（1店舗1枠）', type: 'teasers', data: 'picks', title: '春節おすすめ商品・特典',
    subtitle: '関空の各店舗から、春節にぴったりの限定商品や購入特典をご紹介します',
    block: { class: 'bg-grey-100 py-10' }, list: { class: 'lny-pick', id: 'lny-pick' }, cols: { sm: 6, md: 4, lg: 3 } },
  { no: '09', name: '注意事項', type: 'text', file: '09-notes.html', block: { class: 'bg-white py-10' } },
  { no: '10', name: '主催', type: 'text', file: '10-organizer.html', block: { class: 'bg-white pb-10' } },
  { no: '99', name: 'LP用CSS・JS（画面には出ない）', type: 'text', file: '99-style-script.html', block: { class: '' } },
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attrs = (o = {}) => Object.entries(o).filter(([, v]) => v).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
const colClass = (c) => `col-span-${c.sm} md:col-span-${c.md} lg:col-span-${c.lg}`;
const wrap = (inner, block) => `<div class="layout layout--onecol"><div class="layout__region layout__region--content">
<div${attrs({ class: `block ${block.class || ''}`.trim(), id: block.id })}>
${inner}
</div></div></div>`;

// kix_ui の SVG スプライト（icon-colors.svg）の代わりの簡易アイコン
const ICONS = {
  colors_shopping: '<path d="M10 16h28l-2 26H12z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M17 16v-3a7 7 0 0 1 14 0v3" fill="none" stroke="currentColor" stroke-width="3"/>',
  colors_map: '<path d="M24 6a12 12 0 0 0-12 12c0 9 12 24 12 24s12-15 12-24A12 12 0 0 0 24 6z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="18" r="4" fill="currentColor"/>',
  colors_events: '<rect x="8" y="10" width="32" height="30" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 18h32M16 6v8M32 6v8" stroke="currentColor" stroke-width="3"/><path d="M19 29l4 4 8-8" fill="none" stroke="currentColor" stroke-width="3"/>',
};

function pickText(p) {
  return `<p class="lny-pick__shop">${esc(p.shop)}</p><p>${esc(p.desc)}</p><p class="lny-price">${esc(p.price)}</p><p class="lny-term">${esc(p.term)}</p>` +
    `<p class="lny-term">${p.loc ? esc(p.loc) : '<span class="lny-tbd">店舗の場所：要確認</span>'}</p>`;
}

function renderSection(s) {
  if (s.type === 'text') {
    return wrap(`<div class="container text-component field field-body">\n${read('drupal/blocks/' + s.file).trim()}\n</div>`, s.block);
  }
  if (s.type === 'page_nav_links') {
    const items = entries[s.data].map((l) => `<li class="primary-links-item"><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join('');
    return wrap(`<nav class="primary-links primary-links-tab"><div class="primary-links-tab-sticky"><div class="primary-links-items"><ul>${items}</ul></div></div></nav>`, s.block);
  }
  const items = entries[s.data].map((e) => {
    let inner;
    if (s.type === 'teasers') {
      inner = `<div class="teaser teaser-medium"><div class="teaser_link teaser_image"><img loading="lazy" src="${esc(e.image)}" width="400" height="400" alt="${esc(e.alt)}"></div>
<div class="teaser_content"><div class="teaser_content_inner"><div class="teaser_tags teaser_tags--default">${esc(e.tag)}</div><h3 class="teaser_title">${esc(e.title)}</h3><div class="teaser_text">${pickText(e)}</div></div></div></div>`;
    } else {
      const icon = s.icon ? `<div class="card__icon"><svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[e.icon] || ''}</svg></div>` : '';
      const cls = `${s.cardClass || e.bg + ' p-10'} card ${s.icon ? 'card-type-icon' : ''} card-default text-default`.replace(/\s+/g, ' ');
      inner = `<div class="${cls}"><div class="card-button-inside">${icon}<div class="card__content"><h3 class="card__title">${esc(e.title)}</h3><div class="card__text">${e.text}</div></div></div></div>`;
    }
    return `<div class="list_teaser ${colClass(s.cols)}">${inner}</div>`;
  }).join('\n');
  const sub = s.subtitle ? `<h3 class="list_sub_title">${esc(s.subtitle)}</h3>` : '';
  const list = `<div${attrs({ class: `list list-default ${s.list?.class || ''}`.trim(), id: s.list?.id })}><div class="list_inside">${sub}<div class="list_teasers">\n${items}\n</div></div></div>`;
  const after = s.after ? `\n<div class="text-component field field-body">${read('drupal/blocks/' + s.after).trim()}</div>` : '';
  return wrap(`<div class="container card-component container-component has-title card-component-title-normal-center"><div class="card-component_inside">
<div class="component_header"><h2 class="component_title"><span class="component_title_text">${esc(s.title)}</span></h2></div>
<div class="card-component_content">${list}${after}</div></div></div>`, s.block);
}

const body = LAYOUT.map((s) => `<!-- ${s.no} ${s.name} -->\n${renderSection(s)}`).join('\n\n');
const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>KIX LUNAR NEW YEAR｜買って当てよう、お年玉！（試作プレビュー）</title>
<!-- 自動生成ファイル：直接編集せず drupal/ 以下を直して node tools/build-preview.mjs を実行 -->
<link rel="stylesheet" href="preview/kix-ui-mock.css">
</head>
<body>
<header class="mock-header"><div class="mock-header__inner"><div class="mock-header__logo"><span>◆</span> KIX</div><nav class="mock-header__nav"><span>フライト</span><span>空港で過ごす</span><span>アクセス</span><span>お困りですか？</span></nav><div class="mock-header__lang">日本語 ▾</div></div></header>
<p class="mock-label">プレビュー：ここから下が Layout Builder に置くブロック（ヘッダー・フッターはダミー、見た目は kix_ui の近似）</p>
<main>
${body}
</main>
<footer class="mock-footer">既存サイトのフッター（ダミー）</footer>
</body>
</html>
`;
writeFileSync(join(root, 'index.html'), html);

// ---- BUILD.md の入力表を更新 ----
const md = [];
md.push('| No | ブロック | コンポーネント | ブロックの属性（Component Attributes） | 中身 |', '|---|---|---|---|---|');
for (const s of LAYOUT) {
  const comp = { text: 'テキスト', page_nav_links: 'ページ内リンク（page_nav_links）', cards: 'コンテナ ＞ リスト ＞ カード', teasers: 'コンテナ ＞ リスト ＞ ティーザー（View mode: Medium）' }[s.type];
  const at = [s.block.class && `class: \`${s.block.class}\``, s.block.id && `id: \`${s.block.id}\``, s.list && `リストに class: \`${s.list.class}\` / id: \`${s.list.id}\``].filter(Boolean).join('<br>') || '—';
  const what = s.file ? `\`blocks/${s.file}\` をソース編集で貼る` + (s.after ? '' : '') : s.type === 'page_nav_links' ? '下の「ページ内ナビ」表' : `下の「${s.name}」表` + (s.after ? `／リストの後にテキスト \`blocks/${s.after}\`` : '');
  md.push(`| ${s.no} | ${s.name} | ${comp} | ${at} | ${what} |`);
}
md.push('', '### ページ内ナビ', '', '| 表示名 | リンク |', '|---|---|', ...entries.pageNav.map((l) => `| ${l.label} | \`${l.href}\` |`));
const strip = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const cardTable = (s) => {
  const rows = entries[s.data];
  if (s.type === 'teasers') {
    return ['| # | 画像 | タグ | タイトル | 本文：店舗名 | 本文：説明 | 本文：価格・条件 | 本文：期間 |', '|---|---|---|---|---|---|---|---|',
      ...rows.map((p, i) => `| ${i + 1} | ${p.image.split('/').pop()} | ${p.tag} | ${p.title} | ${p.shop} | ${p.desc} | ${p.price} | ${p.term} |`)];
  }
  return ['| # | ' + (s.icon ? 'アイコン | ' : '背景 | ') + 'タイトル | 本文 |', '|---|---|---|---|',
    ...rows.map((c, i) => `| ${i + 1} | ${s.icon ? '`' + c.icon + '`' : '`' + c.bg + '`'} | ${c.title} | ${strip(c.text)} |`)];
};
for (const s of LAYOUT.filter((x) => x.type === 'cards' || x.type === 'teasers')) {
  md.push('', `### ${s.no} ${s.name}`, '', `コンテナのタイトル：「${s.title}」` + (s.subtitle ? `／リストのサブタイトル：「${s.subtitle}」` : ''),
    `リストの列数：PC ${12 / s.cols.lg}列・タブレット ${12 / s.cols.md}列・スマホ ${12 / s.cols.sm}列`, '', ...cardTable(s));
  if (s.type !== 'teasers') md.push('', '本文のリッチテキスト（ボタン等を含む）は `drupal/entries.json` の text をソース編集で貼る。');
  else md.push('', '本文は `<p class="lny-pick__shop">店舗名</p><p>説明</p><p class="lny-price">価格・条件</p><p class="lny-term">期間</p>` の形でソース編集から入れると、LP用CSSで整形される。');
}
const buildPath = join(root, 'drupal/BUILD.md');
const cur = readFileSync(buildPath, 'utf8');
const START = '<!-- GENERATED:START -->', END = '<!-- GENERATED:END -->';
const next = cur.replace(new RegExp(`${START}[\\s\\S]*${END}`), `${START}\n${md.join('\n')}\n${END}`);
writeFileSync(buildPath, next);
console.log('wrote index.html and updated drupal/BUILD.md');

// ---- 1ファイルで開ける版（CSS・画像を埋め込み）：dist/lny2027-preview.html ----
import { mkdirSync } from 'node:fs';
const mime = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml' };
const dataUri = (p) => `data:${mime[p.split('.').pop()]};base64,${readFileSync(join(root, p)).toString('base64')}`;
let single = html
  .replace('<link rel="stylesheet" href="preview/kix-ui-mock.css">', `<style>\n${read('preview/kix-ui-mock.css')}</style>`)
  .replace(/(src|href)="(images\/[^"]+)"/g, (_, a, p) => `${a}="${dataUri(p)}"`);
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/lny2027-preview.html'), single);
console.log('wrote dist/lny2027-preview.html');
