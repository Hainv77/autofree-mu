import { TRAM, BAN } from "./cau_hinh.js";
import { kho } from "./kho.js";
import { MayTinh } from "./may_tinh.js";
import { CaiDat, lamMau } from "./cai_dat.js";
import { Manual } from "./manual.js";
import { Xem, dangXem } from "./xem.js";
import { Room } from "./room.js";
import { AppMonitor } from "./am.js";
import { el, chu, nho, the, nut, dong, doan, nhap, loi, hetLoi, hoi, bao } from "./ui.js";
const $ = (i) => document.getElementById(i), than = $("than"), cuon = $("cuon");
const mt = new MayTinh({ kho, tram: TRAM, ve: () => tinMay(), doiViec: () => veViec(), doiAnh: () => veAnh() }), tuBieuTuong = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
let tab = "gl", con = "", canVe = false, keo = false, hen = 0, cho = null, yChinh = 0, mau, giaMau, boQuaCai = false, maDo = "", nhapMa = false, cham = false;

const b = {
  cai: null, coBang: false, cuon, sang: "", lv: 0, ve, xa, keo(v) { keo = v; if (!v) henVe(); }, dauDe(s) { $("de").textContent = s; },
  moCon(muc, c) { xa(); b.sang = muc; yChinh = cuon.scrollTop; con = c; history.pushState({ con }, ""); ve(); },
  ghi(f) { try { f(); } catch (e) { bao("Chưa lưu được: " + e.message); } },
  /** O go chu: gom lai 900 ms roi moi luu, roi o hoac doi man thi luu ngay. */
  nghe(e, k) { e.addEventListener("input", () => { hetLoi(e); clearTimeout(hen); cho = () => k(e.value.trim()); hen = setTimeout(xa, 900); }); e.addEventListener("blur", () => { xa(); henVe(); }); },
};
/** Ve lai sau khi cu cham xong han, khong thi nut dang bam bi thay mat truoc khi nhan. */
function henVe() { setTimeout(() => canVe && tinMay(), 350); }
for (const [t, v] of [["pointerdown", true], ["pointerup", false], ["pointercancel", false]]) addEventListener(t, () => { cham = v; if (!v) henVe(); }, true);
function xa() { clearTimeout(hen); const f = cho; cho = null; f?.(); }
let tay, am = null; const room = new Room(mt, { hop, ve: () => ve(true), moRoom: (ma, so) => { b.moCon("room:" + so + ":" + ma, "room:" + so + ":" + ma); } });
mt.dangXem = () => !!dangXem();
if (location.hostname === "127.0.0.1") globalThis.thu = { mt, tt: () => [!!cho, keo, cham, !!am, !!dangXem(), canVe] };
const dangGo = () => cho || keo || cham || am || dangXem() || document.querySelector("dialog[open]") || document.activeElement?.matches("input, textarea, select");
/** May tinh vua bao tin: ve lai neu nguoi dung khong dang go chu hay keo. */
function tinMay() { if (tab === "hd" && !nhapMa) return; canVe = !!dangGo(); if (!canVe) ve(true); }
function veViec() { const m = document.querySelector("[data-ld]") ? mt.dsMay() : []; for (const p of document.querySelectorAll("[data-ld]")) { const x = m.find((y) => y.k === p.dataset.ld); if (x) p.textContent = x.chu; } }
function veAnh() { for (const i of document.querySelectorAll("img[data-anh]")) { const a = mt.anh.get(i.dataset.anh); if (a && i.src !== a) { i.src = a; i.hidden = false; } } }
function moTab(t) { xa(); tab = t; nhapMa = false; b.sang = ""; ve(); mt.danhThuc(); }

