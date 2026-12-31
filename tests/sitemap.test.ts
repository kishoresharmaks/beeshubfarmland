import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSitemapEntries,
  buildStaticSitemapEntries,
  escapeXml,
  generateSitemapXml,
  normalizeSitemapBaseUrl,
  parseValidDate,
  renderSitemapXml,
  SitemapEntry,
} from '../lib/sitemap';

function extractLocs(xml: string): string[] {
  const matches = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g));
  return matches.map((m) => m[1]);
}

function extractUrlBlocks(xml: string): Array<{ loc: string; lastmod?: string; changefreq?: string; priority?: string }> {
  const blocks = Array.from(xml.matchAll(/<url>([\s\S]*?)<\/url>/g)).map((m) => m[1]);
  return blocks.map((block) => ({
    loc: block.match(/<loc>(.*?)<\/loc>/)?.[1] || '',
    lastmod: block.match(/<lastmod>(.*?)<\/lastmod>/)?.[1],
    changefreq: block.match(/<changefreq>(.*?)<\/changefreq>/)?.[1],
    priority: block.match(/<priority>(.*?)<\/priority>/)?.[1],
  }));
}

test('1. Static pages without modification metadata do not receive fabricated lastmod', () => {
  const staticEntries = buildStaticSitemapEntries('https://beeshubfarmland.com');
  assert.ok(staticEntries.length === 21, `Expected 21 static URLs, got ${staticEntries.length}`);

  for (const entry of staticEntries) {
    assert.equal(entry.lastModified, undefined, `Static URL ${entry.url} must not have fabricated lastModified`);
  }

  const xml = renderSitemapXml(staticEntries);
  assert.equal(xml.includes('<lastmod>'), false, 'Rendered static XML must omit <lastmod> tags');
});

test('2. Valid product updatedAt values are preserved for IN and SG URLs', () => {
  const productDate = new Date('2026-11-26T10:55:26.768Z');
  const entries = buildSitemapEntries({
    products: [{ _id: 'p1', name: 'Moringa Powder - 200 Gm', updatedAt: productDate }],
    blogPosts: [],
    categories: [],
  });

  const inProduct = entries.find((e) => e.url === 'https://beeshubfarmland.com/product/moringa-powder-200g');
  const sgProduct = entries.find((e) => e.url === 'https://beeshubfarmland.com/sg/product/moringa-powder-200g');

  assert.ok(inProduct, 'Expected India product URL');
  assert.ok(sgProduct, 'Expected Singapore product URL');
  assert.equal(inProduct.lastModified?.toISOString(), productDate.toISOString());
  assert.equal(sgProduct.lastModified?.toISOString(), productDate.toISOString());
});

test('3. Invalid or missing product dates are omitted rather than replaced with current timestamp', () => {
  const entries = buildSitemapEntries({
    products: [
      { _id: 'p-missing', name: 'Honey Jar 500g', updatedAt: undefined },
      { _id: 'p-invalid', name: 'Dates Powder 250g', updatedAt: 'not-a-valid-date' },
      { _id: 'p-nan', name: 'Black Salt 500g', updatedAt: new Date('invalid') },
      { _id: 'p-null', name: 'Turmeric Powder 200g', updatedAt: null },
    ],
    blogPosts: [],
    categories: [],
  });

  const dynamicProducts = entries.filter((e) => e.url.includes('/product/'));
  assert.equal(dynamicProducts.length, 8);
  for (const prod of dynamicProducts) {
    assert.equal(prod.lastModified, undefined, `Invalid/missing date on ${prod.url} should omit lastModified`);
  }

  const xml = renderSitemapXml(entries);
  assert.equal(xml.includes('<lastmod>'), false);
});

test('4. Blog modification dates are preserved when valid and omitted when invalid', () => {
  const validBlogDate = '2026-11-19T13:28:30.363Z';
  const entries = buildSitemapEntries({
    products: [],
    blogPosts: [
      { slug: 'pure-forest-honey', updatedAt: validBlogDate },
      { slug: 'raw-banana-benefits', updatedAt: 'invalid-ts' },
    ],
    categories: [],
  });

  const inValidBlog = entries.find((e) => e.url === 'https://beeshubfarmland.com/blog/pure-forest-honey');
  const sgBlog = entries.find((e) => e.url === 'https://beeshubfarmland.com/sg/blog/pure-forest-honey');
  const inBadDateBlog = entries.find((e) => e.url === 'https://beeshubfarmland.com/blog/raw-banana-benefits');

  assert.equal(inValidBlog?.lastModified?.toISOString(), validBlogDate);
  assert.equal(sgBlog, undefined);
  assert.equal(inBadDateBlog?.lastModified, undefined);
});

