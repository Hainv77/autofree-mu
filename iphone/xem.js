// Man xem va dieu khien: khung hinh ngang, cot nut ben phai, cham / chuot, ban phim, cong cu. Chuyen tu KhungLd.java, DieuKhien.java, BanPhim.java.
import { HinhSong, so16 } from "./hinh_song.js";
import { PHIM, TAT } from "./ban_phim.js";
import { el, nut, hinh, bao, hoi } from "./ui.js";
const IC = {
  cu: "M4 7h9v2H4zM17 7h3v2h-3zM14 5h2v6h-2zM4 15h3v2H4zM11 15h9v2h-9zM8 13h2v6H8z", go: "M3 6h18v12H3zM5 8v2h2V8zm4 0v2h2V8zm4 0v2h2V8zm4 0v2h2V8zM5 12v2h2v-2zm12 0v2h2v-2zm-8 0v2h6v-2z",
  cua: "M3 4h8v7H3zM13 4h8v7h-8zM3 13h8v7H3zM13 13h8v7h-8z", ban: "M3 4h18v12H3zM5 6v8h14V6zM8 18h8v2H8z", ra: "M6.4 5L12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4L12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z",
};
const kep = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), u16 = (x) => Math.round(kep(x) * 65535);
const chung = (a, b) => { let n = 0; while (n < a.length && n < b.length && a[n] === b[n]) n++; return n && /[\ud800-\udbff]/.test(a[n - 1]) ? n - 1 : n; };
let dang = null; export const dangXem = () => dang;

/** x = {ma, nv, ld (<= 0: man hinh may tinh so 1 - ld), ten}; ds() = cac gia lap dang mo cung ma; dong() khi thoat. */
export class Xem {
  constructor({ mt, x, ds, thoat }) {
    dang?.thoat(); dang = this; Object.assign(this, { mt, x, ds, khiThoat: thoat, to: 1, dx: 0, dy: 0, ngon: new Map(), rong: 960, cao: 540, bamMs: 0 });
    this.hinh = el("canvas"); this.ve2 = this.hinh.getContext("2d", { alpha: false, desynchronized: true }); this.chu = el("p", "xem-chu", "Đang nối…"); this.khung = el("div", "xem-khung", this.hinh, this.chu); this.cot = el("div", "xem-cot"); this.duoi = el("div", "xem-duoi");
    this.goc = el("div", "xem", this.khung, this.cot, this.duoi); document.body.append(this.goc); document.body.classList.add("dang-xem");
    this.chu.addEventListener("click", () => this.p.noiLai()); this.nghe(); this.veCot(); this.mo(); this.vuaVan = () => this.vua(); addEventListener("resize", this.vuaVan); visualViewport?.addEventListener("resize", this.vuaVan); this.vua();
    this.anHien = () => { if (document.hidden) { this.p.dong(); this.nen = true; } else if (this.nen) { this.nen = false; this.bao("Đang nối…"); this.mo(); } }; document.addEventListener("visibilitychange", this.anHien); navigator.wakeLock?.request("screen").then((k) => { if (dang === this) this.khoaSang = k; else k.release(); }).catch(() => {});
  }
  get may() { return this.x.ld <= 0; }
  mo() {
    this.p = new HinhSong({ mt: this.mt, ma: this.x.ma, nv: this.x.nv, ld: this.x.ld, bao: (s, cham) => this.bao(s, cham), doi: () => this.veCot(), co: (r, c) => { this.rong = r; this.cao = c; this.vua(); },
      ve: (f) => { const c = this.hinh; if (c.width !== f.displayWidth || c.height !== f.displayHeight) { c.width = f.displayWidth; c.height = f.displayHeight; } this.ve2.drawImage(f, 0, 0); } });
  }
  bao(s, cham) { this.chu.textContent = s; this.chu.hidden = !s; this.chu.classList.toggle("cham", !!cham); }
  thoat() {
    if (dang !== this) return; dang = null; this.p.dong(); this.thoiBam(); this.goc.remove(); document.body.classList.remove("dang-xem"); removeEventListener("resize", this.vuaVan); visualViewport?.removeEventListener("resize", this.vuaVan); document.removeEventListener("visibilitychange", this.anHien); this.khoaSang?.release().catch(() => {}); this.khiThoat?.();
  }
  sang(x) {
    this.bamMs && this.thoiBam(); this.dongDuoi(); const cung = x.ma === this.x.ma, cu = this.x; this.x = x; this.phong(1, 0, 0); if (cung && cu.ld > 0 && this.p.sang(x.ld, x.nv)) return this.veCot();
    this.p.dong(); this.bao("Đang nối…"); this.mo(); this.veCot();
  }

