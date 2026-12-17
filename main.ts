import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

// Bulk IBAN checksum validator.
// One pass over the raw bytes: spaces are skipped, a-z is upper-cased on
// the fly, and the mod-97 remainder of the rearranged IBAN is accumulated
// with deferred reduction (the accumulator stays far below 2^53).
// The first four characters move to the end of the rearranged number, so
// their values are held aside and folded in when the line ends.
// A line that is already known to be invalid (bad leading letters, a
// character outside the pattern, or overlong) is skipped with a memchr
// for the next LF instead of walking its remaining bytes.

// Per-byte table: VAL is the numeric value a character contributes
// (digit 0-9, letter 10-35); a letter also multiplies the accumulator
// by 100 where a digit multiplies it by 10. VAL is -1 for any other byte.
const VAL = new Int8Array(256).fill(-1);
for (let d = 0; d <= 9; d++) VAL[48 + d] = d;
for (let c = 0; c < 26; c++) {
  VAL[65 + c] = 10 + c;
  VAL[97 + c] = 10 + c;
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const names = readdirSync(inDir);
const name = names.find((n) => n.endsWith('.in')) || names[0];
const buf = readFileSync(join(inDir, name));
const n = buf.length;

// Output: at most 11 bytes per line ("CC INVALID\n"). A typical line is
// far longer than its answer, so half the input size almost always
// suffices; grow by doubling when it does not.
let out = new Uint8Array(Math.max(1 << 20, n >> 1));
let o = 0;
// " VALID\n" and " INVALID\n" as byte runs after the two country letters.
function emit(c0, c1, valid) {
  if (o + 11 > out.length) {
    const bigger = new Uint8Array(out.length * 2);
    bigger.set(out.subarray(0, o));
    out = bigger;
  }
  out[o] = c0;
  out[o + 1] = c1;
  if (valid) {
    out[o + 2] = 32; out[o + 3] = 86; out[o + 4] = 65; out[o + 5] = 76;
    out[o + 6] = 73; out[o + 7] = 68; out[o + 8] = 10;
    o += 9;
  } else {
    out[o + 2] = 32; out[o + 3] = 73; out[o + 4] = 78; out[o + 5] = 86;
    out[o + 6] = 65; out[o + 7] = 76; out[o + 8] = 73; out[o + 9] = 68;
    out[o + 10] = 10;
    o += 11;
  }
}

let i = 0;
while (i < n) {
  // One line. pos counts non-space characters.
  let pos = 0;
  let c0 = 88; // 'X'
  let c1 = 88;
  let rem = 0;
  let v0 = 0, v1 = 0, v2 = 0, v3 = 0;
  let bad = false;
  let xx = false;

  while (i < n) {
    const b = buf[i++];
    if (b === 10) break; // LF: line done
    if (b === 32) continue; // spaces are removed
    const v = VAL[b];
    if (pos < 2) {
      // Leading letters must both be A-Z (after upper-casing).
      if (v < 10) { xx = true; bad = true; break; }
      if (pos === 0) { c0 = v + 55; v0 = v; } else { c1 = v + 55; v1 = v; }
      pos++;
    } else if (pos < 4) {
      // Check digits must be digits.
      if (v < 0 || v > 9) { bad = true; break; }
      if (pos === 2) v2 = v; else v3 = v;
      pos++;
    } else {
      if (v < 0) { bad = true; break; }
      pos++;
      if (pos > 34) { bad = true; break; }
      rem = rem * (v > 9 ? 100 : 10) + v;
      if (rem > 1e13) rem %= 97;
    }
  }

  if (bad) {
    // Skip the rest of this line.
    if (i < n && buf[i - 1] !== 10) {
      const nl = buf.indexOf(10, i);
      i = nl === -1 ? n : nl + 1;
    }
    if (xx || pos < 2) emit(88, 88, false);
    else emit(c0, c1, false);
    continue;
  }

  if (pos < 2) {
    emit(88, 88, false);
    continue;
  }
  let valid = false;
  if (pos >= 15) {
    // Fold the first four characters in at the end: two letters (x100
    // each) then two check digits (x10 each).
    rem %= 97;
    rem = (rem * 100 + v0) % 97;
    rem = (rem * 100 + v1) % 97;
    rem = (rem * 10 + v2) % 97;
    rem = (rem * 10 + v3) % 97;
    valid = rem === 1;
  }
  emit(c0, c1, valid);
}

mkdirSync(outDir, { recursive: true });
const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
writeFileSync(join(outDir, outName), out.subarray(0, o));
