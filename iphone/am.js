// App monitor: may tinh mo ta trang bang JSON, o day chi ve va gui lai thao tac. Chuyen tu AppMonitor.java, cung giao thuc voi am.rs / am_cc.rs.
// Gui: {l:"viec", v:"am", tr, q, gio, b?, gt?, o?, ds?}. Tra loi: o "c00" cua phong, {q, tr, gio, ban, the?, ten, phu, lui, muc, tick?, bao?, tep?}.
import { mo } from "./ma_hoa.js";
import { el } from "./ui.js";
const NHIP = 8000, HAN = 12000, TEP_TO = 112 * 1024;
const THE = new Set(["dong", "gat", "so", "chon", "tep", "chu"]), BIET = new Set([...THE, "nhom", "loc", "chips", "nhap", "tim", "nuts", "ld", "bang", "to"]);
const loai = (x) => x?.k ?? "", co = (x, k) => x?.[k] != null && String(x[k]) !== "", s_ = (v) => (v == null ? "" : String(v)), bamDuoc = (x) => co(x, "id") || co(x, "den");
const mau = (m, thuong = "") => (["xanh", "do", "cam", "lam", "tim", "mo"].includes(m) ? "m-" + m : thuong), ten = (x, n) => x.ds?.[n] ?? "Chọn";
/** Bo dau, y = i: khop TimKiem.chuan. */
export const chuan = (s) => s_(s).toLowerCase().normalize("NFD").replace(/\p{M}+/gu, "").replace(/đ/g, "d").replace(/y/g, "i").replace(/[^a-z0-9%+]+/g, " ").trim();
/** Hang nut toan kieu phu: cac nut nho nam ngay trong dong tren no. */
const nhoHet = (x) => Array.isArray(x?.ds) && x.ds.length > 0 && x.ds.every((y) => (y.kieu ?? "phu") === "phu");
const nut1 = (t, lop, k) => { const b = el("button", lop, t); b.type = "button"; b.addEventListener("click", (e) => { e.stopPropagation(); k(e); }); return b; };
/** Ca dong bam duoc, trong dong van co nut rieng. */
const bamDong = (d, nhan, k) => { d.classList.add("bam"); d.tabIndex = 0; d.setAttribute("role", "button"); if (nhan) d.setAttribute("aria-label", nhan); d.addEventListener("click", k); d.addEventListener("keydown", (e) => { if (e.target === d && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); k(e); } }); };
const kieuTep = (t) => ({ txt: "text/plain", log: "text/plain", csv: "text/csv", json: "application/json", zip: "application/zip" })[t.toLowerCase().split(".").pop()] ?? "application/octet-stream";
const tuB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), sangB64 = (b) => { let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };

export class AppMonitor {
  /** mt: MayTinh; ma: ma cua ca may tinh; goc: noi dat man nay (phu kin). ten: ten may; trang: "" = trang dau, "gl+" tao gia lap, "gl:5" cau hinh. khiDong: goi mot lan khi man dong. */
  constructor({ mt, ma, goc, ten: t = "", trang = "", khiDong = () => {} }) {
    const tt = mt.phong.get(ma)?.tt ?? {};
    Object.assign(this, { mt, ma, cha: goc, khiDong, tenMay: t || s_(tt.ten) || "Máy tính", ban: s_(tt.ban), trDau: trang, tr: trang || "ld", tenCho: trang === "gl+" ? "Tạo giả lập" : trang ? "Cấu hình giả lập" : "",
      trang: null, the: [["ld", "Giả lập"], ["cc", "Công cụ"], ["cd", "Cài đặt"], ["nk", "Nhật ký"]], nho: new Map(), chaO: new Map(), timO: new Map(), cuonO: new Map(), go: new Map(), tick: new Map(), tam: new Map(), dangBam: new Map(), kemO: new Map(), kemTick: new Map(), nguoi: new Set(),
      gioPc: 0, gioLuc: 0, qDau: 0, qCuoi: 0, loiMang: false, choSo: null, khoaSo: "", dang: false, hienCo: true, choQ: 0, hanQ: 0, lanCuoi: 0, hang: Promise.resolve(), v: 0, oNhap: new Map(), oTick: new Map(), trVe: "", tepVe: null, tepXong: null, henGo: 0, goiDay: null, hop: null });
  }
  mo() { if (this.dang || this.goc) return; this.dang = true; this.dungKhung(); this.cha.append(this.goc); this.ve(); this.xin(true); this.vong(); }
  dong() {
    if (!this.dang) return; this.xaSo(); this.dang = false; clearTimeout(this.henGo); clearTimeout(this.henNoi); this.danhThuc(); this.hop?.(); this.boNghe?.(); this.goc.remove();
    for (const m of [this.go, this.nho, this.kemO]) m.clear(); this.tepVe = this.tepXong = null; this.khiDong();
  }
  /** App bi che thi thoi hoi; hien lai thi hoi ngay. */
  hien(co_) { if (!this.dang) return; if (!co_) this.xaSo(); this.hienCo = co_; this.lanCuoi = 0; this.danhThuc(); }

