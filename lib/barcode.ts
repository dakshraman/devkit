export type BarcodeFormat = "code128" | "ean13" | "upca" | "code39" | "itf";

export interface BarcodeResult {
  /** Binary module string: '1' = dark bar, '0' = light space */
  modules: string;
  /** Human-readable text shown under the barcode (includes computed check digit if applicable) */
  displayText: string;
  /** Total module width excluding quiet zones */
  width: number;
}

// Code 128 patterns (values 0..106), each digit is a bar/space width
const CODE128_PATTERNS: readonly string[] = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213",
  "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132",
  "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211",
  "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331",
  "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111",
  "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214",
  "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141",
  "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141",
  "114131", "311141", "411131", "211412", "211214", "211232", "2331112",
];

function widthsToModules(widths: string): string {
  let out = "";
  for (let i = 0; i < widths.length; i++) {
    const bit = i % 2 === 0 ? "1" : "0";
    out += bit.repeat(Number(widths[i]));
  }
  return out;
}

export function encodeCode128(text: string): BarcodeResult {
  if (!text) throw new Error("Input cannot be empty.");
  const values: number[] = [104]; // Start Code B
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 32 || code > 126) {
      throw new Error(`Unsupported character "${text[i]}" for Code 128B (ASCII 32–126 only).`);
    }
    values.push(code - 32);
  }

  let checksum = values[0];
  for (let i = 1; i < values.length; i++) {
    checksum += values[i] * i;
  }
  checksum %= 103;
  values.push(checksum);
  values.push(106); // Stop

  const modules = values.map((v) => widthsToModules(CODE128_PATTERNS[v])).join("");
  return { modules, displayText: text, width: modules.length };
}

const EAN_L = [
  "0001101", "0011001", "0010011", "0111101", "0100011",
  "0110001", "0101111", "0111011", "0110111", "0001011",
] as const;

const EAN_G = [
  "0100111", "0110011", "0011011", "0100001", "0011101",
  "0111001", "0000101", "0010001", "0001001", "0010111",
] as const;

const EAN_R = [
  "1110010", "1100110", "1101100", "1000010", "1011100",
  "1001110", "1010000", "1000100", "1001000", "1110100",
] as const;

const EAN13_PARITY = [
  "LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG",
  "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL",
] as const;

export function computeEan13CheckDigit(digits12: string): number {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const n = Number(digits12[i]);
    sum += i % 2 === 0 ? n : n * 3;
  }
  return (10 - (sum % 10)) % 10;
}

export function encodeEan13(input: string): BarcodeResult {
  const clean = input.trim();
  if (!/^\d{12,13}$/.test(clean)) {
    throw new Error("EAN-13 requires 12 or 13 digits.");
  }
  const expectedCheck = computeEan13CheckDigit(clean.slice(0, 12));
  if (clean.length === 13 && Number(clean[12]) !== expectedCheck) {
    throw new Error(`Invalid EAN-13 check digit (expected ${expectedCheck}, got ${clean[12]}).`);
  }
  const full = clean.length === 12 ? `${clean}${expectedCheck}` : clean;
  const parity = EAN13_PARITY[Number(full[0])];

  let modules = "101"; // Left guard
  for (let i = 1; i <= 6; i++) {
    const d = Number(full[i]);
    modules += parity[i - 1] === "L" ? EAN_L[d] : EAN_G[d];
  }
  modules += "01010"; // Center guard
  for (let i = 7; i <= 12; i++) {
    modules += EAN_R[Number(full[i])];
  }
  modules += "101"; // Right guard

  return { modules, displayText: full, width: modules.length };
}

export function computeUpcaCheckDigit(digits11: string): number {
  let sum = 0;
  for (let i = 0; i < 11; i++) {
    const n = Number(digits11[i]);
    sum += i % 2 === 0 ? n * 3 : n;
  }
  return (10 - (sum % 10)) % 10;
}

export function encodeUpca(input: string): BarcodeResult {
  const clean = input.trim();
  if (!/^\d{11,12}$/.test(clean)) {
    throw new Error("UPC-A requires 11 or 12 digits.");
  }
  const expectedCheck = computeUpcaCheckDigit(clean.slice(0, 11));
  if (clean.length === 12 && Number(clean[11]) !== expectedCheck) {
    throw new Error(`Invalid UPC-A check digit (expected ${expectedCheck}, got ${clean[11]}).`);
  }
  const full = clean.length === 11 ? `${clean}${expectedCheck}` : clean;

  let modules = "101"; // Left guard
  for (let i = 0; i < 6; i++) {
    modules += EAN_L[Number(full[i])];
  }
  modules += "01010"; // Center guard
  for (let i = 6; i < 12; i++) {
    modules += EAN_R[Number(full[i])];
  }
  modules += "101"; // Right guard

  return { modules, displayText: full, width: modules.length };
}

