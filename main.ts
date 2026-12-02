// adulthood-reviewed - make.fun entry for
// u-hamsyh-adulthood-reviewed-in-one-sentence-c188d3e0.
// Node 22, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-160
// characters of UTF-8 and nothing else.
//
// REVISION NOTES (why each revision improved the entry):
// Draft 1: "One star: the free trial of childhood ended without warning,
//   and now I pay rent, do laundry, and dread Sunday evenings for no
//   reason." (24 words, 133 chars)
//   Weakness 1: "for no reason" is filler - it pads the sentence without
//   adding any truth, breaking judge criterion 5 (every word must earn
//   its place). Weakness 2: "ended without warning" is passive and wordy,
//   and the complaint voice is weak - it reads like a diary line, not a
//   store review (criterion 4).
// Revision 2: "One star: adulthood charged my card after the free trial,
//   and all I got was bills, laundry, and dreading Sunday evenings."
//   (21 words, 121 chars)
//   Fix: "adulthood charged my card" gives the active store/subscription
//   voice - a buyer being billed for something they never ordered - and
//   "all I got was" is the classic disappointed-buyer frame; "bills"
//   names the money pain directly. The filler ending is gone.
//   Weakness 3 (still in revision 2): "dreading Sunday evenings" is a
//   soft two-word verb phrase, and at 21 words the line could still be
//   tighter - the tie-break also rewards fewer bytes.
// Final: "One star: adulthood charged my card after the free trial, and
//   all I got was bills, laundry, and Sunday-evening dread."
//   (20 words, 117 chars)
//   Fix: "Sunday-evening dread" turns the feeling into a noun punchline -
//   sharper, more quotable, one word shorter, four bytes smaller. The
//   entry now names three judge-listed specifics (bills, laundry, Sunday
//   evenings) inside one buyer-complaint sentence.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY = "One star: adulthood charged my card after the free trial, and all I got was bills, laundry, and Sunday-evening dread.";

// Guard the gate: the entry must stay inside its character cap (160)
// and its word cap (25), and stay a single line, since the judge reads
// exactly one line. Reject any hidden control character so the sealed
// scorer sees exactly what the judge reads, and keep the byte size
// equal to the character count: the entry uses a plain hyphen instead
// of an em dash, so no multi-byte character can inflate the size.
if (ENTRY.length < 1 || ENTRY.length > 160 || !ENTRY.trim() || ENTRY.includes('\n')) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 160`);
}
// Parent revision (thinking_revised fix + robustness): the judge reads
// the line exactly as written, so a leading/trailing space or a double
// space would read as sloppiness and waste cap. Reject both.
if (ENTRY !== ENTRY.trim()) {
  throw new Error('entry has leading or trailing whitespace');
}
if (/  /.test(ENTRY)) {
  throw new Error('entry contains a double space');
}
const wordCount = ENTRY.split(/\s+/).filter(Boolean).length;
if (wordCount > 25) {
  throw new Error(`entry is ${wordCount} words, cap is 25`);
}
if (/[\u0000-\u001F\u007F]/.test(ENTRY)) {
  throw new Error('entry contains a control character');
}
// Printable-ASCII-only guard: reject anything outside 0x20-0x7E so
// bytes always equal characters and no multi-byte character can ever
// inflate the size past the cap.
if (/[^\x20-\x7E]/.test(ENTRY)) {
  throw new Error('entry contains a non-printable-ASCII character');
}
if (Buffer.byteLength(ENTRY, 'utf8') > 160) {
  throw new Error(`entry is ${Buffer.byteLength(ENTRY, 'utf8')} bytes, cap is 160 characters`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
// Compare raw bytes (no encoding) so a UTF-8 decoding difference can
// never hide a mismatch.
const roundTrip = readFileSync(target);
if (roundTrip.length !== Buffer.byteLength(ENTRY, 'utf8') || !roundTrip.equals(Buffer.from(ENTRY, 'utf8'))) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${wordCount} words, ${Buffer.byteLength(ENTRY, 'utf8')} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);
