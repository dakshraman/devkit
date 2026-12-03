import { describe, expect, it } from "vitest";
import {
  computeEan13CheckDigit,
  computeUpcaCheckDigit,
  encodeBarcode,
  encodeCode128,
  encodeCode39,
  encodeEan13,
  encodeItf,
  encodeUpca,
  renderBarcodeSvg,
} from "./barcode";

describe("barcode encoders", () => {
  it("encodes Code 128B with start, checksum, and stop modules", () => {
    const res = encodeCode128("DEVKIT-01");
    expect(res.displayText).toBe("DEVKIT-01");
    // Start (11) + 9 chars * 11 + checksum (11) + Stop (13) = 134 modules
    expect(res.width).toBe(134);
    expect(res.modules.startsWith("11010010000")).toBe(true); // Start B (104)
    expect(res.modules.endsWith("1100011101011")).toBe(true); // Stop (106)
  });

  it("rejects non-ASCII characters in Code 128B", () => {
    expect(() => encodeCode128("hello€")).toThrow();
  });

  it("computes and validates EAN-13 check digits", () => {
    expect(computeEan13CheckDigit("400638133393")).toBe(1);
    const res = encodeEan13("400638133393");
    expect(res.displayText).toBe("4006381333931");
    expect(res.width).toBe(95);
    expect(() => encodeEan13("4006381333939")).toThrow(/Invalid EAN-13 check digit/);
  });

  it("computes and validates UPC-A check digits", () => {
    expect(computeUpcaCheckDigit("03600029145")).toBe(2);
    const res = encodeUpca("03600029145");
    expect(res.displayText).toBe("036000291452");
    expect(res.width).toBe(95);
    expect(() => encodeUpca("036000291450")).toThrow(/Invalid UPC-A check digit/);
  });

  it("encodes Code 39 with start/stop asterisks", () => {
    const res = encodeCode39("abc-123");
    expect(res.displayText).toBe("ABC-123");
    expect(res.modules).toMatch(/^[01]+$/);
  });

  it("encodes Interleaved 2 of 5 for even-length digits", () => {
    const res = encodeItf("12345678");
    expect(res.displayText).toBe("12345678");
    expect(res.modules.startsWith("1010")).toBe(true);
    expect(res.modules.endsWith("11101")).toBe(true);
    expect(() => encodeItf("123")).toThrow();
  });

  it("renders valid SVG markup with escaped text", () => {
    const res = encodeBarcode("code128", "A&B<1>");
    const svg = renderBarcodeSvg(res);
    expect(svg.startsWith("<svg ")).toBe(true);
    expect(svg).toContain("A&amp;B&lt;1&gt;");
    expect(svg).toContain("<rect ");
  });
});
