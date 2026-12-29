// Chinh cai dat auto cua gia lap tren may tinh. Chuyen tu MayTinh.java, cung giao thuc voi dong_bo.rs.
// Moi ma noi la mot phong tren tram va chi chinh duoc mot nhan vat. Kho: "o" {may, mas, moi, cua, chon}, "hang" {t, q, g}, "nv.<id>" cai dat may tinh gui, "lenh.<id>" lop sua dang cho.
import { phong, dong, mo, hex, ngau, chuanMa } from "./ma_hoa.js";
const NHIP = 3000, HOI_LAI = 240000, HAN_MA = 330000;
class Loi extends Error {}

export class MayTinh {
  /** ve: ve lai man hinh; doiViec: chi doi dong "dang lam gi". */
  constructor({ kho, tram, ve, doiViec = () => {}, doiAnh = () => {}, tai = (u, o) => fetch(u, o) }) {
    Object.assign(this, { kho, tram, ve, doiViec, doiAnh, tai, phong: new Map(), ds: [], pc: false, daNoi: false, loi: "", dot: null, bay: new WeakSet(), goiDay: null, ngoai: [], anh: new Map(), xemAnh: false, cdCho: {} });
    this.o = { may: "", mas: [], moi: {}, cua: {}, chon: [], ...kho.doc("o", {}) }; this.hang = { t: 0, q: [], g: {}, ...kho.doc("hang", {}) };
  }
  luu() { this.kho.ghi("o", this.o); }
  luuHang() { this.kho.ghi("hang", this.hang); }

  // ---------- ma ----------
  dsMa() { return [...this.o.mas]; }
  tenMa(ma) { const x = this.phong.get(ma)?.ds[0]; return x ? x.ten : `Mã ${ma.slice(0, 4)}…, chưa vào game`; }
  /** Tra ve loi, "" = duoc. */
  ghep(s) {
    s = chuanMa(s); if (!s) return "Mã gồm 20 chữ và số, hãy copy lại.";
    if (this.o.mas.includes(s)) return "Mã này đã nhập rồi."; if (this.o.mas.length >= 20) return "Đã đủ 20 mã, hãy xóa bớt.";
    // ma chua noi duoc lan nao ma da qua 5 phut thi khong bao gio dung duoc nua
    for (const [k, t] of Object.entries(this.o.moi)) if (Date.now() - t > HAN_MA) { this.o.mas = this.o.mas.filter((x) => x !== k); delete this.o.moi[k]; }
    this.o.moi[s] = Date.now(); this.o.mas.push(s); this.dung(); try { this.luu(); return ""; } catch (e) { this.o.mas.pop(); delete this.o.moi[s]; return "Chưa lưu được mã: " + e.message; }
  }
  xoaMa(ma) { this.dung(); delete this.o.moi[ma]; this.o.mas = this.o.mas.filter((x) => x !== ma); this.luu(); this.batDau(); this.coMa(); }
  coMa() {
    if (!this.o.may) this.o.may = hex(ngau(8));
    const can = this.o.mas; for (const k of [...this.phong.keys()]) if (!can.includes(k)) this.phong.delete(k);
    for (const ma of can) if (!this.phong.has(ma)) this.phong.set(ma, { ma, ds: [], pc: false, noi: false, daChon: false, loi: "", vDs: 0, hoi: 0, luc: 0, hong: 0, khac: false, ngoai: [], may: [], soAnh: 0, vAnh: [], xinAnh: 0 });
    for (const nv of new Set([...this.o.chon, ...Object.keys(this.o.cua)])) if (!can.includes(this.o.cua[nv])) this.boNv(nv);
    this.luu(); this.tong(); return can.length > 0;
  }
  boNv(nv) {
    delete this.o.cua[nv]; this.o.chon = this.o.chon.filter((x) => x !== nv); this.kho.xoa("nv." + nv); this.kho.xoa("lenh." + nv);
    for (const x of this.hang.q) x.nv = x.nv.filter((n) => n !== nv); this.hang.q = this.hang.q.filter((x) => x.nv.length); delete this.hang.g[nv]; this.luuHang();
  }
  /** Gop cac phong thanh mot danh sach. Nhan vat doi sang LD khac thi lay LD dang mo, khong lay dong cu. */
  tong() {
    const r = new Map(); let doi = false;
    for (const p of this.phong.values()) for (const x of p.ds) { const cu = r.get(x.nv); if (cu && (!cu.vang || x.vang)) continue; r.set(x.nv, x); if (this.o.cua[x.nv] !== p.ma) { this.o.cua[x.nv] = p.ma; doi = true; } }
    this.ds = [...r.values()]; if (doi) this.luu(); this.ngoai = [...this.phong.values()].filter((p) => p.pc).flatMap((p) => p.ngoai);
    const p = this.phong.get(this.o.cua[this.o.chon[0]]);
    if (p) { this.pc = p.pc; this.daNoi = p.noi; this.loi = p.loi; return; }
    const a = [...this.phong.values()]; this.pc = a.some((x) => x.pc); this.daNoi = a.some((x) => x.noi); this.loi = this.daNoi && a.length > 1 ? "" : a.find((x) => x.loi)?.loi ?? "";
  }