  // ---------- bo cuc: cam doc thi xoay ca khung cho hinh ngang day man; dang go chu thi de thang cho khop ban phim ----------
  vua() {
    const vv = visualViewport, W = innerWidth, H = this.go ? Math.round(vv?.height ?? innerHeight) : innerHeight, doc = H > W && !this.go; this.xoay = doc && this.rong > this.cao; const g = this.goc.style;
    g.width = (this.xoay ? H : W) + "px"; g.height = (this.xoay ? W : H) + "px"; g.transform = this.xoay ? `translateX(${W}px) rotate(90deg)` : ""; g.top = this.go ? Math.round(vv?.offsetTop ?? 0) + "px" : "0"; this.goc.classList.toggle("xoay", this.xoay); this.goc.classList.toggle("dung", !this.xoay && W < H);
    // May tinh: bat ban phim thi hinh giu nguyen co (chu van doc duoc), ban phim de len va hinh doi cho thay diem vua bam
    this.duoi.classList.toggle("noi", this.may); const r = (this.kr = this.khung.clientWidth), c = (this.kc = this.khung.clientHeight), giu = this.may && this.go, dai = H > W ? innerHeight : W;
    const t = giu ? Math.min((dai - 62) / this.rong, (H > W || W < innerHeight ? W : innerHeight) / this.cao) : Math.min(r / this.rong, c / this.cao); this.hr = this.rong * t; this.hc = this.cao * t; this.che = this.may ? this.duoi.offsetHeight : 0;
    const s = this.hinh.style; s.width = this.hr + "px"; s.height = this.hc + "px"; this.phong(this.to, this.dx, this.dy); if (this.che) { const [x, y] = this.cuoi ?? [0.5, 0.5], w = this.hr * this.to, h = this.hc * this.to, v = this.kc - this.che, a = this.dx + x * w, b = this.dy + y * h; if (a < 20 || a > r - 20 || b < 20 || b > v - 20) this.phong(this.to, r / 2 - x * w, v / 2 - y * h); }
  }
  phong(t, x, y) { this.to = kep(t, 1, 4); const w = (this.hr ?? 0) * this.to, h = (this.hc ?? 0) * this.to, R = this.kr ?? 0, V = (this.kc ?? 0) - (this.che ?? 0); this.dx = w <= R ? (R - w) / 2 : kep(x, R - w, 0); this.dy = h <= V ? (V - h) / 2 : kep(y, V - h, 0); this.hinh.style.transform = `translate(${this.dx}px,${this.dy}px) scale(${this.to})`; }
  /** Dang co phan hinh nam ngoai khung: mot ngon vuot = doi hinh. */
  get tran() { return this.to > 1.02 || this.che > 0 || (this.go && this.may); }
  /** Toa do cham tinh tu goc khung. */
  diem(e) { const r = this.khung.getBoundingClientRect(); return this.xoay ? [e.clientY - r.top, r.right - e.clientX] : [e.clientX - r.left, e.clientY - r.top]; }
  ti([a, b]) { return [(a - this.dx) / this.to / this.hr, (b - this.dy) / this.to / this.hc]; }

