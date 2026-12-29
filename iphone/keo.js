// Danh sach doc: cam tay nam roi keo de doi cho, hoac dung phim len / xuong. Tuong duong KeoXep.java.
export function keoXep(ds, cuon, batDau, xong) {
  const muc = [...ds.children];
  for (const [i, m] of muc.entries()) {
    const n = m.querySelector(".nam"); if (!n) continue;
    n.addEventListener("keydown", (e) => { const j = e.key === "ArrowUp" ? i - 1 : e.key === "ArrowDown" ? i + 1 : -1; if (j < 0 || j >= muc.length) return; e.preventDefault(); xong(i, j); });
    n.addEventListener("pointerdown", (e) => {
      if (e.button) return; e.preventDefault(); n.setPointerCapture(e.pointerId); batDau(true); m.classList.add("keo");
      const cao = muc.map((x) => x.offsetHeight), y0 = e.clientY, c0 = cuon.scrollTop, tren = muc.map((x) => x.offsetTop); let y = y0, den = i, chay = true;
      const xep = () => {
        const dy = Math.max(tren[0] - tren[i], Math.min(tren.at(-1) + cao.at(-1) - tren[i] - cao[i], y - y0 + cuon.scrollTop - c0)), giua = tren[i] + dy + cao[i] / 2; m.style.transform = `translateY(${dy}px)`; den = i;
        for (let j = 0; j < muc.length; j++) if (j !== i) { const g = tren[j] + cao[j] / 2, xuong = j > i && giua > g - cao[i] / 2 + 1, len = j < i && giua < g + cao[i] / 2 - 1; muc[j].style.transform = xuong ? `translateY(${-cao[i]}px)` : len ? `translateY(${cao[i]}px)` : ""; if (xuong) den = Math.max(den, j); if (len) den = Math.min(den, j); }
      };
      const lan = () => { if (!chay) return; const k = cuon.getBoundingClientRect(), v = y < k.top + 70 ? -8 : y > k.bottom - 70 ? 8 : 0; if (v) { cuon.scrollTop += v; xep(); } requestAnimationFrame(lan); }; requestAnimationFrame(lan);
      const di = (x) => { y = x.clientY; xep(); };
      const het = (x) => { chay = false; n.removeEventListener("pointermove", di); n.removeEventListener("pointerup", het); n.removeEventListener("pointercancel", het); for (const z of muc) z.style.transform = ""; m.classList.remove("keo"); batDau(false); if (x.type === "pointerup" && den !== i) xong(i, den); };
      n.addEventListener("pointermove", di); n.addEventListener("pointerup", het); n.addEventListener("pointercancel", het);
    });
  }
}