  // ---------- nhan vat dang chon: cai dau la cai dang xem ----------
  chon() { return [...this.o.chon]; }
  doiChon(nv) { this.o.chon = this.o.chon.includes(nv) ? this.o.chon.filter((x) => x !== nv) : [...this.o.chon, nv]; this.luu(); this.tong(); this.danhThuc(); }
  chonMot(nv) { this.o.chon = [nv]; this.luu(); this.tong(); this.danhThuc(); }
  ld(nv) { return this.ds.find((x) => x.nv === nv) ?? null; }
  coCaiDat(nv) { return this.kho.doc("nv." + nv) !== null; }
  choGui() { return this.hang.q.length; }
  viec(nv) { const x = this.ld(nv); if (!x || !this.pc || x.vang) return ""; const v = x.viec ?? "", n = x.noi ?? ""; return v && n ? v + "\n" + n : v; }
  /** Mo bang chon: bo LD da thoat (tru LD dang chon), xep lai theo so. */
  donDs() { for (const p of this.phong.values()) p.ds = p.ds.filter((x) => !x.vang || this.o.chon.includes(x.nv)).sort((a, b) => a.ld - b.ld); this.tong(); }
  /** Nguoi dung vua sua: xep hang gui toi moi nhan vat dang chon. doi = muc vua doi, "*" = thu tu. */
  them(ov, tt, doi) {
    const nv = this.chon(); if (!nv.length) return; let x = this.hang.q.at(-1);
    if (!x || x.cd || this.bay.has(x) || x.dau !== nv[0] || x.nv.join() !== nv.join()) { x = { nv, dau: nv[0], ov: {} }; this.hang.q.push(x); }
    Object.assign(x.ov, ov);
    if (tt) { if (doi == null || (x.tt && !x.dh)) delete x.dh; else { x.dh ??= []; if (!x.dh.includes(doi)) x.dh.push(doi); } x.tt = structuredClone(tt); }
    this.luuHang(); this.danhThuc();
  }

