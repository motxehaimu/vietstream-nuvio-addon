'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { stripFakeImageHeader } = require('../src/hls-proxy');

const PNG_HEAD = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function makeTs(packets) {
  const out = [];
  for (let i = 0; i < packets; i++) {
    const p = Buffer.alloc(188, i & 0xff);
    p[0] = 0x47;
    out.push(p);
  }
  return Buffer.concat(out);
}

test('stripFakeImageHeader removes a fake PNG header and keeps the MPEG-TS payload', () => {
  const fakeImage = Buffer.concat([PNG_HEAD, Buffer.alloc(629, 0x11)]); // 637 byte như CDN thật
  const ts = makeTs(20);
  const result = stripFakeImageHeader(Buffer.concat([fakeImage, ts]));
  assert.ok(result, 'phải tìm thấy MPEG-TS');
  assert.equal(result.length, ts.length);
  assert.ok(result.equals(ts));
});

test('stripFakeImageHeader returns null for data that is not a PNG', () => {
  assert.equal(stripFakeImageHeader(makeTs(20)), null);
});

test('stripFakeImageHeader returns null for a real PNG without MPEG-TS inside', () => {
  const realPng = Buffer.concat([PNG_HEAD, Buffer.alloc(5000, 0x22)]);
  assert.equal(stripFakeImageHeader(realPng), null);
});

test('stripFakeImageHeader tolerates tiny or invalid input', () => {
  assert.equal(stripFakeImageHeader(null), null);
  assert.equal(stripFakeImageHeader(Buffer.alloc(0)), null);
  assert.equal(stripFakeImageHeader(PNG_HEAD), null);
});
