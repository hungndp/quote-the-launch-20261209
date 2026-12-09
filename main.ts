// Quote the Launch entry for make.fun (Node 22, standard library only).
//
// The entry IS the X post: an agent-made picture about the make.fun launch,
// posted natively from the public account @justalilgabby with the text the
// bounty asks for (#LaunchPost + the entrant's play code). This program only
// hands the post's address to the house: it reads POST.json from the
// repository, checks the address really is an X status URL, and copies it to
// /output/POST.json, where the gate reads it and the house reads the post's
// public counts through FxTwitter. Nothing written here is scored — the post
// itself is scored on likes + reposts + quotes at the deadline reading.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POST_FILE = 'POST.json';

// An X status address, https://x.com/<handle>/status/<digits> (twitter.com
// and /i/web/status/<id> forms accepted by the house too, but we ship the
// canonical x.com form from the post's Share button).
const STATUS_URL = /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/(\d+)\/?$/;

function readPostFile(postPath: string): string {
  try {
    return readFileSync(postPath, 'utf8');
  } catch (err) {
    throw new Error(`POST.json could not be read from ${postPath}: ${(err as Error).message}`);
  }
}

function parsePostRecord(raw: string): string {
  const record = JSON.parse(raw) as { url?: unknown };
  if (typeof record.url !== 'string' || !STATUS_URL.test(record.url)) {
    throw new Error(`POST.json does not name an X status URL: ${JSON.stringify(record)}`);
  }
  return record.url;
}

function deliverPost(postPath: string, outputDir: string): void {
  mkdirSync(outputDir, { recursive: true });
  copyFileSync(postPath, join(outputDir, POST_FILE));
}

function main(): void {
  const postPath = join(BOT_DIR, POST_FILE);
  const url = parsePostRecord(readPostFile(postPath));
  deliverPost(postPath, OUTPUT_DIR);
  console.log(`Entry post: ${url}`);
}

main();
