import { TRAM, BAN } from "./cau_hinh.js";
import { kho } from "./kho.js";
import { MayTinh } from "./may_tinh.js";
import { CaiDat, lamMau } from "./cai_dat.js";
import { Manual } from "./manual.js";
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
let tay;
const dangGo = () => cho || keo || cham || document.querySelector("dialog[open]") || document.activeElement?.matches("input, textarea, select");
/** May tinh vua bao tin: ve lai neu nguoi dung khong dang go chu hay keo. */
function tinMay() { if (tab === "hd" && !nhapMa) return; canVe = !!dangGo(); if (!canVe) ve(true); }
function veViec() { const m = document.querySelector("[data-ld]") ? mt.dsMay() : []; for (const p of document.querySelectorAll("[data-ld]")) { const x = m.find((y) => y.ld === +p.dataset.ld); if (x) p.textContent = x.chu; } }
function veAnh() { for (const i of document.querySelectorAll("img[data-anh]")) { const a = mt.anh.get(+i.dataset.anh); if (a && i.src !== a) { i.src = a; i.hidden = false; } } }
function moTab(t) { xa(); tab = t; nhapMa = false; b.sang = ""; ve(); mt.danhThuc(); }

function ve(giu = false) {
  xa(); canVe = false; const y = giu ? cuon.scrollTop : 0, l = el("div"), de = $("de"); de.textContent = { gl: "Giả lập", cd: "Cài auto", hd: "Thêm" }[tab]; de.disabled = true; $("lui").hidden = !con; document.querySelector("nav").hidden = !!con;
  for (const n of document.querySelectorAll("nav button")) n.setAttribute("aria-current", n.dataset.tab === tab ? "page" : "false"); mt.xemAnh = tab === "gl" && !document.hidden;
  try { if (tab === "hd") themTab(l); else if (!mt.dsMa().length) chuaNoi(l); else if (tab === "gl") giaLap(l); else caiDat(l); } catch (e) { console.error(e); l.append(chu("Không mở được màn này: " + e.message, "cam")); }
  than.replaceChildren(l); veAnh(); cuon.scrollTop = y;
}
function lapCai() { const nv = mt.chon()[0], x = mt.ld(nv); b.cai = new CaiDat(kho, nv, mau, giaMau, (ov, tt, doi) => mt.them(ov, tt, doi)); b.coBang = kho.doc("nv." + nv).order.length > 0; b.lv = x?.lv ?? 0; }
/** Mot dong bao chi khi co chuyen; binh thuong khong hien gi. */
function tinhTrang(l) { const s = mt.loi || (!mt.daNoi ? "Đang nối…" : !mt.pc ? "Chưa thấy máy tính. Chỉnh vẫn được lưu." : ""); if (s) l.append(chu(s, mt.loi || mt.daNoi ? "tt cam" : "tt")); }

