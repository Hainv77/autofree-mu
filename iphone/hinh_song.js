// Man hinh song cua gia lap / may tinh tren trinh duyet. Giao thuc: man_hinh.rs, Duong.java, KhungLd.java. Trinh duyet khong gui UDP duoc nen chi di qua tram.
import { hex, ngau } from "./ma_hoa.js";
const AAD = new TextEncoder().encode("hinh"), CHO = [5000, 8000, 15000, 30000], ngu = (n) => new Promise((r) => setTimeout(r, n));
const nonce = (ben, so) => { const b = new Uint8Array(12), v = new DataView(b.buffer); v.setUint32(0, ben); v.setBigUint64(4, BigInt(so)); return b; };
const thuat = (ben, so) => ({ name: "AES-GCM", iv: nonce(ben, so), additionalData: AAD, tagLength: 128 });
export async function dongGoi(k, ben, so, b) { const c = new Uint8Array(await crypto.subtle.encrypt(thuat(ben, so), k, b)), r = new Uint8Array(8 + c.length); new DataView(r.buffer).setBigUint64(0, BigInt(so)); r.set(c, 8); return r; }
export async function moGoi(k, ben, g) { if (g.length < 25) throw new Error("goi ngan"); return new Uint8Array(await crypto.subtle.decrypt(thuat(ben, Number(new DataView(g.buffer, g.byteOffset).getBigUint64(0))), k, g.subarray(8))); }

/** Tach mot tin thanh cac khung H.264: [dau, cuoi, co hinh, la khung goc]. Khop KhungLd.khung. */
export function tachKhung(b, tu = 0) {
  const v = []; for (let i = tu; i + 3 < b.length; i++) if (b[i] === 0 && b[i + 1] === 0 && b[i + 2] === 1) { v.push(i); i += 2; }
  const r = []; let dau = tu, hinh = false, goc = false;
  for (const p of v) {
    const t = b[p + 3] & 31, d = p > tu && b[p - 1] === 0 ? p - 1 : p, h = t === 1 || t === 5, moi = !h || p + 4 >= b.length || (b[p + 4] & 128) !== 0;
    if (hinh && moi) { r.push([dau, d, true, goc]); dau = d; hinh = goc = false; } hinh ||= h; goc ||= t === 5;
  }
  r.push([dau, b.length, hinh, goc]); return r;
}
/** Chuoi codec lay tu SPS, vd avc1.42C01F; "" = khong co SPS. */
export function codec(b) { for (let i = 0; i + 6 < b.length; i++) if (b[i] === 0 && b[i + 1] === 0 && b[i + 2] === 1 && (b[i + 3] & 31) === 7) return "avc1." + hex(b.subarray(i + 4, i + 7)); return ""; }
const ghep = (a, b) => { const r = new Uint8Array(a.length + b.length); r.set(a); r.set(b, a.length); return r; };
export const so16 = (...x) => x.flatMap((n) => [(n >> 8) & 255, n & 255]);

