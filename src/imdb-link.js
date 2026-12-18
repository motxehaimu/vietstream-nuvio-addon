'use strict';

// Đổi ID trong catalog từ dạng riêng của nguồn (kk_..., p4k_...) sang ID IMDb (tt...)
// để Nuvio/Stremio hỏi LUÔN các addon khác (VNStream, AIOStreams, Torrentio...) khi bấm vào phim.
// Chỉ đổi khi Cinemeta xác nhận IMDb ID đúng loại (movie/series) và năm lệch không quá 1;
// còn lại giữ nguyên ID cũ (không bao giờ gán nhầm phim).
//
// getMeta(type, imdbId) -> { year } | null      (cinemeta.getMeta)
// register(imdbId, originalId)                  (ghi nhớ phim gốc để luôn hiện nguồn gốc)
async function linkImdbIds(metas, { type, getMeta, register }) {
  const converted = await Promise.all(
    (metas || []).map(async (m) => {
      const imdb = m && m.imdbId;
      if (!imdb || !/^tt\d+$/.test(imdb)) return m;
      let meta = null;
      try {
        meta = await getMeta(type, imdb);
      } catch {
        meta = null;
      }
      if (!meta) return m;
      const year = parseInt(m.year, 10);
      const metaYear = parseInt(meta.year, 10);
      if (year && metaYear && Math.abs(year - metaYear) > 1) return m;
      if (register) register(imdb, m.id);
      return { ...m, id: imdb };
    })
  );
  // Hai mục có thể cùng IMDb ID -> giữ mục đầu tiên
  const seen = new Set();
  return converted.filter((m) => {
    if (!m || !m.id || seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });
}

module.exports = { linkImdbIds };
