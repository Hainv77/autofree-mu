// Tab Cung choi: room cua minh va room da vao. Chuyen tu Room.java; quyen deu do app may tinh kiem.
import { el, chu, nho, the, nut, dong, nhap, hoi, bao } from "./ui.js";
const NGAY = 86400, HAN = [["Không hạn", 0], ["1 ngày", 1], ["3 ngày", 3], ["7 ngày", 7], ["15 ngày", 15], ["30 ngày", 30], ["90 ngày", 90]];
export const chuHan = (h, nay = Date.now() / 1000) => { if (!h) return ""; const con = h - nay, d = new Date(h * 1000), n = `(${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")})`; return con <= 0 ? "Hết hạn " + n : con < NGAY ? `Còn ${Math.max(1, Math.floor(con / 3600))} giờ ${n}` : `Còn ${Math.round(con / NGAY)} ngày ${n}`; };
const tin = (r) => `Mời bạn vào Room ${r.ten} trên AutoFree.\n1. Cài app AutoFree: https://hainv77.github.io/autofree-mu/\n2. Chép cả tin này, mở app, bấm Cùng chơi rồi Vào room.\n3. Bấm Dán rồi bấm Vào.\nMã room: ${r.ma}${"hm" in r ? "\nMã dùng được trong 12 giờ." : ""}`;

