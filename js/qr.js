/* ============================================================================
   qr.js
   Zero-dependency ISO/IEC 18004 QR Code SVG generator (Byte mode, Versions 1-5)
   for instant offline QR codes pointing a mobile phone to the desktop Wi-Fi URL.
   ============================================================================ */
(function (global) {
  'use strict';

  // GF(256) log/antilog tables with primitive polynomial 0x11D
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11D;
    }
    for (let i = 255; i < 512; i++) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(ecLen) {
    let poly = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeEC(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const rem = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecLen - 1; j++) {
        rem[j] = rem[j + 1];
      }
      rem[ecLen - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecLen; j++) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return rem;
  }

  // Single-block specs: covers UTF-8 URLs up to 106 bytes cleanly
  const SPECS = [
    { version: 1, size: 21, dataBytes: 16, ecBytes: 10, ecBits: 0, align: null },   // V1-M (<=14 bytes)
    { version: 2, size: 25, dataBytes: 28, ecBytes: 16, ecBits: 0, align: 18 },     // V2-M (<=26 bytes)
    { version: 3, size: 29, dataBytes: 44, ecBytes: 26, ecBits: 0, align: 22 },     // V3-M (<=42 bytes)
    { version: 4, size: 33, dataBytes: 80, ecBytes: 20, ecBits: 1, align: 26 },     // V4-L (<=78 bytes)
    { version: 5, size: 37, dataBytes: 108, ecBytes: 26, ecBits: 1, align: 30 }     // V5-L (<=106 bytes)
  ];

  function encodeDataBits(utf8Bytes, spec) {
    const bits = [];
    function pushBits(val, len) {
      for (let i = len - 1; i >= 0; i--) {
        bits.push((val >>> i) & 1);
      }
    }

    // Mode indicator: Byte (0100) + 8-bit length (for Versions 1-9)
    pushBits(0x4, 4);
    pushBits(utf8Bytes.length, 8);
    for (let i = 0; i < utf8Bytes.length; i++) {
      pushBits(utf8Bytes[i], 8);
    }

    const capBits = spec.dataBytes * 8;
    const termLen = Math.min(4, capBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const data = new Uint8Array(spec.dataBytes);
    for (let i = 0; i < bits.length / 8; i++) {
      let b = 0;
      for (let k = 0; k < 8; k++) b = (b << 1) | bits[i * 8 + k];
      data[i] = b;
    }

    const pads = [0xEC, 0x11];
    let pIdx = 0;
    for (let i = bits.length / 8; i < spec.dataBytes; i++) {
      data[i] = pads[pIdx];
      pIdx ^= 1;
    }

    const ec = rsComputeEC(data, spec.ecBytes);
    const out = new Uint8Array(spec.dataBytes + spec.ecBytes);
    out.set(data, 0);
    out.set(ec, spec.dataBytes);
    return out;
  }

  function formatInfoBits(ecBits, mask) {
    const data = (ecBits << 3) | mask;
    let rem = data << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >>> i) & 1) {
        rem ^= (0x537 << (i - 10));
      }
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function maskFn(mask, r, c) {
    switch (mask) {
      case 0: return ((r + c) & 1) === 0;
      case 1: return (r & 1) === 0;
      case 2: return (c % 3) === 0;
      case 3: return ((r + c) % 3) === 0;
      case 4: return (((r >> 1) + Math.floor(c / 3)) & 1) === 0;
      case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
      case 6: return ((((r * c) % 2) + ((r * c) % 3)) & 1) === 0;
      case 7: return ((((r + c) % 2) + ((r * c) % 3)) & 1) === 0;
      default: return false;
    }
  }

  function buildMatrix(codewords, spec, mask) {
    const n = spec.size;
    const grid = new Int8Array(n * n);       // 0 = light, 1 = dark
    const reserved = new Uint8Array(n * n);  // 1 = function pattern

    function setMod(r, c, val, isFunc) {
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      grid[r * n + c] = val ? 1 : 0;
      if (isFunc) reserved[r * n + c] = 1;
    }

    // Finder patterns + 1-module white separator
    function placeFinder(top, left) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = top + dr;
          const c = left + dc;
          if (r < 0 || c < 0 || r >= n || c >= n) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const isDark = inOuter && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setMod(r, c, isDark, true);
        }
      }
    }
    placeFinder(0, 0);
    placeFinder(0, n - 7);
    placeFinder(n - 7, 0);

    // Alignment pattern (Versions 2-5 have 1 center at (align, align))
    if (spec.align !== null) {
      const a = spec.align;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setMod(a + dr, a + dc, dist !== 1, true);
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < n - 8; i++) {
      setMod(6, i, (i & 1) === 0, true);
      setMod(i, 6, (i & 1) === 0, true);
    }

    // Dark module + format info areas
    const fmt = formatInfoBits(spec.ecBits, mask);
    function fmtBit(idx) { return ((fmt >>> idx) & 1) === 1; }

    // Top-left format strip
    const tlCoords = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    for (let i = 0; i < 15; i++) {
      setMod(tlCoords[i][0], tlCoords[i][1], fmtBit(14 - i), true);
    }

    // Bottom-left + top-right format strip
    for (let i = 0; i < 7; i++) {
      setMod(n - 1 - i, 8, fmtBit(14 - i), true);
    }
    setMod(n - 8, 8, true, true); // Mandatory dark module
    for (let i = 0; i < 8; i++) {
      setMod(8, n - 8 + i, fmtBit(7 - i), true);
    }

    // Zig-zag data bit placement
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    let upward = true;
    for (let col = n - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5;
      for (let step = 0; step < n; step++) {
        const r = upward ? (n - 1 - step) : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (reserved[r * n + c]) continue;
          let bit = false;
          if (bitIdx < totalBits) {
            bit = (((codewords[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1) === 1);
            bitIdx++;
          }
          if (maskFn(mask, r, c)) bit = !bit;
          grid[r * n + c] = bit ? 1 : 0;
        }
      }
      upward = !upward;
    }

    return grid;
  }

  function scoreMatrix(grid, n) {
    let penalty = 0;
    // Rule 1: Adjacent runs of 5+ same-color modules
    for (let r = 0; r < n; r++) {
      let run = 1;
      for (let c = 1; c < n; c++) {
        if (grid[r * n + c] === grid[r * n + c - 1]) {
          run++;
        } else {
          if (run >= 5) penalty += run - 2;
          run = 1;
        }
      }
      if (run >= 5) penalty += run - 2;
    }
    for (let c = 0; c < n; c++) {
      let run = 1;
      for (let r = 1; r < n; r++) {
        if (grid[r * n + c] === grid[(r - 1) * n + c]) {
          run++;
        } else {
          if (run >= 5) penalty += run - 2;
          run = 1;
        }
      }
      if (run >= 5) penalty += run - 2;
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = grid[r * n + c];
        if (v === grid[r * n + c + 1] && v === grid[(r + 1) * n + c] && v === grid[(r + 1) * n + c + 1]) {
          penalty += 3;
        }
      }
    }
    // Rule 4: Dark/light balance
    let dark = 0;
    for (let i = 0; i < grid.length; i++) dark += grid[i];
    const pct = (dark * 100) / grid.length;
    penalty += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return penalty;
  }

  function generateMatrix(text) {
    const bytes = new TextEncoder().encode(String(text || ''));
    let spec = null;
    for (let i = 0; i < SPECS.length; i++) {
      // Need 4-bit mode + 8-bit count = 1.5 bytes overhead -> max payload = dataBytes - 2
      if (bytes.length <= SPECS[i].dataBytes - 2) {
        spec = SPECS[i];
        break;
      }
    }
    if (!spec) {
      throw new Error('URL too long for compact QR code (' + bytes.length + ' bytes).');
    }

    const codewords = encodeDataBits(bytes, spec);
    let bestGrid = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const g = buildMatrix(codewords, spec, mask);
      const s = scoreMatrix(g, spec.size);
      if (s < bestScore) {
        bestScore = s;
        bestGrid = g;
      }
    }
    return { size: spec.size, grid: bestGrid, version: spec.version };
  }

  function toSVG(text, pixelSize) {
    const qr = generateMatrix(text);
    const n = qr.size;
    const quiet = 4;
    const total = n + quiet * 2;
    const px = pixelSize || 200;
    const paths = [];

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (qr.grid[r * n + c]) {
          paths.push('M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z');
        }
      }
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" width="' + px + '" height="' + px + '" role="img" aria-label="QR Code" shape-rendering="crispEdges">' +
      '<rect width="' + total + '" height="' + total + '" fill="#FFFFFF" rx="1"/>' +
      '<path d="' + paths.join('') + '" fill="#1A1714"/>' +
      '</svg>';
  }

  global.QRCodeGen = {
    generateMatrix: generateMatrix,
    toSVG: toSVG
  };
})(window);
