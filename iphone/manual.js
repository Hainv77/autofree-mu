// Man cai dat Manual, chuyen tu Manual.java. Chi co cac muc tool lam theo; muc chua ho tro khong co trong du_lieu/mau.json nen khong hien.
import { HD, TI, BO, boss, luon } from "./cai_dat.js";
import { el, chu, nho, the, nut, dong, gat, doan, o, nhap, loi, hetLoi, hinh, MUI_TEN, NAM, doRong, bao } from "./ui.js";
import { LA_SO, MOT, NHIEU, HE_PHAI, KENH_CHAT, TEN_NGAN, TEN_THAY } from "./lua_chon.js";
import { keoXep } from "./keo.js";
import { moBanDo } from "./ban_do.js";
/** San boss tach theo loai: ma hien, ten, cac loai boss (loai dau la noi doc gia tri), cac o bat / tat. */
const BOSS = [["boss1", "Săn boss đỏ", [1], [1]], ["boss6", "Săn boss Siêu Việt", [6], [6]], ["boss4", "Săn Hoàng Kim", [4], [4]], ["boss8", "Săn boss Liên Server", [8], [8]], ["boss10", "Săn boss Kali Ma", [10], [10]], ["boss11", "Săn boss Abyss Plains", [11], [11]]], COMBO = "tbPKConfig|HvsAutoPK_bDungCombo";
const mBoss = (k) => BOSS.find((b) => b[0] === k), lop = (k) => (mBoss(k) ? BO : k), san = (l) => `${HD}${BO}_bSan_${l}`;
const sach = (s) => (s ?? "").replaceAll('\\"', '"').trim(), gon = (s) => s.replaceAll("Tự động ", "Tự "), batTat = (t) => t === "Bật/Tắt" || t === "Bât/Tắt", ngan = (t) => TEN_NGAN.find((x) => t.startsWith(x[0]))?.[1] ?? gon(t);
/** Phan khoa noi len kieu: b.., n.., sz.., tb.. */
const loiKhoa = (k) => (k.endsWith("szKS_Mode") ? "szKS_Mode" : k.split("_").find((s) => /^(sz|tb|b|n)[A-Z]/.test(s)) ?? "");
const phanTram = (lo) => lo.includes("Percent") || lo.startsWith("nKSBoss") || lo.startsWith("nHP"), mang = (v) => (Array.isArray(v) ? v : []), bang = (v) => (v && typeof v === "object" && !Array.isArray(v) ? structuredClone(v) : {}), co = (v, s) => mang(v).some((x) => String(x) === s);
const PET = [["OFF", "Tắt"], ["AC_QUY", "Ác Quỷ"], ["AC_QUY_VA_TU_MUA", "Ác Quỷ, tự mua"]], motCua = (m) => (m.khoa.endsWith("_szAutoUsePet") ? PET : MOT[m.lo]);
/** Gia tri de so voi ma lua chon: LEADER (ban cu) cung la di theo, pet AUTO = Ac Quy. */
const giaChon = (m, v) => (v === "LEADER" && m.khoa.endsWith("szModeKeoXe") ? "FOLLOW" : v === "AUTO" && m.khoa.endsWith("_szAutoUsePet") ? "AC_QUY" : String(v));
const soMax = (lo) => (lo === "nPlayerIdElfBuff" ? 2147483647 : 99999);
export const hm = (s) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}`;
export function giay(s) { const x = /^(\d{1,2})(?:[:h](\d{2})?)?$/.exec(s.trim()); if (!x) return -1; const g = +x[1], p = +(x[2] ?? 0); return p > 59 || g * 60 + p > 1440 ? -1 : (g * 60 + p) * 60; }
/** "8:00-12:00, 22:00-3:00" -> [[tu, den]]; null = sai. */
export function docKhung(x, choTrong) { const r = []; for (const p of x.split(",")) { if (!p.trim() && choTrong) continue; const q = p.trim().split(/\s*-\s*/), a = q.length === 2 ? giay(q[0]) : -1, z = q.length === 2 ? giay(q[1]) : -1; if (a < 0 || z < 0 || z === a || (choTrong && z < a)) return null; r.push([a, z]); } return r; }
const chuKhung = (v) => mang(v).filter(Array.isArray).map((a) => hm(a[0]) + "-" + hm(a[1])).join(", ");

export class Manual {
  /** b: khung app {cai, cuon, sang, ve(giu), moCon(muc, con), dauDe(s), nghe(e, k), ghi(fn), keo(b), lv}. */
  constructor(b, boCuc) { Object.assign(this, { b, bc: boCuc, phan: "hd", ctK: "", ctThe: 0, ctNc: false }); }
  get c() { return this.b.cai; }
  dat(v, ...k) { this.b.ghi(() => this.c.dat(v, ...k)); }
  datVe(v, ...k) { this.dat(v, ...k); this.b.ve(true); }

  // ---------- man chinh ----------
  ve(l) {
    l.append(doan([["hd", "Hoạt động"], ["td", "Tổ đội"], ["ti", "Tiện ích"], ["vp", "Vật phẩm"]], this.phan, (v) => { this.phan = v; this.b.sang = ""; this.b.ve(); }, "gach"));
    if (this.phan === "hd") this.hoatDong(l); else if (this.phan === "ti") this.tienIch(l); else if (this.phan === "vp") { const t = the(l, "Vật phẩm"); this.nhomVp().forEach((n, i) => this.dongNhom(t, n, "V" + i)); }
    else this.veMuc(the(l), [...this.gom(this.c.nhom("AutoPT")), ...this.gom(this.c.nhom("LenhDieuKhien"), "Lệnh điều khiển")]);
  }
  hdBat(k) { const m = mBoss(k); return this.c.hdBat(lop(k)) && (!m || this.c.bat(san(m[3][0]))); }
  hdDat(k, bat) {
    const m = mBoss(k); if (!m) return this.c.hdDat(k, bat); const cu = this.c.hdBat(BO), dat = (x, v) => this.c.dat(+v, ...x[3].map(san)); let con = bat; dat(m, bat);
    for (const x of BOSS) if (x !== m) { if (!cu) { if (bat) dat(x, false); } else if (this.c.bat(san(x[3][0]))) con = true; } // ca muc San boss dang tat: chi bat dung loai vua chon
    this.c.hdDat(BO, con);
  }
  /** [ma hien, ten] */
  dsHd() { return this.c.hd.filter(([k]) => k !== "AutoSuDungVatPham").flatMap(([k, t]) => (k === BO ? BOSS.map((b) => [b[0], b[1]]) : [[k, k === "AutoFireDragonBoss" ? "Rồng Lửa" : t]])); }
  hoatDong(l) {
    if (!this.c.ov || !this.b.coBang) return l.append(nho("Đang chờ nhân vật vào game.")); // chua co bang ma sua thi se de bang mac dinh len may tinh
    const thu = ([k]) => this.c.viTri(lop(k)) * 8 + Math.max(0, BOSS.findIndex((b) => b[0] === k)) - (luon(k) ? 10000 : 0), ds = this.dsHd().sort((x, y) => thu(x) - thu(y)), bat = ds.filter(([k]) => luon(k) || this.hdBat(k)), tat = ds.filter((x) => !bat.includes(x));
    const xep = [...new Set(bat.filter(([k]) => !luon(k)).map(([k]) => lop(k)))], t = the(l, "Đang bật"); // cac loai boss la mot muc cua tool, len xuong cung nhau
    for (const x of bat) if (luon(x[0])) this.dongHd(t, x);
    const k = el("div", "xep"); for (const p of xep) { const m = el("div", "muc"); bat.filter((x) => lop(x[0]) === p).forEach((x, i) => this.dongHd(m, x, xep.length > 1 && i === 0)); k.append(m); } t.append(k);
    keoXep(k, this.b.cuon, (v) => this.b.keo(v), (tu, den) => { this.b.ghi(() => this.c.doiCho(xep[tu], xep[den], den > tu)); this.b.sang = xep[tu] === BO ? bat.find((x) => mBoss(x[0]))[0] : xep[tu]; this.b.ve(true); });
    if (tat.length) { const s = the(l, "Chưa bật"); for (const x of tat) this.dongHd(s, x); }
  }
  dongHd(t, [k, ten], keo) {
    let n = null; if (keo) { n = el("button", "nam", hinh(NAM)); n.type = "button"; n.setAttribute("aria-label", `Đổi thứ tự ${ten}, kéo hoặc dùng phím lên xuống`); }
    const d = dong(t, ten, null, n, gat(this.hdBat(k), ten, (v) => { this.b.ghi(() => this.hdDat(k, v)); this.b.sang = k; this.b.ve(true); })); if (k !== "AutoNhiemVuChinhTuyen") this.banhRang(d, ten, k, "ct:" + k); if (k === this.b.sang) d.classList.add("sang");
  }
  /** Ten + banh rang la mot nut mo man chi tiet. */
  banhRang(d, ten, muc, con) { const t = d.querySelector(".ten"), n = el("button", "ten mo", ...t.childNodes, hinh(MUI_TEN)); n.type = "button"; n.setAttribute("aria-label", "Cài đặt " + ten); n.addEventListener("click", () => this.b.moCon(muc, con)); t.replaceWith(n); if (muc === this.b.sang) d.classList.add("sang"); }

  // ---------- tien ich, vat pham ----------
  tienIch(l) {
    const t = the(l, "Tiện ích"); for (const [n, k] of [["Nhặt đồ ngay khi rơi", TI + "bNhatDoNhanh"], ["Tự thu hồi đồ vừa nhặt", TI + "bAutoThuHoiKhiNhat"]]) dong(t, n, null, gat(this.c.bat(k), n, (v) => this.dat(+v, k)));
    this.c.nhom("Utilities").forEach((n, i) => sach(n.groupTitle) !== "Vật Phẩm" && this.dongNhom(t, n, "U" + i));
    this.banhRang(dong(t, "Combo kỹ năng", null, gat(this.c.bat(COMBO), "Combo kỹ năng", (v) => this.dat(+v, COMBO))), "Combo kỹ năng", "nh:P", "nh:P");
  }
  nhomVp() { return this.c.nhom("Utilities").find((n) => sach(n.groupTitle) === "Vật Phẩm")?.items ?? []; }
  dongNhom(t, n, ma) {
    const d = this.gom(n.key ? [n] : n.items); if (!d.length) return; if (n.key) return this.veMot(t, d[0], ngan(d[0].ten));
    const ten = ngan(sach(n.groupTitle)), g = d.find((m) => !m.nhom && (batTat(m.ten) || m.khoa === "szAutoUsePet")), con = "nh:" + ma; this.banhRang(dong(t, ten, null, g ? this.gatMuc(g, ten) : null), ten, con, con);
  }
  nhom(l, ma) {
    if (ma === "P") { this.b.dauDe("Combo kỹ năng"); return this.combo(the(l)); }
    const n = (ma[0] === "U" ? this.c.nhom("Utilities") : this.nhomVp())[+ma.slice(1)]; if (!n) return; this.b.dauDe(ngan(sach(n.groupTitle))); this.veMuc(the(l), this.gom(n.items));
  }
  /** May tinh khong gui danh sach ky nang da hoc, nen chi bat / tat va cho biet dang chon may chieu. */
  combo(t) {
    dong(t, "Bật combo kỹ năng", null, gat(this.c.bat(COMBO), "Bật combo kỹ năng", (v) => this.dat(+v, COMBO))); const k = "tbPKConfig|HvsAutoPK_ComboRules", r = this.c.ov[k] ?? this.c.lenh.ov[k], n = mang(k in this.c.lenh.ov ? this.c.lenh.ov[k] : r).length;
    t.append(nho(n ? `Đang chọn ${n} chiêu. Đổi chiêu trong game trên máy tính.` : "Tự chọn chiêu. Đổi chiêu trong game trên máy tính."));
  }

  // ---------- chi tiet hoat dong ----------
  chiTiet(l, k) {
    const x = this.dsHd().find((y) => y[0] === k); if (!x) return; const ten = x[1], m = mBoss(k); this.b.dauDe(ten); let d;
    if (m) { const la = (n) => (n.key ? n : la(n.items[0])); d = this.c.nhom(BO).flatMap((n) => (n.key ? this.gom([n]) : n.items.filter((g) => !g.key && la(g).settingPath.endsWith("/" + m[2][0])).flatMap((g) => this.gom(g.items)))); } else d = this.gom(this.c.nhom(k));
    if (this.c.chiGio.includes(k)) d.push(...this.gom([{ key: k + "_tbStartTime", settingPath: "tbActivityConfig", title: "Khung giờ" }]));
    dong(the(l), "Bật", null, gat(this.hdBat(k), "Bật " + ten, (v) => this.b.ghi(() => this.hdDat(k, v)))); this.boCuc(the(l), k, m, d);
  }
  /** Cac loai boss cung mot muc hien (boss do, Sieu Viet): ghi du cac loai. */
  duong(m, bs) { const p = m.k.indexOf("|"), dau = m.k.slice(0, p); return bs && dau.endsWith("/" + bs[2][0]) ? bs[2].map((l) => dau.slice(0, dau.lastIndexOf("/") + 1) + l + m.k.slice(p)) : [m.k]; }
  dongTu(q, tien, M, dung) {
    const r = { t: q.t ?? "", dau: q.dau ?? "", nut: q.nut, o: [], v: [], dao: "dao" in q, ma: q.ma }; if (r.nut) return r; let c = false; const lay = (n) => { const m = M.get(tien + n); if (!m || dung.has(m)) return null; dung.add(m); c = true; return m; };
    if (q.g) { const m = M.get(tien + q.g); if (m && (r.ma != null || !dung.has(m))) { r.g = m; dung.add(m); c = true; } }
    for (const x of q.o ?? []) { const m = lay(x[1]); if (m) r.o.push([x[0], m, x.length > 2 ? x[2] : phanTram(m.lo) ? "%" : ""]); }
    if (typeof q.v === "string") { const m = lay(q.v); if (m) for (const [ma, ten] of motCua(m) ?? NHIEU[m.lo] ?? [[String(this.c.gia(m.k)), String(this.c.gia(m.k))]]) r.v.push([m, ma, this.bc.vien2[m.lo]?.[ma] ?? this.bc.vien[ma] ?? ten, NHIEU[m.lo] ? 2 : 1]); }
    else for (const x of q.v ?? []) { const m = lay(x[0]); if (m) r.v.push([m, null, x[1], 0]); }
    if (q.gio) { const m = lay(q.gio); if (m) r.gio = m; } return c ? r : null;
  }
  boCuc(t, k, bs, d) {
    const lp = lop(k), M = new Map(), dung = new Set(), ds = []; for (const m of d) { const n = m.khoa.startsWith(lp + "_") ? m.khoa.slice(lp.length + 1) : m.khoa; M.set(n, m); if (n === "TrainPosData" || n === "tbPosition") dung.add(m); }
    for (const x of this.bc.bc[lp] ?? []) { const h = { ten: x.ten ?? "", d: x.d.map((q) => this.dongTu(q, x.tien ?? "", M, dung)).filter(Boolean), nc: (x.nc ?? []).map((q) => this.dongTu(q, "", M, dung)).filter(Boolean) }; if (h.d.length || h.nc.length) ds.push(h); }
    const con = d.filter((m) => !dung.has(m)).map((le) => ({ le })); // muc chua xep cho van hien, khong mat muc nao
    if (con.length) { if (!ds.length) ds.push({ ten: "", d: [], nc: [] }); let h = ds.at(-1); if (ds.length > 1 && h.d.length + con.length > 8) ds.push((h = { ten: "Khác", d: [], nc: [] })); h.d.push(...con); }
    if (this.ctK !== k) Object.assign(this, { ctK: k, ctThe: 0, ctNc: false }); if (this.ctThe >= ds.length) this.ctThe = 0; if (!ds.length) return t.append(nho("Mục này chỉ cần bật."));
    if (ds.length > 1) { const g = el("div", "cac-the gach"); ds.forEach((h, i) => { const b = nut(h.ten, "", () => { if (i !== this.ctThe) { this.ctThe = i; this.ctNc = false; this.b.ve(true); } }); b.setAttribute("aria-pressed", i === this.ctThe); g.append(b); }); t.parentNode.before(g); }
    const h = ds[this.ctThe], v = el("div"); t.append(v); for (const r of h.d) this.veDong(v, r, bs);
    if (h.nc.length) { if (this.ctNc) for (const r of h.nc) this.veDong(v, r, bs); v.append(nut(this.ctNc ? "Ẩn bớt mục nâng cao" : `Nâng cao: ${h.nc.length} mục ›`, "tron", () => { this.ctNc = !this.ctNc; this.b.ve(true); })); }
  }
  veDong(t, r, bs) {
    if (r.le) return this.veMuc(t, [r.le]); if (r.nut === "diem") return this.diemTrain(t); if (r.nut) return void t.append(nho("Vị trí xin buff ghi trong game trên máy tính.")); if (r.gio) return this.gio(t, r.t, this.duong(r.gio, bs));
    let so = null, cong = null, rong = 0; const nhan = (s) => { rong += doRong(s, 13) + 11; return el("span", "nhan", s); };
    if (r.o.length) { so = el("div", "so"); r.o.forEach(([a, m, sau], i) => { const truoc = ((i ? "" : r.dau + " ") + a).trim(); if (truoc) so.append(nhan(truoc)); const e = this.oSo(m, `${r.t} ${truoc}`, this.duong(m, bs)); rong += e.classList.contains("dai") ? 156 : e.classList.contains("vua") ? 86 : 58; so.append(e); if (sau) so.append(nhan(sau)); }); }
    if (r.g) {
      const m = r.g, k = this.duong(m, bs), sz = m.khoa.startsWith("sz"), bat = r.ma != null ? co(this.c.gia(m.k), r.ma) : (sz ? this.c.gia(m.k) !== "OFF" : this.c.bat(m.k)) !== r.dao;
      cong = gat(bat, r.t, (v) => { this.dat(r.ma != null ? this.doiNhieu(m.k, r.ma, v) : sz ? (v ? "AUTO" : "OFF") : +(v !== r.dao), ...k); so?.classList.toggle("mo-nhat", !v); }); so?.classList.toggle("mo-nhat", !bat);
    }
    const con = Math.min(innerWidth, 600) - 58 - doRong(r.t, 14) - (cong ? 54 : 0);
    if (so && rong <= con) { dong(t, r.t, null, so, cong); so = null; } else if (!r.v.length || cong) dong(t, r.t, null, cong).classList.toggle("lien", !!so); // khong du cho thi so xuong dong duoi
    if (r.v.length) {
      const h = el("div", "vien"); let tong = 0;
      for (const [m, ma, ten, loai] of r.v) {
        const v = this.c.gia(m.k), chon = loai === 0 ? this.c.bat(m.k) : loai === 1 ? giaChon(m, v) === ma : co(v, ma), b = nut(ten, "", () => { if (loai === 1 && chon) return; this.datVe(loai === 0 ? +!chon : loai === 1 ? ma : this.doiNhieu(m.k, ma, !chon), ...this.duong(m, bs)); });
        b.setAttribute("aria-pressed", chon); b.setAttribute("aria-label", `${r.t}, ${ten}`); tong += doRong(ten, 13, true) + 28; h.append(b);
      }
      if (!cong && tong <= con) dong(t, r.t, null, h); else { if (!cong) dong(t, r.t).classList.add("lien"); t.append(h); }
    }
    if (so) { so.classList.add("duoi"); t.append(so); }
  }
  /** O nhap theo kieu muc: kenh, danh sach, chu, so (phan tram luu 0..1). */
  oSo(m, nhan, k) {
    const v = this.c.gia(m.k), lo = m.lo; let e;
    if (/tbBossMapType_\d+_Line/.test(m.khoa)) { e = o(mang(v).length < 10 ? mang(v).join(",") : "", false, nhan, "vua"); e.placeholder = "Tất cả"; this.b.nghe(e, (x) => this.datKenhSan(e, x, k)); return e; }
    if (lo === "tbMemberList" || lo === "tbPlayerBlackList") { e = o(mang(v).join(", "), false, nhan, "dai"); this.b.nghe(e, (x) => this.dat(x.split(",").map((p) => p.trim()).filter(Boolean), ...k)); return e; }
    if (lo.startsWith("sz")) { e = o(v ?? "", false, nhan, "dai"); this.b.nghe(e, (s) => this.dat(s, ...k)); return e; }
    const pt = phanTram(lo), max = pt ? 100 : soMax(lo), g = typeof v === "number" ? Math.min(max, v * (pt && v <= 1 ? 100 : 1)) : 0; return this.oNguyen(Math.round(g), nhan, max, (n) => this.dat(pt ? n / 100 : n, ...k));
  }
  oNguyen(gia, nhan, max, k, min = 0) { const e = o(gia, true, nhan, "ngan"); this.b.nghe(e, (s) => { if (!/^\d{1,10}$/.test(s) || +s < min || +s > max) return loi(e, `Từ ${min} đến ${max}`); k(+s); }); return e; }
  datKenhSan(e, x, k) { const r = x.split(",").map((p) => p.trim()).filter(Boolean); if (r.some((p) => !/^\d{1,2}$/.test(p))) return loi(e, "Ví dụ 1, 2, 5"); this.dat(r.length ? r.map(Number) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], ...k); }
  doiNhieu(k, ma, bat) { const r = mang(this.c.gia(k)).filter((x) => String(x) !== ma); if (bat) r.push(LA_SO.has(loiKhoa(k.slice(k.lastIndexOf("|") + 1))) ? +ma : ma); return r; }
  diemTrain(t) {
    const k = HD + "AutoTrain_TrainPosData", v = this.c.gia(k), n = mang(v).reduce((a, x) => a + (x?.trainPos?.length ?? 0), 0); dong(t, "Điểm luyện công", n ? `Đã ghi ${n} điểm` : "Chưa ghi, tự tìm bãi hợp cấp", n ? nut("Xóa", "tron do", () => this.datVe([], k)) : null);
    t.append(nut("Chọn trên bản đồ", "phu het", () => { this.b.xa(); moBanDo(this.c.gia(k), this.b.lv, (r) => this.datVe(r, k)).catch(() => bao("Không mở được bản đồ, hãy kiểm tra mạng.")); }));
  }

  // ---------- muc le tu bo mau ----------
  gom(a, nhom = "") {
    return (a ?? []).flatMap((n) => {
      if (!n.key) { const g = sach(n.groupTitle); return this.gom(n.items, nhom ? `${nhom}, ${g}` : g); } const khoa = n.key, lo = loiKhoa(khoa); let ten = sach(n.title);
      if (khoa.endsWith("nApSat") || khoa === BO + "_tbMonsterBoss") return []; if (khoa.endsWith("bTuGiuKhoangCach")) ten = "Hit run"; if (khoa.endsWith("nPercentBossDown_PhanKhangBiDong")) ten = "Đánh trả khi máu boss từ (%)"; else if (khoa.endsWith("nPercentBoss_PhanKhangBiDong")) ten = "Đánh trả tới khi máu boss đến (%)";
      ten ||= TEN_THAY.find((x) => lo.startsWith(x[0]))?.[1] ?? (lo.startsWith("b") ? "Bật/Tắt" : lo); return [{ nhom, khoa, lo, ten, k: n.settingPath + "|" + khoa }];
    });
  }
  veMuc(t, ds) { for (const m of ds) this.veMot(t, m, batTat(m.ten) ? (m.nhom ? m.nhom.split(", ").at(-1) : "Bật") : gon(m.ten)); }
  gatMuc(m, ten) { if (m.khoa.startsWith("sz")) return gat(this.c.gia(m.k) !== "OFF", ten, (v) => this.dat(v ? (m.khoa === "szDungNuocExp" ? "TU_DONG" : "AUTO") : "OFF", m.k)); return gat(this.c.bat(m.k), ten, (v) => this.dat(+v, m.k)); }
  veMot(t, m, ten) {
    const { khoa: k, lo } = m, v = this.c.gia(m.k), mot = motCua(m), nhieu = NHIEU[lo];
    if (/tbBossMapType_\d+_Line/.test(k)) { const e = nhap(t, ten + ", cách nhau dấu phẩy, để trống là mọi kênh", mang(v).length < 10 ? mang(v).join(", ") : ""); this.b.nghe(e, (x) => this.datKenhSan(e, x, [m.k])); }
    else if (lo === "nMode" && !k.includes("AutoSavePowerBattery")) this.dongSo(t, ten, m);
    else if (lo === "tbMucTieu") this.mucTieu(t, ten, m.k); else if (lo === "tbIgnoreActivity") this.boQua(t, ten, m.k); else if (lo === "tbHePhai") this.hePhai(t, ten, m.k); else if (lo === "tbChannel") this.kenhChat(t, m.k);
    else if (lo === "tbContent") this.dongChu(t, "Mỗi dòng một tin nhắn", m.k, false); else if (lo === "tbMocGioThuHoi") this.dongChu(t, "Giờ thu hồi rồi bày lại, mỗi dòng một mốc, ví dụ 12:00", m.k, true);
    else if (mot) { if (mot.length <= 3) t.append(el("div", "khoi", el("span", "", ten), doan(mot, giaChon(m, v), (x) => this.datVe(x, m.k)))); else { const s = el("select", "o"); s.setAttribute("aria-label", ten); s.append(...mot.map(([a, b]) => new Option(b, a))); s.value = String(v ?? ""); s.addEventListener("change", () => this.dat(s.value, m.k)); dong(t, ten, null, s); } }
    else if (nhieu) { t.append(el("p", "nhom", ten)); for (const [ma, x] of nhieu) dong(t, x, null, gat(co(v, ma), `${ten}, ${x}`, (b) => this.dat(this.doiNhieu(m.k, ma, b), m.k))).classList.add("thut"); }
    else if (k === "szAutoUsePet" || k === "szDungNuocExp" || lo.startsWith("b")) dong(t, ten, null, this.gatMuc(m, ten));
    else if (lo === "tbTeamMember" || lo === "tbMemberList" || lo === "tbPlayerBlackList") this.b.nghe(nhap(t, ten + ", cách nhau dấu phẩy", mang(v).join(", ")), (x) => this.dat(x.split(",").map((p) => p.trim()).filter(Boolean), m.k));
    else if (lo === "nStartTime") { const e = o(typeof v === "number" ? hm(v) : "", false, ten, "vua"); this.b.nghe(e, (x) => { const g = giay(x); if (g < 0) return loi(e, "Ví dụ 22:30"); this.dat(g, m.k); }); dong(t, "Bắt đầu từ", "Giờ trong ngày", e); }
    else if (lo === "tbStartTime" || lo === "tbTimes") this.gio(t, "Khung giờ", [m.k]); else if (lo === "tbCongThuTime") this.gio(t, ten, [m.k]);
    else if (/_(tbItems|tbItemList|tbAutoShopItems|tbUseItem)$/.test(k)) this.danhSach(t, m.k);
    else if (lo.startsWith("n")) this.dongSo(t, ten, m); else if (lo.startsWith("sz")) this.b.nghe(nhap(t, ten, v ?? ""), (s) => this.dat(s, m.k));
  }
  dongSo(t, ten, m) { const pt = phanTram(m.lo), max = pt ? 100 : soMax(m.lo), v = this.c.gia(m.k); dong(t, ten + (pt && !ten.includes("%") ? " (%)" : ""), null, this.oNguyen(typeof v === "number" ? Math.round(Math.min(max, v * (pt ? 100 : 1))) : 0, ten, max, (n) => this.dat(pt ? n / 100 : n, m.k))); }
  hePhai(t, ten, k) { t.append(el("p", "nhom", ten)); const v = bang(this.c.gia(k)); for (const [ma, x] of HE_PHAI) dong(t, x, null, gat(v[ma] === true || v[ma] === 1, `${ten}, ${x}`, (b) => this.dat({ ...bang(this.c.gia(k)), [ma]: b }, k))).classList.add("thut"); }
  /** Cap can dat toi cho tung vi tri; 0 = khong gioi han. */
  mucTieu(t, ten, k) { t.append(el("p", "nhom", ten), nho("Để 0 là không giới hạn")); const v = bang(this.c.gia(k)); for (const [ma, x] of NHIEU.tbSlots) dong(t, x, null, this.oNguyen(v[ma] ?? 0, `${ten}, ${x}`, 999, (n) => { const r = bang(this.c.gia(k)); if (n) r[ma] = n; else delete r[ma]; this.dat(r, k); })).classList.add("thut"); }
  /** Kenh gui tin: [[ma kenh, so giay moi lan]]. */
  kenhChat(t, k) {
    t.append(el("p", "nhom", "Gửi vào kênh, số giây mỗi lần")); const dat = (ma, g) => { const cu = mang(this.c.gia(k)).filter(Array.isArray), co = cu.some((a) => a[0] === ma), r = cu.flatMap((a) => (a[0] !== ma ? [a] : g ? [[ma, g]] : [])); if (g && !co) r.push([ma, g]); return r; };
    for (const [ma, x] of KENH_CHAT) { const a = mang(this.c.gia(k)).find((y) => y?.[0] === ma), g = a ? (a[1] ?? 120) : 0; dong(t, x, null, gat(g > 0, "Gửi kênh " + x, (b) => this.datVe(dat(ma, b ? 120 : 0), k))).classList.add("thut"); if (g) dong(t, "Mỗi (giây)", null, this.oNguyen(g, "Số giây mỗi lần gửi " + x, 99999, (n) => this.dat(dat(ma, n), k), 30)).classList.add("thut"); }
  }
  /** Nhieu dong chu: noi dung tin nhan hoac moc gio (luu bang giay trong ngay). */
  dongChu(t, goiY, k, laGio) {
    const e = nhap(t, goiY, mang(this.c.gia(k)).map((q) => (laGio && typeof q === "number" ? hm(q) : q)).join("\n"), true);
    this.b.nghe(e, (x) => { let r = x.split("\n").map((p) => p.trim()).filter(Boolean); if (laGio) { r = r.map(giay); if (r.some((g) => g < 0)) return loi(e, "Ví dụ 12:00"); } this.dat(r, k); });
  }
  gio(t, ten, k) {
    const v = mang(this.c.gia(k[0])), s = JSON.stringify(v), ca = !v.length || ["[[0,86400]]", "[[0,86400,1]]", "[[0,86399]]"].includes(s), dem = s === "[[0,21600]]", MAU = { ca: [[0, 86400]], dem: [[0, 21600]], tu: [[28800, 43200]] };
    t.append(el("div", "khoi", el("span", "", ten), doan([["ca", "Cả ngày"], ["dem", "0h đến 6h"], ["tu", "Tự chọn"]], ca ? "ca" : dem ? "dem" : "tu", (x) => this.datVe(MAU[x], ...k)))); if (ca || dem) return;
    const e = nhap(t, "Giờ bắt đầu và kết thúc, nhiều khung cách nhau dấu phẩy", chuKhung(v)); this.b.nghe(e, (x) => { const r = docKhung(x); if (!r) return loi(e, "Ví dụ 8:00-12:00, 22:00-3:00"); this.dat(r, ...k); });
  }
  /** Hoat dong bo qua khi dang trong pho ban: [{szName, tbIgnoreTimes: [[tu, den]]}]. */
  boQua(t, ten, k) {
    t.append(el("p", "nhom", ten), nho("Nhập khung giờ cần bỏ qua, để trống là không bỏ qua. Ví dụ 19:00-20:00"));
    for (const x of mang(this.c.gia(k))) { if (!x?.szName) continue; const e = nhap(t, this.c.hd.find((h) => h[0] === x.szName)?.[1] ?? x.szName, chuKhung(x.tbIgnoreTimes)); this.b.nghe(e, (s) => { const r = docKhung(s, true); if (!r) return loi(e, "Ví dụ 19:00-20:00"); const w = structuredClone(mang(this.c.gia(k))); for (const y of w) if (y.szName === x.szName) y.tbIgnoreTimes = r; this.dat(w, k); }); }
  }
  /** Danh sach vat pham cua tool la mang hoac bang theo ten; giu nguyen kieu khi ghi lai. */
  danhSach(t, k) {
    const g = this.c.gia(k), v = g && typeof g === "object" ? structuredClone(g) : [], ban = k.includes("AutoBayBanNguyenLieu"), cho = k.includes("AutoMarketTrading") || k.includes("AutoDauGia"), shop = k.includes("AutoMuaDoTrongShop"), dung = k.includes("tbUseItem"), thu = k.includes("AutoThuHoi"), bat = cho ? "enabled" : shop ? "enable" : "bOnOff", tk = cho || shop ? "itemName" : "szItemName";
    const so = ban ? [["nPrice", "Giá bán mỗi cái"], ["nMinPrice", "Giá thấp nhất"], ["nMaxPrice", "Giá cao nhất"], ["nMaxSlots", "Số ô bày tối đa"], ["nSoLuongToiThieu", "Bày khi có từ"]] : cho ? [["maxPrice", "Giá mua cao nhất mỗi cái"], ["maxOwned", "Mua tới khi có đủ"]] : shop ? [["buyCount", "Số lượng mua mỗi ngày"]] : dung ? [["nSoLuongToiThieu", "Dùng khi có từ"]] : thu ? [["nSoLuongGiuLai", "Giữ lại"]] : [];
    const luu = () => this.dat(v, k);
    for (const [q, x] of Object.entries(v)) {
      if (!x || typeof x !== "object") continue; const ten = String(x[tk] ?? "").replace("Giói hạn", "Giới hạn"), mo = x[bat] === 1 || x[bat] === true;
      dong(t, ten, thu ? (x.szAction === "PHA_HUY" ? "Phá hủy" : "Thu hồi") : shop ? x.shopTypeName : null, ban || cho || shop ? null : nut("Xóa", "tron do", () => { if (Array.isArray(v)) v.splice(+q, 1); else delete v[q]; luu(); this.b.ve(true); }), gat(mo, ten, (s) => { x[bat] = +s; luu(); this.b.ve(true); }));
      if (mo) for (const [a, n] of so) dong(t, n, null, this.oNguyen(x[a] ?? 0, `${n} ${ten}`, 999999999, (y) => { x[a] = y; luu(); })).classList.add("thut");
    }
    if (ban || cho || shop) return; const e = nhap(t, "Thêm vật phẩm, ghi đúng tên trong game", "");
    e.addEventListener("input", () => hetLoi(e)); t.append(nut("Thêm", "phu het", () => { const s = e.value.trim(); if (!s) return loi(e, "Nhập tên vật phẩm"); const n = { szItemName: s, bOnOff: 1 }; if (dung) Object.assign(n, { nSoLuongToiThieu: 1, bCheckBagFull: 1 }); if (thu) Object.assign(n, { nSoLuongGiuLai: 0, szAction: "THU_HOI" }); if (Array.isArray(v)) v.push(n); else v[s] = n; luu(); this.b.ve(true); }));
  }
}
