// Ma hoa khop MayTinh.java va dong_bo.rs: goi = base64(nonce 12 | du lieu | tag 16), AES-256-GCM, khoa = SHA-256("autofree-khoa|" + ma), ten o gan vao AAD.
const te = new TextEncoder(), td = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }), nhoKhoa = new Map();
export const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
export const ngau = (n) => crypto.getRandomValues(new Uint8Array(n));
const bam = async (dau, ma) => new Uint8Array(await crypto.subtle.digest("SHA-256", te.encode(dau + "|" + ma)));
export const phong = async (ma) => hex(await bam("autofree-phong", ma));
async function khoa(ma) { let k = nhoKhoa.get(ma); if (!k) nhoKhoa.set(ma, (k = await crypto.subtle.importKey("raw", await bam("autofree-khoa", ma), "AES-GCM", false, ["encrypt", "decrypt"]))); return k; }
const sangB64 = (b) => { let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
const tuB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export async function dong(ma, o, chu, nonce = ngau(12)) {
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce, additionalData: te.encode(o), tagLength: 128 }, await khoa(ma), te.encode(chu)));
  const r = new Uint8Array(12 + c.length); r.set(nonce); r.set(c, 12); return sangB64(r);
}
/** Sai ma, sai o hoac goi hong thi nem loi. */
export async function mo(ma, o, goi) {
  const b = tuB64(goi); if (b.length < 29) throw new Error("goi ngan");
  return td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.subarray(0, 12), additionalData: te.encode(o), tagLength: 128 }, await khoa(ma), b.subarray(12)));
}
/** Chuan hoa ma nguoi dung dan vao; "" = sai. */
export function chuanMa(s) { s = s.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1"); return /^[0-9A-HJKMNP-TV-Z]{20}$/.test(s) ? s : ""; }
