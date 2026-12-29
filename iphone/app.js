import { TRAM, BAN } from "./cau_hinh.js";
import { kho } from "./kho.js";
import { MayTinh } from "./may_tinh.js";
import { CaiDat, lamMau } from "./cai_dat.js";
import { Manual } from "./manual.js";
import { el, chu, nho, the, nut, dong, nhap, loi, hetLoi, hoi, bao } from "./ui.js";
const $ = (i) => document.getElementById(i), than = $("than"), cuon = $("cuon");
const mt = new MayTinh({ kho, tram: TRAM, ve: () => tinMay(), doiViec: () => veViec() }), tuBieuTuong = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
let tab = "cd", con = "", moDs = false, nhapMa = false, canVe = false, keo = false, hen = 0, cho = null, yChinh = 0, mau, giaMau, boQuaCai = false, maDo = "", cham = false;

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
function tinMay() { if (tab !== "cd") return; canVe = !!dangGo(); if (!canVe) ve(true); }
function veViec() { for (const p of document.querySelectorAll("[data-viec]")) p.textContent = mt.viec(p.dataset.viec); }

function ve(giu = false) {
  xa(); canVe = false; const y = giu ? cuon.scrollTop : 0, l = el("div"); $("de").textContent = "AutoFree"; $("lui").hidden = !con; document.querySelector("nav").hidden = !!con; for (const n of document.querySelectorAll("nav button")) n.setAttribute("aria-current", n.dataset.tab === tab ? "page" : "false");
  try { if (tab === "hd") huongDan(l); else caiDat(l); } catch (e) { console.error(e); l.append(chu("Không mở được màn này: " + e.message, "cam")); }
  than.replaceChildren(l); veViec(); cuon.scrollTop = y;
}
function lapCai() { const nv = mt.chon()[0], x = mt.ld(nv); b.cai = new CaiDat(kho, nv, mau, giaMau, (ov, tt, doi) => mt.them(ov, tt, doi)); b.coBang = kho.doc("nv." + nv).order.length > 0; b.lv = x?.lv ?? 0; }

// ---------- Cai auto ----------
function caiDat(l) {
  if (con) { if (!mt.coCaiDat(mt.chon()[0])) { con = ""; return caiDat(l); } lapCai(); if (con.startsWith("ct:")) tay.chiTiet(l, con.slice(3)); else tay.nhom(l, con.slice(3)); return; }
  if (!manMay(l)) return; lapCai(); tay.ve(l);
}
function oMa(l, ten) {
  const t = the(l, ten); t.append(nho("Mỗi nhân vật có một mã riêng, dùng được trong 5 phút. Trong game trên giả lập, bấm bánh răng rồi Copy mã. Hoặc xem ở app máy tính: Cài Auto, bấm Nối điện thoại."));
  const e = nhap(t, "Mã 20 chữ và số", maDo); e.autocapitalize = "characters"; e.placeholder = "XXXX-XXXX-XXXX-XXXX-XXXX"; e.addEventListener("input", () => { maDo = e.value; hetLoi(e); });
  const noi = () => { const r = mt.ghep(e.value); if (r) return loi(e, r); nhapMa = false; maDo = ""; ve(); mt.batDau(); };
  if (navigator.clipboard?.readText) t.append(nut("Dán mã", "phu het", async () => { try { e.value = (await navigator.clipboard.readText()).trim().slice(0, 60); maDo = e.value; hetLoi(e); } catch { bao("Safari không cho dán, hãy giữ vào ô rồi chọn Dán."); } })); t.append(nut("Nối", "chinh het", noi)); return t;
}
/** true = da chon nhan vat va co cai dat, ve tiep cac muc Manual. */
function manMay(l) {
  const mas = mt.dsMa();
  if (!mas.length) { if (!tuBieuTuong && !boQuaCai) { themManHinh(l); l.append(nut("Dùng luôn trong trình duyệt", "tron het", () => { boQuaCai = true; ve(); })); return false; } oMa(l, "Nối với máy tính"); return false; }
  if (nhapMa) { oMa(l, "Thêm nhân vật").append(nut("Quay lại", "tron het", () => { nhapMa = false; ve(); })); return false; }
  const c = mt.chon(), gon = c.length > 0 && !moDs, t = the(l, gon ? null : "Chỉnh cho giả lập nào?"), viec = (d, nv) => { const p = el("small", "viec"); p.dataset.viec = nv; d.querySelector(".ten").append(p); };
  const tt = mt.loi || (!mt.daNoi ? "Đang nối…" : !mt.pc ? "Chưa thấy máy tính. Nếu app máy tính đang tắt, chỉnh bây giờ vẫn được lưu, mở app lên là tự nhận. Nếu app đang mở thì mã đã bị ngắt, hãy xóa mã cũ và nhập mã mới." : mt.choGui() ? "Đang gửi…" : "Đã nối với máy tính");
  if (gon) { const s = c.map((nv) => { const x = mt.ld(nv); return x ? `LD${x.ld}` + (c.length === 1 ? "  " + x.ten : "") : "LD chưa mở"; }).join(", "), d = dong(t, s, null, nut("Đổi", "phu", () => { moDs = true; mt.donDs(); ve(); })); if (c.length === 1) viec(d, c[0]); }
  t.append(chu(tt, mt.loi || (mt.daNoi && !mt.pc) ? "tt cam" : "tt"));
  if (!gon) {
    if (mt.daNoi && !mt.ds.length) t.append(nho("Chưa có giả lập nào đang trong game."));
    for (const x of mt.ds) {
      const k = el("input", "tick"), CD = { manual: "", auto: ", đang Auto 100%", smartpk: ", đang SmartPK" }; k.type = "checkbox"; k.checked = c.includes(x.nv); k.setAttribute("aria-label", `LD${x.ld} ${x.ten}`); k.addEventListener("change", () => { moDs = true; mt.doiChon(x.nv); k.blur(); ve(true); });
      viec(dong(t, `LD${x.ld}  ${x.ten}`, x.vang ? "Chưa vào game" : `S${x.sv}, cấp ${x.lv}${CD[x.cd] ?? ", đang tắt auto"}${x.cho > 0 ? `, chờ game nhận ${x.cho} mục` : ""}`, k), x.nv);
    }
    if (c.length) t.append(nut("Xong", "chinh het", () => { moDs = false; ve(); })); t.append(nut("Thêm nhân vật bằng mã", "tron het", () => { nhapMa = true; ve(); }));
    const a = the(l, "Mã đã nhập"); for (const ma of mas) { const ten = mt.tenMa(ma); dong(a, ten, null, nut("Xóa", "tron do", async () => { if (await hoi("Xóa mã này?", ten + " sẽ không chỉnh được từ điện thoại này nữa. Cài đặt trên máy tính giữ nguyên.", "Xóa")) { mt.xoaMa(ma); ve(); } })); }
  }
  if (!c.length) { l.append(nho("Chọn ít nhất một giả lập để chỉnh.")); return false; } const x = mt.ld(c[0]), ten = x ? "LD" + x.ld : "giả lập đã chọn";
  if (!mt.coCaiDat(c[0])) { l.append(nho(`Đang lấy cài đặt của ${ten}…`)); return false; }
  if (c.length > 1) l.append(nho(`Đang hiện cài đặt của ${ten}. Sửa mục nào thì gửi mục đó tới cả ${c.length} giả lập đã chọn.`));
  if (x?.cd === "auto") l.append(chu(ten + " đang ở Auto 100%, cài đặt này chỉ chạy khi chuyển sang Manual.", "cam")); return true;
}