  // ---------- gia lap: che do, viec, anh nho ----------
  /** Che do dang hien: lenh vua gui duoc hien ngay, toi khi may tinh bao lai hoac qua 40 giay. */
  cheDo(nv) { const c = this.cdCho[nv], x = this.ld(nv); if (c && x?.cd !== c.cd && Date.now() - c.t < 40000) return c.cd; delete this.cdCho[nv]; return x?.cd ?? ""; }
  datCheDo(cd) {
    const nv = this.chon(); if (!nv.length) return; for (const n of nv) this.cdCho[n] = { cd, t: Date.now() };
    this.hang.q.push({ nv, dau: nv[0], ov: {}, cd }); this.luuHang(); this.danhThuc();
  }
  /** Moi gia lap mot dong {ld, nv, ten, chu, loai: 0 dang choi | 1 co su co | 2 tat hoac chua vao, tat, cu, sc}. */
  dsMay() {
    const r = new Map(), ng = new Map(this.ngoai.map((x) => [x.ld, x])), them = (g, x = {}) => r.set(g.ld, { ld: g.ld, nv: x.nv ?? g.nv ?? "", ten: x.ten ?? g.ten ?? "", chu: g.tt ?? "", loai: g.xau === 1 ? 1 : 2, tat: g.tat === 1, sc: g.sc ?? [] });
    for (const x of this.ds) {
      if (r.has(x.ld)) continue; const g = ng.get(x.ld), cd = this.cheDo(x.nv);
      if (this.pc && x.vang && g) them(g, x); else r.set(x.ld, { ld: x.ld, nv: x.nv, ten: x.ten, sc: x.sc ?? [], tat: false, cu: !("spk" in x), loai: !this.pc ? 2 : x.vang ? 1 : 0, chu: !this.pc ? "Máy tính tắt" : x.vang ? "Ngoài game" : cd === "tat" ? "Đã tắt auto" : x.viec || (cd === "smartpk" ? "SmartPK" : "Trong game") });
    }
    for (const g of ng.values()) if (!r.has(g.ld)) them(g);
    for (const p of this.phong.values()) if (p.pc) for (const ld of p.may) if (!r.has(ld)) r.set(ld, { ld, nv: "", ten: "", chu: "Chưa vào game", loai: 2, tat: false, cu: true, sc: [] });
    const h = (x) => [1, 0, 2][x.loai]; return [...r.values()].sort((a, b) => h(a) - h(b) || a.ld - b.ld);
  }
  /** v = game (mo lai game) | ld (khoi dong lai, hoac bat gia lap dang tat). Tra loi, "" = da gui. */
  async viecLd(x, v) {
    const p = this.phong.get(this.o.cua[x.nv]) ?? [...this.phong.values()].find((q) => q.pc && [...q.ds, ...q.ngoai].some((y) => y.ld === x.ld)); if (!p?.pc) return "Chưa thấy máy tính.";
    try { await this.lenh(p.ma, { l: "viec", v, ...(x.nv ? { nv: x.nv } : { ld: x.ld }) }); return ""; } catch (e) { return e instanceof Loi ? e.message : "Không có mạng, hãy thử lại."; }
  }
  /** Xin anh 40 giay mot lan, chi khi dang xem danh sach gia lap. */
  async layAnh(p, con) {
    const gio = Date.now(); if (gio - p.xinAnh > 40000) { p.xinAnh = gio; await this.lenh(p.ma, { l: "anh" }); } if (gio - p.xinAnh > 25000) return;
    for (let i = 0; i < Math.min(10, p.soAnh) && con(); i++) {
      const r = await this.lay(p.ma, "c" + (90 + i), p.vAnh[i] ?? 0); if (!r.d) continue; const d = JSON.parse(await mo(p.ma, "o:c" + (90 + i), r.d)); p.vAnh[i] = r.v;
      for (const [ld, a] of Object.entries(d.a ?? {})) if (/^\d+$/.test(ld) && typeof a === "string" && /^[A-Za-z0-9+/=\s]+$/.test(a)) this.anh.set(+ld, "data:image/jpeg;base64," + a); this.doiAnh();
    }
  }

