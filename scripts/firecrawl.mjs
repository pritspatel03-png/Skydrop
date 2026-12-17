import Firecrawl from '@mendable/firecrawl-js';
import dotenv from 'dotenv';
import { mkdir, writeFile } from 'node:fs/promises';

const usage = 'npm run web:firecrawl -- <scrape|map|crawl|search> <URL or quoted query> [limit 1-100]';

async function main([mode, target, count, ...extra]) {
  if (!mode || mode === '--help') return console.log(usage);
  if (!['scrape', 'map', 'crawl', 'search'].includes(mode) || !target?.trim() || extra.length)
    throw new Error(usage);
  const limit = Number(count ?? 5);
  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    (mode === 'scrape' && count !== undefined)
  )
    throw new Error(usage);
  if (mode !== 'search') {
    const url = new URL(target);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password)
      throw new Error('Use an HTTP(S) URL without credentials.');
  }
  dotenv.config({ quiet: true });
  const apiKey = process.env.FIRECRAWL_API_KEY?.trim();
  if (!apiKey) throw new Error('Set FIRECRAWL_API_KEY in the root .env or shell.');
  const client = new Firecrawl({ apiKey });
  const scrapeOptions = { formats: ['markdown', 'links'], onlyMainContent: true };
  const actions = {
    scrape: () => client.scrape(target, scrapeOptions),
    map: () => client.map(target, { limit }),
    search: () => client.search(target, { limit, scrapeOptions }),
    crawl: () => client.crawl(target, { limit, scrapeOptions, timeout: 600 }),
  };
  await mkdir('cache/firecrawl', { recursive: true });
  const result = await actions[mode]();
  const file = `cache/firecrawl/${mode}-${Date.now()}.json`;
  await writeFile(file, JSON.stringify({ mode, target, fetchedAt: new Date(), result }, null, 2), {
    flag: 'wx',
  });
  console.log(file);
  if (mode === 'crawl' && result.status !== 'completed')
    throw new Error(`Crawl ended with status ${result.status}. Check the saved results.`);
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error.message.replaceAll(process.env.FIRECRAWL_API_KEY || '\0', '[redacted]'));
  process.exitCode = 1;
});
