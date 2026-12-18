'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { qualityRank, sortStreams } = require('../src/stream-rank');

const mk = (provider, q, extra = {}) => ({ name: `${provider}\n${q} · Vietsub`, url: `http://x/${provider}/${q}`, ...extra });

test('qualityRank: thứ tự 4K > FHD > 1080p > HD > Auto > SD > CAM', () => {
  const order = ['4K', 'FHD', '720p', 'HD', 'Auto', 'SD', 'HDCAM'].map((q) => qualityRank(mk('A', q)));
  assert.deepEqual(order, [2160, 1080, 720, 720, 600, 480, 100]);
  assert.ok(qualityRank(mk('A', '1080p')) === qualityRank(mk('A', 'FHD')));
  assert.ok(qualityRank(mk('A', '2160p')) > qualityRank(mk('A', 'FHD')));
});

test('qualityRank: HDCAM không bị nhầm là HD, nhãn lạ ở giữa', () => {
  assert.ok(qualityRank(mk('A', 'HDCAM')) < qualityRank(mk('A', 'SD')));
  assert.equal(qualityRank({ name: 'X' }), 500);
  assert.equal(qualityRank(null), 500);
});

test('sortStreams: chất lượng cao nhất trước, giữ thứ tự nguồn khi bằng nhau', () => {
  const s = [mk('NguonC', 'HD'), mk('Phim4K', '4K'), mk('KKphim', 'FHD'), mk('OPhim', 'HD')];
  assert.deepEqual(sortStreams(s).map((x) => x.name.split('\n')[0]), ['Phim4K', 'KKphim', 'NguonC', 'OPhim']);
});

test('sortStreams: link mở bằng trình duyệt luôn xuống cuối dù chất lượng cao', () => {
  const ext = { name: 'Xem20\n4K · Vietsub', externalUrl: 'http://x/embed' };
  const s = [ext, mk('KKphim', 'HD')];
  assert.deepEqual(sortStreams(s).map((x) => x.name.split('\n')[0]), ['KKphim', 'Xem20']);
});
