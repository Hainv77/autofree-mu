// Chon vi tri luyen cong tren ban do, theo BanDo.java. Diem ghi dung cau truc TrainPosData cua tool.
import { el, nut, nho, dong } from "./ui.js";
const N = 256, TOI_DA = 20, VIP = 100701; let kho;
const cap = (m) => (m.lv.length < 2 ? "" : m.lv[0] === m.lv[1] ? `cấp ${m.lv[0]}` : `cấp ${m.lv[0]}-${m.lv[1]}`), tenMap = (m) => m.ten + (cap(m) && " · " + cap(m));

export async function moBanDo(cu, lv, luu) {
  if (!kho) { const r = await fetch("du_lieu/ban_do.json"); if (!r.ok) throw new Error("tệp bản đồ"); kho = await r.json(); }
  const goc = structuredClone(Array.isArray(cu) ? cu : []), ds = goc[0]?.trainPos ?? [], d = el("dialog", "ban-do"), cv = el("canvas"), bao = nho(""), list = el("div", "diem"), chonM = el("select", "o"), chonK = el("select", "o"), g = cv.getContext("2d");
  let map, di, x0, y0, canh, anh, z = 1, tx = 0, ty = 0;
  const co = (x, y) => x >= 0 && y >= 0 && x < N && y < N && di[y * N + x] === 1, noi = (s, l) => { bao.textContent = s; bao.classList.toggle("sai", !!l); }, dong_ = () => { d.close(); d.remove(); };
  const ten = (e) => { const m = kho.map.find((x) => x.g === e.groupId); let q = e.monsterId ? "boss" : "quái thường"; if (e.monsterId) for (const x of kho.map) for (const b of x.q) if (b[3] === e.monsterId) q = b[4]; return [(m?.ten ?? "Bản đồ " + e.groupId) + (e.line > 0 ? " · kênh " + e.line : ""), `(${e.x}, ${e.y}) ${q}`]; };
  const datMap = (m) => {
    map = m; di = new Uint8Array(N * N); let i = 0, b = 0, a = N, c = -1, t = N, e = -1;
    for (const s of kho.luoi[m.luoi].split(",")) { const n = +s; if (b) for (let j = i; j < i + n && j < N * N; j++) { di[j] = 1; const x = j % N, y = (j / N) | 0; if (x < a) a = x; if (x > c) c = x; if (y < t) t = y; if (y > e) e = y; } i += n; b ^= 1; }
    canh = Math.max(c - a, e - t) + 9; x0 = ((a + c) >> 1) - (canh >> 1); y0 = ((t + e) >> 1) - (canh >> 1);
    const k = Math.max(3, Math.min(12, Math.floor(780 / canh))), w = canh * k; anh = el("canvas"); anh.width = anh.height = w; const v = anh.getContext("2d"), im = v.createImageData(w, w), px = new Uint32Array(im.data.buffer);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const ox = x0 + ((x / k) | 0), oy = y0 + canh - 1 - ((y / k) | 0), rx = x % k, ry = y % k; px[y * w + x] = !co(ox, oy) ? 0xff2d3026 : (rx === 0 && !co(ox - 1, oy)) || (rx === k - 1 && !co(ox + 1, oy)) || (ry === 0 && !co(ox, oy + 1)) || (ry === k - 1 && !co(ox, oy - 1)) ? 0xffd6decd : 0xff6e7662; }
    v.putImageData(im, 0, 0); chonM.value = m.g; chonK.replaceChildren(...m.k.map((x, j) => new Option("Kênh " + x[0], j))); z = 1; tx = ty = 0; ve();
  };
  const rong = () => Math.min(cv.clientWidth, cv.clientHeight) * z, trai = () => (cv.clientWidth - rong()) / 2 + tx, tren = () => (cv.clientHeight - rong()) / 2 + ty;
  const kep = () => { const a = Math.max(0, (rong() - cv.clientWidth) / 2), b = Math.max(0, (rong() - cv.clientHeight) / 2); tx = Math.max(-a, Math.min(a, tx)); ty = Math.max(-b, Math.min(b, ty)); ve(); };
  function ve() {
    const t = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!W || !anh) return; cv.width = W * t; cv.height = H * t; g.setTransform(t, 0, 0, t, 0, 0); g.fillStyle = "#26302d"; g.fillRect(0, 0, W, H);
    const w = rong(), f = w / canh, vx = (x) => trai() + (x - x0 + 0.5) * f, vy = (y) => tren() + (y0 + canh - 1 - y + 0.5) * f, tron = (x, y, r, m) => { g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, cham = (x, y, r, m) => { tron(x, y, r + 1.5, "#fff"); tron(x, y, r, m); };
    g.imageSmoothingEnabled = z < 2; g.drawImage(anh, trai(), tren(), w, w); for (const b of map.q) if (b[2] < 2000) tron(vx(b[0]), vy(b[1]), 2.5, "#c3d1cb"); for (const b of map.q) if (b[2] >= 2000) cham(vx(b[0]), vy(b[1]), 5, b[2] === 2001 ? "#ef3b3b" : "#f5b301");
    g.textAlign = "center"; g.font = "700 12px system-ui, sans-serif"; ds.forEach((e, i) => { if (e.groupId !== map.g) return; const x = vx(e.x), y = vy(e.y); cham(x, y, 10, "#1b7f5c"); g.fillStyle = "#fff"; g.fillText(i + 1, x, y + 4); });
  }
  const veDiem = () => { list.replaceChildren(); if (!ds.length) list.append(nho("Chưa có điểm nào. Auto sẽ tự tìm bãi hợp cấp.")); ds.forEach((e, i) => { const t = ten(e); dong(list, `${i + 1}. ${t[0]}`, t[1], nut("Xóa", "tron do", () => { ds.splice(i, 1); noi(""); veDiem(); })); }); ve(); };
  const them = (x, y, r) => {
    let xa = Infinity, b = null, p = null; for (const q of map.q) { const dx = q[0] - x, dy = q[1] - y, s = dx * dx + dy * dy; if (q[2] >= 2000 && Math.max(Math.abs(dx), Math.abs(dy)) <= r && s < xa) { xa = s; b = q; } }
    if (b) p = [b[0], b[1]]; else { xa = Infinity; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const s = dx * dx + dy * dy; if (s < xa && co(x + dx, y + dy)) { xa = s; p = [x + dx, y + dy]; } } }
    if (!p) return noi("Chỗ này là tường, chạm vào vùng sáng", true); const k = map.k[chonK.value || 0];
    const da = ds.findIndex((e) => e.groupId === map.g && e.line === k[0] && Math.max(Math.abs(e.x - p[0]), Math.abs(e.y - p[1])) <= 3); if (da >= 0) return noi(`Chỗ này đã có ở điểm ${da + 1}`, true); if (ds.length >= TOI_DA) return noi(`Tối đa ${TOI_DA} điểm, xóa bớt rồi chọn`, true);
    const e = { groupId: map.g, line: k[0], mapId: k[1], x: p[0], y: p[1], nLoaiQuai: b ? b[2] : 1000 }; if (b) e.monsterId = b[3]; ds.push(e); noi(`Đã thêm điểm ${ds.length}: ${ten(e)[1]}`); veDiem();
  };
  /** Giu nguyen cac bo khac (tep SmartPK co the co nhieu bo theo gio). */
  const ghi = () => [...(ds.length ? [{ ...(goc[0] ?? { name: "AutoFree", startTime: 0, endTime: 86400 }), trainPos: ds }] : []), ...goc.slice(1)];

  // mot ngon: cham de chon, keo de di; hai ngon: phong to
  const ngon = new Map(); let da = false;
  cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); if (!ngon.size) da = false; ngon.set(e.pointerId, [e.offsetX, e.offsetY, e.offsetX, e.offsetY]); if (ngon.size > 1) da = true; });
  cv.addEventListener("pointermove", (e) => {
    const n = ngon.get(e.pointerId); if (!n) return; const cu = [n[0], n[1]]; if (!da && Math.hypot(e.offsetX - n[2], e.offsetY - n[3]) < 8) return; da = true; n[0] = e.offsetX; n[1] = e.offsetY; if (ngon.size === 1) { tx += n[0] - cu[0]; ty += n[1] - cu[1]; return kep(); }
    const k = [...ngon.values()].find((x) => x !== n), zc = z; z = Math.max(1, Math.min(6, (z * Math.hypot(n[0] - k[0], n[1] - k[1])) / Math.max(1, Math.hypot(cu[0] - k[0], cu[1] - k[1])))); const f = z / zc, cx = (n[0] + k[0] - cv.clientWidth) / 2, cy = (n[1] + k[1] - cv.clientHeight) / 2; tx = cx - (cx - tx) * f; ty = cy - (cy - ty) * f; kep();
  });
  const nha = (e) => { if (!ngon.delete(e.pointerId) || da || e.type !== "pointerup") return; const w = rong(); them(x0 + Math.floor(((e.offsetX - trai()) / w) * canh), y0 + canh - 1 - Math.floor(((e.offsetY - tren()) / w) * canh), Math.max(2, Math.round((14 / w) * canh))); };
  cv.addEventListener("pointerup", nha); cv.addEventListener("pointercancel", nha); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Bản đồ, chạm để thêm điểm luyện công");
  chonM.setAttribute("aria-label", "Bản đồ"); chonK.setAttribute("aria-label", "Kênh"); chonM.append(...kho.map.map((m) => new Option(tenMap(m), m.g))); const NHAC = "Chạm vào bản đồ để thêm điểm, chạm chấm boss để canh boss đó"; chonM.addEventListener("change", () => { datMap(kho.map.find((m) => m.g === +chonM.value)); noi(NHAC); });
  d.append(el("div", "hang dau", el("h2", "", "Vị trí luyện công"), nut("Hủy", "tron", dong_), nut("Lưu", "chinh", () => { luu(ghi()); dong_(); })), el("div", "hang", chonM, chonK), cv, bao, list); d.addEventListener("cancel", (e) => { e.preventDefault(); dong_(); });
  document.body.append(d); d.showModal(); let chon = kho.map[0], tot = -1; for (const m of kho.map) { if (ds.length) { if (m.g === ds[0].groupId) { chon = m; break; } } else if (Math.floor(m.g / 100) !== Math.floor(VIP / 100) && m.lv[0] > 0 && m.lv[0] <= lv && m.lv[0] > tot) { tot = m.lv[0]; chon = m; } }
  datMap(chon); veDiem(); noi(NHAC); new ResizeObserver(ve).observe(cv);
}