test('5. Category modification dates are preserved when valid and omitted when invalid', () => {
  const catDate = new Date('2026-11-30T06:54:37.174Z');
  const entries = buildSitemapEntries({
    products: [],
    blogPosts: [],
    categories: [
      { name: 'Healthy Foods', updatedAt: catDate },
      { name: 'Powder', updatedAt: undefined },
    ],
  });

  const inHealthy = entries.find(
    (e) => e.url === 'https://beeshubfarmland.com/shop?category=Healthy%20Foods'
  );
  const sgHealthy = entries.find(
    (e) => e.url === 'https://beeshubfarmland.com/sg?category=Healthy%20Foods'
  );
  const inPowder = entries.find(
    (e) => e.url === 'https://beeshubfarmland.com/shop?category=Powder'
  );

  assert.equal(inHealthy?.lastModified?.toISOString(), catDate.toISOString());
  assert.equal(sgHealthy?.lastModified?.toISOString(), catDate.toISOString());
  assert.equal(inPowder?.lastModified, undefined);
});

test('6. India and Singapore URLs preserve exact regional structure without /sg/private-label or /sg/services', () => {
  const entries = buildStaticSitemapEntries('https://beeshubfarmland.com');
  const urls = new Set(entries.map((e) => e.url));

  const expectedIndia = [
    'https://beeshubfarmland.com',
    'https://beeshubfarmland.com/shop',
    'https://beeshubfarmland.com/gift',
    'https://beeshubfarmland.com/our-story',
    'https://beeshubfarmland.com/about',
    'https://beeshubfarmland.com/contact',
    'https://beeshubfarmland.com/blog',
    'https://beeshubfarmland.com/shipping-policy',
    'https://beeshubfarmland.com/return-policy',
    'https://beeshubfarmland.com/privacy-policy',
    'https://beeshubfarmland.com/terms',
    'https://beeshubfarmland.com/private-label',
    'https://beeshubfarmland.com/services',
  ];

  const expectedSg = [
    'https://beeshubfarmland.com/sg',
    'https://beeshubfarmland.com/sg/our-story',
    'https://beeshubfarmland.com/sg/about',
    'https://beeshubfarmland.com/sg/contact',
    'https://beeshubfarmland.com/sg/shipping-policy',
    'https://beeshubfarmland.com/sg/return-policy',
    'https://beeshubfarmland.com/sg/privacy-policy',
    'https://beeshubfarmland.com/sg/terms',
  ];

  for (const url of [...expectedIndia, ...expectedSg]) {
    assert.ok(urls.has(url), `Missing expected URL: ${url}`);
  }

  assert.equal(urls.has('https://beeshubfarmland.com/sg/shop'), false);
  assert.equal(urls.has('https://beeshubfarmland.com/sg/gift'), false);
  assert.equal(urls.has('https://beeshubfarmland.com/sg/blog'), false);
  assert.equal(urls.has('https://beeshubfarmland.com/sg/private-label'), false);
  assert.equal(urls.has('https://beeshubfarmland.com/sg/services'), false);
});

test('7. White-label and private-label categories remain India-only', () => {
  const entries = buildSitemapEntries({
    products: [],
    blogPosts: [],
    categories: [
      { name: 'Product (White Label)', updatedAt: '2026-08-28T17:13:57.575Z' },
      { name: 'Private Label Honey', updatedAt: '2026-08-28T17:13:57.575Z' },
      { name: 'Oil', updatedAt: '2026-08-22T16:54:26.859Z' },
    ],
  });

  const urls = entries.map((e) => e.url);
  assert.ok(urls.includes('https://beeshubfarmland.com/shop?category=Product%20(White%20Label)'));
  assert.ok(urls.includes('https://beeshubfarmland.com/shop?category=Private%20Label%20Honey'));
  assert.equal(urls.includes('https://beeshubfarmland.com/sg?category=Product%20(White%20Label)'), false);
  assert.equal(urls.includes('https://beeshubfarmland.com/sg?category=Private%20Label%20Honey'), false);
  assert.ok(urls.includes('https://beeshubfarmland.com/sg?category=Oil'));
});