// ---------- Huong dan ----------
function buoc(t, ...ds) { const o = el("ol"); for (const [x, y] of ds) o.append(el("li", "", el("b", "", x), y ? el("span", "", y) : null)); t.append(o); }
function themManHinh(l) {
  const t = the(l, "Thêm AutoFree vào màn hình chính"); buoc(t, ["Mở trang này bằng Safari", "Nếu đang xem trong Zalo hay Facebook, hãy mở bằng Safari trước."], ["Bấm nút Chia sẻ", "Hình ô vuông có mũi tên đi lên. Không thấy thì bấm dấu ba chấm trước."], ["Chọn Thêm vào MH chính, rồi bấm Thêm", "Có dòng Mở dưới dạng ứng dụng web thì để bật."], ["Mở AutoFree từ biểu tượng rồi mới nhập mã", "Mã nhập trong Safari không chuyển sang biểu tượng, mà mỗi mã chỉ dùng cho một nơi."]);
}
function huongDan(l) {
  if (!tuBieuTuong) themManHinh(l);
  buoc(the(l, "Nối với máy tính"), ["Mở AutoFree trên máy tính, cho nhân vật vào game"], ["Lấy mã", "Trong game bấm bánh răng rồi Copy mã, hoặc vào Cài Auto, bấm Nối điện thoại."], ["Nhập mã ở tab Cài auto trong 5 phút", "Mỗi nhân vật một mã. Nối rồi thì dùng mãi, không cần nhập lại."]);
  const i = the(l, "iPhone làm được gì"); i.append(chu("Bản iPhone chỉnh auto cho nhân vật đang chạy trên máy tính, kể cả khi bạn dùng 4G."), chu("Auto không chạy trong game trên iPhone, vì iOS không cho ứng dụng này can thiệp ứng dụng khác. Muốn auto ngay trên điện thoại thì cần máy Android."));
  const g = the(l, "Nhập gifcode"), a = el("a", "nut phu het", "Mở trang nhập gifcode của VNGGames"); a.href = "https://giftcode.vnggames.com/"; a.target = "_blank"; a.rel = "noopener noreferrer"; g.append(chu("Nhập trên trang chính thức của nhà phát hành."), a); l.append(nho("Mã nối và cài đặt chỉ lưu trên iPhone này. Bản " + BAN));
}

$("lui").addEventListener("click", () => history.back());
addEventListener("popstate", (e) => { xa(); document.activeElement?.blur(); for (const d of document.querySelectorAll("dialog")) d.remove(); const cu = con; con = e.state?.con ?? ""; ve(); if (cu && !con) cuon.scrollTop = yChinh; });
for (const n of document.querySelectorAll("nav button")) n.addEventListener("click", () => { xa(); tab = n.dataset.tab; b.sang = ""; ve(); });
// iOS dung moi viec khi an app: luu ngay phan dang go, mo lai thi noi lai lien
document.addEventListener("visibilitychange", () => { if (document.hidden) { xa(); mt.dung(); } else mt.batDau(); }); addEventListener("pagehide", xa); addEventListener("online", () => { mt.dung(); mt.batDau(); });
let rong = innerWidth; addEventListener("resize", () => { if (innerWidth !== rong) { rong = innerWidth; tinMay(); } });
history.replaceState({ con: "" }, "");
try {
  const [m, bc] = await Promise.all(["mau", "bo_cuc"].map(async (t) => { const r = await fetch(`du_lieu/${t}.json`); if (!r.ok) throw new Error(t); return r.json(); })); mau = m; giaMau = lamMau(m); tay = new Manual(b, bc); ve(); if (!document.hidden) mt.batDau();
} catch (e) { console.error(e); than.replaceChildren(chu("Không tải được dữ liệu của trang.", "cam"), nut("Tải lại", "chinh het", () => location.reload())); }
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
