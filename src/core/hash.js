// @ts-check
// FNV-1a 32-bit hashing over typed arrays and numbers, for state hashes and golden replays.

const F64 = new Float64Array(1);
const F64_U8 = new Uint8Array(F64.buffer);

export class Hasher {
  constructor() {
    this.h = 0x811c9dc5;
  }

  /** @param {number} byte */
  byte(byte) {
    this.h = Math.imul(this.h ^ (byte & 0xff), 0x01000193);
  }

  /** @param {ArrayBufferView} view @param {number} [byteLen] limit in bytes */
  bytes(view, byteLen) {
    const u8 = new Uint8Array(view.buffer, view.byteOffset, byteLen ?? view.byteLength);
    let h = this.h;
    for (let i = 0; i < u8.length; i++) h = Math.imul(h ^ u8[i], 0x01000193);
    this.h = h;
  }

  /**
   * Hash the first `n` elements of a typed array.
   * @param {Int8Array|Uint8Array|Int16Array|Uint16Array|Int32Array|Uint32Array|Float32Array|Float64Array} arr
   * @param {number} [n]
   */
  array(arr, n) {
    this.bytes(arr, (n ?? arr.length) * arr.BYTES_PER_ELEMENT);
  }

  /** @param {number} v */
  num(v) {
    F64[0] = v;
    for (let i = 0; i < 8; i++) this.byte(F64_U8[i]);
  }

  /** @param {string} s */
  str(s) {
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      this.byte(c);
      this.byte(c >> 8);
    }
  }

  /** @returns {string} 8-hex-digit digest */
  hex() {
    return (this.h >>> 0).toString(16).padStart(8, '0');
  }
}