  // ---------- gui va nhan ----------
  k(id) { return this.tr + "|" + id; }
  coPc() { return !!this.mt.phong.get(this.ma)?.pc; }
  xin(ng) { return this.gui(null, null, null, null, ng); }
  /** id null = chi xin xem trang. Khong xep hang: hong la bao ngay, khong tu gui lai. */
  gui(id, gt, o, ds, ng) {
    const q = (this.qCuoi = Math.max(this.qCuoi + 1, Date.now())); this.qDau ||= q; if (ng) this.nguoi.add(q);
    if (!this.coPc()) { setTimeout(() => this.hong(q, "Máy tính đang tắt.")); return q; }
    const l = { l: "viec", v: "am", tr: this.tr, q, gio: this.gioPc ? this.gioPc + Date.now() - this.gioLuc : 0 }; if (id != null) { l.b = id; if (gt != null) l.gt = gt; if (o) l.o = o; if (ds?.size) l.ds = [...ds]; }
    this.hanQ = Date.now() + 90000; this.choQ = q;
    this.hang = this.hang.then(async () => {
      if (!this.dang && id == null) return; let s = "";
      try { await this.mt.lenh(this.ma, l); } catch (e) { s = e?.name !== "Error" ? "Không có mạng." : e.message.startsWith("Trạm") ? "Trạm đang bận." : e.message; }
      if (s) this.hong(q, s); else { if (this.choQ === q) this.hanQ = Date.now() + HAN; this.danhThuc(); }
    });
    this.veCho(); return q;
  }
  danhThuc() { const f = this.goiDay; this.goiDay = null; f?.(); }
  async vong() {
    while (this.dang) {
      const q = this.choQ;
      if (this.hienCo && q) {
        let r = null; try { const x = await this.mt.lay(this.ma, "c00", this.v); if (x.d) { r = JSON.parse(await mo(this.ma, "o:c00", x.d)); this.v = x.v; } } catch { } // mat mang: cho toi het han
        if (!this.dang) return; if (r) { try { this.nhan(r); } catch (e) { console.error(e); } } else if (Date.now() > this.hanQ && this.choQ === q) this.hong(q, "Máy tính chưa trả lời.");
      } else if (this.hienCo && Date.now() - this.lanCuoi >= NHIP) { this.lanCuoi = Date.now(); if (!this.choSo) { if (this.coPc()) this.xin(false); else this.matNoi("Máy tính đang tắt."); } }
      if (!this.dang) return; await new Promise((r) => { const t = setTimeout(r, this.choQ ? 500 : 1000); this.goiDay = () => { clearTimeout(t); r(); }; });
    }
  }
  boTam(q) { for (const [k, x] of this.tam) if (x[1] <= q) this.tam.delete(k); for (const [k, x] of this.dangBam) if (x <= q) this.dangBam.delete(k); for (const m of [this.kemO, this.kemTick]) for (const k of m.keys()) if (k <= q) m.delete(k); }
  hong(q, s) {
    if (!this.dang) return; if (this.choQ === q) this.choQ = 0; this.lanCuoi = Date.now(); let bao = this.nguoi.delete(q) && this.kemO.has(q); this.boTam(q); if (this.tepVe?.q === q) { this.tepVe = null; bao = true; }
    this.matNoi(s); if (bao) this.bao(s + " Hãy thử lại.", true); this.ve();
  }
  matNoi(s) { this.loiMang = true; this.mat.textContent = this.trang ? s + " Nội dung bên dưới là bản cũ." : s; this.veCho(); }
  nhan(r) {
    const q = +r.q || 0; if (!this.qDau || q < this.qDau) return; // tra loi cua lan mo truoc con nam o tram
    this.gioPc = +r.gio || 0; this.gioLuc = this.lanCuoi = Date.now(); this.loiMang = false; if (q >= this.choQ) this.choQ = 0;
    if (co(r, "ban")) this.ban = s_(r.ban); if (Array.isArray(r.the) && r.the.length) this.the = r.the;
    const s = s_(r.bao?.s), loi = r.bao?.loi === 1, ko = this.kemO.get(q), kt = this.kemTick.get(q), t = r.tr ?? this.tr, coMuc = Array.isArray(r.muc);
    if (coMuc) { r.muc = r.muc.filter((x) => x && typeof x === "object"); this.nho.set(t, r); }
    if (ko && !loi) { if (kt) for (const x of kt) this.tick.get(ko[0])?.delete(x); this.boChu(ko, t, r, !!s); }
    this.boTam(q); if (this.nguoi.delete(q) && s) this.bao(s, loi);
    if (r.tep && typeof r.tep === "object") this.nhanTep(r.tep, q);
    if (t !== this.tr) { if (q < this.qCuoi) return this.veCho(); this.luuCuon(); if (!this.chaO.has(t) && !this.laGoc(t) && !("lui" in r)) this.chaO.set(t, this.tr); this.tr = t; this.trang = null; }
    if (coMuc) this.trang = r; this.ve();
  }
  /** Da luu xong thi chu go tam nhuong cho chu may tinh gui; con dang go tiep thi giu. */
  boChu([tr, o, chinh], t, r, daBao) {
    const g = this.go.get(tr); if (!g) return; if (t !== tr) return void this.go.delete(tr);
    for (const [id, v] of Object.entries(o ?? {})) { if (g[id] !== v) continue; const x = (r.muc ?? []).find((y) => y.id === id); if ((daBao && chinh) || (x && v === s_(x.v) && x.loai !== "mk")) delete g[id]; }
  }
  /** Moi viec nguoi dung bam deu qua day: hoi lai (neu co), roi gui. moi != null: gia tri hien ngay. */
  lam(x, id, gt = null, khoaTam = null, moi = null, ds = null) {
    this.hoi(x, () => {
      this.xaSo(); const kn = this.k(id); if (this.dangBam.has(kn) && moi == null) return; const o = this.gomO(), q = this.gui(id, gt, o, ds ?? this.tickO(), true);
      this.kemO.set(q, [this.tr, o, x.kieu === "chinh"]); if (ds) this.kemTick.set(q, new Set(ds)); if (moi != null) this.tam.set(this.k(khoaTam), [moi, q]); else this.dangBam.set(kn, q); this.ve();
    });
  }
  hoi(x, r) {
    if (!co(x, "hoi")) return r(); const s = s_(x.s), nguy = x.kieu === "do" || x.mau === "do" || /^(xóa|gỡ|tắt|khởi động lại)/i.test(s), [a, ...b] = String(x.hoi).split("\n");
    const [d, dong] = this.moHop(a, "hoi"); if (b.length) d.append(el("p", "", b.join("\n"))); d.append(el("div", "hai", nut1("Hủy", "n phu", dong), nut1(co(x, "ok") ? s_(x.ok) : s.startsWith("Xóa") ? "Xóa" : !s || s.length > 18 ? "Đồng ý" : s, "n " + (nguy ? "nguy" : "chinh"), () => { dong(); r(); })));
  }
  /** Moi o nhap dang co tren trang; o mat khau chua go thi rong = giu mat khau cu. */
  gomO() { let o = null; const g = this.go.get(this.tr) ?? {}; for (const x of this.muc()) if (x.k === "nhap") (o ??= {})[x.id] = g[x.id] ?? (x.loai === "mk" ? "" : s_(x.v)); return o; }
  muc() { return Array.isArray(this.trang?.muc) ? this.trang.muc : []; }
  /** Bam - + lien tuc: gom lai, chi gui so cuoi. */
  datSo(x, v) {
    const id = x.id, moi = Math.max(x.min ?? 0, Math.min(x.max ?? 2147483647, v)), k = this.k(id); if (this.khoaSo !== k) this.xaSo(); this.khoaSo = k; this.tam.set(k, [moi, Infinity]); clearTimeout(this.choSo?.t);
    const f = () => { clearTimeout(c.t); this.choSo = null; this.khoaSo = ""; if (moi === (x.n ?? 0) && !co(x, "hoi")) { this.tam.delete(k); this.ve(); } else { if (co(x, "hoi")) { this.tam.delete(k); this.ve(); } this.lam(x, id, moi, id, moi); } }, c = { f, t: setTimeout(f, 600) }; this.choSo = c; this.ve();
  }
  xaSo() { this.choSo?.f(); }

