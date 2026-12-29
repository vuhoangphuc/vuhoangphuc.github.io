// Bộ lái tự động cho buổi chơi thử: bám làn phải, rẽ ở ngã tư, dừng đèn đỏ và khi có xe phía trước.
(() => {
  const T = window.T; clearInterval(window.__lai);
  const sgn = v => v < 0 ? -1 : 1, mid = (k, i) => T.start(k, i) + T.wide(k, i) / 2;
  const laneOf = (ax, s) => T.LANES.find(L => L.ax === ax && L.s === s);
  const laneC = (ax, s, i) => { const k = ax ? 0 : 1; return T.start(k, i) + T.laneAt(laneOf(ax, s), T.wide(k, i), 0); };
  let ax = 0, s = 1, done = '', info = '', stuck = 0, dodge = 0, dodgeT = 0, flipT = 0, uT = 0, choQuay = 0, dao = {}, bad = null, nextBad = 8, ram = null; const nextRam = { dPet: 3, dBo: 4, dMay: 5, dOto: 6 };   // bad: vi phạm cố ý để xem bị phạt
  let tuHem = false, hemF = 1, choHem = 0, hemV = 0, bangDai = null;                    // vừa trong hẻm ra, chiều đang chạy trong hẻm, đã chờ xe ở cửa hẻm bao lâu
  // Quẹo vô hẻm, chạy trong hẻm, ra khỏi hẻm, theo lời dẫn đường của game. Trả về true là đã kéo cần xong
  function diHem(on1, hemToi) {
    const me = T.me, g = T.goal, o = T.order, wait = o.tat || o.wait > 0 || o.moi > 0 && !o.on, dan = !wait && T.dan?.ds ? T.dan : null, A = dan?.ds[0], hem = A?.lo !== undefined, trong = !on1 && T.inAlley(me.x, me.y);
    if (!wait && Math.hypot(g.x - me.x, g.y - me.y) < .9) return false;
    const di = (x, y, ga, cau) => { const n = Math.max(Math.hypot(x - me.x, y - me.y), .01), dx = (x - me.x) / n, dy = (y - me.y) / n, vuong = [...T.cars, ...T.peds].some(q => { const a = q.x - me.x, b = q.y - me.y; return !(q.fall > 0) && Math.hypot(a, b) < 1.9 && a * dx + b * dy > .2; }); drive(Math.atan2(dy, dx) + Math.PI / 4, vuong ? 0 : ga); info = vuong ? 'chờ trống trong hẻm' : cau; return true; };
    const coXe = chieu => T.cars.some(q => { const f = (me.x - q.x) * q.L.s; return !(q.fall > 0) && q.L.ax === 0 && (!chieu || q.L.s === chieu) && q.v > .4 && f > -1.5 && f < 7 && Math.abs(q.y - me.y) < 5; });
    if (trong || hem && !(on1 && dan.ds.length > 1)) {
      const i = T.cell(0, me.x).i, j = T.cell(1, me.y).i, v = hem ? A.v : T.start(0, i) + T.wide(0, i) + 2.5 + T.alley(i, j) * 3, hy = Math.sin(me.h - Math.PI / 4);
      if (hem) hemF = dan.s[0] < 0 ? -1 : 1; else if (Math.abs(hy) > .3) hemF = sgn(hy);
      hemV = v; bangDai = null; tuHem = true; uT = flipT = 0; bad = ram = null;
      if (hemToi && trong && dan?.ds.length === 1 && Math.abs(g.y - me.y) < 3.5) return di(g.x, g.y, .3, 'vào vòng');
      const ra = hemF > 0 ? T.start(1, j + 1) - me.y : me.y - T.start(1, j) - T.wide(1, j);
      if (trong && ra < 1.6 && coXe() && choHem < 5) { choHem += .05; drive(me.h, 0); info = 'chờ trống để ra hẻm'; return true; }
      return di(v, me.y + hemF * 2, trong && ra > 3 ? Math.min(.5, P.speed / 100) : .3, 'chạy trong hẻm');
    }
    if (tuHem) { tuHem = false; choHem = 0; ax = 0; flipT = 2; uT = 0; done = ''; s = sgn(dan ? hem ? dan.s[1] : dan.s[0] : -hemF); const j = T.near(1, me.y); bangDai = T.doi?.(1, j) && (laneC(0, s, j) - T.start(1, j) - T.wide(1, j) / 2) * hemF > 0 ? hemV : null; } // vừa ló ra phố: quẹo theo lời chỉ, chưa có cuốc thì quẹo phải
    if (bangDai !== null) { // làn mình ở bên kia dải phân cách: đi thẳng qua chỗ hở trước cửa hẻm rồi mới quẹo, quẹo sớm là kẹt bên ngược chiều
      const j = T.near(1, me.y);
      if (on1 && (me.y - T.start(1, j) - T.wide(1, j) / 2) * hemF < .9 && Math.abs(bangDai - me.x) < 1.5) { flipT = 2; return di(bangDai, me.y + hemF * 2, .4, 'băng qua chỗ hở'); }
      bangDai = null;
    }
    if (!ax && on1 && dan?.ds[1]?.lo !== undefined && Math.abs(dan.ds[1].v - me.x) < 2) { // tới cửa hẻm: canh ngay cửa rồi mới quẹo vô, kẻo ủi vào góc tường
      const d = dan.ds[1].v - me.x;
      if (Math.abs(d) > .35) { drive(Math.atan2(0, d) + Math.PI / 4, .3); info = 'canh cửa hẻm'; return true; }
      if (dan.s[1] !== s && coXe(-s) && choHem < 5) { choHem += .05; drive(me.h, 0); info = 'chờ trống để vô hẻm'; return true; }
      return di(dan.ds[1].v, me.y + dan.s[1] * 2, .3, 'quẹo vô hẻm');
    }
    choHem = 0; return false;
  }
  // bảng điều khiển nổi: chỉnh thông số lúc đang chạy
  const P = window.__laiP = window.__laiP || { on: true, bad: 10, den: true, he: true, nguoc: true, bait: true, gan: true, speed: 75, close: 2.5, ...JSON.parse(localStorage.laiP || '{}') }; // nhớ mọi thông số qua các lần tải lại
  P.dPet ??= 0; P.dBo ??= 0; P.dMay ??= P.ram || 0; P.dOto ??= P.ram || 0; P.may ??= 10; P.sua ??= true; P.nang ??= false; P.bo ??= false; P.mua ??= false; P.phao = false;   // sua: tự bảo dưỡng lúc tan ca khi hao mòn quá 50%; nang: tự mua nâng cấp; tỉ lệ cố tình đâm từng loại; may: 10 là để tự nhiên
  const S = window.__laiS = window.__laiS || { trips: 0, fines: 0, crash: 0, bad: 0 };
  document.getElementById('laiUI')?.remove();
  const ui = document.createElement('div'); ui.id = 'laiUI'; ui.lang = 'vi';
  ui.style.cssText = 'position:fixed;left:8px;bottom:110px;z-index:99;background:rgba(20,24,32,.82);color:#fff;font:12px/1.35 system-ui,sans-serif;padding:8px 10px;border-radius:10px;width:min(270px,calc(100vw - 16px));max-height:calc(100% - 16px);box-sizing:border-box;overflow:auto;touch-action:auto;pointer-events:auto;user-select:none';
  const keo = (ten, k, min, max, step) => `<label class=keo><span>${ten} <b data-o=${k}></b></span><input type=range min=${min} max=${max} step=${step} data-k=${k}></label>`;
  const bat = (ten, k) => `<label class=bat><input type=checkbox data-k=${k}><span>${ten}</span></label>`;
  ui.innerHTML = `<style>#laiUI summary{list-style:none}#laiUI summary::-webkit-details-marker{display:none}#laiUI summary::before{content:'+';display:inline-block;width:18px;height:18px;margin-right:6px;border:1px solid #fff8;border-radius:4px;font:700 16px/16px system-ui;text-align:center}#laiUI details[open]>summary::before{content:'−'}
      #laiUI [data-o=play]{width:26px;height:24px;min-width:0;min-height:0;margin:-3px 0 -3px 2px;padding:0;border:0;background:none;box-shadow:none;display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;cursor:pointer}#laiUI [data-o=play]::before{content:'';display:inline-block;width:0;height:10px;box-sizing:border-box;border:solid transparent;border-width:5px 0 5px 9px;border-left-color:#fff;vertical-align:middle}#laiUI [data-o=play].on::before{width:9px;border:solid #fff;border-width:0 3px}
      #laiUI .lk{display:flex;flex-wrap:wrap;gap:0 10px}#laiUI .lk button,#laiUI .lk select{all:unset;cursor:pointer;padding:4px 0;color:#9fd0ff;text-decoration:underline;text-underline-offset:3px}#laiUI .lk select{max-width:112px}#laiUI .lk option{color:#000}#laiUI .lk :focus-visible,#laiUI .bat :focus-visible+span{outline:2px solid #ffd84a;outline-offset:1px}
      #laiUI .bat{cursor:pointer;padding:4px 0}#laiUI .bat input{position:absolute;opacity:0;width:1px;height:1px;margin:0}#laiUI .bat>span{opacity:.55;text-decoration:line-through}#laiUI .bat input:checked+span{opacity:1;color:#9fd0ff;text-decoration:underline;text-underline-offset:3px}
      #laiUI .luoi{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}#laiUI .keo span{display:flex;justify-content:space-between}#laiUI .keo input{display:block;width:100%;height:16px;margin:0}#laiUI strong{color:#ffd84a}#laiUI h4{margin:4px 0 1px;font:700 12px/1.3 system-ui;color:#ffd84a}
      /* thu gọn: chỉ còn viên nhỏ có nút + và nút chạy/dừng */
      #laiUI:has(>details:first-of-type:not([open])){width:auto!important;padding:2px 6px!important;overflow:hidden!important}#laiUI:has(>details:first-of-type:not([open]))>details:last-of-type,#laiUI details:not([open])>summary [data-o=ten]{display:none}#laiUI>details:first-of-type:not([open])>summary::before{margin-right:2px}#laiUI [data-o=fpsGon]{display:inline-block;min-width:44px;margin-left:4px;font-variant-numeric:tabular-nums}#laiUI details[open]>summary [data-o=fpsGon]{display:none}</style>
    <details open><summary data-o=grip title="Kéo để di chuyển, bấm để thu gọn" style="cursor:move;font-weight:700;touch-action:none;padding:4px 0"><span data-o=ten>🤖 Bộ lái thử </span><button type=button data-o=play></button><span data-o=fpsGon></span><span data-o=ten style="float:right;opacity:.6">⠿</span></summary>
    <div class=lk><button type=button data-o=troi>Ngày/đêm</button><button type=button data-o=thu>Thứ kế</button><button type=button data-o=hetca>Hết ca</button><button type=button data-o=met>Mệt/khoẻ</button>${bat('Mưa', 'mua')}${bat('Pháo hoa', 'phao')}</div>
    <div class=luoi>${keo('Tốc độ', 'speed', 30, 100, 5)}${keo('<span title="Kéo hết sang trái là để tự nhiên, hiện dấu ~">May mắn</span>', 'may', 10, 100, 10)}${keo('Đóng hộp', 'close', .5, 6, .5)}${keo('Độ mờ', 'mo', 0, 80, 5)}</div>
    <h4>Xe đang chạy</h4><div class=luoi><label class=keo><span>Hao mòn <b data-o=hao></b></span><input type=range min=0 max=100 step=5 data-o=haoR></label><div class=lk><button type=button data-o=bac title="Thêm một bậc, đủ 9 thì về 0"></button><button type=button data-o=tien>+1 củ</button></div></div>
    <div class=lk>${bat('Tự bảo dưỡng', 'sua')}${bat('Tự nâng cấp', 'nang')}${bat('Bỏ cuốc thấp', 'bo')}</div>
    <h4>Cố tình đâm</h4><div class=luoi>${keo('Chó mèo', 'dPet', 0, 100, 10)}${keo('Người', 'dBo', 0, 100, 10)}${keo('Xe máy', 'dMay', 0, 100, 10)}${keo('Ô tô', 'dOto', 0, 100, 10)}</div>
    ${keo('<strong>Cố tình phạm luật</strong>', 'bad', 0, 100, 10)}
    <div class=lk>${bat('Đèn đỏ', 'den')}${bat('Vỉa hè', 'he')}${bat('Ngược chiều', 'nguoc')}${bat('<span title="Gặp CSGT là phạm">Gặp CSGT</span>', 'bait')}</div>
    <div class=lk style="border-top:1px solid #fff3;margin-top:4px;padding-top:2px">${bat('Nhận cuốc gần', 'gan')}<button type=button data-o=xoa>Đếm lại</button><button type=button data-o=test>Test giao diện</button><select data-o=dip aria-label="Trang trí"><option value="">Dịp: theo ngày</option><option value=khong>Dịp: không</option><option value=noel>Noel</option><option value=duong>Tết Dương</option><option value=tet>Tết Nguyên Đán</option><option value=le>30/4, 2/9</option><option value=thu>Trung Thu</option></select></div>
    <div data-o=info style="margin-top:4px;color:#ffd84a"></div>
    <div data-o=stat style="opacity:.85;white-space:pre-line"></div></details>
    <details open style="margin-top:6px;border-top:1px solid #fff4;padding-top:4px"><summary style="cursor:pointer;font-weight:700">Hiệu năng <b data-o=fps></b></summary>
      <canvas data-o=graph width=472 height=80 style="width:100%;height:40px;background:#0006;border-radius:4px;margin:4px 0"></canvas>
      <div data-o=perf style="white-space:pre-line;font-variant-numeric:tabular-nums"></div></details>`;
  for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'keydown']) ui.addEventListener(ev, e => e.stopPropagation()); // không để joystick của game nhận nhầm
  P.mo = +(localStorage.laiMo ?? 0); const fade = () => { ui.style.opacity = 1 - P.mo / 100; localStorage.laiMo = P.mo; }; fade(); // nhớ độ mờ qua các lần tải lại
  ui.querySelectorAll('[data-k]').forEach(el => { const k = el.dataset.k; el.type === 'checkbox' ? el.checked = P[k] : el.value = P[k]; el.oninput = () => { P[k] = el.type === 'checkbox' ? el.checked : +el.value; localStorage.laiP = JSON.stringify(P); if (k === 'mo') fade(); if (k === 'bad') nextBad = Math.min(nextBad, 3); }; });
  const play = ui.querySelector('[data-o=play]'), mark = () => { play.classList.toggle('on', P.on); play.title = P.on ? 'Dừng tự chạy' : 'Tự chạy'; play.setAttribute('aria-label', play.title); }; mark();
  play.onclick = e => { e.preventDefault(); P.on = !P.on; localStorage.laiP = JSON.stringify(P); if (!P.on) T.stick.on = false; mark(); };
  ui.querySelector('[data-o=troi]').onclick = () => { T.sky = T.dark > .5 ? 414 : 174; };   // nhảy tới lúc chạng vạng hoặc rạng sáng, xem luôn đoạn chuyển
  const dip = ui.querySelector('[data-o=dip]'); dip.value = localStorage.getItem('vongpho-dip') || ''; dip.onchange = () => { localStorage.setItem('vongpho-dip', dip.value); location.reload(); };   // hình của dịp chỉ tải lúc mở game nên phải nạp lại
  const xe = () => T.save.xe[T.me.k] ??= { hao: 0, nc: [0, 0, 0] };
  ui.querySelector('[data-o=haoR]').oninput = e => { xe().hao = e.target.value / 100; };
  ui.querySelector('[data-o=bac]').onclick = () => { const n = xe().nc, i = n.indexOf(Math.min(...n)); if (n[i] < 3) n[i]++; else n.fill(0); };
  ui.querySelector('[data-o=tien]').onclick = () => { T.save.wallet += 1000; };
  // Vào tiệm: bảo dưỡng nếu cần, rồi mua dần bậc rẻ nhất còn đủ tiền
  const tiem = () => {
    const nut = () => [...document.querySelectorAll('#tiemList button')]; document.getElementById('caTiem').click();
    if (xe().hao >= .9 || P.sua && xe().hao > .5) { nut()[0].click(); S.baoduong = (S.baoduong || 0) + 1; }
    for (let i = 0; P.nang && i < 9; i++) { const n = xe().nc, k = n.indexOf(Math.min(...n)), b = nut()[k + 1]; if (b.disabled) break; b.click(); }
    document.getElementById('tiem').close();
  };
  ui.querySelector('[data-o=thu]').onclick = () => { T.save.thu = (T.save.thu + 1) % 7; };
  ui.querySelector('[data-o=met]').onclick = () => { T.save.met = T.save.met > .55 ? 0 : 1; };
  ui.querySelector('[data-o=hetca]').onclick = () => { T.ca = Math.min(T.ca, 1); };
  ui.querySelector('[data-o=xoa]').onclick = () => { for (const k in S) if (k !== 'don') S[k] = 0; };
  document.body.appendChild(ui);
  // Test giao diện: tự mở lần lượt mọi màn hình và tính năng, mỗi cảnh đứng yên theo thanh "Đóng hộp", kiểm cảnh đó có hiện đúng không rồi báo tổng kết
  ui.querySelector('[data-o=test]').onclick = () => {
    if (window.__test) return; const $ = id => document.getElementById(id), G = T.gd, mo = id => $(id).open, hien = id => $(id).offsetHeight > 0, bam = id => $(id).click();
    const troi = h => { for (let t = 0; t < 480; t++) { T.sky = t; if (Math.abs(T.gio() - h) < .1) return; } };
    const don = (ride, them = {}) => { for (let i = 0; i < 80; i++) { G.don(); if (T.order.ride === ride) break; } Object.assign(T.order, { bom: false, wait: 0, moi: 0, rush: false, quen: false, tien: false }, them); };
    const cho = (ride, phan) => { don(ride, { on: true }); G.diem(); T.order.t = T.order.par * phan; }, giu = o => () => Object.assign(T.order, o), the = re => re.test($('order').innerText);
    const app = nut => () => { G.dt(); if (nut) bam(nut); }, sao = (n, ride) => () => { don(ride, { stars: n, why: n < 5 ? 'Trễ' : '' }); G.danhGia({ ...T.order }, T.order.g, n > 3 ? '😍' : '😡', n * 17, n > 4 ? 20 : 0, ''); T.order.wait = 9; };
    const may0 = f => { const r = Math.random; Math.random = () => 0; try { f(); } finally { Math.random = r; } }, day = h => () => { troi(h); G.dream(true); }, xe1 = v => () => { don(false, { wait: 9 }); xe().hao = v; };
    // [tên, cách mở, cách kiểm, giữ nguyên trạng thái trong lúc xem]
    const C = [
      ['Hướng dẫn người mới', () => { T.save.hoc = 0; don(false); }, () => hien('hoc')],
      ['Thẻ: đang chờ cuốc', () => don(false, { wait: 9, slow: false }), () => the(/chờ cuốc mới/), giu({ wait: 9, cho: 0 })],
      ['Thẻ: ế khách, cuốc gần', () => don(false, { wait: 15, slow: true }), () => hien('gan') && the(/Ế quá/), giu({ wait: 15, cho: 9 })],
      ['Thẻ: đơn hàng mới', () => don(false, { moi: 5 }), () => hien('nhan') && hien('bo') && the(/Đơn mới/)],
      ['Thẻ: khách mới', () => don(true, { moi: 5 }), () => hien('nhan') && the(/Khách mới/)],
      ['Đi lấy hàng, mũi tên vàng', () => don(false), () => !hien('moi') && the(/^\s*Lấy/)],
      ['Đi đón khách', () => don(true), () => the(/^\s*Đón/)],
      ['Đang giao, còn nhiều giờ', () => cho(false, .1), () => $('order').matches('.on:not(.sapTre,.gapTre)')],
      ['Đang chở, còn dưới nửa giờ', () => cho(true, .6), () => $('order').matches('.on.sapTre')],
      ['Sắp trễ', () => cho(false, .85), () => $('order').matches('.on.gapTre')],
      ['Địa chỉ dài thì trượt ngang', () => { cho(false, .2); T.goal.place = 'Công Ty Trách Nhiệm Hết Hạn, Đường Kẹt Cứng'; }, () => !!document.querySelector('#order .dai')],
      ['Đánh giá 5 sao, có tip', sao(5, false), () => mo('review') && $('review').parentNode === $('order')],
      ['Đánh giá thấp', sao(2, true), () => mo('review') && $('review').matches('.bad')],
      ['Nhãn: mưa, hoả tốc, khách quen, chuỗi', () => { don(true, { rush: true, quen: true }); T.shift = 1; T.streak = 4; }, () => document.querySelectorAll('#tags b').length >= 4],
      ['Phở sánh mất 1 sao', () => { don(false, { on: true, item: 'phở', con: 100 }); G.diem(); G.matHang(48); }, () => !!document.querySelector('#tags .con') && T.order.stars === 4],
      ['Nhãn: cao điểm', () => { don(false); T.shift = 2; }, () => !!document.querySelector('#tags .cao')],
      ['Đêm, đèn đường', () => { don(false); troi(22); }, () => T.dark > .5 && !!document.querySelector('#tags .dem')],
      ['Buồn ngủ', () => { don(false, { wait: 9 }); T.save.met = .7; }, () => $('met').matches('.ngu')],
      ['Mệt lả, nhoè hình', () => { don(false); T.save.met = .97; }, () => $('met').matches('.la')],
      ['Hên 100%', () => { don(false, { wait: 9 }); G.luck = 1; }, () => T.luck === 1 && hien('luck')],
      ['Xui 10%', () => { don(false, { wait: 9 }); G.luck = .1; }, () => T.luck === .1 && hien('luck')],
      ['Xe hao mòn', xe1(.6), () => $('xeHao').matches('.mon')], ['Xe rệu rã', xe1(.85), () => $('xeHao').matches('.reu')],
      ['Bảng chú thích', () => { don(true, { rush: true }); T.shift = 1; setTimeout(G.chu, 150); }, () => mo('chu') && $('chuList').children.length > 1],
      ['Điện thoại: màn chính', app(), () => mo('dt')], ['App Cuốc', app('apCuoc'), () => mo('cuoc')], ['Thành tích, Ca hôm nay', () => { app('apCuoc')(); bam('ttMo'); }, () => mo('thanhTich') && $('ttList').children.length > 10], ['App Ví', app('apVi'), () => mo('history')], ['App Tin nhắn', app('apTin'), () => mo('tin')],
      ['App Chú Bảy', () => { xe().hao = .6; app('apBay')(); }, () => mo('bay')], ['App Về ngủ', app('apNgu'), () => mo('veNgu')], ['App Cài đặt', app('apCai'), () => mo('pause')], ['Chỉnh âm thanh', () => { app('apCai')(); bam('mix'); }, () => mo('mixer')],
      ['Tin: lên cấp', () => G.news('Lên cấp!', 'Bạn đã thành Xế cứng. Mỗi đơn được thưởng thêm 10%.', 'chạy tiếp', 'good'), () => mo('news') && $('news').matches('.tot')],
      ['Tin: app cảnh cáo', () => G.news('App cảnh cáo', 'Điểm của bạn chỉ còn 3.1★. Xuống dưới 2.5★ là bị khoá tài khoản.', 'hứa chạy cẩn thận', 'bad'), () => mo('news')],
      ['Tin: khoá tài khoản', () => G.news('App khoá tài khoản', 'Điểm còn 2.4★, dưới 2.5★. Bạn phải làm lại từ Xế mới. Tiền và xe vẫn còn nguyên.', 'lập tài khoản mới', 'bad'), () => mo('news')],
      ['Ngã xe', () => { don(false, { wait: 9 }); G.nga(5, 'Đâm người đi bộ!'); }, () => mo('nga')],
      ...['Leo vỉa hè', 'Chạy ngược chiều', 'Vượt đèn đỏ'].map(w => ['Phạt: ' + w.toLowerCase(), () => { G.luck = 0; G.phat(w); }, () => mo('fine') && !$('fine').matches('.tha')]),
      ['CSGT nhắc nhở, không phạt', () => { G.luck = 1; may0(() => G.phat('Vượt đèn đỏ')); }, () => mo('fine') && $('fine').matches('.tha')],
      ['Tai nạn: đền và phạt', () => { G.luck = 0; G.phat('Gây tai nạn', [0, 15, 'xe máy', 15]); }, () => mo('fine') && $('fine').matches('.gop')],
      ['Phạm luật gây tai nạn', () => { G.luck = 1; G.phat('Phạm luật gây tai nạn', [0, 15, 'xe máy', 0]); }, () => mo('fine') && !$('fine').matches('.tha')],
      ['Tai nạn: thương lượng, tha phạt', () => { G.luck = 1; may0(() => G.phat('Gây tai nạn', [0, 15, 'xe máy', 0])); }, () => mo('fine') && $('fine').matches('.gop.tha')],
      ['Xe hỏng giữa ca', () => { xe().hao = .95; G.hong(); }, () => mo('hong')],
      ['Tan ca, đạt mốc', () => { T.save.moc = 300; G.tien = 420; G.tanCa(); }, () => mo('ca') && hien('caGo')],
      ['Tan ca, kiệt sức', () => { T.save.met = 1; G.tanCa(); }, () => mo('ca') && !hien('caGo')],
      ['Tiệm sửa xe', () => { G.tanCa(); bam('caTiem'); }, () => mo('tiem')],
      ['Cảnh ngủ', () => G.dream(), () => mo('canh') && !$('canh').matches('.sang')],
      ...[['bình minh', 5.5, 'som'], ['buổi sáng', 9, 'sang2'], ['trưa', 12.5, 'trua'], ['chiều', 16, 'chieu'], ['tối', 20, 'toi'], ['khuya', 23, 'khuya']].map(([t, h, c]) => ['Ngủ dậy: ' + t, day(h), () => mo('canh') && $('canh').matches('.sang.' + c)]),
      ['Nhắc xoay dọc máy', () => $('doc').showModal(), () => mo('doc')],
      ['Ca hôm nay: chạy tính điểm', () => { G.over(); G.vaoThi(); }, () => !!G.thi && T.playing && /điểm/.test($('score').textContent)],
      ['Màn chọn xe', () => G.over(), () => hien('menu')],
    ];
    // về lại đường phố bình thường trước mỗi cảnh
    const sach = () => {
      if (G.thi) G.over();
      for (const d of [...document.querySelectorAll('dialog[open]')].reverse()) { d.returnValue = 'ok'; d.id === 'ca' || d.id === 'canh' ? d.id === 'canh' ? d.close('ok') : bam('caGo') : d.close('ok'); }
      Object.assign(T.save, { met: .1, hoc: 1 }); xe().hao = .1; T.shift = 0; T.streak = 0; G.luck = .5; troi(8); if (!T.playing) bam('go'); G.say('');
    };
    const nen = document.createElement('div'); nen.style.cssText = 'position:fixed;left:14px;right:14px;bottom:calc(84px + env(safe-area-inset-bottom));max-width:420px;margin:0 auto;z-index:99;pointer-events:auto'; const R = nen.attachShadow({ mode: 'open' }); nen.id = 'testUI';
    R.innerHTML = `<style>div,ul{box-sizing:border-box;background:var(--paper);touch-action:manipulation;color:var(--ink);border:2px solid var(--ink);border-radius:9px;font:600 17px/1.1 So0,Handjet,ui-monospace,monospace}div{display:flex;align-items:center;gap:6px;padding:6px 6px 6px 10px;background:#fff6df80;border-color:#1d1a2680}span{flex:1;min-width:0;text-shadow:0 0 2px var(--paper),0 0 3px var(--paper),0 0 4px var(--paper),0 0 5px var(--paper)}b{color:var(--blue)}button{all:unset;box-sizing:border-box;cursor:pointer;width:44px;height:44px;border:2px solid var(--ink);border-radius:9px;border-color:#1d1a2680;background:#ffc83d80;text-align:center;font-size:22px;text-shadow:0 0 3px var(--paper),0 0 4px var(--paper)}button:active{background:var(--yellow)}button:focus-visible{outline:3px solid var(--blue)}ul{margin:0 0 6px;padding:8px 12px 8px 28px;color:var(--red);max-height:40vh;overflow:auto}</style><ul hidden></ul><div><span role=status></span><button title="Cảnh trước">‹</button><button title="Dừng, chạy tiếp">⏸</button><button title="Cảnh sau">›</button><button title="Thoát">✕</button></div>`;
    for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'click', 'keydown']) nen.addEventListener(ev, e => e.stopPropagation());
    const chu = R.querySelector('span'), [lui, dung, toi, thoat] = R.querySelectorAll('button'), kq = [], loi = e => { V.loi = e.message || String(e.reason); }, V = window.__test = { i: -1, t: 0, dung: false, loi: '', kq, n: C.length, xong: false, ten: C.map(c => c[0]) }, cu = P.on;
    P.on = false; T.stick.on = false; ui.style.display = 'none'; addEventListener('error', loi); addEventListener('unhandledrejection', loi);
    const cham = () => { // chấm cảnh đang xem: đúng màn hình, không tràn ngang, không có lỗi mã
      if (V.i < 0 || V.i >= C.length) return; const d = [...document.querySelectorAll('dialog[open]')].pop(), b = d?.getBoundingClientRect(); let ok = false; try { ok = C[V.i][2](); } catch (e) { loi(e); }
      kq[V.i] = V.loi ? 'lỗi mã: ' + V.loi : !ok ? 'không hiện đúng' : b && (b.left < -1 || b.right > innerWidth + 1) ? 'tràn ngang' : '';
    };
    const den = i => {
      V.i = Math.max(0, i); V.t = 0; V.loi = ''; V.xong = V.i >= C.length; sach();
      if (V.xong) { const hu = kq.flatMap((k, j) => k ? [`${C[j][0]}: ${k}`] : []), ul = R.querySelector('ul'); chu.innerHTML = `<b>${kq.filter(k => k === '').length}/${C.length} cảnh đạt</b>${hu.length ? '' : ', không thấy lỗi'}`; ul.hidden = !hu.length; ul.replaceChildren(...hu.map(t => Object.assign(document.createElement('li'), { textContent: t }))); return; }
      R.querySelector('ul').hidden = true; chu.textContent = `${V.i + 1}/${C.length} · ${C[V.i][0]}`;
      setTimeout(() => { if (window.__test !== V || V.t > .3) return; try { C[V.i]?.[1](); } catch (e) { loi(e); } }, 120); // chờ các hộp vừa đóng báo xong
    };
    const nhip = setInterval(() => {
      const cha = [...document.querySelectorAll('dialog[open]:not(#review)')].pop() || document.body; if (nen.parentNode !== cha) cha.append(nen); // hộp thoại khoá mọi thứ bên ngoài nên thanh này phải nằm trong hộp trên cùng
      T.me.hurt = 1; T.me.v = 0; T.ca = 200; T.stick.on = false; if (V.xong) return;
      C[V.i][3]?.(); if (T.order.moi > 0) T.order.moi = 4; V.t += .05; const du = Math.max(P.close, /^Ngã xe/.test(C[V.i][0]) ? 2.4 : 1);
      if (V.t >= du - .1 && kq[V.i] === undefined || V.t < du && V.t > du - .06) cham(); if (V.t >= du && !V.dung) den(V.i + 1);
    }, 50);
    lui.onclick = () => den(V.i - 1); toi.onclick = () => { if (!V.xong) { cham(); den(V.i + 1); } }; dung.onclick = () => { V.dung = !V.dung; dung.textContent = V.dung ? '▶' : '⏸'; };
    thoat.onclick = () => { clearInterval(nhip); window.__test = null; removeEventListener('error', loi); removeEventListener('unhandledrejection', loi); sach(); nen.remove(); ui.style.display = ''; P.on = cu; };
    den(0);
  };
  // Đo hiệu năng: bọc requestAnimationFrame, draw và drawImage của game một lần duy nhất
  const F = window.__perf ||= (() => {
    const F = { gap: [], js: [], paint: [], imgs: 0, n: 0, seen: 0, last: 0 }, raf = window.requestAnimationFrame.bind(window), D = CanvasRenderingContext2D.prototype, di = D.drawImage, put = (a, v) => { a.push(v); if (a.length > 600) a.shift(); };
    D.drawImage = function (...a) { F.n++; return di.apply(this, a); };
    window.requestAnimationFrame = cb => raf(t => {
      if (cb.name !== 'frame') return cb(t);
      const g = t - F.last; F.last = t; F.n = 0; const a = performance.now(); cb(t); const ms = performance.now() - a;
      if (++F.seen > 60 && g > 0 && g < 1000) { put(F.gap, g); put(F.js, ms); put(F.paint, window.__veMs || 0); } F.imgs = F.n;   // bỏ quãng tab bị ẩn
    });
    return F;
  })();
  const avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  function perf() {
    const G = F.gap; if (G.length < 5) return;
    let n = 0, t = 0; while (n < G.length && t < 1000) t += G[G.length - ++n];           // số khung trong 1 giây gần nhất
    const near = G.slice(-n), worst = [...G].sort((a, b) => b - a), low = avg(worst.slice(0, Math.max(1, Math.round(G.length / 100)))), js = F.js.slice(-n), pt = F.paint.slice(-n), c = document.querySelector('canvas'), f = v => v.toFixed(1), mem = performance.memory;
    out('fps').textContent = out('fpsGon').textContent = `${Math.round(1000 / avg(near))} fps`;
    out('perf').textContent = `Frametime ${f(avg(near))} ms · cao nhất ${f(Math.max(...near))}\n1% low ${Math.round(1000 / low)} fps · giật >33ms: ${G.filter(v => v > 33.4).length}/${G.length}\nCPU ${f(avg(js))} ms · cao nhất ${f(Math.max(...js))}\n  logic ${f(avg(js) - avg(pt))} · vẽ ${f(avg(pt))}\nẢnh vẽ ${F.imgs}/khung · xe ${T.cars.length} · người ${T.peds.length}\nCanvas ${c.width}×${c.height}${mem ? ` · RAM JS ${Math.round(mem.usedJSHeapSize / 1048576)} MB` : ''}`;
    const cv = out('graph'), g = cv.getContext('2d'); g.clearRect(0, 0, 472, 80);
    g.fillStyle = '#fff5'; for (const v of [16.7, 33.3]) g.fillRect(0, 80 - v * 1.6, 472, 1);       // vạch 60 và 30 fps
    G.slice(-236).forEach((v, i) => { const h = Math.min(80, v * 1.6); g.fillStyle = v > 33.4 ? '#ff5a4d' : v > 17.5 ? '#ffd84a' : '#4fdc7a'; g.fillRect(i * 2, 80 - h, 2, h); });
  }
  ui.querySelectorAll('details').forEach((d, i) => { d.open = (localStorage['laiMo' + i] ?? (Math.min(innerWidth, innerHeight) < 600 ? '0' : '1')) !== '0'; d.ontoggle = () => { localStorage['laiMo' + i] = d.open ? 1 : 0; back(); }; }); // hai mục mở, thu riêng và được nhớ
  // Kéo thanh tiêu đề để di chuyển bảng; nhớ vị trí qua các lần tải lại
  const grip = ui.querySelector('[data-o=grip]'); let from = null, moved = false;
  const place = (x, y) => { const b = ui.getBoundingClientRect(); x = Math.max(0, Math.min(innerWidth - b.width, x)); y = Math.max(0, Math.min(innerHeight - b.height, y)); Object.assign(ui.style, { left: x + 'px', top: y + 'px', bottom: 'auto' }); return [x, y]; };
  grip.onpointerdown = e => { if (e.target === play) return; const b = ui.getBoundingClientRect(); from = [e.clientX, e.clientY, b.left, b.top]; moved = false; grip.setPointerCapture(e.pointerId); };
  grip.onpointermove = e => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; if (moved ||= Math.hypot(dx, dy) > 5) localStorage.laiCho = JSON.stringify(place(from[2] + dx, from[3] + dy)); };
  grip.onpointerup = grip.onpointercancel = () => { from = null; };
  grip.onclick = e => { if (e.target === play) return; if (moved) e.preventDefault(); moved = false; };                          // kéo xong thì không thu gọn bảng
  const back = () => { const b = ui.getBoundingClientRect(); place(...(localStorage.laiCho ? JSON.parse(localStorage.laiCho) : [8, Math.max(150, innerHeight - 110 - b.height)])); }; back(); window.addEventListener('resize', back); // luôn kẹp trọn trong màn hình
  const out = k => ui.querySelector(`[data-o=${k}]`);
  clearInterval(window.__laiUIt); window.__laiUIt = setInterval(() => {
    out('mo').textContent = P.mo + '%'; out('bad').textContent = P.bad + '%'; for (const k of ['dPet', 'dBo', 'dMay', 'dOto']) out(k).textContent = P[k] + '%'; out('may').textContent = P.may > 10 ? P.may + '%' : '~' + Math.round(T.luck * 100) + '%'; if (P.may > 10) { T.luck = P.may / 100; window.__may = 1; } else if (window.__may) { window.__may = 0; T.luckT = 1; } out('speed').textContent = P.speed + '%'; out('close').textContent = P.close + 's';
    { const x = xe(), h = Math.round(x.hao * 100); out('hao').textContent = h + '%'; out('haoR').value = h; out('bac').textContent = `Nâng ${x.nc[0] + x.nc[1] + x.nc[2]}/9`; }
    if (P.phao && !window.__phao) { if (T.dark < .9) T.sky = 267; window.toiPhao(); } window.__phao = P.phao; // bật thì nhảy tới 21 giờ, tới gần chỗ bắn rồi bắn hoài, tắt thì theo đúng dịp, đúng giờ
    if (P.mua) { T.mua = 1; window.__mua = 1; } else if (window.__mua) { window.__mua = 0; T.mua = 0; } // bật thì mưa hoài, tắt thì tạnh
    out('info').textContent = P.on ? info : 'Đang tắt, bạn tự lái';
    const phu = [['Ca', S.ca], ['Trễ', S.tre], ['Bom', S.bom], ['Bị đâm', S.bidam], ['Cuốc gần', S.gan], ['Bỏ', S.bo], ['Tiện đường', S.tien], ['Khách quen', S.quen], ['Bảo dưỡng', S.baoduong], ['Xe hỏng', S.hong]].filter(x => x[1]).map(x => x.join(' ')); // số nào còn 0 thì khỏi hiện
    out('stat').textContent = [`Cuốc ${S.trips} · Phạt ${S.fines} · Đâm ${S.crash} (cố tình ${S.ram || 0}) · Phạm ${S.bad}`, S.trips ? `TB ${((S.sao || 0) / S.trips).toFixed(1)}★ · ${Math.round((S.t || 0) / S.trips)} giây/cuốc · chờ ${Math.round((S.cho || 0) / S.trips)} giây` : '', phu.join(' · ')].filter(Boolean).join('\n');
    perf();
  }, 200);
  let idle = 0, esc = 0, escH = 0, redAhead = false;
  const drive = (h, m) => {                                  // đứng yên quá 4 giây mà không phải chờ đèn thì nhích tới; quá 9 giây thì đánh lái chéo ra 1,2 giây
    if (T.me.v > 1 || T.me.down) idle = 0; else if (T.me.v < .4 && !redAhead) idle += .05;
    if (esc > 0) { esc -= .05; h = escH; m = .35; info = 'gỡ kẹt'; }
    else if (idle > 9) { esc = 1.2; escH = T.me.h + (Math.random() < .5 ? -2.2 : 2.2); idle = 4; }
    else if (idle > 4 && !redAhead && m < .3) { m = .3; info = 'nhích tới'; }
    T.stick.on = m > 0; T.stick.x = 92; T.stick.y = innerHeight - 110; { const q = m / Math.hypot(Math.cos(h), Math.sin(h) / 2); T.stick.dx = Math.cos(h) * q; T.stick.dy = Math.sin(h) / 2 * q; } };
  window.__lai = setInterval(() => {
    const dlg = document.querySelector('dialog#review[open], dialog#fine[open], dialog#nga[open], dialog#news[open], dialog#ca[open], dialog#hong[open]');   // chạy liên tục: tự chạm đóng hộp đánh giá/phạt
    if (dlg && !dlg.__seen) { dlg.__seen = 1; if (dlg.id === 'review') { S.trips++; S.sao = (S.sao || 0) + (document.getElementById('reviewStars').textContent.match(/★/g) || []).length; } if (dlg.id === 'fine') { S.fines++; if (dlg.classList.contains('gop')) S.crash++; } if (dlg.id === 'nga') { if (/^Bị /.test(document.getElementById('ngaWhat').textContent)) S.bidam = (S.bidam || 0) + 1; else S.crash++; } }
    if (!dlg) document.querySelectorAll('dialog').forEach(d => d.__seen = 0);
    { const o = T.order, L = S.don;                          // đếm trễ, bom, thời gian chờ, cuốc nối
      if (L && L !== o && L.bom && L.t > 0 && !(L.wait > 0)) S.bom = (S.bom || 0) + 1;
      if (o !== L && o) { if (o.quen) S.quen = (S.quen || 0) + 1; if (o.tien) S.tien = (S.tien || 0) + 1; } S.don = o;
      if (T.playing && T.ca > 0 && o.wait > 0) S.cho = (S.cho || 0) + .05;
      if (o.on && o.t > o.par && !o.__tre) { o.__tre = 1; S.tre = (S.tre || 0) + 1; }
      if (o.near && !o.__gan) { o.__gan = 1; S.gan = (S.gan || 0) + 1; }
      const c = document.getElementById('ca'); if (c.open && !c.__dem) S.ca = (S.ca || 0) + 1; c.__dem = c.open; }
    if (!P.on) return; S.t = (S.t || 0) + .05;
    const o0 = T.order;                                      // tiền trên quãng đường thấp quá thì bỏ
    if (P.bo && o0.moi > 0 && o0.moi < 4 && !(o0.wait > 0) && !document.getElementById('moi').hidden && (10 + o0.traXa * .65 + o0.dist * .25) * (o0.ride ? 1 : /quần áo|sách|bánh mì/.test(o0.item) ? .85 : /bánh kem|hoa hồng/.test(o0.item) ? 1.35 : 1) * (o0.rush ? 1.5 : 1) * (o0.ride && o0.quen ? 1.2 : 1) / (o0.dist + o0.traXa + 20) < (window.__nguong ?? .5)) { S.bo = (S.bo || 0) + 1; document.getElementById('bo').click(); }
    if (o0 === T.order && o0.moi > 0 && o0.moi < 3 && !document.getElementById('moi').hidden) document.getElementById('nhan').click(); // để người xem kịp đọc thẻ rồi mới nhận
    if (P.gan && !document.getElementById('gan').hidden) document.getElementById('gan').click();
    if (dlg?.id === 'dt') { T.stick.on = false; return; }   // người xem tự mở điện thoại thì để yên cho xem
    if (dlg) { dlg.__t = (dlg.__t || 0) + 50; if (dlg.__t > P.close * 1000) { dlg.__t = 0; if (dlg.id === 'hong') { S.hong = (S.hong || 0) + 1; document.getElementById('hongSua').click(); } else if (dlg.id === 'ca') { tiem(); const g = document.querySelectorAll('#caNgu button'); (T.save.met > .55 ? g[Math.random() * g.length | 0] : document.getElementById('caGo')).click(); } else dlg.close(); } T.stick.on = false; return; }
    if (!T.playing || T.paused || document.querySelector('dialog[open]')) { T.stick.on = false; return; }
    const me = T.me, g = T.goal, o = T.order, p = [me.x, me.y]; redAhead = false;
    // đồng bộ lại với vị trí thật (sau va chạm, bị đẩy, vào hẻm...): ngoài ngã tư thì đường đang đứng quyết định trục, hướng xe quyết định chiều
    const r0 = T.cell(0, me.x), r1 = T.cell(1, me.y), on0 = r0.a < r0.w, on1 = r1.a < r1.w;
    if (on0 !== on1) { const nax = on0 ? 1 : 0, hx = Math.cos(me.h - Math.PI / 4), hy = Math.sin(me.h - Math.PI / 4), hm = nax ? hy : hx;
      if (flipT <= 0) { if (nax !== ax) { ax = nax; s = sgn(hm); } else if (Math.abs(hm) > .7) s = sgn(hm); done = ''; } }
    flipT -= .05; uT -= .05;
    const hemToi = !(o.tat || o.wait > 0 || o.moi > 0 && !o.on) && !!g.hem; // điểm tới trong hẻm: chỉ nghe phần dẫn đường, đừng nhắm đường lớn gần đó
    if (diHem(on1, hemToi)) return;
    const roll = me.v * me.v / 32 + me.v * .1;               // quãng trôi thêm từ lúc nhả ga tới khi đứng hẳn
    const k = ax ? 0 : 1;                                    // loại đường đang đi (0: đường dọc y)
    const road = T.near(k, p[k]);
    // đích: đường gần đích nhất
    const d0 = Math.abs(g.x - mid(0, T.near(0, g.x))), d1 = Math.abs(g.y - mid(1, T.near(1, g.y)));
    const gk = d0 < d1 ? 0 : 1, gi = T.near(gk, gk ? g.y : g.x), fa = gk ? 0 : 1;   // fa: trục đi cuối cùng
    const wait = o.tat || o.wait > 0 || o.moi > 0 && !o.on, dist = Math.hypot(g.x - me.x, g.y - me.y);
    const onGoal = !hemToi && ax === fa && road === gi, glat = ax ? g.x : g.y;
    const sg = Math.abs(glat - laneC(ax, 1, gi)) < Math.abs(glat - laneC(ax, -1, gi)) ? 1 : -1;   // hướng có làn phải nằm phía điểm đến
    const along = ax ? me.y : me.x, gal = ax ? g.y : g.x, bang = onGoal && !T.doi(k, road);            // đích bên kia đường: băng qua luôn, chỉ đường đôi mới phải vòng
    const nguocToi = (chieu, xa) => T.cars.some(q => { const f = (along - (ax ? q.y : q.x)) * chieu; return !(q.fall > 0) && q.L.ax === ax && q.L.s === chieu && q.v > .4 && f > -1.5 && f < xa && Math.abs(ax ? q.x - me.x : q.y - me.y) < 5; });
    if (!wait && dist < .9) { drive(0, 0); info = 'dừng đón/trả'; return; }
    if (!wait && bang && s !== sg && Math.abs(gal - along) < 2 && dist >= 3.5 && nguocToi(-s, 7) && choQuay < 5) { choQuay += .05; drive(me.h, 0); info = 'chờ trống để băng qua'; return; }
    if (!wait && !hemToi && (bang && Math.abs(gal - along) < 2 || dist < 3.5 && (!onGoal || s === sg))) {
      const dx = (g.x - me.x) / dist, dy = (g.y - me.y) / dist, vuong = [...T.cars, ...T.peds].some(q => { const a = q.x - me.x, b = q.y - me.y; return !(q.fall > 0) && Math.hypot(a, b) < 1.9 && a * dx + b * dy > .2; });
      drive(Math.atan2(g.y - me.y, g.x - me.x) + Math.PI / 4, vuong ? 0 : .3); info = vuong ? 'chờ trống để tấp vô' : 'vào vòng'; return;
    }
    // muốn đi về phía nào trên trục hiện tại
    let wantS = s, turnTo = null;
    if (!wait && !hemToi) {
      if (onGoal) wantS = bang ? sgn(gal - along) : (gal - along) * sg > -1 ? sg : -sg;
      else if (ax !== fa) { const dm = mid(1 - k, gi) - along; if (Math.abs(dm) > T.wide(1 - k, gi) / 2 + 1) wantS = sgn(dm); } // đã tới đường đích thì chờ rẽ, không quay đầu
    }
    // nghe theo điện thoại: hướng chạy và ngã rẽ kế tiếp lấy từ phần dẫn đường của game
    const chi = !wait && T.dan?.ds && T.dan.ds[0].k === k && T.dan.ds[0].lo === undefined && T.dan.ds.length > 1 ? T.dan : null;
    if (chi) wantS = chi.quay ? -s : s;
    const cho = T.dan?.chi?.cho; if (!wait && T.doi?.(k, road)) { if (cho !== undefined) wantS = Math.abs(cho - along) < 1.2 ? -s : s; else wantS = s; } // đường đôi: tới chỗ hở của dải mới quay đầu
    if (uT > 0) { wantS = s; if (Math.cos(me.h - laneOf(ax, s).h) > .9) { uT = 0; flipT = .5; } } // đang quay thì quay cho xong, đừng nghe câu chỉ còn cũ mà quay ngược lại
    if (ax && !T.onRoad(me.x, me.y) && T.nganh && T.cell(0, me.x).a < T.cell(0, me.x).w) { const c = T.cell(1, me.y); s = wantS = c.a - c.w < (c.q - c.w) / 2 ? -1 : 1; flipT = uT = .5; bad = null; } // lỡ đâm vô mép công viên thì quay ra
    if (wantS === s) choQuay = 0;
    if (wantS !== s) window.__flip = (window.__flip || []).concat([[ax, s, wantS, road, gi, fa, +along.toFixed(1), +g.x.toFixed(1), +g.y.toFixed(1), +me.x.toFixed(1), +me.y.toFixed(1)]]).slice(-6);
    if (wantS !== s) {
      if (Math.abs(me.v) >= 1) { drive(me.h, 0); info = 'phanh để quay đầu'; return; }
      if (nguocToi(wantS, 7) && choQuay < 5) { choQuay += .05; drive(me.h, 0); info = 'chờ trống để quay đầu'; return; }
      s = wantS; flipT = uT = 5; choQuay = 0; done = ''; /* quay lại giao lộ vừa rẽ thì được rẽ lần nữa */ window.__turn = (window.__turn || []).concat([['quay', ax, s, +me.x.toFixed(1), +me.y.toFixed(1)]]).slice(-8);
    } // quay đầu khi đi ngược
    // ngã tư phía trước: đường cắt ngang loại 1-k
    const ck = 1 - k, c = T.cell(ck, along), ahead = s > 0 ? c.i + 1 : c.i, inX = c.a < c.w;
    const ci = inX ? c.i : ahead, edge = s > 0 ? T.start(ck, ahead) - along : along - (T.start(ck, c.i) + c.w);
    // quyết định rẽ tại ngã tư ci
    if (!wait && !hemToi) {
      if (ax === fa && road !== gi) turnTo = { s: sgn(mid(k, gi) - (ax ? me.x : me.y)) };
      else if (ax !== fa && ci === gi) turnTo = { s: sgn((ax ? g.x : g.y) - (ax ? me.x : me.y)) };
    }
    if (chi) { const B = chi.ds[1]; turnTo = B.k !== k && B.lo === undefined && B.i === ci ? { s: chi.s[1] } : null; }
    const box = ci + ':' + road + ':' + ax;
    if (o.tat && uT <= 0 && done !== box) {                  // tắt app đi dạo: tới mỗi giao lộ bốc thăm một lần, thẳng, trái hay phải tuỳ nhánh nào có đường
      const i = ax ? road : ci, j = ax ? ci : road;
      if (dao.box !== box) { const l = [0, 1, -1].filter(r => r ? T.nganh(1 - ax, r, i, j) : T.nganh(ax, s, i, j)); dao = { box, re: l[Math.random() * l.length | 0] }; }
      turnTo = dao.re ? { s: dao.re } : null;
    }
    if (ax && !turnTo && !T.nganh(1, s, road, ci)) turnTo = { s: road % 2 ? 1 : -1 }; // trước mặt là công viên
    if (turnTo && (inX || edge < 3) && done !== box) {                               // mỗi lần vào ngã tư chỉ rẽ một lần; ra khỏi ngã tư thì done xoá
      const lc = laneC(1 - ax, turnTo.s, ci);                 // làn phải của đường mới
      if ((along - lc) * s > -2.4 || inX && Math.abs(along - lc) < 4) { /* tới hoặc đã quá làn mới: rẽ luôn, bám làn kéo về */ ax = 1 - ax; s = turnTo.s; flipT = 2; done = road + ":" + ci + ":" + ax; /* khoá ngã tư này theo trục mới */ window.__turn = (window.__turn || []).concat([['rẽ', ax, s, ci, road, +me.x.toFixed(1), +me.y.toFixed(1)]]).slice(-8); }
    }
    // vi phạm ngẫu nhiên: vượt đèn đỏ, leo vỉa hè, chạy ngược chiều; gần CSGT thì hay làm hơn để thấy bị phạt
    const ni = T.near(0, me.x), nj = T.near(1, me.y), cop = T.cars.some(q => q.cop && Math.hypot(q.x - me.x, q.y - me.y) < 9) || T.hasCop(ni, nj) && Math.hypot(mid(0, ni) - me.x, mid(1, nj) - me.y) < 12;
    if (bad && (bad.t -= .05) <= 0) bad = null;
    const kinds = [P.den && 'đèn', P.he && 'hè', P.nguoc && 'ngược'].filter(Boolean);
    if (!bad && !wait && dist > 8 && P.bad > 0 && kinds.length && ((nextBad -= .05) <= 0 || cop && P.bait)) { S.bad++; bad = { kind: cop && P.den && T.hasCop(ni, nj) && Math.random() < .5 ? 'đèn' : kinds[Math.random() * kinds.length | 0], t: 3 }; if (bad.kind === 'đèn') bad.t = 8; nextBad = (10 + Math.random() * 15) * 50 / Math.max(P.bad, 1); /* 50%: 10–25 giây một lần */ }
    const k2 = ax ? 0 : 1, r2 = T.near(k2, ax ? me.x : me.y), side = ax ? me.x : me.y;
    if ((dodgeT -= .05) <= 0) dodge = 0;
    const c3 = T.start(k2, r2) + T.wide(k2, r2) / 2, toMid = Math.sign(c3 - laneC(ax, s, r2)), wR = T.wide(k2, r2);
    const badOff = !bad || inX ? 0 : bad.kind === 'hè' ? -toMid * 2.6 : bad.kind === 'ngược' ? toMid * wR / 2 : 0; // hè: lấn ra quá mép đường; ngược: sang nửa bên kia
    const lane = laneC(ax, s, r2) + dodge + badOff;
    const cap = uT > 0 ? 3 : 1.2, lat = Math.max(-cap, Math.min(cap, (lane - side) * (uT > 0 ? 1.2 : flipT > 0 ? .55 : .8))); // quay đầu: cắt gần ngang đường cho ngắn; // vừa rẽ: kéo về làn nhẹ hơn để thành đường cong
    const vx = ax ? lat : s, vy = ax ? s : lat, h = Math.atan2(vy, vx) + Math.PI / 4;
    let m = P.speed / 100;
    { const q = T.dan?.chi?.cho, d = (q - along) * s; if (!wait && uT <= 0 && T.doi?.(k, road) && d > 0 && d < 2.5 + roll) { m = Math.min(m, .3); info = 'tới chỗ hở quay đầu'; } } // giảm ga từ xa, không thì phanh lố qua chỗ hở
    { const q = !wait && T.dan?.ds, d = q?.[1]?.lo !== undefined && q[0].k === k ? (q[1].v - along) * s : 0; if (d > 0 && d < 4.5 + roll) { m = Math.min(m, .3); info = 'tới cửa hẻm'; } }
    const ii = ax ? r2 : ci, jj = ax ? ci : r2;
    const rePhai = turnTo?.s === (ax ? -s : s);              // đèn đỏ vẫn được rẽ phải, chỉ nhường người đi bộ với xe đang chạy ngang
    const den = rePhai ? 2 : T.sig(ax, ii, jj), stopAt = 2.2; redAhead = !inX && edge > 0 && edge < 12 && den < 2 && bad?.kind !== 'đèn';            // dừng trước vạch (vạch ở 1,25-1,45) như NPC xe máy
    if (!inX && edge > 0 && edge < stopAt + roll && den < 2 && bad?.kind !== 'đèn' && (den === 0 || edge - roll > 1.5)) { m = 0; info = 'chờ đèn'; } // đèn vàng mà phanh không kịp trước vạch thì đi luôn
    else if (!inX && edge < 3) m = .5;
    if (!inX && edge < 2.2 && m) for (const q of T.cars) if (q.L.ax !== ax && Math.hypot(q.x - me.x, q.y - me.y) < 6 && q.v > .3 && (ax ? me.x - q.x : me.y - q.y) * q.L.s > -1) /* xe đã qua khỏi làn mình thì thôi */ { m = 0; info = 'nhường xe ngang'; }
    for (const q of T.cars) if (!(q.fall > 0)) { /* xét theo hướng mũi xe, không theo hướng đường: đang chéo ngang mà lách được thì đi */ const a = q.x - me.x, b = q.y - me.y, mx = Math.cos(h - Math.PI / 4), my = Math.sin(h - Math.PI / 4), f = a * mx + b * my, l = Math.abs(a * my - b * mx); if (f > 0 && f < (dodge ? 1.2 : 2.4 + me.v * .3 + (q.auto ? 1.2 : 0)) && l < (!q.auto && q.v < .3 ? .55 : dodge ? .7 : q.auto ? 1.5 : 1.1)) { m = 0; info = 'nhường xe'; } }
    for (const q of T.peds) { const f = (ax ? q.y - me.y : q.x - me.x) * s, l = Math.abs(ax ? q.x - me.x : q.y - me.y); if (f > -.3 && f < Math.max(4, 1.5 + roll) && l < 1.8 && T.onRoad(q.x, q.y)) { m = 0; info = 'nhường người đi bộ'; } }
    if (m) { /* đoán trước 1,2 giây: xe hay người nào sắp chạm mình thì phanh, sắp tới gần thì chạy chậm */
      const st = (h, v) => [Math.cos(h - Math.PI / 4) * v, Math.sin(h - Math.PI / 4) * v], [mx, my] = st(h, Math.max(me.v, 3));
      for (const q of [...T.cars, ...T.peds]) { if (q.fall > 0 || Math.hypot(q.x - me.x, q.y - me.y) > 9 || (q.x - me.x) * mx + (q.y - me.y) * my < -.5 * Math.hypot(mx, my)) continue; /* xe phía sau thì mặc, phanh lại còn bị tông */ const im = q.L && q.v < .3, /* xe đứng yên thì cho lách sát hơn, kẻo hai bên nhường nhau mãi */ [qx, qy] = q.L ? st(q.h ?? q.L.h, q.v) : [0, 0], L = 1.3 * (q.auto === 7 ? .65 : 1), N = L * .35 / 1.3; // 7: xe ba gác, ngắn hơn ô tô
        for (let tt = .2; tt <= 1.2; tt += .2) { const a = Math.abs(q.x + qx * tt - me.x - mx * tt), b = Math.abs(q.y + qy * tt - me.y - my * tt); if (q.auto ? Math.hypot(Math.max(0, (q.L.ax ? b : a) - L), Math.max(0, (q.L.ax ? a : b) - N)) < (im ? .28 : .42) : Math.hypot(a, b) < (q.L ? im ? .55 : .9 : 1.3)) { /* ô tô dài: tính tới thân xe */ m = tt < 1 ? 0 : Math.min(m, .3); info = 'tránh va chạm'; break; } } }
    }
    if (m === 0 && /nhường xe$|người đi bộ|tránh va chạm/.test(info)) stuck += .05; else stuck = 0;
    const oncoming = T.cars.some(q => q.L.ax === ax && q.L.s !== s && q.v > .4 && Math.abs(ax ? q.x - me.x : q.y - me.y) < 5 && ((ax ? q.y - me.y : q.x - me.x) * s) > -1 && ((ax ? q.y - me.y : q.x - me.x) * s) < 7);
    if (dodge && oncoming && dodge * toMid > 0) { dodge = 0; dodgeT = 0; }
    if (bad?.kind === 'ngược' && oncoming) bad = null;                    // không đâm đầu vào xe đang tới                        // đang lách mà có xe ngược chiều tới: về làn
    if (stuck > 1.5 && !dodge && oncoming) { info = 'chờ xe ngược chiều'; if (stuck > 4) { dodge = -Math.sign(T.start(k2, r2) + T.wide(k2, r2) / 2 - laneC(ax, s, r2)) * .9; dodgeT = 2.5; stuck = 0; info = 'lách phía lề'; } }
    if (stuck > 1.5 && !dodge && !oncoming) { const c2 = T.start(k2, r2) + T.wide(k2, r2) / 2; dodge = Math.sign(c2 - laneC(ax, s, r2)) * 1.5; dodgeT = 3; stuck = 0; } // bị chắn lâu: lách ra phía giữa đường để vượt
    if (dodge && m) info = 'lách qua';
    if (dist < 6 && !wait || uT > 0) m = Math.min(m, .4);
    if (m) info = bad ? { 'đèn': 'cố tình vượt đèn', 'hè': 'leo vỉa hè', 'ngược': 'chạy ngược chiều' }[bad.kind] : rePhai && !inX && edge < 4 && T.sig(ax, ii, jj) < 2 ? 'đèn đỏ, được rẽ phải' : turnTo ? 'sắp rẽ' : 'đi thẳng';
    // cố tình đâm: thỉnh thoảng lao thẳng vào xe hoặc người gần nhất phía trước, tối đa 3 giây
    if (ram && ((ram.t -= .05) <= 0 || !T.cars.includes(ram.q) && !T.peds.includes(ram.q) || T.me.down)) ram = null;
    if (!ram && !T.me.down && !T.me.hurt && !T.caught) for (const k in nextRam) {
      if (ram || !P[k] || (nextRam[k] -= .05) > 0) continue;
      const hx = Math.cos(me.h - Math.PI / 4), hy = Math.sin(me.h - Math.PI / 4), all = k === 'dPet' ? T.peds.filter(p => p.pet) : k === 'dBo' ? T.peds.filter(p => !p.pet) : T.cars.filter(c => k === 'dOto' ? c.auto : !c.auto);
      const q = all.filter(q => !(q.fall > 0) && !T.blocked(q.x, q.y) && Math.hypot(q.x - me.x, q.y - me.y) < 10 && (q.x - me.x) * hx + (q.y - me.y) * hy > .5).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0];
      if (q) { ram = { q, t: 4 }; S.ram = (S.ram || 0) + 1; nextRam[k] = (8 + Math.random() * 12) * 50 / P[k]; } else nextRam[k] = .3;   // chưa có ai trước mặt thì tìm lại ngay
    }
    if (ram) { info = 'cố tình đâm'; drive(Math.atan2(ram.q.y - me.y, ram.q.x - me.x) + Math.PI / 4, 1); return; }
    drive(h, m);
  }, 50);
  window.__laiInfo = () => info;
})();
