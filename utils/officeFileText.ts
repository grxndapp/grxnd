import { inflateRawSync } from "zlib";

const MAX_UNZIPPED = 20 * 1024 * 1024;
const MAX_CHARACTERS = 150_000;

/** The files inside a zip whose names match. Word and PowerPoint files are zips of XML. */
function unzip (zip: Buffer, wanted: RegExp) {
   const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
   if (end === -1) throw new Error("Not a Word or PowerPoint file");

   const files: { name: string; text: string }[] = [];
   let at = zip.readUInt32LE(end + 16);
   for (let i = zip.readUInt16LE(end + 10); i > 0; i--) {
      const method = zip.readUInt16LE(at + 10), size = zip.readUInt32LE(at + 20);
      const nameLength = zip.readUInt16LE(at + 28), header = zip.readUInt32LE(at + 42);
      const name = zip.toString("utf8", at + 46, at + 46 + nameLength);
      if (wanted.test(name)) {
         const start = header + 30 + zip.readUInt16LE(header + 26) + zip.readUInt16LE(header + 28);
         const data = zip.subarray(start, start + size);
         files.push({ name, text: (method === 0 ? data : inflateRawSync(data, { maxOutputLength: MAX_UNZIPPED })).toString("utf8") });
      }
      at += 46 + nameLength + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
   }
   return files;
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

const xmlToText = (xml: string) => xml
   .replace(/<(?:w|a):tab\/>/g, "\t")
   .replace(/<\/(?:w|a):p>|<(?:w|a):br\b[^>]*>/g, "\n")
   .replace(/<[^>]+>/g, "")
   .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
   .replace(/&(amp|lt|gt|quot|apos);/g, (_, name) => entities[name])
   .replace(/\n{3,}/g, "\n\n")
   .trim();

const slideNumber = (name: string) => Number(name.match(/\d+/)?.[0]);

/** The words in a .docx, .pptx or .txt file. Null for anything else, such as a PDF. */
export async function officeFileText (file: File): Promise<string | null> {
   const extension = file.name.split(".").pop()?.toLowerCase();
   if (!["docx", "pptx", "txt"].includes(extension!)) return null;

   const bytes = Buffer.from(await file.arrayBuffer());
   const text = extension === "txt" ? bytes.toString("utf8")
      : extension === "docx" ? unzip(bytes, /^word\/document\.xml$/).map(part => xmlToText(part.text)).join("\n")
      : unzip(bytes, /^ppt\/slides\/slide\d+\.xml$/)
         .sort((a, b) => slideNumber(a.name) - slideNumber(b.name))
         .map((slide, i) => `Slide ${i + 1}\n${xmlToText(slide.text)}`).join("\n\n");

   if (!text.trim()) throw new Error("There are no words in this file");
   return text.slice(0, MAX_CHARACTERS);
}