function ve(giu = false) {
  xa(); canVe = false; const y = giu ? cuon.scrollTop : 0, l = el("div"), de = $("de"); de.textContent = { gl: "Giả lập", mt: "Máy tính", room: "Cùng chơi", cd: "Cài auto", hd: "Thêm" }[tab]; de.disabled = true; $("lui").hidden = !con; document.querySelector("nav").hidden = !!con;
  for (const n of document.querySelectorAll("nav button")) n.setAttribute("aria-current", n.dataset.tab === tab ? "page" : "false"); mt.xemAnh = (tab === "gl" || con.startsWith("room:")) && !document.hidden;
  try { if (tab === "hd") themTab(l); else if (con.startsWith("room:")) trongRoom(l); else if (tab === "room") room.ve(l); else if (!mt.dsMa().length) chuaNoi(l); else if (tab === "gl") giaLap(l); else if (tab === "mt") mayTinh(l); else caiDat(l); } catch (e) { console.error(e); l.append(chu("Không mở được màn này: " + e.message, "cam")); }
  than.replaceChildren(l); veAnh(); cuon.scrollTop = y;
}
function lapCai() { const nv = mt.chon()[0], x = mt.ld(nv); b.cai = new CaiDat(kho, nv, mau, giaMau, (ov, tt, doi) => mt.them(ov, tt, doi)); b.coBang = kho.doc("nv." + nv).order.length > 0; b.lv = x?.lv ?? 0; }
/** Mot dong bao chi khi co chuyen; binh thuong khong hien gi. */
function tinhTrang(l) { const s = mt.loi || (!mt.daNoi ? "Đang nối…" : !mt.pc ? "Chưa thấy máy tính. Chỉnh vẫn được lưu." : ""); if (s) l.append(chu(s, mt.loi || mt.daNoi ? "tt cam" : "tt")); }

// ---------- Gia lap ----------
function luoi(l, ds) {
  const g = el("div", "luoi"); for (const x of ds) {
    const i = el("img"), v = el("small", "viec", x.chu), ten = `LD${x.ld} ${x.ten}`.trim(); i.dataset.anh = x.k; i.alt = ""; i.hidden = true; v.dataset.ld = x.k;
    const o = el("button", "may loai" + x.loai, el("span", "khung", i), el("span", "ten1", `LD${x.ld}`, x.ten ? "  " + x.ten : ""), v), m = nut("···", "them", () => bangMay(x)); o.type = "button"; o.setAttribute("aria-label", ten); m.setAttribute("aria-label", "Mục khác " + ten); o.addEventListener("click", () => xem(x)); g.append(el("div", "o-may", o, m));
  } l.append(g);
}
function giaLap(l) {
  tinhTrang(l); const ds = mt.dsMay(); if (!ds.length) { if (mt.pc) l.append(nho("Chưa có giả lập nào đang mở.")); return; }
  const may = [...new Set(ds.map((x) => (mt.caMay(x.ma) ? x.ma : "")))]; if (may.length < 2) return luoi(l, ds);
  for (const ma of may) { l.append(el("h2", "", ma ? (mt.laRoom(ma) ? "Room " : "") + mt.tenPc(ma) : "Nhân vật")); luoi(l, ds.filter((x) => (mt.caMay(x.ma) ? x.ma : "") === ma)); }
}
function trongRoom(l) {
  const [, so, ma] = con.split(":"), r = +so ? (mt.room(ma) ?? []).find((x) => x.so === +so) : null; $("de").textContent = r?.ten ?? mt.tenPc(ma) ?? "Room"; if (+so && !r) return l.append(nho("Room này đã xóa."));
  const ds = mt.dsMay(ma).filter((x) => !r || r.ld.includes(x.ld)); if (!ds.length) return l.append(nho(mt.phong.get(ma)?.loi || "Chưa có giả lập nào đang mở.")); luoi(l, ds);
}
/** Cham hinh = vao dieu khien. */
function xem(x) {
  if (x.tat || !mt.phong.get(x.ma)?.pc) return bangMay(x); moXem({ ma: x.ma, nv: mt.caMay(x.ma) ? "" : x.nv, ld: x.ld, ten: x.ten });
}
function moXem(x) {
  document.activeElement?.blur(); history.pushState({ con, xem: 1 }, "");
  new Xem({ mt, x, ds: () => { const r = con.startsWith("room:") && +con.split(":")[1] ? mt.room(x.ma)?.find((y) => y.so === +con.split(":")[1])?.ld : null; return mt.dsMay(x.ma).filter((y) => !y.tat && (!r || r.includes(y.ld))).map((y) => ({ ma: y.ma, nv: mt.caMay(y.ma) ? "" : y.nv, ld: y.ld, ten: y.ten })); }, thoat: () => { cham = false; if (history.state?.xem) history.back(); tinMay(); } });
}