  // ---------- di lai giua cac trang ----------
  laGoc(t) { return this.the.some((x) => x[0] === t); }
  dauTrang() { return this.laGoc(this.tr) && !co(this.trang, "lui"); }
  luuCuon() { this.cuonO.set(this.tr, this.cuon.scrollTop); }
  moTrang(t, ten_, con) { this.xaSo(); if (t === this.tr) return void this.xin(true); if (con) { this.chaO.set(t, this.tr); for (const m of [this.cuonO, this.go, this.timO, this.tick]) m.delete(t); } this.sang(t, ten_); }
  sang(t, ten_) { this.luuCuon(); this.giauPhim(); this.tr = t; this.tenCho = ten_; this.trang = this.nho.get(t) ?? null; this.xin(true); this.ve(); }
  /** Nut quay lai (va cu vuot lui cua trang, neu app.js noi vao). Tra false khi da dong han. */
  lui() {
    if (this.hop) { this.hop(); return true; } if (this.tickO().size) { this.tickO().clear(); this.ve(); return true; } this.xaSo(); const t = co(this.trang, "lui") ? s_(this.trang.lui) : this.laGoc(this.tr) ? "" : this.chaO.get(this.tr) ?? "ld";
    if (!t || t === this.tr || this.tr === this.trDau) { this.dong(); return false; } this.go.delete(this.tr); this.timO.delete(this.tr); this.sang(t, ""); return true;
  }
  giauPhim() { if (this.goc.contains(document.activeElement)) document.activeElement.blur(); }

  // ---------- khung ----------
  dungKhung() {
    const tao = (lop) => el("div", lop), luiV = nut1("‹", "am-lui", () => { this.tickO().clear(); this.lui(); }); luiV.setAttribute("aria-label", "Quay lại");
    this.tua = el("b"); this.phu = el("small"); this.hangThe = tao("am-the"); this.hangThe.setAttribute("role", "tablist"); this.mat = tao("am-mat"); this.mat.setAttribute("role", "status"); this.chay = tao("am-chay"); this.than = tao("am-than"); this.cuon = el("div", "am-cuon", this.than); this.duoi = tao("am-duoi"); this.noi = tao("am-noi"); this.noi.setAttribute("role", "status"); this.duoi.hidden = this.noi.hidden = this.mat.hidden = true; this.noi.addEventListener("click", () => (this.noi.hidden = true));
    this.khung = el("div", "am-khung", this.cuon, this.chay, this.duoi, this.noi); this.goc = el("section", "am", el("div", "am-dau", luiV, el("div", "am-tua", this.tua, this.phu)), this.hangThe, this.mat, this.khung);
    // ban phim iOS khong thu nho trang: theo visualViewport de o dang go khong bi che
    const vv = window.visualViewport, co_ = () => { this.goc.style.height = vv.height + "px"; this.goc.style.top = vv.offsetTop + "px"; this.goc.classList.toggle("thap", vv.height < 300); }, an = () => this.hien(!document.hidden);
    if (vv) { vv.addEventListener("resize", co_); vv.addEventListener("scroll", co_); co_(); } document.addEventListener("visibilitychange", an); this.boNghe = () => { vv?.removeEventListener("resize", co_); vv?.removeEventListener("scroll", co_); document.removeEventListener("visibilitychange", an); };
  }
  bao(s, loi) { clearTimeout(this.henNoi); this.noi.textContent = s; this.noi.classList.toggle("sai", !!loi); this.noi.hidden = false; this.henNoi = setTimeout(() => (this.noi.hidden = true), loi ? 6000 : 2500 + 50 * s.length); }
  veCho() { this.mat.hidden = !this.loiMang; this.chay.hidden = !((this.choQ && (this.nguoi.has(this.choQ) || !this.trang)) || this.tepVe); this.cuon.classList.toggle("cu", this.loiMang); }
  veThe() {
    const g = this.dauTrang(); this.hangThe.hidden = !g; const ky = JSON.stringify([this.the, this.tr]); if (!g || ky === this.kyThe) return; this.kyThe = ky;
    this.hangThe.replaceChildren(...this.the.map(([t, n]) => { const b = nut1(n, "", () => t !== this.tr && this.moTrang(t, n, false)); b.setAttribute("role", "tab"); b.setAttribute("aria-selected", t === this.tr); return b; }));
  }
  /** Hop thoai: lop "day" = bang truot tu duoi len, "hoi" = giua man. */
  moHop(ten_, lop = "day") {
    this.hop?.(); const d = el("dialog", "am-hop " + lop, el("h2", "", ten_)), dong = () => { if (this.hop === dong) this.hop = null; d.close(); d.remove(); }; this.hop = dong;
    d.addEventListener("cancel", (e) => { e.preventDefault(); dong(); }); d.addEventListener("click", (e) => e.target === d && dong()); this.goc.append(d); d.tabIndex = -1; d.showModal(); d.focus(); return [d, dong];
  }

