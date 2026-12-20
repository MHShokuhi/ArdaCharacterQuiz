// Generate public/og-image.png (1200x630).
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const W = 1200,
  H = 630;
const img = Buffer.alloc(W * H * 3);

function px(x, y, r, g, b) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  img[i] = r;
  img[i + 1] = g;
  img[i + 2] = b;
}
function rect(x0, y0, w, h, r, g, b) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) px(x, y, r, g, b);
}

// bg
rect(0, 0, W, H, 0x0a, 0x13, 0x10);
// green frame: bottom, left and right sides only. The top edge is the blue
// heraldic bar below (a green top rect here would be painted over by it).
rect(24, H - 32, W - 48, 8, 0x2b, 0xb6, 0x73);
rect(24, 24, 8, H - 48, 0x2b, 0xb6, 0x73);
rect(W - 32, 24, 8, H - 48, 0x2b, 0xb6, 0x73);
// top heraldic bar
rect(24, 24, W - 48, 8, 0x1b, 0x3a, 0x5c);

// shield (simplified), centered
const cx = W / 2,
  cy = H / 2 + 10,
  sw = 240,
  sh = 264;
const sx = cx - sw / 2,
  sy = cy - sh / 2;
function inShield(x, y) {
  if (x < sx || x > sx + sw || y < sy || y > sy + sh) return false;
  const top = sy,
    bot = sy + sh;
  if (y < top + sh * 0.55) return true;
  // taper to point
  const t = (y - (top + sh * 0.55)) / (bot - (top + sh * 0.55));
  const half = (sw / 2) * (1 - t);
  return x > cx - half && x < cx + half;
}
// fill shield halves
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    if (!inShield(x, y)) continue;
    if (x < cx) px(x, y, 0x1b, 0x3a, 0x5c);
    else px(x, y, 0x2b, 0xb6, 0x73);
  }
// shield border
for (let y = sy - 2; y < sy + sh + 2; y++)
  for (let x = sx - 2; x < sx + sw + 2; x++) {
    const edge =
      inShield(x, y) && (!inShield(x - 1, y) || !inShield(x + 1, y) || !inShield(x, y - 1) || !inShield(x, y + 1));
    if (edge) px(x, y, 0xfd, 0xf6, 0xe3);
  }
// center star
function star(cxp, cyp, r, rr, gg, bb) {
  for (let y = cyp - r; y <= cyp + r; y++)
    for (let x = cxp - r; x <= cxp + r; x++) {
      // five-lobed radial star approximation via angle/radius
      const dx = x - cxp,
        dy = y - cyp;
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx) + Math.PI / 2;
      const k = 5;
      const rIn = r * 0.45;
      const spike = rIn + (r - rIn) * Math.pow(Math.max(0, Math.cos(k * ang)), 2);
      if (d <= spike) px(x, y, rr, gg, bb);
    }
}
star(Math.round(cx), Math.round(cy + sh * 0.02), Math.round(sw * 0.16), 0xfd, 0xf6, 0xe3);

// ---- PNG encode ----
function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}
function chunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}
// raw scanlines with filter byte 0
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) {
  raw[y * (W * 3 + 1)] = 0;
  img.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8;
ihdr[9] = 2; // 8-bit RGB
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
const __dirname = dirname(fileURLToPath(import.meta.url));
const out = join(__dirname, '..', 'public', 'og-image.png');
writeFileSync(out, png);
console.log('wrote', out, png.length, 'bytes', W + 'x' + H);
