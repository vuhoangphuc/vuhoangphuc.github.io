// Tiếng Anh: game luôn nghĩ và lưu bằng tiếng Việt, chỉ đổi chữ lúc hiện ra màn hình. Bảng ở en.js, dựng bằng cong_cu_thu/loi_en/dung.py
const KHOA_TIENG = 'vongpho-tieng', NHAN_DICH = ['title', 'aria-label', 'data-meo'];
const TIENG = (() => { // lần đầu mở thì theo tiếng của máy; ai đã chơi từ trước thì giữ tiếng Việt
  let t; try { t = localStorage.getItem(KHOA_TIENG); } catch {}
  if (t !== 'vi' && t !== 'en') { t = /^vi/i.test(navigator.language) ? 'vi' : 'en'; try { if (localStorage.getItem('sippo')) t = 'vi'; localStorage.setItem(KHOA_TIENG, t); } catch {} }
  return t;
})();
const doiTieng = () => { try { localStorage.setItem(KHOA_TIENG, TIENG === 'en' ? 'vi' : 'en'); } catch {} location.reload(); }; // tải lại cho đủ cả hình bảng hiệu; ca đang chạy được ghi lúc rời trang
const HINH_EN = new Set(['nha', 'nha_2', 'nha_goc', 'nha_lon', 'nha_den', 'nha_den_2', 'nha_den_lon', 'duong']), hinhTieng = src => TIENG === 'en' ? src.replace(/^(\w+)\.webp/, (m, n) => HINH_EN.has(n) ? n + '_en.webp' : m) : src;
let tr = s => s;
if (TIENG === 'en') { document.documentElement.lang = 'en'; document.write('<script src="en.js"><\/script>'); }
function batDich() {
  if (TIENG !== 'en') return;
  const VN = /[ăâđêôơưàáảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i, hoa = c => c !== c.toLowerCase(), dau = (s, f) => s && f(s[0]) + s.slice(1);
  const NGUOI = '(chị|em|ngoại|con|anh|tôi|bạn|chú|thầy|cô|bà nội|cha nội|bà|ông)', goc = new Map(), mau = [], nho = new Map(); tr.thieu = new Set();
  for (const [v, e] of Object.entries(EN)) {
    if (!/\{\w\}/.test(v)) { const t = v.toLowerCase(); if (v === t || !goc.has(t)) goc.set(t, [v, e]); continue; } // bánh kem là món hàng, Bánh Kem là tên tiệm
    const ten = []; mau.push([v.replace(/\{\w\}/g, '').length, new RegExp('^' + v.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w)\}/g, (_, k) => { ten.push(k); return /[xtdko]/.test(k) ? NGUOI : /[abc]/.test(k) ? '([\\d.,]+)' : /[mpq]/.test(k) ? '((?:\\d+ củ|\\d+ lít|\\d+k|rưỡi| )+)' : k === 'n' ? '(\\d+|bà nội|cha nội)' : '(.+?)'; }) + '$', 'is'), ten, e, v]);
  }
  mau.sort((a, b) => b[0] - a[0]);                                 // câu nhiều chữ cố định thử trước
  const kieu = (s, v, e) => s === s.toUpperCase() && v !== v.toUpperCase() && s.length > 1 ? e.toUpperCase() : hoa(s[0]) === hoa(v[0]) || /day$/.test(e) ? e : dau(e, c => hoa(s[0]) ? c.toUpperCase() : c.toLowerCase());
  const tien = s => { const m = /^([-−+]?)(?:(\d+) củ)?(?: ?(\d+) lít)?(?: ?(rưỡi|50k))?$/.exec(s.toLowerCase()); if (!m || !m[2] && !m[3]) return null; const k = (m[2] | 0) * 1000 + (m[3] | 0) * 100 + (m[4] ? m[4] === 'rưỡi' && !m[3] ? 500 : 50 : 0); return m[1] + (k >= 1000 ? k / 1000 + 'M' : k + 'k'); };
  function thu(s) {                                                // null là chưa có lời
    if (Object.hasOwn(EN, s)) return EN[s]; const g = goc.get(s.toLowerCase()); if (g) return kieu(s, ...g);
    if (/^[\d.,]+(km|m)?$/.test(s)) return s.replace(',', '.');
    const t = tien(s); if (t) return t;
    for (const [, re, ten, e, v] of mau) {
      const m = re.exec(s); if (!m) continue; const o = {}; let du = true;
      ten.forEach((k, i) => { if (/[\dmpq]/.test(k) && (o[k] = tim(m[i + 1])) === null) du = false; else if (/[abcn]/.test(k)) o[k] = m[i + 1].replace(',', '.'); }); if (!du) continue;
      const ra = e.replace(/\{(\w)(?:\|(.*?)\|(.*?))?\}/g, (_, k, mot, nhieu) => mot ? o[k] === '1' ? mot : nhieu : o[k] ?? ''); return v[0] === '{' ? ra : kieu(s, v, ra);
    }
    for (const cat of [/\n/g, / · /g, /(?<=[.!?…★☆]) /g, /, /g]) for (const m of s.matchAll(cat)) { const a = tim(s.slice(0, m.index)), b = a !== null && tim(s.slice(m.index + m[0].length)); if (a !== null && b !== null) return a + m[0] + b; } // nhiều câu ghép lại: thử cắt ở từng chỗ
    if (s.endsWith('.')) { const r = tim(s.slice(0, -1)); if (r !== null) return r + '.'; }
    return VN.test(s) ? null : s;
  }
  function tim(s) { if (nho.has(s)) return nho.get(s); const m = /^(\s*)(.*?)(\s*)$/s.exec(s), r = m[2] && thu(m[2]); if (nho.size > 4000) nho.clear(); const ra = r === null ? null : m[1] + r + m[3]; nho.set(s, ra); return ra; }
  const thieu = tr.thieu; let xong = new Set(); tr = s => { if (!s || xong.has(s)) return s; const r = tim(s); if (r === null) { thieu.add(s); return s; } if (xong.size > 8000) xong = new Set(); xong.add(r); return r; }; tr.thieu = thieu;
  const chu = n => { const t = tr(n.data); if (t !== n.data) n.data = t; }, nhan = e => { for (const a of NHAN_DICH) { const v = e.getAttribute(a); if (v) { const t = tr(v); if (t !== v) e.setAttribute(a, t); } } };
  const cay = n => { if (n.nodeType === 3) return chu(n); if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName) || n.lang === 'vi') return; nhan(n); n.childNodes.forEach(cay); };
  document.title = tr(document.title); cay(document.body);
  new MutationObserver(ds => { for (const d of ds) d.type === 'attributes' ? nhan(d.target) : d.type === 'characterData' ? chu(d.target) : d.addedNodes.forEach(cay); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: NHAN_DICH });
}