  // ---------- vong noi ----------
  batDau() { if (!this.coMa() || this.dot) return; const dot = (this.dot = new AbortController()); this.chay(dot); }
  dung() { const d = this.dot; this.dot = null; d?.abort(); this.danhThuc(); }
  danhThuc() { const f = this.goiDay; this.goiDay = null; f?.(); }
  cho(ms) { return new Promise((r) => { const t = setTimeout(r, ms); this.goiDay = () => { clearTimeout(t); r(); }; }); }
  khung() { return JSON.stringify([this.ds.map((x) => ({ ...x, viec: 0, noi: 0 })), this.pc, this.daNoi, this.loi, this.hang.q.length, this.ngoai, [...this.phong.values()].map((p) => p.may)]); }
  bao(viec) { const cu = this.khungCu ?? this.khung(); viec(); this.tong(); this.khungCu = this.khung(); if (cu !== this.khungCu) this.ve(); else this.doiViec(); }
  static giuCho(cu, moi) {
    const r = [], co = new Set(); for (const x of cu) if (!co.has(x.ld)) { co.add(x.ld); r.push(moi.find((y) => y.ld === x.ld) ?? { ...x, vang: true }); }
    for (const y of moi) if (!co.has(y.ld)) { co.add(y.ld); r.push(y); } return r;
  }
  hong(p, e) { p.hong = Math.min(p.hong + 1, 4); this.bao(() => { p.loi = e instanceof Loi ? e.message : e?.name === "OperationError" ? "Mã không khớp với máy tính, hãy copy lại." : "Không có mạng hoặc trạm không trả lời."; }); }
  async chay(dot) {
    const ph = [...this.phong.values()], con = () => this.dot === dot; let vC = 0, xemCu = "";
    for (const p of ph) p.luc = p.hoi = p.vDs = p.hong = p.xinAnh = 0;
    while (con()) {
      await this.gui(con); if (!con()) return;
      for (const p of ph) {
        const nv = this.o.chon[0] ?? "", chinh = this.o.cua[nv] === p.ma, gio = Date.now();
        if (gio - p.luc < (p.hong ? Math.min(NHIP << p.hong, 30000) : chinh || ph.length === 1 ? 0 : 10000)) continue; p.luc = gio;
        try {
          let r = await this.lay(p.ma, "ds", p.vDs), d = r.d ? JSON.parse(await mo(p.ma, "o:ds", r.d)) : null; if (!con()) return;
          if (d) p.vDs = r.v; p.hong = 0; const pc = !!r.pc;
          this.bao(() => {
            p.noi = true; p.pc = pc; if (d) { p.ngoai = Array.isArray(d.ngoai) ? d.ngoai.filter((x) => Number.isInteger(x?.ld)) : []; p.may = Array.isArray(d.may) ? d.may.filter(Number.isInteger) : []; p.soAnh = d.anh | 0; } if (d) p.khac = Object.keys(d.x ?? {}).length > 0 && !(this.o.may in d.x); // moi ma chi cho mot dien thoai
            if (d && Array.isArray(d.ds) && !p.khac) { p.ds = MayTinh.giuCho(p.ds, d.ds); this.tuChon(p); if (this.o.moi[p.ma]) { delete this.o.moi[p.ma]; this.luu(); } }
            p.loi = p.khac ? "Mã này đã dùng cho điện thoại khác, hãy lấy mã mới." : !pc && this.o.moi[p.ma] ? "Mã đã hết hạn hoặc app máy tính đang tắt. Mã chỉ dùng được trong 5 phút, hãy lấy mã mới." : "";
          });
          const xem = this.o.chon[0] ?? "", l = this.o.cua[xem] === p.ma ? this.ld(xem) : null, ld = l && !l.vang ? l.ld : 0, khoa = ld + "|" + xem, doi = ld > 0 && khoa !== xemCu;
          if (pc && !p.khac && (doi || !p.hoi || gio - p.hoi > HOI_LAI)) { // may tinh tat thi khong hoi, do day hang
            await this.lenh(p.ma, { l: "hoi" }); if (ld) { await this.lenh(p.ma, { l: "xem", ld: [ld] }); if (doi) vC = 0; xemCu = khoa; } if (!con()) return; p.hoi = gio;
          }
          if (ld) { r = await this.lay(p.ma, "c" + ld, vC); if (r.d) { d = JSON.parse(await mo(p.ma, "o:c" + ld, r.d)); if (!con()) return; vC = r.v; this.nhan(d); } }
          if (this.xemAnh && pc && !p.khac) await this.layAnh(p, con);
        } catch (e) { if (!con()) return; this.hong(p, e); }
        if (!con()) return;
      }
      await this.cho(this.hang.q.length && !ph.some((p) => p.hong) ? 700 : NHIP);
    }
  }
  tuChon(p) { if (p.daChon || !p.ds.length) return; p.daChon = true; if (!this.o.chon.length && p.ds.length === 1) { this.o.chon = [p.ds[0].nv]; this.luu(); } }
  /** May tinh vua dat lai cai dat cua LD dang xem. */
  nhan(d) {
    const nv = d.nv ?? ""; if (!/^\d+$/.test(nv) || !(nv in this.o.cua)) return;
    const con = this.hang.q.some((x) => x.nv.includes(nv)) || (this.hang.g[nv] ?? 0) > (d.x?.[this.o.may] ?? 0), s = { ov: d.ov ?? {}, order: d.tt ?? [] }; let doi = false;
    if (JSON.stringify(s) !== JSON.stringify(this.kho.doc("nv." + nv))) { this.kho.ghi("nv." + nv, s); doi = true; }
    if (!con && this.kho.doc("lenh." + nv)) { this.kho.xoa("lenh." + nv); doi = true; } // may tinh da nhan het: bo lop sua tam
    if (doi) this.ve();
  }