  // ---------- ve trang ----------
  ve() {
    if (!this.dang) return; const g = this.dauTrang(), moi = this.trVe !== this.tr, tr = this.trang; let p = s_(tr?.phu); if (p.startsWith("App monitor") && p.includes(" · ")) p = p.slice(p.indexOf(" · ") + 3);
    this.donTick(); const phai = g && !p.startsWith("App monitor") ? p : "", coTick = this.coTick(), am = "App monitor" + (this.ban ? " " + this.ban : "");
    this.tua.textContent = g ? this.tenMay : co(tr, "ten") ? tr.ten : this.tenCho; this.phu.textContent = g ? (!phai || coTick ? am : am + " · " + phai) : p; this.phu.hidden = !this.phu.textContent; this.veThe();
    if (moi) { this.than.replaceChildren(); this.oNhap.clear(); this.oTick.clear(); } this.trVe = this.tr;
    const ds = []; if (!tr) ds.push(["cho" + this.loiMang, 60, () => el("p", "giua", this.loiMang ? "" : "Đang tải…")]); else this.xep(ds, coTick ? phai : "");
    this.dat(ds); this.capNhatO(); this.capNhatTick(); this.veDuoi(); this.veCho();
    const y = this.cuonO.get(this.tr) ?? 0; if (moi) { this.cuon.scrollTop = tr ? y : 0; this.noiCuon = tr ? 0 : y; } else if (this.noiCuon && tr) { this.cuon.scrollTop = this.noiCuon; this.noiCuon = 0; }
  }
  /** ky giong lan truoc thi giu nguyen phan tu cu, nen chu dang go, cho cuon va ban phim khong mat. */
  dat(ds) {
    const cu = new Map(); for (const v of this.than.children) { if (!cu.has(v.am)) cu.set(v.am, []); cu.get(v.am).push(v); }
    const moi = ds.map(([ky, , tao]) => cu.get(ky)?.shift() ?? Object.assign(tao(), { am: ky })), giu = new Set(moi); for (const v of [...this.than.children]) if (!giu.has(v)) v.remove();
    moi.forEach((v, i) => { if (this.than.children[i] !== v) this.than.insertBefore(v, this.than.children[i] ?? null); v.style.marginTop = ds[i][1] + "px"; });
  }
  gia(id, that) { return this.tam.get(this.k(id))?.[0] ?? that; }
  bamNut(x) { return (x?.ds ?? []).map((y) => +this.dangBam.has(this.k(y.id))).join(""); }
  tu() { return chuan(this.timO.get(this.tr)); }
  /** Bien cac muc thanh khoi. Muc lien nhau cung loai thanh mot the; muc la thi bo qua. */
  xep(ra, phai) {
    const tu = this.tu(), goc = this.muc(); let a = [], sauTim = false, coO = false, cap = 0, khop = 0;
    for (let i = 0; i < goc.length; i++) {
      const x = goc[i], l = loai(x), ke = goc[i + 1]; if (!BIET.has(l)) continue; coO ||= l === "nhap"; if (l === "dong" && !bamDuoc(x) && loai(ke) === "nuts") cap++;
      if (sauTim && tu && ["ld", "dong", "chu"].includes(l)) { if (!chuan([x.s, x.phu, x.phai, x.phai2].map(s_).join(" ")).includes(tu)) { if (loai(ke) === "nuts" && (l === "ld" || !bamDuoc(x)) && nhoHet(ke)) i++; continue; } khop++; }
      a.push(x); if (l === "tim") sauTim = true;
    }
    if (tu) for (let i = a.length - 1; i >= 0; i--) if (loai(a[i]) === "nhom" && (i === a.length - 1 || loai(a[i + 1]) === "nhom")) a.splice(i, 1);
    /** Nut dinh vao dong chu dung truoc no: mot nut thi nam ben phai, nhieu nut nho thi nam duoi. */
    const gan = (j) => j > 0 && loai(a[j]) === "nuts" && loai(a[j - 1]) === "dong" && !bamDuoc(a[j - 1]) && Array.isArray(a[j].ds) && ((a[j].ds.length === 1 && a[j].ds[0].kieu !== "do") || (cap > 1 && nhoHet(a[j])));
    const J = JSON.stringify, tk = this.coTick(); let daDau = false;
    for (let i = 0; i < a.length; i++) {
      const x = a[i], l = loai(x), id = x.id, truoc = loai(a[i - 1]), sauNhom = truoc === "nhom"; let cach = sauNhom ? 7 : 11;
      if (l === "nhom") { ra.push(["nhom" + J(x), i ? 16 : 14, () => el("h3", "", s_(x.s))]); continue; }
      if (l === "chon" && coO && (truoc === "nhap" || loai(a[i + 1]) === "nhap")) { const n = this.gia(id, x.n ?? -1); ra.push(["oc" + J(x) + n, cach, () => this.oChon(x, n)]); continue; }
      if (THE.has(l)) {
        let j = i; while (j < a.length && (THE.has(loai(a[j])) || gan(j))) j++; const phang = a.slice(i, j).every((y) => loai(y) === "chu");
        for (let n = i, dau = true; n < j; n++) {
          const y = a[n], nut = n + 1 < j && loai(a[n + 1]) === "nuts" ? a[n + 1] : null, t = dau, c = n + (nut ? 2 : 1) >= j, v = this.gia(y.id, loai(y) === "gat" ? +(y.b ?? 0) : y.n ?? (loai(y) === "so" ? 0 : -1));
          ra.push(["t" + t + c + phang + J(y) + v + J(nut) + this.bamNut(nut) + this.dangBam.has(this.k(y.id)), dau ? cach : 0, () => this.oThe(y, nut, v, t, c, phang)]); dau = false; if (nut) n++;
        }
        i = j - 1; continue;
      }
      if (l === "ld") {
        if (tk && !daDau) { daDau = true; ra.push(["dauld" + phai, sauNhom ? 0 : 4, () => this.dauTick(phai)]); cach = 0; }
        const nut = loai(a[i + 1]) === "nuts" && nhoHet(a[i + 1]) ? a[i + 1] : null, v = x.chon ? this.gia(x.chon.id, x.chon.n ?? -1) : null, dau = truoc !== "ld" && !(truoc === "nuts" && loai(a[i - 2]) === "ld");
        ra.push(["ld" + tk + dau + J(x) + v + J(nut) + this.bamNut(nut) + this.dangBam.has(this.k(id)), dau ? cach : 0, () => this.dongLd(x, nut, v, tk, dau)]); if (nut) i++; continue;
      }
      if (l === "nuts") ra.push(["nuts" + J(x) + this.bamNut(x), truoc === "nhap" || truoc === "nuts" ? 14 : 13, () => this.hangNut(x)]);
      else if (l === "loc") { const v = this.gia(id, x.n ?? -1); ra.push(["loc" + J(x) + v, 6, () => this.vien(x, v)]); }
      else if (l === "chips") ra.push(["chips" + J(x) + (x.ds ?? []).map((q) => this.gia(id + "|" + q[0], q[2])), 6, () => this.vien(x, -1)]);
      else if (l === "nhap") ra.push(["nhap" + J([id, x.s, x.loai, x.goi]), cach, () => this.taoNhap(x)]);
      else if (l === "tim") ra.push(["tim" + id, 10, () => this.oTim(x)]);
      else if (l === "bang") ra.push(["bang" + J(x) + tu, cach, () => this.bangSo(x, tu)]);
      else if (l === "to") ra.push(["to" + J(x), cach, () => el("div", "amto", el("small", "", s_(x.s)), el("b", (s_(x.v).length > 14 ? "dai " : "") + mau(x.mau), s_(x.v)))]);
    }
    if (sauTim && tu && !khop && !a.some((x) => loai(x) === "bang")) ra.push(["khong", 16, () => el("p", "giua", "Không tìm thấy.")]);
  }

