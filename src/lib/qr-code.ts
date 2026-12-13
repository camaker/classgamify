/**
 * Small QR encoder for share links: byte mode, mask 0, versions 1 to 20.
 * It prefers error level M and falls back to L for long links, so it needs no
 * dependency and no request to an outside QR service.
 */
type ErrorLevel = 'L' | 'M';

// Index 0 is version 1.
const ECC_PER_BLOCK: Record<ErrorLevel, number[]> = {
  L: [
    7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28,
    28,
  ],
  M: [
    10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26,
    26,
  ],
};
const BLOCKS: Record<ErrorLevel, number[]> = {
  L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8],
  M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16],
};
// Format information bits for mask 0, already masked.
const FORMAT_BITS: Record<ErrorLevel, number> = { L: 0x77c4, M: 0x5412 };
const MAX_VERSION = 20;

function getTotalCodewords(version: number) {
  let modules = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const alignments = Math.floor(version / 7) + 2;
    modules -= (25 * alignments - 10) * alignments - 55;
    if (version >= 7) modules -= 36;
  }
  return Math.floor(modules / 8);
}

function getDataCodewords(version: number, level: ErrorLevel) {
  const index = version - 1;
  return (
    getTotalCodewords(version) -
    ECC_PER_BLOCK[level][index] * BLOCKS[level][index]
  );
}

function getAlignmentPositions(version: number) {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2;
  const positions = [6];
  for (let index = count - 2; index >= 0; index--) {
    positions.push(version * 4 + 10 - index * step);
  }
  return positions;
}

function multiply(x: number, y: number) {
  let product = 0;
  for (let bit = 7; bit >= 0; bit--) {
    product = (product << 1) ^ ((product >> 7) * 0x11d);
    product ^= ((y >> bit) & 1) * x;
  }
  return product;
}

function getGenerator(degree: number) {
  const generator = new Array<number>(degree).fill(0);
  generator[degree - 1] = 1;
  let root = 1;
  for (let round = 0; round < degree; round++) {
    for (let index = 0; index < degree; index++) {
      generator[index] =
        multiply(generator[index], root) ^ (generator[index + 1] ?? 0);
    }
    root = multiply(root, 2);
  }
  return generator;
}

function getRemainder(data: number[], generator: number[]) {
  const remainder = new Array<number>(generator.length).fill(0);
  for (const word of data) {
    const factor = word ^ (remainder.shift() ?? 0);
    remainder.push(0);
    generator.forEach((value, index) => {
      remainder[index] ^= multiply(value, factor);
    });
  }
  return remainder;
}