// ---------- May tinh ----------
function moAm(ma, trang = "") {
  const a = mt.am(ma); if (a !== 1) return bao(a === 0 ? "Cần cập nhật app máy tính." : "Chưa thấy máy tính."); if (trang && !mt.amTu(ma, 1, 8, 38)) return bao("Cần cập nhật app máy tính.");
  history.pushState({ con, am: 1 }, ""); am = new AppMonitor({ mt, ma, goc: document.body, ten: mt.tenPc(ma), trang, khiDong: () => { am = null; if (history.state?.am) history.back(); tinMay(); } }); am.mo();
}
function mayTinh(l) {
  const ds = mt.dsPc(); if (!ds.length) { l.append(nho("Trên app máy tính, bấm Nối điện thoại rồi chọn Cả máy tính, sau đó nhập mã ở đây.")); oMa(l, "Thêm máy tính"); return; }
  for (const ma of ds) {
    const p = mt.phong.get(ma), tt = p?.tt ?? {}, t = the(l, mt.tenPc(ma) || "Máy tính"); if (!p?.pc) { t.append(nho(p?.noi ? "Máy tính đang tắt." : "Đang nối…")); }
    const so = Math.max(1, Math.min(8, tt.man ?? 1)); for (let i = 0; i < so; i++) t.append(nut(so > 1 ? `Điều khiển màn hình ${i + 1}` : "Điều khiển máy tính", "chinh het", () => !p?.pc ? bao("Máy tính đang tắt.") : tt.dk === 1 ? moXem({ ma, nv: "", ld: -i, ten: "" }) : bao("Trên máy tính, tick Điều khiển cả máy tính.")));
    t.append(el("div", "hang", nut("App monitor", "phu", () => moAm(ma)), nut("Tạo giả lập", "phu", () => moAm(ma, "gl+")))); t.append(el("div", "hang", nut("Sửa tên", "tron", () => suaTen(ma)), nut("Xóa", "tron do", async () => { if (await hoi("Xóa máy tính này?", "Muốn nối lại phải lấy mã mới.", "Xóa")) { mt.xoaMa(ma); ve(); } })));
  }
  if (nhapMa) oMa(l, "Thêm máy tính"); else l.append(nut("Thêm máy tính", "phu het", () => { nhapMa = true; ve(); }));
}
function suaTen(ma) { const [d, dongLai] = hop("Sửa tên máy tính"), e = nhap(d, "Tên", mt.tenPc(ma)); d.append(nut("Lưu", "chinh het", () => { mt.doiTen(ma, e.value.trim().slice(0, 40)); dongLai(); ve(); })); d.showModal(); }
/** Hop duoi man: tra ve [hop, dong()]. */
function hop(ten) { const d = el("dialog", "hop", el("h2", "", ten)), dongLai = () => { d.close(); d.remove(); if (canVe) tinMay(); }; d.addEventListener("cancel", (e) => { e.preventDefault(); dongLai(); }); d.addEventListener("click", (e) => e.target === d && dongLai()); document.body.append(d); return [d, dongLai]; }
function bangMay(x) {
  const [d, dongLai] = hop(`LD${x.ld}${x.ten ? "  " + x.ten : ""}`), i = el("img", "to"), viec = async (v, s) => { dongLai(); bao((await mt.viecLd(x, v)) || s); }; i.dataset.anh = x.k; i.alt = ""; i.hidden = true; d.append(i, nho(x.chu));
  for (const [t, c] of (x.sc ?? []).slice(-3)) if (typeof c === "string") d.append(nho(`${new Date(t > 1e12 ? t : t * 1000).toTimeString().slice(0, 5)}  ${c}`));
  if (x.nv && mt.coCaiDat(x.nv) || mt.ld(x.nv)) d.append(nut("Cài auto", "chinh het", () => { dongLai(); mt.chonMot(x.nv); moTab("cd"); }));
  const m = x.tat ? [nut("Bật giả lập", "phu", () => viec("ld", "Đang bật, chờ 1 phút."))] : [nut("Mở lại game", "phu", () => viec("game", "Đang mở, chờ 1 phút.")), nut("Khởi động lại", "phu", async () => { dongLai(); if (await hoi(`Khởi động lại LD${x.ld}?`, "", "Khởi động lại")) bao((await mt.viecLd(x, "ld")) || "Đang khởi động lại, chờ 2 phút."); })];
  if (!x.tat && mt.tt(x.ma)?.tat === 1) m.push(nut("Tắt", "phu", async () => { dongLai(); if (await hoi(`Tắt LD${x.ld}?`, "", "Tắt")) bao((await mt.viecLd(x, "tat")) || "Đang tắt, chờ nửa phút."); }));
  if (mt.amTu(x.ma, 1, 8, 38)) d.append(nut("Cấu hình giả lập", "phu het", () => { dongLai(); moAm(x.ma, "gl:" + x.ld); }));
  if (x.cu || !mt.phong.get(x.ma)?.pc) for (const n of m) n.disabled = true; d.append(el("div", "hang", ...m)); d.tabIndex = -1; d.showModal(); d.focus(); veAnh();
}

