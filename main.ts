// Fastest Log Secret Redactor: Mask PII & Keys.
// Reads /input/<id>.in, writes /output/<id>.out with three replacements in the
// exact order the brief fixes: API tokens, then emails, then card numbers.
// V8's regex engine does each pass in native code; nothing else touches the text.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const IN = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(OUT, { recursive: true });

// Order matters and is the brief's: keys first, so a token inside an
// email-shaped string is masked as a key, never half-eaten as an email.
const KEY = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

for (const name of readdirSync(IN)) {
  if (!name.endsWith('.in')) continue;
  const text = readFileSync(IN + '/' + name, 'utf8');
  const clean = text
    .replace(KEY, '[KEY]')
    .replace(EMAIL, '[EMAIL]')
    .replace(CARD, '[CARD]');
  writeFileSync(OUT + '/' + name.slice(0, -3) + '.out', clean);
}