  // ---------- cac loai muc ----------
  haiDong(s, p, lop = "") { return el("span", "hd", el("span", "t " + lop, s_(s)), co({ p }, "p") ? el("small", "", s_(p)) : null); }
  /** Mot dong trong the trang: dong, gat, so, chon, tep, chu. */
  oThe(x, nut, gt, t, c, phang) {
    const l = el("div", "hang"), o = el("div", `amo${t ? " dau" : ""}${c ? " cuoi" : ""}${phang ? " phang" : ""}`, l), k = loai(x), s = s_(x.s), id = x.id;
    if (k === "chu") l.append(el("span", "hd chu " + mau(x.mau), s));
    else if (k === "gat") {
      const bat = gt === 1, g = nut1("", "cong", () => this.lam(x, id, bat ? 0 : 1, id, bat ? 0 : 1)); g.setAttribute("role", "switch"); g.setAttribute("aria-checked", bat); g.setAttribute("aria-label", s); l.append(this.haiDong(s, x.phu), g);
      o.classList.add("bam"); o.addEventListener("click", () => (co(x, "den") ? this.moTrang(s_(x.den), s, true) : g.click()));
    } else if (k === "so") {
      const min = x.min ?? 0, max = x.max ?? 2147483647, b = (t_, n, nhan, f, mo_) => { const e = nut1(t_, n + (mo_ ? " het" : ""), f); e.setAttribute("aria-label", nhan); return e; };
      l.append(this.haiDong(s, x.phu), el("span", "amso", b("−", "pm", "Giảm " + s, () => this.datSo(x, gt - 1), gt <= min), b(gt + (co(x, "dv") ? " " + x.dv : ""), "giua", `${s}: ${gt}`, () => this.nhapSo(x, gt)), b("+", "pm", "Tăng " + s, () => this.datSo(x, gt + 1), gt >= max)));
    } else if (k === "chon") { l.append(this.haiDong(s, x.phu), el("span", "phai", ten(x, gt) + "  ▾")); bamDong(o, `${s}: ${ten(x, gt)}`, () => this.chonMot(s, x, gt, (i) => this.lam(x, id, i, id, i))); }
    else if (k === "tep") { l.append(this.haiDong(s, x.phu), el("span", "phai m-xanh", "Chọn tệp ›")); bamDong(o, s, () => this.chonTep(x)); }
    else {
      const ph = s_(x.phai), bam = bamDuoc(x), chu = ph + (bam && !nut ? (ph ? " ›" : "›") : ""); l.append(this.haiDong(s, x.phu, ph ? "" : mau(x.mau)), chu ? el("span", "phai " + (ph && mau(x.mau) ? "dam " + mau(x.mau) : ""), chu) : "");
      if (bam) { bamDong(o, s + (ph ? ", " + ph : ""), () => (co(x, "den") ? this.moTrang(s_(x.den), s, true) : this.lam(x, id))); if (this.dangBam.has(this.k(id))) o.classList.add("cho"); }
    }
    if (nut) { const a = (nut.ds ?? []).map((y) => this.nut(y, true)); if (nut.ngang === 1) { l.classList.add("ngang"); l.append(el("span", "nho", ...a)); } else if (a.length === 1) l.append(a[0]); else o.append(el("div", "nho", ...a)); }
    return o;
  }
  nhapSo(x, n) {
    const [d, dong] = this.moHop(s_(x.s)), e = el("input", "so-o"), xong = () => { dong(); const v = e.value.trim(); if (/^-?\d+$/.test(v)) this.datSo(x, +v); }; e.type = "text"; e.inputMode = (x.min ?? 0) < 0 ? "text" : "numeric"; e.value = n; e.setAttribute("aria-label", s_(x.s)); e.addEventListener("keydown", (k) => k.key === "Enter" && xong());
    d.append(e, x.min != null && x.max != null ? el("small", "", `Từ ${x.min} đến ${x.max}`) : "", el("div", "hai", nut1("Hủy", "n phu", dong), nut1("Xong", "n chinh", xong))); e.focus(); e.select();
  }
  chonMot(ten_, x, n, k) {
    const a = x.ds ?? []; if (!a.length) return; const [d, dong] = this.moHop(ten_), ds = el("div", "ds"); a.forEach((t, i) => { const b = nut1("", i === n ? "dang" : "", () => { dong(); if (i !== n) k(i); }); b.append(el("span", "", s_(t)), i === n ? "✓" : ""); ds.append(b); });
    if (a.length > 30) { const e = el("input", "tim"); e.type = "text"; e.placeholder = "Tìm"; e.setAttribute("aria-label", "Tìm"); e.addEventListener("input", () => { const t = chuan(e.value); [...ds.children].forEach((b, i) => (b.hidden = !chuan(a[i]).includes(t))); }); d.append(e); } d.append(ds); if (n > 3) ds.children[n]?.scrollIntoView({ block: "center" });
  }
  /** "chon" nam giua cac o nhap: ve nhu mot o. */
  oChon(x, n) { const o = el("div", "on", el("small", "", s_(x.s)), el("span", "", ten(x, n) + "  ▾"), co(x, "phu") ? el("small", "", s_(x.phu)) : null); bamDong(o, `${s_(x.s)}: ${ten(x, n)}`, () => this.chonMot(s_(x.s), x, n, (i) => this.lam(x, x.id, i, x.id, i))); return o; }
  nut(x, trong) {
    const kieu = ["chinh", "do"].includes(x.kieu) ? x.kieu : "phu", b = nut1(s_(x.s), `n ${kieu}${trong ? " trong" : ""} ${kieu === "phu" ? mau(x.mau) : ""}${this.dangBam.has(this.k(x.id)) ? " cho" : ""}`, () => { if (co(x, "den")) this.hoi(x, () => this.moTrang(s_(x.den), s_(x.s), true)); else if (co(x, "id")) { this.giauPhim(); this.lam(x, x.id); } });
    b.disabled = !!+(x.tat ?? 0); return b;
  }
  /** Nut thuong chia deu mot hang, toi da 3; nut do dung rieng mot hang. */
  hangNut(x) {
    const a = (x.ds ?? []).filter(Boolean), th = a.filter((y) => y.kieu !== "do"), moi = th.length === 4 ? 2 : 3, o = el("div", "nuts"); for (let i = 0; i < th.length; i += moi) o.append(el("div", "hn", ...th.slice(i, i + moi).map((y) => this.nut(y)))); for (const y of a) if (y.kieu === "do") o.append(this.nut(y)); return o;
  }
  /** loc (chon mot) va chips (bat tat nhieu). */
  vien(x, n) {
    const nhieu = loai(x) === "chips", v = el("div", "vien"); (x.ds ?? []).forEach((q, j) => { const kh = nhieu ? s_(q[0]) : "", c = nhieu ? this.gia(x.id + "|" + kh, q[2]) === 1 : j === n, b = nut1("", "", () => (nhieu ? this.lam(x, x.id, kh, x.id + "|" + kh, c ? 0 : 1) : !c && this.lam(x, x.id, j, x.id, j))); b.append(el("span", "", s_(nhieu ? q[1] : q))); b.setAttribute("aria-pressed", c); v.append(b); }); return v;
  }
  taoNhap(x) {
    const id = x.id, tr = this.tr, nhieu = x.loai === "nhieu", e = el(nhieu ? "textarea" : "input"); if (nhieu) e.rows = 4; else { e.type = x.loai === "mk" ? "password" : "text"; if (x.loai === "so") e.inputMode = "numeric"; e.enterKeyHint = "done"; e.addEventListener("keydown", (k) => k.key === "Enter" && e.blur()); }
    e.autocomplete = x.loai === "mk" ? "new-password" : "off"; e.autocapitalize = "off"; e.spellcheck = false; e.setAttribute("autocorrect", "off"); e.placeholder = s_(x.goi); this.oNhap.set(id, e);
    e.addEventListener("input", () => { if (!this.go.has(tr)) this.go.set(tr, {}); this.go.get(tr)[id] = e.value; if (x.gui === 1) { clearTimeout(this.henGo); this.henGo = setTimeout(() => { if (this.dang && tr === this.tr) this.gui(id, null, this.gomO(), null, false); }, 700); } });
    return el("label", "on", el("small", "", s_(x.s)), e);
  }
  capNhatO() { const g = this.go.get(this.tr) ?? {}; for (const x of this.muc()) { const e = x.k === "nhap" && this.oNhap.get(x.id); if (!e) continue; const v = g[x.id] ?? (x.loai === "mk" ? "" : s_(x.v)); if (v !== e.value) e.value = v; } }
  oTim(x) { const tr = this.tr, e = el("input", "tim"); e.type = "text"; e.enterKeyHint = "search"; e.autocomplete = "off"; e.value = this.timO.get(tr) ?? ""; e.placeholder = co(x, "goi") ? x.goi : "Tìm"; e.setAttribute("aria-label", e.placeholder); e.addEventListener("input", () => { this.timO.set(tr, e.value); if (tr === this.tr) this.ve(); }); return e; }
  /** Bang so: cot dau dung yen, cac cot con lai keo ngang. */
  bangSo(x, tu) {
    const t = el("table"), cot = x.cot ?? [], den = x.den; if (cot.length) t.append(el("thead", "", el("tr", "", ...cot.map((c) => el("th", "", s_(c)))))); const th = el("tbody");
    (x.hang ?? []).forEach((h, i) => { if (!Array.isArray(h) || (tu && !chuan(h.join(" ")).includes(tu))) return; const r = el("tr", "", ...h.map((c, j) => el(j ? "td" : "th", "", s_(c)))); if (den?.[i]) bamDong(r, "", () => this.moTrang(s_(den[i]), s_(h[0]), true)); th.append(r); }); t.append(th); return el("div", "bang", t);
  }