function encodeData(bytes: Uint8Array, version: number, level: ErrorLevel) {
  const capacity = getDataCodewords(version, level);
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let bit = length - 1; bit >= 0; bit--) bits.push((value >> bit) & 1);
  };

  push(4, 4);
  push(bytes.length, version < 10 ? 8 : 16);
  for (const byte of bytes) push(byte, 8);
  push(0, Math.min(4, capacity * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const words: number[] = [];
  for (let index = 0; index < bits.length; index += 8) {
    words.push(Number.parseInt(bits.slice(index, index + 8).join(''), 2));
  }
  for (let pad = 0xec; words.length < capacity; pad ^= 0xec ^ 0x11) {
    words.push(pad);
  }
  return words;
}

function interleave(words: number[], version: number, level: ErrorLevel) {
  const blockCount = BLOCKS[level][version - 1];
  const eccLength = ECC_PER_BLOCK[level][version - 1];
  const generator = getGenerator(eccLength);
  const shortLength = Math.floor(words.length / blockCount);
  const longBlocks = words.length % blockCount;
  const dataBlocks: number[][] = [];
  let offset = 0;

  for (let block = 0; block < blockCount; block++) {
    const length = shortLength + (block >= blockCount - longBlocks ? 1 : 0);
    dataBlocks.push(words.slice(offset, offset + length));
    offset += length;
  }

  const eccBlocks = dataBlocks.map((block) => getRemainder(block, generator));
  const result: number[] = [];
  for (let index = 0; index <= shortLength; index++) {
    for (const block of dataBlocks) {
      if (index < block.length) result.push(block[index]);
    }
  }
  for (let index = 0; index < eccLength; index++) {
    for (const block of eccBlocks) result.push(block[index]);
  }
  return result;
}

/**
 * Returns the modules as rows of booleans (true is dark) without the quiet
 * zone, or null when the text is too long to scan comfortably.
 */
export function createQrMatrix(text: string): boolean[][] | null {
  const bytes = new TextEncoder().encode(text);
  let version = 0;
  let level: ErrorLevel = 'M';

  findSize: for (const candidateLevel of ['M', 'L'] as const) {
    for (let candidate = 1; candidate <= MAX_VERSION; candidate++) {
      const header = candidate < 10 ? 2 : 3;
      if (
        getDataCodewords(candidate, candidateLevel) >=
        bytes.length + header
      ) {
        version = candidate;
        level = candidateLevel;
        break findSize;
      }
    }
  }
  if (version === 0) return null;

  const size = 17 + version * 4;
  const matrix: (boolean | undefined)[][] = Array.from({ length: size }, () =>
    new Array<boolean | undefined>(size).fill(undefined)
  );
  const put = (x: number, y: number, dark: boolean) => {
    if (x >= 0 && y >= 0 && x < size && y < size) matrix[y][x] = dark;
  };

  for (let index = 0; index < size; index++) {
    put(6, index, index % 2 === 0);
    put(index, 6, index % 2 === 0);
  }

  for (const [centerX, centerY] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ]) {
    for (let y = -4; y <= 4; y++) {
      for (let x = -4; x <= 4; x++) {
        const ring = Math.max(Math.abs(x), Math.abs(y));
        put(centerX + x, centerY + y, ring !== 2 && ring !== 4);
      }
    }
  }

  const alignments = getAlignmentPositions(version);
  const last = alignments.length - 1;
  alignments.forEach((centerX, column) => {
    alignments.forEach((centerY, row) => {
      const touchesFinder =
        (column === 0 && row === 0) ||
        (column === 0 && row === last) ||
        (column === last && row === 0);
      if (touchesFinder) return;
      for (let y = -2; y <= 2; y++) {
        for (let x = -2; x <= 2; x++) {
          put(
            centerX + x,
            centerY + y,
            Math.max(Math.abs(x), Math.abs(y)) !== 1
          );
        }
      }
    });
  });

  const format = (bit: number) => ((FORMAT_BITS[level] >> bit) & 1) === 1;
  for (let bit = 0; bit < 6; bit++) put(8, bit, format(bit));
  put(8, 7, format(6));
  put(8, 8, format(7));
  put(7, 8, format(8));
  for (let bit = 9; bit < 15; bit++) put(14 - bit, 8, format(bit));
  for (let bit = 0; bit < 8; bit++) put(size - 1 - bit, 8, format(bit));
  for (let bit = 8; bit < 15; bit++) put(8, size - 15 + bit, format(bit));
  put(8, size - 8, true);

  if (version >= 7) {
    let remainder = version;
    for (let round = 0; round < 12; round++) {
      remainder = (remainder << 1) ^ ((remainder >> 11) * 0x1f25);
    }
    const versionBits = (version << 12) | remainder;
    for (let bit = 0; bit < 18; bit++) {
      const dark = ((versionBits >> bit) & 1) === 1;
      const a = size - 11 + (bit % 3);
      const b = Math.floor(bit / 3);
      put(a, b, dark);
      put(b, a, dark);
    }
  }

  const words = interleave(encodeData(bytes, version, level), version, level);
  let position = 0;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5;
    const upward = ((right + 1) & 2) === 0;
    for (let step = 0; step < size; step++) {
      const y = upward ? size - 1 - step : step;
      for (const x of [right, right - 1]) {
        if (matrix[y][x] !== undefined) continue;
        const word = words[position >> 3];
        const dark =
          word !== undefined && ((word >> (7 - (position & 7))) & 1) === 1;
        matrix[y][x] = dark !== ((x + y) % 2 === 0);
        position++;
      }
    }
  }

  return matrix.map((row) => row.map(Boolean));
}

/** SVG path data for the dark modules, one unit per module. */
export function getQrPath(matrix: boolean[][]) {
  return matrix
    .map((row, y) =>
      row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : '')).join('')
    )
    .join('');
}
