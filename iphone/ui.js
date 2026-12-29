// Cac manh giao dien dung chung, theo Ui.java.
export const el = (the, lop, ...con) => { const e = document.createElement(the); if (lop) e.className = lop; e.append(...con.filter((x) => x != null && x !== "")); return e; };
export const chu = (s, lop) => el("p", lop, s), nho = (s) => chu(s, "nho");
export const the = (cha, ten) => { const t = el("div", "the"); cha.append(el("section", "", ten ? el("h2", "", ten) : null, t)); return t; };
export function nut(s, lop, k) { const b = el("button", "nut " + lop, s); b.type = "button"; b.addEventListener("click", k); return b; }
/** Mot dong: chu ben trai, cac nut ben phai. */
export function dong(cha, ten, phu, ...phai) { const d = el("div", "dong", el("div", "ten", el("span", "", ten), phu ? el("small", "", phu) : null), ...phai); cha.append(d); return d; }
export function gat(bat, ten, k) {
  const b = el("button", "gat"); b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("aria-label", ten); b.setAttribute("aria-checked", bat);
  b.addEventListener("click", () => { const v = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", v); k(v); }); return b;
}
/** Chon mot trong vai muc: [[gia, ten]]. lop "gach" = the gach chan. */
export function doan(ds, dang, k, lop = "doan") { const l = el("div", lop); for (const [g, t] of ds) { const b = nut(t, "", () => g !== dang && k(g)); b.setAttribute("aria-pressed", g === dang); l.append(b); } return l; }
export function o(gia, so, ten, lop = "") {
  const e = el("input", "o " + lop); e.type = "text"; e.value = gia; e.setAttribute("aria-label", ten); e.autocomplete = "off"; e.autocapitalize = "off"; e.spellcheck = false; e.enterKeyHint = "done"; if (so) e.inputMode = "numeric";
  e.addEventListener("keydown", (x) => x.key === "Enter" && e.blur()); return e;
}
export function nhap(cha, nhan, gia, nhieu) { const e = nhieu ? el("textarea", "o") : o(gia, false, nhan); if (nhieu) { e.rows = 4; e.value = gia; e.setAttribute("aria-label", nhan); } cha.append(el("label", "nhap", nhan, e)); return e; }
export function loi(e, s) { e.setAttribute("aria-invalid", "true"); const sau = e.closest(".dong, .nhap, .so") ?? e; if (!sau.nextElementSibling?.matches(".loi")) { const l = el("p", "loi", s); l.setAttribute("role", "alert"); sau.after(l); } }
export function hetLoi(e) { if (!e.hasAttribute("aria-invalid")) return; e.removeAttribute("aria-invalid"); const s = (e.closest(".dong, .nhap, .so") ?? e).nextElementSibling; if (s?.matches(".loi")) s.remove(); }
const NS = "http://www.w3.org/2000/svg";
export function hinh(d, hop = "0 0 24 24") { const s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path"); s.setAttribute("viewBox", hop); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.append(p); return s; }
export const MUI_TEN = "M9.3 6.7l1.4-1.4 6.7 6.7-6.7 6.7-1.4-1.4 5.3-5.3z";
export const NAM = "M9,4.2a1.8,1.8 0,1 0,0 3.6a1.8,1.8 0,1 0,0 -3.6zM15,4.2a1.8,1.8 0,1 0,0 3.6a1.8,1.8 0,1 0,0 -3.6zM9,10.2a1.8,1.8 0,1 0,0 3.6a1.8,1.8 0,1 0,0 -3.6zM15,10.2a1.8,1.8 0,1 0,0 3.6a1.8,1.8 0,1 0,0 -3.6zM9,16.2a1.8,1.8 0,1 0,0 3.6a1.8,1.8 0,1 0,0 -3.6zM15,16.2a1.8,1.8 0,1 0,0 3.6a1.8,1.8 0,1 0,0 -3.6z";
const but = document.createElement("canvas").getContext("2d");
export const doRong = (s, co, dam) => { but.font = `${dam ? 700 : 400} ${co}px system-ui, -apple-system, sans-serif`; return but.measureText(s).width; };
/** Hop hoi: tra true khi bam nut chinh. */
export function hoi(ten, chuHoi, nutChinh) {
  return new Promise((r) => { const d = el("dialog", "", el("h2", "", ten), chu(chuHoi)), dongLai = (v) => { d.close(); d.remove(); r(v); }; d.append(el("div", "hang", nut("Hủy", "phu", () => dongLai(false)), nut(nutChinh, "do", () => dongLai(true)))); d.addEventListener("cancel", (e) => { e.preventDefault(); dongLai(false); }); document.body.append(d); d.showModal(); });
}
let hen; export function bao(s) { const b = document.getElementById("bao"); b.textContent = s; b.classList.add("hien"); clearTimeout(hen); hen = setTimeout(() => b.classList.remove("hien"), 3500); }