/** su kien: bao(chu) "" = co hinh; co(rong, cao); tin(loai) khi kha nang doi; tep(da nhan, xong). */
export class HinhSong {
  constructor({ mt, ma, nv = "", ld, ve, bao, co, doi = () => {}, ten = "iPhone" }) {
    Object.assign(this, { mt, ma, nv, ld, ve, bao, co, doi, ten, net: 1, hong: 0, daNoi: false, tat: false, dungCu: 0, biet: false, choDoi: 0, dongBo: [], tepNhan: 0, tepXong: null, khungVe: 0 }); this.chay();
  }
  get may() { return this.ld <= 0; }
  async chay() {
    if (!("VideoDecoder" in globalThis)) return this.bao("Cần iOS 16.4 trở lên để xem màn hình.", true);
    while (!this.tat) {
      const luc = Date.now(); let loi = "Mất kết nối.", het = false;
      try { await this.mot(); } catch (e) { if (this.tat) return; het = !!e.dung; loi = e.dung ? e.message : this.daNoi ? "Mất kết nối tới máy tính, mạng có thể đang chập chờn." : "Máy tính không trả lời. App máy tính cần đang mở và là bản mới nhất."; console.info("man hinh:", e.message); }
      this.don(); if (this.tat) return; if (Date.now() - luc > 60000) this.hong = 0; this.hong++;
      if (het || this.hong > (this.daNoi ? 10 : 3)) { this.nghi = true; return this.bao(loi + "\nChạm vào đây để nối lại.", true); }
      if (this.daNoi) this.bao("Mất kết nối, đang nối lại…"); await ngu(this.daNoi ? Math.min(1000 * this.hong, 3000) : 200);
    }
  }
  noiLai() { if (!this.nghi || this.tat) return; this.nghi = false; this.hong = 0; this.bao("Đang nối…"); this.chay(); }
  dong() { this.tat = true; this.don(); }
  don() {
    clearInterval(this.nhip); clearTimeout(this.hen); this.hen = 0; const w = this.ws; this.ws = null; this.san = false; this.biet = false; this.dungCu = 0; this.choDoi = 0; this.hang = []; try { w?.close(); } catch { /* da dong */ } this.ngat?.(new Error("dong")); this.ngat = null;
    const g = this.giai; this.giai = null; if (g && g.state !== "closed") try { g.close(); } catch { /* da dong */ } this.doi();
  }
  async mot() {
    const p = hex(ngau(32)), kb = ngau(32), cho = CHO[Math.min(this.hong, 3)], ld = this.ld; this.khoa = await crypto.subtle.importKey("raw", kb, "AES-GCM", false, ["encrypt", "decrypt"]);
    Object.assign(this, { so: 0, soTo: 0, nhan: 0, nhanBao: -1, nhanLuc: 0, hoi: 0, hoiLuc: Date.now(), coDo: false, moDau: new Uint8Array(0), hang: [], coGoc: false, daRa: false, gui0: Promise.resolve(), loiMay: "" });
    await new Promise((xong, hong) => {
      this.ngat = hong; const w = (this.ws = new WebSocket(`${this.mt.tram.replace(/^http/, "ws")}/v1/${p}/hinh/dt`)); w.binaryType = "arraybuffer"; let day = Promise.resolve();
      const han = setTimeout(() => hong(new Error("may tinh khong tra loi")), cho + 4000);
      w.onopen = () => this.mt.lenh(this.ma, { l: "hinh", p, k: hex(kb), ...(ld <= 0 ? { may: 1 - ld } : { ld }), ...(this.nv ? { nv: this.nv } : {}) }).catch(hong);
      w.onerror = () => hong(new Error("loi tram")); w.onclose = (e) => day.finally(() => hong(new Error("dut " + e.code)));
      w.onmessage = (e) => {
        if (this.ws !== w) return;
        if (typeof e.data === "string") { if (e.data === "2") { clearTimeout(han); this.san = this.daNoi = true; this.gui([5, this.net]); this.gui([15, ...new TextEncoder().encode(this.ten)]); this.nhip = setInterval(() => this.nhipGui(hong), 100); this.doi(); } return; }
        const g = new Uint8Array(e.data), b = moGoi(this.khoa, 0, g).catch(() => null); // giai song song, xu ly dung thu tu
        day = day.then(async () => { const x = await b, n = Number(new DataView(g.buffer).getBigUint64(0)); if (!x?.length || n <= this.soTo || this.ws !== w) return; this.soTo = n; this.tin(x, xong, hong); }).catch(hong);
      };
    }).finally(() => { this.ngat = null; });
    if (this.loiMay) throw Object.assign(new Error(this.loiMay), { dung: true });
  }
  gui(b) { const w = this.ws; if (!this.san || !w) return false; const so = ++this.so, g = dongGoi(this.khoa, 1, so, Uint8Array.from(b)); this.gui0 = this.gui0.then(async () => { const x = await g; if (this.ws === w && w.readyState === 1) w.send(x); }).catch(() => {}); return true; }
  lenh(...b) { return !this.choDoi && this.gui(b); }
  guiSo(loai, n) { const b = new Uint8Array(9); b[0] = loai; new DataView(b.buffer).setBigUint64(1, BigInt(n)); this.gui(b); }
  nhipGui(hong) {
    const g = Date.now(); if (this.nhan !== this.nhanBao && g - this.nhanLuc >= 200 || g - this.nhanLuc >= 1000) { this.nhanBao = this.nhan; this.nhanLuc = g; this.guiSo(1, this.nhan); }
    if (!this.hoi && g - this.hoiLuc > 2000) { this.hoi = this.hoiLuc = g; this.guiSo(16, g); } else if (this.hoi && this.coDo && g - this.hoi > 8000 * Math.min(this.hong + 1, 4)) return hong(new Error("tre qua"));
    if (this.choDoi && g - this.lucDoi > 3000) hong(new Error("khong doi duoc gia lap"));
  }
  /** Chuyen sang gia lap khac cung may tinh ngay trong phien. false = phai mo phien moi. */
  sang(ld, nv) { if (!this.biet || ld <= 0 || this.may) return false; this.ld = ld; this.nv = nv; this.choDoi = ld; this.lucDoi = Date.now(); this.dongBo = []; this.gui([8, ...so16(ld)]); this.bao("Đang chuyển…"); this.doi(); return true; }
  datNet(n) { this.net = n; this.gui([5, n]); }
  datDongBo(l) { this.dongBo = l; this.gui([10, ...so16(...l)]); this.doi(); }
  tre() { return this.hoi ? Math.max(Date.now() - this.hoi, this.treCu ?? 0) : this.treCu ?? 0; }
  tin(b, xong, hong) {
    const v = new DataView(b.buffer, b.byteOffset), t = b[0];
    if (t === 8 && b.length === 3) { const s = v.getUint16(1); this.biet = true; if (s === 0xffff) return hong(new Error("khong co gia lap do")); if (s && s === this.choDoi) this.choDoi = 0; this.doi(); }
    else if (t === 9) { this.dungCu = b[1] || 1; if (this.dongBo.length) this.datDongBo(this.dongBo); this.doi(); }
    else if (t === 12 && b.length > 1) { if (b[1] === 1 && b.length === 6) this.tepNhan = Math.max(this.tepNhan, v.getUint32(2)); else if (b[1] === 2) this.tepXong = new TextDecoder().decode(b.subarray(2)); }
    else if (t === 1 && (b.length === 5 || b.length === 13)) { if (b.length === 13) this.nhan = Number(v.getBigUint64(5)); if (this.choDoi) return; this.moGiai(v.getUint16(1), v.getUint16(3)); }
    else if (t === 2) { this.nhan += b.length - 1; if (!this.choDoi) for (const [d, c, hinh, goc] of tachKhung(b, 1)) this.nap(b.subarray(d, c), hinh, goc); }
    else if (t === 16 && b.length === 9) { this.coDo = true; if (Number(v.getBigUint64(1)) === this.hoi) { this.treCu = Date.now() - this.hoi; this.hoi = 0; this.doi(); } }
    else if (t === 3) { this.loiMay = new TextDecoder().decode(b.subarray(1)); xong(); }
    else if (t === 13 && b.length > 3) this.nhan += b.length - 3; else if (t === 14) this.nhan += b.length - 1;
  }
  moGiai(r, c) {
    const cu = this.giai; if (cu && cu.state !== "closed") cu.close(); this.moDau = new Uint8Array(0); this.hang = []; this.coGoc = this.daRa = false; this.co(r, c);
    const g = (this.giai = new VideoDecoder({ output: (f) => { if (this.giai !== g) return f.close(); this.ve(f); f.close(); this.khungVe++; if (!this.daRa) { this.daRa = true; this.bao(""); this.gui([7, ...new TextEncoder().encode("trình duyệt ra hình")]); } }, error: (e) => { if (this.giai === g) { console.info("giai hinh:", e.message); this.ngat?.(e); } } }));
  }
  /** SPS/PPS toi rieng thi ghep vao khung goc ngay sau. */
  nap(k, hinh, goc) {
    if (!hinh && this.moDau.length + k.length < 4096) { this.moDau = ghep(this.moDau, k); return; }
    if (this.moDau.length) { k = ghep(this.moDau, k); this.moDau = new Uint8Array(0); } this.hang.push([k.slice(), goc]); this.bom();
  }
  /** Qua tram khung toi tung cum: dua vao bo giai deu tung khung cho muot, don nhieu thi di nhanh. */
  bom() {
    if (this.hen || !this.hang?.length) return; const g = performance.now(), n = this.hang.length, buoc = n > 12 ? 0 : n > 4 ? 24 : 36, nghi = (this.luc ?? 0) + buoc - g; if (nghi > 2) { this.hen = setTimeout(() => { this.hen = 0; this.bom(); }, nghi); return; }
    this.luc = g - (this.luc ?? 0) > buoc + 40 ? g : Math.min(g, this.luc + buoc); const d = this.giai, [k, goc] = this.hang.shift();
    if (d && d.state !== "closed") {
      if (goc) { const c = codec(k); if (c && (d.state === "unconfigured" || c !== this.codec)) { this.codec = c; d.configure({ codec: c, optimizeForLatency: true }); } this.coGoc = d.state === "configured"; }
      if (this.coGoc) d.decode(new EncodedVideoChunk({ type: goc ? "key" : "delta", timestamp: Math.round(g * 1000), data: k }));
    }
    if (this.hang.length) this.bom();
  }
  async guiTep(f, bao) {
    if (!f.size) return "Tệp trống."; if (f.size > 100 << 20) return "Tệp quá 100 MB."; if (!this.dungCu) return "Chưa nối được giả lập."; const ld = this.ld, v = new Uint8Array(4), ghi = (n) => { new DataView(v.buffer).setUint32(0, n); return [...v]; };
    this.tepNhan = 0; this.tepXong = null; this.lenh(12, 0, ...ghi(f.size), ...new TextEncoder().encode(f.name)); let da = 0, cu = 0, luc = Date.now();
    while (this.tepXong === null) {
      if (this.ld !== ld || this.tat) return "Đã dừng tải lên."; if (!this.san) return "Mất kết nối, chưa tải xong."; if (this.tepNhan !== cu) { cu = this.tepNhan; luc = Date.now(); bao(Math.floor(cu * 100 / f.size)); } if (Date.now() - luc > 30000) return "Máy tính không nhận.";
      if (da >= f.size || da - this.tepNhan > 128 << 10) { await ngu(5); continue; } const b = new Uint8Array(await f.slice(da, da + 24000).arrayBuffer()); this.lenh(12, 1, ...ghi(da), ...b); da += b.length;
    }
    return this.tepXong;
  }
}