const CODE39_MAP: Record<string, string> = {
  "0": "nnnwwnwnn", "1": "wnnwnnnnw", "2": "nnwwnnnnw", "3": "wnwwnnnnn",
  "4": "nnnwwnnnw", "5": "wnnwwnnnn", "6": "nnwwwnnnn", "7": "nnnwnnwnw",
  "8": "wnnwnnwnn", "9": "nnwwnnwnn", "A": "wnnnnwnnw", "B": "nnwnnwnnw",
  "C": "wnwnnwnnn", "D": "nnnnwwnnw", "E": "wnnnwwnnn", "F": "nnwnwwnnn",
  "G": "nnnnnwwnw", "H": "wnnnnwwnn", "I": "nnwnnwwnn", "J": "nnnnwwwnn",
  "K": "wnnnnnnww", "L": "nnwnnnnww", "M": "wnwnnnnwn", "N": "nnnnwnnww",
  "O": "wnnnwnnwn", "P": "nnwnwnnwn", "Q": "nnnnnnwww", "R": "wnnnnnwwn",
  "S": "nnwnnnwwn", "T": "nnnnwnwwn", "U": "wwnnnnnnw", "V": "nwwnnnnnw",
  "W": "wwwnnnnnn", "X": "nwnnwnnnw", "Y": "wwnnwnnnn", "Z": "nwwnwnnnn",
  "-": "nwnnnnwnw", ".": "wwnnnnwnn", " ": "nwwnnnwnn", "$": "nwnwnwnnn",
  "/": "nwnwnnnwn", "+": "nwnnnwnwn", "%": "nnnwnwnwn", "*": "nwnnwnwnn",
};

export function encodeCode39(input: string): BarcodeResult {
  const upper = input.toUpperCase();
  if (!upper) throw new Error("Input cannot be empty.");
  for (const ch of upper) {
    if (!CODE39_MAP[ch] || ch === "*") {
      throw new Error(`Unsupported character "${ch}" for Code 39 (use A–Z, 0–9, - . $ / + % space).`);
    }
  }
  const full = `*${upper}*`;
  const parts: string[] = [];
  for (let i = 0; i < full.length; i++) {
    const pattern = CODE39_MAP[full[i]];
    let encoded = "";
    for (let j = 0; j < pattern.length; j++) {
      const bit = j % 2 === 0 ? "1" : "0";
      encoded += bit.repeat(pattern[j] === "w" ? 3 : 1);
    }
    parts.push(encoded);
  }
  const modules = parts.join("0");
  return { modules, displayText: upper, width: modules.length };
}

const ITF_MAP = [
  "nnwwn", "wnnnw", "nwnnw", "wwnnn", "nnwnw",
  "wnwnn", "nwwnn", "nnnww", "wnnwn", "nwnwn",
] as const;

export function encodeItf(input: string): BarcodeResult {
  const clean = input.trim();
  if (!/^\d+$/.test(clean) || clean.length % 2 !== 0) {
    throw new Error("Interleaved 2 of 5 requires an even number of digits (e.g. 12345678).");
  }
  let modules = "1010"; // Start
  for (let i = 0; i < clean.length; i += 2) {
    const bars = ITF_MAP[Number(clean[i])];
    const spaces = ITF_MAP[Number(clean[i + 1])];
    for (let j = 0; j < 5; j++) {
      modules += "1".repeat(bars[j] === "w" ? 3 : 1);
      modules += "0".repeat(spaces[j] === "w" ? 3 : 1);
    }
  }
  modules += "11101"; // Stop
  return { modules, displayText: clean, width: modules.length };
}

export function encodeBarcode(format: BarcodeFormat, input: string): BarcodeResult {
  switch (format) {
    case "code128":
      return encodeCode128(input);
    case "ean13":
      return encodeEan13(input);
    case "upca":
      return encodeUpca(input);
    case "code39":
      return encodeCode39(input);
    case "itf":
      return encodeItf(input);
  }
}

export function renderBarcodeSvg(
  result: BarcodeResult,
  options: {
    barWidth?: number;
    height?: number;
    quietZone?: number;
    showText?: boolean;
    fgColor?: string;
    bgColor?: string;
  } = {}
): string {
  const barWidth = options.barWidth ?? 2;
  const height = options.height ?? 96;
  const quietZone = options.quietZone ?? 10;
  const showText = options.showText ?? true;
  const fgColor = options.fgColor ?? "#000000";
  const bgColor = options.bgColor ?? "#ffffff";

  const totalWidth = (result.width + quietZone * 2) * barWidth;
  const textAreaHeight = showText ? 22 : 0;
  const totalHeight = height + 16 + textAreaHeight;

  const rects: string[] = [];
  let i = 0;
  while (i < result.modules.length) {
    if (result.modules[i] === "1") {
      let run = 1;
      while (i + run < result.modules.length && result.modules[i + run] === "1") {
        run++;
      }
      const x = (quietZone + i) * barWidth;
      const w = run * barWidth;
      rects.push(`<rect x="${x}" y="8" width="${w}" height="${height}" fill="${fgColor}" />`);
      i += run;
    } else {
      i++;
    }
  }

  const escapedText = result.displayText
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const textSvg = showText
    ? `<text x="${totalWidth / 2}" y="${height + 26}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" fill="${fgColor}">${escapedText}</text>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}" role="img" aria-label="Barcode ${escapedText}"><rect width="100%" height="100%" fill="${bgColor}" />${rects.join("")}${textSvg}</svg>`;
}