  // ---------- dong co o tick ----------
  coTick() { return (this.trang?.tick?.nut?.length ?? 0) > 0; }
  tickO() { if (!this.tick.has(this.tr)) this.tick.set(this.tr, new Set()); return this.tick.get(this.tr); }
  donTick() { if (!this.trang) return; const c = new Set(this.coTick() ? this.muc().filter((x) => x.k === "ld").map((x) => x.id) : []); for (const x of [...this.tickO()]) if (!c.has(x)) this.tickO().delete(x); }
  dangThay() { return [...this.oTick].filter(([, v]) => this.than.contains(v)).map(([k]) => k); }
  dauTick(phai) {
    const b = el("span", "vuong"); this.tickHet = b; this.chuHet = el("span", "hd"); this.phaiHet = phai; this.boHet = el("span", "phai"); const l = el("div", "hang dt", el("span", "ot", b), this.chuHet, this.boHet);
    this.boHet.addEventListener("click", (e) => { if (this.tickO().size) { e.stopPropagation(); this.tickO().clear(); this.ve(); } }); bamDong(l, "", () => { const a = this.dangThay(), t = this.tickO(), het = a.every((x) => t.has(x)); for (const x of a) het ? t.delete(x) : t.add(x); this.ve(); }); return l;
  }
  capNhatTick() {
    if (!this.trang || !this.coTick()) return this.oTick.clear(); const a = this.dangThay(), t = this.tickO(); for (const [k, v] of [...this.oTick]) if (!a.includes(k)) this.oTick.delete(k); else { v.classList.toggle("co", t.has(k)); v.setAttribute("aria-checked", t.has(k)); }
    if (!this.tickHet) return; const c = t.size > 0; this.tickHet.classList.toggle("co", c && a.every((x) => t.has(x))); this.chuHet.textContent = c ? "Đã chọn " + t.size : "Chọn hết"; this.boHet.textContent = c ? "Bỏ chọn" : this.phaiHet;
  }
  dongLd(x, nut, n, tk, dau) {
    const l = el("div", "hang"), o = el("div", "ld" + (dau ? " dau" : "") + (this.dangBam.has(this.k(x.id)) ? " cho" : ""), l), s = s_(x.s), c = x.chon, doi = () => { const t = this.tickO(); if (!t.delete(x.id)) t.add(x.id); this.ve(); this.cuonToi(o); };
    if (tk) { const v = nut1("", "ot vuong-o", doi); v.setAttribute("role", "checkbox"); v.setAttribute("aria-label", s); v.append(el("span", "vuong")); this.oTick.set(x.id, v); l.append(v); } else l.classList.add("le"); l.append(this.haiDong(s, x.phu, "dam"));
    let p = s_(x.phai); if (c && (!p || n !== (c.n ?? -1))) p = ten(c, n);
    if (p || co(x, "phai2")) { const r = el(c ? "button" : "span", "cot", p ? el("b", mau(x.mau, c ? "m-lam" : ""), p + (c ? "  ▾" : "")) : null, co(x, "phai2") ? el("small", mau(x.mau2), s_(x.phai2)) : null); if (c) { r.type = "button"; r.setAttribute("aria-label", `${s}: ${p}`); r.addEventListener("click", (e) => { e.stopPropagation(); this.chonMot(s, c, n, (i) => this.lam(c, c.id, i, c.id, i, new Set())); }); } l.append(r); }
    if (co(x, "den")) bamDong(o, s, () => this.moTrang(s_(x.den), s, true)); else if (co(x, "id") && !tk) bamDong(o, s, () => this.lam(x, x.id)); else if (tk) { o.classList.add("bam"); o.addEventListener("click", doi); }
    if (nut) o.append(el("div", "nho" + (tk ? " thut" : ""), ...nut.ds.map((y) => this.nut(y, true)))); return o;
  }
  /** Bang duoi vua hien len khong duoc che dong vua tick. */
  cuonToi(v) { if (this.duoi.hidden || !v.isConnected) return; const thua = v.getBoundingClientRect().bottom - this.duoi.getBoundingClientRect().top; if (thua > 0) this.cuon.scrollBy(0, thua + 8); }
  /** Cau hoi ghi ro so luong va ten dang tick ("hoi_ten": {n}, {ten}). */
  coTen(x, t) {
    if (!co(x, "hoi_ten")) return x; let n = 0; const ten_ = this.muc().filter((y) => t.has(y.id)).map((y) => { const bo = x.khi === "tat" && y.tt === "mo"; if (!bo) n++; return (co(y, "ten") ? y.ten : s_(y.s)) + (bo ? " (đang mở, bỏ qua)" : ""); });
    return { ...x, hoi: x.hoi_ten.replaceAll("{n}", () => n).replaceAll("{ten}", () => ten_.join(", ")) };
  }
  /** Bang duoi: viec cho cac dong dang tick. Nut co "khi" chi hien khi co gia lap dang tick o trang thai do. */
  veDuoi() {
    const t = this.trang && this.coTick() ? this.tickO() : new Set(), dem = () => { const c = this.duoi.hidden ? 0 : this.duoi.offsetHeight; this.than.style.paddingBottom = `calc(${28 + c}px + env(safe-area-inset-bottom))`; this.noi.style.bottom = 18 + c + "px"; }; if (!t.size) { this.duoi.hidden = true; this.kyDuoi = null; return dem(); }
    const so = { mo: 0, tat: 0 }; for (const x of this.muc()) if (t.has(x.id) && co(x, "tt")) so[x.tt === "mo" ? "mo" : "tat"]++;
    const a = this.trang.tick.nut.filter((x) => x && (!co(x, "khi") || !(so.mo + so.tat) || so[x.khi] > 0)), ky = JSON.stringify([this.tr, [...t], a, a.map((x) => [this.dangBam.has(this.k(x.id)), this.gia(x.id, -9)])]); if (ky === this.kyDuoi) return; this.kyDuoi = ky;
    this.duoi.replaceChildren(el("h3", "", [...t].every((x) => x.startsWith("ld:")) ? `${t.size} giả lập đã chọn` : "Đã chọn " + t.size), ...a.map((x) => {
      const s = s_(x.s), chon = Array.isArray(x.ds), n = this.gia(x.id, x.n ?? -1), tat = !!+(x.tat ?? 0), l = el("div", "hang" + (tat || this.dangBam.has(this.k(x.id)) ? " cho" : ""), this.haiDong(s, x.phu, x.kieu === "do" || x.mau === "do" ? "m-do" : ""), el("span", "phai", chon ? ten(x, n) + "  ▾" : co(x, "den") ? "›" : ""));
      if (!tat) bamDong(l, s, () => { const ds = new Set(this.tickO()); if (chon) this.chonMot(s, x, -1, (j) => this.lam(x, x.id, j, x.id, j, ds)); else if (co(x, "den")) this.moTrang(s_(x.den), s, true); else this.lam(this.coTen(x, ds), x.id, null, null, null, ds); }); return l;
    })); this.duoi.hidden = false; dem();
  }