export class Room {
  /** b: { hop, ve, moRoom(ma), nhapMa(l) } cua app.js. */
  constructor(mt, b) { this.mt = mt; this.b = b; }
  ve(l) {
    const mt = this.mt, pc = mt.dsPc(), vao = mt.dsRoomVao(); l.append(el("div", "hang", nut("Vào room", "phu", () => this.vao()), nut("Tạo room", "chinh", () => this.sua(pc))));
    for (const ma of pc) { const ds = mt.room(ma) ?? []; if (!ds.length) continue; const t = the(l, "Room của tôi"); for (const r of ds) this.the1(t, r.ten, [`${r.nguoi ?? 0} người`, `${r.ld.length} giả lập`, chuHan(r.han)], () => this.b.moRoom(ma, r.so), () => this.menu(ma, r)); }
    if (vao.length) { const t = the(l, "Room đã vào"); for (const ma of vao) { const p = mt.phong.get(ma), n = mt.dsMay(ma).length; this.the1(t, mt.tenPc(ma) || "Room", [p?.loi || (!p?.noi ? "Đang nối…" : p.pc ? n + " giả lập" : "Máy chủ room đang tắt")], () => this.b.moRoom(ma, 0), async () => { if (await hoi("Rời room?", "Muốn vào lại phải có mã.", "Rời room")) { mt.roiRoom(ma); this.b.ve(); } }, "Rời"); } }
    if (!vao.length && !pc.some((ma) => mt.room(ma)?.length)) l.append(nho("Tạo room gồm vài giả lập rồi gửi mã. Ai có mã thì vào điều khiển đúng các giả lập đó."));
  }
  the1(t, ten, phu, mo, menu, chuMenu = "···") { const d = dong(t, ten, phu.filter(Boolean).join(" · "), nut(chuMenu, "tron", (e) => { e.stopPropagation(); menu(); })), n = d.querySelector(".ten"); n.setAttribute("role", "button"); n.tabIndex = 0; n.addEventListener("click", mo); n.addEventListener("keydown", (e) => e.key === "Enter" && mo()); }
  vao() { const [d, dong0] = this.b.hop("Vào room"); const e = nhap(d, "Mã room, hoặc dán cả tin nhắn", "", true), lam = () => { const s = this.mt.ghep(e.value); if (s) return bao(s); dong0(); this.mt.batDau(); this.b.ve(); bao("Đang vào room…"); };
    d.append(el("div", "hang", nut("Dán", "phu", async () => { try { e.value = await navigator.clipboard.readText(); } catch { bao("Hãy giữ vào ô rồi chọn Dán."); } }), nut("Vào", "chinh", lam))); d.showModal(); }
  async lam(ma, l, xong) { bao("Đang gửi…"); const s = await this.mt.lenhRoom(ma, l); bao(s || xong); this.b.ve(); return !s; }
  menu(ma, r) {
    const [d, dong0] = this.b.hop(r.ten), m = (t, k, lop = "phu het") => d.append(nut(t, lop, () => { dong0(); k(); }));
    m("Gửi mã", () => this.gui(r)); m("Chép mã", () => this.chep(r)); m("Sửa", () => this.sua([ma], r)); m("Hạn" + (r.han ? ": " + chuHan(r.han) : ""), () => this.chonHan((h) => this.lam(ma, { v: "han", so: r.so, han: h }, h ? "Đã lưu hạn." : "Đã bỏ hạn.")));
    m("Đổi mã", async () => { if (await hoi("Đổi mã room?", "Mọi người trong room sẽ bị ngắt, muốn vào lại phải có mã mới.", "Đổi mã")) this.lam(ma, { v: "doi", so: r.so }, "Đã đổi mã."); });
    m("Xóa room", async () => { if (await hoi("Xóa room?", "Mọi người trong room sẽ bị ngắt.", "Xóa")) this.lam(ma, { v: "xoa", so: r.so }, "Đã xóa room."); }, "do het"); d.showModal();
  }
  async chep(r) { try { await navigator.clipboard.writeText(tin(r)); bao("Đã chép mã kèm hướng dẫn."); } catch { bao("Không chép được, hãy bấm Gửi mã."); } }
  async gui(r) { if (!navigator.share) return this.chep(r); try { await navigator.share({ text: tin(r) }); } catch (e) { if (e.name !== "AbortError") this.chep(r); } }
  chonHan(k) { const [d, dong0] = this.b.hop("Hạn dùng"); for (const [t, n] of HAN) d.append(nut(t, "phu het", () => { dong0(); k(n ? Math.floor(Date.now() / 1000) + n * NGAY + 60 : 0); })); d.showModal(); }
  /** r rong = tao moi. */
  sua(pc, r = null) {
    if (!pc.length) return bao("Tạo room cần mã của cả máy tính."); const mt = this.mt, [d, dong0] = this.b.hop(r ? "Sửa room" : "Tạo room"); let ma = pc[0], han = 0; const ten = nhap(d, "Tên room", r?.ten ?? ""), cho = el("div", "cot-chon"), chon = new Set(r?.ld ?? []); ten.maxLength = 30;
    const veDs = () => { cho.replaceChildren(); const ds = mt.dsMay(ma), co = new Set(ds.map((x) => x.ld)); for (const ld of chon) if (r && !co.has(ld)) ds.push({ ld, ten: "" }); for (const x of ds.sort((a, b) => a.ld - b.ld)) { const k = el("input", "tick"); k.type = "checkbox"; k.checked = chon.has(x.ld); k.setAttribute("aria-label", `LD${x.ld} ${x.ten}`.trim()); k.addEventListener("change", () => (k.checked ? chon.add(x.ld) : chon.delete(x.ld))); const h = dong(cho, `LD${x.ld}  ${x.ten}`, null, k); h.addEventListener("click", (e) => e.target !== k && k.click()); } if (!ds.length) cho.append(nho("Chưa có giả lập nào.")); };
    if (!r && pc.length > 1) { const s = el("select", "o"); for (const x of pc) s.append(new Option(mt.tenPc(x) || "Máy tính", x)); s.addEventListener("change", () => { ma = s.value; chon.clear(); veDs(); }); d.append(el("label", "nhap", "Máy tính", s)); } veDs(); d.append(cho);
    if (!r) { const h = el("select", "o"); for (const [t, n] of HAN) h.append(new Option(t, n)); h.addEventListener("change", () => { han = +h.value; }); d.append(el("label", "nhap", "Hạn dùng", h)); }
    d.append(nut(r ? "Lưu" : "Tạo room", "chinh het", async () => {
      if (!ten.value.trim()) return bao("Chưa đặt tên room."); if (!chon.size) return bao("Chưa chọn giả lập."); const l = { v: "luu", so: r?.so ?? 0, ten: ten.value.trim(), ld: [...chon], toi: r?.toi ?? 20 }; if (han) l.han = Math.floor(Date.now() / 1000) + han * NGAY + 60; dong0();
      if (await this.lam(ma, l, r ? "Đã lưu." : "Đã tạo room.") && !r) { const x = (mt.room(ma) ?? []).reduce((a, b) => (!a || b.so > a.so ? b : a), null); if (x?.ten === l.ten) this.menu(ma, x); }
    })); d.showModal();
  }
}