  // ---------- cham ----------
  nghe() {
    const k = this.hinh, tai = (t, f) => k.addEventListener(t, (e) => { e.preventDefault(); f(e); });
    tai("pointerdown", (e) => { k.setPointerCapture(e.pointerId); if (this.p.nghi) return this.p.noiLai(); if (this.choBam) return; if (this.may) return this.chuotXuong(e); let i = 0; while ([...this.ngon.values()].some((n) => n.i === i)) i++; if (i > 5) return; const n = { i, luc: 0 }; this.ngon.set(e.pointerId, n); this.guiNgon(0, n, e); });
    tai("pointermove", (e) => { if (this.may) return this.chuotKeo(e); const n = this.ngon.get(e.pointerId); if (n && e.timeStamp - n.luc >= 15) { n.luc = e.timeStamp; this.guiNgon(1, n, e); } });
    const nhac = (e, huy) => { if (this.choBam) return this.datBam(e); if (this.may) return this.chuotNhac(e, huy); const n = this.ngon.get(e.pointerId); if (!n) return; if (!huy) this.guiNgon(1, n, e); this.guiNgon(2, n, e); this.ngon.delete(e.pointerId); };
    tai("pointerup", (e) => nhac(e, false)); tai("pointercancel", (e) => nhac(e, true)); tai("contextmenu", () => {}); this.goc.addEventListener("touchmove", (e) => { if (!e.target.closest(".xem-bang")) e.preventDefault(); }, { passive: false });
  }
  guiNgon(v, n, e) { const [x, y] = this.ti(this.diem(e)); this.cham1(v, n.i, x, y); }
  cham1(v, i, x, y) { this.p.lenh(2, v, i, ...so16(u16(x), u16(y))); }
  chuot(v, d) { const [x, y] = this.ti(d); if (v !== 0) this.cuoi = [kep(x), kep(y)]; this.p.lenh(9, v, ...so16(u16(x), u16(y))); }
  cuon(n) { this.p.lenh(9, 4, ...so16(n & 65535), 0, 0); }
  // mot ngon: cham = bam, giu lau = chuot phai, vuot = keo (dang phong to thi doi hinh); hai ngon: chum = phong to, vuot = cuon
  chuotXuong(e) {
    const d = this.diem(e), m = this.ngon; if (m.size >= 2) return; m.set(e.pointerId, d);
    if (m.size === 1) { this.c = { dau: d, cuoi: d, kieu: "" }; this.c.hen = setTimeout(() => { if (this.c?.kieu === "") this.c.lau = true; }, 500); }
    else { clearTimeout(this.c.hen); if (this.c.kieu === "keo") this.chuot(2, this.c.cuoi); const [a, b] = [...m.values()], g = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; this.c = { kieu: "hai", cach: Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])), g, neo: [(g[0] - this.dx) / this.to, (g[1] - this.dy) / this.to], to: this.to, luc: e.timeStamp, don: 0, dau: this.c.dau }; }
  }
  chuotKeo(e) {
    const m = this.ngon, c = this.c; if (!m.has(e.pointerId) || !c) return; const d = this.diem(e); m.set(e.pointerId, d);
    if (c.kieu === "hai") {
      if (m.size < 2) return; const [a, b] = [...m.values()], x = Math.hypot(a[0] - b[0], a[1] - b[1]), g = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (!c.k) { if (Math.abs(x - c.cach) > 18) c.k = 1; else if (Math.hypot(g[0] - c.g[0], g[1] - c.g[1]) > 10) { c.k = this.tran ? 1 : 2; if (c.k === 2) this.chuot(0, c.g); } else return; }
      if (c.k === 1) { const t = kep(c.to * x / c.cach, 1, 4); return this.phong(t, g[0] - c.neo[0] * t, g[1] - c.neo[1] * t); }
      if (c.k === 2) { c.don += g[1] - c.g[1]; c.g = g; const n = Math.trunc(c.don / 22); if (n) { c.don -= n * 22; this.cuon(n); } } return;
    }
    if (c.kieu === "xong") return; if (c.kieu === "doi") { this.phong(this.to, this.dx + d[0] - c.cuoi[0], this.dy + d[1] - c.cuoi[1]); c.cuoi = d; return; }
    if (c.kieu === "") { if (Math.hypot(d[0] - c.dau[0], d[1] - c.dau[1]) < 9) return; clearTimeout(c.hen); if (this.tran && !c.lau) { c.kieu = "doi"; c.cuoi = d; return; } c.kieu = "keo"; this.chuot(1, c.dau); }
    if (e.timeStamp - (c.luc ?? 0) < 15) return; c.luc = e.timeStamp; c.cuoi = d; this.chuot(0, d);
  }
  chuotNhac(e, huy) {
    const m = this.ngon, c = this.c; if (!m.has(e.pointerId)) return; const d = this.diem(e); m.delete(e.pointerId); if (!c) return; clearTimeout(c.hen);
    if (c.kieu === "hai") { if (!c.k && !huy && m.size === 1 && e.timeStamp - c.luc < 350) { c.k = 3; this.chuot(3, c.dau); } if (!m.size) this.c = null; return; }
    this.c = null; if (c.kieu === "keo") return this.chuot(2, huy ? c.cuoi : d); if (huy || c.kieu) return; if (c.lau) return this.chuot(3, c.dau);
    let p = this.ti(d).map((x, i) => x * (i ? this.hc : this.hr)); const t = this.bamCu; if (t && e.timeStamp - t.luc < 400 && Math.hypot(p[0] - t.p[0], p[1] - t.p[1]) * this.to < 28) p = t.p; this.bamCu = { luc: e.timeStamp, p }; const q = [p[0] * this.to + this.dx, p[1] * this.to + this.dy]; this.chuot(1, q); this.chuot(2, q);
  }
  // tu dong click
  datBam(e) { const d = this.diem(e), [x, y] = this.ti(d); this.choBam = false; this.dau = el("i", "xem-dau"); this.dau.style.left = d[0] + "px"; this.dau.style.top = d[1] + "px"; this.khung.append(this.dau);
    this.henBam = setInterval(() => { if (this.may) { const q = [x * this.hr * this.to + this.dx, y * this.hc * this.to + this.dy]; this.chuot(1, q); this.chuot(2, q); } else { this.cham1(0, 5, x, y); setTimeout(() => this.cham1(2, 5, x, y), 60); } }, this.bamMs); }
  thoiBam() { clearInterval(this.henBam); this.bamMs = 0; this.choBam = false; this.dau?.remove(); }

  // ---------- phim, chu ----------
  phim(m) { this.p.lenh(3, ...so16(m)); }
  phimMay(giu, vk) { this.p.lenh(17, giu, vk); }
  guiChu(s) { if (s) this.p.lenh(4, ...new TextEncoder().encode(s)); }
  du(n = 1) { if (this.p.dungCu >= n) return true; bao(this.p.san ? "Cần cập nhật app máy tính." : "Đang nối, thử lại sau."); return false; }
  goChu() {
    if (this.go) return this.dongDuoi(); this.dongDuoi(); const e = el("input", "o"), may = this.may; e.type = "text"; e.autocomplete = "off"; e.autocapitalize = "off"; e.spellcheck = false; e.setAttribute("autocorrect", "off"); e.enterKeyHint = "send"; e.placeholder = may ? "Gõ vào máy tính" : "Chữ không dấu, Enter để gửi"; e.setAttribute("aria-label", "Gõ chữ"); let da = "";
    const enter = () => { if (may) { e.value = da = ""; this.phim(66); } else if (!e.value) this.phim(66); else { this.guiChu(e.value); e.value = ""; } };
    const xoa = () => { const a = e.selectionStart, b = e.selectionEnd; if (!e.value || b === 0) return this.phim(67); const d = a < b ? a : a - [...e.value.slice(0, a)].at(-1).length; e.setRangeText("", d, b, "end"); e.dispatchEvent(new Event("input")); };
    if (may) e.addEventListener("input", (k) => { if (k.isComposing) return; const n = chung(da, e.value); for (let i = [...da.slice(n)].length; i > 0; i--) this.phim(67); this.guiChu(e.value.slice(n)); da = e.value; });
    if (may) e.addEventListener("compositionend", () => e.dispatchEvent(new Event("input")));
    e.addEventListener("keydown", (k) => { if (k.key === "Enter" && !k.isComposing) { k.preventDefault(); enter(); } else if (k.key === "Backspace" && !e.value) this.phim(67); });
    const giu = (t, f) => { const b = nut(t, "toi", f); b.addEventListener("pointerdown", (x) => x.preventDefault()); return b; }; this.go = true; this.duoi.append(el("div", "xem-go", e, giu("Xóa", xoa), giu("Enter", enter), giu("Đóng", () => this.dongDuoi()))); this.vua(); e.focus();
  }
  dongDuoi() { this.go = false; this.duoi.replaceChildren(); this.goc.querySelector(".xem-bang")?.remove(); this.vua(); }
  /** Ban phim may tinh: phim giu Ctrl / Shift / Alt / Win bam mot lan la giu cho phim ke. */
  banPhim(muc = this.mucPhim ?? "phim") {
    this.dongDuoi(); this.mucPhim = muc; if (muc === "dt") return this.goChu(); let giu = 0, hoa = false; const BO = { 0x11: 1, 0x10: 2, 0x12: 4, 0x5b: 8 }, h = el("div", "xem-phim"), the = el("div", "xem-the");
    for (const [k, t] of [["dt", "Bàn phím đt"], ["tat", "Phím tắt"], ["phim", "Bàn phím"]]) { const b = nut(t, "toi", () => this.banPhim(k)); b.setAttribute("aria-pressed", k === muc); the.append(b); } the.append(nut("Đóng", "toi", () => this.dongDuoi())); h.append(the);
    if (muc === "tat") { const l = el("div", "xem-tat"); for (const [t, g, vk, cu] of TAT) l.append(nut(t, "toi", () => { if (this.p.dungCu >= 3) this.phimMay(g, vk); else if (cu) this.phim(cu); else this.du(3); })); h.append(l); }
    else {
      const nutBo = []; const veBo = () => { for (const [b, v] of nutBo) b.setAttribute("aria-pressed", v === 0x14 ? hoa : !!(giu & BO[v])); };
      for (const hang of PHIM) { const l = el("div", "hang-phim"); for (const [t, s, vk, a, b] of hang) {
        const n = el("button", "", s ? el("small", "", s) : null, t); n.type = "button"; n.style.left = (a - 117) / 21.08 + "%"; n.style.width = (b - a) / 21.08 + "%"; if (t.length > 1) n.className = "dai"; if (vk in BO || vk === 0x14) nutBo.push([n, vk]);
        n.addEventListener("pointerdown", (e) => { e.preventDefault(); if (vk in BO) { if (!this.du(3)) return; const c = giu & BO[vk]; giu ^= BO[vk]; if (c && vk === 0x5b && giu === 0) this.phimMay(0, vk); return veBo(); } if (!this.du(3)) return; if (vk === 0x14) hoa = !hoa; this.phimMay(giu, vk); giu = 0; veBo(); }); l.append(n);
      } h.append(l); } veBo();
    }
    this.duoi.append(h); this.vua();
  }

  // ---------- cot nut va cac bang ----------
  veCot() {
    if (!this.p && this.cot.childNodes.length) return; const ic = (d, t, k) => { const b = el("button", "", hinh(d), el("small", "", t)); b.type = "button"; b.addEventListener("click", k); return b; }, p = this.p, tre = p?.san ? Math.round(p.tre()) : -1, k = [this.may, tre, p?.dongBo.length, this.x.ld].join(); if (k === this.cotCu) return; this.cotCu = k;
    const t = el("b", "xem-ten" + (p?.dongBo.length ? " xanh" : ""), this.may ? "PC" : this.x.ten || "LD" + this.x.ld), s = el("small", "xem-song" + (tre > 700 ? " cam" : ""), tre < 0 ? "" : tre + " ms");
    this.cot.replaceChildren(...(this.may ? [ic(IC.cu, "Công cụ", () => this.congCu()), ic(IC.go, "Bàn phím", () => this.duoi.childNodes.length ? this.dongDuoi() : this.banPhim()), ic(IC.ban, "Bàn làm việc", () => this.phim(1009)), ic(IC.cua, "Cửa sổ", () => this.du(3) && this.phimMay(8, 9))]
      : [ic(IC.cu, "Công cụ", () => this.congCu()), ic(IC.go, "Bàn phím", () => this.goChu()), ic(IC.cua, "Giả lập", () => this.doiMay())]), ic(IC.ra, "Thoát", () => this.thoat()), t, s);
  }
  bang(ten) { this.goc.querySelector(".xem-bang")?.remove(); const l = el("div", "luoi-cu"), b = el("div", "xem-bang", el("h2", "", ten), l); b.addEventListener("click", (e) => e.target === b && b.remove()); b.append(nut("Đóng", "toi", () => b.remove())); this.goc.append(b); const them = (t, k, lop = "") => { const n = nut(t, "toi " + lop, () => { b.remove(); k(); }); l.append(n); return n; }; return { b, l, them }; }
  doiMay() { const { them } = this.bang("Đổi giả lập"); for (const y of this.ds()) them(`LD${y.ld}  ${y.ten}`, () => y.ld === this.x.ld || this.sang(y), y.ld === this.x.ld ? "xanh" : ""); }
  async viec(v, hoiCau, chuXong, thoat) { if (hoiCau && !(await hoi(hoiCau, "", v === "tat" || v === "may" ? "Tiếp tục" : "Khởi động lại"))) return; const s = await this.mt.viecMa(this.x.ma, this.x, v); bao(s || chuXong); if (!s && thoat) this.thoat(); }
  congCu() {
    const { them } = this.bang(this.may ? "Máy tính" : "LD" + this.x.ld), p = this.p, ma = this.x.ma, mt = this.mt, chu = mt.caMay(ma) && !mt.laRoom(ma);
    them(p.net ? "Hình: Nét" : "Hình: Nhẹ", () => { p.datNet(p.net ? 0 : 1); bao(p.net ? "Hình nét" : "Hình nhẹ"); }); them("Âm lượng +", () => this.du() && this.phim(24)); them("Âm lượng -", () => this.du() && this.phim(25)); them(this.bamMs ? "Dừng click" : "Tự động click", () => this.tuBam(), this.bamMs ? "xanh" : "");
    if (this.may) {
      const so = mt.tt(ma)?.man ?? 1, nay = 1 - this.x.ld; if (so > 1) them(`Sang màn hình ${nay % so + 1}`, () => this.sang({ ...this.x, ld: -(nay % so) }));
      them("Khóa màn hình", async () => { if (this.du(2) && (await hoi("Khóa màn hình máy tính?", "Khóa xong, điện thoại không xem được cho tới khi có người mở khóa tại máy.", "Khóa"))) this.phim(1012); }, "do");
      if (mt.tt(ma)?.khoi === 1) them("Khởi động lại máy", () => this.viec("may", "Khởi động lại máy tính? Mọi giả lập và chương trình sẽ đóng.", "Máy tính sẽ khởi động lại sau 10 giây."), "do");
      them("Tắt máy", async () => { if (this.du(2) && (await hoi("Tắt máy tính?", "Mọi giả lập sẽ dừng. Phải có người bật lại máy.", "Tắt máy"))) this.phim(1013); }, "do"); return;
    }
    them("Quay lại", () => this.phim(4)); them("Màn chính", () => this.phim(3)); them("Đa nhiệm", () => this.phim(187)); them("Lắc", () => this.du() && p.lenh(11)); them("Tải lên file", () => this.du() && this.taiTep());
    them(p.dongBo.length ? `Đồng bộ ${p.dongBo.length} giả lập` : "Thao tác đồng bộ", () => this.dongBo(), p.dongBo.length ? "xanh" : ""); them("Mở lại game", () => this.viec("game", "", "Đang mở lại game, chờ 1 phút."));
    if (chu) them("Desktop PC", () => (mt.tt(ma)?.dk === 1 ? this.sang({ ma, nv: "", ld: 0, ten: "" }) : bao("Trên máy tính, tick Điều khiển cả máy tính.")));
    them("Khởi động lại", () => this.viec("ld", `Khởi động lại LD${this.x.ld}?`, "Đang khởi động lại, chờ 2 phút."), "do"); if (mt.tt(ma)?.tat === 1) them("Tắt giả lập", () => this.viec("tat", `Tắt LD${this.x.ld}?`, "Đang tắt.", true), "do");
  }
  tuBam() { if (this.bamMs) return this.thoiBam(); const { them } = this.bang("Click mỗi"); for (const [t, n] of [["0,5 giây", 500], ["1 giây", 1000], ["3 giây", 3000], ["10 giây", 10000]]) them(t, () => { this.bamMs = n; this.choBam = true; bao("Chạm vào điểm cần click."); }); }
  dongBo() {
    const p = this.p; if (p.dongBo.length) { p.datDongBo([]); return bao("Đã tắt đồng bộ."); } if (!this.du()) return; if (!p.biet) return bao("Cần mã của cả máy tính."); const ds = this.ds().filter((y) => y.ld !== this.x.ld); if (!ds.length) return bao("Không có giả lập nào khác đang mở.");
    const { b, l } = this.bang("Làm theo LD" + this.x.ld), chon = new Set(), ve = []; const moi = (t, k) => { const n = nut(t, "toi", k); l.append(n); return n; }, lai = () => { for (const [n, s] of ve) n.setAttribute("aria-pressed", chon.has(s)); };
    moi("Tất cả", () => { const het = chon.size === ds.length; chon.clear(); if (!het) for (const y of ds) chon.add(y.ld); lai(); }); for (const y of ds) ve.push([moi(`LD${y.ld}  ${y.ten}`, () => { chon.has(y.ld) ? chon.delete(y.ld) : chon.add(y.ld); lai(); }), y.ld]); lai(); b.append(nut("Bật", "chinh", () => { b.remove(); if (chon.size) { p.datDongBo([...chon]); bao(`Đang đồng bộ ${chon.size} giả lập.`); } }));
  }
  taiTep() { const i = el("input"); i.type = "file"; i.addEventListener("change", async () => { const f = i.files[0]; if (!f) return; for (let n = 0; n < 150 && !this.p.dungCu; n++) await new Promise((r) => setTimeout(r, 100)); this.bao("Đang tải lên 0%"); const s = await this.p.guiTep(f, (n) => this.bao(`Đang tải lên ${n}%`)); this.bao(""); bao(s || `Đã lưu vào thư mục Download của LD${this.x.ld}.`); }); i.click(); }
}
