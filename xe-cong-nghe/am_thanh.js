// Âm thanh tạo bằng Web Audio, không dùng tệp tiếng. snd('tên') phát một tiếng, engine(tốc độ) chỉnh tiếng máy (âm = tắt máy)
let AC, OUT, FAR, BUS, HISS, motor, murmur, mute = false, honks = null, raos = null, hits = null, yawns = null, sleeps = null, snoring = null;
// Các kênh âm lượng chỉnh được trong màn hình tạm dừng (100 = mức gốc); NHOM: tiếng nào thuộc kênh nào, còn lại vào kênh thông báo
const KENH = { tong: 'Tất cả', may: 'Tiếng pô xe', pho: 'Tiếng phố, rao', coi: 'Còi xe', va: 'Phanh, va chạm', bao: 'Thông báo' }, NHOM = { horn: 'coi', whistle: 'coi', crash: 'va', brake: 'va', gasp: 'va' };
const CH = {}, vol = Object.fromEntries(Object.keys(KENH).map(k => [k, 100])); let peek = null;
try { for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem('vongpho-amluong')) || {})) if (k in vol && v >= 0 && v <= 150) vol[k] = v; } catch {}
const loud = () => mute ? 0 : .8 * vol.tong / 100;
// coi.mp3: tiếng thật cắt từ tiengdong.com (xe máy tít, tít tít; ô tô pim pim, pìm; còi CSGT tuýt). [giây bắt đầu, dài]
const HONK = [[0, .4], [.5, .95], [1.55, .65], [2.3, .6]], TUYT = [3, .55];
// rao.mp3: tiếng rao cắt từ tiengdong.com, đã lọc và thêm vọng cho nghe như ở xa: bánh mì, bánh chưng bánh giò, bắp xào, bánh bao
const RAO = [[0, 4.2], [4.2, 2.2], [6.4, 8.5], [14.9, 7.9]];
// va.mp3: phanh gấp, ngã xe, đâm ô tô, chó kêu ẳng, mèo kêu "méo", cắt từ tiengdong.com
const VA = { phanh: [0, 1.15], xe: [1.25, 1.3], oto: [2.65, .95], cho: [3.7, .85], meo: [4.65, .62] };
// ngap.mp3: hai tiếng ngáp người thật, cắt từ "Yawning twice" và "Yawning 2" của ezwa trên Wikimedia Commons (phạm vi công cộng)
const NGAP = [[0, 2.15], [2.2, 2.15]];
// ngu.mp3: tiếng ngáy (Joseph Sardin, CC0) và tiếng gà gáy ("Medium rooster crowing" của alys, phạm vi công cộng), đều từ Wikimedia Commons
const NGU = { ngay: [0, 3.9], ga: [4, 2.7] };
const clip = ([at, dur], when = 0, vol = .3, buf = honks, rate = 1) => { const s = AC.createBufferSource(), e = AC.createGain(); e.gain.value = vol; s.buffer = buf; s.playbackRate.value = rate; s.connect(e); e.connect(BUS || OUT); s.start(AC.currentTime + when, at, dur); return s; };
try { mute = localStorage.getItem('vongpho-tatieng') === '1'; } catch {}
function audioOn() {                                              // iOS chỉ cho mở tiếng khi người chơi chạm màn hình
  if (!AC) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    AC = new C(); OUT = AC.createGain(); OUT.gain.value = loud(); for (const k in KENH) if (k !== 'tong') { CH[k] = AC.createGain(); CH[k].gain.value = vol[k] / 100; CH[k].connect(OUT); }
    const soft = AC.createBiquadFilter(), lim = AC.createDynamicsCompressor(); soft.type = 'lowpass'; soft.frequency.value = 2600; soft.Q.value = .3; // gọt phần cao chói tai
    OUT.connect(soft); soft.connect(lim); lim.connect(AC.destination);
    const dull = AC.createBiquadFilter(); FAR = AC.createStereoPanner(); dull.type = 'lowpass'; dull.frequency.value = 1100; FAR.connect(dull); dull.connect(CH.pho); // tiếng vọng từ xa
    HISS = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = HISS.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const osc = AC.createOscillator(), low = AC.createBiquadFilter(), gain = AC.createGain();
    osc.type = 'sawtooth'; osc.frequency.value = 22; low.type = 'lowpass'; low.frequency.value = 130; gain.gain.value = 0;
    osc.connect(low); low.connect(gain); gain.connect(CH.may); osc.start(); motor = { osc, low, gain };
    murmur = AC.createGain(); murmur.gain.value = 0; murmur.connect(CH.pho);
    // Tiếng phố thu thật ở Phú Quốc (Martin Lauer, radio aporee, phạm vi công cộng); đoạn lặp dài 16.4 giây, tệp dư hai đầu cho khỏi vấp
    fetch('pho.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))).then(b => {
      const s = AC.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .2; s.loopEnd = 16.6; s.connect(murmur); s.start(0, .2); street = true;
    }).catch(() => {});                                          // không tải được thì chỉ thiếu tiếng nền
    fetch('rao.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))).then(b => { raos = b; }).catch(() => {});
    fetch('ngu.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))).then(b => { sleeps = b; }).catch(() => {}); // lỗi thì cảnh ngủ im lặng
    fetch('ngap.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))).then(b => { yawns = b; }).catch(() => {}); // lỗi thì dùng tiếng ngáp tổng hợp
    fetch('va.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))).then(b => { hits = b; }).catch(() => {}); // lỗi thì dùng tiếng va tổng hợp
    fetch('coi.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))).then(b => { honks = b; }).catch(() => {}); // lỗi thì dùng còi tổng hợp
  }
  if (AC.state !== 'running' && !document.hidden) { const s = AC.createBufferSource(); s.buffer = AC.createBuffer(1, 1, AC.sampleRate); s.connect(AC.destination); s.start(); AC.resume(); } // iOS: phát một mẩu im lặng ngay trong cú chạm thì loa mới mở
}
function fade(node, at, dur, vol) {
  const e = AC.createGain(); e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(vol, at + .015); e.gain.exponentialRampToValueAtTime(.001, at + dur);
  node.connect(e); e.connect(BUS || OUT); node.start(at); node.stop(at + dur + .02);
}
function tone(type, f, to, wait, dur, vol) {
  const o = AC.createOscillator(), at = AC.currentTime + wait; o.type = type;
  o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(to, at + dur); fade(o, at, dur, vol);
}
function hiss(cut, wait, dur, vol) {
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), at = AC.currentTime + wait; s.buffer = HISS; s.loop = true; f.type = 'lowpass';
  f.frequency.setValueAtTime(cut, at); f.frequency.exponentialRampToValueAtTime(120, at + dur);
  s.connect(f); const o = { connect: n => f.connect(n), start: t => s.start(t), stop: t => s.stop(t) }; fade(o, at, dur, vol);
}
const notes = (type, list, gap, vol) => list.forEach((f, i) => tone(type, f, f, i * gap, gap * 1.8, vol));

const beep = (f, wait, dur, vol) => { tone('triangle', f, f * .98, wait, dur, vol); tone('triangle', f * 1.26, f * 1.24, wait, dur, vol * .7); };
const HORNS = [330, 370, 415, 294];                               // mỗi xe một giọng còi
const SOUND = {
  click: () => tone('sine', 420, 330, 0, .06, .1),
  start: () => { tone('triangle', 70, 130, 0, .5, .2); tone('triangle', 130, 60, .45, .4, .16); },
  pick: () => notes('sine', [392, 587], .1, .16),
  good: () => notes('sine', [392, 494, 587, 784], .09, .13),
  okay: () => notes('sine', [440, 523], .12, .15),
  bad: () => notes('triangle', [294, 247, 196], .16, .16),
  late: () => notes('sine', [523, 523], .15, .13),
  yawn: nu => {
    if (yawns) return clip(NGAP[Math.random() * 2 | 0], 0, .55, yawns, (nu ? 1 : .76) * (.96 + Math.random() * .08)); // nam thì phát chậm lại cho giọng trầm                                                  // ngáp: giọng trượt lên rồi thả dài xuống, miệng mở ra khép lại, kèm hơi thở
    const at = AC.currentTime, o = AC.createOscillator(), e = AC.createGain(), k = nu ? 1.7 : 1;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(120 * k, at); o.frequency.linearRampToValueAtTime(210 * k, at + .5); o.frequency.exponentialRampToValueAtTime(88 * k, at + 1.9);
    e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(.5, at + .45); e.gain.linearRampToValueAtTime(.32, at + 1.1); e.gain.linearRampToValueAtTime(0, at + 1.95); e.connect(BUS || OUT);
    for (const [a, b, c, v] of [[420, 820, 380, 1], [900, 1250, 750, .45]]) { const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 5; f.frequency.setValueAtTime(a, at); f.frequency.linearRampToValueAtTime(b, at + .7); f.frequency.linearRampToValueAtTime(c, at + 1.9); const g = AC.createGain(); g.gain.value = v; o.connect(f); f.connect(g); g.connect(e); }
    o.start(at); o.stop(at + 2); hiss(1500, .5, 1.5, .1);
  },
  snore: nu => { if (sleeps) snoring = clip(NGU.ngay, .3, .6, sleeps, nu ? 1.18 : 1); },
  alarm: () => { try { snoring?.stop(); } catch {} snoring = null; for (const t of [0, .6, 1.2]) for (const i of [0, 1, 2]) tone('square', 1320, 1320, t + i * .11, .07, .05); }, // dậy trưa, chiều, tối: chuông báo thức điện thoại
  rooster: () => { try { snoring?.stop(); } catch {} snoring = null; if (sleeps) clip(NGU.ga, .5, .5, sleeps); },
  gasp: () => tone('sine', 280, 560, 0, .28, .2),
  whistle: () => { if (honks) { clip(TUYT, 0, .4); clip(TUYT, .62, .4); return; } for (let i = 0; i < 12; i++) { const f = i % 2 ? 1050 : 1180; tone('sine', f, f, (i < 3 ? 0 : .08) + i * .045, .07, .08); } }, // còi có bi: hai cao độ rung xen nhau
  brake: () => { if (hits) clip(VA.phanh, 0, .3, hits); },
  crash: who => { if (hits) { clip(VA[who === 'oto' ? 'oto' : 'xe'], 0, who === 'cho' || who === 'meo' ? .22 : .75, hits); if (who === 'cho' || who === 'meo') clip(VA[who], .3, who === 'meo' ? 0.72 : .9, hits); return; } // con vật kêu sau cú va một nhịp để không bị chìm
    hiss(1600, 0, .45, .5); tone('sine', 120, 38, 0, .3, .5); notes('sine', [740, 590, 440], .08, .06); },
  fine: () => { tone('sine', 110, 50, 0, .18, .45); hiss(700, 0, .1, .2); notes('triangle', [262, 196], .18, .12); },
  horn: (b = 0) => {                                             // b < 0: ô tô
    if (honks) return clip(HONK[b < 0 ? 2 + (Math.random() * 2 | 0) : Math.random() * 2 | 0], 0, BUS === FAR ? .45 : .3);
    b = Math.abs(b); const f = HORNS[b % 4]; if (b % 3) { beep(f, 0, .16, .11); beep(f, .22, .2, .11); } else beep(f, 0, .5, .1); },
};
// Tiếng phố Việt Nam ở xa, lâu lâu một tiếng, vang từ trái hoặc phải
const STREET = [
  () => { for (const t of [0, .16, .5, .66, .82]) { tone('sine', 820, 760, t, .07, .16); tone('triangle', 1240, 1180, t, .04, .06); } },   // hủ tiếu gõ: lóc cóc
  () => notes('sine', [784, 659, 784, 880, 784, 659, 587, 659], .24, .13),                                                             // xe kem dạo (giai điệu tự đặt)
  () => { for (const t of [0, .13, .26, .7, .83]) { tone('sine', 1050, 1050, t, .3, .14); } },                                              // chuông xe đạp leng keng
  () => raos && clip(RAO[Math.random() * RAO.length | 0], 0, .13, raos),                                           // người rao hàng rong, vọng từ xa
  () => SOUND.horn(1 + Math.random() * 7 | 0), () => { SOUND.horn(-1); SOUND.horn(2); },                                                     // còi xe đằng xa
  () => { tone('sawtooth', 45, 70, 0, 1.2, .2); tone('sawtooth', 70, 40, 1.1, 1.4, .18); },                                                 // xe máy chạy ngang phố bên
  () => { for (const t of [0, .22]) tone('triangle', 420, 260, t, .13, .16); },                                                            // chó sủa
];
let nextStreet = 0, street = false;
// 'start' được xếp trước cả khi tiếng chưa kịp mở, vì nó rơi đúng vào lần chạm đầu
function snd(name, who) { if (AC && !mute && (AC.state === 'running' || name === 'start')) { BUS = CH[NHOM[name] || 'bao']; SOUND[name](who); BUS = null; } }
function engine(v) {
  if (!motor) return;
  const t = AC.currentTime, on = v >= 0, thu = peek && t < peek.t ? peek.k : ''; if (thu === 'may') v = 5; // đang nghe thử lúc tạm dừng
  motor.gain.gain.setTargetAtTime(on || thu === 'may' ? .11 + v * .007 : 0, t, .1); murmur.gain.setTargetAtTime(on || thu === 'pho' ? .55 : 0, t, .12);
  if (v >= 0) { motor.osc.frequency.setTargetAtTime(22 + v * 3, t, .15); motor.low.frequency.setTargetAtTime(110 + v * 11, t, .15); }
  if (on && !mute && t > nextStreet && AC.state === 'running') {
    if (nextStreet) { FAR.pan.value = Math.random() * 1.6 - .8; BUS = FAR; STREET[Math.random() * STREET.length | 0](); BUS = null; }
    nextStreet = t + 4 + Math.random() * 6;
  }
}
function setMute(m) {
  mute = m; if (OUT) OUT.gain.setTargetAtTime(loud(), AC.currentTime, .02);
  document.getElementById('sound').textContent = 'Âm thanh: ' + (m ? 'tắt' : 'bật');
  try { localStorage.setItem('vongpho-tatieng', m ? '1' : '0'); } catch {}
}
// Safari iOS không nhận pointerup để mở tiếng, chỉ nhận touchend và click; lúc lái chỉ kéo rồi nhấc tay nên phải nghe touchend
for (const t of ['touchend', 'pointerup', 'keydown']) addEventListener(t, audioOn, true);
addEventListener('click', e => { audioOn(); if (e.target.closest('button')) snd('click'); }, true);
document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); }); // rời trang thì im
for (const k in KENH) {
  const l = document.createElement('label'), i = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 150, step: 5, value: vol[k] }), o = document.createElement('output');
  i.dataset.k = k; o.textContent = vol[k] + '%'; l.append(KENH[k], o, i); document.getElementById('channels').append(l);
  i.oninput = () => {
    vol[k] = +i.value; o.textContent = vol[k] + '%'; try { localStorage.setItem('vongpho-amluong', JSON.stringify(vol)); } catch {}
    if (AC) (k === 'tong' ? OUT : CH[k]).gain.setTargetAtTime(k === 'tong' ? loud() : vol[k] / 100, AC.currentTime, .02);
    if (AC && (k === 'may' || k === 'pho')) peek = { k, t: AC.currentTime + 1.2 };
  };
  i.onchange = () => { const s = { tong: 'okay', coi: 'horn', va: 'crash', bao: 'good' }[k]; if (s) snd(s, k === 'coi' ? 1 : undefined); }; // thả tay thì nghe thử
}
document.getElementById('sound').onclick = () => setMute(!mute); setMute(mute);