test('8. Duplicate URLs are removed cleanly', () => {
  const entries = buildSitemapEntries({
    products: [
      { _id: '1', name: 'Moringa Powder - 200 Gm', updatedAt: '2026-11-26T10:55:26.768Z' },
      { _id: '2', name: 'Moringa Powder 200g', updatedAt: '2026-11-27T10:55:26.768Z' },
    ],
    blogPosts: [
      { slug: 'pure-honey', updatedAt: '2026-11-19T13:28:30.363Z' },
      { slug: 'pure-honey', updatedAt: '2026-11-20T13:28:30.363Z' },
    ],
    categories: [
      { name: 'Powder', updatedAt: '2026-11-30T06:54:30.243Z' },
      { name: 'Powder', updatedAt: '2026-12-01T06:54:30.243Z' },
    ],
  });

  const urls = entries.map((e) => e.url);
  assert.equal(urls.length, new Set(urls).size, 'Duplicate URLs must be deduplicated');
});

test('9. XML escaping properly encodes &, <, >, ", and single quotes', () => {
  const raw = 'https://beeshubfarmland.com/shop?a=1&b="two"<three>\'four\'';
  const escaped = escapeXml(raw);
  assert.equal(
    escaped,
    'https://beeshubfarmland.com/shop?a=1&amp;b=&quot;two&quot;&lt;three&gt;&apos;four&apos;'
  );

  const customEntry: SitemapEntry = {
    url: 'https://beeshubfarmland.com/shop?category=Natural&region=SG',
    changeFrequency: 'weekly',
    priority: 0.85,
  };
  const xml = renderSitemapXml([customEntry]);
  assert.ok(xml.includes('<loc>https://beeshubfarmland.com/shop?category=Natural&amp;region=SG</loc>'));
});

test('10. Database connection failure gracefully returns valid static sitemap entries without lastmod', async () => {
  const xml = await generateSitemapXml(async () => {
    throw new Error('MongoNetworkError: connection timed out');
  });

  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  assert.equal(xml.includes('<lastmod>'), false, 'Fallback XML must not fabricate <lastmod>');

  const locs = extractLocs(xml);
  assert.equal(locs.length, 21);
  assert.ok(locs.includes('https://beeshubfarmland.com'));
  assert.ok(locs.includes('https://beeshubfarmland.com/sg'));
  assert.ok(locs.includes('https://beeshubfarmland.com/private-label'));
});

test('11. No URL contains undefined, null, or malformed paths', () => {
  const entries = buildSitemapEntries({
    products: [
      { _id: undefined, name: undefined },
      { _id: null, name: '' },
      { _id: 'null', name: '' },
      { _id: 'valid123', name: 'Pure Forest Honey' },
    ],
    blogPosts: [
      { slug: undefined },
      { slug: null },
      { slug: '' },
      { slug: 'undefined' },
      { slug: 'null' },
      { slug: 'valid-story' },
    ],
    categories: [{ name: '' }, { name: 'null' }, { name: 'undefined' }, { name: 'Soap' }],
  });

  for (const entry of entries) {
    assert.equal(entry.url.includes('/undefined'), false, `Malformed URL found: ${entry.url}`);
    assert.equal(entry.url.includes('/null'), false, `Malformed URL found: ${entry.url}`);
    assert.equal(entry.url.endsWith('/product/'), false, `Empty product slug: ${entry.url}`);
    assert.equal(entry.url.endsWith('/blog/'), false, `Empty blog slug: ${entry.url}`);
  }

  assert.ok(entries.some((e) => e.url === 'https://beeshubfarmland.com/product/pure-forest-honey'));
  assert.ok(entries.some((e) => e.url === 'https://beeshubfarmland.com/blog/valid-story'));
});

test('12. No unexpected or www hostnames appear in generated URLs', () => {
  assert.equal(normalizeSitemapBaseUrl('https://www.beeshubfarmland.com/'), 'https://beeshubfarmland.com');

  const entries = buildSitemapEntries(
    {
      products: [{ _id: 'p1', name: 'Honey 500g', updatedAt: '2026-12-01T00:00:00.000Z' }],
      blogPosts: [{ slug: 'test-post', updatedAt: '2026-12-01T00:00:00.000Z' }],
      categories: [{ name: 'Oil', updatedAt: '2026-12-01T00:00:00.000Z' }],
    },
    'https://www.beeshubfarmland.com/'
  );

  for (const entry of entries) {
    const parsed = new URL(entry.url);
    assert.equal(parsed.protocol, 'https:');
    assert.equal(parsed.hostname, 'beeshubfarmland.com');
    assert.equal(parsed.hostname.startsWith('www.'), false);
  }

  // Validate parseValidDate rejects booleans and invalid inputs
  assert.equal(parseValidDate(true), undefined);
  assert.equal(parseValidDate(''), undefined);
  assert.equal(parseValidDate(0), undefined);
  assert.ok(parseValidDate('2026-12-14T15:43:26.806Z') instanceof Date);

  const xml = renderSitemapXml(entries);
  const blocks = extractUrlBlocks(xml);
  assert.ok(blocks.length > 22);
});
