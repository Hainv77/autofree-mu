// Cac manh giao dien dung chung, theo Ui.java.
export const el = (the, lop, ...con) => { const e = document.createElement(the); if (lop) e.className = lop; e.append(...con.filter((x) => x != null && x !== "")); return e; };
export const chu = (s, lop) => el("p", lop, s), nho = (s) => chu(s, "nho");
export const the = (cha, ten) => { const t = el("section", "the", ten ? el("h2", "", ten) : null); cha.append(t); return t; };
export function nut(s, lop, k) { const b = el("button", "nut " + lop, s); b.type = "button"; b.addEventListener("click", k); return b; }
/** Mot dong: chu ben trai, cac nut ben phai. */
export function dong(cha, ten, phu, ...phai) { const d = el("div", "dong", el("div", "ten", el("span", "", ten), phu ? el("small", "", phu) : null), ...phai); cha.append(d); return d; }
export function gat(bat, ten, k) {
  const b = el("button", "gat"); b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("aria-label", ten); b.setAttribute("aria-checked", bat);
  b.addEventListener("click", () => { const v = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", v); k(v); }); return b;
}
/** Chon mot trong vai muc: [[gia, ten]]. */
export function doan(ds, dang, k) { const l = el("div", "doan"); for (const [g, t] of ds) { const b = nut(t, "", () => g !== dang && k(g)); b.setAttribute("aria-pressed", g === dang); l.append(b); } return l; }
export function o(gia, so, ten, lop = "") {
  const e = el("input", "o " + lop); e.type = "text"; e.value = gia; e.setAttribute("aria-label", ten); e.autocomplete = "off"; e.autocapitalize = "off"; e.spellcheck = false; e.enterKeyHint = "done"; if (so) e.inputMode = "numeric";
  e.addEventListener("keydown", (x) => x.key === "Enter" && e.blur()); return e;
}
export function nhap(cha, nhan, gia, nhieu) { const e = nhieu ? el("textarea", "o") : o(gia, false, nhan); if (nhieu) { e.rows = 4; e.value = gia; e.setAttribute("aria-label", nhan); } cha.append(el("label", "nhap", nhan, e)); return e; }
export function loi(e, s) { e.setAttribute("aria-invalid", "true"); const sau = e.closest(".dong, .nhap, .so") ?? e; if (!sau.nextElementSibling?.matches(".loi")) { const l = el("p", "loi", s); l.setAttribute("role", "alert"); sau.after(l); } }
export function hetLoi(e) { if (!e.hasAttribute("aria-invalid")) return; e.removeAttribute("aria-invalid"); const s = (e.closest(".dong, .nhap, .so") ?? e).nextElementSibling; if (s?.matches(".loi")) s.remove(); }
const NS = "http://www.w3.org/2000/svg";
export function hinh(d, hop = "0 0 24 24") { const s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path"); s.setAttribute("viewBox", hop); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.append(p); return s; }
export const BANH_RANG = "M19.14,12.94c0.04,-0.3 0.06,-0.61 0.06,-0.94c0,-0.32 -0.02,-0.64 -0.07,-0.94l2.03,-1.58c0.18,-0.14 0.23,-0.41 0.12,-0.61l-1.92,-3.32c-0.12,-0.22 -0.37,-0.29 -0.59,-0.22l-2.39,0.96c-0.5,-0.38 -1.03,-0.7 -1.62,-0.94L14.4,2.81c-0.04,-0.24 -0.24,-0.41 -0.48,-0.41h-3.84c-0.24,0 -0.43,0.17 -0.47,0.41L9.25,5.35C8.66,5.59 8.12,5.92 7.63,6.29L5.24,5.33c-0.22,-0.08 -0.47,0 -0.59,0.22L2.74,8.87C2.62,9.08 2.66,9.34 2.86,9.48l2.03,1.58C4.84,11.36 4.8,11.69 4.8,12s0.02,0.64 0.07,0.94l-2.03,1.58c-0.18,0.14 -0.23,0.41 -0.12,0.61l1.92,3.32c0.12,0.22 0.37,0.29 0.59,0.22l2.39,-0.96c0.5,0.38 1.03,0.7 1.62,0.94l0.36,2.54c0.05,0.24 0.24,0.41 0.48,0.41h3.84c0.24,0 0.44,-0.17 0.47,-0.41l0.36,-2.54c0.59,-0.24 1.13,-0.56 1.62,-0.94l2.39,0.96c0.22,0.08 0.47,0 0.59,-0.22l1.92,-3.32c0.12,-0.22 0.07,-0.47 -0.12,-0.61L19.14,12.94zM12,15.6c-1.98,0 -3.6,-1.62 -3.6,-3.6s1.62,-3.6 3.6,-3.6s3.6,1.62 3.6,3.6S13.98,15.6 12,15.6z";
export const NAM = "M9,4.2a1.8,1.8 0,1 0,0 3.6a1.8,1.8 0,1 0,0 -3.6zM15,4.2a1.8,1.8 0,1 0,0 3.6a1.8,1.8 0,1 0,0 -3.6zM9,10.2a1.8,1.8 0,1 0,0 3.6a1.8,1.8 0,1 0,0 -3.6zM15,10.2a1.8,1.8 0,1 0,0 3.6a1.8,1.8 0,1 0,0 -3.6zM9,16.2a1.8,1.8 0,1 0,0 3.6a1.8,1.8 0,1 0,0 -3.6zM15,16.2a1.8,1.8 0,1 0,0 3.6a1.8,1.8 0,1 0,0 -3.6z";
const but = document.createElement("canvas").getContext("2d");
export const doRong = (s, co, dam) => { but.font = `${dam ? 700 : 400} ${co}px system-ui, -apple-system, sans-serif`; return but.measureText(s).width; };
/** Hop hoi: tra true khi bam nut chinh. */
export function hoi(ten, chuHoi, nutChinh) {
  return new Promise((r) => { const d = el("dialog", "", el("h2", "", ten), chu(chuHoi)), dongLai = (v) => { d.close(); d.remove(); r(v); }; d.append(el("div", "hang", nut("Hủy", "phu", () => dongLai(false)), nut(nutChinh, "do", () => dongLai(true)))); d.addEventListener("cancel", (e) => { e.preventDefault(); dongLai(false); }); document.body.append(d); d.showModal(); });
}
let hen; export function bao(s) { const b = document.getElementById("bao"); b.textContent = s; b.classList.add("hien"); clearTimeout(hen); hen = setTimeout(() => b.classList.remove("hien"), 3500); }
