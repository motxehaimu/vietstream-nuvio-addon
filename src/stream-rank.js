'use strict';

// Xếp hạng chất lượng của một stream dựa trên dòng thứ hai của `name`,
// vd "KKphim\nFHD · Vietsub" -> "FHD". Số càng lớn càng tốt.
function qualityRank(stream) {
  const label = String(((stream && stream.name) || '').split('\n')[1] || '')
    .split('·')[0]
    .toLowerCase();
  if (/cam|hdts|\bts\b|\btc\b/.test(label)) return 100; // bản quay lén: thấp nhất
  if (/2160|4k|uhd/.test(label)) return 2160;
  if (/\bfhd\b|full\s?hd|1080/.test(label)) return 1080;
  const px = label.match(/(\d{3,4})\s*p/);
  if (px) return parseInt(px[1], 10);
  if (/\bhd\b|720/.test(label)) return 720;
  if (/auto/.test(label)) return 600;
  if (/\bsd\b|480|360/.test(label)) return 480;
  return 500;
}

// Link phát trực tiếp lên trước, link "mở bằng trình duyệt" xuống cuối;
// trong mỗi nhóm: chất lượng cao nhất trước. Giữ nguyên thứ tự nguồn khi bằng điểm.
function sortStreams(streams) {
  return streams
    .map((s, i) => ({ s, i, playable: s && s.url ? 1 : 0, rank: qualityRank(s) }))
    .sort((a, b) => b.playable - a.playable || b.rank - a.rank || a.i - b.i)
    .map((x) => x.s);
}

module.exports = { qualityRank, sortStreams };