  // ---------- tep ----------
  nhanTep(x, q) {
    const p = x.phan | 0, n = x.tong | 0, hu = (s) => { this.tepVe = null; this.bao(s, true); }; if (n < 1 || n > 400) return hu("Tệp không đọc được.");
    if (!this.tepVe) { if (p > 1) return; this.tepVe = { goc: p, ten: s_(x.ten) || "tep.txt", tong: n, phan: new Array(n).fill(null), q }; } const t = this.tepVe, i = p - t.goc; if (n !== t.tong || i < 0 || i >= n) return hu("Tệp không đọc được, hãy thử lại.");
    try { t.phan[i] = tuB64(s_(x.d)); } catch { return hu("Tệp không đọc được, hãy thử lại."); }
    const j = t.phan.indexOf(null); if (j >= 0) { this.bao(`Đang nhận tệp ${j + 1}/${n}`); setTimeout(() => { if (this.dang && this.tepVe === t) t.q = this.gui("tep", j + t.goc, null, null, true); }, 900); return; } // tram nhan toi da 180 goi moi phut
    let ten_ = t.ten.replace(/[\\/:*?"<>|\p{Cc}]/gu, "_"); if (!ten_.replace(/\./g, "")) ten_ = "tep.txt"; this.tepVe = null; this.noi.hidden = true; this.tepXong = new File(t.phan, ten_, { type: kieuTep(ten_) }); this.hopTep();
  }
  hopTep() {
    const f = this.tepXong, [d, dong] = this.moHop("Đã nhận tệp"), chia = !!navigator.canShare?.({ files: [f] });
    const tai = () => { const u = URL.createObjectURL(f), a = el("a"); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); dong(); };
    d.append(el("p", "", f.name), el("div", "hai", chia ? nut1("Chia sẻ", "n phu", () => { navigator.share({ files: [f] }).then(dong, (e) => e?.name !== "AbortError" && this.bao("Chưa chia sẻ được tệp.", true)); }) : null, nut1("Lưu", "n chinh", tai)), nut1("Đóng", "n tron", dong));
  }
  chonTep(x) {
    const tr = this.tr, duoi = s_(x.duoi).split(",").map((s) => s.trim().replace(".", "").toLowerCase()).filter(Boolean);
    this.hoi(x, () => { const i = el("input"); i.type = "file"; i.hidden = true; this.goc.append(i); i.addEventListener("cancel", () => i.remove()); i.addEventListener("change", async () => { i.remove(); const f = i.files[0]; if (f) await this.guiTep(x.id, tr, duoi, f); }); i.click(); });
  }
  async guiTep(id, tr, duoi, f) {
    if (duoi.length && !duoi.some((d) => f.name.toLowerCase().endsWith("." + d))) return this.bao(`Hãy chọn tệp ${duoi.join(", ")}.`, true); if (f.size > TEP_TO) return this.bao("Tệp quá lớn, tối đa 112 KB.", true);
    let d; try { d = sangB64(new Uint8Array(await f.arrayBuffer())); } catch { return this.bao("Không đọc được tệp.", true); } if (!this.dang || tr !== this.tr) return;
    const q = this.gui(id, null, { ten: f.name, d }, null, true); this.kemO.set(q, [tr, null, false]); this.dangBam.set(this.k(id), q); this.ve();
  }
}