// ---------- Cai auto ----------
function chonMay() {
  const [d, dongLai] = hop("Chỉnh cho"); for (const x of mt.ds) {
    const k = el("input", "tick"); k.type = "checkbox"; k.checked = mt.chon().includes(x.nv); k.setAttribute("aria-label", `LD${x.ld} ${x.ten}`); k.addEventListener("change", () => mt.doiChon(x.nv));
    const h = dong(d, `LD${x.ld}  ${x.ten}`, null, k); h.addEventListener("click", (e) => e.target !== k && k.click());
  } d.append(nut("Xong", "chinh het", () => { dongLai(); ve(); })); d.tabIndex = -1; d.showModal(); d.focus();
}
function caiDat(l) {
  if (con) { if (!mt.coCaiDat(mt.chon()[0])) { con = ""; return caiDat(l); } lapCai(); if (con.startsWith("ct:")) tay.chiTiet(l, con.slice(3)); else tay.nhom(l, con.slice(3)); return; }
  const c = mt.chon(), x = mt.ld(c[0]), de = $("de"); if (mt.ds.length) { de.disabled = false; de.textContent = !c.length ? "Chọn giả lập" : c.length > 1 ? `${c.length} giả lập` : x ? `LD${x.ld}  ${x.ten}` : "LD chưa mở"; }
  tinhTrang(l); if (!c.length) { if (mt.ds.length) l.append(nut("Chọn giả lập", "chinh het", chonMay)); return; }
  const cd = mt.cheDo(c[0]); l.append(doan([["auto", "Auto 100%"], ["manual", "Manual"], ["smartpk", "SmartPK"]], cd, (v) => doiCheDo(v)));
  if (cd === "auto") return l.append(nho("Tự làm hết, không cần cài.")); if (cd === "smartpk") { l.append(nho("Chỉnh trong bảng SmartPK trên máy tính.")); if (x && "dn" in x && !x.sp) dangNhapSpk(l, c, x); return; }
  if (!mt.coCaiDat(c[0])) return l.append(nho("Đang lấy cài đặt…")); lapCai(); tay.ve(l);
}
/** User 30/12: nhap tai khoan SmartPK tai day. Chu dang go chi giu trong bo nho, gui xong thi xoa mat khau va ma. */
const dn = { tk: "", mk: "", vip: "", loi: "" };
function dangNhapSpk(l, c, x) {
  const t = the(l), o = (k, ten) => { const e = nhap(t, ten, dn[k]); e.autocapitalize = "none"; e.autocomplete = "off"; e.addEventListener("input", () => { dn[k] = e.value; }); return e; };
  o("tk", "Tài khoản SmartPK"); o("mk", "Mật khẩu").type = "password"; if (c.length === 1) o("vip", "Mã VIP (nếu có)");
  const s = dn.loi || x.dn[0]; if (s) t.append(nho(s));
  t.append(nut("Đăng nhập", "chinh het", async () => {
    const tk = dn.tk.trim(), vip = c.length === 1 ? dn.vip.trim() : ""; if (!tk || !dn.mk) return bao(tk ? "Chưa nhập mật khẩu" : "Chưa nhập tài khoản");
    dn.loi = ""; for (const nv of c) { const y = mt.ld(nv); if (y) dn.loi ||= await mt.viecLd(y, "dn", { tk, mk: dn.mk, ...(vip ? { vip } : {}) }); }
    if (!dn.loi) dn.mk = dn.vip = ""; bao(dn.loi || "Đã gửi, chờ đăng nhập."); ve(true);
  }));
}
function doiCheDo(v) {
  if (v === "smartpk") for (const nv of mt.chon()) { const x = mt.ld(nv); if (x && x.spk !== 1) return bao("spk" in x ? `LD${x.ld} chưa cài SmartPK.` : "Cần cập nhật app máy tính."); }
  b.ghi(() => mt.datCheDo(v)); ve(true);
}

