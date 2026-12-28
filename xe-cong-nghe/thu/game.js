{
// ---- Bản đồ: lưới phố lặp vô tận. 1 ô = hình thoi 80x40px, mỗi chu kỳ PX x PY ô gồm đường (0..ROAD) rồi khu nhà.
// Tăng PX thì phố ngang dài thêm, tăng PY thì phố dọc dài thêm (PY 20: giữa hai phố ngang là 15 ô, chừng năm căn nhà).
const PX = 31, PY = 20, ROAD = 5, HX = 40, HY = 20;
// lai: file lai_*.webp; thứ tự trong WHO = hàng trong dau.js = cột trong nga.webp, hieu_ung.webp, bien_ban.webp; nu: xế nữ, đổi xưng hô
const WHO = [{ name: 'Boy phố', lai: 'boypho' }, { name: 'Anh shipper', lai: 'shipper' }, { name: 'Dân văn phòng', lai: 'vanphong' }, { name: 'Chị ninja', lai: 'ninja', nu: true }];
const RIDES = ['Quẩy', 'Súp Cua', 'Giò Nóng', 'Phở Cuốn Xịn', 'Ếch Xào', 'Quên Nợ', 'Mì Tôm', 'Cục Cưng']; // cột trong xe.webp
// START: xe có sẵn là Cục Cưng. SPEC theo thứ tự RIDES: [giá mở khoá (nghìn), tốc độ tối đa, độ bốc, độ bẻ lái, phần tiền cuốc được cộng]
const START = 7, SPEC = [[100, 8.6, 7, 6, .03], [150, 8.8, 6.5, 6, .05], [300, 9.2, 8, 6.3, .08], [3000, 11, 9.5, 7, .3], [1200, 10.2, 8.5, 6, .16], [900, 10, 7.5, 6.2, .12], [1800, 11, 9, 6, .2], [0, 8.2, 6, 6.5, 0]];
// cấp bậc: [tên, số chuyến, điểm trung bình tối thiểu, thưởng thêm trên mỗi đơn]
const RANKS = [['Xế mới', 0, 0, 0, 1.3], ['Xế cứng', 10, 3.5, .1, 1.15], ['Xế ruột', 25, 4, .2, 1], ['Xế cao thủ', 50, 4.5, .35, .8], ['Xế 5 sao', 100, 4.8, .5, .6]]; // số cuối: thời gian chờ cuốc nhân lên
const RECENT = 20, WARN = 3.2, BAN = 2.5;                         // điểm tính trên 20 chuyến gần nhất; từ 5 chuyến trở lên mới xét cảnh cáo, khoá
// mũ đội đè: FIT[mũ][hướng] = [lệch ngang, lệch dọc, cỡ ô] tính theo bề rộng đầu
const HATS = ['Mũ của nhân vật', 'Mũ lưỡi trai', 'Mũ 3/4'];
const FIT = [[[0, -.06, 1.36], [.05, -.03, 1.29], [.07, -.03, 1.29], [-.06, -.03, 1.29], [0, -.06, 1.38]], [[0, -.04, 1.24], [.03, 0, 1.13], [.02, 0, 1.13], [-.02, 0, 1.13], [0, -.04, 1.22]]];
const NGUOI = 1.2;                                              // người đứng dưới đường: hình gốc thấp hơn cả người đang ngồi trên xe
// Hình nhìn thẳng (trước, sau) vẽ đầu nhỏ hơn hình chéo 1/5 nên phóng lên và hạ bánh trước xuống; học sinh thấp hơn người lớn
const coXe = (b, row) => { const thang = !row || row === 4; return [108 / CELL * (thang ? 1.18 : 1) * (b.k > 11 && !b.cop ? .92 : 1), thang ? 6 : 0]; };
const HEAD = [32, 40, 40, 40, 33];                               // bề rộng đầu chuẩn theo hướng: số đo từng hình có khi dính cả vành mũ, tóc
// khách: hàng trong khach.webp (cột 0-4 ngồi sau xe theo hướng, 5 văng, 6 choáng, 7 đứng, 8 ôm hàng); đồ chở hàng: thung.webp (0-4 theo hướng, 5 đổ)
// 4 khách đầu gửi và nhận hàng được; từ REGULAR trở đi là khách khó đoán, chỉ đi xe, đôi khi chấm sao thấp dù chạy tốt
const REGULAR = 4, UNLUCKY = .15, GUEST = ['cô văn phòng', 'bà cụ', 'cậu sinh viên', 'anh Tây', 'em KTV', 'bợm nhậu', 'thầy bói', 'anh đa cấp', 'idol mạng', 'cô y tá', 'anh DJ', 'chú bảo vệ', 'cô giáo', 'chú thợ hồ'], GOODS = ['phở', 'trà sữa', 'bánh kem', 'quần áo', 'sách', 'matcha', 'bánh mì', 'kem trộn', 'cơm tấm', 'ốc xào', 'cháo vịt', 'hoa hồng'];
// thung.webp: hàng 0 thùng giữ nhiệt (đồ ăn uống, bánh kem), 1 rổ nhựa (hàng khác, thấy món hàng nhô lên), 2 thùng carton của xe khác
const inBasket = item => /quần áo|sách|kem trộn|hoa hồng/.test(item), isDrink = item => /trà sữa|matcha/.test(item);
// Người đứng cầm món gì: [tấm hình, cột, hàng]. tui.webp: hàng 0 khách xách túi đồ ăn, 1 túi ly, 2 chủ quán đưa đồ gói sẵn
const holding = (g, item) => { const k = [14, 15, 16, 19].indexOf(g); return k >= 0 ? [bags, k, 2] : g < 4 && !inBasket(item) && item !== 'bánh kem' ? [bags, g, isDrink(item) ? 1 : 0] : [guests, 8, g]; };
// chủ quán đứng giao hàng: hàng trong khach.webp theo thứ tự GOODS (12 bà phở, 13 chị pha chế, 14 chú bánh mì, 15 cô shop, 16 bác hiệu sách, 17 cô cơm tấm)
const KEEPER = [14, 15, 17, 17, 18, 15, 16, 17, 19, 14, 14, 17];
// chỗ ngồi sau và chỗ buộc hàng, tính từ đỉnh đầu người lái, theo hướng
const SEAT = [[0, -6], [-20, -8], [-35, 2], [24, 12], [0, 10]], RACK = [[0, 44], , , , [0, 58]], BOX = 46, RIM = 29; // RIM: thành rổ phía trước cao bao nhiêu
// Chỗ đặt thùng trên yên hoặc giá sau, đo theo từng xe trong ô hình: [giữa thùng, đáy thùng, mép lưng người lái (từ đó người che thùng)]; nhìn chéo sau thì thùng ở trước người
const TAIL = [,
  [[56, 106, 66], [54, 110, 72], [57, 112, 62], [53, 96, 61], [54, 102, 73], [53, 99, 63], [52, 96, 61], [54, 106, 69]],
  [[40, 98, 59], [44, 100, 67], [36, 100, 51], [37, 90, 60], [44, 98, 70], [38, 95, 55], [36, 94, 53], [43, 98, 65]],
  [[122, 118], [127, 125], [120, 121], [130, 109], [124, 115], [127, 107], [127, 107], [119, 122]]];
// Theo 9 góc của xe16_*.webp: chỗ khách ngồi tính từ đỉnh đầu người lái, chỗ đặt thùng [giữa, đáy, mép lưng người lái che thùng], bề rộng đầu
const SEAT16 = [[0, -6], [-12, -7], [-22, -7], [-30, -2], [-34, 2], [-31, 8], [-23, 12], [-12, 12], [0, 10]], HEAD16 = [33, 36, 38, 38, 37, 39, 37, 35, 33];
const TAIL16 = [[96, 108], [72, 101, 77], [57, 104, 66], [50, 103, 64], [46, 102, 60], [49, 104], [63, 109], [75, 110], [95, 110]], CAO16 = [0, 2, 4, -3, 0, 0, 0, 0]; // CAO16: yên từng xe thấp hơn bao nhiêu
const FACE = [...'😍😤😡😱👍__😨']; // chân dung khach_mat.webp: cột 0 vui, 1 bực, 2 giận, 3 sợ (vị trí trong chuỗi chia 4)
const EMO = [...'🙋📦😤👋😋👍🤗😊😵😡😱😨⏰🥱😆🎵📱😎🤬😠😐😍']; // thứ tự hình trong emoji.webp, mỗi ô 64
const FACES = ['🎵', '😊', '📱', '😎'];
const FX = 128, HELMET = 0, SANDAL = 5, BURST = 6, DUST = 7, PARCEL = 8, SMOKE = 9, DOWN = 2; // DOWN: số giây nằm đường khi ngã
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const CELL = 192, FEET = 28;                    // ô trong xe.webp; tâm chạm đất cách đáy ô FEET px
// nha.webp, 6 hình một hàng: 0-17 nhà ống nền 3x2 ô (góc trước dưới ở điểm neo), rồi cây, xe bánh mì, bàn ghế, xe cà phê, xe hủ tiếu; vẽ thu nhỏ một nửa
const PCELL = { w: 470, h: 780, ax: 280, ay: 770 }, HOUSES = 18, TEA = 10, TABLE = HOUSES + 2, NOODLE = HOUSES + 4;
// nha_2.webp: nhà mới 24-35, ô 31 là số 37; 44-46 văn phòng; nha_lon.webp: 31 chung cư, 36 đại học, 47 công ty, công trình lớn rộng hai ô nhà
const BIG = { 31: 0, 36: 1, 47: 2, 48: 3 }, LCELL = { w: 760, h: 1160, ax: 500, ay: 1145 }, PCELL2 = { ...PCELL, h: 800 }, isHouse = k => k < HOUSES || k > 23; // nha_2 cao hơn 20 điểm vì có bàn ghế bày trước hiên
//               // oto16: 6 mẫu ô tô, xe ba gác, rồi sedan thể thao cánh gió trắng và đen, vẽ thu nhỏ một nửa
const AUTOS = 12, BAGAC = 7, long = c => c.auto === BAGAC ? .65 : 1; // long: cỡ xe so với ô tô

const mod = (a, n) => ((a % n) + n) % n;
const proj = (x, y) => [(x - y) * HX, (x + y) * HY];
const hash = (i, j, k) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
// Cứ 3 con đường song song thì có 1 đường lớn 4 làn, vị trí ngẫu nhiên. Loại 0: đường chạy dọc y (số thứ tự i, nằm ở x), loại 1: chạy dọc x (số j, nằm ở y)
const EXTRA = 5, P = [PX, PY], big = (k, i) => mod(i, 3) === bigIn(k, Math.floor(i / 3)), bigIn = (k, n) => hash(n, k, 34) % 3;
const wide = (k, i) => ROAD + (big(k, i) ? EXTRA : 0);
const start = (k, i) => { const n = Math.floor(i / 3); return n * (3 * P[k] + EXTRA) + mod(i, 3) * P[k] + (mod(i, 3) > bigIn(k, n) ? EXTRA : 0); };
const mid = (k, i) => start(k, i) + wide(k, i) / 2;
// Ô chứa toạ độ v: đường thứ i, cách mép đường a, đường rộng w, từ đường này tới đường kế q
function cell(k, v) {
  let i = Math.floor(v / (3 * P[k] + EXTRA)) * 3; while (v >= start(k, i + 1)) i++;
  return { i, a: v - start(k, i), w: wide(k, i), q: start(k, i + 1) - start(k, i) };
}
const near = (k, v) => { const c = cell(k, v); return c.a - c.w / 2 > c.q / 2 ? c.i + 1 : c.i; };  // đường gần nhất
const inRoad = (k, v) => { const c = cell(k, v); return c.a < c.w; };
// Ngã ba: phố dọc nhỏ cứ thông ba đoạn thì một đoạn (nằm giữa hai phố ngang j và j + 1) bị xây kín, nên không còn khúc phố cụt lủn. Quanh chỗ xuất phát thì để nguyên
// Ranh giới bản đồ phía trên bên phải: từ dãy khu BO trở lên là sông, không còn phố nào. Phố ngang BO + 1 là đường bờ sông, mép trên của nó nằm ở y = BO_Y
const BO = -2, BO_Y = start(1, BO + 1), song = j => j <= BO;
const dong = (i, j) => song(j) || !big(0, i) && mod(j + hash(i, 0, 64), 4) === 0 && !(Math.abs(i) < 2 && (j === 0 || j === -1));
const quaBo = y => y < BO_Y - .8;                                  // ra khỏi vỉa hè bờ sông
const congVien = (i, j) => dong(i, j) && !song(j) && hash(i, j, 65) % 4 === 0, xayKin = (i, j) => dong(i, j) && !congVien(i, j); // một phần tư là công viên, còn lại nhà liền dãy
const ngaBa = (i, j) => dong(i, j) || dong(i, j - 1);
const nganh = (ax, s, i, j) => !ax || !dong(i, s > 0 ? j : j - 1); // từ ngã (i, j) đi tiếp theo trục ax, chiều s thì còn đường không
const trongCV = (x, y) => { const a = cell(0, x), b = cell(1, y); return b.a > b.w + .8 && b.a < b.q - .8 && (a.a <= a.w + .8 ? dong(a.i, b.i) : a.a >= a.q - .8 && dong(a.i + 1, b.i)); }; // trong đoạn phố đã đóng, kể cả lối đi hai bên
const onRoad = (x, y) => inRoad(1, y) && !song(cell(1, y).i) || inRoad(0, x) && !dong(cell(0, x).i, cell(1, y).i);
// Hẻm: khoảng một nửa số khu phố chừa một ô nhà làm lối đi tắt rộng 3 ô, nối hai con phố trước sau. Trả về số thứ tự ô nhà, -1 là không có
const alley = (i, j) => song(j) || hash(i, j, 60) % 2 ? -1 : 2 + hash(i, j, 61) % 4;
// Tên đường: đường dọc lấy tên chẵn, đường ngang lấy tên lẻ nên hai đường cắt nhau hay nằm cạnh nhau không bao giờ trùng tên
const STREETS = ['Bình Thường', 'Bất Ổn', 'Đời', 'Ai Nấy Đi', 'Cùng', 'Tắt Mà Xa', 'Phèn', 'Kẹt Cứng', 'Cuối Tháng', 'Hết Xăng', 'Thương Đau\nĐày Ải Nhân Gian'];
const street = (k, i) => k && i === BO + 1 ? 'Đường Bờ Sông' : 'Đường ' + STREETS[2 * mod(i, Math.ceil((STREETS.length - k) / 2)) + k];
// Biểu ngữ an toàn giao thông: băng rôn ngang đường lớn, pa nô trên vỉa hè, bảng viết tay đầu hẻm. Đặt cách đều cho thưa, câu nối tiếp nhau nên không lặp gần nhau
const SLOGANS = [
  ['AN TOÀN GIAO THÔNG LÀ\nHẠNH PHÚC CỦA MỌI NHÀ', 'ĐÈN ĐỎ KHÔNG PHẢI\nĐÈN TRANG TRÍ', 'ĐÃ UỐNG RƯỢU BIA,\nKHÔNG LÁI XE', 'NHƯỜNG NHAU MỘT BƯỚC,\nKHỎI ĐỀN MƯỜI LĂM K', 'ĐỘI MŨ BẢO HIỂM,\nBẢO VỆ CHÍNH MÌNH', 'VỢ CON CHỜ CƠM,\nKHÔNG CHỜ Ở BỆNH VIỆN', 'NHANH MỘT PHÚT,\nCHẬM CẢ ĐỜI', 'CHẠY CHẬM THÔI, NGƯỜI YÊU CŨ\nKHÔNG ĐUỔI THEO ĐÂU', 'VĂN HOÁ GIAO THÔNG\nBẮT ĐẦU TỪ BẠN', 'CÒI TO KHÔNG LÀM\nĐƯỜNG RỘNG RA'],
  ['UỐNG MỘT LY\nĐI MỘT LÍT', 'VƯỢT ĐÈN 3 GIÂY\nKÝ BIÊN BẢN 30 PHÚT', 'MŨ BẢO HIỂM 2 LÍT\nCÁI ĐẦU VÔ GIÁ', 'XE CÓ PHANH\nXIN HÃY DÙNG', 'NHÌN ĐƯỜNG ĐI\nĐỪNG NHÌN ĐIỆN THOẠI'],
  ['HẺM NHỎ,\nCHẠY CHẬM,\nCÓ BÀ NGOẠI', 'KHU PHỐ VĂN HOÁ,\nXIN ĐỪNG\nNẸT PÔ', 'TRẺ EM ĐANG CHƠI,\nNGƯỜI LỚN\nĐỪNG GIỠN', 'CHÓ KHÔNG CẮN,\nCHỦ NHÀ CẮN', 'ĐẬU XE CHẮN CỔNG,\nXÌ LỐP KHÔNG\nBÁO TRƯỚC']];
// ---- Dịp lễ: tự nhận theo ngày trên máy, hình của dịp nào chỉ tải khi tới dịp đó. Bộ chạy thử ép dịp qua khoá vongpho-dip ('khong' là tắt)
const DIPS = { noel: 'Noel', duong: 'Tết Dương lịch', tet: 'Tết Nguyên Đán', le: 'Lễ 30/4, 2/9', thu: 'Trung Thu' };
const dipOf = d => {
  const n = (d.getMonth() + 1) * 100 + d.getDate(), [m, a] = ['month', 'day'].map(k => parseInt(new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(d).find(x => x.type === k).value)); // âm lịch có sẵn trong trình duyệt, lệch lịch Việt nhiều nhất một ngày
  return m === 12 && a > 14 || m === 1 && a < 11 ? 'tet' : n > 424 && n < 504 || n > 827 && n < 904 ? 'le' : m === 8 && a < 17 ? 'thu' : n > 1200 && n < 1227 ? 'noel' : n > 1226 || n < 106 ? 'duong' : '';
};
console.assert(['2026-12-23 noel', '2026-12-31 duong', '2027-02-06 tet', '2027-04-30 le', '2027-09-02 le', '2027-09-15 thu', '2027-06-15 '].every(t => dipOf(new Date(t.slice(0, 10) + 'T12:00')) === t.slice(11)), 'dịp theo ngày');
let DIP = dipOf(new Date()); try { const v = localStorage.getItem('vongpho-dip'); if (v) DIP = v in DIPS ? v : ''; } catch {}
SLOGANS[0] = SLOGANS[0].flatMap((t, i) => { const L = { noel: ['GIÁNG SINH AN LÀNH,\nLÁI XE AN TOÀN', 'ÔNG GIÀ NOEL CŨNG\nĐỘI MŨ BẢO HIỂM', 'TUẦN LỘC CÒN DỪNG\nĐÈN ĐỎ'], duong: ['CHÚC MỪNG NĂM MỚI', 'NĂM MỚI, THÓI QUEN MỚI:\nDỪNG ĐÈN ĐỎ', 'ĐẾM NGƯỢC THÌ ĐƯỢC,\nCHẠY NGƯỢC THÌ KHÔNG'], tet: ['CUNG CHÚC TÂN XUÂN', 'TẾT ĐOÀN VIÊN,\nCHẠY XE BÌNH YÊN', 'LÌ XÌ THÌ NHẬN,\nRƯỢU BIA THÌ THÔI'], le: ['MỪNG NGÀY LỄ LỚN', 'NGHỈ LỄ ĐI CHƠI,\nNHỚ ĐỘI MŨ NHA', 'TỰ HÀO VIỆT NAM'], thu: ['VUI TẾT TRUNG THU', 'RƯỚC ĐÈN ÔNG SAO,\nĐỪNG VƯỢT ĐÈN ĐỎ', 'TRẺ EM RƯỚC ĐÈN,\nXE CỘ CHẠY CHẬM'] }[DIP]; return L ? [L[i % 3], t] : [t]; }); // xen kẽ câu của dịp với câu thường
const every = (list, n, gap, skip) => mod(n, gap) ? '' : list[mod(Math.floor(n / gap) + skip, list.length)];
const banner = (k, i, j) => !big(k, k ? j : i) || k && banner(0, i, j) ? '' : k ? every(SLOGANS[0], i + hash(j, 0, 71) % 4, 4, j * 3 + 5) : every(SLOGANS[0], j + hash(i, 0, 70) % 7, 7, i * 3);
const panel = (i, j) => !song(j) && every(SLOGANS[1], j + 3 * i, 7, i);
const board = (i, j) => alley(i, j) < 0 || hash(i, j, 72) % 10 > 2 ? '' : SLOGANS[2][hash(i, j, 73) % 5];
const alleyName = (i, j) => `Hẻm ${hash(i, j, 62) % 98 + 1}`;
const diaHem = (i, j) => `${alleyName(i, j)} ${street(1, j + 1)}`;   // hẻm lấy tên phố ngang ở đầu có bảng số hẻm
const soNha = (i, j, q) => `Số ${2 * (mod(i, 40) * 8 + q) + 2} ${street(1, j + 1)}`; // số nhà chẵn, tăng dần dọc theo phố
const inAlley = (x, y) => { const c = cell(0, x), A = alley(c.i, cell(1, y).i), a = c.a - c.w - 1 - A * 3; return A >= 0 && a > .3 && a < 2.7; };
// Đường đôi: chừng nửa số đường lớn có dải phân cách ở tim. Dải hở ở giao lộ, trước miệng hẻm; khúc nào không có hẻm thì hở ở giữa, để rẽ trái, quay đầu, băng qua đón khách
const doi = (k, i) => big(k, i) && hash(Math.floor(i / 3), k, 35) % 2 === 0, DAI_DAU = 1.7, DAI_HO = 2.4; // DAI_DAU: đầu dải cách giao lộ, chừa vạch qua đường; DAI_HO: nửa bề dài khoảng hở
const khoang = (k, i, n) => { const a = start(1 - k, n) + wide(1 - k, n), l = k ? [alley(n, i), alley(n, i - 1)].filter(A => A >= 0).map(A => a + 2.5 + A * 3) : []; return l.length ? l : [a + (P[1 - k] - ROAD) / 2]; }; // tâm các khoảng hở trên đường i loại k, khúc thứ n
const doanDai = (k, i, n) => { let l = [[start(1 - k, n) + wide(1 - k, n) + DAI_DAU, start(1 - k, n + 1) - DAI_DAU]]; for (const h of khoang(k, i, n)) l = l.flatMap(([a, b]) => [[a, Math.min(b, h - DAI_HO)], [Math.max(a, h + DAI_HO), b]]); return l.filter(([a, b]) => b - a > 1.5); };
const trenDai = (x, y) => [0, 1].some(k => { const [v, o] = k ? [y, x] : [x, y], c = cell(k, v); return doi(k, c.i) && Math.abs(c.a - c.w / 2) < .55 && doanDai(k, c.i, cell(1 - k, o).i).some(([a, b]) => o > a - .2 && o < b + .2); });
// Chỗ quay đầu kế tiếp trên đường đôi L, từ v đi theo chiều s: khoảng hở hoặc giao lộ
const choQuay = (L, v, s) => { let r = 1e9; for (let c = near(1 - L.k, v), n = c - 2; n < c + 3; n++) for (const p of [mid(1 - L.k, n), ...khoang(L.k, L.i, n)]) { const d = (p - v) * s; if (d > -1.5 && d < r) r = d; } return v + r * s; };
// Vỉa hè rộng 1 ô vẫn chạy được (chậm); phần trong là nhà.
const blocked = (x, y) => quaBo(y) || trenDai(x, y) || !inAlley(x, y) && ([cell(0, x), cell(1, y)].every(c => c.a > c.w + .8 && c.a < c.q - .8) || trongCV(x, y));

// Hàng trong xe.webp: 0 xuống(S) 1 SE 2 phải(E) 3 NW 4 lên(N). Hướng còn lại lật gương. Thứ tự: E,SE,S,SW,W,NW,N,NE
const DIRS = [[2, 0], [1, 0], [0, 0], [1, 1], [2, 1], [3, 0], [4, 0], [3, 1]];
const dirOf = h => DIRS[mod(Math.round(h / (Math.PI / 4)), 8)];
// Xế mình có 16 hướng: [góc 0-8 từ thẳng trước tới thẳng sau, lật gương]. HANG16: khách, thùng, mũ mới có 5 hướng nên lấy hướng gần nhất
const goc16 = h => { const d = mod(4 - Math.round(h / (Math.PI / 8)), 16); return [d > 8 ? 16 - d : d, d > 8 ? 1 : 0]; }, HANG16 = [0, 1, 1, 2, 2, 3, 3, 3, 4];
// Góc h tính theo màn hình đã "trải phẳng": đẩy joystick chéo 45° là chạy đúng dọc theo phố.
const step = (h, d) => [Math.cos(h - Math.PI / 4) * d, Math.sin(h - Math.PI / 4) * d];
const RIGHT = [2, 3, 1, 0];                                       // làn bên phải của từng làn trong LANES
const turn = (a, b, max) => { const d = mod(b - a + Math.PI, 2 * Math.PI) - Math.PI; return a + Math.max(-max, Math.min(max, d)); };

// ---- Đèn tín hiệu. Trục 0: xe chạy dọc x, 1: dọc y. Trả về 0 đỏ, 1 vàng, 2 xanh
let clock = 0;
const lit = (i, j) => big(0, i) || big(1, j);                      // hai đường nhỏ giao nhau thì không có đèn, tự nhường nhau
const phase = (ax, i, j) => mod(clock + hash(i, j, 11) % 11 + (ax ? 6.5 : 0), 13);
const sig = (ax, i, j) => { const p = phase(ax, i, j); return !lit(i, j) ? 2 : p < 4 ? 2 : p < 5.1 ? 1 : 0; };
const cops = new Map(); // ngã tư nào có CSGT thì quyết lúc gặp lần đầu trong ca, theo may mắn lúc đó, để CSGT không tự hiện ra hay biến mất trước mắt
const hasCop = (i, j) => { if (!lit(i, j)) return false; const k = i + ',' + j; if (!cops.has(k)) cops.set(k, hash(i, j, 21) % 10 < 1 + Math.round(2 * (1 - luck))); return cops.get(k); }; // 10–30% số ngã tư có đèn, càng xui càng nhiều
// CSGT đứng ở ngã tư, hoặc xe tuần tra đang ở gần đó
const watched = (i, j) => hasCop(i, j) || cars.some(c => c.cop && Math.hypot(c.x - mid(0, i), c.y - mid(1, j)) < 9);
// (x, y) tính từ góc ngã tư; đi vào theo trục ax, chiều s. Trả về 'phải', 'lùi', 'phạm', hoặc '' khi chưa rõ
function redTurn(x, y, ax, s, wx = ROAD, wy = ROAD) {
  const along = ax ? y : x, across = ax ? x : y, D = ax ? wy : wx, A = ax ? wx : wy, deep = s > 0 ? along : D - along, right = (ax ? -s : s) > 0 ? across : A - across; // right: càng lớn càng sát lề phải
  return deep > D / 2 + .7 ? 'phạm' : right >= A ? 'phải' : right < 0 ? 'phạm' : deep < 0 ? 'lùi' : '';
}
console.assert(redTurn(1, 5.1, 0, 1) === 'phải' && redTurn(1, -.1, 0, 1) === 'phạm' && redTurn(-.1, 1, 1, 1) === 'phải' && redTurn(4, 3.7, 0, 1) === 'phạm' && redTurn(4, -.1, 0, -1) === 'phải' && redTurn(5, 10.1, 0, 1, 10, 10) === 'phải' && redTurn(6, 8.7, 0, 1, 10, 10) === 'phạm' && redTurn(3, 8.7, 0, 1, 10, 5) === 'phải', 'rẽ phải khi đèn đỏ');
const inBox = (x, y) => inRoad(0, x) && inRoad(1, y);
// Ngã tư kế tiếp khi đi theo trục ax, chiều s: còn cách bao xa và là ngã tư nào
function next(x, y, ax, s) {
  const k = ax ? 1 : 0, v = ax ? y : x, c = cell(k, v), o = cell(1 - k, ax ? x : y).i;
  const n = s > 0 ? c.i + 1 : c.a >= c.w ? c.i : c.i - 1, gap = s > 0 ? c.q - c.a : v - start(k, n) - wide(k, n);
  return ax ? { gap, i: o, j: n } : { gap, i: n, j: o };
}

// ---- Dẫn đường từng ngã rẽ. Một 'đường' là phố dọc (k 0, nằm ở x = v), phố ngang (k 1, nằm ở y = v) hoặc hẻm (dọc, chỉ nối phố ngang lo và lo + 1)
const pho = (k, i) => ({ k, i, v: mid(k, i), w: wide(k, i), doi: doi(k, i), id: k + ',' + i, ten: street(k, i) });
const loiHem = (x, y) => { const i = cell(0, x).i, j = cell(1, y).i; return { k: 0, v: start(0, i) + wide(0, i) + 2.5 + alley(i, j) * 3, w: 3, lo: j, id: `h${i},${j}`, ten: alleyName(i, j) }; };
const gapNhau = (a, b) => a.k !== b.k && (a.lo === undefined || b.i === a.lo || b.i === a.lo + 1) && (b.lo === undefined || a.i === b.lo || a.i === b.lo + 1);
const dangO = (x, y, h) => { const [ux, uy] = step(h, 1), j = near(1, y), Y = !inRoad(1, y) || Math.abs(ux) > Math.abs(uy) ? y : uy > 0 ? start(1, j) + wide(1, j) + 1 : start(1, j) - 1; if (inAlley(x, Y) && !inRoad(1, Y)) return loiHem(x, Y); const [d, n] = [x, y].map((v, k) => Math.abs(v - mid(k, near(k, v))) - wide(k, near(k, v)) / 2), k = d < 0 && n < 0 ? +(Math.abs(ux) > Math.abs(uy)) : +(n < d); return pho(k, near(k, k ? y : x)); }; // giữa ngã tư hay trước miệng hẻm thì tính theo hướng đầu xe
// Chỗ đỗ sát lề phải gần (x, y) nhất, đầu xe xuôi chiều h; tránh giao lộ, vạch dừng, ổ gà. Không có chỗ thì đứng yên chỗ cũ
function doLe(x, y, h) {
  const L = dangO(x, y, h), hem = L.lo !== undefined, s = Math.sign(step(h, 1)[L.k ? 0 : 1]) || 1, v = L.v + (L.k ? 1 : -1) * s * (L.w / 2 - (hem ? .6 : .3));
  for (let n = 0; n < 40; n++) {
    const o = (L.k ? x : y) + (n % 2 ? -1 : 1) * Math.ceil(n / 2) * .5, [X, Y] = L.k ? [o, v] : [v, o], c = cell(L.k ? 0 : 1, o);
    if (c.a > c.w + 3 && c.a < c.q - 3 && (hem ? inAlley(X, Y) : onRoad(X, Y)) && ![0, 1].some(k => { const g = oGa(k, cell(0, X).i, cell(1, Y).i); return g && Math.hypot(g[0] - X, g[1] - Y) < 1.6; })) return { x: X, y: Y, h: L.k ? s > 0 ? Math.PI / 4 : -3 * Math.PI / 4 : s > 0 ? 3 * Math.PI / 4 : -Math.PI / 4 };
  }
  return { x, y, h };
}
// Tìm đường ngắn nhất, ít rẽ, ngại quay đầu. Tới ngang điểm tới là coi như tới, nằm bên kia đường thì băng qua chứ không bắt quay đầu. cu: các đường của lần chỉ trước, được ưu tiên để câu chỉ khỏi đổi qua đổi lại. Trả về ds các đường đi qua, s chiều chạy trên từng đường, m mốc cuối từng đường
function timDuong(x, y, h, d, cu = []) {
  const A = dangO(x, y, h), G = d.hem ? loiHem(d.x, d.y) : d.side ? pho(0, near(0, d.x)) : pho(1, near(1, d.y)), u = step(h, 1)[A.k ? 0 : 1], tai = A.k ? x : y;
  // Tới từ chiều ngược mà bị dải phân cách ngăn: chạy lố tới chỗ hở kế tiếp rồi quay lại. Trả về chỗ quay đó
  const ben = G.doi && ((G.k ? d.y > G.v : d.x < G.v) ? 1 : -1), dich = G.k ? d.x : d.y, vuong = ben && !khoang(G.k, G.i, cell(1 - G.k, dich).i).some(h => Math.abs(h - dich) < DAI_HO);
  const vong = (o, dau) => { const c = dich - o, chieu = dau && Math.abs(c) <= 5 && Math.abs(u) > .3 ? Math.sign(u) : Math.sign(c) || ben; return vuong && chieu !== ben ? choQuay(G, chieu > 0 ? Math.max(o, dich) : Math.min(o, dich), chieu) : undefined; };
  const quayO = A.doi && Math.abs(u) > .3 ? choQuay(A, tai, Math.sign(u)) : undefined;
  const luoi = [0, 1].map(k => { const a = near(k, k ? y : x), b = near(k, k ? d.y : d.x), l = []; for (let i = Math.min(a, b) - 1; i <= Math.max(a, b) + 1; i++) l.push(pho(k, i)); return l; });
  const mo = [{ gia: 0, ds: [A], m: [], o: tai }], xong = new Set(); let nhat; // lan dần từ chỗ rẻ nhất ra
  while (!nhat) {
    if (!mo.length) { nhat = { ds: [A], m: [A.k ? d.x : d.y] }; break; } // không có lối (không nên xảy ra): chỉ thẳng về phía đó, đừng làm đứng game
    let r = 0; for (let n = 1; n < mo.length; n++) if (mo[n].gia < mo[r].gia) r = n;
    const N = mo[r], { gia, ds, m, o, het } = N, L = ds.at(-1), khoa = L.id + '@' + o; mo[r] = mo.at(-1); mo.pop();
    if (het) { nhat = N; break; } if (xong.has(khoa)) continue; xong.add(khoa);
    const toi = (q, M) => { const c = q - o; return gia + Math.abs(c) + (m.length ? 0 : (c * u < 0 && Math.abs(u) > .3 && Math.abs(c) > (M ? M.w / 2 + .5 : 5) ? 14 + (quayO === undefined ? 0 : 2 * Math.abs(quayO - tai)) : 0) + (M && !cu.includes(M.id) && Math.abs(c) - M.w / 2 < 3 ? 8 : 0)); }; // sát ngã tư mới bảo rẽ thì không kịp
    if (L.id === G.id) { const q = L.k ? d.x : d.y; if (thong(L, o, q)) { const ho = vong(o, !m.length); mo.push(ho === undefined ? { gia: toi(q), ds, m: [...m, q], o: q, het: true } : { gia: toi(q) + 2 * Math.abs(ho - q) + 15, ds, m: [...m, ho], o: q, het: true, ho }); if (ho === undefined) continue; } }
    for (const M of G.lo === undefined ? luoi[1 - L.k] : [G, ...luoi[1 - L.k]]) if (M.id !== ds.at(-2)?.id && gapNhau(L, M) && thong(L, o, M.v)) mo.push({ gia: toi(M.v, M) + 4 + (cu.includes(M.id) ? 0 : 3), ds: [...ds, M], m: [...m, M.v], o: L.v });
  }
  const { ds, m } = nhat, c = m[0] - tai, quay = c * u < 0 && Math.abs(u) > .3 && Math.abs(c) > (ds[1] ? ds[1].w / 2 + .5 : 5);
  return { ds, m, quay, quayO: quay ? quayO : undefined, ho: nhat.ho, s: ds.map((L, n) => n ? Math.sign(m[n] - ds[n - 1].v) || 1 : quay || Math.abs(u) <= .3 ? Math.sign(c) || 1 : Math.sign(u)) };
}
// Đi trên phố L từ o tới q có bị công viên chắn không
const thong = (L, o, q) => { if (L.k || L.lo !== undefined) return true; const a = Math.min(o, q), b = Math.max(o, q); for (let j = cell(1, a).i; j <= cell(1, b).i; j++) if (dong(L.i, j) && a < start(1, j + 1) - 1 && b > start(1, j) + wide(1, j) + 1) return false; return true; };
const TRU = 6; // báo sớm chừng 30 m, khoảng một giây chạy, để kịp bẻ lái đúng ngã này; 1 ô = 5 m
const huongRe = ({ ds, s }, n) => (ds[n].k ? s[n] * s[n + 1] : -s[n] * s[n + 1]) > 0 ? 'phải' : 'trái';
// Câu chỉ lúc này: re là hình mũi tên, xa tính tới mép ngã rẽ, nga là số ngã tư phải chạy qua trước đó, roi là ngã rẽ kế tiếp nếu nằm sát ngay sau
function chiDan(t, x, y) {
  const [A, B, C] = t.ds, tai = A.k ? x : y, c = Math.abs(t.m[0] - tai);
  if (t.quay && t.quayO !== undefined || !B && t.ho !== undefined) { const cho = t.quay ? t.quayO : t.ho; return { re: 'quay', xa: Math.max(0, Math.abs(cho - tai) - 2), nga: 0, cho }; }
  if (!B && !t.quay && c < 5) return { re: 'toi', xa: 0, nga: 0 }; if (t.quay) return { re: 'quay', xa: 0, nga: 0 };
  if (!B) return { re: 'thang', xa: c, nga: 0 };
  let nga = 0; for (let i = near(1 - A.k, tai) - 1, n = 0; n < 99; n++) { const q = i + (t.s[0] > 0 ? n : 2 - n), v = mid(1 - A.k, q); if ((t.m[0] - v) * t.s[0] < .1) break; if ((v - tai) * t.s[0] > wide(1 - A.k, q) / 2) nga++; }
  return { re: huongRe(t, 0), xa: Math.max(0, c - B.w / 2 - TRU), nga: A.lo === undefined ? nga : 0, ba: (A.lo ?? B.lo) !== undefined || ngaBa(A.k ? B.i : A.i, A.k ? A.i : B.i), ten: B.ten, roi: C && Math.abs(t.m[1] - A.v) - C.w / 2 < 16 ? huongRe(t, 1) : '' };
}
// Đường đi vẽ trên bản đồ nhỏ, đi trong làn bên phải, tới góc thì gập, dừng ngang điểm tới
function vachDan(t, x, y, d) {
  const lech = t.ds.map((L, n) => L.lo !== undefined ? L.v : L.v + (L.k ? 1 : -1) * t.s[n] * (L.w / 2 - 1.25)), diem = (n, q) => t.ds[n].k ? [q, lech[n]] : [lech[n], q], r = [[x, y]], tai = t.ds[0].k ? x : y;
  const kia = (n, q) => { const L = t.ds[n], v = 2 * L.v - lech[n]; return L.k ? [q, v] : [v, q]; }; // cùng chỗ nhưng ở nửa đường bên kia
  if (t.quayO !== undefined) r.push(kia(0, tai), kia(0, t.quayO), diem(0, t.quayO)); else r.push(diem(0, tai));
  for (let n = 0; n < t.ds.length - 1; n++) r.push(diem(n, lech[n + 1]));
  const e = t.ds.length - 1; return [...r, diem(e, t.m.at(-1)), ...t.ho === undefined ? [] : [kia(e, t.ho), kia(e, t.ds[e].k ? d.x : d.y)]];
}
console.assert(huongRe({ ds: [{ k: 1 }, { k: 0 }], s: [1, 1] }, 0) === 'phải' && huongRe({ ds: [{ k: 0 }, { k: 1 }], s: [1, 1] }, 0) === 'trái', 'rẽ trái, rẽ phải theo người lái');

// Tự kiểm tra nhanh các công thức dễ sai
console.assert(proj(1, 0)[0] === 40 && proj(1, 0)[1] === 20, 'proj');
console.assert(dirOf(Math.PI / 4)[0] === 1 && dirOf(-3 * Math.PI / 4)[0] === 3, 'dirOf');
console.assert(Math.abs(step(Math.PI / 4, 1)[0] - 1) < 1e-9, 'step: SE phải là +x');
console.assert(!blocked(2, 9) && !blocked(2 - PX, 9) && blocked(9, 9) && blocked(PX - 4, -4), 'blocked');

console.assert(next(30, 2, 0, 1).gap === 1 && next(30, 2, 0, 1).i === 1 && next(6, 2, 0, -1).gap === 1 && next(6, 2, 0, -1).i === 0, 'next');
for (let i = -20; i < 20; i++) console.assert(street(0, i) !== street(0, i + 1) && street(1, i) !== street(1, i + 1) && !street(0, i).includes('undefined'), 'tên đường');
const L0 = bigIn(0, 0); // một ngã tư có đèn để thử
for (; clock < 13; clock += .1) console.assert(!sig(0, L0, 0) || !sig(1, L0, 0), 'đèn hai hướng phải khác nhau');
console.assert(sig(0, 0, 0) === 2 && sig(1, 0, 0) === 2 && !hasCop(0, 0), 'hai đường nhỏ giao nhau thì không có đèn');
{ let i = 0; while (alley(i, 0) < 0) i++; const x = start(0, i) + wide(0, i) + 2.5 + alley(i, 0) * 3, y = start(1, 0) + wide(1, 0) + 4; console.assert(!blocked(x, y) && blocked(x + 3, y) && blocked(x - 3, y), 'hẻm'); }
clock = 0;
for (let k = 0; k < 2; k++) for (let v = -200; v < 200; v += .7) { const c = cell(k, v); console.assert(c.a >= 0 && c.a < c.q && c.q - c.w === P[k] - ROAD, 'cell', k, v); }
console.assert(!big(0, 0) && !big(1, 0), 'chỗ xuất phát là đường nhỏ');
for (let k = 0; k < 2; k++) for (let i = -12; i < 12; i++) if (doi(k, i)) for (let n = -4; n < 4; n++) if (!song(k ? i : n)) { const at = (o, l) => blocked(...(k ? [o, mid(1, i) + l] : [mid(0, i) + l, o])), [a, b] = doanDai(k, i, n)[0]; console.assert(at((a + b) / 2, 0) && !at((a + b) / 2, 1.25) && !at((a + b) / 2, -1.25) && khoang(k, i, n).every(h => !at(h, 0)) && !at(mid(1 - k, n), 0), 'dải phân cách', k, i, n); }
for (let i = -30; i < 30; i++) for (let j = BO + 1; j < 30; j++) if (dong(i, j)) { const y = start(1, j + 1) - 3; console.assert([1, 2, 3].every(n => !dong(i, j + n) && (song(j - n) || !dong(i, j - n))) && blocked(mid(0, i), y) && !onRoad(mid(0, i), y) && !blocked(mid(0, i), mid(1, j)), 'ngã ba', i, j); }

const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d');
const load = (src, left = 3) => new Promise((ok, no) => {          // mạng chập chờn: thử lại tối đa 3 lần
  const i = new Image(), cho = setTimeout(() => { i.onload = null; i.onerror(); }, 60000); i.onload = () => clearTimeout(cho) || window.createImageBitmap ? createImageBitmap(i).then(ok, () => ok(i)) : ok(i); i.src = hinhTieng(src); // giải nén sẵn một lần: để nguyên thẻ ảnh thì trình duyệt hết bộ đệm, giải nén lại liên tục và giật
  i.onerror = () => { clearTimeout(cho); i.onerror = null; left ? setTimeout(() => load(src, left - 1).then(ok, no), 600) : no(new Error(src)); };
});
let puddles = null, dropArt = null, fogArt = null; // đồ đi mưa, tải sau
let W, H, Z, bikes, people = [], falls, fx, hats, walkers, police, patrol, falls2, ticket, guests, parcel, emoji, autos, goods, pets, spins, mam, faces, props, panes, props2, panes2, large, panes3, lampPost, flags, bags, plants, grid, deco, wrecks, roads, ground;

let sharp = Math.min(devicePixelRatio || 1, 2);                   // độ nét: số điểm ảnh thật cho mỗi điểm trên màn hình
// Chữ trên biển nằm nghiêng: để trình duyệt tự viết thì nhích camera là dựng lại từng con chữ, gây khựng. Viết mỗi dòng một lần ra canvas rồi dán lại
const inked = new Map(); document.fonts?.addEventListener?.('loadingdone', () => inked.clear()); // font về trễ thì viết lại
function ink(l, x, y, size, col, zoom = 1) {
  const key = size + col + l, r = Z * sharp * zoom * 2, font = `700 ${size}px So0, Handjet, ui-monospace, monospace`; let c = inked.get(key);
  if (!c) {
    c = document.createElement('canvas'); let k = c.getContext('2d'); k.font = font; c.w = k.measureText(l).width + 4; c.h = size * 1.5; c.width = Math.ceil(c.w * r); c.height = Math.ceil(c.h * r);
    k = c.getContext('2d'); k.scale(r, r); k.font = font; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = col; k.fillText(l, c.w / 2, c.h / 2); inked.set(key, c);
  }
  g.drawImage(c, x - c.w / 2, y - c.h / 2, c.w, c.h);
}
function resize() {
  const d = sharp;
  W = innerWidth; H = innerHeight;
  cv.width = W * d; cv.height = H * d;
  Z = Math.max(.62, Math.min(1.1, Math.min(W, H) / 620)); // điện thoại thu nhỏ để thấy đủ hai làn đường
  g.setTransform(d, 0, 0, d, 0, 0); inked.clear();
}

// Vẽ sẵn một khu nhà + vạch đường, mỗi khung hình chỉ việc dán lại
// Bộ màu thứ hai cho NPC, nhuộm một lần lúc mở game. Mỗi mẫu: [sắc từ, đến, độ đậm tối thiểu, độ sáng tối đa, sắc mới]
// Mức hay gặp [ngày, đêm] của từng mẫu NPC xe máy (8 bác xe ôm, 9 cô bán hoa, 10 anh giao đồ ăn, 11 mẹ chở con) và người đi bộ (4 chú thể dục, 5 cô lao công, 6 thanh niên, 7 chú vé số)
const OFTEN = { xe: [...Array(8).fill([1, 1]), [1, 1], [1, .3], [.6, 1], [1, .15], [1, 1], [.8, .8], [.9, .9], [.8, .8]], nguoi: [[1, .4], [1, .6], [1, .15], [1, .3], [1, .1], [.4, 1], [.6, 1], [1, .6], [1, 1], [.8, .1]] };
const BIKES = OFTEN.xe.length, WALKERS = OFTEN.nguoi.length, often = ([a, b]) => Math.random() < a + (b - a) * dark();
// Học sinh: mẫu xe từ HS trở đi (12, 13 xe đạp; 14, 15 xe đạp điện), bé tiểu học đi bộ là BE. Chỉ ra đường ngày thường, sáng tới trường, chiều về nhà
const HS = 12, BE = 8, gioHoc = () => { const h = gio(); return save.thu > 4 ? 0 : h >= 6 && h < 9 ? 1 : h >= 16 && h < 18.5 ? 2 : 0; }, laHS = c => !!c.L && !c.auto && !c.cop && c.k >= HS, xeDap = c => laHS(c) && c.k < HS + 2;
const DYE = { xe: [[8, 40, .72, 1, 205], [48, 130, .2, 1, 215], [130, 185, .15, 1, 340], [22, 46, .25, 1, 350], [178, 222, .4, 1, 2], [255, 312, .3, 1, 150], [60, 95, .5, 1, 18], [340, 372, .55, 1, 215],
    [205, 250, 0.35, 0.75, 130], [42, 64, 0.55, 1, 322], [165, 195, 0.4, 1, 205], [340, 372, 0.62, 1, 320], [75, 130, .3, 1, 25], [130, 175, .15, 1, 335], [200, 230, .4, 1, 350], [178, 200, .4, 1, 335]],
  nguoi: [[8, 25, .55, .88, 215], [48, 125, .3, 1, 215], [225, 275, .25, 1, 345], [255, 335, .2, 1, 175], [200, 240, 0.45, 1, 150], [10, 33, 0.72, 1, 190], [70, 140, 0.25, 1, 260], [36, 56, 0.3, 1, 165], [36, 56, .5, 1, 205], [60, 110, .2, 1, 205]] };
let dyed;
function dye(img, size, rule, h = img.height) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = img.width; c.height = h; x.drawImage(img, 0, 0);
  const D = x.getImageData(0, 0, c.width, h), d = D.data;
  for (let n = 0; n < d.length; n += 4) if (d[n + 3]) {
    const r = rule((n / 4 % c.width) / size | 0, (n / 4 / c.width | 0) / size | 0), hi = Math.max(d[n], d[n + 1], d[n + 2]), lo = Math.min(d[n], d[n + 1], d[n + 2]), m = hi - lo; if (!r || !m) continue;
    let t = 60 * (hi === d[n] ? (d[n + 1] - d[n + 2]) / m : hi === d[n + 1] ? 2 + (d[n + 2] - d[n]) / m : 4 + (d[n] - d[n + 1]) / m); t = mod(t, 360); if (t + 360 <= r[1]) t += 360;
    if (t < r[0] || t > r[1] || m / hi < r[2] || hi / 255 > r[3]) continue;
    const f = q => { const k = mod(q + r[4] / 60, 6); return hi - m * Math.max(0, Math.min(1, k, 4 - k)); };
    d[n] = f(5); d[n + 1] = f(3); d[n + 2] = f(1);
  }
  x.putImageData(D, 0, 0); return c;
}
// iPhone thiếu bộ nhớ thì xoá trắng canvas lớn, xe thành tàng hình: đổi sang ảnh nén rồi nhả canvas; đổi không được thì dùng hình gốc, chỉ mất màu
async function nenLai(c, goc) {
  const co = c.getContext('2d').getImageData(0, 0, c.width, 192).data.some(v => v), b = co && await new Promise(r => c.toBlob(r)); c.width = c.height = 0; if (!b) return goc;
  const i = new Image(), u = URL.createObjectURL(b); i.src = u; return i.decode().then(() => i, () => goc).finally(() => URL.revokeObjectURL(u));
}
async function dyeDan(img, size, rule) {                              // nhuộm từng hàng, nghỉ giữa chừng để đang chạy xe không bị khựng
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = img.width; c.height = img.height;
  for (let y = 0; y < c.height; y += size) {
    const o = document.createElement('canvas'); o.width = c.width; o.height = size; o.getContext('2d').drawImage(img, 0, -y);
    x.drawImage(dye(o, size, a => rule(a, y / size)), 0, y); await new Promise(f => setTimeout(f, 30));
  }
  return nenLai(c, img);
}
// Hoa văn cho mặt đường khỏi sạch bóng. mat_gach.webp: 8x8 viên gạch nhìn từ trên, lát liền nhau. son_son.webp, mỗi hàng 96 px: 0 sơn trắng sờn, 1 sơn vàng sờn, 2 mặt bó vỉa, 3 thành bó vỉa sọc vàng đen
let matGach = null, sonSon = null; const HANG = 96;
const GACH = k => { if (!matGach) return '#b98376'; const p = k.createPattern(matGach, 'repeat'), n = 4 / matGach.width; p.setTransform(new DOMMatrix([HX * n, HY * n, -HX * n, HY * n, 0, 0])); return p; }; // một ảnh phủ 4 ô, mỗi viên nửa ô
// Dán một khúc hàng n lên hình bình hành: gốc p, cạnh dài theo a, cạnh kia theo b (điểm màn hình); dai: số px lấy theo cạnh dài, tu: bắt đầu từ đâu
function son(k, n, p, a, b, dai, tu = 0) {
  const w = Math.min(dai, sonSon.width), x = tu % (sonSon.width - w + 1); k.save(); k.imageSmoothingEnabled = true; k.transform((a[0] - p[0]) / w, (a[1] - p[1]) / w, (b[0] - p[0]) / HANG, (b[1] - p[1]) / HANG, p[0], p[1]); k.drawImage(sonSon, x, n * HANG, w, HANG, 0, 0, w, HANG); k.restore();
}
const nhua = document.createElement('canvas'); nhua.width = nhua.height = 256; { const x = nhua.getContext('2d'); x.fillStyle = '#4a4550'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 160; i++) { x.fillStyle = i % 2 ? '#55505b' : '#3f3b46'; x.fillRect(hash(i, 3, 7) % 255, hash(i, 4, 7) % 255, 2, 2); } } // nhựa hẻm: cùng màu, cùng hạt, cùng độ dày với đường chính
let coNen = null; const CO = k => coNen ? k.createPattern(coNen, 'repeat') : '#6f9a4c'; // co_nen.webp: hoa văn cỏ, chưa tải xong thì tô trơn
function makeGround(wx, wy) {
  const qx = PX - ROAD + wx, qy = PY - ROAD + wy, c = document.createElement('canvas'), ox = qy * HX; c.width = (qx + qy) * HX; c.height = (qx + qy) * HY;
  const k = c.getContext('2d');
  const quad = (x0, y0, x1, y1, col) => {
    k.fillStyle = col; k.beginPath();
    [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(([x, y], i) => { const [a, b] = proj(x, y); k[i ? 'lineTo' : 'moveTo'](a + ox, b); });
    k.fill();
  };
  const vach = (n, x0, y0, x1, y1, mau) => { if (!sonSon) return quad(x0, y0, x1, y1, mau); const P = (x, y) => { const [a, b] = proj(x, y); return [a + ox, b]; }, doc = y1 - y0 > x1 - x0; son(k, n, P(x0, y0), doc ? P(x0, y1) : P(x1, y0), doc ? P(x1, y0) : P(x0, y1), 150, hash(x0 * 50 | 0, y0 * 50 | 0, 140)); }; // vạch sơn, mỗi vạch sờn một kiểu
  for (let i = 0; i < 3500; i++) { const x = hash(i, 1, 7) % 1000 / 1000 * qx, y = hash(i, 2, 7) % 1000 / 1000 * qy, [a, b] = proj(x, y); k.fillStyle = i % 2 ? '#55505b' : '#3f3b46'; k.fillRect((a + ox) | 0, b | 0, 2, 2); }
  const dash = (at, along, col = '#d9cdb8', n = 0) => { for (let t = (along ? wx : wy) + 1.4; t < (along ? qx : qy) - 1; t += 1.6) along ? vach(n, t, at - .06, t + .8, at + .06, col) : vach(n, at - .06, t, at + .06, t + .8, col); };
  for (const [w, along] of [[wy, true], [wx, false]]) { dash(w / 2, along, '#ffc83d', 1); if (w > ROAD) { dash(w / 4, along); dash(w * .75, along); } } // tim đường là vạch đứt vàng, đường lớn thêm hai vạch trắng chia làn
  for (let t = .3; t < wy - .3; t += .75) { vach(0, wx + .15, t, wx + 1.05, t + .4, '#c9bda9'); vach(0, qx - 1.05, t, qx - .15, t + .4, '#c9bda9'); }
  for (let t = .3; t < wx - .3; t += .75) { vach(0, t, wy + .15, t + .4, wy + 1.05, '#c9bda9'); vach(0, t, qy - 1.05, t + .4, qy - .15, '#c9bda9'); }
  const inner = (d, col) => quad(wx + d, wy + d, qx - d, qy - d, col);
  inner(0, '#6d5a5c'); inner(.12, '#d9b3a0'); inner(.22, GACH(k));
  if (sonSon) { const P = (x, y) => { const [a, b] = proj(x, y); return [a + ox, b]; }, vien = (x0, y0, x1, y1, dx, dy) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L / 11); for (let q = 0; q < n; q++) { const a = q / n, b = (q + 1) / n, X = x0 + (x1 - x0) * a, Y = y0 + (y1 - y0) * a; son(k, 2, P(X, Y), P(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b), P(X + dx, Y + dy), L / n * 139); } }, e = .1, W = .13;
    vien(wx + e, wy + e, qx - e, wy + e, 0, W); vien(wx + e, qy - e - W, qx - e, qy - e - W, 0, W); vien(wx + e, wy + e, wx + e, qy - e, W, 0); vien(qx - e - W, wy + e, qx - e - W, qy - e, W, 0); } // bó vỉa quanh khu: khúc bê tông có khe, vết dơ
  if (!matGach) for (let x = wx + .5; x < qx - .3; x += .5) quad(x, wy + .22, x + .04, qy - .22, '#a06e66');
  if (!matGach) for (let y = wy + .5; y < qy - .3; y += .5) quad(wx + .22, y, qx - .22, y + .04, '#a06e66');
  quad(wx + 2.2, wy + 2.2, qx - 4.3, qy - 4.2, '#6d5a5c'); quad(wx + 2.32, wy + 2.32, qx - 4.42, qy - 4.32, CO(k)); // vỉa hè lát gạch giáp mọi con đường, giữa khu là bãi cỏ
  return c;
}

// Nền của đoạn phố đã đóng, tính từ góc (0, wy): lót gạch, có bó vỉa ở hai đầu như vỉa hè hai bên nên nối liền một dải. cv: thêm bãi cỏ, lối đi
function makeLap(cv) {
  const D = PY - ROAD, W = ROAD, c = document.createElement('canvas'), k = c.getContext('2d'); c.width = (W + 2 + D) * HX; c.height = (W + 2 + D) * HY;
  const quad = (x0, y0, x1, y1, col) => { k.fillStyle = col; k.beginPath(); for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) { const [a, b] = proj(x + 1, y); k.lineTo(a + D * HX, b); } k.fill(); };
  for (const [d, col] of [[0, '#6d5a5c'], [.12, '#d9b3a0'], [.22, GACH(k)]]) quad(-.23, d, W + .23, D - d, col);
  if (!matGach) for (let x = 0; x <= W; x += .5) quad(x, .22, x + .04, D - .22, '#a06e66');
  if (!matGach) for (let y = .5; y < D - .3; y += .5) quad(-.23, y, W + .23, y + .04, '#a06e66');
  if (cv) { quad(.1, 2, W - .1, D - 2, '#6d5a5c'); quad(.22, 2.12, W - .22, D - 2.12, CO(k)); quad(W / 2 - .5, 1, W / 2 + .5, D - 1, GACH(k)); } else { quad(.3, 2.2, W - .3, D - 4.2, '#6d5a5c'); quad(.42, 2.32, W - .42, D - 4.32, CO(k)); }
  return c;
}
let lap = [makeLap(false), makeLap(true)];
const dungNen = () => { ground = [0, 1].map(a => [0, 1].map(b => makeGround(ROAD + a * EXTRA, ROAD + b * EXTRA))); lap = [makeLap(false), makeLap(true)]; };

// ---- Ngày đêm: save.sky là giây trong chu kỳ, lưu lại nên đêm ngày nối tiếp qua các ca; ngủ thì chạy tới giờ dậy. 175 giây ngày, 65 giây tối dần, 175 giây đêm, 65 giây sáng dần, trọn ngày 8 phút: ngày và đêm dài bằng nhau
const DAY = 175, DUSK = 65, CYCLE = 2 * (DAY + DUSK), NGON = 1.25; // NGON: mưa, cao điểm hay đêm đều là giờ ngon, chỉ nhân một lần
const darkAt = t => { const v = Math.max(0, Math.min(1, (t - DAY) / DUSK, (CYCLE - t) / DUSK)); return v * v * (3 - 2 * v); }; // vào ra êm, không gắt
console.assert(!darkAt(0) && !darkAt(DAY) && darkAt(DAY + DUSK) === 1 && darkAt(CYCLE - DUSK) === 1 && darkAt(CYCLE) === 0, 'ngày đêm');
{ let n = 0; for (let t = .5; t < CYCLE; t++) n += darkAt(t) > .5; console.assert(Math.abs(n - CYCLE / 2) <= 1, 'ngày và đêm phải dài bằng nhau', n); }
// Giờ trong game: một chu kỳ là 24 giờ, tối hẳn một nửa đúng 18:00, sáng một nửa đúng 6:00; nhảy từng 30 phút
const hourAt = t => { const m = Math.floor(mod(18 + (t - DAY - DUSK / 2) / CYCLE * 24, 24) * 2 + 1e-6) * 30; return `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const DAWN = CYCLE - DUSK / 2 - CYCLE / 24;                                // 05:00, mốc tính giờ: trời còn tối, 20 giây sau thì sáng
console.assert(hourAt(DAY + DUSK / 2) === '18:00' && hourAt(DAWN) === '05:00', 'giờ trong game');
const dark = () => darkAt(save.sky), night = () => dark() > .5;
// Thứ trong tuần: save.thu 0 là thứ hai, sang ngày lúc nửa đêm. Cuối tuần tính từ chiều thứ sáu. buoi: 0 sáng, 1 trưa, 2 chiều tối, 3 tối, 4 khuya
const THU = ['Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy', 'Chủ nhật'], MIDNIGHT = DAWN - CYCLE / 24 * 5;
const gio = () => mod(5 + (save.sky - DAWN) / CYCLE * 24 + 1e-6, 24), buoi = (h = gio()) => h < 5 ? 4 : h < 10 ? 0 : h < 16 ? 1 : h < 20 ? 2 : 3, weekend = () => save.thu > 4 || save.thu === 4 && gio() >= 16;
console.assert(hourAt(MIDNIGHT) === '00:00', 'nửa đêm');
// Mệt: save.met từ 0 tới 1, đầy sau 1,25 ngày; quá .55 thì buồn ngủ, tired() từ 0 tới 1 là mức khó lái; quá WORN thì cảnh nhoè; đầy thì buộc phải ngủ
const MET = CYCLE * 1.25, WORN = .9, tired = () => Math.max(0, (save.met - .55) / .45);
// Ngủ h tiếng: đồng hồ chạy tới giờ dậy, qua nửa đêm thì sang ngày. Thời gian tỉnh táo tỉ lệ với giấc ngủ: đủ 8 tiếng thì hết mệt, 4 tiếng thì mau buồn ngủ lại gấp đôi
const SANG = () => mod(DAWN - save.sky, CYCLE) / CYCLE * 24;       // số tiếng từ giờ tới 5 giờ sáng gần nhất
const wake = h => { const t = save.sky + h * CYCLE / 24, dem = x => Math.floor((x - MIDNIGHT) / CYCLE); return { sky: t % CYCLE, thu: (save.thu + dem(t) - dem(save.sky)) % 7, met: Math.min(save.met, .55 * Math.max(0, 1 - h / 8)) }; };
function sleep(h) { Object.assign(save, wake(h)); keep(); }
// Độ hay gặp. Khách theo thứ tự GUEST: [sáng, trưa, chiều tối, tối, khuya, cuối tuần nhân thêm]: sáng đông văn phòng, sinh viên, bà cụ; tối đông KTV, bợm nhậu; cuối tuần nhậu và chơi nhiều, ít đi học đi làm. Hàng theo GOODS: [ngày, đêm]
const GUEST_ODDS = [[5, 2, 4, 1, .3, .35], [4, 2.5, 1.5, .3, .1, 1], [4.5, 3, 3, 1, .2, .2], [1, 2.5, 2, 2.5, 1.5, 1.5], [.2, .6, 3, 4, 4, 1.6], [.1, .8, 3.5, 5, 3, 2.2], [2, 2.5, 1.5, .4, .2, 1.2], [1.5, 2.5, 2, 1.2, .3, 1.2], [.6, 2.5, 3, 3, 1.5, 1.7], [3, 1.5, 2, 2, 2.5, 1], [.1, .4, 1, 3.5, 3.5, 1.8], [2.5, .8, 2.5, 1.5, 2.5, .8], [5, 1.5, 4.5, .6, .05, .1], [3.5, 2, 3.5, 1, .2, .6]], GOODS_ODDS = [[2, 5], [2, 4], [1.5, 1.5], [2, .4], [2, .2], [2, 1], [2, 5], [1.5, .6], [1, 5], [.4, 4], [.6, 4], [.6, 2]];
const lot = (odds, n = odds.length, skip = []) => { const w = odds.slice(0, n).map((o, i) => skip.includes(i) ? 0 : o.length > 2 ? o[buoi()] * (weekend() ? o[5] : 1) : o[+night()]); let r = Math.random() * w.reduce((a, b) => a + b); return w.findIndex(v => (r -= v) < 0); };
console.assert(GUEST_ODDS.length === GUEST.length && GOODS_ODDS.length === GOODS.length && KEEPER.length === GOODS.length, 'độ hay gặp phải đủ khách và hàng');
// Ánh đèn: cả cảnh được nhân với bản đồ sáng vẽ ở 1/4 độ nét, chỗ có đèn thì sáng lại. Nhờ vậy hình ban ngày dùng luôn cho ban đêm
// WIN: tâm các cửa sổ sáng của từng nhà so với điểm neo, khớp nha_den.webp. SHOP: màu đèn của quán mở đêm; không có tên là đêm đóng cửa
const WIN = [[[-87,-203],[42,-161]],[[42,-237],[42,-154]],[[-86,-207],[-35,-178],[42,-166],[41,-76]],[[-34,-252],[42,-156],[41,-71]],[[42,-79]],[[-84,-197],[-33,-174]],[[-97,-205],[-35,-170],[41,-73]],[[-43,-253],[54,-245],[33,-233],[-97,-204],[-42,-174],[54,-161],[33,-151],[47,-74]],[[-37,-177]],[[41,-238],[-86,-198],[-35,-174],[41,-153],[41,-69]],[[42,-76]],[[-83,-200],[43,-70]],[[-112,-226]],[[-84,-278],[-33,-250],[41,-237],[-83,-196],[-32,-168],[41,-153],[41,-72]],[[-86,-203],[-32,-172],[42,-72]],[[-34,-244],[42,-239],[-33,-171],[43,-68]],[[44,-77]],[[43,-159]],[],[],[],[],[],[],[[43,-107]],[],[[-83,-253],[42,-216],[-36,-226],[44,-109]],[[42,-170],[42,-79]],[[-84,-294],[-34,-265],[-35,-182],[42,-78]],[[-88,-218],[40,-169],[42,-76]],[[44,-232],[-58,-228],[44,-152],[-59,-164],[42,-74]],[[-220,-391],[35,-358],[-28,-355],[-226,-332],[88,-320],[-146,-294],[-222,-268],[88,-259],[-224,-208],[36,-169],[-16,-166],[-220,-142],[88,-127],[36,-104],[86,-70],[-18,-42]],[[-34,-183],[43,-167],[43,-76]],[[43,-244],[-32,-176],[43,-158],[44,-76]],[[49,-88],[-78,-112],[-14,-85]],[[40,-90]],[],[[-82,-248],[-38,-230],[42,-110]],[[52,-172],[-70,-213]],[[-65,-248],[-65,-174],[-76,-96],[52,-146],[-51,-104]],[[57,-89],[-85,-129]],[[-43,-196],[-45,-77],[47,-181]],[[-55,-264],[-55,-176],[49,-161],[-103,-128],[2,-77]],[[-69,-197],[-13,-173],[50,-159],[-50,-196]],[[-75,-260],[-25,-235],[-75,-193],[-25,-168],[-52,-75],[-91,-100],[-10,-59],[51,-240],[54,-163],[51,-80]],[[-80,-219],[-35,-197],[-52,-77],[-96,-106],[-7,-60],[52,-215],[52,-91]],[],[[-202,-370],[-147,-343],[-92,-315],[-37,-288],[-202,-314],[-147,-286],[-92,-259],[-37,-231],[-202,-259],[-146,-231],[-91,-204],[-36,-176],[-202,-202],[-146,-175],[-90,-147],[-35,-119],[-216,-157],[-26,-57],[-126,-99],[37,-285],[86,-307],[37,-164],[86,-185],[37,-101],[86,-121]],[]];
const SHOP = { 50: 'am', 51: 'am', 52: 'xanh', 54: 'vang', 55: 'hong', 0: 'am', 1: 'xanh', 4: 'am', 5: 'am', 6: 'am', 7: 'hong', 8: 'hong', 9: 'do', 10: 'la', 15: 'xanh', 16: 'la', 24: 'am', 25: 'vang', 26: 'hong', 27: 'hong', 28: 'xanh', 29: 'hong', 30: 'am', 31: 'am', 35: 'do', 37: 'xanh', 44: 'xanh', 45: 'am', 47: 'xanh' };
const shut = k => night() && (k < HOUSES || k === 36 || k === 46 || k === TRUONG) && !SHOP[k]; // đêm: quán không có đèn, trường đại học và ngân hàng đóng cửa; văn phòng vẫn sáng vì tăng ca
const GLOW = Object.fromEntries(Object.entries({ am: '255,196,110', trang: '235,240,255', hong: '255,90,200', xanh: '90,170,255', do: '255,60,50', vang: '255,200,60', cam: '255,140,20', la: '70,255,130' }).map(([k, c]) => {
  const a = document.createElement('canvas'), x = a.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); a.width = a.height = 64;
  r.addColorStop(0, `rgba(${c},1)`); r.addColorStop(.45, `rgba(${c},.5)`); r.addColorStop(1, `rgba(${c},0)`); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return [k, a];
}));
const shade = document.createElement('canvas'), sg = shade.getContext('2d'), haze = document.createElement('canvas'), hg = haze.getContext('2d'); let lights = []; // haze: ánh đèn hắt lên mặt đường, cộng thêm vì nhựa đường vốn đã sẫm
let beams = [];                                                   // luồng đèn pha [x, y, hướng, dài, nửa rộng, độ sáng]
const glow = (x, y, r, c = 'am', a = .8, flat = 1, air = flat < 1 ? .3 : 0) => lights.push([x, y, r, c, a, flat, air]); // flat: ép dẹt khi ánh đèn nằm trên mặt đường; air: phần cộng thêm cho rực
const CONE = document.createElement('canvas');                    // luồng đèn pha: gốc ở mép trái, xoè dần sang phải
{ const w = CONE.width = 128, h = CONE.height = 64, x = CONE.getContext('2d'), p = x.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = i / w, v = Math.abs(j - 31.5) / 32 / (.16 + .84 * t), e = Math.max(0, 1 - v * v); p.data.set([255, 246, 218, 255 * Math.min(1, t * 12) * (1 - t) ** 1.1 * e], (j * w + i) * 4); }
  x.putImageData(p, 0, 0); }
// Tâm đèn trong ô 192, đo trên hình xe_quay/xe, mỗi hàng một xe, hàng cuối là xe CSGT: đèn pha nhìn từ trước, chéo trước, bẻ lái (khung 4, 5), ngang; đèn hậu nhìn ngang, chéo sau, từ sau
const BULBS = [
  [95, 101, 126, 108, 141, 96, 122, 106, 140, 91, 33, 107, 139, 125, 96, 135],
  [99, 102, 132, 108, 136, 104, 129, 107, 143, 87, 18, 114, 143, 133, 96, 136],
  [96, 95, 122, 99, 120, 100, 116, 103, 131, 83, 23, 120, 138, 141, 96, 140],
  [95, 123, 136, 130, 141, 130, 133, 126, 158, 113, 26, 101, 143, 119, 95, 135],
  [97, 103, 131, 105, 147, 104, 120, 108, 144, 93, 23, 111, 136, 124, 96, 138],
  [96, 103, 126, 106, 136, 103, 117, 108, 142, 95, 29, 100, 135, 111, 95, 114],
  [100, 118, 132, 121, 142, 119, 120, 121, 148, 107, 30, 101, 136, 113, 95, 113],
  [96, 102, 138, 106, 134, 106, 126, 111, 149, 87, 29, 114, 137, 131, 95, 138],
  [100, 98, 128, 101, 126, 101, 111, 109, 134, 87, 20, 102, 151, 123, 97, 119],
  [96, 94, 119, 95, 128, 92, 118, 96, 130, 85, 24, 119, 135, 124, 97, 134],
  [96, 115, 133, 119, 132, 119, 116, 123, 141, 108, 35, 102, 134, 112, 95, 107],
  [97, 115, 133, 121, 132, 122, 127, 120, 140, 109, 35, 108, 143, 121, 96, 126],
  [96, 100, 128, 100, 130, 100, 116, 100, 130, 90, 35, 125, 134, 130, 96, 130], // 12, 13 là xe đạp, không có đèn; hàng này giữ chỗ
  [96, 100, 128, 100, 130, 100, 116, 100, 130, 90, 35, 125, 134, 130, 96, 130],
  [99, 99, 128, 103, 131, 103, 116, 108, 127, 85, 35, 125, 132, 139, 96, 135],
  [99, 104, 132, 111, 145, 115, 126, 111, 127, 94, 35, 137, 140, 157, 96, 136],
  [95, 117, 149, 110, 159, 109, 130, 109, 162, 96, 14, 101, 136, 106, 95, 115]];
// Chỗ hình từng nhân vật (thứ tự WHO) xê dịch so với BULBS: { xe * 8 + góc: [x, y] }
const BULB_MOVE = [
  {0:[95,99],2:[125,107],3:[120,105],6:[137,124],8:[98,99],9:[130,104],10:[131,104],11:[126,104],12:[141,86],16:[96,93],18:[125,100],19:[120,99],23:[96,138],27:[129,125],32:[95,101],33:[128,105],34:[128,105],35:[124,108],36:[144,95],40:[95,101],41:[128,106],42:[128,106],43:[119,109],47:[95,112],48:[95,116],50:[134,120],51:[118,123],55:[95,111],56:[96,97],57:[122,100],58:[123,97],59:[115,98],60:[137,89],62:[135,133],63:[96,125]},
  {2:[125,107],3:[116,106],6:[136,126],8:[95,102],9:[129,104],10:[129,104],11:[120,105],12:[133,86],13:[24,114],17:[124,100],18:[124,100],19:[115,100],26:[134,129],27:[131,127],33:[128,106],34:[129,105],35:[118,107],36:[133,96],37:[31,114],38:[138,125],40:[94,104],42:[129,105],44:[135,96],48:[95,118],50:[135,119],51:[116,122],52:[144,107],56:[96,98],57:[116,100],58:[142,91],59:[109,101],60:[136,89],62:[134,135],63:[95,125]},
  {2:[126,107],6:[127,127],8:[96,100],9:[128,104],10:[142,106],11:[126,103],12:[141,86],16:[95,93],17:[124,99],18:[125,100],19:[120,103],25:[135,128],26:[148,129],27:[128,132],30:[144,117],33:[128,106],34:[130,106],35:[113,108],36:[144,95],41:[128,106],42:[133,107],43:[119,107],46:[137,110],48:[95,117],50:[135,120],51:[117,121],54:[138,112],56:[96,98],57:[121,101],58:[133,96],59:[111,102],60:[137,89],62:[135,135],63:[95,126]},
  {1:[126,106],2:[126,106],3:[121,108],6:[134,127],8:[97,101],9:[131,103],10:[127,104],11:[124,106],12:[134,86],13:[24,114],14:[141,133],17:[123,97],18:[125,99],19:[122,100],20:[133,83],25:[136,128],26:[136,128],32:[95,103],33:[128,105],34:[130,106],35:[119,104],36:[138,95],38:[139,125],41:[128,105],42:[130,105],43:[116,105],46:[138,111],47:[95,112],48:[95,118],49:[133,119],50:[136,119],51:[118,120],55:[96,111],56:[96,97],57:[121,98],58:[133,96],59:[113,99],60:[137,88],62:[136,133],63:[95,125]}];
// Ô tô 9 góc như xe mình (goc16), toạ độ theo điểm màn hình so với tâm xe trên mặt đường. DEN_OTO: [đèn trái, phải của hình], góc ngang (4) là đèn pha rồi đèn hậu.
// NOC: tâm nửa đỏ rồi nửa xanh của đèn ưu tiên trên SUV CSGT, sedan CSGT, xe tải trật tự phường; ba xe này chỉ chạy như xe thường, không bắt lỗi
const DEN_OTO = [[[-29,-12,31,-12],[17,-3,66,-17],[21,-4,75,-19],[50,-5,83,-17],[79,-24,-89,-24],[-86,-12,-35,-4],[-73,-6,-7,2],[-56,-3,7,8],[-36,-14,37,-14]],[[-26,-13,25,-13],[7,-9,49,-18],[15,-8,62,-20],[35,-9,64,-22],[65,-21,-71,-32],[-70,-20,-32,-11],[-60,-15,-6,-7],[-49,-16,7,-7],[-31,-15,32,-15]],[[-34,-18,33,-18],[17,-10,65,-21],[21,-10,75,-23],[53,-16,86,-28],[81,-28,-88,-40],[-90,-18,-44,-8],[-78,-19,-14,-10],[-57,-10,8,-9],[-38,-22,38,-22]],[[-30,-10,30,-10],[14,-8,69,-20],[23,-7,83,-23],[50,-9,89,-22],[92,-32,-95,-31],[-92,-23,-45,-9],[-80,-12,-14,-3],[-56,0,15,6],[-44,-8,42,-8]],[[-30,-16,29,-16],[10,-14,65,-27],[17,-12,74,-28],[49,-15,86,-28],[89,-29,-95,-31],[-79,-15,-23,-7],[-74,-14,-9,-4],[-56,-8,11,2],[-42,-19,41,-19]],[[-29,-4,32,-4],[15,0,64,-12],[25,0,76,-14],[52,-2,86,-14],[87,-13,-87,-10],[-79,-13,-50,0],[-70,4,-17,15],[-58,12,5,17],[-30,8,29,8]],[[1,-32,1,-32],[44,-41,44,-41],[50,-50,50,-50],[66,-51,66,-51],[68,-52,-93,-23],[-72,4,-33,16],[-65,17,-19,27],[-52,5,5,7],[-31,-1,29,-1]],[[-29,-9,29,-9],[14,-4,59,-14],[21,-1,77,-12],[49,-2,81,-12],[82,-12,-85,-22],[-78,-17,-35,-1],[-61,-8,-3,0],[-49,-1,15,1],[-33,-11,31,-11]],[[-29,-9,31,-9],[13,1,63,-13],[19,2,78,-13],[48,-1,82,-13],[85,-14,-87,-24],[-78,-27,-38,-12],[-70,-6,-14,-2],[-53,-3,16,-1],[-36,-13,35,-13]],[[-32,-19,33,-19],[-5,-13,68,-23],[22,-16,82,-28],[46,-17,92,-34],[89,-34,-92,-39],[-81,-24,-18,-13],[-79,-25,-2,-14],[-64,-21,23,-15],[-47,-27,47,-27]],[[-36,-11,36,-11],[-3,-1,64,-9],[18,-3,76,-13],[41,-5,79,-17],[80,-21,-78,-34],[-77,-19,-29,-7],[-69,-15,-2,-6],[-57,-10,17,-6],[-39,-14,40,-14]],[[-30,-13,31,-13],[11,-9,64,-23],[19,-8,72,-23],[47,-11,82,-23],[84,-26,-87,-21],[-84,-16,-47,-2],[-73,-4,-16,6],[-60,1,6,6],[-39,2,36,2]]];
const NOC = [[[16,-98,-15,-98],[15,-101,-17,-97],[13,-100,-17,-94],[14,-95,-9,-87],[-9,-95,-9,-85],[-15,-89,7,-84],[-15,-99,13,-93],[-12,-95,15,-91],[-16,-102,15,-103]],[[-14,-94,14,-94],[-18,-86,7,-89],[-20,-85,4,-89],[-15,-75,6,-81],[-10,-69,-10,-76],[3,-67,-19,-71],[13,-73,-13,-76],[15,-74,-11,-76],[14,-83,-14,-83]],[[12,-99,-12,-99],[25,-94,-1,-90],[31,-97,5,-93],[41,-98,17,-92],[37,-112,36,-102],[41,-104,19,-110],[37,-114,18,-116],[-3,-115,29,-112],[-16,-115,17,-115]]];
// Mâm: mỗi xe, mỗi góc, bánh sau rồi bánh trước [x, y, rx, ry] theo điểm của tờ hình (gấp đôi điểm màn hình). oto16.py in ra cùng lượt với hình
const MAM = [[[],[-121,-64,8,25,-41,23,10,31],[-130,-46,14,25,-3,32,15,28],[-122,-20,22,23,48,26,20,28],[-112,1,29,29,116,2,29,29],[-3,36,22,27,145,-28,20,22],[31,43,16,26,140,-50,14,23],[68,39,8,23],[]],[[],[-102,-52,10,23,-30,17,13,25],[-114,-39,12,23,-5,25,16,25],[-113,-23,17,24,29,22,20,25],[-104,1,25,25,92,2,24,24],[-17,25,19,27,120,-29,18,25],[26,27,14,27,112,-44,13,24],[57,22,10,29],[]],[[],[-124,-62,12,28,-35,17,16,31],[-137,-45,15,28,-4,26,19,31],[-131,-25,24,29,54,23,28,31],[-118,1,31,31,118,1,30,30],[-20,34,22,31,156,-36,20,28],[37,39,17,31,147,-53,13,24],[78,41,8,23],[]],[[],[-131,-82,13,38,-36,17,16,39],[-141,-61,18,33,5,27,22,41],[-130,-40,26,36,56,24,30,37],[-116,-4,36,36,133,-3,32,36],[-15,26,28,38,163,-40,24,34],[35,38,19,36,155,-62,17,30],[78,38,9,28],[]],[[],[-128,-69,12,32,-34,16,16,35],[-139,-56,19,35,0,32,24,30],[-127,-35,24,34,57,20,30,36],[-114,-6,33,36,127,-5,33,36],[24,46,21,29,150,-38,17,24],[49,37,18,33,148,-56,15,27],[86,38,9,26],[]],[[],[-108,-58,9,26,-32,16,12,28],[-119,-41,14,26,-7,18,16,29],[-119,-24,18,24,28,18,20,28],[-94,-2,28,28,104,-5,28,31],[-10,21,20,28,129,-31,20,28],[28,32,15,24,124,-49,14,26],[54,28,9,24],[]],[[],[-101,-58,13,35,115,9,14,30],[-118,-36,18,33,142,22,14,26],[-107,-11,36,36,135,3,34,34],[-107,-1,36,36,154,0,33,33],[-6,50,33,33,136,-46,24,27],[32,55,28,35,130,-70,14,25],[68,27,15,40],[]],[[],[-117,-67,10,30,-36,16,11,33],[-131,-39,14,21,-11,35,18,24],[-126,-13,21,23,31,28,14,20],[-114,12,18,20,110,12,18,20],[-16,37,20,23,139,-23,18,20],[38,47,16,21,135,-49,12,22],[69,35,10,25],[]],[[],[-123,-72,11,32,-40,28,13,25],[-134,-45,14,22,-15,40,17,23],[-128,-22,21,22,39,33,24,24],[-110,5,24,25,113,5,24,25],[-26,39,24,24,142,-27,20,21],[34,45,18,24,142,-47,14,19],[79,42,6,19],[]],[[],[-129,-70,8,29,-48,24,11,32],[-132,-46,14,25,6,39,14,26],[-132,-37,26,36,62,37,18,25],[-110,-5,36,36,137,-5,36,36],[14,38,24,34,149,-34,17,23],[39,47,19,28,153,-54,12,23],[79,31,7,33],[]],[[],[-118,-63,8,25,-40,24,10,28],[-127,-51,16,30,-8,23,20,33],[-120,-29,22,30,38,21,24,30],[-103,-1,30,30,115,0,28,28],[-9,28,24,29,141,-30,18,26],[32,32,17,31,130,-46,11,20],[64,29,7,28],[]],[[],[-113,-66,9,27,-43,16,14,32],[-118,-44,16,29,-16,11,18,33],[-120,-32,21,29,15,20,27,27],[-109,-12,34,34,81,-10,34,34],[-16,12,25,34,128,-30,23,26],[28,13,18,34,126,-46,15,28],[60,22,10,27],[]]];
function lampsOf(b) {                                             // [lệch x, lệch y so với tâm xe, có phải đèn hậu]
  const out = []; if (xeDap(b)) return out;
  if (b.auto) { const [j, lat] = goc16(b.h), l = DEN_OTO[b.auto - 1][j], f = lat ? -1 : 1, z = long(b); return [0, 1].map(i => [l[i * 2] * f * z, l[i * 2 + 1] * z, j > 4 || j === 4 && i > 0]); }
  if (b === me) { const [j, lat] = goc16(b.hv ?? b.h), s = 108 / CELL; for (const i of j < 4 ? [j] : j > 4 ? [j + 1] : [4, 5]) out.push([(DEN16[b.k][i * 2] - CELL / 2) * s * (lat ? -1 : 1), (DEN16[b.k][i * 2 + 1] - CELL + FEET) * s - (me.lift || 0), i > 4]); return out; }
  const [row, flip] = dirOf(b.h), k = b.cop ? BIKES : b.k, [s, ha] = coXe(b, row), c = row === 1 ? wheelCol(b, row, flip) : 0;
  for (const i of [[0], [c > 3 ? c - 2 : 1], [4, 5], [6], [7]][row]) { const [p, q] = BULBS[k].slice(i * 2, i * 2 + 2); out.push([(p - CELL / 2) * s * (flip ? -1 : 1), (q - CELL + FEET) * s + ha, i > 4]); }
  return out;
}
// Xi nhan: xe trên phố nháy khi sắp rẽ và đang rẽ (rẽ thì sang phải, quay đầu tránh kẹt thì sang trái), xe mình nháy theo phía đang bẻ lái và thêm một nhịp cho rõ. 1 phải, -1 trái, 0 tắt
const signal = b => b === me ? b.signT > 0 ? b.sign : 0 : b.turn ? 1 : b.bend ? b.side : 0;
// Bóng xi nhan trong ô 192, đo trên hình: [trái, phải của hình] khi nhìn trước, chéo trước, bẻ lái (khung 4, 5), [đầu, đuôi] khi nhìn ngang, rồi chéo sau, sau. Hàng cuối: xe CSGT
const BLINK = [
  [86, 95, 106, 95, 112, 104, 134, 103, 111, 104, 135, 103, 106, 103, 133, 102, 132, 88, 35, 103, 122, 143, 150, 137, 79, 142, 113, 142],
  [82, 97, 114, 97, 111, 105, 140, 97, 111, 105, 143, 97, 107, 105, 139, 96, 133, 87, 17, 114, 128, 144, 156, 137, 80, 145, 113, 145],
  [81, 122, 111, 122, 117, 133, 143, 128, 118, 134, 146, 131, 113, 133, 142, 130, 134, 115, 25, 120, 123, 147, 150, 141, 80, 145, 113, 145],
  [77, 114, 115, 114, 117, 115, 152, 129, 120, 115, 160, 129, 106, 119, 143, 122, 145, 106, 25, 102, 127, 136, 159, 129, 79, 142, 113, 142],
  [87, 97, 105, 97, 113, 97, 136, 97, 112, 98, 137, 97, 111, 104, 135, 103, 138, 92, 22, 115, 125, 139, 154, 134, 79, 145, 114, 144],
  [87, 97, 106, 97, 116, 100, 137, 100, 115, 100, 136, 100, 106, 102, 130, 101, 137, 93, 32, 102, 124, 128, 154, 122, 84, 112, 107, 112],
  [81, 110, 112, 110, 116, 115, 143, 115, 116, 116, 142, 115, 104, 117, 132, 116, 135, 104, 30, 101, 126, 130, 154, 124, 85, 111, 107, 111],
  [82, 96, 110, 96, 105, 100, 138, 95, 110, 100, 132, 93, 101, 98, 132, 97, 130, 90, 33, 114, 115, 140, 137, 133, 82, 128, 110, 128],
  [84, 96, 115, 96, 113, 101, 137, 101, 111, 103, 137, 100, 98, 110, 124, 108, 127, 88, 20, 102, 136, 127, 158, 124, 83, 122, 111, 122],
  [82, 121, 111, 121, 115, 125, 137, 124, 122, 119, 140, 116, 111, 119, 132, 119, 129, 114, 24, 119, 122, 129, 146, 128, 80, 142, 113, 142],
  [80, 131, 112, 131, 122, 121, 143, 121, 124, 115, 150, 118, 106, 125, 126, 124, 141, 109, 35, 102, 124, 129, 151, 123, 78, 119, 112, 119],
  [86, 112, 110, 112, 123, 116, 145, 124, 125, 118, 142, 125, 120, 118, 134, 118, 138, 107, 35, 108, 133, 121, 149, 120, 79, 137, 112, 137],
  [88, 104, 106, 104, 118, 104, 134, 108, 122, 104, 137, 107, 107, 108, 124, 108, 127, 90, 34, 128, 126, 138, 138, 142, 86, 137, 106, 137],
  [88, 104, 106, 104, 118, 104, 134, 108, 122, 104, 137, 107, 107, 108, 124, 108, 127, 90, 34, 128, 126, 138, 138, 142, 86, 137, 106, 137],
  [88, 104, 106, 104, 118, 104, 134, 108, 122, 104, 137, 107, 107, 108, 124, 108, 127, 90, 34, 128, 126, 138, 138, 142, 86, 137, 106, 137],
  [88, 108, 108, 108, 122, 112, 138, 116, 134, 114, 150, 118, 117, 112, 134, 113, 128, 98, 36, 139, 134, 155, 145, 160, 86, 139, 106, 139],
  [74, 109, 118, 109, 125, 102, 167, 106, 140, 104, 175, 107, 106, 102, 149, 102, 157, 91, 14, 94, 123, 127, 157, 121, 75, 130, 118, 130]];
console.assert(DEN_OTO.length === AUTOS && BULBS.every(l => l.length === 16) && BULBS.length === BIKES + 1 && BLINK.length === BIKES + 1 && BLINK.every(l => l.length === 28) && DYE.xe.length === BIKES && DYE.nguoi.length === WALKERS && BULB_MOVE.length === WHO.length, 'xe nào cũng phải có đèn');
// Chỗ từng bộ hình vẽ xê dịch so với BLINK (thứ tự WHO, cuối là NPC liền khối xe_quay/xe): { xe * 28 + cột: toạ độ }
const BLINK_MOVE = [{},
  {0:86,1:98,2:106,3:98,12:103,13:105,14:129,15:104,18:36,19:105,28:80,29:100,30:112,31:101,38:139,39:97,40:100,41:106,42:134,43:96,44:125,45:87,46:24,47:114,56:81,57:124,58:109,59:124,64:116,65:133,66:141,67:130,68:107,69:131,70:134,71:129,84:78,85:117,86:115,87:116,92:115,93:115,94:154,95:129,98:144,99:120,112:87,113:100,114:105,115:100,120:110,121:98,124:104,125:103,126:130,127:102,128:127,129:93,130:30,131:115,140:87,141:100,142:105,143:100,152:102,153:101,154:128,155:100,156:130,157:93,158:35,159:102,164:84,165:114,166:107,167:114,168:82,169:112,170:112,171:112,180:102,181:116,182:130,183:115,184:132,185:105,192:86,193:113,194:107,195:113,200:100,201:100,202:136,203:96,204:126,205:94,206:150,207:84,208:92,209:101,210:126,211:98},
  {10:138,11:103,12:108,13:105,14:135,15:103,28:80,29:98,30:112,31:98,36:124,37:107,38:153,39:98,64:119,65:132,66:145,67:129,68:116,69:131,70:139,71:128,92:126,93:117,94:167,95:130,96:112,97:120,98:150,99:123,120:111,121:100,122:139,123:97,124:101,125:104,126:125,127:103,148:119,149:101,150:141,151:100,152:105,153:100,154:130,155:99,176:118,177:116,178:144,179:114,180:102,181:114,182:131,183:113,202:140,203:97,204:119,205:99,206:144,207:94,208:96,209:102,210:126,211:101},
  {0:87,1:97,2:106,3:97,4:113,5:102,6:135,7:101,8:111,9:102,10:137,11:102,12:109,13:106,14:134,15:104,18:33,19:103,28:82,29:99,30:113,31:100,38:138,39:97,42:137,43:98,44:126,45:87,46:23,47:114,64:116,65:132,66:141,67:129,68:113,69:130,70:136,71:127,84:78,85:116,86:114,87:116,92:116,93:115,94:155,95:128,98:146,99:123,112:87,113:99,114:105,115:99,122:139,123:98,124:107,125:100,126:130,127:99,128:132,129:92,140:87,141:99,142:105,143:99,150:138,151:99,152:105,153:99,154:127,155:97,168:82,169:112,170:112,171:112,176:118,177:116,178:145,179:114,180:102,181:113,182:132,183:113,200:105,201:98,202:139,203:93,204:119,205:99,206:145,207:93,208:98,209:99,210:130,211:98},
  {0:87,1:98,2:106,3:98,8:128,9:96,10:144,11:97,12:109,13:105,14:135,15:102,28:83,29:100,30:115,31:100,32:113,33:108,34:142,35:101,36:118,37:107,38:147,39:96,40:111,41:110,42:143,43:98,44:135,45:89,46:19,47:115,58:111,59:124,66:142,67:130,70:135,71:130,84:78,85:116,86:115,87:116,94:158,95:130,96:108,97:121,98:146,99:122,112:88,113:99,114:106,115:99,116:116,117:97,118:139,119:97,120:138,121:100,122:151,123:100,124:107,125:104,126:132,127:102,128:138,129:90,130:23,131:113,140:87,141:99,142:106,143:99,148:124,149:98,150:144,151:97,152:104,153:101,154:129,155:98,164:84,165:115,166:106,167:115,168:82,169:112,170:112,171:112,176:126,177:117,178:148,179:113,180:106,181:114,182:135,183:113,192:85,193:114,194:107,195:114,196:83,197:101,198:110,199:100,200:121,201:107,202:147,203:100,204:116,205:105,206:146,207:103,208:112,209:112,210:137,211:104,212:141,213:89,216:123,217:143,218:150,219:135,220:80,221:145,222:112,223:145}];
function blinkers(b, m) {                                         // m: 1 phải, -1 trái. Bóng ở phía bị thân xe che thì không có
  if (xeDap(b)) return [];
  if (b.auto) { const [j, lat] = goc16(b.h), l = DEN_OTO[b.auto - 1][j], f = lat ? -1 : 1, z = long(b), phai = m * f > 0; return (j === 4 ? phai ? [0, 1] : [] : [+((j > 4) === phai)]).map(i => [l[i * 2] * f * z, l[i * 2 + 1] * z]); }
  if (b === me) { const [j, lat] = goc16(b.hv ?? b.h), f = lat ? -1 : 1, s = 108 / CELL, phai = m * f > 0; return (j === 4 ? phai ? [0, 2] : [] : [(j > 4) === phai ? 2 : 0]).map(q => [(NHAY16[b.k][j * 4 + q] - CELL / 2) * s * f, (NHAY16[b.k][j * 4 + q + 1] - CELL + FEET) * s - (me.lift || 0)]); }
  const [row, flip] = dirOf(b.h), f = flip ? -1 : 1, l = BLINK[b.cop ? BIKES : b.k] || BLINK[0], [s, ha] = coXe(b, row), c = row === 1 ? wheelCol(b, row, flip) : 0;
  const i = row === 2 ? 16 : [0, c === 4 ? 8 : c === 5 ? 12 : 4, 0, 20, 24][row] + (row > 2 === (m * f > 0) ? 2 : 0);
  const w = b.cop ? 0 : WHO.length, at = j => BLINK_MOVE[w][b.k * 28 + j] ?? l[j];
  return (row === 2 ? m * f > 0 ? [i, i + 2] : [] : [i]).map(j => [(at(j) - CELL / 2) * s * f, (at(j + 1) - CELL + FEET) * s + ha]);
}
function drawSignal(b, x, y) {
  const m = signal(b); if (!m || ((clock + (b.id || 0) * .13) * 3.2 | 0) % 2) return;
  const d = dark();
  for (const [p, q] of blinkers(b, m)) {
    const X = x + p, Y = y + q;
    g.fillStyle = '#ff9a1f'; g.beginPath(); g.arc(X, Y, 2.3, 0, 7); g.fill(); g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(X, Y, 1.1, 0, 7); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75; g.drawImage(GLOW.cam, X - 9, Y - 9, 18, 18); g.restore();
    if (d) { glow(X, Y, 10, 'trang', .9); glow(X, Y, 28, 'cam', .8, 1, .55); }
  }
}
const GAP = 12, NOSE = [[0, 7], [26, 14], [45, 3], [-35, -12], [0, -58]]; // bánh trước chạm đất so với tâm xe, theo hàng của dirOf; nhìn từ sau thì bị người che nên đẩy lên
// Đèn xe ban đêm: chấm sáng vẽ ngay sau thân xe để nhà che được, còn quầng sáng và vệt trên đường gom vào bản đồ sáng. dim: xe đang bị nhà che
function drawLights(b, x, y, dim) {
  const d = dark(); if (!d || xeDap(b)) return;
  const buoc = Math.PI / (b.auto ? 8 : 4), h = Math.round(b.h / buoc) * buoc; // hình xe chỉ có vài hướng: đèn đi theo hướng của hình, không theo góc lái, kẻo lệch khỏi mũi xe
  const dx = Math.cos(h), dy = Math.sin(h) * .5, L = b.auto ? 1.3 * long(b) : 1, k = dim ? .3 : 1;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [p, q, tail] of lampsOf(b)) {
    const X = x + p, Y = y + q, R = tail ? 6 : 10, c = tail ? 'do' : 'trang'; g.globalAlpha = tail ? d * .7 : d;
    g.drawImage(GLOW[c], X - R, Y - R, R * 2, R * 2); if (!tail) g.drawImage(GLOW.trang, X - R / 2, Y - R / 2, R, R);
    glow(X, Y, tail ? 11 : 18, 'trang', (tail ? .7 : 1) * k); glow(X, Y, tail ? 26 : 34, c, (tail ? .6 : .8) * k, 1, .5); // đèn hậu dịu hơn đèn pha
  }
  g.restore();
  // vệt đèn cách mũi xe GAP điểm ảnh ở mọi góc; mũi xe đo trên hình vì mỗi góc vẽ dài ngắn khác nhau
  const [row, flip] = dirOf(b.h), n = Math.hypot(dx, dy), up = b.auto && goc16(b.h)[0] > 4, [nx, ny] = b.auto ? [dx * (up ? 98 : 82) * long(b), dy * (up ? 98 : 82) * long(b) + (up ? b.auto === BAGAC ? 9 : -8 : 0)] : [NOSE[row][0] * (flip ? -1 : 1), NOSE[row][1]];
  const two = b.auto && b.auto !== BAGAC;                          // ô tô hai vệt, mỗi vệt thẳng một đèn pha; xe máy và ba gác một vệt
  for (const e of two ? [-29, 29] : [0]) beams.push([x + nx + dx / n * GAP - Math.sin(h) * e, y + ny + dy / n * GAP + Math.cos(h) * .5 * e, h, 190 * L, (two ? 110 : 82) * L, k * (two ? .8 : 1)]);
  const e = b.auto ? 82 : 40;                                     // ô tô dài hơn, để gần thì ánh đỏ hắt lên cửa xe
  glow(x - dx * e * L, y + 2 - dy * e * L, 42 * L, 'do', .5 * k, .55, .35);
}
function dusk(cx, cy, offX, offY) {
  const d = dark(), mix = d < .5 ? [[255, 255, 255], [225, 165, 150], d * 2] : [[225, 165, 150], [78, 84, 146], d * 2 - 1], w = Math.ceil(W / 4), h = Math.ceil(H / 4), q = Z / 4;
  if (shade.width !== w || shade.height !== h) { shade.width = haze.width = w; shade.height = haze.height = h; }
  hg.globalCompositeOperation = 'source-over'; hg.globalAlpha = 1; hg.fillStyle = '#000'; hg.fillRect(0, 0, w, h); hg.globalCompositeOperation = 'lighter';
  sg.globalCompositeOperation = 'source-over'; sg.globalAlpha = 1; sg.fillStyle = `rgb(${mix[0].map((v, i) => Math.round(v + (mix[1][i] - v) * mix[2]))})`; sg.fillRect(0, 0, w, h); sg.globalCompositeOperation = 'lighter';
  for (const [x, y, r, c, a, flat, air] of lights) { const X = ((x - cx) * Z + offX) / 4, Y = ((y - cy) * Z + offY) / 4, R = r * q; if (X + R < 0 || X - R > w || Y + R < 0 || Y - R > h) continue; sg.globalAlpha = a * d; sg.drawImage(GLOW[c], X - R, Y - R * flat, R * 2, R * 2 * flat); if (air) { hg.globalAlpha = a * d * air; hg.drawImage(GLOW[c], X - R, Y - R * flat, R * 2, R * 2 * flat); } }
  for (const [x, y, t, len, half, a] of beams) for (const [c, k] of [[sg, 1], [hg, .42]]) { // ép nón sáng nằm xuống mặt đường theo hướng xe
    c.globalAlpha = a * d * k; c.setTransform(Math.cos(t) * len * q / 128, Math.sin(t) * .5 * len * q / 128, -Math.sin(t) * half * q / 32, Math.cos(t) * .5 * half * q / 32, ((x - cx) * Z + offX) / 4, ((y - cy) * Z + offY) / 4); c.drawImage(CONE, 0, -32); c.setTransform(1, 0, 0, 1, 0, 0);
  }
  g.save(); g.setTransform(sharp, 0, 0, sharp, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(shade, 0, 0, w * 4, h * 4); g.globalCompositeOperation = 'lighter'; g.drawImage(haze, 0, 0, w * 4, h * 4); g.restore();
}

// ---- Trạng thái
let luck = .5, luckT = 4, me, cars, peds, caught = null, guard = null, paused = false, goal, order, npcs = [], money = 0, trips = 0, rated = 0, playing = false, who = 0, pick = 0, hat = 0, best = 0, msgT = 0, bits = [], shift = 0, rainT = 0, wet = 0;
try { best = +localStorage.getItem('vongpho-tien') || 0; { const v = localStorage.getItem('vongpho-nguoi'); who = Math.max(0, WHO.findIndex(w => w.lai === (['boypho', 'shipper', 'vanphong', '', 'ninja'][v] || v))); } /* bản cũ lưu số thứ tự */ pick = mod(+localStorage.getItem('vongpho-xe') || 0, RIDES.length); hat = mod(+localStorage.getItem('vongpho-mu') || 0, HATS.length); } catch {}
// Ca chạy: không tính giờ, mệt lả hoặc tự tắt app đi ngủ mới hết ca. Đạt mốc tiền thì thưởng và mốc ca sau tăng, trượt thì hạ
const MOC = [440, 260, 1750], BONUS = .1, nextMoc = (m, ok) => Math.min(MOC[2], Math.max(MOC[1], Math.round(m * (ok ? 1.15 : .85) / 10) * 10)); // mốc đầu, sàn, trần
let gross = 0, loiCa = 0;
// ví, xe đã mua, điểm và số chuyến: giữ lại qua các ca. Người chơi cũ được tính sẵn tiền bằng kỷ lục
let save = { wallet: Math.max(0, best), stars: [], trips: 0, owned: [START], warned: false, log: [], day: {}, sky: 0, thu: 0, met: 0, moc: MOC[0], hoc: 0, xe: {}, tin: [], tinMoi: 0, dang: {}, ch: {}, dem: {}, tt: [], thi: {}, ck: CYCLE };
try { const o = JSON.parse(localStorage.getItem('sippo') || '{}'); for (const k in save) if (typeof o[k] === typeof save[k] && Array.isArray(o[k]) === Array.isArray(save[k])) save[k] = o[k];
  const ti = CYCLE / (o.ck || 330); // hồ sơ cũ: ngày dài 330 giây, giãn theo cho giờ trong ngày và mốc tiền không lệch
  if ('sky' in o && ti !== 1) { save.sky *= ti; save.ck = CYCLE; save.moc = Math.round(save.moc * ti / 10) * 10; }
} catch {}
if (!save.owned.includes(START)) save.owned.push(START);
if (save.trips) save.hoc = 1;                                    // người chơi cũ biết chơi rồi, khỏi hướng dẫn
// Đặt lại tiền, kỷ lục, sao và chuyến về 0 đúng một lần cho mỗi máy, giữ xe đã mua; bản cũ cất ở sippo-cu
try {
  if (localStorage.getItem('sippo-datlai') !== '1') {
    localStorage.setItem('sippo-cu', JSON.stringify({ best, save }));
    best = 0; Object.assign(save, { wallet: 0, stars: [], trips: 0, warned: false });
    localStorage.setItem('sippo', JSON.stringify(save)); localStorage.setItem('vongpho-tien', 0); localStorage.setItem('sippo-datlai', '1');
  }
} catch {}
let thi = null;                                                    // đang chạy Ca hôm nay: không ghi gì xuống máy, hết ca trả lại nguyên hồ sơ
let hongLuu = false;                                                // máy không cho ghi (hết chỗ, duyệt ẩn danh): báo cho người chơi biết, mỗi phút nhắc lại một lần; chờ 2,6 giây để khỏi bị câu báo của đơn đè lên
const keep = () => { if (thi) return; try { localStorage.setItem('sippo', JSON.stringify(save)); } catch { if (!hongLuu) { hongLuu = true; setTimeout(() => say('Máy không lưu được! Tắt trang là mất tiến trình'), 2600); setTimeout(() => hongLuu = false, 60000); } } };
navigator.storage?.persist?.().catch(() => {});                     // xin trình duyệt đừng tự xoá tiến trình
// Tiệm sửa xe. save.xe: mỗi xe { hao: độ mòn 0 tới 1, nc: bậc nâng của máy, lốp, yên }. Mòn quá nửa thì yếu dần, quá REU thì chạy ì hẳn (còn khoảng 2/3 tốc độ) và thỉnh thoảng giật nảy, tới HONG thì hỏng: giao nốt cuốc đang chở rồi phải sửa mới chạy được, không đủ tiền thì ghi nợ
const HONG = .9, REU = .8, BAC = 3, HAO = CYCLE * 3, NANG = [['Máy', 'Bốc +8% mỗi bậc'], ['Lốp', 'Bẻ lái +4% mỗi bậc'], ['Yên, thùng', 'Tiền cuốc +4% mỗi bậc']];
const doXe = k => save.xe[k] ??= { hao: 0, nc: [0, 0, 0] };
const so = k => { const [gia, top, boc, lai, cuoc] = SPEC[k], { hao, nc } = doXe(k), y = 1 - .4 * Math.max(0, hao - .5), i = hao > REU ? .75 : 1; return [gia, top * y * i, boc * (1 + .08 * nc[0]) * y * i, lai * (1 + .04 * nc[1]) * y, cuoc + .04 * nc[2]]; };
const giaNang = (k, i) => (doXe(k).nc[i] + 1) * Math.round((100 + .15 * SPEC[k][0]) / 50) * 50, giaBao = k => Math.max(10, Math.ceil(doXe(k).hao * (60 + .05 * SPEC[k][0]) / 5) * 5);
// Độ mòn nhân với ben: xe càng đắt càng bền (đắt nhất chậm hơn 30%), mỗi cấp xế giữ xe tốt hơn 5%. Tai nạn mòn theo cú đâm, xem crash()
const ben = k => (1 - .3 * SPEC[k][0] / 3000) * (1 - .05 * rank());
const mon = (k, n) => { const x = doXe(k), cu = x.hao; x.hao = Math.min(1, cu + n * ben(k)); const qua = m => cu < m && x.hao >= m; if (qua(HONG)) say(order.on ? 'Xe sắp chết máy! Giao nốt cuốc này' : 'Xe chết máy rồi!'); else if (qua(REU)) say('Xe rệu rã lắm rồi, sắp hỏng!'); else if (qua(.5)) say('Xe hao mòn rồi! Hết ca ghé tiệm nhé'); };
// Sổ ví: 60 dòng gần nhất, mới nhất ở đầu. n: số tiền, what: việc gì, stars và why: khách chấm mấy sao, vì sao, said: lời khách
// Nhãn trạng thái: tên và lời chú thích. Tranh nằm trong nhan.webp, một hàng 18 ô: 5 ô đầu là cỏ từ 0 tới 4 lá, rồi theo đúng thứ tự dưới đây
const NHAN = {
  chuoi: ['Chuỗi 5 sao', '3 cuốc liền: tiền x1,5. Từ 5 cuốc: x2. Phạm luật là đứt'],
  mua: ['Mưa', 'Giờ ngon: tiền +25%. Đường trơn'],
  cao: ['Cao điểm', 'Giờ ngon: tiền +25%. Đường đông xe'],
  dem: ['Đêm', 'Giờ ngon: tiền +25%. Đường vắng'],
  gap: ['Hoả tốc', 'Tiền cuốc x1,5, phải tới sớm hơn'],
  quen: ['Khách quen', 'Khách cũ gọi lại, chạy 5 sao là chắc có tip'],
  nhanh: ['Tiện đường', 'Đón kịp trước khi hết giây, +10k'],
  tinh: ['Tỉnh táo', 'Tay lái vững, chạy thoải mái'],
  ngu: ['Buồn ngủ', 'Tay lái lảo đảo, cua chậm'],
  la: ['Mệt lả', 'Mắt nhoè đi, sắp phải ngủ'],
  tot: ['Xe tốt', 'Máy êm, chạy đủ sức'],
  mon: ['Xe hao mòn', 'Xe yếu dần, hết ca ghé tiệm'],
  reu: ['Xe rệu rã', 'Chạy ì, hay giật. Tới 90% là hỏng'],
  con: ['Món đang giao', '']
};
const hinh = (n, e = document.createElement('i')) => { e.className = 'hinh'; e.style.backgroundPositionX = n / 17 * 100 + '%'; return e; };
const monHinh = () => { const e = document.createElement('i'); e.className = 'hinh mon'; e.style.backgroundPositionX = GOODS.indexOf(order.item) / (GOODS.length - 1) * 100 + '%'; return e; };
const tranh = k => k === 'con' ? monHinh() : hinh(5 + Object.keys(NHAN).indexOf(k));
// Hộp thư trong điện thoại. g: số khách (lấy chân dung), 'bay' hoặc 'app'; moi: tin chưa hiện ở đâu khác thì báo đỏ
let reoToi = 0;                                                       // máy nhỏ ở góc lắc tới lúc này: có tin mới, có cảnh báo
const nhanTin = (g, loi, { sao = 0, moi = false } = {}) => { save.tin = [{ g, loi, sao, moi, gio: hourAt(save.sky) }, ...save.tin].slice(0, 20); if (moi) { save.tinMoi++; snd('click'); buzz([30, 70, 30]); reoToi = performance.now() + 1050; } keep(); };
const note = (n, what, more) => { save.log = [{ n, what, at: Date.now(), ...more }, ...save.log].slice(0, 60); keep(); };
const earn = n => { money += n; if (n > 0) gross += n;            // gross: tiền kiếm trong ca, chưa trừ phạt và đền; money: còn lại sau phạt, mốc ca tính theo số này nên phạm luật là khó đạt mốc
  save.wallet += n; keep(); };
const score = () => save.stars.length ? save.stars.reduce((a, b) => a + b, 0) / save.stars.length : 0;
const rank = () => { let r = 0; RANKS.forEach((k, i) => { if (save.trips >= k[1] && score() >= k[2]) r = i; }); return r; };
const combo = () => streak >= 5 ? 2 : streak >= 3 ? 1.5 : 1;      // chuỗi đơn 5 sao liên tiếp trong ca
let streak = 0;
const stick = { on: false, id: 0, x: 0, y: 0, dx: 0, dy: 0 }, keys = new Set();

const buzz = p => { try { navigator.vibrate?.(p); } catch {} };     // rung máy; iPhone không hỗ trợ thì thôi
function say(t) { $('msg').textContent = t; $('msg').classList.add('on'); msgT = 1.6; }

// 4 làn, đi bên phải. h: hướng màn hình; lane: vị trí ngang trong lòng đường
const LANES = [{ h: Math.PI / 4, ax: 0, s: 1, lane: 3.75 }, { h: -3 * Math.PI / 4, ax: 0, s: -1, lane: 1.25 }, { h: 3 * Math.PI / 4, ax: 1, s: 1, lane: 1.25 }, { h: -Math.PI / 4, ax: 1, s: -1, lane: 3.75 }];
// Vị trí ngang của làn trong lòng đường rộng w; đường lớn có thêm làn trong dành cho ô tô, xe máy đi làn ngoài
const laneAt = (L, w, auto) => L.lane > 2.5 ? (auto ? w / 2 + (w > ROAD ? 1.25 : .9) : w - 1.25) : auto ? w / 2 - (w > ROAD ? 1.25 : .9) : 1.25; // đường nhỏ thì ô tô nép về tim đường, chừa lối bên lề cho xe máy
const across = c => {
  const k = c.L.ax ? 0 : 1, i = near(k, c.L.ax ? c.x : c.y), w = wide(k, i), v = c.L.ax ? c.y : c.x, j = near(1 - k, v);
  return start(k, i) + laneAt(c.L, w, c.auto) + ((c.trong || 0) + (c.ne || 0) + (c.lang > clock ? Math.sin(clock * 3) * .35 : 0)) * (c.L.lane > 2.5 ? -1 : 1); // trong: lệch vào phía tim đường khi đi hàng đôi; lang: đang lạng qua lạng lại; ne: chỗ đang chen trong làn
};
// Chọn mẫu (0 đến n-1) đang vắng nhất quanh (x, y), để ít khi có hai NPC giống hệt nhau trong một khung hình
function fresh(n, x, y, group, look, ok = () => true) {
  let best = 0, far = -1;
  for (let q = 0; q < n; q++) if (ok(q)) { let d = 60; for (const o of group) if (look(o) === q) d = Math.min(d, Math.hypot(o.x - x, o.y - y)); d += Math.random(); if (d > far) { far = d; best = q; } }
  return best;
}
// Dáng NPC xe máy: 12 mẫu x 2 màu vẽ sẵn, không trùng mẫu xe người chơi
function dress(car, x = car.x, y = car.y) {
  const q = fresh(BIKES * 2, x, y, cars.filter(o => o !== car && !o.auto && !o.cop), o => o.k + BIKES * o.dye, q => q % BIKES !== me.k && (q % BIKES < HS ? often(OFTEN.xe[q % BIKES]) : gioHoc()));
  return Object.assign(car, { k: q % BIKES, dye: q / BIKES | 0 });
}
// Khung nhìn: không thứ gì được tự hiện ra hay tự biến mất khi còn trong khung (chừa thêm cỡ hình ở bốn mép)
// Chạy trên đường bờ sông thì khung nhìn dời dần về phía sông, không thì điện thoại chỉ thấy bãi cỏ
const camera = () => { const q = playing ? Math.max(0, Math.min(1, (BO_Y + 14 - me.y) / 9)) : 0, s = q * q * (3 - 2 * q); return [!playing && H <= 520 ? W * .25 : W * (.5 - .16 * s), playing ? H * (.5 + .13 * s) : H * (H <= 520 ? .5 : .27)]; };
const inView = (x, y) => { const [px, py] = proj(x - me.x, y - me.y), [ox, oy] = camera(), a = ox + px * Z, b = oy + py * Z; return a > -110 * Z && a < W + 110 * Z && b > -50 * Z && b < H + 150 * Z; };
const reach = () => Math.max(27, Math.min(W / 2 / HX, H / 2 / HY) / Z + 9); // bán kính giữ xe và người quanh mình, màn hình lớn thì rộng ra
const gone = o => Math.hypot(o.x - me.x, o.y - me.y) > reach() && !inView(o.x, o.y);
function spawn(car, first) {
  const away = { auto: 0, turn: null, dodge: null, bend: 0, x: me.x + 999, y: me.y, h: 0, L: LANES[0], v: 0, top: 0, k: 0, dye: 0, wait: 0, ban: null, phu: false, hang: false, ru: false, trong: 0, lang: 0, vuot: false, ne: 0, neT: 0 }; // cất xe đi, khung sau thử lại
  if (car.id && cars.filter(o => o !== car && Math.hypot(o.x - me.x, o.y - me.y) < 40).length >= Math.round(cars.length * (1 - .45 * dark()))) return Object.assign(car, away); // đêm khuya đường vắng gần một nửa
  car.cop = !car.id && Math.random() < .15 + .3 * (1 - luck);                        // chỉ xe số 0, và thỉnh thoảng mới là CSGT tuần tra
  // học sinh rủ bạn: xe mới vào chạy sóng đôi với bạn đang đi một mình ngoài khung hình
  const moi = !car.cop && gioHoc() && cars.find(o => { if (o === car || !laHS(o) || !o.ru || o.ban || o.fall > 0 || o.turn || o.bend) return false; const x = o.x + (o.L.ax ? .8 : 0), y = o.y + (o.L.ax ? 0 : .8); return (first || !inView(x, y)) && !gone(o) && !cars.some(r => r !== o && r !== car && Math.hypot(r.x - x, r.y - y) < 2.2); });
  if (moi) {
    const d = .8 * (moi.L.lane > 2.5 ? -1 : 1), k = HS + (moi.k - HS & 2) + Math.random() * 2 | 0;
    Object.assign(moi, { ban: car, phu: false, hang: false, trong: -.3, ne: 0 }); // bỏ chỗ chen cũ, không thì đè lên bạn
    return Object.assign(car, away, { x: moi.x + (moi.L.ax ? d : 0), y: moi.y + (moi.L.ax ? 0 : d), L: moi.L, h: moi.h, v: moi.v, top: moi.top, k, dye: k === moi.k ? 1 - moi.dye : moi.dye, at: moi.at, ban: moi, phu: true, trong: .5 });
  }
  for (let n = 0; n < 40; n++) {
    const L = LANES[Math.random() * 4 | 0], k = L.ax ? 0 : 1, road = cell(k, L.ax ? me.x : me.y).i + (Math.random() * 3 | 0) - 1;
    const auto = autos && !car.cop && Math.random() < (big(k, road) ? .4 : .25) ? 1 + Math.random() * AUTOS | 0 : 0; // 0 là xe máy
    // xuất hiện ngoài màn hình, trừ lúc mới mở game
    const far = (first ? 5 + Math.random() * 15 : 8 + Math.random() * (reach() - 9)) * (Math.random() < .5 ? -1 : 1);
    const along = (L.ax ? me.y : me.x) + far, side = start(k, road) + laneAt(L, wide(k, road), auto);
    const x = L.ax ? side : along, y = L.ax ? along : side;
    const dist = Math.hypot(x - me.x, y - me.y);
    if (!onRoad(x, y) || L.ax && inBox(x, y) || dist < 5 || dist > reach() - 1 || !first && inView(x, y) || cars.some(o => o !== car && Math.hypot(o.x - x, o.y - y) < (auto || o.auto ? 4.6 : 2.2))) continue;
    const rest = cars.filter(o => o !== car);
    const kind = auto && 1 + fresh(AUTOS, x, y, rest, o => o.auto - 1);
    Object.assign(dress(car, x, y), away, { k: car.k, dye: car.dye, auto: kind, x, y, h: L.h, L, at: '' }); const hs = laHS(car);
    return Object.assign(car, { ru: hs && Math.random() < .6, top: kind === BAGAC ? 2.1 : hs ? car.k < HS + 2 ? 1.7 + Math.random() * .4 : 2.3 + Math.random() * .5 : 2.6 + Math.random() * 1.6 });
  }
  return Object.assign(car, away);                             // hết chỗ
}
// Người đi bộ: đi dọc vỉa hè, gặp ngã tư thì chờ đèn rồi qua vạch
function spawnPed(p, first, tries = 40) {
  const ax = Math.random() * 2 | 0, s = Math.random() < .5 ? -1 : 1, k = ax ? 0 : 1, i = cell(k, ax ? me.x : me.y).i + (Math.random() * 3 | 0) - 1;
  const line = start(k, i) + (Math.random() < .5 ? -.45 : wide(k, i) + .45);
  const along = (ax ? me.y : me.x) + (first ? 3 + Math.random() * 16 : 8 + Math.random() * (reach() - 9)) * (Math.random() < .5 ? -1 : 1);
  const x = ax ? line : along, y = ax ? along : line; if (quaBo(y)) return tries ? spawnPed(p, first, tries - 1) : p; if (!first && (inView(x, y) || Math.hypot(x - me.x, y - me.y) > reach())) return tries ? spawnPed(p, first, tries - 1) : p; // hết lượt thì khung sau thử lại
  const n = p.pet ? 4 : WALKERS, q = fresh(p.pet ? 4 : n * 2, x, y, peds.filter(o => o !== p && o.pet === p.pet), o => o.k + n * o.dye, q => p.pet || (q % n === BE ? gioHoc() : often(OFTEN.nguoi[q % n])) && !(q % n === 2 && weekend() && Math.random() < .8));
  if (p.pet) { p.road = i; p.dart = null; p.fall = 0; }
  return Object.assign(p, { ax, s, x, y, v: 0, k: q % n, dye: q / n | 0 });
}
// Chó mèo: chạy tới lui trên vỉa hè, không qua ngã tư. Lúc xui (dưới 2 lá) mới có con phóng ngang đường, gần chỗ mình
function roam(p, dt) {
  const n = next(p.x, p.y, p.ax, p.s), k = p.ax ? 0 : 1, m = p.ax ? 'x' : 'y', c = cell(1 - k, p.ax ? p.y : p.x), crossing = c.a < c.w;
  if (p.dart != null) {                                           // đang băng qua: p.ax, p.s là hướng chạy ngang
    const a = p.ax ? 'y' : 'x'; p.v = 3; p[a] += p.s * p.v * dt;
    if ((p.dart - p[a]) * p.s <= 0) { p[a] = p.dart; p.dart = null; p.ax = 1 - p.ax; p.s = Math.random() < .5 ? -1 : 1; }
    return;
  }
  if (!crossing && n.gap < .6) p.s = -p.s;
  if (Math.random() < dt / 6) p.rest = 1 + Math.random() * 2.5;
  if (Math.random() < dt / 5) p.run = !p.run;                     // lúc đi thong thả, lúc chạy
  p.rest = Math.max(0, (p.rest || 0) - dt); p.v = p.rest && !crossing ? 0 : p.run || crossing ? 2.4 : .9; p[p.ax ? 'y' : 'x'] += p.s * p.v * dt;
  const d = Math.hypot(p.x - me.x, p.y - me.y);
  if (playing && luck < .5 && !doi(k, p.road) && !crossing && n.gap > 2 && d > 3 && d < 11 && Math.random() < dt * .25 * (1 - luck)) {
    const a = start(k, p.road) - .45, b = start(k, p.road) + wide(k, p.road) + .45; p.s = p[m] < (a + b) / 2 ? 1 : -1; p.dart = p.s > 0 ? b : a; p.ax = 1 - p.ax; p.rest = 0;
  }
}
function walk(p, dt) {
  if (gone(p)) spawnPed(p);
  p.gait = ((p.gait || 0) + Math.min(p.v, p.pet ? 3 : 1.6) * dt * (p.pet ? 5 : 3.5)) % 4; // nhịp chân theo quãng đường đi được
  if (p.ax && p.s < 0 && quaBo(p.y - .4)) p.s = 1;                 // tới bờ sông: quay lại
  if (p.pet) { roam(p, dt); return hitPed(p); }
  const n = next(p.x, p.y, p.ax, p.s), road = cell(p.ax ? 1 : 0, p.ax ? p.y : p.x), crossing = road.a < road.w;
  if (!crossing && Math.random() < dt / 14) p.rest = 2 + Math.random() * 3; // thỉnh thoảng đứng nghỉ, không nghỉ giữa vạch
  p.rest = Math.max(0, (p.rest || 0) - dt);
  p.v = crossing ? (road.w > ROAD ? 2.6 : 1.9) : p.rest || n.gap < .35 && (lit(n.i, n.j) ? phase(p.ax, n.i, n.j) > 2.2 : [...cars, me].some(o => o.v > .5 && (o === me ? playing : o.L.ax !== p.ax) && Math.hypot(o.x - p.x, o.y - p.y) < 3.2)) ? 0 : 1.1;
  p[p.ax ? 'y' : 'x'] += p.s * p.v * dt; hitPed(p);
}
// Khu trường học trên đường ngang jr, đoạn thuộc khu phố i: [x đầu, x cuối] có biển báo hai đầu; không có trường thì null
function khuTruong(i, jr) {
  for (let q = 0; q < 8; q++) if (lotAt(i, jr - 1, q) === TRUONG) { const a = start(0, i) + wide(0, i), c = a + 4 + q * 3; return [Math.max(a + 1.5, c - 9), Math.min(start(0, i + 1) - 1.5, c + 9)]; }
  return null;
}
// Ổ gà: k = 0 trên đường ngang, 1 trên đường dọc; mỗi đoạn nhiều nhất một ổ, nằm giữa làn, xa ngã tư, không có trong khu trường học
const oGaDa = new Map();                                          // hỏi mỗi khung hình nên nhớ lại
function oGa(k, i, j) {
  const id = k + ',' + i + ',' + j; if (oGaDa.has(id)) return oGaDa.get(id); if (oGaDa.size > 900) oGaDa.clear();
  const h = hash(i * 2 + k, j, 62); let o = null;
  if (h % (k ? 12 : 4) === 0 && !(k ? dong(i, j) : khuTruong(i, j))) {
    const w = wide(1 - k, k ? i : j), nha = []; for (const a of [-2, -1, 0, 1, 2]) for (const b of [-1, 0, 1, 2, 3]) nha.push(...vatCao(i + a, j + b));
    for (let n = 0; n < 28 && !o; n++) {                            // dò dọc đoạn đường, mỗi chỗ thử hai làn; lấy chỗ đầu tiên không bị nhà hay cây che
      const lat = ((h >>> 12 & 1) ^ n & 1 ? 1.25 : w - 1.25) + ((h >>> 14) % 5 - 2) * .1, m = n >> 1;
      const q = k ? [start(0, i) + lat, start(1, j) + wide(1, j) + 2.5 + ((h >>> 4) + m * 7) % ((PY - ROAD - 5) * 10) / 10] : [start(0, i) + wide(0, i) + 6 + ((h >>> 4) + m * 10) % 140 / 10, start(1, j) + lat], [x, y] = proj(...q);
      if (!nha.some(p => behind(p, x, y))) o = q;
    }
  }
  oGaDa.set(id, o); return o;
}
// Nhà, xe hàng, cây của khu (i, j) với chỗ đứng trên màn hình, để biết nó che chỗ nào
const HE = 1.6;                                                   // Dãy nhà lùi vô cách lề đường bấy nhiêu ô: chậu hoa, đồ lễ, bàn ghế nằm sát nhà, phía ngoài còn trống lối đi bộ
function vatCao(i, j) {
  const X0 = start(0, i) + wide(0, i), Y0 = start(1, j) + wide(1, j), dai = PY - ROAD, A = alley(i, j), l = [], them = (x, y, k, o) => { const [sx, sy] = proj(X0 + x, Y0 + y); l.push({ k, sx, sy, ...o }); };
  for (let q = 0; q < 8; q++) if (q !== A) {
    const k = lotAt(i, j, q), x = 4 + q * 3;
    if (k >= 0) isHouse(k) ? them(x + (k in BIG ? 3 : 0), dai - HE, k) : them(x - 1.2, dai - HE - .3, k);
  }
  for (const n of nhaThem(i, j)) them(n.x - wide(0, i), n.y, n.k, { phai: n.phai, cao: n.lung !== undefined && CAO[n.lung] });
  return l;
}
// Biển báo của ô (i, j), trả [x, y, số hình trong duong.webp], luôn đứng bên phải chiều chạy: 0 trường học, 1 người đi bộ, 2 đèn phía trước, 3 ổ gà, 4 tối đa 30, 5 hết 30
function bienBao(i, j) {
  const ra = [], X = start(0, i), Y = start(1, j), le = (k, s) => k ? s > 0 ? X - .35 : X + wide(0, i) + .35 : s > 0 ? Y + wide(1, j) + .35 : Y - .35;
  const z = khuTruong(i, j), cam = (k, s, t, so) => {
    if (!k) {                                                       // né miệng hẻm của dãy nhà bên đó, né biển đã cắm, né cột đèn đường với lá cờ treo trên đó, né nửa trái công trình rộng hai ô vì chỗ đó biển bị xếp ra sau nhà
      const A = alley(i, s > 0 ? j : j - 1), h = X + wide(0, i) + 1 + A * 3, dau = X + wide(0, i) + .4, cuoi = start(0, i + 1) - .4;
      const vuong = t => A >= 0 && t > h - .5 && t < h + 3.5 || ra.some(b => b[1] === le(0, s) && Math.abs(b[0] - t) < 1) || Math.abs(mod(t - dau - (s > 0 ? 3.35 : 5.45), 6.4) - 3.2) < 1.25 || s < 0 && [0, 1, 2, 3, 4, 5, 6, 7].some(q => lotAt(i, j - 1, q) in BIG && t > dau - .2 + q * 3 && t < dau + 3.5 + q * 3);
      if (vuong(t)) for (let d = .3; d < 9; d += .3) { const q = [t - s * d, t + s * d].find(q => q > dau && q < cuoi && !vuong(q)); if (q !== undefined) { t = q; break; } }
    }
    ra.push(k ? [le(k, s), t, so] : [t, le(k, s), so]);
  };
  if (z) for (const s of [1, -1]) { const vao = z[+(s < 0)], ra_ = z[+(s > 0)]; cam(0, s, vao, 0); cam(0, s, vao + s * 1.3, 4); cam(0, s, Math.max(X + wide(0, i) + 3.2, Math.min(start(0, i + 1) - 3.2, ra_)), 5); } // biển hết 30 đứng xa trụ đèn ở góc
  for (const k of [0, 1]) {
    if (k ? dong(i, j) : z) continue;
    const a = k ? Y + wide(1, j) : X + wide(0, i), b = k ? start(1, j + 1) : start(0, i + 1), o = oGa(k, i, j), so = o && (o[k ? 0 : 1] - (k ? X : Y) < wide(1 - k, k ? i : j) / 2 === !!k ? 1 : -1);
    for (const s of [1, -1]) {
      const h = hash(i * 4 + k * 2 + (s > 0), j, 71) % 14, ni = i + (!k && s > 0), nj = j + (k && s > 0), t = d => s > 0 ? b - d : a + d;
      if (o && s === so) { const p = o[k] - s * 4; if (p > a + .6 && p < b - .6) cam(k, s, p, 3); }
      else if (!k && s > 0 && panel(i, j)) continue;               // góc này đã có pa nô, cắm biển nữa là che chữ
      else if (!h && lit(ni, nj)) cam(k, s, t(k ? 5 : 7), 2); else if (h === 1) cam(k, s, t(3.5), 1);
    }
  }
  return ra;
}
const CHAM = 4.5, DI_BO = 3.5;                                      // CHAM: tốc độ tối đa trước trường, hiện là "30"; DI_BO: chậm hơn mức này coi như có nhường người đi bộ
// Phạm một lỗi mới: có CSGT thấy thì lập biên bản, không thì khách sợ hoặc bị nhắc
function viPham(why) {
  const nhac = pham(why), i = near(0, me.x), j = near(1, me.y);
  if (copSees(i, j)) { bust(i, j, why); react('😱', 2); }
  else if (order.on && order.ride && Math.random() < .5) { say('Khách sợ! −1 sao'); snd('gasp'); lose(1, why); react('😨'); }
  else say(nhac);
}
function duongXa(dt) {                                             // ổ gà và khu trường học, xét mỗi khung hình
  const i = cell(0, me.x).i, j = cell(1, me.y).i;
  for (const k of [0, 1]) { const o = oGa(k, i, j); if (!o) continue;
    const d = Math.hypot(me.x - o[0], me.y - o[1]), id = k + ',' + i + ',' + j;
    if (d < .6 && me.v > 2 && me.oga !== id && !me.down) { me.oga = id; xocNhe(); } else if (d > 2 && me.oga === id) me.oga = ''; }
  const z = gioHoc() && inRoad(1, me.y) && !inRoad(0, me.x) && khuTruong(i, j), trong = z && me.x > z[0] && me.x < z[1];
  if (z && !me.khu) say('Trường học, chạy dưới 30!');
  me.khu = z ? trong ? 2 : 1 : 0; me.nhanhT = trong && me.v > CHAM + .4 && !me.down && !caught ? (me.nhanhT || 0) + dt : 0;
  if (!trong) me.nhanh = false; else if (me.nhanhT > 1 && !me.nhanh) { me.nhanh = true; viPham('Chạy nhanh trước trường'); }
}
// Lướt ngang trước mũi hoặc sát sau lưng người đang băng qua đường mà không giảm tốc
function catMat(p) {
  const m = p.ax ? 'x' : 'y', n = p.ax ? 'y' : 'x', r = me[m] - p[m], was = p.rel; p.rel = r;
  if (!onRoad(p.x, p.y)) { p.cat = false; return; }
  const lat = (me[n] - p[n]) * p.s, [sx, sy] = step(me.h, 1);
  if (p.cat || was == null || was * r > 0 || Math.abs(r - was) > 2 || me.v < DI_BO || me.down || me.hurt || caught || p.fall > 0 || Math.abs(p.ax ? sx : sy) < .7 || lat < -.9 || lat > 2) return;
  p.cat = true; viPham('Không nhường người đi bộ');
}
function hitPed(p) {
  if (playing && !caught && !me.hurt && me.v > 2 && cham(p)) { p.rest = 0; crash(p); }
  if (playing && !p.pet) catMat(p);                               // xét sau cú tông: đã tính tai nạn thì không bắt thêm lỗi không nhường
}
// Ô nhà mặt trước của mỗi khu: 8 ô (q), mỗi ô một kiến trúc bốc theo hash. Tên dùng trong đơn; không có tên là nhà dân hay cây
const LOTS = [...Array(HOUSES).keys(), HOUSES, HOUSES, HOUSES + 1, HOUSES + 2, HOUSES + 3, HOUSES + 4, ...Array(24).keys()].map((k, n) => n > 23 ? k + 24 : k);
const TRUONG = 48;                                               // trường tiểu học
const blocks = new Map();                                         // dãy nhà của từng ô phố, trong một dãy không kiến trúc nào lặp lại, trừ cây
function lotAt(i, j, q) {
  const id = i + ',' + j; let l = blocks.get(id);
  if (!l) {
    l = song(j) ? Array(12).fill(-1) : []; if (blocks.size > 400) blocks.clear(); blocks.set(id, l); if (song(j)) return -1; // dãy sông: không có nhà
    for (let n = 0; n < 12; n++) { 
      let h = hash(i, j, n + 3) % LOTS.length; const A = alley(i, j), no = k => k !== HOUSES && l.includes(k) || k in BIG && (n > 6 || n === A || n + 1 === A);
      while (no(LOTS[h])) h = (h + 7) % LOTS.length;
      l.push(LOTS[h] in BIG && !l.includes(TRUONG) && hash(i, j, n + 63) % 3 === 0 ? TRUONG : LOTS[h]); if (LOTS[h] in BIG) { l.push(-1); n++; }     // -1: ô này nằm trong công trình lớn bên cạnh
    }
    if (l[7] !== -1 && !xayKin(i + 1, j) && hash(i, j, 120) % 4) l[7] = GOC + hash(i, j, 121) % 6; // phần lớn góc phố là nhà hai mặt tiền; bên cạnh bị xây kín thì không phải góc
  }
  return l[q];
}
// Nhà ở ba mặt còn lại của khu phố, tính từ góc khu: x, y là góc nhà gần mình nhất, w bề ngang. Mặt phải: quay mặt ra phố dọc. Mặt trái và mặt trên: thấy lưng. Mặt trên chỉ thưa thớt nhà thấp, vì nó đứng ngay trước mặt phố
// Đồ trong công viên, tính từ giữa: [món, x, y, lật]. cong_vien.webp: 0 đài phun nước, 1 ghế đá, 2 bàn cờ, 3 đèn, 4 xích đu, 5 cầu tuột, 6 voi cây, 7 bồn hoa
const VUON = [[[0, 0, 0], [1, -.9, -2.5], [1, -1.5, 1.8, 1], [3, 1.8, .2], [7, 1.2, 2.4]], [[5, -.2, -1.6], [4, .5, 1.7], [1, 1.4, -2.6], [3, 1.8, -.2], [-1, -1.6, .3]], [[6, .2, 0], [2, -1, 2.1], [2, 1.1, -2], [1, -1.2, -2.4], [3, 1.8, .3], [-1, -1.7, .2]]]; // đèn và cây nằm giữa, đừng che đèn giao thông ở góc
const THAP = [0, 3, 4], CAO = [236, 276, 276, 234, 201, 263];      // lung.webp: những căn thấp, chiều cao từng căn
const LIEN = [...new Set(LOTS)].filter(k => isHouse(k) && !(k in BIG)); // nhà một ô, xây được vô đoạn phố đã đóng
const DAN = [32, 33, 34, 38, 39, 40, 41, 42, 43, 53];                   // nhà dân
// Chỗ cắm bốn cột đèn của ngã (i, j), tính từ góc ngã: trên, phải, trái, dưới. Theo QCVN 41: đèn đứng bên phải chiều xe tới, ngay cạnh vạch dừng. Nhánh đã bít thì không có xe tới, bỏ cột của nhánh đó. Cột bên phải nhích vô .8, xa hơn thì nhà cao phía trước che mất
const VACH_DEN = 1.35, cotDen = (i, j) => { const x = wide(0, i), y = wide(1, j), v = VACH_DEN; return [!dong(i, j - 1) && [-.3, -v], [x + .8, -.3], [-v, y + .3], !dong(i, j) && [x + .3, y + v]]; };
// Biển tên đường: cột riêng ngay mũi góc vỉa hè. Nhánh trên đã bít thì đứng ở góc của nhánh dưới
const choTen = (i, j) => dong(i, j - 1) ? [-.3, wide(1, j) + .3] : [-.3, -.3];
const themNha = new Map();
function nhaThem(i, j) {
  const id = i + ',' + j; let l = themNha.get(id); if (l) return l; if (themNha.size > 400) themNha.clear(); if (song(j)) { themNha.set(id, l = []); return l; }
  l = []; const A = alley(i, j), wx = wide(0, i), qx = PX - ROAD + wx, h = n => hash(i, j, 110 + n), ho = (a, b) => A < 0 || b <= wx + 1 + A * 3 || a >= wx + 4 + A * 3; // không đè lên hẻm
  const dai = PY - ROAD, DOC = [4.6, 7.6, 10.6], SAU = 4.3; // DOC: ba căn nối nhau dọc theo phố dọc. SAU: nhà quay lưng sâu 2 ô, đứng trọn trong cỏ (mép cỏ ở 2.2), không lấn vỉa hè
  if (xayKin(i, j)) {                                              // hai căn mặt tiền liền dãy với hai khu bên cạnh, không trùng căn nào kế đó; ở giữa là sân, mặt kia thấy lưng nhà
    l.push({ x: 2.5, y: 7.2, w: 3, k: HOUSES });
    const co = [lotAt(i - 1, j, 6), lotAt(i - 1, j, 7), lotAt(i, j, 0), lotAt(i, j, 1)];
    for (let n = 0; n < 2; n++) {
      let m = h(30 + n) % LIEN.length; while (co.includes(LIEN[m])) m = (m + 1) % LIEN.length; co.push(LIEN[m]); const x = 2.5 + n * 3;
      l.push({ x, y: SAU, w: 3, k: 32, lung: THAP[h(36 + n) % 3], on: h(38 + n) % 2, chau: h(40 + n) % 6 }, { x, y: dai - HE, w: 3, k: LIEN[m], on: h(32 + n) % 5 < 3 || !!SHOP[LIEN[m]], chau: n ? h(34) % 6 : -1 }); // căn đầu đứng sau bảng tên đường, không để chậu che chữ
    }
  }
  if (!xayKin(i + 1, j) && ho(qx - HE - 2.4, qx)) for (let r = 0, n = h(1) % QUAY.length; r < 3; r++) if ((r || !panel(i, j)) && h(50 + r) % 6) { // mặt phải: quán, nhà quay ra phố dọc
    n = (n + 5) % QUAY.length; for (let q = 0; q < 8; q++) while (lotAt(i, j, q) === QUAY[n]) { n = (n + 5) % QUAY.length; q = 0; }
    l.push({ x: qx - HE, y: DOC[r], w: 2, k: QUAY[n], phai: true, on: h(54 + r) % 5 < 3 || !!SHOP[QUAY[n]], chau: h(58 + r) % 6, co: h(62 + r) % 5 < 2 ? 1 + h(66 + r) % 1000 : 0 });
  }
  if (!xayKin(i, j) && ho(wx, wx + SAU + .4)) for (let r = 0; r < 3; r++) if (h(70 + r) % 5) l.push({ x: wx + SAU, y: DOC[r], w: 2, k: 32, phai: true, lung: r ? (h(7) + r) % 6 : 4, on: h(74 + r) % 2, chau: h(78 + r) % 6 }); // mặt trái: thấy lưng nhà; căn sát góc là căn thấp nhất để không che đèn
  for (let q = 2; q < 6; q++) if (h(10 + q) % 7 === 0 && ho(wx + 1 + q * 3, wx + 4 + q * 3)) { l.push({ x: wx + 4 + q * 3, y: SAU, w: 3, k: 32, lung: THAP[h(20) % 3], on: h(21) % 2, chau: h(22) % 6 }); break; }
  for (const x of [7, 13, 19]) if (ho(wx + x - 1.5, wx + x + 1.5)) l.push({ x: wx + x, y: 7.2, w: 3, k: HOUSES }); // lõi khu là sân cỏ, một hàng cây thẳng lối, không có nhà
  for (let q = 0; q < 8; q += 2) { const x = wx + 3 + q * 3; if (ho(x - 1.5, x + 1.5) && !l.some(n => n.y < 6 && Math.abs(n.x - n.w / 2 - x) < 3)) l.push({ x, y: 1.1, w: 3, k: HOUSES }); } // dọc lề phố trên cũng trồng cây, giữa vỉa hè (mép cỏ ở 2.2)
  const den = []; for (const a of [i, i + 1]) for (const b of [j, j + 1]) if (lit(a, b)) for (const c of cotDen(a, b)) if (c) den.push(proj(start(0, a) + c[0], start(1, b) + c[1]));
  const nuoc = hoKhu(i, j); if (nuoc) l = l.filter(n => n.k === HOUSES ? !trongHo(nuoc, n.x, n.y, .8) : n.phai || n.y !== SAU || ![0, 1.5, 3].some(q => trongHo(nuoc, n.x - q, n.y, .1)));
  l = l.filter(n => { const [sx, sy] = proj(start(0, i) + n.x, start(1, j) + wide(1, j) + n.y), p = { k: n.k, phai: n.phai, cao: n.lung !== undefined && CAO[n.lung], sx, sy }; return !den.some(([x, y]) => sy > y && behind(p, x, y - 70)); }); // món nào che đèn tín hiệu thì bỏ
  themNha.set(id, l); return l;
}
const GOC = 50;                                                   // nha_goc.webp: 50-55 nhà góc hai mặt tiền, đứng ở góc giao lộ phía gần mình của khu phố
// Hoa cỏ rải trên bãi cỏ giữa khu, tính từ góc khu: [x, y, món, lật]. bai_co.webp: 0 cỏ cao hoa dại, 1 hoa mười giờ, 2 đá rêu, 3 đá lát, 4 hàng dâm bụt, 5 cỏ ba lá
// Hồ: { x, y, a, b } là tâm và nửa bề dài theo hai trục phố. Khu không hẻm: một hồ dài gần hết sân; có hẻm: hồ tròn vừa khít phần sân rộng hơn
// Một phần các khu không hẻm, không hồ thì là sân bóng (san): hình chữ nhật, không phải hình bầu dục
function hoKhu(i, j) {
  if (!song(j) && alley(i, j) < 0 && hash(i, j, 131) % 5 === 3) return { x: wide(0, i) + 12.7, y: 6.8, a: 7.6, b: 3.6, san: true };
  if (song(j) || hash(i, j, 131) % 5 > 2) return null;
  const wx = wide(0, i), h = 1 + alley(i, j) * 3; if (h < 0) return { x: wx + 12.7, y: 6.6, a: 7.9, b: 3.9 };
  const [x0, x1] = h + 1.5 > 12 ? [4.5, h - 1] : [h + 4, 21.5], r = Math.min(4, (x1 - x0) / 2); return { x: wx + (h + 1.5 > 12 ? x1 - r : x0 + r), y: 6.6, a: r, b: r };
}
// Một nửa số công viên có hồ dài nằm dọc theo công viên
const hoCV = (i, j) => hash(i, j, 67) % 2 ? null : { x: wide(0, i) / 2, y: 7.5, a: 2.35, b: 5.2 };
const trongHo = (o, x, y, le) => o && (o.san ? Math.max : Math.hypot)(Math.abs(x - o.x) / (o.a + le), Math.abs(y - o.y) / (o.b + le)) < 1;
function baiCo(i, j) {
  const wx = wide(0, i), A = alley(i, j), ho = pond && hoKhu(i, j), ra = [], them = (x, y, n) => { const h = hash(i * 16 + n, j, 130); if (h % 5 && !trongHo(ho, x, y, 1.1)) ra.push([x + (h >>> 4) % 10 / 10 - .5, y + (h >>> 8) % 10 / 10 - .5, (h >>> 12) % 6, h >>> 16 & 1]); };
  [5, 10, 16, 20].forEach((x, n) => { if (A < 0 || x + 1.8 < 1 + A * 3 - .8 || x - 1.8 > 4 + A * 3 + .8) for (const [m, y] of [[0, 4.2], [1, 9.2]]) them(wx + x, y, n * 2 + m); });
  if (xayKin(i, j)) them(wx / 2, 4.4, 8);
  return ra;
}
const PARK = 49, RIVER = 56;                                      // công viên, bờ sông: không phải nhà, chỉ là nơi đón trả
const PLACE = { [PARK]: 'Công Viên', [RIVER]: 'Bờ Sông', 50: 'Cà Phê Góc', 51: 'Phở Hai Mặt', 52: 'Bách Hoá', 53: 'Nhà dân', 54: 'Trà Chanh', 55: 'Tiệm Bánh', 0: 'Tạp Hoá', 1: 'Cơm Bình Dân', 2: 'Hiệu Sách', 3: 'Đồ Gia Dụng', 4: 'Phở Gia Đình', 5: 'Cà Phê', 6: 'Phở 3 Tô', 7: 'Nhà Nghỉ Tuỳ Anh', 8: 'KTV Lành Mạnh', 9: 'Nhà Hàng Vài Ký', 10: 'Trà Đá 5K', 11: 'Cắt Tóc Đẹp Trai', 12: 'Âm Phủ Đường', 13: 'Cầm Đồ Uy Tín', 14: 'Trại Hòm Trường Thọ', 15: 'Net Cỏ 24H', 16: 'Bún Đậu Mắm Tôm', 17: 'Vé Số Hên Xui', 19: 'Xe bánh mì', 21: 'Xe cà phê', 22: 'Xe hủ tiếu', 24: 'Cơm Tấm Đêm', 25: 'Bia Hơi', 26: 'Trà Sữa', 27: 'Bánh Kem', 28: 'Shop Quần Áo', 29: 'Mỹ Phẩm', 30: 'Nhà Trọ Bình Dân', 31: 'Chung Cư', 32: 'Nhà dân', 33: 'Nhà dân', 34: 'Nhà dân', 35: 'Ốc Đêm', 36: 'Đại Học Bôn Ba', 37: 'Tiện Lợi 24H', 38: 'Nhà dân', 39: 'Nhà dân', 40: 'Nhà dân', 41: 'Nhà dân', 42: 'Nhà dân', 43: 'Nhà dân', 44: 'Văn Phòng Tăng Ca', 45: 'Startup Sắp Giàu', 46: 'Ngân Hàng Niềm Tin', 47: 'Công Ty Trách Nhiệm Hết Hạn', 48: 'Trường Tiểu Học Học Mà Chơi' };
console.assert(LOTS.every(k => (PLACE[k] || k < 24) && Array.isArray(WIN[k]) && WIN[k].every(w => w.length === 2 && w[0].toFixed)), 'kiến trúc nào cũng phải có tên và danh sách cửa sổ');
// Món nào [lấy ở quán nào, giao tới đâu]. HOME: nhà trọ, chung cư, nhà dân. Không có chỗ hợp ở gần thì lấy chỗ bất kỳ
const HOME = [30, 31, 32, 33, 34, 38, 39, 40, 41, 42, 43, 53];
const SOLD = {
  'phở': [[4, 6, 51], [...HOME, 7, 15, 13, 44]], 'trà sữa': [[5, 21, 26, 54], [...HOME, PARK, RIVER, 2, 11, 15, 8, 44, 45, 47]], 'bánh kem': [[5, 27, 55], [...HOME, 9, 8, 5]], 'quần áo': [[28, RIVER], [...HOME, 8, 11]],
  'sách': [[2, RIVER], [...HOME, 36, 36, 5, 15]], 'matcha': [[5, 21, 26, 50], [...HOME, PARK, 36, 11, 2, 28, 45, 47]], 'bánh mì': [[19, 37], [...HOME, PARK, RIVER, 36, 36, 15, 2, 13, 47, 46]], 'kem trộn': [[0, 29, 52], [...HOME, 8, 11]],
  'cơm tấm': [[24, 24, 1], [...HOME, 15, 7, 8, 37, 44, 47]], 'ốc xào': [[35], [...HOME, 25, 8, 7]], 'cháo vịt': [[25, 9], [...HOME, 8, 7, 15]], 'hoa hồng': [[37, 29], [...HOME, PARK, PARK, RIVER, RIVER, 8, 9]] };
const LIVES = { 2: 2, 15: 2, 30: 2, 36: 2, 7: 3, 9: 3, 13: 0, 5: 0, 44: 0, 45: 2, 47: 0, 48: 12 };    // người nhận hợp với nơi giao: tiệm nét là sinh viên, nhà nghỉ là anh Tây...
// Chuyến của từng khách theo thứ tự GUEST: [đón ở, trả ở, lúc nào (0 cả ngày, 1 ngày, 2 đêm), câu nói khi lên xe, { b: chỉ các buổi này, c: true chỉ cuối tuần, false chỉ ngày thường }]
const TRIPS = [
  [[HOME, [5, 1], 1, 'Ăn sáng lẹ rồi còn chấm công!', { b: [0], c: false }], [[5], [13], 1, 'Cuối tháng rồi, {t} đi... thăm cái xe!'], [[5, 1], HOME, 0, 'Tan làm rồi, về nhà thôi {x}!', { b: [2, 3], c: false }], [[1, 24], HOME, 2, 'Tăng ca xong ăn vội hộp cơm, về ngủ!'], [HOME, [47, 44], 1, 'Trễ một phút trừ năm chục, lẹ {x} ơi!', { b: [0], c: false }], [[47], HOME, 0, 'Công ty hết hạn trách nhiệm rồi, về thôi!', { b: [2, 3], c: false }], [[47, 44], [5, 26, 1], 1, 'Trốn sếp ra ngoài chút xíu nha {x}!', { b: [1], c: false }], [[44], HOME, 2, 'Tăng ca tự nguyện… bị ép tự nguyện!'], [[47], [45], 1, 'Em nhảy việc, đừng nói ai nha {x}!', { c: false }], [HOME, [28, 26], 1, 'Cuối tuần, đi xả stress bằng ví!', { c: true }], [HOME, [47], 1, 'Cuối tuần mà sếp vẫn gọi, khổ ghê!', { c: true }], [HOME, [25, 9, 8], 2, 'Cuối tuần, tối nay quẩy tới bến!', { c: true }], [HOME, [PARK], 1, 'Cho {t} ra công viên hít thở chút, ngột ngạt quá!'], [HOME, [RIVER], 0, 'Ra bờ sông hóng gió, đầu óc sắp bốc khói rồi!'], [[RIVER], HOME, 0, 'Hóng gió xong rồi, về đối mặt cuộc đời thôi!']],
  [[HOME, [12], 0, 'Cho ngoại đi hốt thang thuốc!'], [[0], HOME, 0, 'Ngoại mua chai nước mắm, chạy êm nha con!'], [HOME, [17], 1, 'Đêm qua ngoại nằm mơ thấy số!'], [HOME, [11], 1, 'Ngoại đi uốn cái tóc cho trẻ!'], [HOME, [46], 1, 'Ngoại đi lãnh lương hưu nè con!'], [HOME, [PARK], 1, 'Ngoại đi tập dưỡng sinh ngoài công viên!', { b: [0] }], [[PARK], HOME, 1, 'Tập xong rồi, gân cốt êm re!', { b: [0, 1] }], [HOME, [RIVER], 1, 'Chở ngoại ra bờ sông cho vịt ăn!']],
  [[[30, 31], [36], 1, 'Tới Bôn Ba lẹ {x} ơi, sắp điểm danh!', { b: [0, 1], c: false }], [[36], [30, 31], 1, 'Học xong rồi, về trọ nấu mì thôi!', { b: [1, 2], c: false }], [[36], [15, 10, 26], 1, 'Thầy cho nghỉ sớm, đi xoã thôi {x}!', { b: [1, 2], c: false }], [[15], [36], 1, 'Cày game quên mất hôm nay thi!', { c: false }], [[30], [2], 1, 'Mua sách xong là hết tiền ăn luôn!'], [[30, 2], [15], 0, 'Em đi... học nhóm ở tiệm nét!'], [[30, 36], [45, 47], 1, 'Em đi phỏng vấn, lương trả bằng kinh nghiệm!', { c: false }], [[2, 5], [10, 26], 1, 'Học xong rồi, trà đá thôi {x}!', { b: [1, 2], c: false }], [[15, 10], [30], 2, 'Về lẹ {x} ơi, chủ trọ sắp khoá cổng!'], [[30, 31], [10, 26], 0, 'Cuối tuần, trốn deadline đi trà sữa!', { c: true }], [[30], [15], 0, 'Cuối tuần leo rank, thứ hai leo tường!', { c: true }], [[30, 31, 36], [PARK], 0, 'Em ra công viên... học bài. Có người đợi rồi!'], [[30, 31, 36], [RIVER], 0, 'Ra bờ sông ngồi ghế đá, khỏi tốn tiền nước!'], [[RIVER], [30, 31], 2, 'Muỗi bờ sông ăn no rồi, về thôi {x}!']],
  [[[7], [4, 6, 16], 0, 'Tôi muốn ăn mắm tôm... thử thôi!'], [[7], [0, 28, 5], 1, 'Tôi đi mua nón lá!'], [[9, 25], [7], 2, 'Về khách sạn, tôi một hai ba dô rồi!'], [[5, 4], [7], 0, 'Cà phê sữa đá, tôi thức ba ngày!'], [[7], [25, 8], 2, 'Cuối tuần, tôi học nói dô dô!', { c: true }], [[7], [PARK], 1, 'Tôi ra công viên, học chơi cờ tướng!'], [[7], [RIVER], 1, 'Tôi ra bờ sông chụp hình cô chèo xuồng!'], [[RIVER], [7], 0, 'Sông đẹp quá, tôi quên giờ ăn phở!']],
  [[[30, 31], [8], 0, 'Tới quán lẹ nha {x}, em sắp vô ca!'], [[8], [30, 31], 0, 'Tan ca rồi, chở em về nha {x}!'], [[8], [7], 2, 'Chở em qua nhà nghỉ Tuỳ Anh nha!'], [[30, 31], [7], 0, 'Qua nhà nghỉ Tuỳ Anh nha {x}!'], [[7], [8, 30, 31], 0, 'Xong việc rồi, đi thôi {x}!'], [[11, 29], [8], 0, 'Tóc mới làm đó, {x} chạy êm nha!'], [[8], [6, 4, 24, 35], 2, 'Hát đói bụng quá, đi ăn khuya!'], [[30, 31], [8], 0, 'Cuối tuần đông khách, chạy lẹ nha {x}!', { c: true }]],
  [[HOME, [9, 25, 16], 0, 'Anh đi họp... tổ dân phố!'], [[9, 25, 16], HOME, 0, 'Chở anh về, vợ gọi mười cuộc rồi!'], [[9, 25], [8], 2, 'Tăng hai! Hôm nay anh hát!'], [[8, 9], [4, 6], 2, 'Làm tô phở cho tỉnh đã!'], [[9, 25], [7], 2, 'Vợ khoá cửa rồi, cho anh ra nhà nghỉ!'], [HOME, [25, 9], 0, 'Cuối tuần, không say không về nha!', { c: true }], [[25], [9], 2, 'Tăng hai! Cuối tuần mà, lo gì!', { c: true }], [HOME, [25], 0, 'Thứ mấy cũng là thứ nhậu!', { c: false }]],
  [[HOME, [14, 12], 0, 'Thầy đi xem giờ cho người ta!'], [[14, 12], [17], 1, 'Thầy bấm được con số đẹp lắm!'], [[17], HOME, 0, 'Trật một số thôi con ơi...'], [[12], HOME, 2, 'Nhà này có vong, thầy tới cúng!']],
  [[HOME, [5, 9], 0, 'Anh đi hội thảo đổi đời, em đi luôn không?'], [[5], HOME, 0, 'Anh tới tư vấn cho một gia đình!'], [[13], [5], 1, 'Anh vừa... tái cơ cấu tài sản xong!'], [[5], [46], 1, 'Anh đi vay... à không, đi đầu tư!'], [[45], [9], 0, 'Vừa gọi vốn xong, chưa ai bắt máy!'], [[9], [7], 2, 'Tuyến trên bao anh khách sạn năm sao!']],
  [[[11, 29], [5, 26], 0, 'Tóc xong rồi, đi check in liền!'], [HOME, [11, 28], 1, 'Cả nhà theo em đi làm đẹp nha!'], [[5, 26], [9, 16], 0, 'Đi review quán ăn nè cả nhà!'], [[8, 9], HOME, 2, 'Live xong rồi, mặt em cười muốn đơ!'], [HOME, [26, 28], 1, 'Cuối tuần đông người, live mới đã!', { c: true }], [HOME, [PARK], 1, 'Ra công viên chụp bộ ảnh sống ảo nha!'], [HOME, [RIVER], 1, 'Ra bờ sông live hoàng hôn, nắng đẹp lắm!']],
  [[HOME, [12], 1, 'Em vô ca trực nhà thuốc nha {x}!'], [[12], HOME, 1, 'Trực xong rồi, chân em hết là của em!'], [HOME, HOME, 2, 'Em đi chích thuốc tại nhà cho bệnh nhân!'], [[24, 4, 6], HOME, 2, 'Ăn khuya xong rồi, về ngủ bù thôi!'], [HOME, [37], 2, 'Ghé mua ly cà phê, đêm nay em trực!']],
  [[HOME, [8, 9], 2, 'Đêm nay anh lên nhạc, chạy lẹ nha!'], [[8, 9], HOME, 2, 'Xả nhạc xong, tai anh còn ù!'], [[8], [24, 35], 2, 'Hết ca rồi, đi ăn khuya!'], [[30, 31], [5], 1, 'Ngủ tới trưa, giờ kiếm ly cà phê!'], [HOME, [3], 1, 'Anh đi mua dây loa!'], [HOME, [8, 9], 2, 'Cuối tuần cháy vé, chạy lẹ nha!', { c: true }]],
  [[HOME, [31, 37], 2, 'Chú vô ca đêm, trễ là bị trừ lương!'], [[31, 37], HOME, 1, 'Gác xong đêm rồi, về ngủ ngày!'], [HOME, [47, 46], 2, 'Chú gác công ty, đêm nào cũng có người ở lại!'], [HOME, [36], 1, 'Chú gác cổng trường Bôn Ba!'], [[31], [10, 24], 2, 'Đổi ca rồi, đi uống trà đá!']],
  [[HOME, [48], 1, 'Tới trường lẹ mà êm nha {x}, sắp trống vô lớp!', { b: [0], c: false }], [[48], HOME, 1, 'Tan trường rồi, chở cô về nha {x}!', { b: [1, 2], c: false }], [HOME, [2], 1, 'Cô đi mua phấn với tập cho tụi nhỏ!'], [[2, 5], HOME, 0, 'Chấm bài cả buổi rồi, về thôi {x}!'], [HOME, [5, 4], 2, 'Cô đi họp lớp cũ, hai mươi năm rồi đó!']],
  [[HOME, [45, 44, 46], 1, 'Chở chú ra công trình, coi chừng cái bay!', { b: [0, 1] }], [[45, 44, 46], HOME, 0, 'Tô xong bức tường, tay còn dính hồ nè!'], [HOME, [3], 1, 'Chú đi mua cái thước thợ hồ!'], [HOME, [4, 24], 0, 'Đi ăn dĩa cơm cho chắc bụng cái đã!'], [HOME, [48], 1, 'Trường kêu chú qua trét lại bức tường!', { b: [0, 1], c: false }]],
];
// Hai cuốc liền nhau tránh trùng khách, món, loại nơi và tên đường: order.seen ghi những gì cuốc này đã dùng, order.old là của cuốc trước
const differ = (list, ok) => { const f = list.filter(ok); return f.length ? f : list; };  // hết lựa chọn khác thì đành trùng
const parts = s => s.place.split(/, | (?=Đường )/);
const fits = ([, , , , { b, c } = {}]) => (!b || b.includes(buoi())) && (c === undefined || c === weekend()); // hợp buổi và hợp ngày trong tuần
const trip = (g, old = []) => any(differ(differ(TRIPS[g].filter(t => (!t[2] || t[2] === 1 + night()) && (me.y - BO_Y < 45 || ![t[0], t[1]].some(ks => ks.includes(RIVER)))), fits), t => [t[0], t[1]].every(ks => ks.some(k => !shut(k) && !old.includes(PLACE[k])))));
console.assert(GOODS.every(n => SOLD[n]) && TRIPS.length === GUEST.length && TRIPS.every(l => [1, 2].every(w => l.some(t => !t[2] || t[2] === w))), 'món nào cũng có chỗ bán, khách nào ngày hay đêm cũng có chuyến');
const CURB = .8;                                                    // tâm vòng đón trả cách mép vỉa hè; vòng rộng .7 nên nằm sát lề
// Mép nhà nào có bồn hoa: 0 không, âm ở mép trái, dương ở mép phải, độ lớn là 1 + mẫu bồn. Chừa cửa và chỗ khách đứng ở giữa, chừa cả bảng đầu hẻm
const potAt = (i, j, q, A) => { const k = lotAt(i, j, q) < GOC ? lotAt(i, j, q) : -1, h = hash(i * 8 + q, j, 93), left = h & 8; return q !== A && k >= 0 && isHouse(k) && h % 5 < (deco ? 3 : 2) && q !== (left ? A + 1 : A - 1) ? (left ? -1 : 1) * (1 + h % 6) : 0; };
// Tìm điểm dừng trước một trong các kiến trúc ks, cách xe từ lo tới hi; đêm thì bỏ quán đã đóng cửa
function stopAt(ks, lo, hi, old = [], tu = me) {
  const found = [], i0 = cell(0, tu.x).i, j0 = cell(1, tu.y).i;
  for (let i = i0 - 2; i <= i0 + 2; i++) for (let j = j0 - 4; j <= j0 + 4; j++) for (let q = 0; q < 8; q++) {
    const k = lotAt(i, j, q); if (q === alley(i, j) || !ks.includes(k) || shut(k)) continue;
    const at = start(0, i) + wide(0, i) + 2.5 + q * 3 + (k in BIG ? 1.5 : 0), edge = start(1, j + 1), d = Math.abs(at - tu.x) + Math.abs(edge + CURB - tu.y);
    const place = DAN.includes(k) ? soNha(i, j, q) : `${PLACE[k]}, ${street(1, j + 1)}`; if (inView(at, edge - .45)) continue; // khách phải đứng sẵn ở ngoài khung nhìn
    if (d >= lo && d <= hi && !parts({ place }).some(n => old.includes(n))) found.push([{ k, side: 0, f: -1, hem: false, place, cx: at, cy: edge - .45, x: at, y: edge + CURB }, d]);
  }
  const ngoai = (k, at, j, pho = street(1, j)) => {                                      // chỗ không phải nhà, khách đứng trên vỉa hè phía trên phố ngang j
    const edge = start(1, j), d = Math.abs(at - tu.x) + Math.abs(edge + CURB - tu.y), place = `${PLACE[k]}, ${pho}`;
    if (d >= lo && d <= hi && !inView(at, edge - .45) && !parts({ place }).some(n => old.includes(n))) found.push([{ k, side: 0, f: -1, hem: false, place, cx: at, cy: edge - .45, x: at, y: edge + CURB }, d]);
  };
  if (ks.includes(PARK)) for (let i = i0 - 2; i <= i0 + 3; i++) for (let j = j0 - 4; j <= j0 + 4; j++) if (congVien(i, j)) ngoai(PARK, mid(0, i), j + 1); // công viên: ở lối vào
  if (ks.includes(RIVER)) for (let i = i0 - 3; i <= i0 + 3; i++) for (const n of [6.4, 19.2]) ngoai(RIVER, start(0, i) + wide(0, i) + n, BO + 1, street(0, n > 9 ? i + 1 : i)); // bờ sông: giữa hai cột đèn đường, gọi theo phố đâm ra sông ở gần nhất
  return found[Math.random() * found.length | 0];
}
// Điểm dừng: khách đứng (cx, cy) trên vỉa hè mặt trước để không bị nhà che, xe tấp vào (x, y) ở làn sát đó
function timDiem(on, tu) {
  let s, d; const r = rank(), [lo, hi] = order.near && on ? [26, 46] : on ? [40 + r * 3, 75 + r * 5] : order.near || order.tien ? [10, 28] : [14 + r * 2, 46 + r * 5]; // đang chở thì cuốc phải đủ dài, còn điểm đón thì ở gần; cấp càng cao càng xa
  const ks = (order.ride ? order.trip : SOLD[order.item])[+on].filter(k => !shut(k)), old = order.old, near = differ(ks, k => !old.includes(PLACE[k]) && (order.ride || !old.includes(LIVES[k]))),
    fit = stopAt([any(near)], lo, hi, old, tu) || stopAt(near, lo, hi, old, tu) || stopAt(near, lo * .7, hi * 1.4, old, tu) || stopAt(ks, lo, hi * 2, [], tu); // bốc loại nơi trước để nơi hiếm cũng có phần
  let tries = 0; if (fit) [s, d] = fit; else do {                                // bốn mặt của khu phố, hoặc trong hẻm nếu khu đó có
    const i = cell(0, tu.x).i + (Math.random() * 5 | 0) - 2, j = cell(1, tu.y).i + (Math.random() * 7 | 0) - 3, A = alley(i, j), hem = Math.random() < .35;
    if (hem && A < 0) { d = 0; continue; }
    const X0 = start(0, i) + wide(0, i), X1 = start(0, i + 1), Y0 = start(1, j) + wide(1, j), Y1 = start(1, j + 1);
    const side = hem || Math.random() < .4 ? 1 : 0, f = hem || Math.random() < .5 ? -1 : 1; // side: khách đứng cạnh đường dọc; f: hướng từ lòng đường tới khách
    if (song(j)) { d = 0; continue; }
    if (side && !hem && dong(f < 0 ? i + 1 : i, j)) { d = 0; continue; } // phố này là công viên rồi
    const at = side ? Y0 + 2 + Math.random() * (PY - ROAD - 4) : X0 + 3 + Math.random() * 20, edge = hem ? X0 + 1 + A * 3 : side ? (f < 0 ? X1 : X0) : f < 0 ? Y1 : Y0;
    const stop = hem ? edge + 1.9 : edge - f * CURB, who = hem ? edge + .5 : edge + f * .45;
    s = { side, f, hem, place: hem ? diaHem(i, j) : side ? street(0, f < 0 ? i + 1 : i) : street(1, f < 0 ? j + 1 : j), cx: side ? who : at, cy: side ? at : who, x: side ? stop : at, y: side ? at : stop };
    d = Math.abs(s.x - tu.x) + Math.abs(s.y - tu.y);
  } while (d < lo || d > hi || tries++ < 200 && (inView(s.cx, s.cy) || parts(s).some(n => old.includes(n))));
  console.assert(!blocked(s.x, s.y) && (s.hem ? inAlley : onRoad)(s.x, s.y), 'điểm dừng phải nằm trên đường hoặc trong hẻm');
  return [s, d];
}
// Nhận cuốc thì chọn luôn điểm trả, nên thẻ mời cuốc báo đúng đường và tiền; lúc đón xong mà nơi trả vừa đóng cửa thì tìm lại
function newStop() {
  let s, d; const o = order;
  if (o.on && o.tra && (thi || !shut(o.tra.k))) { s = o.tra; d = Math.abs(s.x - me.x) + Math.abs(s.y - me.y); } else [s, d] = timDiem(o.on, me);
  if (o.on) { o.lay = goal?.place; o.tra = null; } else { [o.tra, o.traXa] = timDiem(true, s); }
  const t = o.on ? s : o.tra; if (!o.ride && LIVES[t.k] !== undefined && LIVES[t.k] !== o.g) o.to = LIVES[t.k];
  if (!o.on) o.xaLay = d; goal = s; o.seen.push(...parts(s), ...(DAN.includes(s.k) ? [PLACE[s.k]] : []), ...(o.ride ? [o.g] : [o.item, o.on ? o.to : sender()])); o.dist = d; o.t = 0; o.par = d / 3 + (o.rush ? 18 : 20);    // par: quá số giây này là trễ
}
const WAIT_MAX = 20;
const WAIT = [3, 32];                                             // giây chờ cuốc mới: hên nhất 3, xui nhất (vận may 20%) khoảng 23, rồi nhân theo cấp, ban đêm lâu thêm 40%, lệch ngẫu nhiên 20%
const idle = (l = luck, k = rank(), r = Math.random()) => thi ? 3 : Math.min(WAIT_MAX, (WAIT[0] + WAIT[1] * (1 - l) ** 2) * RANKS[k][4] * (1 + .4 * dark()) * (.8 + r * .4)); // xui mấy cũng không chờ quá WAIT_MAX giây
// Nối cuốc trong ca. Tiện đường: khách mới ở gần chỗ vừa trả, tới đón trong TIEN giây thì cộng EXTRA_TIEN. Khách quen: khách từng chấm 5 sao gọi lại, không bao giờ ngay cuốc kế tiếp
const TIEN = 25, EXTRA_TIEN = 10, NEAR_PAY = .8, HOI_GAN = 5; // HOI_GAN: chờ bao nhiêu giây thì hiện nút nhận cuốc gần
const MOI = 5, PHAT_BO = 4;                                       // MOI: giây để chọn bỏ hay nhận, hết thì tự nhận rồi mới chỉ đường; PHAT_BO: mỗi lần bỏ trong ca thì chờ thêm từng này giây
// Chuyện riêng của khách quen, mỗi người 4 hồi: [câu lúc lên xe, câu giữa đường, tin nhắn sau khi xuống]. Chở từ 4 sao thì sang hồi sau, chuyện chưa hết thì ca sau khách gọi lại; hết chuyện có quà
const QUA = 50, CHUYEN = {
  0: [['Bữa nay {t} thử việc, đừng để trễ nha!', 'Sếp mới khó lắm, {t} run quá.', 'Chị vô kịp giờ rồi. Cảm ơn em nha!'],
    ['Thử việc tuần hai, ngày nào cũng tăng ca.', 'Sếp giao việc lúc 5 giờ chiều đó {x}!', 'Hôm nay sếp khen chị một câu. Một câu thôi mà vui.'],
    ['{t} tính nghỉ việc luôn rồi {x}.', 'Mà nghỉ thì ai trả tiền nhà đây?', 'Chị xin đổi phòng rồi em. Khỏi nghỉ nữa!'],
    ['{t} được ký hợp đồng chính thức rồi!', 'Nhờ {x} chở mà {t} chưa trễ bữa nào.', 'Lương đầu tiên, chị gửi em ly cà phê. Chạy cẩn thận nha!']],
  1: [['Ngoại đi thăm ông bạn già nằm viện.', 'Hồi trẻ ổng chạy xe lam giỏi lắm nghen.', 'Ổng khoẻ hơn rồi con, còn đòi ăn phở.'],
    ['Nay ổng đòi ngoại đem cờ tướng vô.', 'Ngoại thua ổng hai chục năm nay rồi!', 'Ngoại thắng một ván! Chắc ổng nhường.'],
    ['Bác sĩ nói tuần sau ổng được về.', 'Ngoại đi mua cho ổng đôi dép mới.', 'Ổng mang dép vừa y. Ngoại nhớ số chân mà.'],
    ['Bữa nay đi rước ổng về nè con!', 'Ổng nói xuất viện là ngồi xe con liền.', 'Ổng về tới nhà rồi. Ngoại gửi con ít tiền ăn bánh.']],
  2: [['Còn ba bữa nữa em bảo vệ đồ án!', 'Mà em mới làm được cái bìa hà.', 'Em viết được 10 trang rồi {x} ơi!'],
    ['Máy tính em hư rồi {x}, đi sửa gấp!', 'Trong đó có nguyên cái đồ án...', 'Cứu được dữ liệu rồi, em muốn khóc!'],
    ['Mai bảo vệ rồi, nay em đi in đồ án.', 'In sai một trang là in lại hết đó.', 'In xong rồi! Thầy tên Tuấn mà em ghi Tuất.'],
    ['Tới giờ rồi {x} ơi, em bảo vệ sáng nay!', 'Tim em đập còn nhanh hơn máy xe!', 'Em đậu rồi! Có lương làm thêm, em gửi {x} chút quà.']],
  3: [['Tôi tìm một quán phở. Bà ngoại tôi kể.', 'Bà từng sống ở đây, năm mươi năm trước.', 'Quán đó đóng cửa rồi. Tôi buồn một chút.'],
    ['Có người chỉ tôi chỗ mới của quán!', 'Tôi nói "phở" đúng chưa? Phở. Phờ. Phớ.', 'Không phải quán đó, nhưng phở ngon!'],
    ['Tôi có tấm hình cũ. Chú bán báo biết quán!', 'Trong hình bà tôi trẻ, cười đẹp lắm.', 'Tôi gặp con gái chủ quán rồi. Cô ấy nhớ bà!'],
    ['Hôm nay tôi gọi điện cho bà ở quán phở!', 'Bà nói tôi phải ăn hai tô.', 'Bà khóc, rồi bà cười. Cảm ơn bạn đã chở tôi!']],
  5: [['Bữa nay {t} nhậu bữa cuối, hứa luôn!', 'Vợ {t} nói bỏ nhậu mới cho vô nhà.', 'Vợ anh chưa tin. Mà anh cũng chưa tin.'],
    ['{t} uống nước ngọt không à, thiệt đó!', 'Tụi nó cười {t}, mà {t} kệ.', 'Ba ngày rồi chưa uống. Kỷ lục từ hồi cưới!'],
    ['Có tiệc, {t} đi mà nhờ {x} chở cho chắc.', 'Uống rồi là {t} không đụng tới xe nữa.', 'Vợ anh khen anh biết gọi xe. Lần đầu được khen!'],
    ['{t} chở vợ đi ăn, bằng xe của {x}!', 'À quên, vợ {t} đang chờ ở đó rồi.', 'Tròn một tháng anh bỏ nhậu. Tiền nhậu dư, gửi chú một ít!']],
  11: [['Đêm nào cũng có con mèo tới chốt gác.', 'Nó ngồi canh chung với chú tới sáng.', 'Nay chú để dành cho nó con cá khô.'],
    ['Con mèo mấy bữa nay không thấy đâu.', 'Chạy chậm chậm, coi chừng nó băng qua.', 'Chú tìm khắp hẻm rồi, chưa thấy con à.'],
    ['Chú in giấy tìm mèo, đi dán đây!', 'Nó lông vàng, đuôi cụt, mặt khó ưa lắm.', 'Có người gọi rồi! Họ thấy nó ở chợ.'],
    ['Tìm ra rồi! Nó đẻ bốn con ở sạp cá!', 'Hèn gì bữa nay nó mập vậy.', 'Mẹ con nó về chốt gác ở luôn. Chú gửi con chút quà mừng!']],
};
const chuyen = o => !thi && o.ride && CHUYEN[o.g]?.[save.ch[o.g] || 0], doDang = () => Object.keys(CHUYEN).map(Number).filter(g => save.ch[g] > 0 && save.ch[g] < 4); // hồi sắp kể; các khách còn chuyện dang dở
let fans = [], boQua = 0;
const HELLO = ['Lại là {x} hả? Hên ghê!', '{t} đặt trúng {x} hoài luôn!', 'Quen đường rồi ha {x}!', 'Có {x} chở là {t} yên tâm.'];
function newOrder(next = false) {
  if (thi?.de?.length) { [order, goal] = thi.de.shift(); return; } if (thi?.de) thi.xong = true; // Ca hôm nay: đơn đã ra đề sẵn
  const old = order?.seen || [], fan = next && Math.random() < .4 ? fans.find(f => !old.includes(f)) : undefined, ride = fan !== undefined || Math.random() < .5, g = fan ?? lot(GUEST_ODDS, ride ? GUEST.length : REGULAR, old);
  order = { rush: Math.random() < .2, ride, g, to: lot(GUEST_ODDS, REGULAR, [g, ...old]), item: GOODS[lot(GOODS_ODDS, GOODS.length, [...GOODS.keys()].filter(i => old.includes(GOODS[i]) || old.includes(KEEPER[i])))], trip: ride && trip(g, old), old, seen: [], bom: Math.random() < .25 * (1 - luck), on: false, con: 100, moi: save.hoc ? MOI : 0, stars: 5, why: '', face: null, talk: null, chat: 2.5, quen: fan !== undefined, tien: next && Math.random() < .3 };
  if (order.quen) { fans = fans.filter(f => f !== fan); order.bom = false; }
  if (!save.hoc) order.rush = order.bom = false;                  // cuốc học việc: không hoả tốc, không bom
  newStop();
}
const sender = () => goal.k == null || goal.k === RIVER ? order.g : KEEPER[GOODS.indexOf(order.item)]; // lấy hàng ở quán thì chủ quán đứng giao, chỗ khác thì khách gửi
const react = (e, t = 2.2) => { if (order.on && order.ride) order.face = { e, t }; };
// Trừ sao khi đang chở; why là lỗi nặng nhất, quyết định khách sợ (tai nạn, đèn đỏ) hay giận (trễ, hỏng hàng)
// Tiền tính bằng nghìn đồng: tròn trăm gọi là lít, tròn nghìn gọi là củ, số lẻ giữ k
const vnd = n => {
  const a = Math.abs(n), c = Math.floor(a / 1000), l = Math.floor(a % 1000 / 100), half = a % 100 === 50;
  if (a < 100 || a % 50) return n + 'k';
  return (n < 0 ? '-' : '') + [c && c + ' củ', l && l + ' lít', half && (l ? 'rưỡi' : '50k')].filter(Boolean).join(' ');
};
// Ví và tổng thu nhập vẫn lưu đúng từng k, chỉ hiển thị làm tròn tới nửa lít
const purse = n => vnd(Math.abs(n) < 100 ? n : Math.sign(n) * Math.round(Math.abs(n) / 50) * 50);
// Nhãn ví nói kiểu miệng: gần 2 lít, hơn 4 củ rưỡi. Dưới 1 lít giữ đúng số; từ 1 củ thì tròn nửa củ. Số kỹ hơn nằm trong sổ ví
const about = n => {
  const a = Math.abs(n), b = a < 100 ? a : a < 1000 ? Math.round(a / 50) * 50 : Math.round(a / 500) * 500;
  return (n < 0 ? 'nợ ' : '') + (b > a ? 'gần ' : b < a ? 'hơn ' : '') + (b > 1000 && b % 1000 ? Math.floor(b / 1000) + ' củ rưỡi' : vnd(b));
};
const TIP = .5;                                                  // 5 sao thì có một nửa khả năng được tip 5k đến 25k
// Tình trạng món đang giao, 100 là còn nguyên. Món nước sánh khi thắng gấp hay cua gắt lúc chạy nhanh; bánh kem, hoa hồng sợ xóc và leo lề. Rớt qua 55 rồi 20 thì mỗi lần mất 1 sao
const monNuoc = o => !o.ride && /phở|trà sữa|matcha|ốc|cháo/.test(o.item), monMong = o => !o.ride && nhom(o) === NHOM.vo;
function matHang(n) {
  const o = order, cu = o.con, nuoc = monNuoc(o); if (!o.on || o.vo || me.down || caught || !nuoc && !monMong(o)) return;
  o.con = Math.max(0, cu - n); const qua = m => cu > m && o.con <= m;
  if (qua(80)) say(nuoc ? 'Thắng êm thôi, sánh rồi!' : 'Né xóc, móp hộp bây giờ!');
  for (const m of [55, 20]) if (qua(m)) { lose(1, nuoc ? 'Đổ nước' : 'Móp hàng'); say(`${nuoc ? 'Đổ nước' : 'Móp'} ${o.item}! −1 sao`); snd('bad'); }
}
const xocNhe = () => { me.hop = .2; me.v *= .85; buzz(45); if (monMong(order) || monNuoc(order)) matHang(9); say(order.on && order.ride ? 'Ổ gà! Khách hết hồn' : 'Ổ gà!'); }; // cán ổ gà
const xoc = () => { me.hop = .2; matHang(monMong(order) ? 18 : 6); };
// Tính khách: bà cụ sợ chạy nhanh lâu, bợm nhậu hay đổi ý giữa đường
function tinhKhach(dt) {
  const o = order; if (!o.on || !o.ride || me.down || caught) return;
  if (o.g === 1) {
    const cu = o.nhanh || 0; o.nhanh = Math.max(0, cu + (me.v > 7.2 ? dt : -dt));
    if (cu <= 3 && o.nhanh > 3) o.talk = { s: speak('Chạy chậm thôi {x}, {t} chóng mặt!', 1), t: 3 };
    if (cu <= 7 && o.nhanh > 7 && !o.so) { o.so = true; lose(1, 'Chạy nhanh quá'); say('Bà cụ sợ! −1 sao'); react('😨'); snd('gasp'); }
  }
  if (o.g === 5 && !thi && !o.doi && o.t > o.par * .25) {
    o.doi = true; if (Math.random() < .5) return; const con = Math.hypot(goal.x - me.x, goal.y - me.y), [s, d] = timDiem(true, me);
    goal = s; o.dist = Math.max(o.dist, Math.round(o.dist - con + d)); o.par = Math.max(o.par, o.t + d / 3 + 20); say('Khách đổi chỗ!'); snd('pick'); o.talk = { s: speak('Khoan, khoan! {t} nhớ lộn, qua chỗ kia mới đúng!', 5), t: 4 };
  }
}
const lose = (n, why) => { const o = order; if (!o.on) return; o.stars = Math.max(1, o.stars - n); if (n > (o.worst || 0)) { o.worst = n; o.why = why; } };
const verdict = o => o.stars === 5 ? (Math.random() < .5 ? '😍' : '👍') : o.ride && o.why !== 'Trễ giờ' && o.why !== 'xui' ? (o.stars > 3 ? '😨' : '😱') : o.stars > 3 ? '😤' : '😡';
// Nhiệm vụ ngày: mỗi ngày trong game bốc 3 việc, xong việc nào thưởng việc đó. Cờ cuối = phải liền mạch, trượt là đếm lại
const TASKS = [                                                   // [tên, cần bao nhiêu, cuốc này được tính mấy, phải liền mạch]
  ['3 cuốc liền không phạm luật', 3, o => !o.loi, true],
  ['3 cuốc liền không va quẹt', 3, o => !o.va, true],
  ['3 cuốc 5 sao liền', 3, o => o.stars === 5, true],
  ['Dừng 4 đèn đỏ đúng luật', 4, o => o.den],
  ['Tới sớm 2 cuốc', 2, o => o.t < o.par * .6],
  ['Giao 1 món nước không sánh', 1, o => monNuoc(o) && o.con >= 80],
  ['Chở 2 khách không ai sợ', 2, o => o.ride && o.stars === 5],
  ['1 cuốc hoả tốc đúng luật', 1, o => o.rush && !o.loi && o.why !== 'Trễ giờ'],
  ['2 cuốc giờ ngon đúng luật', 2, o => ngon() && !o.loi],
], REWARD = 30;
const pick3 = (skip = []) => { const all = [...TASKS.keys()].sort(() => Math.random() - .5), fresh = all.filter(i => !skip.includes(i)); return (fresh.length >= 3 ? fresh : all).slice(0, 3).map(i => [i, 0]); };
const daily = () => { if (!save.day?.q) save.day = { d: save.thu, q: pick3() }; return save.day.q; };
const sangNgay = () => { if (save.day.d !== save.thu) { save.day = { d: save.thu, q: pick3() }; keep(); } }; // vào ca mà đã sang ngày khác trong game thì có việc mới; đang chạy qua nửa đêm thì vẫn làm nốt
function quest(o) {
  const done = [];
  for (const t of daily()) {
    const [name, need, ok, row] = TASKS[t[0]]; if (t[1] >= need) continue;
    const n = +ok(o) || 0; if (n) t[1] = Math.min(need, t[1] + n); else if (row) t[1] = 0;
    if (t[1] >= need) { earn(REWARD); note(REWARD, 'Nhiệm vụ ngày: ' + name); done.push(name); snd('good'); }
  }
  const q = daily(); if (done.length && q.every(([i, n]) => n >= TASKS[i][1])) { save.day.q = pick3(q.map(t => t[0])); setTimeout(() => { say('Xong hết nhiệm vụ! Có 3 nhiệm vụ mới'); nhanTin('app', 'Xong hết việc hôm nay rồi! Có 3 nhiệm vụ mới, vô app Cuốc coi nha.', { moi: true }); tasks(); }, 2500); } // làm xong cả 3 thì ra lượt mới, tránh lặp lượt cũ
  keep(); return done;
}
// Bảng giá (nghìn đồng). Mỗi nhóm hàng: [hệ số giá, tiền đền khi ngã làm hỏng]; khách từ REGULAR trở đi hay chấm sao vô cớ nên trả cao hơn
const NHOM = { re: [.85, 5], thuong: [1, 15], vo: [1.35, 40] }, nhom = o => NHOM[/quần áo|sách|bánh mì/.test(o.item) ? 're' : /bánh kem|hoa hồng/.test(o.item) ? 'vo' : 'thuong'], KHO = 1.15, TRAN = 3; // TRAN: chuỗi, hoả tốc, giờ ngon nhân chồng tối đa từng này
const ngon = () => shift > 0 || night();
const gia = (o, xa, cap = rank()) => (10 + xa * .65 + (o.xaLay || 0) * .25) * (o.ride ? o.g >= REGULAR ? KHO : 1 : nhom(o)[0]) * (1 + RANKS[cap][3]) * (1 + so(me.k)[4]) * Math.min(TRAN, combo() * (o.rush ? 1.5 : 1) * (ngon() ? NGON : 1)) * (o.near ? NEAR_PAY : 1); // tiền nếu đủ 5 sao; xaLay: đường đi lấy
// Lái đúng luật: cuốc nào không phạm lỗi, kể cả lúc vắng CSGT, thì cộng thêm DUNG tiền cuốc; trọn ca từ 3 cuốc trở lên mà sạch thì thưởng SACH
const DUNG = .25, SACH = 50;
const pham = why => { loiCa++; const mat = !chuaNhan() && !order.loi; if (mat) order.loi = why; return `${why}! ` + (mat ? 'Mất thưởng đúng luật' : 'Nguy hiểm lắm'); };
// CSGT phạt: cố ý không có trần và không giảm cho người mới, vi phạm lần nào phạt lần đó
const PHAT = { 'Leo vỉa hè': 150, 'Chạy ngược chiều': 200, 'Vượt đèn đỏ': 300, 'Không nhường người đi bộ': 100, 'Chạy nhanh trước trường': 100, 'Gây tai nạn': 50, 'Phạm luật gây tai nạn': 300 }; // lỗi cố ý phạt nặng để nhắc luật; tai nạn do phạm luật luôn bị lập biên bản và không được tha; tai nạn do xui thì nhẹ, càng may càng dễ được tha; may trên 90% thì lỗi nào cũng có nửa cơ hội chỉ bị nhắc nhở
const uoc = o => 'khoảng ' + vnd(Math.max(5, Math.round(gia(o, o.on ? o.dist : o.traXa) * (o.on ? o.stars / 5 : 1) / 5) * 5));
const xaPho = p => Math.abs(p.x - me.x) + Math.abs(p.y - me.y); // theo phố, cùng cách tính với thẻ mời cuốc
const quang = xa => { const m = Math.max(10, Math.round(xa * .5) * 10); return m >= 1000 ? (m / 1000).toFixed(1).replace('.', ',') + 'km' : m + 'm'; }; // 1 ô ≈ 5 m, làm tròn chục mét
function arrive() {
  const s = goal, o = order;
  if (o.bom && o.ride !== o.on) { snd('bad'); buzz(120); say(o.ride ? 'Khách bom cuốc! Chẳng thấy ai chờ' : `Khách bom ${o.item}! Không ai ra nhận`); newOrder(); order.slow = (order.wait = idle()) > 10; return; } // bom: điểm đón khách hoặc điểm nhận hàng không có ai
  if (!o.on) {                                                    // đón khách hoặc lấy hàng
    if (!o.ride) npcs.push({ g: sender(), ...s, e: '👍', t: 3 });
    o.on = true; if (o.tien) o.extra = EXTRA_TIEN; newStop(); ghiCa(); if (o.ride) o.talk = { s: speak(chuyen(o) ? chuyen(o)[0] : o.quen ? quip(HELLO) : o.trip[3], o.g), t: 4 }; snd('pick'); return say(o.ride ? 'Chở ' + GUEST[o.g] + '!' : `Giao ${o.item}!` + (monNuoc(o) ? ' Thắng êm kẻo sánh' : monMong(o) ? ' Né xóc nha' : ''));
  }
  const was = rank(), lost = streak >= 3 && (o.stars < 5 || !!o.loi), unfair = o.ride && !o.quen && o.g >= REGULAR && o.stars > 3 && Math.random() < UNLUCKY * 2 * (1 - luck), real = o.stars, done = quest(o); tasks(); streak = o.stars === 5 && !o.loi ? streak + 1 : 0; // phạm luật cũng đứt chuỗi, dù không ai thấy
 
  if (unfair) { o.stars = 1 + Math.random() * 3 | 0; o.why = 'xui'; }  // khách khó đoán: mất tiền, nhưng điểm và chuỗi tính theo sao thật vì không phải lỗi của mình
  const som = o.ride && o.g === 2 && o.t < o.par * .6;            // cậu sinh viên lúc nào cũng trễ học: tới sớm là chắc có tip
  const cuoc = Math.round(gia(o, o.dist, was) * o.stars / 5), dung = o.loi ? 0 : Math.max(1, Math.round(cuoc * DUNG)), pay = cuoc + dung + (o.extra || 0), e = verdict(o), lk = .6 + .8 * luck, tip = o.stars === 5 && (o.quen || som || Math.random() < TIP * lk) ? Math.max(5, Math.round((5 + (Math.random() * 5 | 0) * 5) * lk / 5) * 5) : 0; // may mắn: tip nhiều lần hơn, tip to hơn
  const diem = thi && real * 20 + (o.loi || o.va ? 0 : 30) + Math.max(0, Math.round(50 * (1 - o.t / o.par))); if (thi) thi.tong += diem;
  save.hoc = 1; trips++; rated += real; save.trips++; save.stars = [...save.stars, real].slice(-RECENT); earn(pay + tip);
  const n = { g: o.ride ? o.g : o.to, ...s, e, t: 4, hold: !o.ride && o.item }; // người nhận cầm hàng trên tay
  if (o.ride) {                                                   // khách xuống xe đứng trên vỉa hè (trong hẻm thì đứng cạnh xe), né chỗ xe đang đỗ
    if (s.hem) n.cx = s.x - .7;
    const k = s.side ? 'cy' : 'cx', d = n[k] - me[s.side ? 'y' : 'x']; if (Math.abs(d) < 1.3) n[k] += (d < 0 ? -1.3 : 1.3) - d;
  }
  npcs.push(n); const ke = real > 3 && chuyen(o); if (o.ride && (real === 5 || ke) && !fans.includes(o.g)) fans.push(o.g);
  newOrder(true); order.wait = idle(); if (order.tien) order.wait = Math.min(order.wait, 2.5); order.slow = order.wait > 10; review(o, n.g, e, pay, tip, [thi ? `Cuốc này ${diem} điểm.` : '', unfair ? 'Khách khó tính, không phải lỗi của xế. Không trừ điểm, chuỗi vẫn giữ!' : lost ? 'Mất chuỗi 5 sao!' : combo() > 1 ? `Chuỗi ${streak}: tiền x${String(combo()).replace('.', ',')}.` : '', dung ? `Đúng luật +${dung}k.` : `Phạm luật (${o.loi.toLowerCase()}): mất thưởng ${DUNG * 100}%.`, o.rush ? 'Hoả tốc x1,5.' : '', ngon() ? 'Giờ ngon +25%.' : '', (c => c > 1 ? `Cấp và xe +${Math.round((c - 1) * 100)}%.` : '')((1 + RANKS[was][3]) * (1 + so(me.k)[4])), o.extra ? `Tiện đường +${o.extra}k.` : '', ...done.map(t => `Xong nhiệm vụ: ${t} +${REWARD}k`)].filter(Boolean).join(' ')); if (ke) {
    const h = save.ch[o.g] = (save.ch[o.g] || 0) + 1; nhanTin(o.g, speak(ke[2], o.g), { moi: true });
    if (h > 3) { fans = fans.filter(f => f !== o.g); earn(QUA); note(QUA, 'Quà của ' + GUEST[o.g]); }
  }
  if (thi) return;
  { const d = save.dem, them = (k, ok) => { if (ok) d[k] = (d[k] || 0) + +ok; }; d.sach = o.loi ? 0 : (d.sach || 0) + 1; them('nuoc', monNuoc(o) && o.con >= 80); them('banh', monMong(o) && o.con >= 80); them('dem', night()); them('den', o.den); xetTT(); }
  standing(was); ghiCa();
}
// Lên cấp, tụt cấp, bị app cảnh cáo hay khoá tài khoản
function standing(was) {
  const now = rank(), avg = score(), enough = save.stars.length >= 5;
  if (enough && avg < BAN) {                                      // thua: làm lại từ Xế mới, tiền và xe vẫn giữ
    save.stars = []; save.trips = 0; save.warned = false; keep();
    over('Khoá tài khoản!'); return news('App khoá tài khoản', `Điểm còn ${avg.toFixed(1)}★, dưới ${BAN}★. Bạn phải làm lại từ Xế mới. Tiền và xe vẫn còn nguyên.`, 'lập tài khoản mới', 'bad');
  }
  if (enough && avg < WARN) { if (!save.warned) { save.warned = true; keep(); news('App cảnh cáo', `Điểm của bạn chỉ còn ${avg.toFixed(1)}★. Xuống dưới ${BAN}★ là bị khoá tài khoản.`, 'hứa chạy cẩn thận', 'bad'); } }
  else save.warned = false;
  if (now > was) news('Lên cấp!', `Bạn đã thành ${RANKS[now][0]}. Mỗi đơn được thưởng thêm ${RANKS[now][3] * 100}%, nhận được nhiều cuốc hơn, và có đơn xa hơn.`, 'chạy tiếp', 'good');
}
function news(title, text, button, sound) {                            // thông báo trên màn hình khoá của điện thoại
  $('news').classList.toggle('tot', sound === 'good'); $('khoaGio').textContent = hourAt(save.sky); $('khoaThu').textContent = THU[save.thu];
  nhanTin('app', title.replace(/!$/, '') + '. ' + text);
  paused = true; release(); keys.clear(); $('newsTitle').textContent = title; $('newsText').textContent = text; $('newsOk').textContent = 'Chạm màn hình để ' + button;
  const show = () => { $('news').showModal(); $('news').shown = performance.now(); snd(sound); };
  $('review').open ? $('review').addEventListener('close', show, { once: true }) : show(); // đang xem hộp hoàn thành đơn thì chờ đóng xong; game đứng yên từ lúc này
}
// Hộp đánh giá sau mỗi đơn: tự tắt sau 4 giây hoặc khi chạm vào, không dừng game
// Xưng hô theo thứ tự GUEST: khách tự xưng {t}, khách gọi tài xế {x}, tài xế tự xưng {d}, tài xế gọi khách {k}
const WORDS = [['chị', 'em', 'em', 'chị'], ['ngoại', 'con', 'con', 'ngoại'], ['em', 'anh', 'anh', 'chú'], ['tôi', 'bạn', 'em', 'anh'], ['em', 'anh', 'em', 'chị'], ['anh', 'chú', 'em', 'anh'], ['thầy', 'con', 'con', 'thầy'], ['anh', 'em', 'em', 'anh'], ['em', 'anh', 'em', 'chị'], ['em', 'anh', 'em', 'chị'], ['anh', 'em', 'em', 'anh'], ['chú', 'con', 'con', 'chú'], ['cô', 'em', 'em', 'cô'], ['chú', 'con', 'con', 'chú']];
// Xế nữ: chỉ những khách gọi hoặc nghe xưng theo nam mới cần dòng riêng
const WORDS_NU = { 2: ['em', 'chị', 'chị', 'chú'], 4: ['em', 'chị', 'chị', 'em'], 5: ['anh', 'em', 'em', 'anh'], 8: ['em', 'chị', 'chị', 'em'], 9: ['em', 'chị', 'chị', 'em'] };
const words = g => WHO[who].nu && WORDS_NU[g] || WORDS[g];
const yell = why => quip(CURSE[why]).replace('{o}', WHO[who].nu ? 'bà' : 'ông').replace('{n}', WHO[who].nu ? 'bà nội' : 'cha nội'); // người đi đường gọi xế
const speak = (s, g) => { s = s.replace(/\{([txdk])\}/g, (_, k) => words(g)['txdk'.indexOf(k)]); return s[0].toUpperCase() + s.slice(1); };
// Lời khách theo lý do trừ sao, bốc ngẫu nhiên một câu; hàng hỏng thì nói theo món (HURT), không có câu riêng thì dùng câu chung
const HURT = {
  'phở': ['Phở đổ hết nước, còn mỗi bánh!', 'Phở hay canh rau đây?', 'Nước lèo chảy ướt hết túi!'],
  'trà sữa': ['Trà sữa đổ hết, còn mỗi trân châu!', 'Ly bể nắp, dính tùm lum!', 'Uống bằng túi ni lông à?'],
  'bánh kem': ['Bánh kem nát bét rồi!', 'Sinh nhật mà bánh dập thế này!', 'Kem dính hết lên nắp hộp!'],
  'sách': ['Sách quăn hết góc rồi!', 'Sách mới mà như sách cũ!'],
  'quần áo': ['Áo mới mà lấm lem hết!', 'Túi rách, quần áo dính bụi!'],
  'matcha': ['Matcha đổ hết, xanh cả cái túi!', 'Ly matcha thành ly nước rửa rau!', 'Đổ hết rồi, uống không khí à?'],
  'bánh mì': ['Bánh mì dẹp lép như bánh tráng!', 'Pa tê văng hết ra ngoài rồi!', 'Bánh mì hay bánh mì ép đây?'],
  'cơm tấm': ['Sườn một nơi, cơm một nẻo!', 'Nước mắm đổ hết vô bịch chè rồi!', 'Cơm tấm hay cơm trộn đây?'],
  'ốc xào': ['Ốc bò hết ra ngoài rồi!', 'Còn mỗi vỏ với sả!', 'Nước xốt chảy từ đầu hẻm tới cuối hẻm!'],
  'cháo vịt': ['Cháo đổ hết, con vịt bơi đi đâu rồi?', 'Còn đúng một muỗng cháo!', 'Mở nắp ra là cháo với bịch làm một!'],
  'hoa hồng': ['Hoa vầy là vợ giận thêm một tuần!', 'Hoa hồng còn mỗi cái cọng!', 'Bó hoa hay bó rau đây?'],
  'kem trộn': ['Hũ kem nứt, trắng cả túi!', 'Kem chưa bôi mà túi trắng trước!', 'Kem trộn thành kem văng rồi!'],
};
const SAID = {
  'Trễ giờ': ['Đợi lâu quá trời!', 'Tưởng {x} đi lạc luôn rồi!', 'Chờ muốn mọc rễ!', 'Đi bộ còn nhanh hơn!'],
  'Khách bị ngã': ['Ngã đau quá, hết hồn!', 'Ê ẩm hết cả người!', 'Lần sau {t} đi xe buýt!', 'Trầy hết đầu gối rồi!'],
  'Hỏng hàng': ['Hàng móp hết rồi!', 'Hộp bẹp dí thế này!', 'Giao hàng hay đá bóng vậy?'],
  'Leo vỉa hè': ['Chạy xe hay chạy bộ trên vỉa hè vậy?', 'Xóc muốn rớt tim!', 'Suýt tông bà bán xôi!', 'Vỉa hè là của người đi bộ mà!'],
  'Chạy ngược chiều': ['Chạy ngược chiều, hết hồn!', 'Xe tải lao tới, {t} tưởng xong rồi!', 'Đường một chiều mà chạy hai chiều!', 'Chạy kiểu cá hồi bơi ngược dòng!'],
  'Không nhường người đi bộ': ['Người ta đang qua đường mà {x}!', 'Suýt quẹt người đi bộ, hết hồn!', 'Vạch trắng là để nhường đó {x}!'],
  'Chạy nhanh trước trường': ['Trường học mà chạy như đua!', 'Có con nít qua đường đó {x}!', 'Chậm thôi {x}, giờ tan trường mà!'],
  'Vượt đèn đỏ': ['Chạy như ăn cướp!', 'Vượt đèn đỏ, sợ quá!', 'Tim {t} rớt ngoài ngã tư rồi!', 'Đèn đỏ mà tưởng đèn xanh hả?'],
  'Đổ nước': ['Nước đổ hết phân nửa rồi!', 'Thắng gì mà gấp dữ {x}!', 'Túi ướt nhẹp hết trơn!'],
  'Móp hàng': ['Móp một góc rồi nè!', 'Đường xóc hay {x} chạy xóc vậy?', 'Méo xẹo hết trơn rồi!'],
  'Chạy nhanh quá': ['Chạy vầy ngoại lên huyết áp mất!', 'Ngoại đi khám chứ có đi đua đâu!', 'Tới sớm mà hồn ngoại chưa tới!'],
  khách: ['Chạy êm, đúng giờ!', 'Êm như ngồi ghế nhà!', 'Tài xế dễ thương quá!', 'Lần sau lại gọi {x} nhé!', 'Êm tới mức {t} ngủ quên luôn!', '5 sao, không nói nhiều!', 'Chưa kịp chán đã tới nơi!', 'Tóc {t} vẫn còn nguyên nếp!', 'Xế xịn nhất tuần này!', 'Đi với {x} yên tâm ghê!', 'Muốn cho 6 sao mà app không có!'],
  hàng: ['Giao nhanh, hàng nguyên vẹn!', 'Nhanh hơn cả người yêu cũ!', 'Đóng gói đẹp, giao lẹ!', 'Mười điểm không có nhưng!', 'Vừa đặt đã thấy tới cửa!', 'Hàng đẹp như trong hình!', 'Hộp không móp một góc!', 'Lần sau vẫn chọn {x} giao!', '{x} giao nhanh như chớp!', '5 sao cho {x}, khỏi nghĩ!'],
  'đồ uống': ['Đá còn nguyên, mát lạnh!', 'Không đổ giọt nào, giỏi ghê!', 'Đang khát mà {x} tới đúng lúc!', 'Ly còn đầy nguyên, nắp chưa bung!', 'Uống một hơi là tỉnh cả người!', 'Giao lẹ, đá chưa kịp tan!'],
  'đồ ăn': ['Còn nóng hổi, ngon quá!', 'Giao lẹ, chưa kịp đói!', 'Mở ra thơm nức mũi!', 'Đói xỉu mà {x} tới kịp!', 'Cứu đói cứu cả đời {t}!', 'Ngon một phần nhờ {x} giao êm!', 'Bụng {t} cảm ơn {x}!'],
};
// Lời khen 5 sao riêng của từng khách đi xe, theo thứ tự GUEST
const PRAISE = [
  ['Kịp giờ chấm công rồi!', 'Sếp chưa kịp gọi đã tới nơi!', 'Son phấn vẫn y nguyên, giỏi!'],
  ['Con chạy ngoan quá, ngoại ưng!', 'Ngoại cho thêm cái kẹo nè!', 'Lưng ngoại không đau chút nào!'],
  ['Kịp điểm danh rồi, cảm ơn {x}!', '{x} cứu em một môn rồi!', '{x} thạc sĩ có khác, chạy êm ghê!'],
  ['Tuyệt vời ông mặt trời!', 'Number one Việt Nam!', 'Tôi sống sót rồi, cảm ơn bạn!'],
  ['{x} chạy êm như bản ballad!', 'Đúng tông, đúng nhịp, 5 sao!', 'Tới kịp ca, em lên sân khấu liền!', 'Hôm nào ghé quán, em giảm giá phòng!', 'Tới nơi mà tóc em vẫn đẹp!'],
  ['{x} chạy êm tới tỉnh cả rượu!', 'Dô! 5 sao cho {x}!', 'Bữa nào anh mời, {x} nhớ tới nha!'],
  ['Thầy bấm quẻ rồi, con sắp giàu!', 'Xe con hợp mệnh thầy ghê!', 'Quẻ nói 5 sao thì là 5 sao!'],
  ['Em có tố chất triệu phú đấy!', 'Tư duy tích cực, chạy cũng tích cực!', 'Anh chấm em làm tuyến kim cương!'],
  ['Cả nhà ơi, xế này đỉnh quá!', 'Clip này lên xu hướng chắc luôn!', 'Em gắn thẻ {x} rồi đó nha!'],
  ['Chạy êm vầy khỏi cần em băng bó!', 'Huyết áp em ổn định suốt đường!', 'Em kê toa cho {x}: 5 sao, ngày ba lần!'],
  ['Chạy đúng beat luôn em ơi!', 'Vô ga mượt như chuyển bài!', 'Cho em một tràng pháo tay nào!'],
  ['Chạy đàng hoàng, chú mở cổng cho con hoài!', 'Đúng giờ, chú khỏi bị trừ lương!', 'Xe con chú giữ, khỏi lấy vé!'],
  ['Chạy đúng luật, cô cho mười điểm!', 'Biết nhường đường, hạnh kiểm tốt!', 'Cô sẽ kể về {x} trong giờ chào cờ!'],
  ['Chạy phẳng như tường chú tô!', 'Đồ nghề còn nguyên, giỏi!', 'Chắc tay như xây móng vậy đó!'],
];
// Lời khách khó đoán chê vô cớ, theo thứ tự GUEST từ REGULAR
const UNFAIR = [
  ['Tài xế không chịu dê khách!', 'Rủ song ca mà tài xế không chịu!', 'Em hát cả đường mà không ai vỗ tay!', 'Gió bay hết tóc mới làm!', 'Xe xóc quá, em hát lệch tông!', 'Tài xế không chịu đặt phòng ủng hộ em!'],
  ['Rủ nhậu mà {x} không chịu!', 'Mời một ly {x} cũng từ chối, chán!', 'Ơ, sao có hai {x} tài xế?', 'Anh bảo rẽ trái hồi nào... ợ!', 'Xe này không có mồi à?'],
  ['Thầy xem bói mà tài xế không tin!', 'Biển số xe không hợp mệnh thầy!', 'Hôm nay thầy bấm quẻ: chấm thấp!', 'Dừng xe sai hướng phong thủy!'],
  ['Rủ đi hội thảo mà tài xế không đi!', 'Em từ chối cơ hội triệu đô của anh!', 'Tài xế thiếu tư duy tích cực!', 'Không chịu làm tuyến dưới của anh!'],
  ['Nhờ quay clip mà tài xế quay ngón tay!', 'Tài xế không chịu bấm theo dõi!', 'Xe rung, hỏng cái live của em!', 'Tài xế không chịu nhảy trend!', 'Góc này lên hình xấu quá!'],
  ['Mạch tài xế đập nhanh, em không yên tâm!', 'Rủ đi chích ngừa mà tài xế bỏ chạy!', 'Tay lái chưa sát khuẩn!'],
  ['Kèn xe lệch tông, nghe khó chịu!', 'Xế không chịu quẩy theo nhạc!', 'Tiếng pô không có bass!'],
  ['Không xuất trình giấy tờ cho chú coi!', 'Tài xế đậu xe sai vạch!', 'Mũ này không đúng nội quy toà nhà!'],
  ['Cô hỏi bài mà tài xế không thuộc!', 'Chữ trên áo viết hoa sai chính tả!', 'Không giơ tay phát biểu mà nói hoài!'],
  ['Yên xe nghiêng hai li, chú đo rồi!', 'Xe rung, hồ chưa kịp khô!', 'Rủ phụ hồ mà tài xế không chịu!'],
];
// Thoại lúc ngồi xe: câu chung và câu riêng từng khách
const CHAT = ['Hôm nay trời đẹp thế nhờ!', 'Cũng vì miếng cơm manh áo thôi!', 'Đường này hôm qua còn đẹp mà!', 'Xăng lại lên giá rồi đấy!', 'Chạy xe lâu chưa {x}?', 'Trời này mà có ly trà đá...', '{x} có người yêu chưa đấy?', 'Hồi xưa chỗ này toàn ruộng!'];
const TALK = [
  ['Lương về chưa mà hết rồi!', 'Sếp mà gọi thì bảo đang kẹt xe!', 'Deadline dí còn hơn chó dí!'],
  ['Thằng Tí nhà ngoại cũng cỡ tuổi con!', 'Chạy từ từ thôi con!', 'Con ăn cơm chưa?'],
  ['Tối nay lại mì tôm!', 'Em ngủ có ba tiếng à!', 'Môn này học lại lần ba rồi!'],
  ['Ô mai gót, nhiều xe quá!', 'Tôi yêu phở!', 'Không cay, không cay... cay quá!'],
  ['Cái nghề này nó silver lắm!', 'Tối nay phòng VIP kín lịch rồi!', 'Khách hát dở mà em vẫn phải vỗ tay!', 'Bài này em hát ba chục lần một tối!', 'Hôm qua em hát được 100 điểm đó!', '{x} thích bài gì, tối ghé em mở cho!', 'Hát nhiều quá, giọng em khàn rồi!'],
  ['Một hai ba... dô!', 'Anh chưa say, đường nó say!', '{x} đừng nói vợ anh nhé!', 'Về nhà là anh ngủ chuồng gà!'],
  ['Thầy thấy số con vất vả!', 'Sắp có đèn đỏ, thầy linh lắm!', 'Mai con trúng... gió!', 'Năm nay sao chiếu bánh xe!'],
  ['Em có muốn tự do tài chính?', 'Chỉ cần rủ thêm hai người thôi!', 'Một tháng là mua được nhà!', 'Đây không phải đa cấp đâu!'],
  ['Cả nhà thả tim cho em nha!', 'Chốt đơn liền tay nào!', '{x} ơi, chào mọi người đi!', 'Đang có hai người xem live!'],
  ['Hôm nay em chích ba chục mũi!', '{x} nhớ uống đủ nước nha!', 'Nhìn {x} là biết thiếu ngủ rồi!'],
  ['Tai anh còn ù từ tối qua!', 'Drop nè, bám chắc nha em!', 'Đời là một bản remix em ơi!'],
  ['Chú gác cổng ba chục năm rồi đó!', 'Xe con có gửi vé chưa?', 'Chú nhớ mặt hết mọi người à nha!'],
  ['Qua cổng trường nhớ chạy chậm nha {x}!', 'Lớp cô có bốn chục đứa, bốn chục cái miệng!', 'Hồi nhỏ {x} có thuộc bảng cửu chương không?', 'Đi hàng đôi trên đường là cô nhắc liền đó!'],
  ['Nhà này chú xây nè, thấy đẹp không?', 'Nắng vầy hồ mau khô lắm con!', 'Xây tường phải thẳng, chạy xe cũng vậy!'],
];
// Thoại sau khi ngã hoặc nộp phạt: tài xế tự than; đang chở khách thì có lúc khách nói (câu sau cùng một nhóm)
const OUCH = {
  ngã: ['Xui thôi!', 'Nay bước chân trái ra đường rồi!', 'Của đi thay người!', 'Không sao, xe còn nổ máy!', 'Ai để cái đường ở đây vậy?', 'Đau mà phải tỏ ra mình ổn!', 'Mới rửa xe hôm qua xong!', 'Ngã ở đâu đứng dậy ở đó!', 'May quá, chưa ai quay clip!', 'Sáng nay quên thắp nhang rồi!'],
  'khách ngã': ['Về {t} mua bảo hiểm liền!', 'Kính {t} văng đâu rồi?', 'Cho {t} xuống đi bộ!', 'Nãy giờ {t} niệm Phật rồi đó!', '{t} có đặt gói cảm giác mạnh đâu?'],
  'xế ngã': ['{k} có sao không?', '{d} xin lỗi {k} nha!', '{k} bám chắc {d} nha!', '{d} lỡ tay, {k} bỏ qua cho {d}!'],
  phạt: ['Thôi, coi như đóng học phí!', 'Bay luôn tiền ăn sáng!', 'Xui thôi, chạy bù vậy!', 'Nay bước chân trái ra đường rồi!', 'Đèn đỏ mà cứ ngỡ đèn hồng!', 'Tháng này lại ăn mì tôm!', 'Ảnh đứng đó từ lúc nào vậy?', 'Tiền vào như nước nhỏ giọt!', 'Từ nay xin chừa!', 'Đi làm hay đi nộp phạt đây?'],
  'khách phạt': ['{t} không quen tài xế này nha!', 'Tiền phạt không tính vào cước nha!', '{t} nói rồi, từ từ thôi!', 'Lần đầu được xem lập biên bản!', 'Trễ giờ của {t} rồi!'],
  'xế phạt': ['{k} thông cảm, {d} nộp phạt chút!', '{k} đừng chấm 1 sao {d} nha!', '{d} xin lỗi, tại {d} vội quá!', 'Tháng này {d} chạy không công rồi!'],
};
// Thoại riêng ban đêm: câu chung, từng khách theo thứ tự GUEST, tài xế
const CHAT_DEM = ['Đêm mát ghê {x} ha!', 'Giờ này còn chạy hả {x}?', 'Đói bụng quá, có hàng nào mở không ta?', 'Phố đêm vắng thấy thương!', 'Nghe tiếng rao mà thèm!', 'Đèn đường sáng mà ví thì tối!'];
const TALK_DEM = [
  ['Tăng ca tới giờ này luôn đó!', 'Sếp về từ năm giờ, {t} thì chưa!', 'Mai tám giờ lại chấm công!'],
  ['Ngoại đi canh nồi bánh chưng về!', 'Khuya rồi, mặc áo ấm vô con!', 'Già rồi khó ngủ lắm con ơi!'],
  ['Mai thi mà giờ mới học!', 'Thư viện đóng cửa đuổi em về!', 'Khuya rồi còn ai bán mì không {x}?'],
  ['Phố đêm vui quá!', 'Tôi uống bia hơi, hơi nhiều!', 'Khách sạn tôi ở đâu rồi?'],
  ['Giờ này em mới vô ca!', 'Đêm nay kín phòng, hát tới sáng!', 'Khách hát một bài mười lần luôn!', 'Tan ca là em đi ăn cháo liền!'],
  ['Tăng hai xong rồi, tăng ba đi {x}!', 'Vợ anh khoá cửa rồi!', 'Trăng hôm nay có hai cái hả {x}?', 'Anh uống có một... thùng thôi!'],
  ['Đêm nay thầy thấy có bóng... đèn!', 'Giờ Tý đừng quay đầu lại nha con!', 'Thầy đi cúng về, còn miếng xôi nè!'],
  ['Triệu phú không ngủ trước nửa đêm!', 'Người ta ngủ, mình gọi khách!', 'Hội thảo đêm nay cháy vé luôn!'],
  ['Live đêm mới đông người xem!', 'Mắt thâm rồi, bật filter lên!', 'Cả nhà ngủ chưa, chưa thì thả tim!'],
  ['Trực đêm mà ai cũng hỏi sao em còn thức!', 'Đêm nay em trực, đừng ai té xe nha!', 'Cà phê là thuốc của em đó!'],
  ['Đêm mới là ban ngày của anh!', 'Tối nay sàn cháy luôn em ơi!', 'Tới khúc này phải nhỏ nhạc, dân ngủ!'],
  ['Ca đêm có chú với con mèo thôi!', 'Hai giờ sáng nghe tiếng dép, sợ lắm con!', 'Chú không ngủ gật đâu, chú nhắm mắt suy nghĩ!'],
  ['Khuya rồi mà cô còn ba chục bài chấm!', 'Mai cô có tiết đầu, chạy êm nha {x}!', 'Giờ này tụi nhỏ ngủ hết rồi!'],
  ['Đổ bê tông tới giờ này mới xong!', 'Lưng chú kêu răng rắc rồi con!', 'Về làm tô mì rồi ngủ thôi!'],
];
const DRIVER_DEM = ['Đêm hôm {k} đi đâu đó?', '{d} chạy ca đêm, tỉnh như sáo!', 'Đường vắng, {d} chạy vẫn từ từ nha!', 'Xong cuốc này {d} làm dĩa cơm tấm!'];
// Tài xế bắt chuyện với khách
const DRIVER = ['{k} ngồi chắc chưa?', '{k} cho {d} xin 5 sao nha!', '{d} chạy êm không {k}?', 'Nay {d} mới chạy cuốc đầu!', '{k} đi đâu mà vui thế?', '{d} chạy từ sáng giờ chưa ăn gì!'];
// Riêng chở sinh viên thì tài xế hay kể chuyện ngày xưa
const YAWN = ['Oáp…', 'Oáp… mắt díp lại rồi!', 'Thèm cái gối quá…', 'Oáp… ráng nốt rồi ngủ!'];
const BRAG = ['Xưa {d} thạc sĩ Bách Khoa!', 'Hồi đó {d} thủ khoa đầu vào đấy!', 'Ráng học đi {k}, đừng như {d}!', 'Môn đó {d} qua ngay lần đầu!', 'Bằng của {d} giờ lót cốp xe!'];
const grumble = k => {                                           // đang chở khách: khách nói một nửa, còn lại tài xế nói với khách hoặc tự than
  const r = order.on && order.ride ? Math.random() : 1; order.face = null;
  order.talk = { s: speak(quip(OUCH[(r < .5 ? 'khách ' : r < .85 ? 'xế ' : '') + k]), order.g), t: 3.6 };
};
// Câu chốt sau lời chê khi được 3 sao trở xuống, n là số sao
const PUNCH = {
  'Khách bị ngã': n => [`Khách không sao, xế ${n} sao!`, `Khách thấy sao, xế còn ${n} sao!`, 'Khách còn nguyên, sao thì rụng!'],
  'Hỏng hàng': n => [`Hàng có sao, nên xế ${n} sao!`, `Hàng đi đường hàng, sao còn ${n}!`, 'Hàng rơi, sao cũng rơi!'],
  chung: n => [`Khách không sao, xế ${n} sao!`, `${n} sao là còn thương đó!`, 'Sao trên trời nhiều, sao này thì ít!', 'Sao rơi rồi, ước gì đi xế!', `Tặng ${n} sao về làm kỷ niệm!`],
};
const any = list => list[Math.random() * list.length | 0];
// Bốc câu thoại: né 12 câu vừa nói; nhóm nào nói hết rồi thì lấy câu lâu nhất chưa nhắc lại
let heard = [];                                                   // cũ trước, mới sau
const quip = list => { const f = list.filter(l => !heard.includes(l)), l = f.length ? any(f) : list.reduce((a, b) => heard.indexOf(b) < heard.indexOf(a) ? b : a); heard = [...heard.filter(o => o !== l), l].slice(-12); return l; };
// Lời khen 5 sao riêng của từng món, bốc xen với câu chung
const TASTY = {
  'phở': ['Nước lèo còn bốc khói!', 'Nước để riêng, bánh không nở, chuẩn!', 'Không đổ giọt nước lèo nào!', 'Húp một miếng là tỉnh cả người!'],
  'trà sữa': ['Trân châu còn dai, đá chưa tan!', 'Trà sữa mát lạnh, lắc đều sẵn luôn!', 'Đúng 50% đường, 100% đúng giờ!', 'Mai {t} giảm cân, hôm nay uống đã!'],
  'bánh kem': ['Bánh còn nguyên bông kem, đẹp quá!', 'Kem không lệch một miếng!', 'Kịp giờ thổi nến rồi, cảm ơn {x}!', 'Chữ trên bánh còn nguyên, khéo ghê!'],
  'matcha': ['Matcha còn mát lạnh, đá chưa tan!', 'Xanh mướt, uống vô tỉnh cả người!', 'Ly matcha đứng thẳng như chưa từng đi xe!', 'Có matcha là chiều nay chạy deadline nổi rồi!'],
  'bánh mì': ['Bánh mì còn giòn rụm!', 'Pa tê, chả lụa nguyên vẹn, ngon!', 'Vỏ giòn, ruột nóng, đúng chuẩn!', 'Bánh mì tới lúc bụng vừa kêu!'],
  'cơm tấm': ['Sườn còn xèo xèo, thơm quá!', 'Trứng ốp la còn nguyên lòng đào!', 'Đêm hôm có dĩa cơm tấm, sống lại rồi!'],
  'ốc xào': ['Ốc nóng hổi, sả thơm nức mũi!', 'Húp nước xốt mà quên giận {x}!', 'Có ốc rồi, gọi bạn qua lẹ!'],
  'cháo vịt': ['Cháo còn bốc khói, giải rượu ngon lành!', 'Khuya có tô cháo, ấm cả bụng!', 'Không đổ giọt nào, gỏi vịt cũng còn nguyên!'],
  'hoa hồng': ['Hoa còn tươi, thôi tha cho ảnh lần này!', 'Đẹp quá, hết giận rồi nha!', 'Hoa thì đẹp, mà ảnh lại làm gì có lỗi vậy?'],
  'kem trộn': ['Hũ kem nguyên vẹn, trắng tinh!', 'Kem tới rồi, mai đi làm trắng sáng!', 'Giao nhanh, da {t} chưa kịp đen thêm!', 'Hũ kem chắc nịch, không móp nắp!'],
};
const remark = o => speak(quip(o.why === 'xui' ? UNFAIR[o.g - REGULAR] : o.why === 'Hỏng hàng' && HURT[o.item] || SAID[o.why] || o.ride && Math.random() < .5 && PRAISE[o.g] || !o.ride && Math.random() < .5 && TASTY[o.item] || SAID[o.ride ? 'khách' : /trà sữa|matcha/.test(o.item) ? 'đồ uống' : /phở|bánh mì|cơm tấm|ốc|cháo/.test(o.item) ? 'đồ ăn' : 'hàng']), o.ride ? o.g : o.to);
const hideReview = () => $('review').open && $('review').close();
function review(o, g, e, pay, tip, extra) {
  const c = $('reviewPic').getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 144, 96); // vẽ gấp đôi cho hình to vẫn nét
  if (!o.ride) c.drawImage(goods, GOODS.indexOf(o.item) * 256, o.why === 'Hỏng hàng' ? 256 : 0, 256, 256, 24, 0, 96, 96); // cuốc hàng: chỉ hình món, hỏng thì hình đổ
  else if (faces && g * 256 < faces.height) c.drawImage(faces, FACE.indexOf(e) % 4 * 256, g * 256, 256, 256, 24, 0, 96, 96); // cuốc khách: chân dung lớn, nét mặt theo đánh giá
  else c.drawImage(guests, 7 * CELL + 54, g * CELL + 56, 84, 84, 24, 0, 96, 96);   // chân dung chưa tải xong
  // ghi rõ món vừa giao, vì thanh nhiệm vụ đã nhảy sang đơn mới
  const what = o.ride ? `Chở ${GUEST[g]}` : `Giao ${o.item} cho ${GUEST[g]}`; $('reviewWho').textContent = what; $('reviewStars').textContent = '★'.repeat(o.stars) + '☆'.repeat(5 - o.stars); $('reviewStars').setAttribute('aria-label', o.stars + ' sao');
  $('reviewExtra').textContent = extra;
  $('reviewText').textContent = remark(o) + (o.stars < 4 ? ' ' + quip((PUNCH[o.why] || PUNCH.chung)(o.stars)) : ''); $('reviewTip').textContent = tip ? `Tip +${vnd(tip)}` : ''; $('reviewPay').textContent = '+' + vnd(pay);
  note(pay + tip, what, { stars: o.stars, why: o.stars === 5 ? '' : o.why === 'xui' ? 'Khách khó tính' : o.why, tip, said: $('reviewText').textContent }); nhanTin(g, $('reviewText').textContent, { sao: o.stars });
  snd(o.stars === 5 ? 'good' : o.stars === 4 ? 'okay' : 'bad'); $('review').classList.toggle('bad', o.stars < 4); $('msg').classList.remove('on'); msgT = 0;
  $('review').open || $('review').show(); $('review').shown = performance.now(); // đánh giá là một kiểu nội dung của thẻ đơn, nên khung tự phóng ra rồi thu về; chạm đâu cũng tắt
}
const moiDon = () => order.moi > 0 && !order.on && !(order.wait > 0), chuaNhan = () => order.wait > 0 || moiDon(); // đang mời; chưa có cuốc nào để chạy
const nhanDon = () => { order.moi = 0; snd('pick'); say('Nhận đơn! Coi điện thoại chỉ đường'); };
function updateOrder(dt) {
  for (const n of npcs) n.t -= dt; npcs = npcs.filter(n => n.t > 0 || inView(n.cx, n.cy)); // xong việc thì đứng đó tới khi mình đi khuất
  const o = order; if (o.tat) return; // tắt app đi dạo
  if (o.wait > 0) { o.cho = (o.cho || 0) + dt; if (!(o.wait = Math.max(o.wait - dt, $('review').open ? .01 : 0))) { // đang xem đánh giá thì đơn mới chờ thẻ trống
    snd('pick'); buzz([60, 60, 60]); say(o.quen ? 'Khách quen gọi lại!' : o.tien ? 'Tiện đường! Đón nhanh +' + EXTRA_TIEN + 'k' : o.ride ? 'Có khách mới!' : 'Có đơn hàng mới!'); } return; }
  if (moiDon()) { if ((o.moi -= dt) <= 0) nhanDon(); return; }
  o.t += dt; if (o.tien && !o.on && o.t > TIEN) o.tien = false;
  if (o.face && (o.face.t -= dt) <= 0) o.face = null;
  if (o.talk && msgT <= 0 && (o.talk.t -= dt) <= 0) o.talk = null; // nhãn lớn đang hiện thì lời khách chờ, khỏi đè nhau
  for (const k of [1, 1.75, 2.5]) if (o.on && o.t > o.par * k && o.t - dt <= o.par * k) { lose(1, 'Trễ giờ'); react(k > 1 ? '😡' : '😤'); say('Trễ giờ! −1 sao'); snd('late'); } // trễ càng lâu càng mất sao
  if (o.on && !o.ke && !o.talk && !me.down && chuyen(o) && o.t > o.par * .3) { o.ke = true; o.chat = 6; o.talk = { s: speak(chuyen(o)[1], o.g), t: 4 }; }
  if (!me.down && (o.chat -= dt) < 0) { o.chat = 5 + Math.random() * 4; if (o.face || o.talk) ; else if (o.on && o.ride && Math.random() < .65) { const r = Math.random(); o.talk = { s: speak(quip(r < .5 ? (night() && Math.random() < .7 ? TALK_DEM : TALK)[o.g] : r < .75 ? night() ? CHAT_DEM : CHAT : o.g === 2 && r < .92 ? BRAG : night() ? DRIVER_DEM : DRIVER), o.g), t: 3.4 }; } else react(o.t > o.par - 6 ? '⏰' : me.v < 1 ? '🥱' : me.v > 8 && Math.random() < .5 ? '😆' : FACES[Math.random() * FACES.length | 0]); }
  if (me.down || Math.hypot(me.x - goal.x, me.y - goal.y) > 1.6) return;
  if (me.v < 3.5) arrive(); else if (msgT <= 0) say(o.on ? 'Dừng lại để trả!' : 'Dừng lại để đón!');
}
// Ca đang chạy dở: ghi lại sau mỗi lần đón, trả, mỗi 10 giây và khi rời trang, để tải lại trang thì chạy tiếp. Đang bị CSGT giữ thì vào lại vẫn phải nộp phạt
const DO = 10; let doT = DO;
const ghiCa = () => {
  if (!playing || thi || $('ca').open) return; const bat = caught?.why || me.ticket?.[2];
  save.dang = { pho: PY, money, gross, trips, rated, streak, fans, boQua, loiCa, shift, rainT, luck, order: { ...order, face: null, talk: null }, goal, who, k: me.k, x: me.x, y: me.y, h: me.h, bat }; doT = DO; keep();
};
addEventListener('pagehide', ghiCa); document.addEventListener('visibilitychange', () => { if (document.hidden) { ghiCa(); release(); } });
const caDo = () => save.dang.pho === PY && save.dang.order && save.dang.goal && save.owned.includes(save.dang.k) && ![save.dang, save.dang.goal, save.dang.order.tra].some(p => p && (quaBo(p.y) || trongCV(p.x, p.y))); // ca cũ đứng ngay chỗ nay là công viên thì bỏ
function chayTiep() {
  const d = save.dang; who = mod(d.who, WHO.length); pick = d.k; reset(d);
  ({ money, gross, trips, rated, streak, fans, boQua, loiCa, shift, rainT, luck, order, goal } = d);
  wet = +(shift === 1); order.seen ||= []; if (d.bat in PHAT) caught = { why: d.bat, cop: null, t: 1, late: 0, v: 0 };
}
function reset(d) {
  me = { ...(d ? doLe(d.x, d.y, d.h) : doLe(12, 3.75, Math.PI / 4)), v: 0, k: pick, hurt: d ? 1.5 : 0, down: 0 }; bits = [];
  luck = .35 + Math.random() * .65;    // ít khi vào ca đã xui tận mạng
  luckT = 4; cops.clear();                // may mắn: xui thì hay bị bom, gặp khách khó tính và CSGT; đổi dần trong ca
  shift = Math.random() < .5 ? 0 : night() && save.sky < DAWN || Math.random() < .5 ? 1 : 2;  // 0 thường, 1 mưa, 2 giờ cao điểm (chỉ ban ngày, tính từ 5 giờ sáng)
  rainT = 40 + Math.random() * 80; wet = shift === 1 ? 1 : 0;   // mưa tạnh giữa ca sau 40-120 giây
  cars = []; for (let i = 0; i < (shift === 2 ? 32 : 22); i++) { const c = { id: i }; cars.push(c); spawn(c, true); }
  peds = []; for (let i = 0; i < (shift === 2 ? 18 : 14); i++) peds.push(spawnPed({}, true)); for (let i = 0; i < 5; i++) peds.push(spawnPed({ pet: 1 }, true)); caught = guard = null;
  if (!d) sangNgay(); npcs = []; money = gross = trips = loiCa = 0; fans = doDang(); rated = streak = boQua = 0; newOrder(); order.wait = Math.min(idle(), 6); /* vào ca phải chờ vài giây mới có đơn */ stick.on = false; keys.clear();
  tasks();
}

// Mảnh bay: k = cột trong hieu_ung.webp, z = độ cao; vz có thì rơi và nảy, không có thì phình ra rồi tan
function toss(k, x, y, h, v, vz, life, size) {
  const [vx, vy] = step(h, v); bits.push({ k, x, y, vx, vy, z: vz ? 45 : 22, vz, a: 0, spin: vz ? 9 + Math.random() * 6 : 0, life, t: 0, size });
}
// Khói bụi sau xe: càng nhanh càng dày, lên vỉa hè thì mù hơn
function trail(b, dt) {
  b.roll = ((b.roll || 0) + Math.min(b.v * 4.6, 40) * dt) % (Math.PI * 2);  // bánh quay theo tốc độ
  if (b === me) { const lech = Math.atan2(Math.sin(b.h - (b.hv ?? b.h)), Math.cos(b.h - (b.hv ?? b.h))); b.hv = b.h - lech * Math.exp(-8 * dt); } // hv: hướng của hình, xoay theo tay lái từ từ để thấy đủ các góc giữa
  const dh = Math.atan2(Math.sin(b.h - (b.oh ?? b.h)), Math.cos(b.h - (b.oh ?? b.h))) / Math.max(dt, .001); b.oh = b.h; // đang rẽ thì bánh trước bẻ theo
  b.steer = (b.steer || 0) + (Math.max(-.6, Math.min(.6, dh * .3 + (b.auto ? Math.sin(b.h - b.L.h) * .8 : 0))) - (b.steer || 0)) * Math.min(1, 9 * dt);
  if (Math.abs(b.steer) > .25) { b.sign = Math.sign(b.steer); b.signT = .9; } else b.signT = (b.signT || 0) - dt;
  if (b.v < 2 || b.down || (b.puff = (b.puff || 0) - dt * b.v) > 0) return;
  b.puff = b === me ? .7 : 1.8;
  const [dx, dy] = step(b.h, -.85), dirt = !onRoad(b.x, b.y);
  toss(DUST, b.x + dx, b.y + dy, b.h + Math.PI + (Math.random() - .5), .5, 0, .65, (b === me ? 20 + b.v * 1.6 : 20) * (dirt ? 1.5 : 1));
  const p = bits[bits.length - 1]; p.z = 4; p.fade = dirt ? .9 : b === me ? .55 : .35;
}
// Xe rệu rã nhả khói đều, vừa giật thì đậm hơn; khói bốc lên, nở to rồi tan
function smoke(dt) {
  me.khoi = Math.max(0, (me.khoi || 0) - dt); me.khoiT = (me.khoiT || 0) - dt; if (doXe(me.k).hao <= REU || me.down || me.khoiT > 0) return;
  const dam = me.khoi > 0, [dx, dy] = step(me.h, -.7), q = Math.sin((me.khoiN = (me.khoiN || 0) + 1) * 2.4), [vx, vy] = step(me.h + Math.PI + q * .7, .35); me.khoiT = dam ? .13 : .32;
  bits.push({ k: SMOKE, x: me.x + dx, y: me.y + dy, vx, vy, z: 14, vz: 46 + q * 10, a: 0, spin: 0, life: dam ? 1.7 : 1.3, t: 0, size: dam ? 84 : 52, fade: dam ? .75 : .5 });
}
// Người bị đâm cũng ngã: b.fall đếm lùi, (b.fx, b.fy) là chỗ người đó văng tới; hết giờ thì đứng dậy đi tiếp
function knock(b) {
  b.fall = DOWN + .6; b.v = 0; b.near = false; b.fh = Math.atan2((b.x + b.y) - (me.x + me.y), (b.x - b.y) - (me.x - me.y)); b.fx = b.x; b.fy = b.y;
  if (b.L) { const [x, y] = step(b.fh, .7); if (!blocked(b.x + x, b.y + y)) { b.x += x; b.y += y; } b.fh = me.h + (Math.sin(b.fh - me.h) < 0 ? -1.7 : 1.7); } // xe bị hất ra, người văng sang bên
  else if (b.L && b.k === 7 && !b.cop) for (let i = 0; i < 2; i++) toss(PARCEL, b.x, b.y, b.fh + i * 2 - 1, 2.2, 210, DOWN, 40); // xe chở hàng thì rơi hàng
}
const onCross = c => { const i = near(0, c.x), j = near(1, c.y); return Math.abs(c.x - mid(0, i)) < wide(0, i) / 2 && Math.abs(c.y - mid(1, j)) < wide(1, j) / 2; };
function lying(b, dt) {
  if (!(b.fall > 0)) return false;
  if (DOWN + .6 - b.fall < .5 && b.L) { const [x, y] = step(b.fh, 4 * dt); if (!blocked(b.fx + x, b.fy + y)) { b.fx += x; b.fy += y; } }
  if ((b.fall -= dt) <= 0) { b.fall = 0; b.mad = -4; if (!b.pet) swear(b, b.L ? 'ngã' : 'ngã bộ'); }
  return true;
}
const copSees = (i, j) => cars.some(o => o.cop && Math.hypot(o.x - me.x, o.y - me.y) < 9) || hasCop(i, j) && Math.hypot(mid(0, i) - me.x, mid(1, j) - me.y) < 9;
// Bị thổi còi: CSGT gần nhất tới tận nơi lập biên bản. cop là xe tuần tra (chạy tới) hoặc guard, người đứng ngã tư (đi bộ tới, xong thì đi về chốt)
const chot = (i, j) => [start(0, i) - 1.5, start(1, j) - .4];
function bust(i, j, why, acc) {                                // acc: tai nạn vừa gây ra [tranh, tiền đền, đâm ai], gộp chung vào biên bản
  const far = o => Math.hypot(o.x - me.x, o.y - me.y), bike = cars.filter(o => o.cop && far(o) < 9).sort((a, b) => far(a) - far(b))[0];
  let cop = bike || null;
  if (hasCop(i, j)) { const [x, y] = chot(i, j), g = guard && guard.i === i && guard.j === j ? guard : { i, j, x, y, gait: 0, dx: 1, dy: 0 }; if (!bike || far(g) < far(bike)) cop = guard = g; }
  caught = { t: .6, why, acc, cop, late: 0, v: cop ? Math.max(cop.L ? 5 : 3.4, far(cop) / 2) : 0 }; // xa thì đi nhanh hơn, khoảng 2 giây là tới
  say('Tuýt! ' + why + '!'); snd('whistle'); buzz([80, 60, 80]);
}
// Đưa CSGT tới gần (x, y), còn cách gap thì dừng và trả về true. Đường thẳng vướng nhà thì vòng qua giữa ngã tư
function goTo(o, x, y, gap, v, dt) {
  if (o.fall > 0) return false;
  const d = Math.hypot(x - o.x, y - o.y); if (d <= gap) { o.v = 0; return true; }
  let tx = x, ty = y; for (let q = 1; q < 10; q++) if (blocked(o.x + (x - o.x) * q / 10, o.y + (y - o.y) * q / 10)) { tx = mid(0, near(0, o.x)); ty = mid(1, near(1, o.y)); break; }
  const w = Math.hypot(tx - o.x, ty - o.y), go = Math.min(v * dt, w); if (w < .05) return false;
  o.dx = (tx - o.x) / w; o.dy = (ty - o.y) / w; o.x += o.dx * go; o.y += o.dy * go; o.v = v;
  if (o.L) o.h = turn(o.h, Math.atan2(o.dy, o.dx) + Math.PI / 4, 7 * dt); else o.gait = (o.gait + go * 3.2) % 6; // 6 khung là hai bước, khoảng 1,9 ô
  return false;
}
// Xe trước xe sau khi vẽ: ô tô dài nên không so tâm được, xe chạy cạnh hông thì bên nào gần mắt hơn nằm trên
function lopXe() {
  const ds = [...cars, ...(playing ? [me] : [])].filter(c => !(c.fall > 0) && !(c === me && me.down)), m = new Map(ds.map(c => [c, c.x + c.y])), oto = [];
  for (const c of [...ds.filter(c => c.auto && c !== me), ...ds.filter(c => !c.auto || c === me)]) {
    const to = c !== me && c.auto;
    for (const o of oto) { const ax = o.L.ax, doc = Math.abs(ax ? c.y - o.y : c.x - o.x), n = ax ? c.x - o.x : c.y - o.y; if (doc < 1.3 * long(o) + (to ? 1.3 * long(c) : .8) && Math.abs(n) > .5 && Math.abs(n) < 2.6) m.set(c, n > 0 ? Math.max(m.get(c), m.get(o) + .01) : Math.min(m.get(c), m.get(o) - .01)); }
    if (to) oto.push(c);
  }
  return m;
}
// Khoảng cách từ mình tới xe: ô tô tính tới thân xe chứ không phải tới tâm
const distTo = c => {
  const a = Math.abs(c.L?.ax ? c.y - me.y : c.x - me.x), b = Math.abs(c.L?.ax ? c.x - me.x : c.y - me.y);
  return c.auto ? Math.hypot(Math.max(0, a - 1.3 * long(c)), Math.max(0, b - .35 * long(c))) : Math.hypot(a, b);
};
// Chạm thật: mình là hai chấm trước sau dọc thân xe, nên lách ngang sát sườn thì qua, đâm đầu mới dính
const cham = c => [-.22, .22].some(d => {
  const [dx, dy] = step(me.h, d), a = c.x - me.x - dx, b = c.y - me.y - dy; if (!c.L) return Math.hypot(a, b) < .32;       // người đi bộ, chó mèo
  if (c.auto) { const u = Math.abs(c.L.ax ? b : a), v = Math.abs(c.L.ax ? a : b); return Math.hypot(Math.max(0, u - 1.3 * long(c)), Math.max(0, v - .35 * long(c))) < .22; }
  return [-.22, .22].some(e => { const [ex, ey] = step(c.h, e); return Math.hypot(a + ex, b + ey) < .32; });
});
// Tranh ngã xe: tranh_nga.webp, 6 ô một hàng, mỗi ô 420x350. Thứ tự: 4 chó mèo, 8 người đi bộ, 12 xe máy (cùng số với hình trong game), CSGT, 9 loại ô tô, rồi 3 tranh bị người khác tông
const NW = 420, NH = 350, NGA = [
  ['Dép này của tao rồi nha!', 'Chó cười, xế khóc.', 'Gâu! Đi đứng gì kỳ vậy?'],
  ['Khách ghé nhà mà không báo!', 'Chuồng này một chỗ thôi nha!', 'Dép thơm ghê!'],
  ['Boss đang nghỉ, đừng làm ồn.', 'Mèo có chín mạng, xế có một.', 'Con sen nào đây?'],
  ['Ồn ào quá, trẫm đang ngủ.', 'Tam thể may mắn, xế thì không.', 'Thùng này của trẫm!'],
  ['Bán xoài chứ có bán đường đâu!', 'Đè dập hết xoài của tôi rồi!', 'Mua hết gánh này giùm đi!'],
  ['Ly trà sữa mới uống một hớp!', 'Trân châu full đầu.', 'Trả tui ly trà sữa…'],
  ['Quay clip rồi nha, lên xu hướng chắc!', 'Hoa giấy đẹp mà gai lắm đó!', 'Cả trường sắp biết rồi!'],
  ['Hành lá cũng là vũ khí nha con!', 'Trứng này để tối chiên đó!', 'Đi chợ mà cũng không yên!'],
  ['Cố lên, dậy tập với chú nào!', 'Té đẹp đó, tám điểm!', 'Khởi động chưa mà chạy ghê vậy?'],
  ['Mới quét xong đó trời!', 'Rác này không tái chế được.', 'Lại phải quét từ đầu…'],
  ['Hả? Có ai gọi hả?', 'Nhạc hay quá, không nghe gì.', 'Đoạn điệp khúc nè!'],
  ['Xui xong là hên, mua vé đi!', 'Chiều nay xổ, làm tờ không?', 'Té ngay chú bán vé, điềm đó!'],
  ['Cái mông tôi…', 'Lốp cũ êm hơn tưởng tượng.', 'Đang chạy ngon mà!'],
  ['Tại anh hết đó!', 'Hẹn hò kiểu gì vậy trời?', 'Thôi, em đi bộ về!'],
  ['Té thì té, son phải đẹp.', 'Sale mà cũng bị tông!', 'Khoan, để dặm lại lớp son.'],
  ['Hợp đồng tiền tỉ của tôi!', 'Alo, dời cuộc họp giùm!', 'Giấy tờ bay như tiền lương.'],
  ['Thấy chim bay vòng vòng không?', 'Hai mình quen nhau bao lâu rồi?', 'Trời xoay hay mình xoay?'],
  ['Mới sơn xe hôm qua!', 'Hết đẹp trai luôn!', 'Đường này tui chạy trước!'],
  ['Em ơi, tỉnh lại đi em!', 'Bình xăng này là cả tuổi trẻ.', 'Xe ơi đừng bỏ anh…'],
  ['Hàng dễ vỡ… vỡ rồi.', 'Thùng nào là của khách VIP vậy trời?', 'Đếm lại từ đầu. Một, hai…'],
  ['Ba mươi năm chạy xe, lần đầu thấy.', 'Trẻ mà chạy ẩu quá con.', 'Uống trà đá cho tỉnh đi con.'],
  ['Hoa này tặng người ta chứ bộ!', 'Chết vì hoa, cũng thơm.', 'Đền tôi trăm bông hồng!'],
  ['Đồng nghiệp với nhau mà!', 'Mì nay topping hơi lạ.', 'Đơn này ai chịu một sao?'],
  ['Con thấy chưa, chạy ẩu là vậy đó!', 'Con: Làm lại đi chú!', 'Gấu bông cứu một mạng.'],
  ['Đâm đâu không đâm…', 'Mũ lệch chứ biên bản không lệch.', 'Xui này phải có hoá đơn.'],
  ['Đồng hồ vẫn chạy nha!', 'Chờ xíu, tính tiền móp đã.', 'Khách đâu không thấy, thấy xế.'],
  ['Gương của em!', 'Mới lấy bằng hôm qua…', 'Xe này đặt tên rồi đó!'],
  ['Cả nhà cùng xem!', 'Ba ơi, chú kia bay kìa!', 'Đi du lịch mà có tiết mục luôn.'],
  ['Dưa ơi là dưa!', 'Dưa không ngọt, xế đỏ mặt.', 'Bán một tặng một xế.'],
  ['Ủa, có gì chạm xe hả?', 'Xe chú không sao, xe con hơi sao.', 'Đàn xếp này bao nhiêu?'],
  ['Tối nay canh bắp cải.', 'Rau sạch, đường thì không.', 'Gà: Ai cho đậu ở đây?'],
  ['Êm quá, nằm thêm chút.', 'Test nệm miễn phí.', 'Ngã đúng chỗ thật!'],
  ['Xước một li, khóc một dặm.', 'Xe này còn trả góp 5 năm!', 'Ca pô ơi là ca pô!'],
  ['Đen mà cũng thấy xước!', 'Độ hết mấy chục triệu đó!', 'Lau hoài không hết…'],
  ['Đau thì có, tiền cũng có!', 'Đứng yên mà cũng có thu nhập.', 'Nằm im, để đếm tiền đã.'],
  ['Em xin lỗi, em đạp nhầm ga!', 'Đi siêu thị khỏi cần xe đẩy.', 'Có tiền là hết đau liền.'],
  ['Đang rep tin nhắn, thông cảm!', 'Tin nhắn quan trọng hơn mạng xế.', 'Nhìn đường giùm cái!'], , , , , , // 37-41 là chỗ hình CSGT trong tấm tranh
  ['Con méc cô giáo đó!', 'Rớt mất ba viên kẹo rồi!', 'Chim tha kẹo của con kìa!'],
  ['Cà rem lạnh, xế nóng.', 'Đền tui hai chục cây!', 'Nón này giờ vị dâu.'],
  ['Chú ơi, trường con chạy ba chục thôi!', 'Con nhường rồi mà chú…', 'Bài kiểm tra con bay mất rồi!'],
  ['Rớt hết hoa của em rồi!', 'Anh ơi, học trò còn biết nhường đường.', 'Áo dài còn trắng tinh, hên ghê!'],
  ['Khoan, để em tháo tai nghe.', 'Xe điện êm quá, anh không nghe hả?', 'Đội mũ là còn giỡn được đó anh!'],
  ['Mới uống có một hớp à!', 'Nón đội đủ hai đứa nha chú!', 'Còn mỗi cái ống hút nè chú!'],
  ['Khỏi gọi, tụi anh có mặt sẵn rồi!', 'Xe điện êm quá, em không nghe hả?', 'Đụng ai không đụng…'],
  ['Đèn chớp vậy mà không thấy hả em?', 'Đứng yên đó, để anh soi cái đã.', 'Trầy có chút xíu mà anh xót!'],
  ['Ghế này mới dọn ngoài vỉa hè đó!', 'Dọn lề đường, dọn luôn cả em.', 'Xếp ghế lại giùm chú cái coi!']];
const BIBI = 34, COPPED = 24, TRE = 42, nga = k => [k % PANES % 6 * NW, (k % PANES / 6 | 0) * NH, NW, NH];
// Đâm phải c thì xem tranh nào
const XE_MOI = TRE + 6, PANES = XE_MOI + 3, picOf = c => c.pet ? c.k : c.cop ? COPPED : c.auto ? (c.auto > 9 ? XE_MOI - 10 : COPPED) + c.auto : (c.L ? c.k < HS ? 12 : TRE + 2 - HS : c.k < BE ? 4 : TRE - BE) + c.k + (c.dye ? PANES : 0); // cộng PANES: cùng tranh, nhuộm đúng màu xe hay áo ngoài đường
function tint(c, k) {
  if (k < PANES) return;
  k -= PANES; const rule = k === 9 ? [10, 28, .86, 1, 190] : k < 12 ? DYE.nguoi[k - 4] : k >= TRE + 2 ? DYE.xe[k - TRE - 2 + HS] : k >= TRE ? DYE.nguoi[k - TRE + BE] : DYE.xe[k === BIBI + 2 ? 6 : k - 12]; c.drawImage(dye(c.canvas, 1e4, () => rule), 0, 0);
}
console.assert(NGA.length === PANES && 12 + HS === COPPED && 4 + BE === 12 && TRE + WALKERS - BE + BIKES - HS === XE_MOI && COPPED + 10 === BIBI && XE_MOI + AUTOS - 9 === PANES, 'đối tượng nào cũng phải có tranh ngã');
let ngaT = 0;
function crashCard(k, text) {
  if (!wrecks) return say(text);                                  // tranh chưa tải xong thì hiện chữ như cũ
  $('ngaPic').getContext('2d').drawImage(wrecks, ...nga(k), 0, 0, 480, 400); tint($('ngaPic').getContext('2d'), k);
  $('ngaSay').textContent = quip(NGA[k % PANES]); $('ngaWhat').textContent = text; ngaT = 1.2; // xe đổ, dép văng xong mới hiện hộp
}
// Tài xế bấm điện thoại: thỉnh thoảng một xe không thấy mình ở trước mũi nên không phanh, hiện 📱 để còn kịp né. LO * (1 - luck): xác suất mỗi lần gặp, may mắn 100% là 0, 65% là 15%, 20% là 34%; LO_CACH: hai lần cách nhau ít nhất bao nhiêu giây
let LO = .43, LO_CACH = 45;
const NGUOC = 'Chạy ngược chiều', LACH = 2;                       // giây được ở nửa đường bên trái: lách qua làn trái rồi về sớm thì không tính ngược chiều
let loAt = 0;
// Vừa va chạm với ai thì người đó ở lại hiện trường tới khi mình đứng dậy; có CSGT thì tới khi đóng biên bản
let foe = null;
const stays = c => c === foe && !c.pet && (me.down > 0 || !!(caught && caught.acc));
// Đang phạm lỗi gì lúc va chạm: leo lề quá nửa giây, ngược chiều quá LACH giây, vừa vượt đèn trong 3 giây, hoặc đang đâm thẳng qua ngã tư lúc đèn đỏ
const dangPham = () => {
  if (me.pass) return '';                                         // vừa nộp phạt xong, đang về lại làn
  if (me.law && me.lawT > (me.law === NGUOC ? LACH : .5)) return me.law;
  const { i, j, ax, s } = me.red || {}, [dx, dy] = step(me.h, 1);
  return clock - (me.vuot ?? -9) < 3 || me.red && !sig(ax, i, j) && (ax ? dy : dx) * s > .85 ? 'Vượt đèn đỏ' : '';
};
function crash(c) {
  const mx = (me.x + c.x) / 2, my = (me.y + c.y) / 2;
  toss(BURST, mx, my, 0, 0, 0, .4, 110); snd('crash', c.pet ? c.k < 2 ? 'cho' : 'meo' : c.auto ? 'oto' : 'xe');
  buzz([140, 50, 220]);
  const hit = c.L && c.v > 2 && (me.v < 1 || c.lo > clock); c.lo = 0;                       // đang đứng yên mà xe NPC lao vào: lỗi của NPC, họ đền tiền
  if (me.v < 2 && !hit) { me.hurt = 1; me.v = 0; return; }      // chạm nhẹ thì không ngã
  foe = c; if (!c.pet) snd('brake');                                                 // tiếng phanh gấp chỉ kêu cùng tai nạn
  if (!order.on && !hit) streak = 0;                                    // ngã lúc chạy không cũng mất chuỗi; đang chở thì đơn đó tự mất 5 sao
  const [pay, whom] = c.pet ? [0, c.k < 2 ? 'con chó' : 'con mèo'] : !c.L ? [20, 'người đi bộ'] : !c.auto ? [15, c.cop ? 'xe CSGT' : 'xe máy'] : c.auto === BAGAC ? [15, 'xe ba gác'] : [30, c.auto > 11 ? 'xe trật tự phường' : c.auto > 9 ? 'xe CSGT' : 'ô tô']; // tiền đền (nghìn)
  if (!hit) { order.va = true; if (order.on && !order.ride) order.con = 0; }
  me.va = c.pet ? .02 : !c.L ? .03 : !c.auto ? .05 : c.auto === BAGAC ? .06 : .08; // độ mòn cộng thêm khi đứng dậy
  // NPC có lỗi: đền bằng mức mình phải đền cho họ, cộng tiền sửa chỗ hư theo giá xe. Mỗi đơn đền đủ một lần, sau đó chỉ đền tiền sửa, để không ai đứng giữa đường ăn vạ
  if (hit) { const duoc = (order.boi ? 0 : pay) + tienSua(me.k, me.va); order.boi = true; earn(duoc); note(duoc, 'Được đền: bị ' + whom + ' tông'); me.down = DOWN; me.hurt = DOWN + 1.5; crashCard(any([BIBI, c.auto === 2 ? BIBI + 1 : !c.auto && !c.cop && c.k === 6 ? BIBI + 2 + (c.dye ? PANES : 0) : BIBI]), `Bị ${whom} tông! Được đền ${vnd(duoc)}`); c.v = 0; c.wait = 0; }
  else { if (pay) { earn(-pay); note(-pay, 'Đền tiền: đâm ' + whom); } // chó mèo thì không phải đền
  const hang = order.on && !order.ride && !order.vo ? nhom(order)[1] : 0; if (hang) { order.vo = true; earn(-hang); note(-hang, 'Đền hàng hỏng: ' + order.item); } // mỗi đơn đền hàng một lần
  const i = near(0, me.x), j = near(1, me.y), pic = picOf(c);
  const sai = pay && dangPham(); if (sai) { if (!order.loi) loiCa++; if (!chuaNhan()) order.loi ||= sai; }
  if (pay && (sai || copSees(i, j))) me.ticket = [i, j, sai ? 'Phạm luật gây tai nạn' : 'Gây tai nạn', [pic, pay, whom, hang]]; // ngã tư gần nhất có CSGT nhìn thấy: đứng dậy xong bị phạt, tranh ngã để dành vào biên bản
  me.down = DOWN; me.hurt = DOWN + 1.5; (me.ticket ? say : t => crashCard(pic, t))((!order.on ? pay ? 'Gây tai nạn,' : 'Ngã xe,' : order.ride ? 'Khách ngã! −2 sao,' : 'Hỏng hàng! −2 sao,') + (pay ? ` đền ${vnd(pay)}` : ` đụng phải ${whom}`) + (hang ? `, đền ${order.item} ${vnd(hang)}` : '')); lose(2, order.ride ? 'Khách bị ngã' : 'Hỏng hàng'); if (c.auto) { c.v = 0; c.wait = 0; c.mad = -4; swear(c, c.auto === BAGAC ? 'ba gác' : 'ô tô'); } else knock(c); // ô tô không ngã, chỉ dừng lại chửi
  }
  me.v = Math.min(me.v, 6); me.rx = me.x; me.ry = me.y; me.rh = me.h + (Math.random() - .5); me.shake = .35;
  toss(HELMET, me.x, me.y, me.h + .8, 3.2, 230, 3.2, 24);           // mũ, bằng cỡ đang đội trên đầu
  toss(SANDAL, me.x, me.y, me.h - 1, 2.6, 270, 3.2, 16); toss(SANDAL, me.x, me.y, me.h + 2.2, 2, 200, 3.2, 16); // dép
  if (order.on && order.ride) { me.px = me.x; me.py = me.y; react('😵', DOWN); }
  else if (order.on) { toss(PARCEL, me.x, me.y, me.h + 2.6, 2.4, 210, DOWN, 54); const b = bits.at(-1); b.row = +inBasket(order.item); if (b.row) { toss(PARCEL, me.x, me.y, me.h + 1.9, 3, 240, DOWN, 34); bits.at(-1).item = GOODS.indexOf(order.item); } } // rổ đổ thì món hàng văng ra
  for (let i = 0; i < 4; i++) toss(DUST, me.x, me.y, i * 1.6, 1.4, 0, .8 + i * .1, 64);
}

// Người đi đường chửi: bị lướt sát mà chưa va (vào rồi ra khỏi tầm r lúc mình đang chạy nhanh), hoặc bị chắn đường. Mỗi người cách nhau 6 giây
// Lời chửi của người đi đường: suýt đụng, bị chắn đường, bị tông ngã
const CURSE = {
  suýt: ['Biết chạy xe không?', 'Hồi xưa thầy nào dạy chạy xe vậy?', 'Mắt để ở đâu vậy?', 'Đường nhà {o} à?', 'Chạy gì như giặc vậy!', 'Hú hồn, rớt tim ra ngoài!', 'Vội đi đầu thai à?', 'Xém nữa là lên phường rồi!', 'Đi đứng kiểu gì đấy?', 'Trời ơi, thót cả tim!'],
  kẹt: ['Có đi không thì bảo?', 'Đậu giữa đường ngủ hả?', 'Xe hết xăng hay người hết pin?', 'Tránh ra cho người ta đi!', 'Đứng đó làm tượng đài à?', 'Kẹt cả phố rồi kìa!', 'Đường chứ có phải cái sân đâu!', 'Cắm trại luôn ở đây hả?', 'Trễ làm rồi, trời ơi!'],
  ngã: ['Đền xe cho tôi!', 'Đâm người ta rồi đứng nhìn à?', 'Trời ơi, cái lưng tôi!', 'Mới mua xe hôm qua đó!', 'Bữa nay xui dữ vậy trời!'],
  'ô tô': ['Trầy sơn xe tôi rồi!', 'Xe này vay ngân hàng đó!', 'Móp cửa rồi, đền đi!', 'Chạy vậy mà cũng chạy!'],
  'ba gác': ['Đổ hết hàng của tôi rồi!', 'Xe chở nệm mà còn đâm vào!', 'Chở nặng muốn chết còn bị đụng!', 'Bể đồ khách, ai đền đây?'],
  pha: ['Cụp cái pha xuống!', 'Pha gì mà như đèn sân khấu!', 'Chói mắt quá {n}!', 'Cốt đi, đừng pha nữa!', 'Đèn hay mặt trời vậy trời?', 'Pha vô mặt người ta hoài!'],
  'học sinh': ['Chú ơi, coi chừng!', 'Hú hồn, rớt cái cặp!', 'Trễ học con rồi chú ơi!', 'Con méc cô giáo đó!', 'Từ từ thôi chú ơi!'],
  'ngã bộ': ['Đi bộ mà cũng không yên!', 'Trời ơi, cái lưng tôi!', 'Tôi đang đi bộ mà!', 'Đâm người ta rồi đứng nhìn à?', 'Rớt mất chiếc dép rồi!'],
};
const swear = (b, why) => {
  if (b.mad > -4 || !playing) return; b.mad = 2; b.say = '';
  // mỗi lúc chỉ một người nói thành lời, còn lại hiện emoji, để kẹt xe đông không bị chữ đè chữ
  if (Math.random() < .7 && Math.hypot(b.x - me.x, b.y - me.y) < 10 && ![...cars, ...peds].some(o => o.mad > 0 && o.say)) { b.say = yell(laHS(b) || b.k === BE && !b.L && !b.pet ? 'học sinh' : why); b.mad = 3; }
  b.curse = any(['🤬', '😡', '😠', '😤']);
};
let glareAt = 0;                                                  // ban đêm, xe ngược chiều đi tới trước mặt thỉnh thoảng nhắc hạ đèn pha: cả phố cách nhau 40-80 giây mới có một câu
function glare(b) {
  if (!playing || !night() || clock < glareAt || !b.L || b.fall > 0 || b.mad > -4 || me.hurt || caught || order.talk) return;
  const dx = b.x - me.x, dy = b.y - me.y, d = Math.hypot(dx, dy), [fx, fy] = step(me.h, 1);
  if (d < 3 || d > 7 || dx * fx + dy * fy < d * .8 || Math.cos(b.h - me.h) > -.9 || cars.some(o => o.mad > 0 && o.say)) return;
  b.mad = 3; b.say = yell('pha'); glareAt = clock + 40 + Math.random() * 40;
}
function grudge(b, r, dt) {
  b.mad = Math.max(-4, (b.mad ?? -4) - dt); glare(b);
  const close = distTo(b) < r;
  if (me.hurt || caught) b.near = false;                          // đã va thật, hoặc đang bị phạt
  else if (close && me.v > 4 && me.v > b.v + 1) b.near = true; // xe khác vượt sát mình thì không ai chửi mình
  else if (!close && b.near) { b.near = false; swear(b, 'suýt'); }
}
// Xe sắp rẽ phải: làn sắp nhập vào có xe tới, hoặc có người đang băng qua đường trước mặt thì chờ; không nhường xe đứng chờ đèn và người trên vỉa hè
function clear(c) {
  const { R, to } = c.turn, k = R.ax ? 'y' : 'x', m = R.ax ? 'x' : 'y';
  const near = (o, back) => { const d = (c[k] - o[k]) * R.s; return Math.abs(o[m] - to) < 1.2 && d > -1.8 && d < (o.v < .2 ? 0 : back); };
  return !cars.some(o => o !== c && !(o.fall > 0) && o.L === R && near(o, 5)) && !(playing && near(me, 3))
    && !peds.some(p => { const d = (p[m] - c[m]) * c.L.s; return onRoad(p.x, p.y) && d > 0 && d < 2.8 && Math.abs(p[k] - c[k]) < 1.6; });
}
// Ngã tư không đèn: chờ nếu xe hướng kia đã ở trong ngã tư, xe số nhỏ hơn sắp tới, hoặc có người đang băng qua trước mặt
function busy(c, n) {
  const k = c.L.ax ? 'y' : 'x', m = c.L.ax ? 'x' : 'y', X = start(0, n.i), Y = start(1, n.j);
  return cars.some(o => {
    if (o === c || o.fall > 0 || o.L.ax === c.L.ax) return false;
    if (o.x > X && o.x < X + wide(0, n.i) && o.y > Y && o.y < Y + wide(1, n.j)) return true;
    const e = next(o.x, o.y, o.L.ax, o.L.s); return o.id < c.id && o.v > .3 && e.i === n.i && e.j === n.j && e.gap < 2;
  }) || peds.some(p => { const d = (p[k] - c[k]) * c.L.s; return p.ax !== c.L.ax && onRoad(p.x, p.y) && d > 0 && d < 3 && Math.abs(p[m] - c[m]) < 1.6; });
}
// NPC quay đầu: mọi làn phải cắt ngang đều trống, tính cả xe đang chạy tới
function canFlip(c, L) {
  const kc = c.L.ax ? 0 : 1, r = near(kc, kc ? c.y : c.x), tai = c.L.ax ? c.y : c.x; if (doi(kc, r) && Math.abs(choQuay({ k: kc, i: r }, tai, c.L.s) - tai) > 1) return false; // đường đôi: chỉ quay ở chỗ hở
  const k = L.ax ? 'x' : 'y', m = L.ax ? 'y' : 'x', to = across({ ...c, L }) - c[k], f = c.L.s;
  return !cars.some(o => { const w = (o[k] - c[k]) * Math.sign(to), d = (o[m] - c[m]) * f, same = o.L.s === f; return o !== c && o.L.ax === L.ax && w > .6 && w < Math.abs(to) + 1 && d > (same ? -10 : -6) && d < (same ? 5 : 10); });
}
// Đang quay đầu mà có xe ngay trước mũi
const noseHit = c => { const [x, y] = step(c.h, 1.1); return cars.some(o => { const a = Math.abs(o.L.ax ? o.y - c.y - y : o.x - c.x - x), b = Math.abs(o.L.ax ? o.x - c.x - x : o.y - c.y - y); return o !== c && !(o.fall > 0) && a < (o.auto ? 1.7 : .9) && b < (o.auto ? .9 : .5); }); };
// Xe máy chọn chỗ trong làn (lệch vào phía tim đường bao nhiêu): chỗ nào phía trước trống xa nhất thì chen qua. Nhờ vậy xe vượt nhau trong làn, tới đèn đỏ thì dàn ngang lấp chỗ trống
const CHO = [-.85, 0, .8], CHO_LON = [-.8, 0, .75, 1.4];
function chen(c, dt) {
  if (c.auto || c.ban || c.bend || c.turn || c.dodge != null) return;
  if ((c.neT = (c.neT || 0) - dt) > 0) return; c.neT = .25;
  const k = c.L.ax ? 'x' : 'y', m = c.L.ax ? 'y' : 'x', r = near(c.L.ax ? 0 : 1, c[k]), chieu = c.L.lane > 2.5 ? -1 : 1, giua = start(c.L.ax ? 0 : 1, r) + laneAt(c.L, wide(c.L.ax ? 0 : 1, r), 0), o0 = (c[k] - giua) * chieu;
  const canh = [...cars, ...(playing ? [me] : [])].filter(o => o !== c && !(o.fall > 0)).map(o => ({ d: (o[m] - c[m]) * c.L.s, n: (o[k] - giua) * chieu, r: o.auto ? 1 : .6, a: o.auto ? 1.3 * long(o) : 0 })).filter(o => o.d > -3 && o.d < 7 && Math.abs(o.n) < 3.5);
  const xa = q => { let d = 6; for (const o of canh) if (o.d > 0 && Math.abs(o.n - q) < o.r) d = Math.min(d, o.d - o.a); return d; };
  const lot = q => !canh.some(o => o.d > -1.3 - o.a && o.d < 1.3 + o.a && (Math.abs(o.n - q) < o.r || (o.n - o0) * (o.n - q) < 0)); // sát bên có xe thì không cắt ngang
  const ds = big(c.L.ax ? 0 : 1, r) ? CHO_LON : CHO, nha = ds[c.id % ds.length], nay = xa(c.ne || 0);
  let hay = c.ne || 0, diem = nay + .8; for (const q of ds) { const d = xa(q) + (q === nha ? .9 : 0); if (q !== c.ne && d > diem && lot(q)) { diem = d; hay = q; } }
  if (hay !== c.ne) { c.ne = hay; c.neT = 1.2; }
}
// Người chơi chắn đường: tìm chỗ lách bên trái hoặc phải, ưu tiên bên gần làn đang chạy; bên nào có xe tới thì bỏ. Không có chỗ thì trả về null
function gapPast(c) {
  const ax = c.L.ax, k = ax ? 'y' : 'x', m = ax ? 'x' : 'y', r = near(ax ? 0 : 1, c[m]), base = start(ax ? 0 : 1, r), w = wide(ax ? 0 : 1, r), haiBen = doi(ax ? 0 : 1, r), room = c.auto ? 1.5 : 1.3, edge = c.auto ? .9 : .4;
  return [me[m] - room, me[m] + room].sort((a, b) => Math.abs(a - c[m]) - Math.abs(b - c[m])).find(t => t > base + edge && t < base + w - edge && !(haiBen && (t - base - w / 2) * (c[m] - base - w / 2) < edge)
    && !(me.down && Math.abs((ax ? me.rx : me.ry) - t) < .9)
    && !cars.some(o => { const d = (o[k] - c[k]) * c.L.s; return o !== c && Math.abs(o[m] - t) < (c.auto || o.auto ? 1.5 : .9) && d > -1.5 && d < (o.L === c.L ? 4 : 9); })) ?? null;
}
// Người lớn nhắc học sinh đi ẩu; được nhắc thì hay nghe lời, tách ra hàng một
const NHAC = {
  doi: ['Đi hàng một nha mấy đứa!', 'Mấy con ơi, đừng dàn hàng!', 'Hàng một đi con, xe phía sau kìa!', 'Vô trường rồi hãy tám nha!', 'Đi song song vầy nguy hiểm lắm con!'],
  den: ['Đèn đỏ kìa con!', 'Trễ học còn hơn trễ đời nha con!', 'Đứng lại con ơi, đèn đỏ mà!'],
  lang: ['Chạy thẳng thôi con!', 'Đừng lạng nữa con ơi!', 'Cầm lái cho chắc nha con!'],
}, DA = ['Dạ!', 'Dạ, con biết rồi!', 'Dạ, tụi con xin lỗi!'], NHAC_CACH = 14;
let nhacAt = 0;
const lon = o => !o.pet && !(o.fall > 0) && !laHS(o) && (o.L || o.k !== 2 && o.k !== BE) && !((o.mad ?? -4) > 0);
// Mỗi khung hình: giữ cặp đi đôi, lạng, nghe nhắc. Trả về tốc độ muốn chạy
function hocSinh(c, dt) {
  if (!laHS(c)) return c.top;
  const b = c.ban, m = c.L.ax ? 'y' : 'x';
  if (b && (b.ban !== c || b.L !== c.L || b.fall > 0 || !laHS(b) || Math.hypot(b.x - c.x, b.y - c.y) > 7)) { c.ban = null; c.phu = c.hang = false; c.trong = 0; return c.top; }
  if (!b && c.v > 1 && Math.random() < dt / 12) c.lang = clock + 2.5;
  if (c.dap && clock > c.dap) { c.dap = 0; c.mad = 2; c.say = any(DA); if (b) b.hang = c.hang = true; }
  const loi = b && !c.phu && !c.hang ? 'doi' : c.vuot && onCross(c) && sig(c.L.ax, near(0, c.x), near(1, c.y)) < 2 ? 'den' : c.lang > clock ? 'lang' : '';
  if (loi && playing && clock > nhacAt && !c.dap && Math.hypot(c.x - me.x, c.y - me.y) < 9) {
    const o = [...cars, ...peds].filter(o => lon(o) && Math.hypot(o.x - c.x, o.y - c.y) < 5)[0];
    if (o) { o.mad = 3; o.say = quip(NHAC[loi]); nhacAt = clock + NHAC_CACH; c.dap = clock + 2.6; if (loi === 'lang') c.lang = 0; }
  }
  if (!b) return c.top;
  const lag = (b[m] - c[m]) * c.L.s;                              // bạn đang ở trước mình bao xa
  if (c.hang) c.trong = c.phu && lag < 1.6 ? .5 : 0;              // tách hàng một: lùi ra sau rồi mới vô làn
  if (!c.phu) return lag < -(c.hang ? 4.5 : 1.2) ? c.top * .5 : c.top; // bạn bị rớt lại thì chờ
  return Math.max(0, Math.min(3.4, b.v + (lag - (c.hang ? 2.6 : 0)) * 1.5));
}
function update(dt) {
  if (paused) return;
  clock += dt;
  for (const b of bits) {
    b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.k === SMOKE) b.z += b.vz * dt;
    if (!b.spin) continue;
    b.z += b.vz * dt; b.vz -= 620 * dt; b.a += b.spin * dt;
    if (b.z <= 0) { b.z = 0; b.vz = b.vz < -90 ? -b.vz * .45 : 0; b.vx *= .55; b.vy *= .55; b.spin *= b.vz ? .6 : 0; if (!b.vz) { b.vx = b.vy = 0; b.spin = 0; } }
  }
  bits = bits.filter(b => b.t < b.life);
  if (playing) {
    let jx = stick.dx, jy = stick.dy;
    if (!stick.on) { jx = keys.has('r') - keys.has('l'); jy = keys.has('d') - keys.has('u'); }
    if (caught) {                                                 // bị CSGT thổi: phanh lại rồi nộp phạt
      jx = jy = 0; me.v *= 1 - 5 * dt; me.hurt = 0;
      const c = caught; c.t -= dt;                                  // thổi còi, tới nơi, rồi ghi biên bản
      if (c.near) { if (c.t <= 0) return fine(); }
      else if (c.t <= 0 && (!c.cop || goTo(c.cop, me.x, me.y, c.cop.L ? 1.7 : 1.1, c.v, dt) || (c.late += dt) > 4)) { c.near = true; c.t = .8; if (c.cop) c.cop.v = 0; }
    }
    if (me.down) {
      jx = jy = 0;                                                // đang ngã: xe trượt theo đà, người văng xa hơn
      const t = DOWN - me.down;
      if (t < .55) {
        const [rx, ry] = step(me.rh, 5 * dt), [qx, qy] = step(me.h + 2.4, 3.5 * dt);
        if (!blocked(me.rx + rx, me.ry + ry)) { me.rx += rx; me.ry += ry; }
        if (!blocked(me.px + qx, me.py + qy)) { me.px += qx; me.py += qy; }
      }
      me.down = Math.max(0, me.down - dt); if (!me.down) { mon(me.k, me.va || .04); if (me.ticket) { bust(...me.ticket); me.ticket = null; } else grumble('ngã'); } me.shake = Math.max(0, me.shake - dt);
    }
    const m = Math.min(1, Math.hypot(jx, jy));
    if (m > .15) {
      let want = Math.atan2(jy * HX / HY, jx);
      const axis = Math.round((want - Math.PI / 4) / (Math.PI / 2)) * Math.PI / 2 + Math.PI / 4;
      if (Math.abs(want - axis) < .33) want = axis;                  // cần kéo dọc theo con đường thấy trên màn hình thì xe chạy đúng dọc đường; kéo chéo 45 độ cũng vậy
      want += Math.sin(clock * 1.3) * .2 * tired();                 // buồn ngủ: tay lái lảo đảo, cua cũng chậm
      const h0 = me.h; me.h = turn(me.h, want, so(me.k)[3] * (shift === 1 ? .75 : 1) * (1 - .35 * tired()) * dt); if (me.v > 6 && Math.cos(me.h - h0) < Math.cos(2.5 * dt)) matHang(monNuoc(order) ? 16 * dt : 0); // mưa: cua chậm hơn
    }
    const hem = inAlley(me.x, me.y), pave = !hem && !onRoad(me.x, me.y);
    if (pave !== !!me.pave && !me.down && me.v > 1) { xoc(); me.v *= pave ? .6 : .85; buzz(45); } // leo lên, tụt xuống lề: giật một cái, mất đà
    me.pave = pave; me.hop = Math.max(0, (me.hop || 0) - dt);
    if (doXe(me.k).hao > REU && me.v > 2 && !me.down && (me.giat = (me.giat ?? 1.5) - dt) <= 0) { // xe rệu rã: cứ 2,5 tới 5,5 giây giật nảy một cái, hụt ga, phụt khói
      me.giat = 2.5 + Math.random() * 3; xoc(); me.v *= .5; buzz(45); me.khoi = 1.2; me.khoiT = 0;
    }
    { const k = inRoad(0, me.x) ? 0 : 1, c = cell(k, k ? me.y : me.x), [mx, my] = step(me.h, 1), m = k ? mx : my; // k=0: đường dọc theo y, đi theo y
      const wrong = !pave && !hem && !inBox(me.x, me.y) && me.v > 2 && Math.abs(m) > .7 && (c.a < c.w / 2) === (k ? m > 0 : m < 0); // đi nửa đường bên trái theo hướng chạy
      const why = pave && me.v > 1 ? 'Leo vỉa hè' : wrong ? NGUOC : null, han = why === NGUOC ? LACH : 1, giu = me.law === NGUOC && !pave && inBox(me.x, me.y); // qua ngã tư thì giữ nguyên số giây, kẻo chạy ngược cả phố mà cứ hết một dãy là đếm lại
      const was = me.lawT || 0; if (!giu) { me.lawT = why && why === me.law ? was + dt : 0; me.law = why; } const nhac = why && was <= han && me.lawT > han && !me.down && !caught ? pham(why) : ''; me.pass = Math.max(0, (me.pass || 0) - dt);
      if (nhac && order.on && order.ride && Math.random() < .5) { say('Khách sợ! −1 sao'); snd('gasp'); lose(1, why); react('😨'); } else if (nhac) say(nhac); // không phải khách nào cũng để ý
      if (why && me.lawT > han && !me.pass && !me.down && !caught && playing) { const i = near(0, me.x), j = near(1, me.y); if (copSees(i, j)) { bust(i, j, why); react('😱', 2); } } }
    const nhip = me.trek * 4.5 / Math.PI | 0; me.trek = pave && !me.down ? (me.trek || 0) + me.v * dt : 0; // xóc theo từng viên gạch: mỗi nhịp nảy rung một cái
    if (pave && me.v > .8 && (me.trek * 4.5 / Math.PI | 0) > nhip) buzz(18);
    me.lift = calm ? 0 : Math.sin(me.hop / .2 * Math.PI) * 8 + Math.abs(Math.sin(me.trek * 4.5)) * 4 * Math.min(1, me.v / 2);
    const top = (m > .15 ? so(me.k)[1] * m : 0) * (pave ? .35 : hem ? .75 : 1) * (shift === 1 ? .85 : 1);
    const v0 = me.v; me.v += Math.max(-13 * dt, Math.min(so(me.k)[2] * dt, top - me.v));
    if (monNuoc(order) && v0 > 4.5 && v0 - me.v > 9 * dt) matHang((v0 - 3.5) * 9 * dt); if (monMong(order) && pave && me.v > 1) matHang(12 * dt); if (playing) tinhKhach(dt);
    const [dx, dy] = step(me.h, me.v * dt), ox = me.x, oy = me.y;
    const a = blocked(me.x + dx, me.y), b = blocked(me.x, me.y + dy);
    if (!a) me.x += dx;
    if (!b && !blocked(me.x, me.y + dy)) me.y += dy;
    if (a || b) {
      if (me.v > 6 && !me.down) { toss(DUST, me.x, me.y, 0, 0, 0, .6, 70); me.v = 3; } // quệt tường: tung bụi, mất đà
      me.v *= 1 - 3 * dt;
    }
    me.hurt = Math.max(0, me.hurt - dt);
    if (me.v > 3) me.dung = false; else if (playing && me.v < .3 && !me.dung && !me.down && !caught && !inBox(me.x, me.y)) { // đứng chờ đèn đỏ: mỗi lần dừng tính một lần
      const [ux, uy] = step(me.h, 1), ax = Math.abs(uy) > Math.abs(ux) ? 1 : 0, n = next(me.x, me.y, ax, Math.sign(ax ? uy : ux));
      if (n.gap < 5 && lit(n.i, n.j) && !sig(ax, n.i, n.j)) { me.dung = true; order.den = (order.den || 0) + 1; }
    }
    // Vượt đèn đỏ: vào ngã tư lúc đỏ thì ghi nhớ hướng vào; ra bên phải là được phép, đi quá giữa hoặc ra lối khác mới là phạm luật
    if (!inBox(ox, oy) && inBox(me.x, me.y) && !me.down && !caught) {
      const i = cell(0, me.x).i, j = cell(1, me.y).i, ax = inRoad(0, ox) ? 1 : 0;
      me.red = sig(ax, i, j) === 0 ? { i, j, ax, s: Math.sign(ax ? me.y - oy : me.x - ox) } : null;
    }
    if (me.red && (me.down || caught)) me.red = null;
    if (me.red) {
      const { i, j, ax, s } = me.red, side = redTurn(me.x - start(0, i), me.y - start(1, j), ax, s, wide(0, i), wide(1, j));
      if (side === 'phạm') {
        me.red = null;
        if (sig(ax, i, j)) ;                                       // chờ quá vạch tới lúc đèn đổi rồi mới đi thì bỏ qua
        else { const nhac = pham('Vượt đèn đỏ'); me.vuot = clock; if (watched(i, j)) { bust(i, j, 'Vượt đèn đỏ'); react('😱', 2); }
        else if (order.on && order.ride && Math.random() < .5) { say('Khách sợ! −1 sao'); snd('gasp'); lose(1, 'Vượt đèn đỏ'); react('😨'); }
        else say(nhac); }
      } else if (side) me.red = null;
    }

    if (!caught) updateOrder(dt);
    duongXa(dt);
    if ((doT -= dt) <= 0) ghiCa();
    trail(me, dt); smoke(dt);
  }
  if (guard && !(caught && caught.cop === guard)) { const [x, y] = chot(guard.i, guard.j); if (gone(guard) || goTo(guard, x, y, .1, 2.2, dt)) guard = null; } // phạt xong đi bộ về chốt
  for (const p of peds) if (!lying(p, dt) && !stays(p)) { walk(p, dt); if (!p.pet) grudge(p, 1.3, dt); }
  const front = (c, o) => {                                      // o nằm ngay trước mũi xe c
    const d = ((c.L.ax ? o.y - c.y : o.x - c.x)) * c.L.s, side = Math.abs(c.L.ax ? o.x - c.x : o.y - c.y);
    if (o.L ? o.L.ax === c.L.ax : o === me && Math.abs(Math.cos(o.h - c.L.h)) > .7) { // cùng chiều đường: bám sát đuôi, lệch nhau nửa ô là lọt. Đang chen qua chỗ khác thì được rà tới gần đuôi xe trước hơn, miễn chỗ sắp vô còn trống
      const dai = (c.auto ? 1.2 : 0) + (o.auto ? 1.2 : 0), be = c.auto && o.auto ? 1.6 : c.auto || o.auto ? .95 : .5, xa = 1.6 + .3 * c.v + dai, q = c.nham || 0;
      return d > 0 && (Math.abs(q) > .15 ? side < be && d < 1.15 + .2 * c.v + dai || Math.abs((c.L.ax ? o.x - c.x : o.y - c.y) - q) < be && d < xa : side < be && d < xa);
    }
    return d > 0 && d < 2.6 + (c.auto ? 1.2 : 0) + (o.auto ? 1.2 : 0) && side < (c.auto && o.auto ? 2.1 : c.auto || o.auto ? 1.3 : 1); // hai ô tô: tính đủ bề ngang, để xe đang lách không chui vào xe trước
  };
  for (const c of cars) {
    if (gone(c)) { c.fall = 0; spawn(c); continue; }
    if (lying(c, dt)) continue;
    if (caught && caught.cop === c) { trail(c, dt); continue; }    // đang tới lập biên bản, bỏ qua làn đường
    if (stays(c)) { c.v = c.wait = c.held = 0; continue; }
    const f = c.L.s, ahead = o => o !== c.ban && front(c, o), top = hocSinh(c, dt);
    const n = next(c.x, c.y, c.L.ax, f), line = c.auto ? 3.3 : 2.1, stop = n.gap > line && n.gap < line + .9;
    const cut = !nganh(c.L.ax, f, n.i, n.j);                      // tới ngã ba mà phía trước là công viên: bắt buộc rẽ
    if ((stop || cut) && c.at !== n.i + ',' + n.j && (stop || n.gap <= line)) {                       // tới mỗi ngã tư quyết định một lần: khoảng 1/3 xe rẽ phải
      const R = LANES[RIGHT[LANES.indexOf(c.L)]]; c.at = n.i + ',' + n.j;
      const k = c.L.ax ? 1 : 0, road = c.L.ax ? n.j : n.i;
      c.vuot = laHS(c) && !c.phu && Math.random() < .15; c.turn = (cut || !c.auto && !c.ban && Math.random() < .35) && nganh(R.ax, R.s, n.i, n.j) ? { R, to: start(k, road) + laneAt(R, wide(k, road), c.auto) } : null; // ô tô chỉ đi thẳng, tới ngã ba cụt mới rẽ
    }
    const red = stop && (c.turn ? !clear(c) : lit(n.i, n.j) ? sig(c.L.ax, n.i, n.j) < 2 && !((c.phu ? c.ban.vuot : c.vuot) && !busy(c, n)) : busy(c, n)); // xe máy rẽ phải thì không cần chờ đèn, chỉ nhường đường
    if (c.turn && !stop && (c.turn.to - (c.L.ax ? c.y : c.x)) * f < .9) { c.ne = 0; c.L = c.turn.R; c.turn = null; c.dodge = null; c.bend = 6; c.side = 1; }
    chen(c, dt); { const k = c.L.ax ? 'x' : 'y'; c.nham = c.bend ? 0 : (c.dodge ?? c.slip ?? across(c)) - c[k]; } // còn phải lệch ngang bao nhiêu
    const k = c.L.ax ? 'x' : 'y', m = next(me.x, me.y, c.L.ax, f), excused = m.gap < 4 && sig(c.L.ax, m.i, m.j) < 2; // mình đang chờ đèn đỏ thì không ai trách
    const lon = big(c.L.ax ? 0 : 1, near(c.L.ax ? 0 : 1, c[k]));
    if (c.dodge != null && (!playing || me.v > 3 || (c.L.ax ? me.y - c.y : me.x - c.x) * f < (c.auto ? -2.6 : -1.5))) c.dodge = null; // đã vượt qua, hoặc mình đã đi
    const thu = peds.some(p => p.pet && onRoad(p.x, p.y) && ahead(p)); // chó mèo trước mũi xe thì phanh
    const seen = playing && c.dodge == null && (ahead(me) || me.down && ahead({ x: me.rx, y: me.ry }));
    if (seen && !c.saw && clock > loAt && !c.cop && save.hoc && !me.down && !me.hurt && !caught && (me.v < 1 || Math.cos(me.h - c.L.h) > .7) && Math.random() < LO * (1 - luck)) { c.lo = clock + 3; loAt = clock + LO_CACH; c.mad = 2; c.say = ''; c.curse = '📱'; }
    c.saw = seen; const mine = seen && !(c.lo > clock);
    // luôn chờ đèn và xe cùng làn; xe khác làn chắn trước mũi thì chờ, trừ khi hai xe chắn nhau thì số nhỏ đi trước; chờ quá 8 giây mới liều đi
    const queue = red || c.bend && c.side < 0 && noseHit(c) || cars.some(o => o !== c && o.L === c.L && ahead(o));
    const cross = !queue && c.wait < 8 && cars.some(o => o !== c && o.L !== c.L && ahead(o) && !(front(o, c) && (c.dodge != null || o.dodge == null && c.id < o.id))); // chắn nhau: xe đang lách đi trước
    c.wait = cross ? c.wait + dt : c.wait >= 8 && c.wait < 9 ? c.wait + dt : 0;
    c.stuck = queue && !red && c.v < .3 && !(n.gap < 16 && lit(n.i, n.j) && sig(c.L.ax, n.i, n.j) < 2) ? (c.stuck || 0) + dt : 0;
    if (c.stuck > 5 && !c.bend && !c.turn) {
      const L = LANES.find(l => l.ax === c.L.ax && l.s === -f);
      if (!c.auto && canFlip(c, L)) { c.ne = 0; c.L = L; c.bend = 6; c.side = -1; c.at = null; c.dodge = null; c.stuck = 0; }   // xe máy quay đầu đi đường vòng
      else if (c.auto && c.auto !== BAGAC && c.slip == null && lon && !cars.some(o => o !== c && o.auto && o.L === c.L && ahead(o))) { c.slip = across(c) + (c.L.lane > 2.5 ? 1.5 : -1.5); c.slipT = 5; c.stuck = 0; } // ô tô lách nhẹ ra phía lề; đường nhỏ thì sát lề sẵn rồi
      else c.stuck = 2;
    }
    if (c.slip != null && (c.slipT -= dt) <= 0) c.slip = null;
    c.held = mine && !queue && !excused ? (c.held || 0) + dt : 0;   // bị mình chắn: chửi xong thì lách qua
    if (c.held > 2.4 && (!c.auto || c.auto === BAGAC || !lon)) c.dodge = gapPast(c); // đường lớn thì ô tô đứng chờ, bóp còi tới khi mình đi; đường nhỏ thì lách qua kẻo kẹt cả phố
    c.v += Math.max(-12 * dt, Math.min(4 * dt, (queue || cross || mine || thu ? 0 : c.dodge != null || c.slip != null ? Math.min(top, 2.2) : c.bend ? Math.min(top, 2.6) : c.turn ? Math.min(top, 3) : top) - c.v));
    if (c.bend) {                                                 // đang ôm cua: bẻ lái dần rồi chạy theo mũi xe vào làn mới, không trượt ngang; bend: số giây tối đa
      const e = across(c) - c[k], to = c.L.h + Math.sign(e) * Math.min(1.2, Math.abs(e)) * (c.L.ax ? -f : f);
      c.h = turn(c.h, to, 3.2 * Math.min(1, c.v / 2) * dt); c.bend = Math.max(0, c.bend - dt);
      if (Math.abs(e) < .5 && Math.cos(c.h - c.L.h) > .92) c.bend = 0;
    } else {                                                      // lách sang bên rồi về lại làn; đầu xe chếch theo cho dễ nhìn
      const e = (c.dodge ?? c.slip ?? across(c)) - c[k], most = .9 * c.v * dt; // bánh không lăn thì không lệch ngang
     
      const ke = !c.auto && Math.abs(e) > .02 && cars.some(o => { const n = (o[k] - c[k]) * Math.sign(e), d = Math.abs(c.L.ax ? o.y - c.y : o.x - c.x); return o !== c && o !== c.ban && !(o.fall > 0) && o.L.ax === c.L.ax && n > 0 && n < (o.auto ? .98 : .55) && d < (o.auto ? 1.3 * long(o) + .7 : 1.1); }); // sát hông có xe thì khoan tấp qua
      if (!ke) c[k] += Math.max(-most, Math.min(most, e));
      c.h = turn(c.h, c.L.h + (Math.abs(e) > .2 && c.v > .2 ? (c.auto ? .25 : .6) * Math.sign(e) * (c.L.ax ? -f : f) : 0), 5 * dt);
    }
    const [dx, dy] = step(c.bend ? c.h : c.L.h, c.v * dt); c.x += dx; c.y += dy; trail(c, dt);
    if (playing && !caught && !me.hurt && cham(c)) crash(c);
    grudge(c, c.auto ? .7 : .9, dt);
    c.jam = playing && !me.down && !caught && me.v < 1 && !red && !excused && c.dodge == null && ahead(me) ? (c.jam || 0) + dt : 0;
    if (!(laHS(c) && c.k < HS + 2) && c.jam > .8 && (c.honk = (c.honk || 0) - dt) <= 0) { snd('horn', c.auto ? -1 - c.id : c.id); c.honk = 1.4 + Math.random() * 1.8; } // chắn đường thì bấm còi liên hồi
    if (c.jam > 1.8) swear(c, 'kẹt');
  }
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').classList.remove('on');
  if (ngaT > 0 && (ngaT -= dt) <= 0) { paused = true; release(); hideReview(); $('msg').classList.remove('on'); msgT = 0; $('nga').showModal(); $('nga').shown = performance.now(); }
  if (playing && (luckT -= dt) <= 0) { luckT = 15 + Math.random() * 15; luck = Math.min(1, Math.max(.2, luck + (Math.random() - .5) * .3 + (.65 - luck) * .1)); } // vận may trồi sụt liên tục, không dưới 20%, hay kéo về mức khá
  if (playing) {                                                  // ngày đêm luân phiên
    if (thi?.xong && !$('review').open && !caught && !me.down) return ketThi();
    const was = night(), hom = save.sky; save.sky = (save.sky + dt) % CYCLE; if (hom < MIDNIGHT && save.sky >= MIDNIGHT) save.thu = (save.thu + 1) % 7;
    if (!order.tat) save.met = Math.min(1, save.met + dt / MET);  // tắt app đi dạo là nghỉ, không mệt thêm
    if (me.v > 1 && !me.down) mon(me.k, dt / HAO);
    if (save.met > WORN && !me.worn && !me.down) { me.worn = me.sleepy = true; say('Mệt lả rồi! Sắp phải ngủ'); }
    if (save.met >= 1 && !order.on && !me.down && !caught && !$('review').open) return endShift(); // kiệt sức: đang chở thì giao nốt rồi mới gục
    if (doXe(me.k).hao >= HONG && !order.on && !me.down && !caught && !(ngaT > 0) && !$('review').open) return hong();
    if (tired() && !me.down && !caught && (me.yawn = (me.yawn ?? 2) - dt) <= 0) { // ngáp: lúc đầu thưa, càng mệt càng dày
      if (!me.sleepy) { me.sleepy = true; say('Buồn ngủ rồi! Khó giữ lái'); }
      me.yawn = 24 - 12 * tired() + Math.random() * 8; snd('yawn', WHO[who].nu); if (!order.face && !order.talk) order.talk = { s: any(YAWN), t: 2.6 };
    }
    if (night() !== was) { const rush = shift === 2 && !was; if (rush) shift = 0; say(was ? 'Trời sáng rồi! Hết cước đêm' : rush ? 'Trời tối, hết cao điểm. Vẫn giờ ngon +25%' : 'Trời tối rồi! Giờ ngon, cước +25%'); }
  }
  if (playing && shift === 1 && (rainT -= dt) <= 0) { shift = 0; say('Tạnh mưa rồi!' + (night() ? '' : ' Hết giờ ngon')); }
  wet = shift === 1 ? 1 : Math.max(0, wet - dt / 3);             // tạnh thì mưa nhạt dần trong 3 giây
}

// ---- Vẽ
// Người chơi trên xe, trong ô CELL x CELL có gốc ở góc trái trên
// xe16_<xế>_<xe>.webp: ba hàng 18 cột, ô = góc * 4 + nhịp bánh xe; từ ô 36 là bẻ lái: góc 0-5, mỗi góc một ô quẹo phải, một ô quẹo trái theo chiều hình
function drawMe(ctx, j, o, f = 0, who_ = who, pick_ = pick, hat_ = hat) {
  const anh = people[who_ * 8 + pick_]; if (!anh) return;                                       // ảnh nhân vật đang tải
  const [x, y, w] = DAU16[who_][j][pick_], cx = x + w / 2, row = HANG16[j], xuoi = row === 3 ? -1 : 1, cot = f < 0 ? 35 + j * 2 - f : j * 4 + f; // hàng 3 của khách, thùng, mũ quay mũi sang trái nên phải soi gương
  const soi = (x0, ve) => { ctx.save(); ctx.translate(x0, 0); ctx.scale(xuoi, 1); ve(); ctx.restore(); };
  const load = () => {
    if (!o || !o.on) return;
    if (o.ride) {
      soi(cx + SEAT16[j][0], () => ctx.drawImage(guests, row * CELL, o.g * CELL, CELL, CELL, -CELL / 2, y + SEAT16[j][1] - 20 - (o.g === 3 ? 20 : 0), CELL, CELL)); // đỉnh đầu khách nằm ở (96, 20) trong ô; anh Tây cao nên nhô lên
      if (row === 1) body(Math.round(cx - 14));                     // khách ngồi trên yên, người lái che phía trước
    }
    else {
      const t = TAIL16[j], by = t[1] + CAO16[pick_], ro = inBasket(o.item), B = ro ? BOX + 4 : BOX + 10, Y = by - B; // by: đáy chỗ để hàng
      const crate = cut => ctx.drawImage(parcel, row * FX, (ro ? FX : 0) + cut, FX, FX - cut, -B / 2, Y + cut * B / FX, B, B - cut * B / FX);
      soi(t[0], () => { crate(0); if (ro) { ctx.drawImage(goods, GOODS.indexOf(o.item) * 256, 0, 256, 256, -17, by - RIM - 27, 34, 34); crate(FX - RIM * FX / B); } }); // món hàng nằm trong rổ: vẽ lại thành rổ phía trước đè lên
      if (t[2]) body(t[2]);                                         // người lái che trước thùng
    }
  };
  const behind = j === 0;                                          // nhìn thẳng từ trước thì khách và hàng khuất sau người lái
  if (behind) load();
  const body = l => {                                             // đội mũ khác thì bỏ chỏm mũ gốc để mũ mới không phải phình ra che
    const t = hat_ ? y + Math.round(HEAD16[j] * (hat_ === 1 ? .54 : .42)) : 0;
    ctx.drawImage(anh, cot % 18 * CELL + l, (cot / 18 | 0) * CELL + t, CELL - l, CELL - t, l, t, CELL - l, CELL - t);
    if (hat_) soi(cx, () => drawHat(ctx, row, -w / 2, y, w, hat_));
  };
  body(0);
  if (!behind) load();
}
function drawHat(ctx, row, x, y, w, hat) {
  const [dx, dy, k] = FIT[hat - 1][row], c = x + w / 2; w = Math.min(w, HEAD[row]); const s = w * k;
  ctx.drawImage(hats, row * FX, (hat - 1) * FX, FX, FX, c + dx * w - s / 2, y + dy * w, s, s);
}
const LAMP = ['#ff3b30', '#ffc83d', '#3ddc68'], VACH = '#ece4d2';
// thu_cung.webp: mỗi hàng một con; cột 0-3 chạy (trước, sau), 4 choáng, 5-8 đi chậm, 9-10 ngồi
function drawPed(p, x, y) {
  const s = p.pet ? 72 : 72 * NGUOI, back = p.s < 0;                                   // +x xuống phải, +y xuống trái (lật), ngược chiều thì nhìn từ sau
  g.fillStyle = 'rgba(25,20,35,.38)'; g.beginPath(); g.ellipse(x + 2, y, 13, 6, 0, 0, 7); g.fill();
  g.save(); g.translate(x, y); if (p.ax) g.scale(-1, 1);
  if (p.pet) { g.drawImage(pets, (p.fall > 0 ? 16 : !p.v ? back ? 18 : 17 : (p.v > 1.5 ? 8 : 0) + (back ? 4 : 0) + (p.gait | 0)) * 128, p.k * 128, 128, 128, -s / 2, 4 - s, s, s); return g.restore(); }
  g.drawImage(p.dye ? dyed.walkers : walkers, (p.v ? (back ? 6 : 0) + (p.gait * 1.5 | 0) : back ? 13 : 12) * 128, p.k * 128, 128, 128, -s / 2, 4 - s, s, s);
  g.restore();
}
// csgt.webp: cột 0-3 CSGT (đứng, lưng, thổi còi, ghi biên bản), 4-7 cột đèn (đỏ, vàng, xanh, mặt sau)
function drawPost(o) {
  // ban ngày đèn cũng có quầng sáng cho dễ thấy, tối dần thì nhường cho bản đồ sáng
  const hao = (x, y, r, c, a, loi = .9) => { const k = 1 - dark(); if (k <= 0) return; g.save(); g.globalAlpha = a * k; g.drawImage(GLOW[c], x - r, y - r, r * 2, r * 2); g.globalAlpha = loi * k; g.drawImage(GLOW.trang, x - r * .22, y - r * .22, r * .44, r * .44); g.restore(); };
  g.fillStyle = 'rgba(25,20,35,.38)'; g.beginPath(); g.ellipse(o.sx + 2, o.sy, o.k < 4 || o.k > 7 ? 14 : 7, o.k < 4 || o.k > 7 ? 6 : 3, 0, 0, 7); g.fill();
  // mặt hộp đèn phụ luôn bằng mặt với đèn chính: cột lật thì hộp gần mắt hơn nên vẽ sau, cột kia thì vẽ trước
  const hopRe = () => {                                                    // đèn phụ mũi tên xanh: xe máy được rẽ phải cả khi đèn đỏ
    const face = (x0, y0, x1, y1, k, col) => { g.fillStyle = col; g.beginPath(); for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) g.lineTo(x, y + k * x); g.closePath(); g.fill(); g.stroke(); };
    g.save(); g.translate(o.sx, o.sy); if (!!o.flip !== (o.k === 7)) g.scale(-1, 1); g.translate(...(o.flip ? [o.k === 7 ? -17.4 : -24.7, -52] : o.k === 7 ? [17, -68] : [12, -62])); // cột quay lưng có bảng tên đường nên hộp nằm cao hơn; luôn ở bên phải của người lái: cột quay lưng thì là bên trái màn hình, soi gương với cột quay mặt
    g.strokeStyle = '#1d1a26'; g.lineWidth = 1.5; g.lineJoin = 'round';
    g.fillStyle = '#7b6b70'; g.beginPath(); g.moveTo(0, -20); g.lineTo(18, -29); g.lineTo(12, -32); g.lineTo(-6, -23); g.closePath(); g.fill(); g.stroke();
    face(-6, -20, 0, 0, .5, '#4b3f45'); face(0, -20, 18, 0, -.5, '#5b4c52');
    g.transform(1, -.5, 0, 1, 9, -14.5);                      // từ đây vẽ trên mặt đèn: tâm bóng ở (0, 0)
    if (o.k === 7) { g.fillStyle = '#b9adb0'; for (const [x, y] of [[-6, -6.5], [6, -6.5], [-6, 6.5], [6, 6.5]]) { g.beginPath(); g.arc(x, y, 1.2, 0, 7); g.fill(); } } // hộp cũng quay lưng: chỉ thấy vỏ với bốn con ốc
    else {
    g.fillStyle = '#1b2a20'; g.beginPath(); g.arc(0, 0, 7.5, 0, 7); g.fill(); g.stroke();
    if (o.flip) g.scale(-1, 1);                                   // mũi tên luôn chỉ sang phải của người lái
    g.strokeStyle = '#6dff8f'; g.lineWidth = 2.6; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(-5, 0); g.lineTo(4.5, 0); g.moveTo(0, -4.5); g.lineTo(4.5, 0); g.lineTo(0, 4.5); g.stroke();
    }
    g.restore();
  };
  if (o.phu && !o.flip) hopRe();
  g.save(); g.translate(o.sx, o.sy); if (o.flip) g.scale(-1, 1);
  const z = o.k < 4 || o.k > 7 ? NGUOI : 1; g.drawImage(police, o.k * 128, 0, 128, 200, -35 * z, 4 - 110 * z, 70 * z, 110 * z); g.restore(); if (o.phu && o.flip) hopRe();
  if (o.k === 7) {                                                // bóng ở trên cùng mặt lưng, cùng màu với đèn bên kia, nghiêng theo mặt cột
    g.save(); g.translate(o.sx, o.sy); if (o.flip) g.scale(-1, 1); g.transform(1, .45, 0, 1, -7.8, -82); g.strokeStyle = '#1d1a26'; g.lineWidth = 1.5;
    g.fillStyle = '#2b252c'; g.beginPath(); g.arc(0, 0, 8.2, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = LAMP[o.on]; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-6.6, 0); g.lineTo(6.6, 0); g.moveTo(0, -6.6); g.lineTo(0, 6.6); g.stroke(); g.restore(); // đèn chữ thập
  }
  if (o.on >= 0) { const m = o.flip ? -1 : 1, back = o.k === 7; hao(o.sx + (back ? -8 : 5) * m, o.sy - (back ? 82 : [83, 67, 50][o.on]), back ? 26 : 30, ['do', 'vang', 'la'][o.on], back ? .55 : .9, back ? 0 : .9); if (!back && o.phu) hao(o.sx + (o.flip ? 16 : 21), o.sy - (o.flip ? 66 : 76), 15, 'la', .7); }
}
// Hai bảng tên đường trên một cột, bảng nào nghiêng theo đường đó: đường dọc bên phải, đường ngang bên trái
function drawNames(o) {                                             // biển nào xuôi theo đường đó, tấm cao tấm thấp, cả hai nằm trên vỉa hè chứ không chìa ra đường
  g.save(); g.translate(o.sx, o.sy); g.scale(.42, .42); g.font = '700 17px So0, Handjet, ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const bien = o.names.map((name, k) => { const [loai, ...rest] = name.toUpperCase().split(' '), head = tr(loai), t = tr(rest.join(' ')).split('\n'); return { k, head, t, w: Math.max(48, ...t.map(l => g.measureText(l).width + 12)), h: 20 + t.length * 17 }; }); // hai dòng: chữ ĐƯỜNG hoặc HẺM nhỏ ở trên, tên ở dưới, tên dài xuống thêm một dòng
  const cao = o.duoi ? 1 : 0, thap = bien[1 - cao], tren = bien[cao] || bien[0], yT = thap ? -72 - thap.h : 0, y = b => b === thap ? yT : !thap ? -84 - b.h : o.duoi ? yT - 3 - b.h : yT - 26 + thap.h - b.h; // y: mép trên của tấm. Ngã ba hai tấm cùng một phía cột nên xếp trên dưới
  const L = 4 - y(tren); g.fillStyle = '#8b8790'; g.strokeStyle = '#1d1a26'; g.lineWidth = 1.5; g.fillRect(-2.5, -L, 5, L); g.strokeRect(-2.5, -L, 5, L);
  for (const b of bien) {
    const { k, head, t, w, h } = b, side = k || o.duoi ? -1 : 1;
    g.save(); g.transform(1, k ? .5 : -.5, 0, 1, 0, y(b) + 19); g.translate(side * (w / 2 + 1), 0);
    g.fillStyle = '#1f4e9e'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.roundRect(-w / 2, -19, w, h, 3); g.fill(); g.stroke();
    t.forEach((l, q) => ink(l, 0, 6 + q * 17, 17, '#fff', .42)); ink(head, 0, -11, 12, '#fff', .42); g.restore();
  }
  g.restore();
}
const BOARDS = [{ size: 25, up: 112, bg: '#c4211b', ink: '#ffdc45', edge: '#7d120f', leg: '#8b8790' }, { size: 17, up: 36, bg: '#17724a', ink: '#fff', edge: '#fff', leg: '#8b8790' }, { size: 12, up: 14, bg: '#f4e8c8', ink: '#a3241c', edge: '#7a5230', leg: '#7a5230' }];
function drawBoard(o) {
  const b = BOARDS[o.kind], t = tr(o.text).split('\n');
  g.save(); g.globalAlpha = playing && o.hides && (o.hides(me.x, me.y) || o.hides(goal.cx, goal.cy)) ? .3 : 1; // che xe hoặc điểm đón trả thì mờ đi
  g.translate(o.sx, o.sy); g.transform(1, o.tilt, 0, 1, 0, 0);
  g.font = `700 ${b.size}px So0, Handjet, ui-monospace, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = Math.max(...t.map(l => g.measureText(l).width)) + b.size, h = t.length * b.size + b.size * .4, y = -b.up - h, leg = o.w ? o.w / 2 : w / 2 - b.size * .6;
  g.fillStyle = b.leg; g.strokeStyle = '#1d1a26'; g.lineWidth = 1; if (!o.w) for (const x of [-leg, leg]) { g.fillRect(x - 2, y - 4, 4, 4 - y); g.strokeRect(x - 2, y - 4, 4, 4 - y); }
  if (o.w) { g.beginPath(); for (const q of [y + 3, y + h - 3]) { g.moveTo(-leg, q); g.lineTo(leg, q); } g.stroke(); } // dây căng băng rôn giữa hai cột
  g.fillStyle = b.bg; g.strokeStyle = b.edge; g.lineWidth = 2; g.beginPath(); g.roundRect(-w / 2 + 2, y, w - 4, h, 2); g.fill(); g.stroke();
  t.forEach((l, q) => ink(l, 0, y + b.size * (q + .75), b.size, b.ink));
  g.restore();
}
// Ô tô chỉ chạy thẳng nên cần 2 hướng: chạy về phía mình và chạy ra xa; chiều còn lại lật gương
// Đường ướt: phủ sẫm cả mặt đất, vũng nước đọng theo khúc đường, giọt mưa loang trên vũng. vung_nuoc.webp: sáu ô 256
function vungNuoc(i, j) {
  const l = [], X = start(0, i), Y = start(1, j), wx = wide(0, i), wy = wide(1, j), them = (n, x, y) => l.push([X + x, Y + y, hash(i * 9 + n, j, 151) % 6, .8 + hash(i * 9 + n, j, 152) % 60 / 100]);
  for (let n = 0; n < 6; n++) them(n, wx + 2 + n * 4 + hash(i * 9 + n, j, 153) % 20 / 10, .8 + hash(i * 9 + n, j, 154) % 100 / 100 * (wy - 1.6));
  if (!dong(i, j)) for (let n = 6; n < 9; n++) them(n, .8 + hash(i * 9 + n, j, 154) % 100 / 100 * (wx - 1.6), wy + 2 + (n - 6) * 4.4 + hash(i * 9 + n, j, 153) % 20 / 10);
  return l;
}
function veUot(o, vis) {
  g.save(); g.globalAlpha = wet; g.fillStyle = 'rgba(14,20,38,.34)'; { const [cx, cy] = proj(me.x, me.y), a = W / Z + 400, b = H / Z + 400; g.fillRect(cx - a, cy - b, a * 2, b * 2); }
  if (puddles) for (const [i, j] of o) for (const [x, y, k, co] of vungNuoc(i, j)) {
    const [sx, sy] = proj(x, y), r = 48 * co; if (!vis(sx, sy, 60, 40)) continue;
    g.globalAlpha = .5 * wet; g.drawImage(puddles, k * 256, 0, 256, 256, sx - r, sy - r, r * 2, r * 2);
    if (!calm) for (let q = 0; q < 2; q++) { const t = (clock * 1.3 + hash(k, q, i + j) % 97 / 97 + q / 2) % 1; g.globalAlpha = (1 - t) * .7 * wet; g.strokeStyle = '#e4eef8'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(sx + (q ? 12 : -10) * co, sy + (q ? 3 : -2) * co, 2 + t * 9, 1 + t * 4.5, 0, 0, 7); g.stroke(); }
  }
  g.restore();
}
// Đèn tín hiệu kéo thành vệt trên mặt đường ướt
function veSoi(posts) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 * wet;
  for (const o of posts) if (o.on >= 0) { const m = o.flip ? -1 : 1, c = GLOW[['do', 'vang', 'la'][o.on]]; g.drawImage(c, o.sx + 10 * m - 13, o.sy - 6, 26, 74); }
  g.restore();
}
// Kính ướt: sương mỏng sát rìa, nhiều giọt đọng rồi tuột xuống, giữa màn hình để trống cho dễ nhìn đường
function veKinh() {
  if (fogArt) { g.globalAlpha = wet * (.45 - .2 * dark()); g.drawImage(fogArt, 0, 0, W, H); }
  if (dropArt) for (let n = 0; n < 110; n++) {
    const T = 5 + hash(n, 0, 161) % 60 / 10, c = calm ? n * 7 : clock / T + hash(n, 1, 161) % 97 / 97, v = Math.floor(c), t = calm ? .4 : c - v;
    const x = hash(n, v, 162) % 1000 / 1000 * W, y0 = hash(n, v, 163) % 1000 / 1000 * H, xa = Math.min(1, Math.hypot(x / W - .5, y0 / H - .5) * 2.2), r = ((n % 4 ? 5 : 11) + hash(n, v, 164) % 9) * xa, chay = n % 3 ? 0 : Math.max(0, t - .55) / .45;
    if (xa < .6) continue;
    const k = chay ? 3 : hash(n, v, 165) % 3, s = r * 2 * Math.min(1, t * 8), y = y0 + chay * chay * H * .3; g.globalAlpha = wet * Math.min(1, (1 - t) * 6);
    g.drawImage(dropArt, k * 96, 0, 96, 96, x - s / 2, y - s / 2, s, s);
  }
  g.globalAlpha = 1;
}
// Bóng đổ viền mềm: chồng sáu lớp mỏng, lớp ngoài rộng hơn
function bongMem(mau, hinh) { g.fillStyle = mau; for (let k = .7; k < 1.25; k += .1) { g.beginPath(); hinh(k); g.fill(); } }
function drawAuto(b, x, y) {
  g.save(); g.translate(x, y); g.scale(long(b), long(b));
  const nho = b.auto === 2 ? .8 : 1; // xe nhỏ (mẫu 2) gầm ngắn hơn
  const [j, lat] = goc16(b.h), c = b.auto - 1, [dx, dy] = step(b.h, 1);
  bongMem('rgba(25,20,35,.06)', k => { for (const [a, n] of [[-1.7, -.8], [1.7, -.8], [1.7, .8], [-1.7, .8]]) { const [p, q] = proj(dx * a - dy * n, dy * a + dx * n); g.lineTo(p * nho * k, q * nho * k + 3); } });
  if (lat) g.scale(-1, 1);
  g.drawImage(autos[c / 6 | 0], j * 440, c % 6 * 400, 440, 400, -110, -145, 220, 200); // oto16_0, oto16_1: ô 440x400, 9 góc x 6 xe, tâm xe ở (220, 290)
  const l = MAM[c][j];                                             // mâm cắt riêng, xoay trong vành bầu dục
  for (let i = 0; i < l.length; i += 4) { if (c === BAGAC - 1 && i) break; g.save(); g.translate(l[i] / 2, l[i + 1] / 2); g.scale(l[i + 2] / 2, l[i + 3] / 2); g.rotate(b.roll || 0); g.drawImage(mam, ((j - 1) * 2 + i / 4) * 64, c * 64, 64, 64, -1, -1, 2, 2); g.restore(); } // bánh trước ba gác có càng che nên đứng yên
  if (c > 8) {                                                    // đèn ưu tiên chớp đỏ, xanh cả ngày lẫn đêm
    const t = NOC[c - 9][j]; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .85;
    for (const q of calm ? [0, 1] : [clock * 5 % 2 | 0]) g.drawImage(GLOW[q ? 'xanh' : 'do'], t[q * 2] - 20, t[q * 2 + 1] - 20, 40, 40);
  }
  g.restore();
}
// xe_quay.webp: mỗi hàng một xe; cột 0-3 chéo trước, 4-5 bẻ lái trái/phải, 6-9 ngang, 10-13 chéo sau
function wheelCol(b, row, flip) {
  const d = (b.steer || 0) * (flip ? -1 : 1);
  if (row === 1 && Math.abs(d) > .15) return d > 0 ? 5 : 4;
  const f = (b.roll || 0) / (Math.PI / 2) & 3; return row === 1 ? f : (row === 2 ? 6 : 10) + f;                   // hướng 3 xe chạy sang trái, hình đã vẽ sẵn bánh quay ngược kim đồng hồ
}
function drawBike(b, x, y) {
  const minh = b === me, [j, lat16] = goc16(b.hv ?? b.h), [row, lat8] = dirOf(b.h), flip = minh ? lat16 : lat8, [s, ha] = minh ? [108 / CELL, 0] : coXe(b, row);
  if (b.cop) {                                                    // quầng đèn đỏ, xanh luân phiên hắt xuống đường
    const red = calm || (clock * 4 | 0) % 2, glow = g.createRadialGradient(x, y - 10, 4, x, y - 10, 62);
    glow.addColorStop(0, red ? 'rgba(255,50,40,.6)' : 'rgba(50,120,255,.65)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = glow; g.beginPath(); g.ellipse(x, y, 62, 34, 0, 0, 7); g.fill();
  }
  if (minh) { const c = Math.abs(4 - j), nga = [0, .23, .46, .8, 0][c] * Math.sign(4 - j) * (flip ? -1 : 1); bongMem('rgba(25,20,35,.07)', k => g.ellipse(x + 3, y + 2, [36, 36, 36, 27, 18][c] * k, [11, 11, 11, 15, 20][c] * k, nga, 0, 7)); }
  else bongMem('rgba(25,20,35,.07)', k => g.ellipse(x + 3, y + 2, (row === 0 || row === 4 ? 18 : 36) * k, (row === 0 || row === 4 ? 20 : 11) * k, row === 2 || row === 0 || row === 4 ? 0 : flip ? -.46 : .46, 0, 7));
  g.save(); g.translate(x, y + ha); if (flip) g.scale(-1, 1);
  if (!b.down && b.hurt && (b.hurt * 10 | 0) % 2) g.globalAlpha = .35;
  if (b === me) { g.translate(0, -(me.lift || 0)); g.scale(s, s); g.translate(-CELL / 2, FEET - CELL); const be = (me.steer || 0) * (flip ? -1 : 1); drawMe(g, j, order, j < 6 && Math.abs(be) > .15 ? be > 0 ? -1 : -2 : (me.roll || 0) / (Math.PI / 2) & 3); }
  else if (b.cop) g.drawImage(patrol, (row > 0 && row < 4 ? wheelCol(b, row, flip) : row ? 15 : 14) * CELL, 0, CELL, CELL, -CELL * s / 2, -(CELL - FEET) * s, CELL * s, CELL * s);
  else { g.scale(s, s); g.translate(-CELL / 2, FEET - CELL); if (spins && row > 0 && row < 4) g.drawImage(b.dye ? dyed.spins : spins, wheelCol(b, row, flip) * CELL, b.k * CELL, CELL, CELL, 0, 0, CELL, CELL); else g.drawImage(b.dye ? dyed.bikes : bikes, b.k * CELL, row * CELL, CELL, CELL, 0, 0, CELL, CELL); }
  g.restore();
}
// nga.webp: hàng 0 xe đổ, 1 người văng, 2 ngồi choáng
function drawPose(img, col, row, x, y, z, a, flip) {
  const s = 108 / CELL;
  g.fillStyle = 'rgba(25,20,35,.38)'; g.beginPath(); g.ellipse(x, y, z ? 18 : 28, z ? 8 : 11, 0, 0, 7); g.fill();
  g.save(); g.translate(x, y - z - 30); g.rotate(a); if (flip) g.scale(-1, 1);
  g.drawImage(img, col * CELL, row * CELL, CELL, CELL, -54, 30 + 10 - (CELL - 16) * s, 108, 108); g.restore();
}
// fly, sit: [ảnh, cột, hàng] lúc văng và lúc ngồi choáng
function drawFaller(x, y, fly, sit, flip, t = DOWN - me.down) {
  if (t < .55) return drawPose(...fly, x, y, Math.sin(t / .55 * Math.PI) * 70, (flip ? -1 : 1) * t / .55 * Math.PI * 2, flip);
  drawPose(...sit, x, y, 0, 0, flip);
  g.fillStyle = '#ffc83d'; g.strokeStyle = '#1d1a26'; g.lineWidth = 2;  // sao quay trên đầu
  for (let i = 0; i < 4; i++) {
    const a = t * 6 + i * Math.PI / 2, cx = x + Math.cos(a) * 24, cy = y - 76 + Math.sin(a) * 8;
    g.beginPath(); for (let p = 0; p < 10; p++) { const r = p % 2 ? 3 : 7, q = p * Math.PI / 5 - Math.PI / 2; g.lineTo(cx + Math.cos(q) * r, cy + Math.sin(q) * r); } g.closePath(); g.stroke(); g.fill();
  }
}
// Bong bóng thoại bằng chữ, tự xuống dòng
const daNoi = [];                                                  // khung các câu thoại đã vẽ ở khung hình này
function speech(x, y, text, day) { text = tr(text);                                 // day: đáy cụm nhãn ở đầu màn; người đi đường nói thì né nó và né câu đã vẽ
  g.font = '600 20px So0, Handjet, ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = ['']; for (const w of text.split(' ')) { const k = lines.length - 1, t = lines[k] ? lines[k] + ' ' + w : w; if (lines[k] && g.measureText(t).width > 150) lines.push(w); else lines[k] = t; }
  const w = Math.max(...lines.map(l => g.measureText(l).width)) + 24, h = lines.length * 19 + 14; x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x));
  if (day) { if (y < day) return; y = Math.max(y, day + 20 + h); if (daNoi.some(o => Math.abs(o[0] - x) < (o[2] + w) / 2 + 4 && o[1] - o[3] - 14 < y && y - h - 14 < o[1])) return; }
  daNoi.push([x, y, w, h]); g.fillStyle = '#fff'; g.strokeStyle = '#1d1a26'; g.lineWidth = 4; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(x - w / 2, y - 14 - h, w, h, 12); g.stroke(); g.fill();
  g.beginPath(); g.moveTo(x - 8, y - 15); g.lineTo(x, y); g.lineTo(x + 8, y - 15); g.stroke(); g.fill();
  g.fillStyle = '#1d1a26'; lines.forEach((l, i) => g.fillText(l, x, y - 14 - h + 17 + i * 19)); return y - 14 - h; // mép trên của bong bóng
}
function bubble(x, y, e) {
  g.fillStyle = '#fff'; g.strokeStyle = '#1d1a26'; g.lineWidth = 4; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(x - 27, y - 62, 54, 48, 14); g.stroke(); g.fill();
  g.beginPath(); g.moveTo(x - 8, y - 15); g.lineTo(x, y); g.lineTo(x + 8, y - 15); g.stroke(); g.fill();
  g.drawImage(emoji, EMO.indexOf(e) * 64, 0, 64, 64, x - 20, y - 58, 40, 40);
}
function drawBit(b) {
  const [x, y] = proj(b.x, b.y), q = b.t / b.life;
  const khoi = b.k === SMOKE, puff = khoi || b.k === BURST || b.k === DUST, s = b.size * (khoi ? .35 + q : puff ? .6 + q * .7 : 1);
  if (!puff) { g.fillStyle = 'rgba(25,20,35,.35)'; g.beginPath(); g.ellipse(x, y, s * .4, s * .18, 0, 0, 7); g.fill(); }
  g.save(); g.globalAlpha = Math.min(1, (1 - q) * (khoi ? 1.2 : puff ? 2 : 6)) * (b.fade || 1); g.translate(x, y - b.z - s * .3); g.rotate(b.a);
  if (b.item >= 0) g.drawImage(goods, b.item * 256, 256, 256, 256, -s / 2, -s / 2, s, s);
  else if (b.k === PARCEL) g.drawImage(parcel, 5 * FX, (b.row ?? 2) * FX, FX, FX, -s / 2, -s / 2, s, s);
  else if (b.k === HELMET && hat) g.drawImage(hats, 5 * FX, (hat - 1) * FX, FX, FX, -s / 2, -s / 2, s, s);
  else g.drawImage(fx, (b.k === HELMET ? who : b.k) * FX, 0, FX, FX, -s / 2, -s / 2, s, s);
  g.restore();
}
// Đèn đường: cột trên vỉa hè, cần vươn ra lòng đường. s: 1 vươn sang phải màn hình, -1 sang trái
function drawLamp(o) {
  const { sx: x, sy: y, s } = o, d = dark(), c = s > 0 ? 0 : 1, w = 218, h = 392, hx = x + s * 43, hy = y - (s > 0 ? 153 : 109); // (hx, hy): mặt kính; cần đi theo dốc 1:2 nên chỗ sáng dưới đất lệch lên hoặc xuống
  const put = row => g.drawImage(lampPost, c * w, row * h, w, h, x - (c ? 77.5 : 31.5), y - 176.5, w / 2, h / 2);
  g.fillStyle = 'rgba(25,20,35,.38)'; g.beginPath(); g.ellipse(x + 3, y, 12, 6, 0, 0, 7); g.fill();
  if (o.co) drawFlag(x, y - 54, s, o.co, 46);                      // ngả ra đường, nằm dưới cần đèn
  put(0);
  if (d) { g.globalAlpha = d; put(1); g.globalAlpha = 1; glow(hx, hy, 46, 'am', 1); glow(hx, y - s * 21, 150, 'am', .75, .55); glow(hx, y - s * 21 - 65, 90, 'am', .25, 1.2); }
}
// Cờ Tổ quốc cán xiên: đai kẹp ở (x, y), ngả về phía dir (-1 trái, 1 phải); seed cho độ xiên, cỡ cờ, nhịp bay khác nhau. co.webp: 6 khung bay
const HOOK = { 4: 108, 10: 108, 16: 108, 24: 134, 25: 134, 26: 195, 34: 104, 35: 138, 37: 195, 40: 112 }; // độ cao gắn cờ ở nhà trệt và nhà có tầng dưới cao; còn lại 155, tường tầng hai
function drawFlag(x, y, dir, seed, len, size = 1) {
  const a = .3 + seed % 7 * .075, z = (.75 + seed % 11 * .05) * size, L = len * (.55 + z / size * .45), tx = x + dir * Math.sin(a) * L, ty = y - Math.cos(a) * L, f = calm ? 0 : ((performance.now() / 150 | 0) + seed) % 6, d = .62 + seed % 3 * .1; // a: độ xiên 17-43 độ, z: cỡ cờ, d: độ rủ của lá cờ
  g.fillStyle = '#1d1a26'; g.fillRect(x - 3.5, y - 6, 7, 3); g.fillRect(x - 3, y - 1, 6, 3);
  g.lineCap = 'round'; for (const [c, w] of [['#1d1a26', 3.4], ['#c9a063', 1.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke(); } g.lineCap = 'butt';
  g.save(); g.transform(dir * Math.cos(d), Math.sin(d), -dir * Math.sin(a), Math.cos(a), tx, ty); g.drawImage(flags, f * 96, 0, 96, 80, -2, -4, 39 * z, 32 * z); g.restore();
}
// Cột điện có công tơ: cot_dien.webp 3 kiểu, ô 150x420. Khoảng nửa số dãy nhà có một cột sát tường, né hẻm; hai khu liền nhau (i chẵn, i lẻ) cùng có hoặc cùng không để cột nào cũng có dây nối
const powerX = (i, j) => {
  if (hash(i >> 1, j, 89) % 9 > 3) return null;
  const A = alley(i, j), q = [6, 1, 5, 7, 0].find(q => 3 * q + 4 <= PX - ROAD && q !== A && lotAt(i, j, q) !== -1);
  return q === undefined ? null : start(0, i) + wide(0, i) + 2.5 + 3 * q;
};
function drawPower(o) {
  g.fillStyle = 'rgba(25,20,35,.38)'; g.beginPath(); g.ellipse(o.sx + 3, o.sy, 13, 6, 0, 0, 7); g.fill();
  g.drawImage(grid, o.pw * 150, 0, 150, 420, o.sx - 37.5, o.sy - 205, 75, 210);
}
// Dây điện từ cột a sang cột b: 3 sợi từ 3 sứ và 1 sợi cáp to thấp hơn. Chia khúc 3 ô, mỗi khúc xếp lớp theo chỗ của nó để không bị nhà bên phải đè lên
const WIRES = [[-14.5, 190, 40], [-.5, 193, 40], [13.5, 195, 40], [-3, 166, 66]];
function wireParts(xa, xb, Y) {
  const n = Math.ceil((xb - xa) / 3), a = proj(xa, Y), b = proj(xb, Y), at = (w, t) => [a[0] + (b[0] - a[0]) * t + w[0], a[1] + (b[1] - a[1]) * t - w[1] + 2 * t * (1 - t) * w[2]];
  return Array.from({ length: n }, (_, m) => ({ d: xa + (xb - xa) * (m + 1) / n + Y, wire: WIRES.map(w => [at(w, m / n), at(w, (m + .5) / n), at(w, (m + 1) / n)]) }));
}
function drawWires(o) {
  g.strokeStyle = '#1b1822'; g.lineJoin = 'round';
  o.wire.forEach((p, k) => { g.lineWidth = k > 2 ? 2.4 : 1.3; g.beginPath(); p.forEach(([x, y], n) => n ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); });
}
// Dây cờ nhỏ giăng ngang hẻm, ngang phố: a, b là hai đầu dây trên màn hình; xe chạy dưới thì mờ đi
const lit2 = [];                                                 // đồ của dịp lễ sáng đèn ban đêm, vẽ quầng sau cùng
function drawString(o) {
  const [x0, y0] = o.a, [x1, y1] = o.b, n = o.n, at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 14], t0 = calm ? 0 : performance.now() / 170 | 0;
  if (playing) { const [mx, my] = proj(me.x, me.y); if (mx > Math.min(x0, x1) - 20 && mx < Math.max(x0, x1) + 20 && Math.abs(my - 35 - (y0 + y1) / 2) < 75) g.globalAlpha = .4; }
  g.strokeStyle = '#2a2430'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, y0); for (let k = 1; k <= 8; k++) g.lineTo(...at(k / 8)); g.stroke();
  for (let k = 0; k < n; k++) { const [x, y] = at((k + .5) / n); if (deco && (DIP !== 'le' || k & 1)) { g.drawImage(deco, 768, 0, 56, 72, x - 10.5 + Math.sin(t0 / 4 + k), y - 1, 21, 27); if (dark()) lit2.push([x, y + 12]); } else g.drawImage(flags, (t0 + k * 2 + o.seed) % 6 * 96, 160, 96, 80, x - 12, y - 1, 24, 20); } // hàng 2: cờ treo dọc
  g.globalAlpha = 1;
}
// Nhà quay mặt qua phải: lật hình nhà có sẵn, riêng bảng hiệu kéo xiên lại cho chữ đọc xuôi. BANG: mép trên, mép dưới, mép phải (không ghi là 1) của bảng hiệu so với góc nhà; mép trái luôn ở -121
const BANG = { 0: [-102, -73], 1: [-100, -72], 2: [-100, -70], 3: [-100, -70], 4: [-102, -75], 5: [-102, -76], 6: [-102, -73], 7: [-100, -73], 8: [-102, -70], 9: [-103, -70], 10: [-103, -75], 11: [-105, -78], 12: [-112, -64], 13: [-104, -73], 14: [-112, -66], 15: [-108, -76], 16: [-102, -70], 17: [-104, -75], 24: [-133, -105], 25: [-136, -105], 26: [-152, -110], 27: [-116, -90], 28: [-116, -90], 29: [-113, -83], 30: [-106, -82], 35: [-125, -95], 37: [-140, -112], 44: [-122, -93, 14], 45: [-128, -98, 5], 46: [-130, -100, 10] };
const QUAY = [...Array(HOUSES).keys(), 24, 25, 26, 27, 28, 29, 30, 32, 33, 34, 35, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46];
const latNha = (p, ve) => {
  const b = p.lung === undefined && BANG[p.k], R = b?.[2] ?? 1, t = 121 - R, khung = () => { g.moveTo(-121, b[0] - 60.5); g.lineTo(R, b[0] + R / 2); g.lineTo(R, b[1] + R / 2); g.lineTo(-121, b[1] - 60.5); g.closePath(); };
  g.save(); g.translate(p.sx, p.sy); g.save(); g.scale(-1, 1);
  if (b && g.globalAlpha < 1) { g.beginPath(); g.rect(-900, -900, 1800, 1800); khung(); g.clip('evenodd'); } // nhà đang mờ: chừa chỗ bảng hiệu, không thì chữ ngược bên dưới lộ ra
  ve(); g.restore(); if (b) { g.transform(1, -1, 0, 1, t, -t / 2); g.beginPath(); khung(); g.clip(); ve(); }
  g.restore();
};
function drawProp(p) {
  if (p.lung !== undefined && !rears) return;
  if (p.lung !== undefined) {                                     // nhà nhìn từ sau lưng: lung.webp, 6 căn
    const ve = () => g.drawImage(rears, p.lung % 6 * 470, 0, 470, 600, -140, -295, 235, 300); g.globalAlpha = veil(p);
    if (p.phai) latNha(p, ve); else { g.save(); g.translate(p.sx, p.sy); ve(); g.restore(); }
    if (dark() && p.on) glow(p.sx + (p.phai ? 60 : -60), p.sy - 75, 46, 'am', .6 * g.globalAlpha); g.globalAlpha = 1; return;
  }
  if (p.k >= GOC && corner) {                                     // nhà góc: hai mặt đều có cửa, đèn bật cả hai bên
    const al = g.globalAlpha = veil(p); g.drawImage(corner, (p.k - GOC) * 520, 0, 520, 920, p.sx - 130, p.sy - 450, 260, 460);
    if (dark() && p.on) for (const f of [-1, 1]) { glow(p.sx + f * 62, p.sy - 70, 62, 'am', .8 * al); if (SHOP[p.k]) glow(p.sx + f * 62, p.sy - 118, 60, SHOP[p.k], .5 * al), glow(p.sx + f * 100, p.sy + 4, 95, SHOP[p.k], .4 * al, .5); else glow(p.sx + f * 60, p.sy - 200, 40, 'am', .6 * al); }
    g.globalAlpha = 1; return;
  }
  const k = p.k >= GOC ? p.k % HOUSES : p.k, tam = k > 23 && !props2, big = !tam && k in BIG, C = big ? LCELL : k < 24 || tam ? PCELL : PCELL2, w = C.w / 2, h = C.h / 2, [img, lamps, n, cols] = big ? [large, panes3, BIG[k], 2] : k < 24 || tam ? [props, panes, tam ? k % HOUSES : k, 6] : [props2, panes2, k === 37 ? 7 : k > 37 ? k - 26 : k - 24, 6], X = p.sx - C.ax / 2, Y = p.sy - C.ay / 2;
  const d = dark(), al = veil(p.nha || p), f = p.phai ? -1 : 1; g.globalAlpha = al;
  const tree = k === HOUSES ? hash(p.d * 4 | 0, 7, 5) % 5 : 0;   // cay.webp: bàng, phượng, bằng lăng, cau; 0 là cây cũ
  if (tree) { g.fillStyle = 'rgba(25,20,35,.3)'; g.beginPath(); g.ellipse(p.sx, p.sy - 4, 34, 15, 0, 0, 7); g.fill(); g.drawImage(plants, (tree - 1) * 380, 0, 380, 400, p.sx - 95, p.sy - 198, 190, 200); }
  else if (p.phai) latNha(p, () => g.drawImage(img, n % cols * C.w, (n / cols | 0) * C.h, C.w, C.h, -C.ax / 2, -C.ay / 2, w, h));
  else g.drawImage(img, n % cols * C.w, (n / cols | 0) * C.h, C.w, C.h, X, Y, w, h);
  if (d && p.on) {                                                // lên đèn: cửa sổ, biển hiệu và cả bên trong quán
    g.globalAlpha = al * d; if (p.phai) latNha(p, () => g.drawImage(lamps, n % cols * w, (n / cols | 0) * h, w, h, -C.ax / 2, -C.ay / 2, w, h)); else g.drawImage(lamps, n % cols * w, (n / cols | 0) * h, w, h, X, Y, w, h);
    for (const [x, y] of WIN[k]) glow(p.sx + f * x, p.sy + y, 30, 'am', .75 * al);
    const c = SHOP[k], m = big ? 65 : 0; if (c) { for (const [x, y] of [[-100, -132], [-60, -118], [-20, -104]]) { glow(p.sx + f * (x - m), p.sy + y, 40, 'trang', .9 * al); glow(p.sx + f * (x - m), p.sy + y, 70, c, .35 * al); } if (!big) for (const [x, y] of [[-96, -78], [-60, -58], [-24, -42]]) glow(p.sx + f * x, p.sy + y, 44, 'trang', .8 * al); glow(p.sx - f * (64 + m), p.sy - 58, 90, 'am', .85 * al); glow(p.sx - f * (100 + m), p.sy + 6, 100, c, .45 * al, .5); }
  } else if (d && k > HOUSES && k < 24 && k !== TABLE) glow(p.sx - 20, p.sy - 45, 95, 'am', .85);
  g.globalAlpha = 1;
}
// Hồ nước: ho_nuoc.webp là hồ đứng yên; song_ca.webp hàng trên 6 khung gợn sóng, hàng dưới 6 khung cá nhảy. Đồng hồ là clock nên tạm dừng thì hồ cũng đứng
function drawPond(o) {
  if (o.ho.san) { if (pitch) { const cao = 960 * pitch.height / pitch.width; g.drawImage(pitch, o.sx - 480, o.sy - cao / 2, 960, cao); } return; } // san_bong.webp: tâm hình là tâm sân
  const { a, b } = o.ho, dai = a !== b && pondLong, w = Math.hypot(a, b) * 2 * HX, hinh = dai ? pondLong : pond;
  const cho = n => { const h = hash(n, o.seed, 132), x = ((h % 100) / 100 - .5) * a, y = ((h >>> 8) % 100 / 100 - .5) * b; return [o.sx + (x - y) * HX, o.sy + (x + y) * HY]; }; // chỗ sóng lan, cá nhảy: nửa giữa hồ
  g.save(); g.translate(o.sx, o.sy); if (dai && b > a) g.scale(-1, 1); const cao = dai ? w * hinh.height / hinh.width : w / 2; g.drawImage(hinh, -w / 2, -cao / 2, w, cao); g.restore(); if (calm || !waves) return; // hồ dài nằm dọc phố kia thì lật hình
  const so = 3 + (Math.max(a, b) > 6) * 2;
  for (let n = 0; n < so; n++) { const q = clock / 3.4 + n / so + o.seed % 97, v = Math.floor(q), [x, y] = cho(v * so + n), c = Math.min(110, 30 * Math.min(a, b)); g.globalAlpha = .75; g.drawImage(waves, Math.min(5, (q - v) * 6 | 0) * 180, 0, 180, 180, x - c / 2, y - c / 2, c, c); }
  g.globalAlpha = 1; const q = clock / CA_NHAY + o.seed % 89 / 89, v = Math.floor(q), f = (q - v) * CA_NHAY / .17 | 0; // mỗi CA_NHAY giây một con cá nhảy, sáu khung trong một giây
  if (f < 6) { const [x, y] = cho(v + 500), c = 88, m = hash(v, o.seed, 133) % 2 ? -1 : 1; g.save(); g.translate(x, y); g.scale(m, 1); g.drawImage(waves, f * 180, 180, 180, 180, -c / 2, -c * .78, c, c); g.restore(); }
}
const CA_NHAY = 6;
let pitch = null, pond = null, pondLong = null, waves = null, corner = null, meadow = null, rears = null, yard = null, parkArt = null;
const doMo = new Map(); let moT = 0, moDt = 0;                     // độ mờ đang có của từng nhà, đổi từ từ cho khỏi chớp
const veil = p => {
  const id = p.k + '|' + (p.sx | 0) + '|' + (p.sy | 0); let o = doMo.get(id); if (o?.t === moT) return o.a;
  if (doMo.size > 900) doMo.clear();
  const truoc = [0, 2.5, 5].map(n => { const [x, y] = step(me.h, n * Math.min(1, Math.abs(me.v) / 5)); return [me.x + x, me.y + y]; }); // cả quãng sắp chạy tới, để nhà mờ trước khi xe chui ra sau
  const a = playing && [...truoc, [goal.cx, goal.cy], ...muiO ? [muiO] : []].some(([x, y]) => x + y < p.d && behind(p, ...proj(x, y))) ? .16 : 1;
  o = { t: moT, a: o ? o.a + (a - o.a) * Math.min(1, moDt * 7) : a }; doMo.set(id, o); return o.a;
}; // nhà che xe hoặc che điểm đón trả thì mờ đi, kéo theo cờ treo trên nhà
// Chiều cao thật của từng hình nhà tính từ điểm neo, theo k; thay ảnh nhà thì đo lại
const CAO_GOC = [426, 349, 279, 405, 342, 272];
const TALL = [298, 373, 308, 379, 218, 299, 297, 372, 310, 379, 217, 298, 298, 373, 306, 374, 219, 299, 174, 126, 55, 134, 130, 0, 268, 268, 344, 302, 380, 322, 363, 566, 300, 372, 232, 246, 434, 355, 308, 358, 214, 319, 361, 313, 360, 348, 316, 486, 308, 0, ...CAO_GOC];
const behind = (p, x, y) => { const b = p.k in BIG; if (p.k >= GOC) return Math.abs(x - p.sx) < 135 && y < p.sy + 8 && y > p.sy - TALL[p.k] - 12; return Math.abs((x - p.sx) * (p.phai ? -1 : 1) + (b ? 60 : 20)) < (b ? 200 : 135) && y < p.sy + 8 && y > p.sy - (p.cao || TALL[p.k]) - 12; }; // điểm (x, y) trên màn hình có nằm sau hình nhà không
// Tấm mũi tên nổi trên mặt đường, nằm yên ở phía gần của giao lộ, ngay sau vạch qua đường để chờ đèn cũng thấy. Giao lộ nào cũng có một cái. Xanh: sắp tới hoặc chạy thẳng; cam: bẻ lái. Không dùng trắng, vàng để khỏi lẫn với vạch kẻ đường
// Đường giữa thân của từng hình trong ô 160 px: đi được d px thì tới đâu, xoay bao nhiêu; số cuối là chiều dài
const DUONG_MUI = [
  d => [80, 146 - d, 0, 100],
  d => { const a = Math.min(Math.max((d - 58) / 40, 0), Math.PI / 2); return [77 - 40 * Math.cos(a) + Math.max(0, d - 121), 146 - Math.min(d, 58) - 42 * Math.sin(a), a, 164]; },
  d => { const a = Math.min(Math.max((d - 72) / 43, 0), Math.PI); return [89 + 43 * Math.cos(a), 144 - Math.min(d, 72) - 43 * Math.sin(a) + Math.max(0, d - 207), -a, 238]; },
];
const muiVe = document.createElement('canvas'); muiVe.width = 520; muiVe.height = 280;
let muiArt = null, muiO = null, choU = null;                                                   // chỗ đặt chữ U, giữ nguyên tới khi quay xong
// Dải phân cách: bó vỉa vẽ thẳng xuống mặt đường, cây và biển xếp vào list để che nhau đúng với xe. dai_pc.webp, ô 160x260, cây hàng rào mép dưới giữa ô ở (80, 230), món đứng gốc ở (80, 256): 0 hàng rào xanh, 1 bông trang, 2 chuỗi ngọc, 3 cau, 4 biển cấm ngược chiều và đi bên phải, 5 chậu cúc, 6 lưng cột biển đó
let daiPC = null;
// Bờ sông, ranh giới bản đồ: vỉa hè, bãi cỏ, hàng cây, bờ đất lở, rồi sông; bên kia sông là rặng dừa, nhà sàn.
// bo_song.webp, ô 240: 0-1 khúc bờ đất lở (bờ bên kia), 2 lau sậy, 3 dừa nước, 4 đá rêu, 5 cầu ao. bo_xa.webp, ô 240: 0 dừa, 1 nhà sàn, 2 bần đước, 3 tre, 4 bụi thấp, 5 bàng. do_song.webp, ô 240: 0 ghe, 1 xuồng ba lá, 2 sà lan, 3 lục bình
let nuocSong = null, songArt = null, boArt = null, boXa = null, vitArt = null, cheoArt = null; // vit.webp, ô 240: 0-2 vịt trắng, 3-5 vịt cỏ, mỗi con hai nhịp bơi rồi chúi đầu
const uon = x => (Math.sin(x * .13) * 1.5 + Math.sin(x * .29 + 2) * 1.1 + Math.sin(x * .71 + 1) * .4 + Math.sin(x * 2.3) * .13) * .62; // bờ lượn vô ra thành vũng, thành doi đất, chỗ rộng chỗ hẹp
const mepBo = x => BO_Y - 5.3 + uon(x), mepXa = x => BO_Y - 20 + uon(x * .8 + 40) * 1.4;
function veSong(R, list, vis) {
  if (me.y - R > BO_Y) return;
  const x0 = Math.floor(me.x - R), x1 = Math.ceil(me.x + R), dai = (a, b, mau) => { g.fillStyle = mau; g.beginPath(); for (let x = x0; x <= x1; x += .5) g.lineTo(...proj(x, a(x))); for (let x = x1; x >= x0; x -= .5) g.lineTo(...proj(x, b(x))); g.fill(); }, k = y => () => BO_Y - y, cach = (f, d) => x => f(x) + d;
  dai(k(80), cach(mepXa, .1), CO(g)); dai(k(80), cach(mepXa, .1), 'rgba(28,62,66,.38)'); // đất bên kia, ngả xanh cho xa
  dai(mepXa, cach(mepBo, .2), '#4a7f74'); if (nuocSong) { const p = g.createPattern(nuocSong, 'repeat'); p.setTransform(new DOMMatrix([.5, 0, 0, .5, 0, 0])); dai(mepXa, cach(mepBo, .2), p); }
  dai(cach(mepXa, -.15), cach(mepXa, .25), '#5b4a34'); dai(cach(mepXa, .3), cach(mepXa, 2.6), 'rgba(20,45,38,.3)'); // bùn và bóng cây ngả xuống nước
  for (let n = 9; n; n--) dai(x => mepBo(x) - n * .34 + Math.sin(x * 1.7 + n) * .1, cach(mepBo, .1), 'rgba(140,122,78,.085)'); // nước cạn dần vô bờ, lộ màu phù sa, không có viền
  if (!calm) for (const [d, a] of [[.55, .4], [1.25, .2]]) { g.strokeStyle = `rgba(226,240,226,${a})`; g.lineWidth = 1.5; g.beginPath(); for (let x = x0; x <= x1; x += .5) { const q = proj(x, mepBo(x) - d + Math.sin(clock * 1.1 + x * .9) * .14); Math.sin(x * 1.31 + d * 9) > -.35 ? g.lineTo(...q) : g.moveTo(...q); } g.stroke(); } // sóng vỗ mép bờ, đứt khúc
  dai(cach(mepBo, -.25), cach(mepBo, .5), '#5d452c'); dai(cach(mepBo, .05), cach(mepBo, .55), '#8a6840'); dai(x => mepBo(x) + .35 + Math.sin(x * 4.1) * .12, k(1.7), CO(g)); // bờ đất, rồi cỏ
  dai(k(1.75), k(0), '#6d5a5c'); dai(k(1.65), k(.1), '#d9b3a0'); dai(k(1.52), k(.23), GACH(g));
  if (sonSon) for (let x = Math.floor(x0 / 11) * 11; x < x1; x += 11) for (const y of [.23, 1.65]) son(g, 2, proj(x, BO_Y - y), proj(x + 11, BO_Y - y), proj(x, BO_Y - y + .13), 1530);
  const them = (x, y, anh, n, co, neo, d = 0) => { const [sx, sy] = proj(x, y); if (vis(sx, sy, co, co)) list.push({ d: x + y + d, sx, sy, song: n, anh, co, neo }); };
  if (waves && !calm) for (let n = 0; n < 12; n++) { // gợn sóng rải giữa sông, thỉnh thoảng cá nhảy
    const q = clock / 3.4 + n / 12, v = Math.floor(q), o = Math.floor(me.x / 30), h = hash(v * 12 + n, o, 134), [x, y] = proj(o * 30 - 25 + h % 800 / 10, BO_Y - 8.5 - (h >>> 10) % 100 / 100 * 8), ca = h % 4 === 0; if (!vis(x, y, 60, 60)) continue;
    g.globalAlpha = ca ? 1 : .6; const f = Math.min(5, (q - v) * (ca ? 14 : 6) | 0); if (!ca || (q - v) * 14 < 6) g.drawImage(waves, f * 180, ca ? 180 : 0, 180, 180, x - 45, y - (ca ? 70 : 45), 90, 90); g.globalAlpha = 1;
  }
  for (let x = Math.ceil(x0 / 4.5) * 4.5; x < x1; x += 4.5) { // hàng cây thẳng lối, ghế đá ngó ra sông xen giữa
    const [sx, sy] = proj(x, BO_Y - 2.9), n = Math.round(x / 4.5); if (vis(sx, sy, 130, 360)) list.push({ d: x + BO_Y - 3.3, sx, sy, k: HOUSES, prop: 1 });
    if (parkArt && mod(n, 3) === 0) { const [a, b] = proj(x + 2.2, BO_Y - 2.5); if (vis(a, b, 90, 150)) list.push({ d: x + BO_Y - .5, sx: a, sy: b, vuon: 1 }); }
    if (meadow) { const h = hash(n, 5, 137), [a, b] = proj(x + 1 + h % 20 / 10, mepBo(x + 2) + 1.1 + (h >>> 6) % 10 / 9); if (h % 4 && vis(a, b, 80, 90)) list.push({ d: x + BO_Y - 5, sx: a, sy: b, bai: [0, 1, 2, 5][(h >>> 10) % 4], lat: h >>> 14 & 1 }); }
  }
  for (let i = cell(0, x0).i; i <= cell(0, x1).i; i++) for (let n = 0; n < 4; n++) { const x = start(0, i) + wide(0, i) + 3.2 + n * 6.4, [sx, sy] = proj(x, BO_Y - .25); if (x < start(0, i + 1) - 1 && vis(sx, sy, 200, 260)) list.push({ d: x + BO_Y - .25, sx, sy, s: -1, street: 1, co: hash(i * 9 + n, BO, 95) % 3 ? 0 : 1 + hash(i * 9 + n, BO, 92) % 1000 }); }
  if (boArt) for (let n = Math.floor(x0 / 2.6); n * 2.6 < x1; n++) { // mép nước: lau sậy, dừa nước, đá mọc thành cụm, chừa vài khoảng trống ngó ra sông; lâu lâu có cái cầu ao
    const h = hash(n, 6, 138), k = h % 12, x = n * 2.6 + (h >>> 8) % 10 / 7, cum = hash(Math.floor(n / 4), 9, 141) % 3; if (k > 8 || !cum && k < 8 || k === 8 && hash(n, 6, 143) % 3) continue;
    them(x, mepBo(x) - (k === 8 ? 1.5 : .1 + (h >>> 12) % 8 / 10), boArt, [2, 2, 2, 3, 3, 4, 4, 4, 5][k], [150, 165, 125, 175, 155, 105, 85, 125, 170][k], k > 7 ? .62 : k > 4 ? .68 : .87);
  }
  if (boXa) for (let n = Math.floor(x0 / 3.1); n * 3.1 < x1; n++) { const x = n * 3.1, h = hash(n, 7, 139), k = [0, 0, 2, 2, 3, 3, 5, 4, 4, 1][h % 10]; them(x, mepXa(x) + .2, boXa, 4, 170, .72, -1); them(x + (h >>> 5) % 10 / 8, mepXa(x) - .4 - (h >>> 9) % 10 / 10, boXa, k, k === 1 ? 200 : 190, k === 1 ? .8 : .93); them(x + 1.2, mepXa(x) - 3.2, boXa, [0, 3, 5][(h >>> 13) % 3], 200, .93); }
  const troi = (x, v, r) => me.x - r + mod(x + (calm ? 0 : clock * v) - me.x + r, 2 * r); // trôi mãi theo dòng, ra khỏi tầm nhìn thì vòng lại đầu kia
  const nhip = (n, a) => calm ? 0 : Math.sin(clock * 1.7 + n * 2) * a;
  for (const [n, v, y, k, co] of [[0, .9, 12.9, 0, 185], [1, .5, 9.4, 1, 145], [2, .7, 15.8, 2, 220], [3, 1.1, 14.2, 0, 180], [4, .42, 9.8, 1, 135]]) { // ghe nào cũng chạy, nhấp nhô, lắc lư, rẽ sóng sau đuôi
    const cheo = k === 1 && cheoArt, nc = calm ? 0 : clock / 2.6 + n * .37; if (!cheo && !songArt) continue; // một vòng chèo 2,6 giây, sáu nhịp; đẩy nước tới đâu xuồng lướt tới đó
    const x = troi(n * 23, v, 57) + (cheo ? Math.sin((nc % 1) * 6.283 - 2.4) * .16 : 0), Y = BO_Y - y + Math.sin(x * .12 + n) * .4, [sx, sy] = proj(x, Y); if (!vis(sx, sy, 300, 200)) continue;
    if (!calm) for (let q = 0; q < 4; q++) { const f = (clock * .7 + q / 4) % 1, d = co / 95 + f * 3.2, r = .25 + f * .9; g.strokeStyle = `rgba(228,242,232,${.5 * (1 - f)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(...proj(x - d - .7, Y - r)); g.quadraticCurveTo(...proj(x - d + .5, Y), ...proj(x - d - .7, Y + r)); g.stroke(); }
    list.push({ d: x + Y, sx, sy: sy + nhip(n, 2.2), song: cheo ? Math.floor(nc % 1 * 6) : k, anh: cheo || songArt, co: cheo ? co * 1.1 : co, neo: cheo ? .7 : .6, lac: nhip(n + .6, .022) });
  }
  if (songArt) for (let m = 0; m < 4; m++) for (let n = 0, x0 = troi(m * 21 + 6, .17, 42), y0 = [8.8, 13.6, 11, 15.8][m]; n < [9, 6, 7, 5][m]; n++) { const h = hash(n, m, 136); them(x0 + (h % 100 / 100 - .5) * 4.6, BO_Y - y0 + ((h >>> 8) % 100 / 100 - .5) * 2.3 + nhip(n + m, .03), songArt, 3, 66 + (h >>> 16) % 34, .55); } // lục bình kết bè trôi, xen vài bụi lẻ
  if (vitArt) for (let m = 0; m < 2; m++) for (let n = 0, x0 = troi(m * 34 + 14, .3, 34); n < 3 + m; n++) { // bầy vịt nối đuôi, thỉnh thoảng chúi đầu kiếm ăn
    const x = x0 - n * 1.25, y = BO_Y - 7.9 - m * 3.2 + Math.sin(x * .5 + m) * .8 + (n % 2) * .5, q = mod(clock / 7 + n * .37 + m * .5, 1), k = calm ? 0 : q < .16 ? 2 : (clock * 1.5 + n * .4 | 0) % 2, [sx, sy] = proj(x, y); if (!vis(sx, sy, 60, 60)) continue;
    if (!calm) { const f = (clock * .9 + n * .3) % 1; g.strokeStyle = `rgba(228,242,232,${.45 * (1 - f)})`; g.lineWidth = 1.3; g.beginPath(); g.ellipse(sx - 5 - f * 8, sy - f * 4, 11 + f * 12, 5 + f * 6, 0, 0, 7); g.stroke(); }
    list.push({ d: x + y, sx, sy: sy + nhip(n, 1), song: k + (n + m) % 2 * 3, anh: vitArt, co: 62, neo: .66 });
  }
}
function veDai(k, v, a, b, list, vis) {
  const R = .36, cao = 6, at = (o, l, z = 0) => { const [x, y] = k ? proj(o, v + l) : proj(v + l, o); return [x, y - z]; }, ve = (mau, ...q) => { g.fillStyle = mau; g.beginPath(); for (const p of q) g.lineTo(...p); g.fill(); };
  if (!vis(...at((a + b) / 2, 0), (b - a) * HX, (b - a) * HY)) return;
  if (sonSon) for (let o = a; o < b - .01; o += 5.6) { const e = Math.min(b, o + 5.6), dai = (e - o) / 5.6 * 768; son(g, 3, at(o, R, cao), at(e, R, cao), at(o, R), dai); } // thành bó vỉa: 8 sọc trên 5,6 ô
  else for (let o = a, n = 0; o < b - .01; o += .7, n++) { const e = Math.min(b, o + .7); ve(n % 2 ? '#f2c230' : '#3a3540', at(o, R), at(e, R), at(e, R, cao), at(o, R, cao)); } // sọc vàng đen trên mặt đứng
  ve('#f2c230', at(b, -R), at(b, R), at(b, R, cao), at(b, -R, cao));
  ve('#d8d2c8', at(a, -R, cao), at(b, -R, cao), at(b, R, cao), at(a, R, cao));
  if (sonSon) { for (const l of [-R, R - .13]) for (let o = a; o < b - .01; o += 5.6) { const e = Math.min(b, o + 5.6); son(g, 2, at(o, l, cao), at(e, l, cao), at(o, l + .13, cao), (e - o) / 5.6 * 768); } for (const o of [a, b - .15]) son(g, 2, at(o, -R, cao), at(o, R, cao), at(o + .15, -R, cao), 100); }
  ve('#6b4a3a', at(a + .15, -R + .13, cao), at(b - .15, -R + .13, cao), at(b - .15, R - .13, cao), at(a + .15, R - .13, cao));
  if (!daiPC) return;
  const them = (o, hinh) => { const [sx, sy] = at(o, 0, cao); if (vis(sx, sy, 80, 160)) list.push({ d: o + v + (hinh === 3 ? -.05 : hinh > 2 ? .05 : 0), sx, sy, dai: hinh, lat: !k && hinh < 3 }); };
  them(a + .3, 6); them(b - .3, 4); // đầu a đón xe chạy ra xa người xem nên chỉ thấy lưng biển
  if (b - a < 3) return;
  const h = hash(Math.round(a), Math.round(v), 36), N = Math.max(1, Math.round((b - a - 2) / 1.5));
  for (let n = 0; n < N; n++) { const o = a + 1 + (n + .5) * (b - a - 2) / N; them(o, n % 4 === 3 ? 5 : (h + (n >> 2)) % 3); if (n % 4 === 1) them(o + .01, 3); }
}
// Vừa nhận đơn, lấy hàng hay đón khách: có thêm một mũi tên nằm trên đường ngay trước xe, chỉ phía phải chạy, cùng kiểu với mũi tên ở giao lộ; chạy qua khỏi thì thôi
let huongO = null, huong = null;                                    // huongO: điểm tới đã chỉ rồi; huong: chỗ đặt, chiều chỉ
function muiTen(now) {
  if (dan && huongO !== dan.toi) { huongO = dan.toi; huong = {}; }
  const c = dan?.chi, quay = c?.re === 'quay'; muiO = null; if (!quay) choU = null;
  if (!playing || !c || me.down || caught || order.tat || c.re === 'toi') return;
  const A = dan.ds[0], thang = !quay && (c.nga > 0 || c.re === 'thang'), n = thang && A.lo === undefined && next(me.x, me.y, A.k ? 0 : 1, dan.s[0]); // thang: giao lộ sắp tới cứ chạy qua
  const truc = (L, s) => L.k ? [s, 0] : [0, s], lan = (L, s, r) => L.lo !== undefined ? L.v : L.v + (L.k ? 1 : -1) * s * r;
  const xaQua = thang ? !n || n.gap > 18 || (dan.m[0] - (A.k ? me.x : me.y)) * dan.s[0] < n.gap + 3 : c.xa > 18; // chưa tới lúc hiện mũi tên giao lộ
  if (!xaQua) huong = null;                                       // mỗi lúc chỉ một mũi tên: có mũi tên giao lộ rồi thì thôi
  if (huong) {
    const s = c.cho === undefined ? dan.s[0] : Math.sign(c.cho - (A.k ? me.x : me.y)) || 1, w = truc(A, s); // đường đôi phải chạy tới chỗ hở mới quay nên chỉ tới trước
    if (huong.s !== s || huong.id !== A.id) { if (huong.O && huong.id !== A.id) huong = null; else { const a = lan(A, s, A.w / 2 - 1.25), b = (A.k ? me.x : me.y) + s * 2.7; huong = { s, id: A.id, O: A.k ? [b, a] : [a, b] }; } }
    const xa = huong && (huong.O[0] - me.x) * w[0] + (huong.O[1] - me.y) * w[1];
    if (huong && (xa < -.5 || xa > 6)) huong = null;
    if (huong) { muiO = huong.O; veMui(0, 0, 2 / 160, 0, w, [w[1], -w[0]], muiO, now); }
  }
  if (xaQua) return;
  let u, v, O;
  if (quay && c.cho !== undefined) {                              // đường đôi: chữ U nằm ngay chỗ hở của dải phân cách
    const s = Math.sign(c.cho - (A.k ? me.x : me.y)) || 1, n = choU?.cho === c.cho ? choU.s : s, l = lan(A, n, 1.25), o = c.cho - n * .6; choU = { cho: c.cho, s: n, u: truc(A, n), O: A.k ? [o, l] : [l, o] };
    ({ u, O } = choU); v = [u[1], -u[0]];
  } else if (quay) {
    if (!choU || Math.hypot(me.x - choU.O[0], me.y - choU.O[1]) > 7) {
      const s = Math.sign(step(me.h, 1)[A.k ? 0 : 1]) || 1, d = [2.6, 1.5, .5].find(d => onRoad(me.x + (A.k ? s * (d + 1) : 0), me.y + (A.k ? 0 : s * (d + 1)))) ?? 0, l = lan(A, s, A.lo !== undefined ? 0 : 1.25);
      choU = { u: truc(A, s), O: A.k ? [me.x + s * d, l] : [l, me.y + s * d] };
    }
    ({ u, O } = choU); v = [u[1], -u[0]];                           // vòng về bên trái người lái
  } else if (thang) {
    const s = dan.s[0], a = lan(A, s, A.w / 2 - 1.25), b = (A.k ? me.x : me.y) + s * (n.gap + 1.2); u = truc(A, s); v = [u[1], -u[0]]; O = A.k ? [b, a] : [a, b];
  } else { const B = dan.ds[1], a = lan(A, dan.s[0], A.w / 2 - 1.25), b = B.v - dan.s[0] * (B.w / 2 - (c.re === 'trái' ? 2.2 : 1.25)); u = truc(A, dan.s[0]); v = truc(B, dan.s[1]); O = A.k ? [b, a] : [a, b]; }
  muiO = O;                                                       // nhà nào che mũi tên thì cũng mờ đi
  return veMui(quay ? 2 : thang ? 0 : 1, quay || !thang && !c.xa ? 2 : 0, (quay ? A.lo !== undefined ? 2.1 : 3.1 : thang ? 2 : 2.25) / 160, quay ? (A.lo !== undefined ? .5 : 1.25) : thang ? 0 : .3, u, v, O, now);
}
// k: hình trong mui_ten.webp (0 thẳng, 1 rẽ, 2 quay đầu); hang: 0 xanh, 2 cam; co: cỡ; lech: dời theo v; u, v: chiều chạy vào, chiều ra
function veMui(k, hang, co, lech, u, v, O, now) {
  if (!muiArt) return;
  co *= .85; lech *= .85;
  const N = 160, [x, y] = proj(O[0] + v[0] * lech, O[1] + v[1] * lech), n1 = k === 1 ? 1 : -1, [ax, ay] = proj(v[0] * n1 * co, v[1] * n1 * co), [bx, by] = proj(-u[0] * co, -u[1] * co); // trải hình nhìn từ trên xuống mặt đường
  const m = muiVe.getContext('2d'), W2 = muiVe.width, H2 = muiVe.height; // ghép đủ lớp ở khung riêng rồi mới vẽ mờ một lần, không thì lộ chỗ chồng; khung gấp đôi cỡ thật cho nét
  m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, W2, H2); m.setTransform(2, 0, 0, 2, W2 / 2, H2 / 2);
  m.save(); m.transform(ax, ay, bx, by, 0, -2); m.globalAlpha = .75; for (let d = 6; d < DUONG_MUI[k](0)[3]; d += 14) { const [px, py] = DUONG_MUI[k](d); m.drawImage(GLOW[hang ? 'cam' : 'xanh'], px - 126, py - 126, 92, 92); } m.restore(); // quầng sáng ôm theo thân mũi tên
  for (let h = 0; h < 5; h++) { m.save(); m.transform(ax, ay, bx, by, 0, -h); m.drawImage(muiArt, k * N, (hang + (h < 4)) * N, N, N, -N / 2, -N / 2, N, N); m.restore(); } // bốn lớp cạnh rồi tới mặt: thành tấm nổi
  m.save(); m.transform(ax, ay, bx, by, 0, -4); m.lineWidth = 6; m.lineCap = m.lineJoin = 'round'; m.strokeStyle = hang ? '#ffe0b8' : '#c4e6ff'; // vạch chữ V chạy từ đuôi tới đầu
  for (let [L, d] = [DUONG_MUI[k](0)[3], calm ? 13 : now / 22 % 26]; d < L; d += 26) {
    const [px, py, gx] = DUONG_MUI[k](d); m.save(); m.translate(px - 80, py - 80); m.rotate(gx); m.globalAlpha = Math.min(1, d / 14, (L - d) / 14);
    m.beginPath(); m.moveTo(-9, 5); m.lineTo(0, -4); m.lineTo(9, 5); m.stroke(); m.restore();
  }
  m.restore();
  const bay = 17 + (calm ? 0 : Math.sin(now / 190) * 4), xo = 1 + (bay - 17) * .035; // lơ lửng, nhấp nhô; bóng nằm dưới đường, mũi tên lên cao thì bóng loe ra và nhạt đi
  g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = .24 - (bay - 17) * .025; g.transform(ax * xo, ay * xo, bx * xo, by * xo, x, y); g.drawImage(muiArt, k * N, 4 * N, N, N, -N / 2, -N / 2, N, N); g.restore(); // bóng: hàng cuối của tranh
  g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = .4; g.globalCompositeOperation = 'lighter'; g.drawImage(muiVe, x - W2 / 4, y - bay - H2 / 4, W2 / 2, H2 / 2); g.restore();
  glow(x, y, 80, hang ? 'cam' : 'xanh', .9, .55, .35); glow(x, y - bay, 75, 'trang', 1, .75, 0); // đêm: tự sáng, hắt màu xuống đường
  return [x, y];
}
// Pháo hoa đêm lễ: giao thừa bắn lúc 0 giờ, 30/4 và 2/9 bắn lúc 21 giờ, mỗi lần một giờ trong game. Bắn từ chỗ trống cố định: sân bóng và một phần tư số hồ, chạy ngang mới thấy
const PHAO = { tet: 0, duong: 0, le: 21 }, MAU_PHAO = [['#ffd76a', '#fff6d0'], ['#ff5a5f', '#ffd0c2'], ['#5fd0ff', '#e6faff'], ['#7ef29a', '#f0ffe0'], ['#d58bff', '#ffe3ff']];
let phao = [], phaoT = 0;
const coPhao = () => window.__phao || DIP in PHAO && mod(gio() - PHAO[DIP], 24) < 1;
const noiPhao = (i, j) => { const h = hoKhu(i, j); return h && (h.san || hash(i, j, 151) % 4 === 0) ? [start(0, i) + h.x, start(1, j) + wide(1, j) + h.y] : null; };
window.toiPhao = () => { const a = cell(0, me.x).i, b = cell(1, me.y).i; let o, m = 1e9; // bộ lái thử: đưa xế tới đường ngay dưới chỗ bắn gần nhất
  for (let i = a - 12; i <= a + 12; i++) for (let j = b - 12; j <= b + 12; j++) { const n = noiPhao(i, j); if (!n) continue; const x = n[0] + 4, y = start(1, j + 1) + 1.25, d = Math.hypot(x - me.x, y - me.y); if (d < m && onRoad(x, y) && !blocked(x, y)) { m = d; o = [x, y]; } }
  if (o) { [me.x, me.y] = o; me.v = 0; } return o; };
function vePhao(dt, cx, cy) {
  if (coPhao() && (phaoT -= dt) < 0) {
    phaoT = calm ? 1.8 : .9 + Math.random() * .5; const a = cell(0, me.x).i, b = cell(1, me.y).i;
    for (let i = a - 2; i <= a + 2; i++) for (let j = b - 3; j <= b + 3; j++) {
      const n = noiPhao(i, j); if (!n || Math.random() < .3) continue; const [x, y] = proj(...n); if (Math.abs(x - cx) * Z > W * .5 + 90 || Math.abs(y - 110 - cy) * Z > H * .5 + 90) continue;
      phao.push({ x: x + (Math.random() - .5) * 50, y: y - 80 - Math.random() * 60, dat: y, t: 0, m: Math.random() * MAU_PHAO.length | 0, r: 55 + Math.random() * 35, k: Math.random() * 3 | 0, g: Math.random() * 6 });
    }
  }
  phao = phao.filter(p => (p.t += dt) < 3); if (!phao.length) return;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const p of phao) {
    const [mau, sang] = MAU_PHAO[p.m];
    if (p.t < .5) { const f = 1 - p.t / .5, y = p.y + f * f * (p.dat - p.y); g.globalAlpha = .8; g.strokeStyle = sang; g.lineWidth = 3; g.beginPath(); g.moveTo(p.x, y); g.lineTo(p.x, y + 26 * f + 4); g.stroke(); continue; } // vệt bay lên
    const s = p.t - .5, a = s / 2.5, mo = Math.min(1, (1 - a) * 1.6);
    if (a < .5) { const q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 1.7); q.addColorStop(0, mau); q.addColorStop(1, '#0000'); g.globalAlpha = (calm ? .12 : .3) * (1 - a * 2); g.fillStyle = q; g.fillRect(p.x - p.r * 2, p.y - p.r * 2, p.r * 4, p.r * 4); } // trời hừng lên
    for (const [n, R, day] of p.k === 1 ? [[20, 1, .3], [11, .5, .3]] : p.k ? [[16, 1, .7]] : [[22, 1, .4], [13, .6, .35]]) for (let i = 0; i < n; i++) { // k: 0 cúc tròn, 1 hai vòng, 2 liễu rủ
      const h = p.g + i / n * Math.PI * 2, d = p.r * R * (.88 + (i * 7 % 5) * .05), roi = p.k === 2 ? 62 : 40, X = u => p.x + Math.cos(h) * d * (1 - Math.exp(-3 * u)), Y = u => { const e = 1 - Math.exp(-3 * u); return p.y + Math.sin(h) * d * e + roi * (u - e / 3); }; // gió cản cho tia chậm lại, sức nặng kéo xuống: bay vòng cung
      g.globalAlpha = mo * (a > .55 && (i + (p.t * 14 | 0)) % 3 === 0 ? .25 : .9); g.strokeStyle = R < 1 ? sang : mau; g.lineWidth = 2.6; g.beginPath(); for (let n = 0; n < 7; n++) { const u = Math.max(0, s - day * (1 - n / 6)); n ? g.lineTo(X(u), Y(u)) : g.moveTo(X(u), Y(u)); } g.stroke(); g.globalAlpha *= .22; g.lineWidth = 8; g.stroke(); g.globalAlpha /= .22; // tia kéo đuôi, gần tàn thì lấp lánh
      g.fillStyle = sang; g.fillRect(X(s) - 2, Y(s) - 2, 4, 4);
    }
  }
  g.restore();
}
function draw(now) {
  const [cx, cy] = proj(me.x, me.y), [offX, offY] = camera();
  moDt = Math.min(.1, (now - moT) / 1000); moT = now;
  lights = []; beams = []; g.fillStyle = '#4a4550'; g.fillRect(0, 0, W, H);
  const sh = calm ? 0 : (me.shake || 0) * 24;
  g.save(); g.translate(offX + (Math.random() - .5) * sh, offY + (Math.random() - .5) * sh); g.scale(Z, Z); g.translate(-cx, -cy);
  const i0 = cell(0, me.x).i, j0 = cell(1, me.y).i, R = (W / HX + H / HY) / Z / 2 + 14; // R: tầm nhìn tính theo ô, chừa chiều cao nhà
  const ni = Math.ceil(R / PX), nj = Math.ceil(R / PY);
  const vis = (sx, sy, px, py) => Math.abs(sx - cx) * Z < W + px * Z && Math.abs(sy - cy) * Z < H + py * Z;
  const list = [], put = (X, Y, k, on, them) => { const [sx, sy] = proj(X, Y), b = k in BIG, o = { d: X + Y - (isHouse(k) ? 2.5 : .4), sx, sy, k, on, prop: 1, ...them }; if (vis(sx, sy, b ? 260 : 130, b ? 600 : 360)) list.push(o); return o; }; // them.nha: nhà mà món này đi kèm, nhà mờ thì nó mờ theo
  const oDat = []; veSong(R + 4, list, vis);
  for (let i = i0 - ni; i <= i0 + ni; i++) for (let j = j0 - nj; j <= j0 + nj; j++) {
    if (song(j)) continue;
    const X0 = start(0, i), Y0 = start(1, j), wx = wide(0, i), wy = wide(1, j), qx = PX - ROAD + wx, qy = PY - ROAD + wy, qn = qy - HE;
    const [mx, my] = proj(X0 + qx / 2, Y0 + qy / 2), hw = (qx + qy) * HX / 2, hh = (qx + qy) * HY / 2, [gx, gy] = proj(X0, Y0);
    if (!vis(mx, my, hw, hh + 600)) continue;
    g.drawImage(ground[+big(0, i)][+big(1, j)], Math.round(gx - qy * HX), Math.round(gy)); oDat.push([i, j]);
    if (roads) {                                                    // duong.webp: biển báo hàng đầu, ổ gà khô, ổ gà nước, chữ sơn mặt đường
      for (const k of [0, 1]) { const o = oGa(k, i, j); if (o) { const [x, y] = proj(...o); g.drawImage(roads, 150, wet > .3 ? 130 : 0, 200, 120, x - 46, y - 28, 92, 55); } }
      const z = khuTruong(i, j); if (z) {
        const [x, y] = proj((z[0] + z[1]) / 2, Y0 + wy / 2); if (doi(1, j)) g.drawImage(roads, 0, 730, 1060, 460, x - 265, y - 115, 530, 230); // đường đôi: chữ hai dòng, trải trên hai làn mỗi chiều
        else g.drawImage(roads, 0, 330, 720, 400, x - 180, y - 100, 360, 200);
      }
      for (const [x, y, so] of bienBao(i, j)) { const [sx, sy] = proj(x, y); if (vis(sx, sy, 60, 160)) list.push({ d: x + y, sx, sy, bien: so + 1 }); }
    }
    for (const k of [0, 1]) if (doi(k, k ? j : i)) for (const [a, b] of doanDai(k, k ? j : i, k ? i : j)) veDai(k, k ? Y0 + wy / 2 : X0 + wx / 2, a, b, list, vis);
    const hoNuoc = (x0, y0, ho, seed) => { const x = x0 + ho.x, y = y0 + ho.y, [sx, sy] = proj(x, y), w = ho.san ? 480 : Math.hypot(ho.a, ho.b) * HX; if (vis(sx, sy, w, w)) list.push({ d: x + y - Math.max(ho.a, ho.b), sx, sy, ho, seed }); };
    if (dong(i, j)) { const [x, y] = proj(X0 - 1, Y0 + wy); g.drawImage(lap[+congVien(i, j)], x - (PY - ROAD) * HX, y); }
    if (congVien(i, j)) {
      for (const r of [0, 1]) { const giua = wy + 4 + r * 7; if (pond && hoCV(i, j)) { if (!r) hoNuoc(X0, Y0 + wy, hoCV(i, j), hash(i, j, 68)); continue; } for (const [n, x, y, lat] of parkArt ? VUON[(hash(i, j, 66) + r) % 3] : [[-1, -.9, -2.4], [-1, 1.1, 1]]) { // công viên có hai khoảng sân, mỗi khoảng một kiểu bày; n = -1 là cây
        if (n < 0) put(X0 + wx / 2 + x, Y0 + giua + y, HOUSES); else { const [sx, sy] = proj(X0 + wx / 2 + x, Y0 + giua + y); if (vis(sx, sy, 90, 150)) list.push({ d: X0 + wx / 2 + x + Y0 + giua + y, sx, sy, vuon: n, lat }); }
      } }
    }
    const A = alley(i, j), AX = X0 + wx + 1 + A * 3;               // hẻm: trải nhựa như đường, bó vỉa hai bên, biển số hẻm ở đầu
    if (A >= 0) {
      const slab = (x0, y0, x1, y1, col) => { g.fillStyle = col; g.beginPath(); for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) g.lineTo(...proj(x, y)); g.fill(); };
      slab(AX - .8, Y0 + wy + 2.2, AX + 3.8, Y0 + qy - 4.2, GACH(g)); if (!matGach) for (const x of [-.55, -.05, 3.05, 3.55]) slab(AX + x - .02, Y0 + wy + 2.2, AX + x + .02, Y0 + qy - 4.2, '#a06e66'); // lề gạch hai bên hẻm
      slab(AX, Y0 + wy, AX + 3, Y0 + qy, '#6d5a5c'); slab(AX + .12, Y0 + wy, AX + 2.88, Y0 + qy, '#d9b3a0'); slab(AX + .22, Y0 + wy, AX + 2.78, Y0 + qy, g.createPattern(nhua, 'repeat'));
      if (sonSon) for (const x of [0, 2.78]) son(g, 2, proj(AX + x, Y0 + wy), proj(AX + x, Y0 + qy), proj(AX + x + .22, Y0 + wy), 139 * (qy - wy)); // bó vỉa sờn như ngoài phố
      const [sx, sy] = proj(AX + .15, Y0 + qy - .2); if (vis(sx, sy, 60, 90)) list.push({ d: AX + Y0 + qy, sx, sy, names: [alleyName(i, j)] });
      if (board(i, j)) { const [sx, sy] = proj(AX + 3.9, Y0 + qy - .3); if (vis(sx, sy, 80, 90)) list.push({ d: AX + 3.9 + Y0 + qy, sx, sy, kind: 2, tilt: .5, text: board(i, j) }); }
    }
    const string = (ax, ay, bx, by, h, n) => { const a = proj(ax, ay), b = proj(bx, by), m = (a[0] + b[0]) / 2, k = (a[1] + b[1]) / 2; a[1] -= h; b[1] -= h; if (vis(m, k, 160, 260)) list.push({ d: (ax + ay + bx + by) / 2, a, b, n, seed: n + i & 3 }); };
    // trong hẻm: giăng giữa hai vách nhà; ngang phố nhỏ: chữ chi từ cột đèn bên này sang cột đèn bên kia (đầu nào không có cột thì thôi)
    const solid = q => { const k = lotAt(i, j, q); return k >= 0 ? isHouse(k) : q > 0 && lotAt(i, j, q - 1) in BIG; };
    if (A >= 0 && hash(i, j, 98) % 3 && solid(A - 1) && solid(A + 1)) for (let k = 0; k < 2; k++) string(AX, Y0 + qn - .5 - k, AX + 3, Y0 + qn - (k % 2 ? .1 : .9) - k, 84, 6);
    if (wy === ROAD && hash(i, j, 99) % 3 === 0) {
      const B = alley(i, j - 1), BX = wx + 1 + B * 3, post = (n, f) => { const x = wx + 3.2 + n * 6.4 + f * 3.2, a = f ? A : B, ax = f ? AX - X0 : BX; return x > qx - 1 || a >= 0 && x > ax - .3 && x < ax + 3.3 ? null : [X0 + x, Y0 + (f ? wy + .25 : -.25)]; };
      for (let n = 0; n < 4; n++) for (const [a, b] of [[post(n, 0), post(n, 1)], [post(n + 1, 0), post(n, 1)]]) if (a && b) string(...a, ...b, 112, 9);
    }
    const PW = powerX(i, j); if (PW != null) {
      const Y = Y0 + qn + .5, [sx, sy] = proj(PW, Y); if (vis(sx, sy, 60, 230)) list.push({ d: PW + Y, sx, sy, pw: hash(i, j, 87) % 3 });
      const R = powerX(i + 1, j); if (R != null) for (const o of wireParts(PW, R, Y)) if (vis(...o.wire[3][1], 80, 80)) list.push(o);
    }
    if (panel(i, j)) { const [sx, sy] = proj(X0 + qx - 3.2, Y0 + wy + 2.4); if (vis(sx, sy, 120, 130)) list.push({ d: X0 + qx + Y0 + wy - .8, sx, sy, kind: 1, tilt: -.5, text: panel(i, j) }); }
    // đèn đường dọc hai mặt phố ngang, so le nhau; né miệng hẻm
    for (let n = 0; n < 4; n++) for (const f of [0, 1]) {
      const X = X0 + wx + 3.2 + n * 6.4 + f * 3.2, Y = f ? Y0 + wy + .25 : Y0 + qy - .25; if (X > X0 + qx - 1 || A >= 0 && X > AX - .3 && X < AX + 3.3) continue;
      const [sx, sy] = proj(X, Y); if (vis(sx, sy, 200, 260)) list.push({ d: X + Y, sx, sy, s: f ? 1 : -1, street: 1, co: hash(i * 9 + n, j, 95 + f) % 3 ? 0 : 1 + hash(i * 9 + n, j, 92 + f) % 1000 });
    }
    // dãy nhà ống sát mặt phố trước, thỉnh thoảng chen cây hoặc quán; phía trong chỉ có cây
    if (pond && hoKhu(i, j)) hoNuoc(X0, Y0 + wy, hoKhu(i, j), hash(i, j, 69));
    if (meadow) for (const [x, y, bai, lat] of baiCo(i, j)) { const [sx, sy] = proj(X0 + x, Y0 + wy + y); if (vis(sx, sy, 80, 90)) list.push({ d: X0 + x + Y0 + wy + y, sx, sy, bai, lat }); }
    const them = nhaThem(i, j);                                    // nhà quay ra ba mặt còn lại của khu, với cây trong sân
    for (const n of them) {
      const X = X0 + n.x, Y = Y0 + wy + n.y, nha = put(X, Y, n.k, n.on, { phai: n.phai, lung: n.lung, cao: n.lung !== undefined && CAO[n.lung] });
      if (n.chau >= 0) for (const [x, y] of n.phai ? [[.38, -.3], [.38, -2.75]] : [[-2.75, .38]]) if (n.chau % 3 || y > -1) { const [sx, sy] = proj(X + x, Y + y); if (vis(sx, sy, 50, 90)) list.push({ d: X + x + Y + y, sx, sy, nha, lat: n.phai, ...n.lung === undefined ? { pot: (n.chau + (y < -1 ? 2 : 0)) % 6 } : { do: (n.chau + (x < -1 ? 0 : 3)) % 6 } }); }
      if (n.co) { const [sx, sy] = proj(X + .05, Y - 2.93); if (vis(sx, sy, 90, 260)) list.push({ d: X + Y - .1, sx, sy: sy - (HOOK[n.k] || 155), flag: n.co, dir: 1, nha }); }
    }
    for (let X = wx + 4, q = 0; X <= qx - 1; X += 3, q++) {
      if (q === A) continue;
      const k = lotAt(i, j, q);
      let nha = null; if (k >= 0 && isHouse(k)) nha = put(X0 + X + (k in BIG ? 3 : 0), Y0 + qn, k, SHOP[k] || k !== 36 && k !== 46 && k !== TRUONG && hash(i * 8 + q, j, 90) % 5 < 3); else if (k >= 0) nha = put(X0 + X - 1.2, Y0 + qn - .3, k);
      if (k >= 0 && isHouse(k) && hash(i * 8 + q, j, 97) % 5 < 2) { const hx = X + (k in BIG ? 3 : 0), [nx, ny] = proj(X0 + hx, Y0 + qn), [sx, sy] = proj(X0 + X - 2.93, Y0 + qn + .05); if (vis(sx, sy, 90, 260)) list.push({ d: X0 + X + Y0 + qn - 2.45, sx, sy: sy - (HOOK[k] || 155), flag: 1 + hash(i * 8 + q, j, 96) % 1000, nha: { k, d: X0 + hx + Y0 + qn - 2.5, sx: nx, sy: ny } }); }
const m = potAt(i, j, q, A); // bồn hoa, đồ trang trí ở mép nhà
      if (m && !(m < 0 && q && potAt(i, j, q - 1, A) > 0)) { const [sx, sy] = proj(X0 + X - (m < 0 ? 2.75 : .25), Y0 + qn + .38); if (vis(sx, sy, 50, 90)) list.push({ d: X0 + X + Y0 + qn + Math.max(m < 0 ? -2.37 : .13, k in BIG ? .52 : -2.44), sx, sy, nha, pot: Math.abs(m) - 1, dip: deco && hash(i * 8 + q, j, 88) % 5 < 4 ? 1 + (q + hash(i, j, 91)) % 4 : 0 }); }
      // quán trà đá và xe hủ tiếu luôn có bộ bàn ghế nhựa bên cạnh
      if (k === TEA) put(X0 + X - .5, Y0 + qn + .9, TABLE, 0, { nha });
      if (k === NOODLE) put(X0 + X - .35, Y0 + qn + .7, TABLE, 0, { nha });
    }
  }
  if (wet > 0) veUot(oDat, vis);
  const posts = [];
  for (let i = i0 - ni; i <= i0 + ni + 1; i++) for (let j = j0 - nj; j <= j0 + nj + 1; j++) {
    if (song(j)) continue;
    const X = start(0, i), Y = start(1, j), wx = wide(0, i), wy = wide(1, j), [mx, my] = proj(X + wx / 2, Y + wy / 2); if (!vis(mx, my, 460, 360)) continue;
    const bar = (x0, y0, x1, y1, c) => { if (sonSon) { const P = (x, y) => proj(X + x, Y + y), doc = y1 - y0 > x1 - x0; return son(g, 0, P(x0, y0), doc ? P(x0, y1) : P(x1, y0), doc ? P(x1, y0) : P(x0, y1), 420, hash(i, j, 141)); } g.fillStyle = c; g.beginPath(); for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) g.lineTo(...proj(X + x, Y + y)); g.fill(); };
    const post = (x, y, k, flip, on, phu) => { const [sx, sy] = proj(X + x, Y + y); posts.push({ d: X + x + Y + y, sx, sy, k, flip, on, phu, post: 1 }); }; // on: màu đang sáng, 0 đỏ, 1 vàng, 2 xanh; phu: có đèn phụ rẽ phải
    { const [x, y] = choTen(i, j), [sx, sy] = proj(X + x, Y + y); posts.push({ d: X + Y + x + y, sx, sy, names: [street(0, i), street(1, j)], duoi: dong(i, j - 1) }); }
    for (const k of [0, 1]) if (banner(k, i, j)) {                  // ngay trước ngã tư, chỗ không bị nhà che
      const w = k ? wy : wx, c = 2.4, [sx, sy] = k ? proj(X - c, Y + wy / 2) : proj(X + wx / 2, Y - c);
      for (const e of [-.5, w + .5]) { const [px, py] = k ? proj(X - c, Y + e) : proj(X + e, Y - c); posts.push({ d: X + Y + e - c, sx: px, sy: py, pole: 172 }); } // cột vẽ riêng để xếp đúng trước sau với biển tên đường
      posts.push({ d: X + Y + w - c, sx, sy, kind: 0, tilt: k ? -.5 : .5, w: (w + 1) * HX, text: banner(k, i, j), hides: (x, y) => { const t = k ? X - c - x : Y - c - y, u = (k ? y - Y : x - X) + t; return t > -.3 && t < 4.6 && u > -1 && u < w + 1; } });
    }
    if (!lit(i, j)) continue;
    const a = sig(0, i, j), b = sig(1, i, j);
    // vạch dừng sơn trắng; màu đèn thì nhìn trên cột, cột quay lưng cũng có một bóng ở mặt lưng
    bar(-1.45, wy / 2 + .1, -1.25, wy - .1, VACH); bar(wx + 1.25, .1, wx + 1.45, wy / 2 - .1, VACH); if (!dong(i, j - 1)) bar(.1, -1.45, wx / 2 - .1, -1.25, VACH); if (!dong(i, j)) bar(wx / 2 + .1, wy + 1.25, wx - .1, wy + 1.45, VACH); // nhánh đã đóng thì không có vạch
    // cột quay lưng ngó về phía xe đang tới ở vạch dừng ngay cạnh nó, nên mang màu của vạch đó
    const [tren, phai, trai, duoi] = cotDen(i, j);
    if (tren) post(...tren, 7, 0, b, true); post(...phai, 4 + a, 0, a, !!tren); post(...trai, 7, 1, a, !!duoi); if (duoi) post(...duoi, 4 + b, 1, b, true); // hướng không còn đường bên phải thì khỏi đèn phụ rẽ phải
    if (hasCop(i, j) && !(guard && guard.i === i && guard.j === j)) post(-1.5, -.4, 0, 0); // góc này phía trước là lòng đường, không có gì che
  }
  if (guard) {                                                    // CSGT rời chốt: thổi còi, đi bộ, ghi biên bản
    const [sx, sy] = proj(guard.x, guard.y), mine = caught && caught.cop === guard, walk = !mine || caught.t <= 0 && !caught.near, dx = walk ? guard.dx : me.x - guard.x, dy = walk ? guard.dy : me.y - guard.y;
    posts.push({ d: guard.x + guard.y, sx, sy, k: walk ? (dx + dy < 0 ? 14 : 8) + (guard.gait | 0) : caught.near ? 3 : 2, flip: dx - dy < 0 ? 1 : 0, post: 1 });
  }
  list.push(...posts); if (wet > 0) veSoi(posts);
  for (const p of peds) list.push(p.fall > 0 && !p.pet ? { d: p.x + p.y, fell: p, pic: [p.dye ? dyed.falls2 : falls2, p.k < 4 ? p.k : p.k + 4, 1], flip: p.ax } : { d: p.x + p.y, ped: p });
  const mui = muiTen(now);                                           // vẽ trước xe và nhà nên nằm dưới bánh xe
  if (playing && !chuaNhan()) {
    const [x, y] = proj(goal.x, goal.y), t = now / 300, r = 38 + Math.sin(t) * 3, c = order.on ? '61,220,104' : '255,200,61'; // vàng: đón, xanh: trả
    g.lineWidth = 5; g.strokeStyle = `rgb(${c})`; g.beginPath(); g.ellipse(x, y, r, r / 2, 0, 0, 7); g.stroke();
    g.fillStyle = `rgba(${c},.28)`; g.fill();
  }
  const lop = lopXe();
  for (const c of cars) {
    list.push({ d: lop.get(c) ?? c.x + c.y, c }); if (!(c.fall > 0)) continue;
    const flip = Math.cos(c.fh) < 0; list.push({ d: c.fx + c.fy + .01, fell: c, pic: c.cop ? [falls2, 4, 1] : [c.dye ? dyed.falls2 : falls2, c.k < 12 ? c.k : c.k + 1, 0], flip });
    if (!c.cop && (c.k === 1 || c.k === 4 || c.k === 11 || c.k === 15)) list.push({ d: c.x + c.y + .8, fell: { fx: c.x + .9, fy: c.y - .1, fall: c.fall }, pic: c.k === 15 ? [falls2, 14, 1] : c.k === 11 ? [falls2, 12, 0] : [falls2, c.k === 1 ? 6 : 7, 1], flip: !flip }); // cô ngồi sau của xe xanh lá và xanh dương
  }
  if (me.down) list.push({ d: me.x + me.y, pose: 1 }, { d: me.rx + me.ry + .01, rider: 1 }, ...(order.on && order.ride ? [{ d: me.px + me.py + .02, guest: 1 }] : [])); else list.push({ d: lop.get(me) ?? me.x + me.y, c: me });
  for (const b of bits) list.push({ d: b.x + b.y + (b.k === BURST ? 3 : 0), bit: b });
  const stand = (n, e) => { const [x, y] = proj(n.cx, n.cy); if (vis(x, y, 60, 150)) list.push({ d: n.cx + n.cy, stand: n, x, y, e }); };
  for (const n of npcs) stand(n, n.t > 0 && n.e);
  // chờ sẵn: khách đi xe, người gửi (đang cầm hàng), người nhận (tay không); nơi trả khách thì không có ai
  if (playing && !(order.on && order.ride) && !(order.bom && order.ride !== order.on)) stand({ ...goal, g: order.on ? order.to : order.ride ? order.g : sender(), hold: !order.on && !order.ride && order.item }, chuaNhan() ? null : order.t > order.par ? '😤' : order.on || order.ride ? '🙋' : '📦');
  list.sort((a, b) => a.d - b.d);
  for (const o of list) {
    if (o.prop) drawProp(o);
    else if (o.flag && deco && o.flag % 3) { g.globalAlpha = veil(o.nha); g.drawImage(deco, 640, 0, 120, 120, o.sx - 6, o.sy - 8, 44, 44); g.globalAlpha = 1; }
    else if (o.flag) { g.globalAlpha = veil(o.nha); drawFlag(o.sx, o.sy, o.dir || -1, o.flag, 36, .62); g.globalAlpha = 1; }
    else if (o.a) drawString(o);
    else if (o.pw >= 0) drawPower(o);
    else if (o.wire) drawWires(o);
    else if (o.dip) { g.globalAlpha = veil(o.nha); g.drawImage(deco, (o.dip - 1) * 160, 0, 160, 200, o.sx - 38, o.sy - 90, 76, 95); g.globalAlpha = 1; if (dark()) lit2.push([o.sx, o.sy - 45]); }
    else if (o.pot >= 0 || o.do >= 0 && yard) { g.save(); g.globalAlpha = veil(o.nha); g.translate(o.sx, o.sy); if (o.lat) g.scale(-1, 1); if (o.pot >= 0) g.drawImage(plants, o.pot * 160, 400, 160, 160, -40, -76, 80, 80); else g.drawImage(yard, o.do * 160, 0, 160, 160, -40, -76, 80, 80); g.restore(); }
    else if (o.ho) drawPond(o);
    else if (o.song >= 0) { g.save(); g.translate(o.sx, o.sy); if (o.lat) g.scale(-1, 1); if (o.lac) g.rotate(o.lac); g.drawImage(o.anh, o.song * 240, 0, 240, 240, -o.co / 2, -o.co * o.neo, o.co, o.co); g.restore(); }
    else if (o.dai >= 0) { g.save(); g.translate(o.sx, o.sy); if (o.lat) g.scale(-1, 1); g.drawImage(daiPC, o.dai * 160, 0, 160, 260, -40, o.dai < 3 ? -109 : o.dai === 5 ? -123 : -128, 80, 130); g.restore(); }
    else if (o.bai >= 0) { g.save(); g.translate(o.sx, o.sy); if (o.lat) g.scale(-1, 1); g.drawImage(meadow, o.bai * 260, 0, 260, 180, -65, -68, 130, 90); g.restore(); }
    else if (o.vuon >= 0) { g.save(); g.translate(o.sx, o.sy); if (o.lat) g.scale(-1, 1); g.drawImage(parkArt, o.vuon * 260, 0, 260, 260, -65, (o.vuon ? 14 : 34) - 130, 130, 130); g.restore(); if (dark() && o.vuon === 3) glow(o.sx, o.sy - 78, 80, 'trang', .9); }
    else if (o.street) drawLamp(o);
    else if (o.post) drawPost(o);
    else if (o.pole) { g.fillStyle = '#8b8790'; g.strokeStyle = '#1d1a26'; g.lineWidth = 1; g.fillRect(o.sx - 2, o.sy - o.pole, 4, o.pole); g.strokeRect(o.sx - 2, o.sy - o.pole, 4, o.pole); }
    else if (o.text) drawBoard(o);
    else if (o.bien) { g.fillStyle = 'rgba(25,20,35,.38)'; g.beginPath(); g.ellipse(o.sx + 2, o.sy, 7, 3.5, 0, 0, 7); g.fill(); g.drawImage(roads, o.bien > 1 ? 80 + o.bien * 140 : 0, 0, 140, 320, o.sx - 19, o.sy - 85, 38, 87); }
    else if (o.names) drawNames(o);
    else if (o.fell) drawFaller(...proj(o.fell.fx, o.fell.fy), o.pic, o.sit || o.pic, o.flip, DOWN + .6 - o.fell.fall);
    else if (o.ped) { const [x, y] = proj(o.ped.x, o.ped.y); if (vis(x, y, 60, 90)) drawPed(o.ped, x, y); }
    else if (o.bit) drawBit(o.bit);
    else if (o.pose) drawPose(falls, me.k, 0, ...proj(me.x, me.y), 0, 0, Math.cos(me.h) < 0);
    else if (o.rider) drawFaller(...proj(me.rx, me.ry), [falls, who, 1], [falls, who, 2], Math.cos(me.h) < 0);
    else if (o.guest) drawFaller(...proj(me.px, me.py), [guests, 5, order.g], [guests, 6, order.g], Math.cos(me.h) >= 0);
    else if (o.stand) {
      g.fillStyle = 'rgba(25,20,35,.38)'; g.beginPath(); g.ellipse(o.x + 2, o.y, 14, 6, 0, 0, 7); g.fill();
      g.save(); g.translate(o.x, o.y); g.scale(!o.stand.side === o.stand.f < 0 ? -NGUOI : NGUOI, NGUOI); // quay mặt ra đường
      const h = o.stand.hold, [pic, a, b] = h ? holding(o.stand.g, h) : [guests, 7, o.stand.g]; g.drawImage(pic, a * CELL, b * CELL, CELL, CELL, -54, 4 - (CELL - 16) * 108 / CELL, 108, 108);
      if (h === 'hoa hồng' && pic === guests) g.drawImage(goods, GOODS.indexOf(h) * 256, 0, 256, 256, -9, -48 - (o.stand.g === 3 ? 12 : 0), 32, 32); // ôm bó hoa, không ôm thùng
      g.restore();
    }
    else if (o.c) { const [x, y] = proj(o.c.x, o.c.y); if (vis(x, y, 100, 130)) { o.c.fall > 0 ? drawPose(o.c.cop ? falls2 : o.c.dye ? dyed.falls : falls, o.c.cop ? 5 : o.c.k, o.c.cop ? 1 : 0, x, y, 0, 0, Math.cos(o.c.h) < 0) : o.c.auto ? drawAuto(o.c, x, y) : drawBike(o.c, x, y); if (!(o.c.fall > 0)) drawSignal(o.c, x, y), drawLights(o.c, x, y, dark() && list.some(p => p.prop && isHouse(p.k) && p.d > o.d && behind(p, x, y) && y - 30 < p.sy - Math.abs(x - p.sx) * .5)); } }
  }
  if (playing && order.on && order.ride) {                        // chỗ trả khách không có ai chờ nên cắm ghim cho dễ thấy
    const [x, y0] = proj(goal.x, goal.y), y = y0 - 18 + Math.sin(now / 200) * 6;
    g.fillStyle = '#3ddc68'; g.strokeStyle = '#1d1a26'; g.lineWidth = 5; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 19, y - 32); g.arc(x, y - 44, 22, Math.PI * .83, Math.PI * .17); g.closePath(); g.stroke(); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y - 44, 9, 0, 7); g.fill();
  }
  if (dark() > 0) {                                               // trời tối: gom đèn xe, đèn tín hiệu, điểm đến rồi phủ tối cả cảnh; bong bóng và mũi tên vẽ sau nên vẫn sáng
    for (const c of cars) if (!(c.fall > 0)) { const [x, y] = proj(c.x, c.y); glow(x, y - 30, 70, 'trang', .3); if (c.cop) glow(x, y - 20, 90, (clock * 4 | 0) % 2 ? 'do' : 'xanh', .8); if (c.auto > 9) glow(x, y - 62, 55, clock * 5 % 2 | 0 ? 'xanh' : 'do', .7); }
    { const [x, y] = proj(me.x, me.y); glow(x, y - 30, 105, 'trang', .55); }
    for (const o of posts) if (o.on >= 0) {                              // đèn tín hiệu: quầng đúng màu, đúng bóng đang sáng, hắt xuống đường; cột quay lưng thì sáng ở bóng mặt lưng
      const c = ['do', 'vang', 'la'][o.on], back = o.k === 7, m = o.flip ? -1 : 1, x = o.sx + (back ? -8 : 5) * m, y = o.sy - (back ? 82 : [83, 67, 50][o.on]);
      glow(x, y, back ? 11 : 16, 'trang', 1); if (!back && o.phu) glow(o.sx + (o.flip ? 16 : 21), o.sy - (o.flip ? 66 : 76), 24, 'la', .6, 1, .35);
      glow(x, y, back ? 44 : 58, c, back ? .8 : .9, 1, back ? .5 : .6); glow(o.sx + 14 * m, o.sy + (back ? -7 : 6), 90, c, back ? .25 : .5, .5, back ? .12 : .28);
    } else if (o.bien) glow(o.sx, o.sy - 65, 34, 'trang', .6); else if (o.names) glow(o.sx, o.sy - 70, 60, 'trang', .35); else if (o.text) glow(o.sx, o.sy - 130, 120, 'trang', .45);
    for (const o of list) if (o.stand) glow(o.x, o.y - 32, 62, 'am', .7);
    if (mui) glow(...mui, 70, 'trang', .55, .55);
    if (playing && !chuaNhan()) { const [x, y] = proj(goal.x, goal.y); glow(x, y, 80, order.on ? 'la' : 'vang', .7, .55); }
    for (const [x, y] of lit2) glow(x, y, 46, 'am', .7);
    dusk(cx, cy, offX, offY);
  }
  lit2.length = 0; vePhao(paused ? 0 : moDt, cx, cy);
  // bong bóng vẽ sau cùng để không bị nhà hay xe che
  for (const o of list) if (o.e) bubble(o.x, o.y - 84 * NGUOI + Math.sin(now / 250) * 2, o.e);
  let caoBao = ''; // dòng báo nằm trên đồng hồ tốc độ, khỏi đè lên nhau
  if (playing && me.khu && !me.down && !caught) {                   // đồng hồ tốc độ hình vành khăn đi theo xế trong khu trường học: nửa trái là dưới 30, vạch trên đỉnh là mức 30, qua đó thì đỏ và chớp. Số ở giữa là tốc độ đang chạy, theo thước CHAM = 30, khác thước mét trên thẻ
    const [x, y] = proj(me.x, me.y), qua = me.v > CHAM + .4, r = 24 + (qua && !calm ? Math.sin(clock * 14) * 2 : 0), Y = y - 124, A = Math.PI * .75, f = Math.min(1, me.v / CHAM / 2);
    caoBao = `${Math.round(H - offY - (y - 156 - cy) * Z)}px`;
    const tron = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, Y, r, 0, 7); g.fill(); }, vanh = (a, b, c) => { g.strokeStyle = c; g.beginPath(); g.arc(x, Y, r - 8, a, b); g.stroke(); };
    tron(r, '#1d1a26'); tron(r - 2.5, '#fff'); g.lineWidth = 7; vanh(A, A * 2, '#d9d5cc'); vanh(A * 2, A * 3, '#f3bdb8');
    if (f > 0) vanh(A, A + A * 2 * f, qua ? '#d8232a' : f > .4 ? '#f29a1f' : '#2f9e57');
    g.fillStyle = '#1d1a26'; g.fillRect(x - 1.25, Y - r + 2, 2.5, 11);
    g.fillStyle = qua ? '#d8232a' : '#1d1a26'; g.font = '700 17px So0, Handjet, ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(Math.round(me.v / CHAM * 30), x, Y + 1);
  }
  if ($('msg').caoBao !== caoBao) { $('msg').caoBao = caoBao; $('msg').style.top = caoBao && 'auto'; $('msg').style.bottom = caoBao; }
  for (const b of [...cars, ...peds]) if (b.mad > 0 && !b.say) { const [x, y] = proj(b.x, b.y); if (vis(x, y, 60, 170)) bubble(x, y - (b.L ? 100 : 76 * NGUOI), b.curse); }
  if (playing && order.face) { const [x, y] = me.down ? proj(me.px, me.py) : proj(me.x, me.y); bubble(x, y - (me.down ? 88 : 104), order.face.e); }
  g.restore();
  if (!playing) return;
  if (wet > 0) {                                                  // mưa: phủ xám xanh và vệt mưa rơi xéo, 55 nét mỗi khung
    g.globalAlpha = wet; g.fillStyle = 'rgba(30,50,85,.3)'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(220,232,255,.7)'; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i < 55; i++) { const sp = .75 + (i * 37 % 11) / 20, len = 14 + i * 13 % 11, x = (((i * 7919 % 997) / 997 * (W + 60) - now * .17 * sp) % (W + 60) + W + 60) % (W + 60) - 30, y = ((i * 104729 % 991) / 991 * (H + 60) + now * .55 * sp) % (H + 60) - 30; g.moveTo(x, y); g.lineTo(x - len * .32, y + len); } // mỗi hạt vị trí, tốc độ, độ dài riêng cho so le; trôi đúng theo hướng nét nghiêng
    g.stroke(); g.globalAlpha = 1;
    veKinh();
  }

  const talk = order.talk && msgT <= 0 && !order.face && !me.down;
  daNoi.length = 0; const dinh = talk ? speech(W / 2, offY - 104 * Z, order.talk.s) : H, day = $('mid').offsetTop + $('mid').offsetHeight;
  for (const b of [...cars, ...peds]) if (b.mad > 0 && b.say) { const [x, y] = proj(b.x, b.y); speech(offX + (x - cx) * Z, offY + (y - (b.L ? 100 : 76 * NGUOI) - cy) * Z, b.say, day); }
  $('sao').classList.toggle('noi', dinh - 4 < day); // màn thấp: hàng sao nhường chỗ cho lời khách
  // joystick: hiện mờ ở góc trái, chạm chỗ nào thì nhảy tới chỗ đó
  const touch = matchMedia('(pointer:coarse)').matches;
  if (stick.on || touch) {
    const x = stick.on ? stick.x : 92, y = stick.on ? stick.y : H - 110;
    g.globalAlpha = stick.on ? .9 : .5;
    g.fillStyle = 'rgba(29,26,38,.45)'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 58, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#d8352a'; g.beginPath(); g.arc(x + stick.dx * 52, y + stick.dy * 52, 27, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1;
  }
}

window.T = { get mua() { return wet; }, set mua(v) { if (v) { shift = 1; rainT = 60; } else if (shift === 1) rainT = 0; }, get dan() { return dan; }, nganh, doi, gd: { get thi() { return thi; }, vaoThi, matHang, thanhTich, xetTT, news, nga: crashCard, hong, dream, over, tanCa: endShift, chu: legend, don: newOrder, diem: newStop, dt: phone, tiem: shop, danhGia: review, say, set luck(v) { luck = v; luckT = 99; }, set tien(v) { gross = money = v; }, phat(why, acc) { caught = { why, acc, cop: null, t: 0 }; fine(); } }, set loAt(v) { loAt = v; }, set LO(v) { LO = v; }, scene, get ca() { return (1 - save.met) * MET; }, set ca(v) { if (v <= 3) setTimeout(() => { if (playing && !document.getElementById('ca').open) { order.on = false; endShift(true); } }, 50); }, get gross() { return gross; }, arrive, inAlley, get npcs() { return npcs; }, set npcs(v) { npcs = v; }, LANES, proj, stopAt, trip, review, bust, powerX,
 chonXe(w, k) { who = w; me.k = pick = k; meet(w); return !!people[w * 8 + k]; }, xem(list, mx, my, mh) { const o = [cars, me.x, me.y, me.h, peds, clock]; cars = list; peds = []; me.x = mx; me.y = my; if (mh != null) me.h = mh; clock = 0; draw(performance.now()); const u = document.createElement('canvas'), c = g.canvas; u.width = c.width; u.height = c.height; u.getContext('2d').drawImage(c, 0, 0); [cars, me.x, me.y, me.h, peds, clock] = o; return u; }, get save() { return save; }, buoi, weekend, wake, sleep, tired, trip, lot, GUEST_ODDS, GUEST, TRIPS, THU, gio, night, stick, keys, sig, start, wide, mid, big, near, cell, LANES, laneAt, onRoad, blocked, inAlley, hasCop, get luck() { return luck; }, set luck(v) { luck = v; }, get streak() { return streak; }, set streak(v) { streak = v; }, get me() { return me; }, get goal() { return goal; }, get cars() { return cars; }, get peds() { return peds; }, get order() { return order; }, get playing() { return playing; }, get paused() { return paused; }, get shift() { return shift; }, set shift(v) { shift = v; }, set rainT(v) { rainT = v; }, get wet() { return wet; }, get sky() { return save.sky; }, set sky(v) { save.sky = v; }, get dark() { return dark(); }, remark, idle, knock, bust, set luckT(v) { luckT = v; }, get caught() { return caught; }, get guard() { return guard; }, set luck(v) { luck = v; luckT = 99; }, newOrder, newStop, lotAt, lot, GUEST_ODDS, GOODS_ODDS };
let last = 0;
// Chỉ ghi khi có thay đổi: ghi lại mỗi khung hình làm trình duyệt dàn trang liên tục, máy yếu bị giật
const nhan = (e, k, so = '') => { e.className = k; e.classList.toggle('nhan', k === 'chuoi' && combo() > 1); e.replaceChildren(tranh(k), so); e.title = e.ariaLabel = NHAN[k][0]; e.role = 'button'; e.tabIndex = 0; return e; };
const show = (id, t) => { const e = $(id); if (e.vn !== t) e.textContent = e.vn = t; }; // so với câu tiếng Việt gốc, vì chữ đang hiện có thể là tiếng Anh
// Thẻ đơn: dòng nào dài hơn thẻ thì trượt ngang tới hết chữ rồi trượt về, khoảng 35px mỗi giây
const truot = new ResizeObserver(L => { for (const { target: e } of L) { const p = e.closest('p'), t = p.firstChild, d = t.offsetWidth - p.clientWidth; p.classList.toggle('dai', d > 0); if (d > 0) { p.style.setProperty('--d', -d + 'px'); p.style.setProperty('--t', Math.max(5, d / 12) + 's'); } } });
// Thu phóng kiểu Dynamic Island: chỉ khung (::before) co giãn, lố một chút rồi về, viền không méo; khung xong thì nội dung mới hiện
const lang = matchMedia('(prefers-reduced-motion:reduce)');
const hien = (e, cho) => { if (!lang.matches) for (const [c, pseudoElement] of [...[...e.children].map(c => [c]), [e, '::after']]) c.animate([{ opacity: 0 }, { opacity: 0, offset: cho / (cho + 160) }, { opacity: 1 }], { duration: cho + 160, pseudoElement }); };
const nay = (e, le) => {                                           // le: mép trái, trên, phải, dưới của khung cũ so với khung mới
  if (lang.matches) return; const b = e.clientLeft, k = n => ({ inset: [1, 2, 3, 0].map(i => le[i] * n - b + 'px').join(' ') });
  const chay = (x, k, o) => x.animate([{ ...k(1), easing: 'cubic-bezier(.4,0,.2,1)' }, { ...k(-.08), offset: .62 }, { ...k(.025), offset: .82 }, k(0)], { duration: 420, ...o });
  for (let x = e; x = x.nextElementSibling;) chay(x, n => ({ transform: `translateY(${-le[3] * n}px)` })); // đèn, nhãn, sao bên dưới trượt theo mép khung
  hien(e, 340); return chay(e, k, { pseudoElement: '::before' });
};
// Thẻ đơn đổi nội dung nhiều hay ít thì phóng ra hoặc thu lại từ cỡ cũ; lệch vài px thì thôi
let coThe = [0, 0], dangNay; new ResizeObserver(() => {
  const e = $('order'), [w, h] = coThe, W = e.offsetWidth, H = e.offsetHeight; coThe = [W, H];
  if (w && W && Math.abs(W - w) + Math.abs(H - h) > 8) dangNay = nay(e, [(W - w) / 2, 0, (W - w) / 2, H - h]);
}).observe($('order'));
const truotNgang = t => { truot.observe(t); truot.observe(t.parentNode); return t; }; truotNgang($('donViec')); truotNgang($('donNoi'));
const gauge = (id, name, v) => { const e = $(id), t = v.toFixed(2); if (e.style.getPropertyValue(name) !== t) e.style.setProperty(name, t); };
// Máy không theo kịp thì giảm độ nét từng nấc; giảm mà không nhanh hơn (vd máy khoá 30 hình/giây) thì trả lại và thôi
let seen = -120, spent = 0, before = 0, settled = false;           // bỏ qua 120 khung đầu, lúc máy còn đang nạp ảnh
function adapt(ms) {
  if (settled || !playing || paused || ms > 250 || ++seen <= 0) return;
  spent += ms; if (seen < 120) return;
  const avg = spent / seen; seen = spent = 0;
  if (before && avg > before * .92) { settled = true; sharp += .5; return resize(); }
  before = 0; if (avg > 21 && sharp > 1) { before = avg; sharp = Math.max(1, sharp - .5); resize(); }
}
// Cuốc đầu tiên: nhắc từng bước theo việc người chơi đang làm, xong cuốc thì không hiện lại
const HOC = ['Chạm, giữ rồi kéo để lái xe', 'Coi điện thoại ở góc, nó chỉ rẽ', 'Vào vòng vàng, nhấc tay để dừng', 'Theo điện thoại tới nơi trả', 'Vào vòng xanh, nhấc tay để trả'];
let moved = 0;
function lesson() {
  const near = goal && Math.hypot(me.x - goal.x, me.y - goal.y) < 9; if (playing && !paused) moved += me.v / 60;
  const k = !playing || save.hoc || me.down || caught || order.wait > 0 && moved >= 4 ? -1 : order.on ? near ? 4 : 3 : moved < 4 ? 0 : near ? 2 : 1;
  show('hoc', k < 0 ? '' : HOC[k]); $('hoc').hidden = k < 0;
}
$('nhan').onclick = () => { if (!moiDon()) return; $('nhan').blur(); nhanDon(); };
$('bo').onclick = () => { if (!moiDon()) return; $('bo').blur(); boQua++; newOrder(); order.slow = (order.wait = idle() + PHAT_BO * boQua) > 10; snd('click'); say('Bỏ cuốc, chờ đơn khác!'); };
$('gan').onclick = () => { if (!(order.wait > 0)) return; $('gan').blur(); order.near = true; order.tien = false; order.wait = order.moi = 0; newStop(); snd('pick'); say(order.ride ? 'Khách gần đây!' : 'Đơn gần đây!'); };
// Máy nhỏ ở góc: đang chạy thì mũi tên ngã rẽ kế tiếp và khoảng cách tới đó, sắp rẽ thì màn hình vàng lên; số đỏ là tin chưa đọc, dấu ! là nên ngủ hoặc nên sửa xe
const BAY = ['', 'Xe {x} kêu lạch cạch rồi đó con. Bữa nào rảnh ghé chú coi cho.', 'Xe {x} của con kêu như nồi cám heo! Sửa lẹ đi, nằm đường bây giờ!'];
const tenDon = () => order.ride ? 'Khách mới: ' + GUEST[order.g] : 'Đơn mới: ' + order.item;
let dan = null, danT = 0;                                          // đường đang chỉ; tính lại 5 lần mỗi giây nên lỡ ngã rẽ là chỉ đường khác liền
function chiDuong(now) {
  const co = playing && goal && !chuaNhan() && !me.down && !caught;
  if (!co) dan = null; else if (!dan || dan.toi !== goal || now - danT > 200) { danT = now; dan = Object.assign(timDuong(me.x, me.y, me.h, goal, dan?.toi === goal ? dan.ds.map(L => L.id) : []), { toi: goal }); }
  if (!dan) return;
  const c = dan.chi = chiDan(dan, me.x, me.y), [viec, ten] = cauChi(c);
  if ($('nvRe').dataset.re !== c.re) $('nvRe').dataset.re = c.re;
  const cau = [c.xa ? quang(c.xa) : '', viec, ten].filter(Boolean).join(', '); if ($('nv').vn !== cau) $('nv').ariaLabel = $('nv').vn = cau;
}
const cauChi = c => c.re === 'toi' ? [`Dừng trong vòng ${order.on ? 'xanh' : 'vàng'}`, `Tới điểm ${order.on ? 'trả' : 'đón'} rồi`] : c.re === 'quay' ? c.cho === undefined ? ['Quay đầu xe', 'Điểm tới ở phía sau'] : ['Quay đầu ở chỗ hở', 'Điểm tới bên kia dải phân cách'] : c.re === 'thang' ? ['Chạy thẳng', `Tới điểm ${order.on ? 'trả' : 'đón'}`]
  : [c.nga ? `Qua ${c.nga} giao lộ, rẽ ${c.re}` : `Tới ngã ${c.ba ? 'ba' : 'tư'} rẽ ${c.re}`, `Vào ${c.ten}${c.roi ? `, rồi rẽ ${c.roi}` : ''}`];
// Bản đồ nhỏ ở màn chính điện thoại: nhìn từ trên xuống, hướng xe chạy luôn quay lên trên nên rẽ trái là qua trái, tự thu phóng cho thấy cả xe lẫn điểm tới
function banDo() {
  $('dtMap').hidden = !dan; if (!dan) return;
  const c = $('mapVe'), g = c.getContext('2d'), v = vachDan(dan, me.x, me.y, goal), a = -Math.PI / 4 - me.h, [co, si] = [Math.cos(a), Math.sin(a)], q = v.map(([x, y]) => [x * co - y * si, x * si + y * co]), [x0, y0] = [0, 1].map(k => Math.min(...q.map(p => p[k]))), [x1, y1] = [0, 1].map(k => Math.max(...q.map(p => p[k])));
  const z = Math.min(13, (c.width - 90) / (x1 - x0 || 1), (c.height - 120) / (y1 - y0 || 1)), duong = (pts, w, mau) => { g.lineWidth = w; g.strokeStyle = mau; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.stroke(); };
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#e9dfc6'; g.fillRect(0, 0, c.width, c.height); g.translate(c.width / 2 - (x0 + x1) / 2 * z, c.height / 2 - (y0 + y1) / 2 * z); g.scale(z, z); g.rotate(a);
  const X = (goal.x + me.x) / 2, Y = (goal.y + me.y) / 2, R = 260, i0 = near(0, X), j0 = near(1, Y);
  for (const [mau, them] of [['#b9ab8c', 1.2], ['#fff', 0]]) { for (let i = i0 - 8; i <= i0 + 8; i++) duong([[mid(0, i), Y - R], [mid(0, i), Y + R]], wide(0, i) + them, mau); for (let j = j0 - 18; j <= j0 + 18; j++) duong([[X - R, mid(1, j)], [X + R, mid(1, j)]], wide(1, j) + them, mau); }

  for (let i = i0 - 8; i <= i0 + 8; i++) for (let j = j0 - 18; j <= j0 + 18; j++) if (dong(i, j)) { const y = start(1, j) + wide(1, j), dai = start(1, j + 1) - y; g.fillStyle = '#b9ab8c'; g.fillRect(start(0, i), y, wide(0, i), dai); g.fillStyle = congVien(i, j) ? '#b5cf8f' : '#e9dfc6'; g.fillRect(start(0, i) - .8, y + .6, wide(0, i) + 1.6, dai - 1.2); } // đoạn đã đóng: công viên hay nhà, kẻ lại viền đường ở hai đầu
  for (const [y, mau] of [[0, '#b5cf8f'], [5, '#7fc4d6'], [20, '#b5cf8f']]) { g.fillStyle = mau; g.fillRect(X - R, BO_Y - y - 400, 2 * R, 400 - .6 * !y); } // sông, hết bản đồ
  g.lineJoin = g.lineCap = 'round'; duong(v, 13 / z, '#1d1a26'); duong(v, 8 / z, order.on ? '#2fae57' : '#f0a81c');
  const dau = (p, r, mau) => { g.fillStyle = mau; g.strokeStyle = '#1d1a26'; g.lineWidth = 4 / z; g.beginPath(); g.arc(...p, r / z, 0, 7); g.fill(); g.stroke(); };
  dau(v.at(-1), 13, order.on ? '#3ddc68' : '#ffc83d'); dau(v.at(-1), 4, '#fff');
  g.translate(...v[0]); g.rotate(me.h - Math.PI / 4); g.scale(1 / z, 1 / z); g.fillStyle = '#2f7de1'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(20, 0); g.lineTo(-13, -13); g.lineTo(-6, 0); g.lineTo(-13, 13); g.closePath(); g.stroke(); g.fill();
  const [viec, ten] = cauChi(dan.chi); $('mapXa').textContent = dan.chi.xa ? quang(dan.chi.xa) : /^(phải|trái)$/.test(dan.chi.re) ? 'Rẽ!' : ''; $('mapViec').textContent = viec; $('mapTen').textContent = ten;
}
function mayNho() {
  if (!playing) return;
  const o = order, cho = o.wait > 0, x = doXe(me.k), muc = x.hao > REU ? 2 : x.hao > .5 ? 1 : 0, k = cho ? 'cho' : (o.on ? 'cho2' : 'lay') + (o.ride ? ' khach' : ''), con = Math.ceil(o.par - o.t), nhac = tired() > 0 || muc > 0;
  if (muc > (x.nhac || 0)) nhanTin('bay', BAY[muc].replace('{x}', RIDES[me.k]), { moi: true }); x.nhac = muc;
  if (nhac && $('nv').dataset.so !== '!') reoToi = performance.now() + 1050;
  const lop = [k, (moiDon() || performance.now() < reoToi) && 'reng', (nhac || save.tinMoi) && 'nhac', dan && 'dan', dan && dan.chi.xa < 7 && dan.chi.re !== 'thang' && 'gan'].filter(Boolean).join(' ');
  if ($('nv').className !== lop) $('nv').className = lop;
  show('nvSum', o.tat ? 'Dạo' : cho ? 'Chờ' : moiDon() ? 'Mới!' : dan ? dan.chi.re === 'toi' ? 'Tới' : dan.chi.re === 'quay' && !dan.chi.xa ? 'Quay' : !dan.chi.xa && dan.chi.re !== 'thang' ? 'Rẽ!' : quang(dan.chi.xa) : !o.on ? quang(xaPho(goal)) : con > 0 ? `${con / 60 | 0}:${String(con % 60).padStart(2, '0')}` : 'Trễ!');
  const so = nhac ? '!' : '' + save.tinMoi; if ($('nv').dataset.so !== so) $('nv').dataset.so = so;
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); adapt(now - last); last = now;
  update(dt); { const a = performance.now(); draw(now); window.__veMs = performance.now() - a; } engine(!playing || me.down ? -1 : !paused ? me.v : $('chu').open || $('dt').open ? 0 : -1); // đang xem chú thích, điện thoại thì xe vẫn nổ máy tại chỗ
  show('score', thi ? thi.tong + ' điểm' : about(save.wallet)); show('rate', save.stars.length ? score().toFixed(1) : '–'); $('rating').classList.toggle('low', save.stars.length >= 5 && score() < WARN);
  const r = rank(), up = RANKS[r + 1], left = up && up[1] - save.trips; // cấp hiện tại và còn bao nhiêu cuốc nữa thì lên
  show('levelName', RANKS[r][0]); show('levelNext', !up ? 'Cấp cao nhất' : left > 0 ? `${left} cuốc nữa lên ${up[0]}` : `Cần ${up[2]}★ để lên ${up[0]}`);
  show('caNow', `${money}k / ${save.moc}k`); show('caGio', order.tat ? 'đang đi dạo' : `còn ${Math.ceil((1 - save.met) * 100)}% sức`); gauge('caVach', '--dat', Math.max(0, Math.min(1, money / save.moc))); $('caNow').classList.toggle('dat', money >= save.moc); gauge('nvCa', '--ca', 1 - save.met); lesson(); chiDuong(now); mayNho();
  { const z = playing && save.met > WORN ? Math.round((save.met - WORN) / (1 - WORN) * (calm ? 1 : 2 + Math.sin(clock * 1.1)) * 2) / 2 : 0, f = z ? `blur(${z}px)` : ''; if (cv.style.filter !== f) cv.style.filter = f; } // mệt lả: cảnh nhoè theo nhịp, chữ và nút vẫn rõ
  show('gio', THU[save.thu] + ' ' + hourAt(save.sky)); $('gio').classList.toggle('toi', night());
  gauge('level', '--up', up ? Math.min(1, (save.trips - RANKS[r][1]) / (up[1] - RANKS[r][1])) : 1);
  { const moi = playing && moiDon(), gan = playing && order.wait > 2 && order.cho > HOI_GAN; // một thẻ cho cả ba lúc: chờ đơn (ế thì mời cuốc gần), có đơn mới, đang chạy
    $('moi').hidden = !moi; $('gan').hidden = !gan; $('moiY').hidden = !moi && !gan; if (moi) gauge('bo', '--con', order.moi / MOI);
    show('moiY', moi ? `${uoc(order)} · trả cách ${quang(order.traXa)}` : gan ? `Có cuốc ngắn gần đây, tiền ít hơn ${Math.round((1 - NEAR_PAY) * 100)}%` : ''); }
  const cho = order.wait > 0;
  show('donViec', order.tat ? 'Tắt app, đi dạo thôi' : cho ? order.slow ? 'Ế quá, chờ cuốc hơi lâu…' : 'Đang chờ cuốc mới…' : moiDon() ? tenDon() : order.ride ? (order.on ? 'Chở ' : 'Đón ') + GUEST[order.g] : (order.on ? 'Giao ' : 'Lấy ') + order.item);
  show('donNoi', cho ? '' : goal.place);
  $('sao').hidden = !order.on; if (order.on && $('sao').dataset.n !== '' + order.stars) { $('sao').dataset.n = order.stars; $('sao').setAttribute('aria-label', `Cuốc này còn ${order.stars} trên 5 sao`); [...$('sao').children].forEach((e, i) => e.classList.toggle('lit', i < order.stars)); }
  $('order').classList.toggle('on', order.on); $('order').classList.toggle('hang', !cho); $('order').classList.toggle('khach', order.ride && !cho); // có hình bên trái: món hàng hoặc chân dung khách
  $('order').classList.toggle('cho1', cho); gauge('order', '--hang', order.ride ? order.g : GOODS.indexOf(order.item)); gauge('order', '--left', order.on ? Math.max(0, 1 - order.t / order.par) : 0); { const con = order.on ? 1 - order.t / order.par : 1; $('order').classList.toggle('sapTre', con < .5 && con >= .25); $('order').classList.toggle('gapTre', con < .25); } // vạch thời gian còn lại trước khi bị trễ
  const tag = playing ? [streak && !(order.wait > 0) && `chuoi|${streak}`, shift === 1 && 'mua', shift === 2 && 'cao', night() && 'dem', order.on && (monNuoc(order) || monMong(order)) && (order.con > 95 ? 'con' : `con|${Math.ceil(order.con / 5) * 5}%`), order.rush && !(order.wait > 0) && 'gap', order.quen && !(order.wait > 0) && 'quen', order.tien && !order.on && !(order.wait > 0) && `nhanh|${Math.ceil(TIEN - order.t)}`].filter(Boolean).join(';') : ''; // trạng thái ca và đơn, dựng lại khi đổi
  $('met').hidden = !playing; { const k = save.met > WORN ? 'la' : tired() ? 'ngu' : 'tinh'; if ($('met').className !== k) nhan($('met'), k); }
  $('xeHao').hidden = !playing; { const h = doXe(me.k).hao, k = h > REU ? 'reu' : h > .5 ? 'mon' : 'tot'; if ($('xeHao').className !== k) nhan($('xeHao'), k); }
  const leaf = Math.round(luck * 4); if ($('luck').dataset.n != leaf) { $('luck').dataset.n = leaf; hinh(leaf, $('luck').firstChild); $('luck').title = $('luck').ariaLabel = `May mắn ${Math.round(luck * 100)}%`; }
  if ($('tags').dataset.k !== tag) { $('tags').dataset.k = tag; $('tags').replaceChildren(...(tag ? tag.split(';') : []).map(t => nhan(document.createElement('b'), ...t.split('|')))); }
  if (playing) {                                                  // báo trước đèn ở ngã tư sắp tới
    const [dx, dy] = step(me.h, 1), ax = Math.abs(dy) > Math.abs(dx) ? 1 : 0, n = next(me.x, me.y, ax, Math.sign(ax ? dy : dx)), k = sig(ax, n.i, n.j);
    const xa = !(n.gap < 16 && lit(n.i, n.j)); $('light').classList.toggle('xa', xa);
    for (let q = 0; q < 3; q++) $('lamps').children[q].classList.toggle('lit', !xa && q === k);
    const tip = xa ? 'Phía trước chưa có đèn' : `Đèn ${['đỏ, được rẽ phải', 'vàng', 'xanh'][k]}`; if ($('light').vn !== tip) $('light').setAttribute('aria-label', $('light').vn = tip);
  }
  requestAnimationFrame(frame);
}

// ---- Điều khiển
const release = () => { stick.on = false; stick.dx = stick.dy = 0; };
cv.addEventListener('pointerdown', e => { if (!playing || stick.on) return; Object.assign(stick, { on: true, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); try { cv.setPointerCapture(e.pointerId); } catch {} });
cv.addEventListener('pointermove', e => {
  if (!stick.on || e.pointerId !== stick.id) return;
  const x = (e.clientX - stick.x) / 52, y = (e.clientY - stick.y) / 52, m = Math.max(1, Math.hypot(x, y));
  stick.dx = x / m; stick.dy = y / m;
});
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, e => { if (e.pointerId === stick.id) release(); });
cv.addEventListener('contextmenu', e => e.preventDefault());
const KEY = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
addEventListener('keydown', e => { if (KEY[e.code] && playing) { keys.add(KEY[e.code]); e.preventDefault(); } });
addEventListener('keyup', e => keys.delete(KEY[e.code]));
addEventListener('blur', () => { keys.clear(); release(); });
addEventListener('resize', resize);

// ---- Màn hình chọn người và xe
// Ảnh nhân vật trên từng chiếc xe chỉ tải khi được chọn
const fetching = {};
function meet(ai, xe = pick) {
  const n = ai * 8 + xe, dung = () => who === ai && pick === xe; if (people[n] || fetching[n]) return;
  fetching[n] = load(`xe16_${WHO[ai].lai}_${xe}.webp`).then(i => { people[n] = choMot(i); if (dung() && bikes) choose(0, 0, 0); if ($('info').textContent === tr('Đang tải hình…')) $('info').textContent = ''; }, e => { $('info').textContent = 'Mạng yếu, không tải được nhân vật.'; if (dung()) thuLai(() => { choose(0, 0, 0); }); }).finally(() => { delete fetching[n]; });
}
function choose(dWho, dBike, dHat) {
  $('go').thu = null; who = mod(who + dWho, WHO.length); me.k = pick = mod(pick + dBike, RIDES.length); hat = mod(hat + dHat, HATS.length); meet(who);
  $('name').textContent = WHO[who].name; $('ride').textContent = RIDES[pick]; $('hat').textContent = HATS[hat];
  const c = $('bike').getContext('2d'); c.clearRect(0, 0, CELL, CELL); drawMe(c, 2);
  const [price, ...spec] = so(pick), own = save.owned.includes(pick), bar = (id, v, lo, hi) => { const n = Math.max(5, Math.round(20 + (v - lo) / (hi - lo) * 80)); $(id).firstChild.style.width = n + '%'; $(id).setAttribute('aria-valuenow', n); };;
  $('bike').classList.toggle('locked', !own);
  $('ride').textContent = RIDES[pick] + (own ? '' : ` · ${vnd(price)}`);
  bar('sTop', spec[0], 8.2, 11); bar('sAcc', spec[1], 6, 11.8); bar('sTurn', spec[2], 5.3, 7.9); $('sCuoc').textContent = spec[3] ? `+${Math.round(spec[3] * 100)}% mỗi cuốc` : 'giá thường';
  $('tiemMo').hidden = !own; { const { hao } = doXe(pick); $('tiemMo').textContent = `Tiệm xe: hao mòn ${Math.round(hao * 100)}%`; $('tiemMo').classList.toggle('mat', hao > .5); $('caTiem').textContent = `Tiệm xe: hao mòn ${Math.round(hao * 100)}%`; $('caTiem').classList.toggle('mat', hao > .5); }
  const r = rank(), up = RANKS[r + 1];
  $('rank').textContent = `${RANKS[r][0]}${save.stars.length ? ` · ${score().toFixed(1)}★` : ''} · Ví ${purse(save.wallet)}`;
  $('next').textContent = up ? `Lên ${up[0]}: ${Math.min(save.trips, up[1])}/${up[1]} chuyến, từ ${up[2]}★` : 'Bạn đã ở cấp cao nhất';
  const co = people[who * 8 + pick]; if (co && bikes) choXong(); $('go').disabled = !co || !own && save.wallet < price;
  $('go').textContent = !co ? 'Đang tải…' : own ? caDo() ? 'Chạy tiếp ca dở' : doXe(pick).hao >= HONG ? 'Xe hỏng, sửa đã' : 'Chạy' : save.wallet < price ? `Cần thêm ${vnd(price - save.wallet)}` : `Mua: ${vnd(price)}`;
  try { localStorage.setItem('vongpho-nguoi', WHO[who].lai); if (own) localStorage.setItem('vongpho-xe', pick); localStorage.setItem('vongpho-mu', hat); } catch {}
}
// Hiện trường tai nạn 600x420: tranh ngã nối thêm nền, CSGT đứng gần hay xa tuỳ cảnh, quay mặt vào cảnh. Tranh đâm xe CSGT đã có sẵn anh ấy
const SIDE = 'aabb00010000a1b1aaaa1101a11aaababbaaa-----00aaaaaab'; // CSGT đứng đâu, tranh37.py tự ghi: 0 trái, 1 phải ở tiền cảnh; a trái, b phải ở hậu cảnh
function scene(c, k) {
  const q = k % PANES, own = q === COPPED, far = SIDE[q] > '9', right = SIDE[q] === '1' || SIDE[q] === 'b', w = own ? 500 : 444, h = w / NW * NH, X = own ? 50 : right ? 0 : 156; // cảnh có vật chạm mép trái thì CSGT đứng bên phải
  const e = 6 * NW + 3 + q * 8;                                       // dải nền sạch của tranh này, để nối nền và mặt đất ra hết khung
  c.drawImage(wrecks, e, 5, 1, 1, 0, 0, 600, 420);
  c.drawImage(wrecks, e, 0, 1, NH, 0, 420 - h, 600, h);
  c.drawImage(wrecks, ...nga(k), X, 420 - h, w, h); tint(c, k);
  if (own) return;
  c.save(); if (right) { c.translate(600, 0); c.scale(-1, 1); }
  if (far) { c.fillStyle = 'rgba(29,26,38,.22)'; c.beginPath(); c.ellipse(80, 376, 60, 9, 0, 0, 7); c.fill(); c.drawImage(wrecks, NW + 200, 6 * NH, 152, 350, 10, 66, 137, 316); } // xa: cả người, nhỏ, chân lùi lên cao
  else c.drawImage(wrecks, NW, 6 * NH, 187, 279, -12, 95, 218, 325); // gần: nửa thân, to hơn người phía sau
  c.restore();
}
// Hộp thoại nộp phạt: game dừng hẳn cho tới khi đóng; hết tiền thì ghi nợ
function fine() {
  const { why, cop, acc } = caught; caught = null;
  if (cop && cop.L) { const off = l => Math.abs(across({ ...cop, L: l }) - (l.ax ? cop.x : cop.y)) + Math.abs(Math.sin((l.h - cop.h) / 2)) * 2; cop.L = LANES.reduce((a, b) => off(b) < off(a) ? b : a); cop.turn = cop.dodge = cop.slip = null; } // nhập lại làn gần nhất
  paused = true; release(); keys.clear(); me.v = 0; me.hurt = 1.5; me.pass = 6; me.vuot = null;   // vừa phạt xong thì có 6 giây để về đúng làn
  const tha = Math.random() < (why === 'Gây tai nạn' ? luck : luck > .9 && !acc ? .5 : 0), sum = tha ? 0 : PHAT[why], hang = acc?.[3] || 0; if (sum) { earn(-sum); note(-sum, 'CSGT phạt: ' + why); } if (order.ride && why === 'Vượt đèn đỏ' && Math.random() < .5) lose(1, why);
  const both = !!(acc && wrecks); $('finePic').hidden = !both; $('fine').classList.toggle('gop', both); $('fineCop').hidden = both; // vừa đâm vừa bị bắt: một thông báo, cảnh ngã ở trên, CSGT ghi biên bản ở dưới
  if (both) scene($('finePic').getContext('2d'), acc[0]);
  $('fineWhy').textContent = acc ? `${why}: đâm ${acc[2]}` : why; $('fineSay').textContent = both ? quip(NGA[acc[0] % PANES]) : ''; $('finePart').textContent = acc ? `Đền ${acc[2]} ${vnd(acc[1])}${hang ? ` + ${order.item} ${vnd(hang)}` : ''}${tha ? ', thương lượng được' : ` + phạt ${vnd(sum)}`}` : tha ? `Hên đó! Lần sau là phạt ${vnd(PHAT[why])} nha.` : '';
  $('fine').classList.toggle('tha', tha); $('fineTap').textContent = `Chạm màn hình để ${tha ? 'cảm ơn' : 'nộp phạt'}, đi tiếp`; $('fineSum').textContent = tha ? acc ? 'Tha phạt!' : 'Nhắc nhở!' : `−${vnd(sum + hang + (acc ? acc[1] : 0))}`; $('fineLeft').textContent = save.wallet < 0 ? `Ví đang nợ ${purse(-save.wallet)}, chạy thêm chuyến để trả nhé.` : `Ví còn ${purse(save.wallet)}.`;
  const c = $('fineCop').getContext('2d'); c.clearRect(0, 0, 400, 260);
  c.drawImage(ticket, 5 * 200, 0, 200, 260, 0, 0, 200, 260); c.drawImage(ticket, who * 200, 0, 200, 260, 200, 0, 200, 260); // CSGT ghi biên bản, nhân vật gãi đầu
  $('fine').showModal(); $('fine').shown = performance.now(); snd(tha ? 'good' : 'fine'); buzz(250);
}
// Không có nút: chạm đâu cũng đóng, bỏ qua chạm đang dở lúc hộp vừa hiện. Bàn phím: Enter, dấu cách hoặc Esc
let anLuc = 0; addEventListener('pointerdown', () => { anLuc = performance.now(); }, true); // lúc đặt ngón tay; đặt từ trước khi hộp mở thì nhấc lên không tính là chạm hộp
for (const d of [$('fine'), $('nga'), $('news'), $('history'), $('chu')]) {           // hộp chỉ có một lựa chọn: chạm đâu cũng đóng
  const ok = () => performance.now() - d.shown > 400 && d.close(); d.addEventListener('click', e => !(e.detail && anLuc < d.shown) && ok()); d.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && ok()); }
// Khung điện thoại dùng chung: thanh giờ, pin chép từ máy đầu tiên; mở máy nào cũng chỉnh giờ trong game
for (const d of document.querySelectorAll('.may:not(#dt) .dau')) d.prepend(document.querySelector('.thanh').cloneNode(true));
const mo = id => { for (const e of document.querySelectorAll('.gio')) e.textContent = hourAt(save.sky); $(id).showModal(); $(id).shown = performance.now(); };
// Điện thoại: màn chính có thẻ cuốc và sáu app, app nào mở ra cũng là một hộp thoại chồng lên màn chính nên đóng là quay lại. Đang ngã hay bị CSGT giữ thì chưa mở được
// Thành tích: [tên, cần bao nhiêu, đang được bao nhiêu]; đạt rồi thì giữ luôn trong save.tt
const TT = [
  ['Mở hàng: xong cuốc đầu tiên', 1, () => save.trips], ['10 cuốc liền không phạm luật', 10, () => save.dem.sach], ['30 cuốc liền không phạm luật', 30, () => save.dem.sach],
  ['Trọn 3 ca đúng luật', 3, () => save.dem.ca], ['Dừng 30 đèn đỏ', 30, () => save.dem.den], ['10 cuốc 5 sao liền trong một ca', 10, () => streak],
  ['Giao 5 món nước không sánh', 5, () => save.dem.nuoc], ['Giao 3 bánh kem, hoa còn đẹp', 3, () => save.dem.banh], ['Chạy 10 cuốc đêm', 10, () => save.dem.dem],
  ['Nghe trọn chuyện một khách quen', 1, () => nghe()], ['Nghe trọn chuyện cả 6 khách', 6, () => nghe()], ['Ca hôm nay được 600 điểm', 600, () => save.thi.cao], ['Lên đời: mua chiếc xe thứ hai', 2, () => save.owned.length],
], nghe = () => Object.values(save.ch).filter(n => n > 3).length;
function xetTT() {
  if (thi) return; const moi = TT.map((t, i) => i).filter(i => !save.tt.includes(i) && (TT[i][2]() || 0) >= TT[i][1]); if (!moi.length) return;
  save.tt.push(...moi); for (const i of moi) nhanTin('app', 'Thành tích mới! ' + TT[i][0] + '.', { moi: true }); // nhắn vào điện thoại, không chen hộp lên giữa đường
}
// Ca hôm nay: ngày nào cũng một đề chung cho mọi người, 5 cuốc, cùng xe, 5 giờ sáng. Tính điểm chứ không tính tiền; mượn hồ sơ trắng để chạy rồi trả lại hồ sơ thật
const THI = 5, homNay = () => new Date().toLocaleDateString('sv', { timeZone: 'Asia/Ho_Chi_Minh' }); // ai cũng tính theo giờ Việt Nam
const gieo = chu => { let h = 2166136261; for (const c of chu) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function vaoThi() {
  if (playing || !people[who * 8 + pick]) return; cat(); paused = false;
  thi = { luu: JSON.stringify(save), xe: pick, ngay: homNay(), tong: 0, xong: false };
  const thu = (new Date(thi.ngay).getUTCDay() + 6) % 7; Object.assign(save, { sky: 0, thu: 0, met: .05 }); Object.assign(save, { sky: wake(SANG()).sky, thu, met: .05, trips: 0, stars: [], xe: {}, hoc: 1, moc: MOC[0], day: { d: thu, q: [] }, dang: {} }); pick = me.k = START; order = goal = undefined;
  const ngau = Math.random, co = [W, H, Z]; [W, H, Z] = [390, 844, .63]; Math.random = gieo(thi.ngay); // cỡ màn cố định lúc ra đề, máy nào cũng ra cùng đề
  try {
    vaoCa(false); const de = [], { x, y } = me; order = goal = undefined; luck = .5; Math.random = gieo(thi.ngay + ' đơn'); // gieo lại: số xe rải lúc vào ca tuỳ cỡ màn hình, không được làm đề khác đi
    for (let i = 0; i < THI; i++) { newOrder(); Object.assign(order, { bom: false, moi: 0, wait: 3 }); de.push([order, goal]); me.x = order.tra.x; me.y = order.tra.y; }
    me.x = x; me.y = y; luck = .5; luckT = 1e9; thi.de = de; newOrder();
  } finally { Math.random = ngau; [W, H, Z] = co; }
  say(`Ca hôm nay: ${THI} cuốc, chạy đẹp nha!`);
}
function ketThi() {
  const { luu, xe, ngay, tong } = thi, n = trips; for (const k in save) delete save[k]; Object.assign(save, JSON.parse(luu)); thi = null; pick = xe; money = gross = trips = streak = 0; caught = null; me.ticket = null;
  save.thi = { d: ngay, n: Math.max(save.thi.d === ngay ? save.thi.n : 0, tong), cao: Math.max(save.thi.cao || 0, tong) }; xetTT(); keep(); cat(); paused = false; luckT = 4;
  const { dang } = save; over('Ca hôm nay xong!'); save.dang = dang; keep(); if (caDo()) { pick = dang.k; who = mod(dang.who, WHO.length); } choose(0, 0, 0); $('info').textContent = `${tong} điểm sau ${n}/${THI} cuốc.`; snd('good'); thanhTich();
}
function thanhTich() {
  const co = save.thi.d === homNay(), [, m, d] = homNay().split('-'); if (playing) paused = true;
  $('thiNgay').textContent = `${+d}/${+m}`; $('thiDiem').textContent = co ? `Hôm nay ${save.thi.n} điểm · cao nhất ${save.thi.cao}` : save.thi.cao ? `Hôm nay chưa chạy · cao nhất ${save.thi.cao}` : 'Hôm nay chưa chạy';
  $('thiChay').hidden = playing; $('thiChay').textContent = co ? 'Chạy lại' : 'Chạy thử'; $('thiKhoe').hidden = !co; $('thiKhoe').textContent = 'Khoe điểm';
  $('ttSo').textContent = `${save.tt.length}/${TT.length}`;
  $('ttList').replaceChildren(...TT.map(([ten, can, co], i) => { const x = save.tt.includes(i); return Object.assign(document.createElement('li'), { textContent: `${x ? '✔' : '○'} ${ten}` + (x || can < 2 ? '' : ` ${Math.min(can, co() || 0)}/${can}`), className: x ? 'xong' : '' }); }));
  mo('thanhTich'); snd('click');
}
$('ttMo').onclick = $('thiMo').onclick = thanhTich; $('thiChay').onclick = vaoThi;
$('thiKhoe').onclick = async () => {
  const [, m, d] = homNay().split('-'), url = location.origin + location.pathname, text = `Ca hôm nay ${+d}/${+m} trong Xế Công Nghệ: mình được ${save.thi.n} điểm. Cùng 5 cuốc, cùng xe, thử coi được nhiêu!`, loi = tr(text);
  try { if (navigator.share) await navigator.share({ text: loi, url }); else { await navigator.clipboard.writeText(loi + ' ' + url); $('thiKhoe').textContent = 'Đã chép, dán là xong'; } } catch (e) { if (e.name !== 'AbortError') $('thiKhoe').textContent = 'Máy không cho chia sẻ'; }
};
const APP = ['thanhTich', 'mixer', 'pause', 'history', 'cuoc', 'tin', 'bay', 'veNgu', 'dt'], cat = () => { for (const i of APP) if ($(i).open) $(i).close(); };
for (const i of APP) if (i !== 'dt') $(i).querySelector('.thanh').after(Object.assign(document.createElement('button'), { type: 'button', className: 'lui', ariaLabel: 'Quay lại', textContent: '‹', onclick: e => { e.stopPropagation(); $(i).close(); } }));
// Thẻ cuốc kiểu app tài xế: tuyến lấy → trả, tiền ước tính, sao còn lại, vạch giờ
function theCuoc(e) {
  const el = (tag, cls, ...con) => { const x = document.createElement(tag); x.className = cls; x.append(...con); return x; }, o = order, con = Math.ceil(o.par - o.t), dong = chu => { const s = el('span', '', chu), d = el('div', 'don', el('p', '', s)); truotNgang(s); return d; }; // địa chỉ dài thì trượt ngang như thẻ đơn
  if (o.tat) return e.replaceChildren(el('p', '', el('b', '', 'Đang tắt app, đi dạo')), el('div', 'nho', 'Không có cuốc nào tới. Đi dạo vẫn phải chạy đúng luật nha.'));
  if (o.wait > 0) return e.replaceChildren(el('p', '', el('b', '', o.slow ? 'Ế quá, chờ cuốc hơi lâu…' : 'Đang chờ cuốc mới…')), el('div', 'nho', 'Bật app sẵn rồi, có đơn là máy rung.'));
  const v = el('i', 'vach'); v.style.setProperty('--dat', o.on ? Math.max(0, 1 - o.t / o.par).toFixed(2) : 1);
  e.replaceChildren(el('p', '', el('b', '', moiDon() ? tenDon() : o.ride ? (o.on ? 'Đang chở ' : 'Đón ') + GUEST[o.g] : (o.on ? 'Đang giao ' : 'Lấy ') + o.item), el('b', 'tien', uoc(o))),
    el('div', 'tuyen' + (o.on ? ' on' : ''), el('i', ''), dong(o.on ? o.lay || 'Đã lấy' : goal.place), el('i', 'd'), dong(o.on ? goal.place : o.tra.place)),
    el('p', '', el('span', 'stars', '★'.repeat(o.stars) + '☆'.repeat(5 - o.stars)), el('span', '', (o.on ? con > 0 ? `còn ${con / 60 | 0}:${String(con % 60).padStart(2, '0')}` : 'trễ rồi!' : 'tới lấy') + ' · ' + quang(xaPho(goal)))), v);
}
function phone() {
  if (!playing || me.down || caught || ngaT > 0) return;
  paused = true; release(); keys.clear(); hideReview(); $('nv').blur();
  theCuoc($('dtCuoc')); banDo(); $('soTin').textContent = save.tinMoi || ''; $('soBay').textContent = doXe(me.k).hao > .5 ? '!' : ''; $('soNgu').textContent = tired() ? '!' : '';
  mo('dt'); snd('click');
}
$('nv').onclick = phone; $('dtDong').onclick = cat;
for (const i of ['thanhTich', 'dt', 'cuoc', 'tin', 'bay', 'veNgu', 'pause']) { // chạm ra ngoài máy cũng cất máy; ở Cài đặt là chơi tiếp
  $(i).addEventListener('click', e => { if (e.target === $(i) && performance.now() - $(i).shown > 400) cat(); });
  $(i).addEventListener('close', () => { paused = !!document.querySelector('dialog[open]:not(#review)'); });
  const b = $(i).querySelector('.cat'); if (b) b.onclick = cat;
}
$('pause').querySelector('form').addEventListener('submit', cat);   // chơi tiếp, chơi lại hay nghỉ đều cất máy luôn
// Tắt app thì không có cuốc nào tới, muốn chạy đâu thì chạy; đã nhận mà chưa đón thì tính như bỏ cuốc
$('tatApp').onclick = () => {
  if (order.on || thi) return; const tat = !order.tat; if (tat && !chuaNhan()) boQua++;
  newOrder(); order.tat = tat; order.wait = tat ? 1e9 : idle() + PHAT_BO * boQua; order.slow = !tat && order.wait > 10; snd('click'); cat(); say(tat ? 'Tắt app, đi dạo thôi!' : 'Bật app, chờ cuốc nè!');
};
$('apCuoc').onclick = () => { theCuoc($('cuocThe')); $('tatApp').hidden = !!thi; $('tatApp').disabled = order.on; $('tatApp').textContent = order.on ? 'Giao xong mới tắt app được' : order.tat ? 'Bật app, nhận cuốc' : 'Tắt app, đi dạo'; $('cuocY').textContent = `${save.stars.length ? score().toFixed(1) + '★' : 'Chưa có sao'}${streak > 1 ? ` · chuỗi ${streak}` : ''} · ${trips} cuốc`; mo('cuoc'); snd('click'); };
// Chạm thẻ đơn thì mở thẳng app Cuốc; hai màn trượt lên cùng lúc
$('order').addEventListener('click', e => dangNay?.playState === 'running' && e.stopPropagation(), true); // khung chưa co giãn xong thì chữ và nút chưa hiện, không nhận chạm
$('order').onclick = e => { if (e.target.closest('button')) return;
  phone(); if ($('dt').open) { $('cuoc').classList.add('cung'); $('apCuoc').onclick(); } }; $('donMo').onkeydown = e => { if (e.key === 'Enter') $('order').onclick(e); };
$('cuoc').addEventListener('close', () => $('cuoc').classList.remove('cung'));
$('apVi').onclick = () => { showHistory(); snd('click'); };
$('apTin').onclick = () => {
  const el = (tag, cls, ...con) => { const x = document.createElement(tag); x.className = cls; x.append(...con); return x; }, TEN = { bay: 'Chú Bảy', app: 'Xế Công Nghệ' };
  $('tinY').textContent = save.tinMoi ? `${save.tinMoi} tin chưa đọc` : 'Đọc hết rồi';
  $('tinList').replaceChildren(...save.tin.map(t => { const m = el('i', 'ava ' + (TEN[t.g] ? t.g : 'khach')), ten = TEN[t.g] || GUEST[t.g]; if (!TEN[t.g]) m.style.backgroundPosition = `0 ${t.g / (GUEST.length - 1) * 100}%`;
    const b = el('button', '', m, el('div', '', el('p', '', el('b', '', ten[0].toUpperCase() + ten.slice(1)), el('time', '', t.gio)), t.sao ? el('span', 'stars', '★'.repeat(t.sao) + '☆'.repeat(5 - t.sao)) : '', el('div', '', t.loi)), el('b', 'mo', '›')); b.type = 'button'; b.onclick = $({ bay: 'apBay', app: 'apCuoc' }[t.g] || 'apVi').onclick; return el('li', t.moi ? 'moi' : '', b); })); // chạm tin: chú Bảy mở phần sửa xe, app mở Cuốc, khách mở Ví có ghi cuốc đó
  if (!save.tin.length) $('tinList').append(el('li', '', 'Chưa ai nhắn gì. Chạy một cuốc đi!'));
  save.tinMoi = 0; for (const t of save.tin) t.moi = false; keep(); $('soTin').textContent = ''; mo('tin'); $('tinList').scrollTop = 0; snd('click');
};
$('apBay').onclick = () => {
  const h = doXe(me.k).hao, n = giaHong(), hong = h >= HONG, b = $('dtSua');
  $('bayLoi').textContent = h < .05 ? 'Xe con ngon lành, sửa gì mà sửa! Chạy đi, chú còn nhậu.' : h > .5 ? BAY[h > REU ? 2 : 1].replace('{x}', RIDES[me.k]) : 'Xe còn chạy tốt đó con. Muốn chú tới coi luôn thì ới một tiếng.';
  $('bayMon').textContent = Math.round(h * 100) + '%'; gauge('bayVach', '--dat', h); $('bayGia').textContent = `Tới tận nơi ${vnd(n)}. Đợi tan ca ra tiệm chỉ ${vnd(giaBao(me.k))}.`; $('bayGia').hidden = h < .05;
  b.textContent = h < .05 ? 'Xe còn tốt' : `Gọi chú tới: ${vnd(n)}` + (save.wallet >= n ? '' : hong ? ', ghi nợ' : ', thiếu tiền'); b.disabled = h < .05 || save.wallet < n && !hong; mo('bay'); snd('click');
};
$('apNgu').onclick = () => {
  const b = $('dtNgu'); $('nguMet').textContent = Math.round(save.met * 100) + '%'; gauge('nguVach', '--dat', save.met);
  $('nguY').textContent = order.on ? 'Đang có khách mà ngủ gì! Giao xong rồi tính.' : money >= save.moc ? 'Đủ mốc rồi, về ngủ thôi!' : `Mới được ${money}k/${save.moc}k. Tắt app bây giờ thì không có thưởng mốc.`; b.textContent = order.on ? 'Giao xong đã' : 'Tan ca, về ngủ'; b.disabled = order.on; mo('veNgu'); snd('click');
};
$('apCai').onclick = () => { mo('pause'); snd('click'); };
$('dtNgu').onclick = () => { cat(); endShift(true); };
$('dtSua').onclick = () => { suaXe('Chú Bảy sửa'); cat(); say('Chú Bảy sửa xong, chạy êm ru!'); };
let vuaDong = false; // chạm vào thẻ để tắt đánh giá thì thẻ co lại ngay, cú chạm đó không được rơi trúng nút hay nhãn khác
addEventListener('click', e => { if (vuaDong && e.detail) { e.stopPropagation(); e.preventDefault(); } vuaDong = false; }, true);
addEventListener('pointerdown', e => { const d = $('review'); vuaDong = d.open && !!e.target.closest?.('#order'); if (d.open && performance.now() - d.shown > 400) d.close(); }, true);
addEventListener('keydown', e => { const d = $('review'); if (d.open && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') && performance.now() - d.shown > 400) d.close(); });
$('fine').addEventListener('close', () => { paused = !!document.querySelector('dialog[open]:not(#review)'); if (playing) grumble('phạt'); }); $('nga').addEventListener('close', () => { paused = !!document.querySelector('dialog[open]:not(#review)'); }); $('news').addEventListener('close', () => { paused = !!document.querySelector('dialog[open]:not(#review)'); });
// Bấm vào ví: xem lịch sử, game dừng trong lúc xem
function showHistory() {
  paused = true; release(); keys.clear(); hideReview();
  const el = (tag, text, cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  $('historyLeft').textContent = save.wallet < 0 ? `Đang nợ ${purse(-save.wallet)}` : `Trong ví: ${purse(save.wallet)}`;
  $('historyList').replaceChildren(...save.log.map(r => {
    const li = document.createElement('li');
    li.append(el('b', r.what), el('b', (r.n < 0 ? '−' : '+') + vnd(Math.abs(r.n)), r.n < 0 ? 'out' : 'in'));
    if (r.stars) li.append(el('span', '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars) + (r.why ? ' ' + r.why : ''), 'stars'), el('span', `“${r.said}”` + (r.tip ? ` Tip ${vnd(r.tip)}.` : '')));
    li.append(el('time', new Date(r.at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })));
    return li;
  }));
  if (!save.log.length) $('historyList').append(el('li', 'Chưa có khoản nào. Chạy một cuốc đi!'));
  mo('history'); $('historyList').scrollTop = 0; $('purse').blur();
}
// Bấm một nhãn bất kỳ: hiện chú thích của các nhãn đang có. Game dừng nhưng tiếng phố, tiếng máy vẫn chạy
function legend() {
  const on = new Set([...$('tags').children, $('met').hidden ? 0 : $('met'), $('xeHao').hidden ? 0 : $('xeHao')].map(e => e.classList[0]));
  paused = true; release(); keys.clear(); hideReview();
  $('chuList').replaceChildren(...[[hinh(Math.round(luck * 4)), `May mắn ${Math.round(luck * 100)}%`, 'Nhiều lá thì ít bị tông, dễ được tip'], ...Object.entries(NHAN).filter(([k]) => on.has(k)).map(([k, [ten, y]]) => [tranh(k), $('xeHao').className === k ? `${ten}${k === 'mon' ? '' : ', hao mòn'} ${Math.round(doXe(me.k).hao * 100)}%` : k === 'con' ? `${order.item[0].toUpperCase() + order.item.slice(1)} còn ${Math.ceil(order.con)}%` : ten, k === 'con' ? (monNuoc(order) ? 'Thắng gấp, cua gắt là sánh' : 'Leo lề, đường xóc là móp') + '. Dưới 55% mất 1 sao' : y])].map(([cv, ten, y]) => {
    const li = document.createElement('li'), p = document.createElement('p'); p.append(Object.assign(document.createElement('b'), { textContent: ten }), y); li.append(cv, p); return li;
  }));
  $('chu').showModal(); $('chu').shown = performance.now(); snd('click');
}
for (const e of [$('tags'), $('met'), $('luck'), $('xeHao')]) { e.onclick = legend; e.onkeydown = v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); legend(); } }; }
$('chu').addEventListener('close', () => { paused = !!document.querySelector('dialog[open]:not(#review)'); });
$('purse').onclick = $('card').onclick = showHistory; $('history').addEventListener('close', () => { paused = !!document.querySelector('dialog[open]:not(#review)'); });
function endShift(som = false) { if (thi) return ketThi(); // som: tự tắt app về sớm, chưa đạt thì mốc giữ nguyên chứ không nhẹ đi
  const kiet = save.met >= 1, ok = money >= save.moc, got = gross, con = money, lost = gross - money, bonus = ok ? Math.round(con * BONUS) : 0, sach = trips >= 3 && !loiCa ? SACH : 0, m = save.moc, row = (a, b, c = '') => { const li = document.createElement('li'); li.className = c; li.append(Object.assign(document.createElement('span'), { textContent: a }), Object.assign(document.createElement('b'), { textContent: b })); return li; };
  paused = true; release(); keys.clear();
  if (bonus) { earn(bonus); note(bonus, 'Thưởng đạt mốc ca'); } if (sach) { earn(sach); note(sach, 'Thưởng ca đúng luật'); save.dem.ca = (save.dem.ca || 0) + 1; } xetTT();
  save.dang = {}; save.moc = som && !ok ? m : nextMoc(m, ok); keep();
  $('caTitle').textContent = kiet ? 'Kiệt sức rồi!' : ok ? 'Tan ca, đạt mốc!' : 'Tắt app, về nhà!';
  $('caList').replaceChildren(row('Số cuốc', trips + (trips ? ` · ${(rated / trips).toFixed(1)}★` : '')), row('Kiếm được', got + 'k'), ...lost > 0 ? [row('Phạt, đền', '−' + vnd(lost), 'mat')] : [], row('Tính vào mốc', `${con}k / ${m}k`, ok ? 'dat' : ''), ...loiCa ? [row('Phạm luật', loiCa + ' lần', 'mat')] : sach ? [row('Ca đúng luật', '+' + vnd(sach), 'dat')] : [], ...bonus ? [row('Thưởng đạt mốc', '+' + vnd(bonus), 'dat')] : [], row('Mốc ca sau', save.moc + 'k'), row('Độ mệt', Math.round(save.met * 100) + '%', tired() ? 'mat' : ''));
  $('caGo').hidden = $('caRest').hidden = kiet; $('caHoi').textContent = kiet ? 'Mắt mở hết lên, phải ngủ thôi!' : tired() ? 'Mắt díp lại rồi, ngủ một giấc không?' : 'Bạn có muốn ngủ một giấc không?';
  $('caNgu').replaceChildren(...[4, 6, 8, SANG()].filter((h, i) => i < 3 || h >= 4).map((h, i) => { // còn chưa đầy 4 tiếng là sáng thì khỏi mời ngủ tới sáng
    const w = wake(h), b = document.createElement('button'), tinh = Math.round((.55 - w.met) * MET / CYCLE * 24); b.type = 'button';
    b.append(i < 3 ? `${h} tiếng` : 'Ngủ đến sáng mai', Object.assign(document.createElement('small'), { textContent: `Dậy ${i < 3 ? '' : THU[w.thu].toLowerCase() + ' '}${hourAt(w.sky)}${i < 3 ? '\n' : ', '}tỉnh ${tinh} tiếng` }));
    b.onclick = () => { if ($('canh').open) return; sleep(h); dream(); }; return b;
  }));
  $('caWhy').textContent = ok ? '' : `Còn thiếu ${m - con}k.${save.moc < m ? ' Ca sau mốc nhẹ hơn nhé!' : ''}`;
  choose(0, 0, 0); $('ca').returnValue = ''; mo('ca'); snd(ok ? 'good' : 'okay');
}
// Tiệm sửa xe cho xe đang chọn, mở từ màn chọn xe hoặc bảng tan ca
function shop() {
  const { hao, nc } = doXe(pick), no = hao >= HONG, chi = (n, what, lam, chiu) => () => { if (save.wallet < n && !chiu) return; lam(); save.wallet -= n; note(-n, what + ' ' + RIDES[pick]); snd('good'); choose(0, 0, 0); shop(); };
  const dong = (ten, y, gia, chu, lam, id = '', chiu = false) => { const li = document.createElement('li'), p = document.createElement('p'), b = document.createElement('button'); p.append(Object.assign(document.createElement('b'), { textContent: ten }), y); b.type = 'button'; b.id = id; b.textContent = chu || vnd(gia); b.disabled = !!chu || save.wallet < gia && !chiu; b.setAttribute('aria-label', `${ten}, ${b.textContent}`); b.onclick = lam; li.append(p, b); return li; };
  $('tiemXe').textContent = `${RIDES[pick]} · Ví ${purse(save.wallet)}`; $('tiemBen').textContent = `Chạy khoảng ${String(Math.round(6 * HONG / ben(pick)) / 2).replace('.', ',')} ca là xe hỏng, đâm xe thì nhanh hơn. Xe đắt, cấp cao thì bền hơn.`;
  $('tiemList').replaceChildren(dong('Bảo dưỡng', `Hao mòn ${Math.round(hao * 100)}%, ` + (no ? 'xe hỏng' : hao > .5 ? 'xe yếu' : 'xe tốt'), giaBao(pick), hao < .05 ? 'Còn tốt' : '', chi(giaBao(pick), 'Bảo dưỡng', () => { doXe(pick).hao = 0; }, no), 'tiemBao', no),
    ...NANG.map(([ten, y], i) => dong(`${ten} ${'●'.repeat(nc[i])}${'○'.repeat(BAC - nc[i])}`, y, giaNang(pick, i), nc[i] < BAC ? '' : 'Tối đa', chi(giaNang(pick, i), 'Nâng ' + ten.toLowerCase(), () => { doXe(pick).nc[i]++; }))));
  if (!$('tiem').open) mo('tiem');
}
$('tiemMo').onclick = $('caTiem').onclick = shop;
// Xe hỏng giữa ca: thợ tới tận nơi nên đắt gấp rưỡi, chỉ có một nút là sửa
const tienSua = (k, hao) => Math.ceil(hao * (60 + .05 * SPEC[k][0]) * 1.5 / 5) * 5; // tiền sửa phần vừa hư, theo giá chú Bảy sửa tận nơi
const giaHong = () => Math.ceil(giaBao(me.k) * 1.5 / 5) * 5, suaXe = what => { const n = giaHong(); save.wallet -= n; doXe(me.k).hao = 0; note(-n, `${what} ${RIDES[me.k]}`); snd('good'); };
function hong() {
  paused = true; release(); keys.clear(); const n = giaHong();
  $('hongY').textContent = 'Chú Bảy tới tận nơi nên đắt hơn sửa ở tiệm.' + (save.wallet < n ? ' Thiếu tiền thì chú cho ghi nợ.' : ''); $('hongSua').textContent = `Sửa xe: ${vnd(n)}`;
  $('hongY').dataset.meo = meo(); $('hong').returnValue = ''; $('hong').showModal(); snd('late');
}
$('hongSua').onclick = () => { suaXe('Sửa xe hỏng'); $('hong').close('ok'); say('Xe ngon lành rồi, chạy tiếp!'); };
$('hong').addEventListener('close', () => { if ($('hong').returnValue !== 'ok') return $('hong').showModal(); paused = !!document.querySelector('dialog[open]:not(#review)'); }); // Esc không trốn được
function over(title) {                                                 // người chơi tự bấm nghỉ
  if (thi) return ketThi();
  ngaT = 0; if (save.dang.order) { save.dang = {}; keep(); }
  playing = false; release(); hideReview(); $('msg').classList.remove('on'); msgT = 0; $('info').dataset.meo = meo();
  const record = money > best; if (record) { best = money; try { localStorage.setItem('vongpho-tien', best); } catch {} }
  $('title').textContent = typeof title === 'string' ? title : 'Tan ca!'; $('info').textContent = `Bạn kiếm được ${purse(money)} sau ${trips} chuyến${trips ? `, khách chấm ${(rated / trips).toFixed(1)}★` : ''}. ${record ? 'Kỷ lục mới!' : 'Kỷ lục: ' + purse(best) + '.'}`;
  choose(0, 0, 0); $('menu').hidden = false; $('hud').hidden = $('order').hidden = true; $('go').focus();
}
// Chỉ chơi màn dọc: điện thoại nằm ngang thì dừng game và nhắc xoay máy
const flat = matchMedia('(orientation:landscape) and (max-height:520px)'), upright = () => {
  if (flat.matches === $('doc').open) return;
  if (flat.matches) { paused = true; release(); keys.clear(); $('doc').showModal(); } else $('doc').close();
};
$('doc').addEventListener('cancel', e => e.preventDefault()); $('doc').addEventListener('close', () => { paused = !!document.querySelector('dialog[open]:not(#review)'); }); flat.addEventListener('change', upright); upright();
$('stop').onclick = () => { if (playing && (me.down || caught || ngaT > 0)) return; paused = true; release(); keys.clear(); $('stop').blur(); mo('pause'); };
const tasks = () => $('tasks').replaceChildren(...daily().map(([i, n]) => { const [name, need] = TASKS[i], li = Object.assign(document.createElement('li'), { textContent: `${n >= need ? '✔' : '○'} ${name} ${Math.min(n, need)}/${need}` }); li.classList.toggle('xong', n >= need); return li; })) || (n => { $('nvViec').textContent = n + '/3'; $('nvViec').classList.toggle('xong', n === 3); $('nv').ariaLabel = `Điện thoại, nhiệm vụ ${n}/3`; })(daily().filter(([i, n]) => n >= TASKS[i][1]).length);
$('mix').onclick = () => mo('mixer'); $('tieng').onclick = doiTieng;
$('pause').addEventListener('close', () => { paused = !!document.querySelector('dialog[open]:not(#review)'); $('wipe').className = ''; $('wipe').textContent = 'Xoá dữ liệu'; });  // cả ba nút và phím Esc đều đóng hộp thoại
$('ca').addEventListener('close', () => { if ($('ca').returnValue !== 'ok') $('ca').showModal(); }); // Esc hay nút Quay lại không trốn được, phải chọn
// Cảnh ngủ rồi trời sáng, tự chạy hết hoặc chạm để bỏ qua từng cảnh. Đã ngủ và lưu trước khi chiếu, đóng ngang cũng không mất gì
// Câu nhắc an toàn ở màn hình mở đầu, cảnh ngủ, cảnh dậy; xáo một lượt rồi hiện lần lượt nên không lặp gần nhau
const MEO = ['Thấy vạch trắng, bớt ga chút coi.', 'Gần trường rồi, chạy như chở tô bún đầy.', 'Đèn vàng là chậm lại, không phải rồ ga.', 'Trễ một phút, khách la. Té một cái, má la.', 'Đội mũ nhớ cài quai, gió không giữ giùm đâu.', 'Vỉa hè của người đi bộ, xe mình ở dưới này.', 'Ngược chiều gần hơn, mà gần nhà thương hơn.', 'Buồn ngủ thì ngủ, đừng ngủ trên yên xe.', 'Uống một ly thôi cũng gửi xe lại nha.', 'Tin nhắn chờ được, cái cua thì không.', 'Thấy xe đạp, chừa người ta chút đường.', 'Mưa trơn, thắng nhẹ nghen, xe chưa biết bơi.', 'Người đi bộ qua đường, mình nhường một nhịp.', 'Chậm chút cũng tới, tới nguyên vẹn mới vui.'];
let meoAt = Math.random() * MEO.length | 0; const meo = () => MEO[(meoAt += 5) % MEO.length]; // 5 và 14 nguyên tố cùng nhau: đi hết 14 câu mới lặp
let canhT = 0, canhAt = 0;
function dream(sang = false) {
  const d = $('canh'); clearTimeout(canhT); canhAt = performance.now();
  if (!sang) { $('canhNgu').style.setProperty('--x', who % 2 * 100 + '%'); $('canhNgu').style.setProperty('--y', (who >> 1) * 100 + '%'); }
  const h = gio(), luc = h < 4 || h >= 22 ? 'khuya' : h < 7.5 ? 'som' : h < 11 ? 'sang2' : h < 15 ? 'trua' : h < 18 ? 'chieu' : 'toi'; // mỗi buổi một tranh
  d.className = sang ? 'sang ' + luc : ''; $('canhChu').textContent = sang ? `${THU[save.thu]} ${hourAt(save.sky)}\n${{ som: 'Bình minh rồi, dậy thôi!', sang2: 'Nắng tới mông rồi!', trua: 'Ngủ nướng đã đời!', chieu: 'Dậy ngắm hoàng hôn!', toi: 'Phố lên đèn rồi!', khuya: 'Cả phố ngủ, mình dậy!' }[luc]}` : 'Khò… khò…'; $('canhMeo').textContent = meo();
  if (!d.open) d.showModal(); snd(!sang ? 'snore' : luc === 'som' || luc === 'sang2' ? 'rooster' : 'alarm', WHO[who].nu); canhT = setTimeout(sang ? () => d.close() : () => dream(true), sang ? 4800 : 4400);
}
$('info').dataset.meo = meo();
$('canh').onclick = () => { if (performance.now() - canhAt > 350) $('canh').classList.contains('sang') ? $('canh').close() : dream(true); };
$('canh').addEventListener('close', () => { clearTimeout(canhT); $('caGo').click(); });
 $('caGo').onclick = () => { $('ca').close('ok'); paused = false; over(); $('go').click(); }; $('caRest').onclick = () => { $('ca').close('ok'); paused = false; over(); };
$('again').onclick = () => { const t = thi; over(); if (t) { cat(); vaoThi(); } else $('go').click(); }; $('rest').onclick = over; // over() để lưu kỷ lục trước
// Xoá sạch mọi thứ đã lưu (kể cả âm thanh) rồi tải lại, phải bấm hai lần; chỉ giữ dịp lễ ép trong bộ chạy thử
$('wipe').onclick = () => {
  if (!$('wipe').className) { $('wipe').className = 'sure'; $('wipe').textContent = 'Bấm lần nữa để xoá'; return; }
  try { for (const k of ['sippo', 'sippo-cu', 'sippo-datlai', 'vongpho-tien', 'vongpho-nguoi', 'vongpho-xe', 'vongpho-mu', 'vongpho-tatieng', 'vongpho-amluong']) localStorage.removeItem(k); } catch {}
  playing = false; location.reload();                             // thôi chơi thì lúc rời trang mới không ghi ca đang chạy trở lại
};
$('who-').onclick = () => choose(-1, 0, 0); $('who+').onclick = () => choose(1, 0, 0); $('ride-').onclick = () => choose(0, -1, 0); $('ride+').onclick = () => choose(0, 1, 0);
$('hat-').onclick = () => choose(0, 0, -1); $('hat+').onclick = () => choose(0, 0, 1);
$('go').onclick = () => {
  if ($('go').thu) { const f = $('go').thu; $('go').thu = null; $('info').textContent = 'Đang tải hình…'; return f(); }
  if (!save.owned.includes(pick)) {                               // xe chưa có: nút này là nút mua
    if (save.wallet < SPEC[pick][0]) return;
    save.wallet -= SPEC[pick][0]; save.owned.push(pick); note(-SPEC[pick][0], 'Mua xe ' + RIDES[pick]); snd('good'); xetTT(); return choose(0, 0, 0);
  }
  const tiep = caDo(); if (!tiep && doXe(pick).hao >= HONG) return shop();                      // xe hỏng thì vào tiệm, không chạy được
  if (tiep) who = mod(save.dang.who, WHO.length);
  vaoCa(tiep);
};
function vaoCa(tiep) {
  people = people.map((p, i) => i === who * 8 + pick ? p : null);            // nhả bộ nhớ các nhân vật chỉ xem qua
  tiep ? chayTiep() : reset(); playing = true; tasks(); $('cho')?.remove(); $('menu').hidden = true; $('hud').hidden = $('order').hidden = false; $('go').blur(); snd('start'); meet(who); ghiCa(); if (tiep) say('Chạy tiếp ca dở nào!'); else if (save.hoc || shift) say(save.met < .3 && night() && !shift ? THU[save.thu] + ' rồi, khoẻ re!' : night() && !shift ? 'Ca đêm! Giờ ngon, cước +25%' : ['Vào ca thôi!', 'Trời mưa, đường trơn! Giờ ngon +25%', 'Cao điểm, đông xe! Giờ ngon +25%'][shift]); }

batDich();
// Màn hình chờ: câu tuyên truyền, xế hay NPC chạy trên thanh tải đều bốc ngẫu nhiên. Máy tải nhanh vẫn chạy đủ CHO_DU mili giây cho kịp đọc. Tải hỏng thì cất liền, kẻo che mất nút Thử lại
const choTu = performance.now(), CHO_TAM = 19, CHO_DU = 3500; let choNap = 0; // CHO_TAM: số tấm đợt 1, thêm nhân vật
$('choCau').textContent = tr(meo()); $('choXe').style.backgroundImage = `url(${Math.random() < .5 ? 'cho_xe_' + (Math.random() * 8 | 0) : 'cho_npc_' + (Math.random() * 7 | 0)}.webp)`;
function choMot(i) { choNap++; return i; }
function choXong(hong) { const c = $('cho'); if (!c || c.hen) return; c.hen = 1; choNap = CHO_TAM; setTimeout(() => { c.className = 'xong'; setTimeout(() => c.remove(), 400); }, hong ? 0 : Math.max(350, CHO_DU - performance.now() + choTu)); }
(function choChay() { const c = $('cho'); if (!c) return; const cu = +c.style.getPropertyValue('--p'); c.style.setProperty('--p', cu + Math.max(0, Math.min(1, choNap / CHO_TAM, (performance.now() - choTu) / (CHO_DU - 300)) - cu) * .2); requestAnimationFrame(choChay); })();
meet(who);
// Đợt 1 đủ để vào chơi, tải xong là bấm Chạy được; đợt 2 tải tiếp trong lúc chơi. Chưa có hình thì: ô tô chưa ra đường, xe rẽ dùng hình thẳng, nhà đợt 2 mượn tạm hình nhà đợt 1
const trong = document.createElement('canvas'); trong.width = trong.height = 1; // hình trống: vẽ ra không thấy gì, không báo lỗi
load('mui_ten.webp').then(i => muiArt = i, () => {}); load('giot_nuoc.webp').then(i => dropArt = i, () => {}); load('suong.webp').then(i => fogArt = i, () => {}); load('vung_nuoc.webp').then(i => puddles = i, () => {}); load('lung.webp').then(i => rears = i, () => {}); load('nha_goc.webp').then(i => corner = i, () => {}); load('bai_co.webp').then(i => meadow = i, () => {}); load('dai_pc.webp').then(i => daiPC = i, () => {}); load('ho_nuoc.webp').then(i => pond = i, () => {}); load('san_bong.webp').then(i => pitch = i, () => {}); load('ho_dai.webp').then(i => pondLong = i, () => {}); load('song_ca.webp').then(i => waves = i, () => {}); load('co_nen.webp').then(i => { coNen = i; if (ground) dungNen(); }, () => {}); load('mat_gach.webp').then(i => { matGach = i; if (ground) dungNen(); }, () => {}); load('son_son.webp').then(i => { sonSon = i; if (ground) dungNen(); }, () => {}); load('nuoc_song.webp').then(i => nuocSong = i, () => {}); load('do_song.webp').then(i => songArt = i, () => {}); load('bo_song.webp').then(i => boArt = i, () => {}); load('xuong_cheo.webp').then(i => cheoArt = i, () => {}); load('vit.webp').then(i => vitArt = i, () => {}); load('bo_xa.webp').then(i => boXa = i, () => {}); load('do_sau.webp').then(i => yard = i, () => {}); load('cong_vien.webp').then(i => parkArt = i, () => {}); // chưa có thì thôi, phố vẫn chạy
falls = falls2 = ticket = panes = panes2 = panes3 = trong;
const dotHai = () => Promise.all(['xe_quay', 'nga', 'nga_2', 'bien_ban', 'nha_den', 'oto16_0', 'nha_2', 'nha_den_2', 'nha_lon', 'nha_den_lon', 'oto16_1', 'mam16'].map(n => load(n + '.webp?1798417732'))).then(async r => {
  let quay, ng, ng2; let oto0, oto1; [quay, ng, ng2, ticket, panes, oto0, props2, panes2, large, panes3, oto1, mam] = r; autos = [oto0, oto1];
  dyed.spins = await dyeDan(quay, CELL, (a, b) => DYE.xe[b]); spins = quay;
  dyed.falls = await nenLai(dye(ng, CELL, a => DYE.xe[a], CELL), ng); falls = ng; dyed.falls2 = await dyeDan(ng2, CELL, (a, b) => b ? DYE.nguoi[a < 4 ? a : a > 7 && a < 14 ? a - 4 : -1] : DYE.xe[a < 12 ? a : a > 12 ? a - 1 : -1]); falls2 = ng2;
  load('duong.webp').then(i => roads = i, () => {}); load('khach_mat.webp').then(i => faces = i, () => {}); load('tranh_nga.webp').then(i => wrecks = i, () => {}); // chỉ hộp đánh giá, hộp ngã cần
  for (const f of ['ngu', 'sang', 'day_trua', 'day_chieu', 'day_toi', 'day_khuya']) new Image().src = f + '.webp'; // tải sẵn cho cảnh khỏi trống
}, () => setTimeout(dotHai, 5000));                                  // mạng rớt thì lát nữa tải lại, game vẫn chạy
const thuLai = f => { choXong(true); $('go').disabled = false; $('go').textContent = 'Thử lại'; $('go').thu = f; };
Promise.all(['xe', 'nha', 'hieu_ung', 'mu', 'dibo', 'csgt', 'csgt_xe', 'khach', 'thung', 'emoji', 'hang', 'thu_cung', 'den_duong', 'co', 'tui', 'cay', 'cot_dien', ...DIP ? ['dip_' + DIP] : []].map(n => load(n + '.webp?1798417732').then(choMot))).then(r => {
  [bikes, props, fx, hats, walkers, police, patrol, guests, parcel, emoji, goods, pets, lampPost, flags, bags, plants, grid, deco] = r;
  dyed = { bikes: dye(bikes, CELL, a => DYE.xe[a]), walkers: dye(walkers, 128, (a, b) => DYE.nguoi[b]), falls: trong, falls2: trong }; const go = { bikes, walkers }; for (const k in go) { const c = dyed[k], ban = document.createElement('canvas'); ban.width = c.width; ban.height = c.height; ban.getContext('2d').drawImage(c, 0, 0); nenLai(ban, go[k]).then(i => { dyed[k] = i; c.width = c.height = 0; }); }
  dungNen(); resize(); if (!save.owned.includes(pick)) pick = START; if (caDo()) { pick = save.dang.k; who = mod(save.dang.who, WHO.length); }
  reset(caDo() ? save.dang : undefined); choose(0, 0, 0); if (caDo()) $('info').textContent = `Còn ca dở: ${purse(save.dang.money)} sau ${save.dang.trips} cuốc.`;
  requestAnimationFrame(t => { last = t; frame(t); }); dotHai();
}, e => { $('info').textContent = 'Mạng yếu, không tải được hình ' + e.message + '.'; thuLai(() => location.reload()); });
}