  // ---------- goi ----------
  /** Moi nhan vat mot goi, vao phong cua nhan vat do. Phong dang loi thi de lai, khong chan nhan vat khac. */
  async gui(con) {
    const chan = new Set();
    for (const x of [...this.hang.q]) {
      this.bay.add(x);
      try {
        for (const nv of [...x.nv]) {
          const p = this.phong.get(this.o.cua[nv]); if (p && (chan.has(nv) || !p.noi || p.hong || p.khac)) { chan.add(nv); continue; }
          const { dau, nv: _, ...l } = x; if (nv !== dau) l.ph = 1; // ph = 1: khong phai cai dang xem, chi nhan muc vua doi
          try { if (p) this.hang.g[nv] = await this.lenh(p.ma, { ...l, l: "dat", nv: [nv] }); } catch (e) { if (!con()) return; chan.add(nv); this.hong(p, e); continue; }
          x.nv = x.nv.filter((n) => n !== nv); if (!x.nv.length) this.hang.q = this.hang.q.filter((y) => y !== x); this.bao(() => this.luuHang()); if (!con()) return;
        }
      } finally { this.bay.delete(x); }
    }
  }
  async lenh(ma, l) { const t = Math.max(Date.now(), this.hang.t + 1); this.hang.t = t; this.luuHang(); await this.goi(ma, "gui", await dong(ma, "gui", JSON.stringify({ ...l, m: this.o.may, t }))); return t; }
  lay(ma, o, v) { return this.goi(ma, `o/${o}?v=${v}`); }
  async goi(ma, duong, than) {
    // text/plain: goi don gian, trinh duyet khong hoi truoc (OPTIONS)
    const c = new AbortController(), ngat = () => c.abort(), dot = this.dot?.signal, hen = setTimeout(ngat, 15000); dot?.addEventListener("abort", ngat);
    try { return await this.goi0(ma, duong, than, c.signal); } finally { clearTimeout(hen); dot?.removeEventListener("abort", ngat); }
  }
  async goi0(ma, duong, than, signal) {
    const k = await this.tai(`${this.tram}/v1/${await phong(ma)}/${duong}`, { method: than ? "POST" : "GET", body: than, headers: than ? { "Content-Type": "text/plain" } : undefined, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal });
    if (k.status === 507) throw new Loi("Máy tính tắt lâu, hàng chờ đã đầy. Hãy mở app máy tính."); if (k.status !== 200) throw new Loi(`Trạm báo lỗi ${k.status}, sẽ thử lại.`);
    return k.json();
  }
}