// ---------- Noi may tinh ----------
function oMa(l, ten) {
  const t = the(l, ten), e = nhap(t, "Mã 20 chữ và số", maDo); e.autocapitalize = "characters"; e.placeholder = "XXXX-XXXX-XXXX-XXXX-XXXX"; e.addEventListener("input", () => { maDo = e.value; hetLoi(e); });
  const noi = () => { const r = mt.ghep(e.value); if (r) return loi(e, r); nhapMa = false; maDo = ""; document.activeElement?.blur(); moTab(tab === "mt" ? "mt" : "gl"); mt.batDau(); };
  if (navigator.clipboard?.readText) t.append(el("div", "hang", nut("Dán mã", "phu", async () => { try { e.value = (await navigator.clipboard.readText()).trim().slice(0, 600); maDo = e.value; hetLoi(e); } catch { bao("Hãy giữ vào ô rồi chọn Dán."); } }), nut("Nối", "chinh", noi))); else t.append(nut("Nối", "chinh het", noi));
  t.append(nho("Lấy mã: trên máy tính, mở app và bấm Nối điện thoại. Mã dùng trong 5 phút."));
}
function chuaNoi(l) { if (!tuBieuTuong && !boQuaCai) { themManHinh(l); l.append(nut("Dùng trong trình duyệt", "tron het", () => { boQuaCai = true; ve(); })); } else oMa(l, "Nối máy tính"); }

// ---------- Them ----------
function buoc(t, ...ds) { const o = el("ol"); for (const x of ds) o.append(el("li", "", el("b", "", x))); t.append(o); }
function themManHinh(l) { buoc(the(l, "Thêm vào màn hình chính"), "Mở trang này bằng Safari", "Bấm Chia sẻ", "Chọn Thêm vào MH chính", "Mở AutoFree từ biểu tượng"); }
function themTab(l) {
  const mas = mt.dsMa(); if (nhapMa || !mas.length) oMa(l, "Nối máy tính");
  if (mas.length) { const a = the(l, "Mã đã nối"); for (const ma of mas) { const ten = mt.tenMa(ma); dong(a, ten, null, nut("Xóa", "tron do", async () => { if (await hoi("Xóa mã này?", ten, "Xóa")) { mt.xoaMa(ma); ve(); } })); } if (!nhapMa) a.append(nut("Thêm mã", "phu het", () => { nhapMa = true; ve(); })); }
  if (!tuBieuTuong) themManHinh(l);
  const g = the(l), a = el("a", "nut phu het", "Nhập gifcode"); a.href = "https://giftcode.vnggames.com/"; a.target = "_blank"; a.rel = "noopener noreferrer"; g.append(a); l.append(nho("AutoFree " + BAN));
}

$("de").addEventListener("click", chonMay);
$("lui").addEventListener("click", () => history.back());
addEventListener("popstate", (e) => { if (dangXem() && !e.state?.xem) return dangXem().thoat(); if (am && !e.state?.am) { if (am.lui()) history.pushState({ con, am: 1 }, ""); return; } xa(); document.activeElement?.blur(); for (const d of document.querySelectorAll("dialog")) d.remove(); const cu = con; con = e.state?.con ?? ""; ve(); if (cu && !con) cuon.scrollTop = yChinh; });
for (const n of document.querySelectorAll("nav button")) n.addEventListener("click", () => moTab(n.dataset.tab));
// iOS dung moi viec khi an app: luu ngay phan dang go, mo lai thi noi lai lien
document.addEventListener("visibilitychange", () => { mt.xemAnh = (tab === "gl" || con.startsWith("room:")) && !document.hidden; if (document.hidden) { xa(); mt.dung(); } else mt.batDau(); }); addEventListener("pagehide", xa); addEventListener("online", () => { mt.dung(); mt.batDau(); });
let rong = innerWidth; addEventListener("resize", () => { if (innerWidth !== rong) { rong = innerWidth; tinMay(); } });
history.replaceState({ con: "" }, "");
try {
  const [m, bc] = await Promise.all(["mau", "bo_cuc"].map(async (t) => { const r = await fetch(`du_lieu/${t}.json`); if (!r.ok) throw new Error(t); return r.json(); })); mau = m; giaMau = lamMau(m); tay = new Manual(b, bc); ve(); if (!document.hidden) mt.batDau();
} catch (e) { console.error(e); than.replaceChildren(chu("Không tải được dữ liệu của trang.", "cam"), nut("Tải lại", "chinh het", () => location.reload())); }
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
