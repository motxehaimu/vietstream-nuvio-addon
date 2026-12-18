'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { linkImdbIds } = require('../src/imdb-link');

const item = (id, imdbId, year) => ({ id, type: 'movie', name: id, imdbId, year });

test('đổi id sang IMDb khi Cinemeta xác nhận, và ghi nhớ id gốc', async () => {
  const reg = [];
  const out = await linkImdbIds([item('kk_a', 'tt1', 2023)], {
    type: 'movie',
    getMeta: async () => ({ year: 2023 }),
    register: (imdb, orig) => reg.push([imdb, orig])
  });
  assert.equal(out[0].id, 'tt1');
  assert.deepEqual(reg, [['tt1', 'kk_a']]);
});

test('giữ id cũ khi không có IMDb, IMDb hỏng, Cinemeta không biết hoặc báo lỗi', async () => {
  const getMeta = async (t, id) => {
    if (id === 'tt404') return null;
    if (id === 'tt500') throw new Error('boom');
    return { year: 2020 };
  };
  const out = await linkImdbIds(
    [item('kk_none', undefined, 2020), item('kk_bad', 'xyz', 2020), item('kk_404', 'tt404', 2020), item('kk_500', 'tt500', 2020)],
    { type: 'movie', getMeta, register: () => assert.fail('không được đăng ký') }
  );
  assert.deepEqual(out.map((m) => m.id), ['kk_none', 'kk_bad', 'kk_404', 'kk_500']);
});

test('giữ id cũ khi năm lệch quá 1 (tránh gán nhầm phim), cho phép lệch 1 năm', async () => {
  const out = await linkImdbIds([item('kk_x', 'tt9', 2010), item('kk_y', 'tt8', 2010)], {
    type: 'movie',
    getMeta: async (t, id) => ({ year: id === 'tt9' ? 2023 : 2011 })
  });
  assert.deepEqual(out.map((m) => m.id), ['kk_x', 'tt8']);
});

test('bỏ mục trùng IMDb ID và truyền đúng type cho getMeta', async () => {
  const seenTypes = [];
  const out = await linkImdbIds([item('kk_a', 'tt5', 2020), item('kk_b', 'tt5', 2020)], {
    type: 'series',
    getMeta: async (t) => (seenTypes.push(t), { year: 2020 })
  });
  assert.equal(out.length, 1);
  assert.deepEqual(seenTypes, ['series', 'series']);
});

test('đầu vào rỗng/null không gây lỗi', async () => {
  assert.deepEqual(await linkImdbIds(null, { type: 'movie', getMeta: async () => null }), []);
});
