const { parentPort, workerData } = require("node:worker_threads");
const { crc32 } = require("node:zlib");
const { fromBufferPromise } = require("yauzl");
const { SaxesParser } = require("saxes");

async function pdf(bytes) {
  if (!/^%PDF-(1\.[0-7]|2\.0)[\r\n]/.test(bytes.toString("latin1", 0, 10))) return false;
  const trailer = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(bytes.subarray(-1024).toString("latin1"));
  if (!trailer || Number(trailer[1]) >= bytes.length) return false;
  const offset = Number(trailer[1]);
  if (!/^(xref\b|\d+\s+\d+\s+obj\b)/.test(bytes.toString("latin1", offset, offset + 40))) return false;
  const { PDFDocument, PDFName } = require("pdf-lib");
  const doc = await PDFDocument.load(bytes, { throwOnInvalidObject: true, updateMetadata: false });
  const catalog = doc.catalog;
  const open = catalog.lookup(PDFName.of("OpenAction"));
  if (open?.has?.(PDFName.of("S")) || catalog.has(PDFName.of("AA"))) return false;
  const names = catalog.lookup(PDFName.of("Names"));
  if (names && ["JavaScript", "EmbeddedFiles"].some(key => names.has(PDFName.of(key)))) return false;
  const pages = doc.getPages();
  return pages.length > 0 && catalog.Pages().Count().asNumber() === pages.length &&
    pages.every(page => page.getWidth() > 0 && page.getHeight() > 0);
}

function doc(bytes) {
  if (bytes.length < 512 || bytes.length % 512 || bytes.toString("hex", 0, 8) !== "d0cf11e0a1b11ae1") return false;
  const cfb = require("cfb");
  const file = cfb.read(bytes, { type: "buffer" });
  if (file.FileIndex.some(entry => /^(VBA|Macros|ObjectPool)$/i.test(entry.name))) return false;
  const word = cfb.find(file, "/WordDocument")?.content;
  if (!word || word.length < 154 || word.readUInt16LE(0) !== 0xa5ec) return false;
  // Word File Information Block selects the table stream and bounds the text.
  const flags = word.readUInt16LE(10);
  const table = cfb.find(file, flags & 0x0200 ? "/1Table" : "/0Table")?.content;
  const start = word.readUInt32LE(24);
  const end = word.readUInt32LE(28);
  return !(flags & 0x8100) && word.readUInt16LE(2) >= 0xc1 &&
    start >= 154 && start < end && end <= word.length && table?.length > 0;
}

const wordNamespaces = new Set([
  "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
  "http://purl.oclc.org/ooxml/wordprocessingml/main",
]);

function validXml(name, bytes) {
  const parser = new SaxesParser({ xmlns: true });
  let depth = 0, root, valid = false;
  parser.on("doctype", () => { throw new Error("Unsupported document declaration"); });
  parser.on("opentag", tag => {
    if (++depth > 128) throw new Error("XML too deep");
    if (depth === 1) root = tag;
    if (depth !== 2 || tag.uri !== root.uri) return;
    const attr = key => tag.attributes[key]?.value;
    if (name === "word/document.xml") {
      if (root.local === "document" && wordNamespaces.has(root.uri) && tag.local === "body") valid = true;
    } else if (name === "[Content_Types].xml") {
      if (/macroEnabled|vbaProject/i.test(attr("ContentType"))) throw new Error("Unsupported document type");
      if (root.local === "Types" && root.uri === "http://schemas.openxmlformats.org/package/2006/content-types" &&
          tag.local === "Override" && attr("PartName") === "/word/document.xml" &&
          attr("ContentType") === "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml") valid = true;
    } else if (root.local === "Relationships" && root.uri === "http://schemas.openxmlformats.org/package/2006/relationships" &&
        tag.local === "Relationship" && /\/officeDocument$/.test(attr("Type")) &&
        attr("TargetMode") !== "External" && /^\/?word\/document\.xml$/.test(attr("Target"))) valid = true;
  });
  parser.on("closetag", () => { depth--; });
  parser.write(new TextDecoder("utf-8", { fatal: true }).decode(bytes)).close();
  return valid;
}

async function docx(bytes) {
  if (bytes.readUInt32LE(0) !== 0x04034b50) return false;
  const archive = await fromBufferPromise(bytes, { strictFileNames: true, validateEntrySizes: true });
  const required = new Set(["[Content_Types].xml", "_rels/.rels", "word/document.xml"]);
  const seen = new Set();
  let total = 0;
  try {
    if (archive.entryCount > 512) return false;
    for await (const entry of archive.eachEntry()) {
      const { fileName, uncompressedSize: size, compressedSize } = entry;
      total += size;
      const key = fileName.toLowerCase();
      if (seen.has(key) || entry.isEncrypted() || ![0, 8].includes(entry.compressionMethod) ||
          /(^|\/)(vbaproject\.bin|embeddings\/)/.test(key) || fileName.includes("\0") ||
          size > 8 * 1024 ** 2 || total > 24 * 1024 ** 2 || size > compressedSize * 100) return false;
      seen.add(key);
      const header = await archive.readLocalFileHeaderPromise(entry);
      if (!header.fileName.equals(entry.fileNameRaw) || header.compressionMethod !== entry.compressionMethod ||
          header.generalPurposeBitFlag !== entry.generalPurposeBitFlag) return false;
      const stream = await archive.openReadStreamPromise(entry);
      const xml = required.has(fileName) ? [] : null;
      let actual = 0, checksum = 0;
      for await (const chunk of stream) {
        actual += chunk.length;
        if (actual > size) return false;
        checksum = crc32(chunk, checksum);
        if (xml) xml.push(chunk);
      }
      if (actual !== size || checksum !== entry.crc32) return false;
      if (xml) {
        if (!validXml(fileName, Buffer.concat(xml))) return false;
        required.delete(fileName);
      }
    }
    return required.size === 0;
  } finally {
    archive.close();
  }
}

async function validate() {
  const { extension, buffer } = workerData;
  return { pdf, doc, docx }[extension](Buffer.from(buffer.buffer, buffer.byteOffset, buffer.byteLength));
}

validate().then(valid => parentPort.postMessage(valid === true), () => parentPort.postMessage(false));