// ---------- Gia lap ----------
function giaLap(l) {
  tinhTrang(l); const ds = mt.dsMay(); if (!ds.length) { if (mt.pc) l.append(nho("Chưa có giả lập nào đang mở.")); return; }
  const g = el("div", "luoi"); for (const x of ds) {
    const i = el("img"), v = el("small", "viec", x.chu); i.dataset.anh = x.ld; i.alt = ""; i.hidden = true; v.dataset.ld = x.ld;
    const o = el("button", "may loai" + x.loai, el("span", "khung", i), el("span", "ten1", `LD${x.ld}`, x.ten ? "  " + x.ten : ""), v); o.type = "button"; o.setAttribute("aria-label", `LD${x.ld} ${x.ten}`.trim()); o.addEventListener("click", () => bangMay(x)); g.append(o);
  } l.append(g);
}
/** Hop duoi man: tra ve [hop, dong()]. */
function hop(ten) { const d = el("dialog", "hop", el("h2", "", ten)), dongLai = () => { d.close(); d.remove(); if (canVe) tinMay(); }; d.addEventListener("cancel", (e) => { e.preventDefault(); dongLai(); }); d.addEventListener("click", (e) => e.target === d && dongLai()); document.body.append(d); return [d, dongLai]; }
function bangMay(x) {
  const [d, dongLai] = hop(`LD${x.ld}${x.ten ? "  " + x.ten : ""}`), i = el("img", "to"), viec = async (v, s) => { dongLai(); bao((await mt.viecLd(x, v)) || s); }; i.dataset.anh = x.ld; i.alt = ""; i.hidden = true; d.append(i, nho(x.chu));
  for (const [t, c] of (x.sc ?? []).slice(-3)) if (typeof c === "string") d.append(nho(`${new Date(t > 1e12 ? t : t * 1000).toTimeString().slice(0, 5)}  ${c}`));
  if (x.nv && mt.coCaiDat(x.nv) || mt.ld(x.nv)) d.append(nut("Cài auto", "chinh het", () => { dongLai(); mt.chonMot(x.nv); moTab("cd"); }));
  const m = x.tat ? [nut("Bật giả lập", "phu", () => viec("ld", "Đang bật, chờ 1 phút."))] : [nut("Mở lại game", "phu", () => viec("game", "Đang mở, chờ 1 phút.")), nut("Khởi động lại", "phu", async () => { dongLai(); if (await hoi(`Khởi động lại LD${x.ld}?`, "", "Khởi động lại")) bao((await mt.viecLd(x, "ld")) || "Đang khởi động lại, chờ 2 phút."); })];
  if (x.cu || !mt.pc) for (const n of m) n.disabled = true; d.append(el("div", "hang", ...m)); d.tabIndex = -1; d.showModal(); d.focus(); veAnh();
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
  if (cd === "auto") return l.append(nho("Tự làm hết, không cần cài.")); if (cd === "smartpk") return l.append(nho("Chỉnh trong bảng SmartPK trên máy tính."));
  if (!mt.coCaiDat(c[0])) return l.append(nho("Đang lấy cài đặt…")); lapCai(); tay.ve(l);
}
function doiCheDo(v) {
  if (v === "smartpk") for (const nv of mt.chon()) { const x = mt.ld(nv); if (x && x.spk !== 1) return bao("spk" in x ? `LD${x.ld} chưa cài SmartPK.` : "Cần cập nhật app máy tính."); }
  b.ghi(() => mt.datCheDo(v)); ve(true);
}

// ---------- Noi may tinh ----------
function oMa(l, ten) {
  const t = the(l, ten), e = nhap(t, "Mã 20 chữ và số", maDo); e.autocapitalize = "characters"; e.placeholder = "XXXX-XXXX-XXXX-XXXX-XXXX"; e.addEventListener("input", () => { maDo = e.value; hetLoi(e); });
  const noi = () => { const r = mt.ghep(e.value); if (r) return loi(e, r); nhapMa = false; maDo = ""; document.activeElement?.blur(); moTab("cd"); mt.batDau(); };
  if (navigator.clipboard?.readText) t.append(el("div", "hang", nut("Dán mã", "phu", async () => { try { e.value = (await navigator.clipboard.readText()).trim().slice(0, 60); maDo = e.value; hetLoi(e); } catch { bao("Hãy giữ vào ô rồi chọn Dán."); } }), nut("Nối", "chinh", noi))); else t.append(nut("Nối", "chinh het", noi));
  t.append(nho("Lấy mã: trên máy tính vào Cài Auto, bấm Nối điện thoại. Mã dùng trong 5 phút."));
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
addEventListener("popstate", (e) => { xa(); document.activeElement?.blur(); for (const d of document.querySelectorAll("dialog")) d.remove(); const cu = con; con = e.state?.con ?? ""; ve(); if (cu && !con) cuon.scrollTop = yChinh; });
for (const n of document.querySelectorAll("nav button")) n.addEventListener("click", () => moTab(n.dataset.tab));
// iOS dung moi viec khi an app: luu ngay phan dang go, mo lai thi noi lai lien
document.addEventListener("visibilitychange", () => { mt.xemAnh = tab === "gl" && !document.hidden; if (document.hidden) { xa(); mt.dung(); } else mt.batDau(); }); addEventListener("pagehide", xa); addEventListener("online", () => { mt.dung(); mt.batDau(); });
let rong = innerWidth; addEventListener("resize", () => { if (innerWidth !== rong) { rong = innerWidth; tinMay(); } });
history.replaceState({ con: "" }, "");
try {
  const [m, bc] = await Promise.all(["mau", "bo_cuc"].map(async (t) => { const r = await fetch(`du_lieu/${t}.json`); if (!r.ok) throw new Error(t); return r.json(); })); mau = m; giaMau = lamMau(m); tay = new Manual(b, bc); ve(); if (!document.hidden) mt.batDau();
} catch (e) { console.error(e); than.replaceChildren(chu("Không tải được dữ liệu của trang.", "cam"), nut("Tải lại", "chinh het", () => location.reload())); }
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
