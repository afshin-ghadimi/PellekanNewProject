import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const woffPath = path.join(
  "node_modules",
  "@fontsource",
  "vazirmatn",
  "files",
  "vazirmatn-latin-ext-400-normal.woff",
);
const outDir = path.join("src", "assets", "fonts");
const outPath = path.join(outDir, "Vazirmatn-Regular.ttf");

if (!fs.existsSync(woffPath)) {
  throw new Error(`Missing input font: ${woffPath}`);
}
fs.mkdirSync(outDir, { recursive: true });

const woff = fs.readFileSync(woffPath);
const signature = woff.readUInt32BE(0);
if (signature !== 0x774f4646) {
  throw new Error("Input is not a WOFF font");
}
const flavor = woff.readUInt32BE(4);
const numTables = woff.readUInt16BE(12);
let directoryOffset = 44;
const tables = [];
for (let i = 0; i < numTables; i += 1) {
  const tag = woff.toString("ascii", directoryOffset, directoryOffset + 4);
  const offset = woff.readUInt32BE(directoryOffset + 4);
  const compLength = woff.readUInt32BE(directoryOffset + 8);
  const origLength = woff.readUInt32BE(directoryOffset + 12);
  tables.push({ tag, offset, compLength, origLength });
  directoryOffset += 20;
}

const decompressedTables = tables.map((entry) => {
  const slice = woff.slice(entry.offset, entry.offset + entry.compLength);
  let data;
  if (entry.compLength === entry.origLength) {
    data = Buffer.from(slice);
  } else {
    data = zlib.inflateSync(slice);
  }
  if (data.length !== entry.origLength) {
    throw new Error(`Table ${entry.tag} length mismatch (${data.length} vs ${entry.origLength})`);
  }
  const padding = (4 - (data.length % 4)) % 4;
  const padded = padding === 0 ? data : Buffer.concat([data, Buffer.alloc(padding, 0)]);
  return { ...entry, data, padded };
});

const sortedTables = decompressedTables.slice().sort((a, b) => a.tag.localeCompare(b.tag));
const entryCount = sortedTables.length;
if (entryCount === 0) {
  throw new Error("Font file contains no tables");
}
const entrySelector = Math.floor(Math.log2(entryCount));
const searchRange = (1 << entrySelector) * 16;
const rangeShift = entryCount * 16 - searchRange;

const header = Buffer.alloc(12);
header.writeUInt32BE(flavor, 0);
header.writeUInt16BE(entryCount, 4);
header.writeUInt16BE(searchRange, 6);
header.writeUInt16BE(entrySelector, 8);
header.writeUInt16BE(rangeShift, 10);

const directory = Buffer.alloc(entryCount * 16);
let offset = 12 + entryCount * 16;
const dataBuffers = [];
const checksum32 = (buffer) => {
  let sum = 0;
  for (let i = 0; i < buffer.length; i += 4) {
    const word = buffer.readUInt32BE(i);
    sum = (sum + word) >>> 0;
  }
  return sum;
};

sortedTables.forEach((table, index) => {
  const base = index * 16;
  directory.write(table.tag, base, 4, "ascii");
  const check = checksum32(table.padded);
  directory.writeUInt32BE(check, base + 4);
  directory.writeUInt32BE(offset, base + 8);
  directory.writeUInt32BE(table.data.length, base + 12);
  dataBuffers.push(table.padded);
  offset += table.padded.length;
});

const finalBuffer = Buffer.concat([header, directory, ...dataBuffers]);
fs.writeFileSync(outPath, finalBuffer);
console.log(`Wrote ${outPath} (${finalBuffer.length} bytes)`);
