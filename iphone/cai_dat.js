// Bo cai dat Manual cua mot nhan vat. Chuyen tu CaiDat.java (phan chinh may tinh).
export const HD = "tbActivityConfig|", TI = "tbToolConfig|", VP = "tbItemConfig|", BO = "AutoBossNgoaiThanh";
export const boss = (loai, k) => `tbActivityConfig/${BO}_tbOptionMonsterBoss/${loai}|${k}`;
export const luon = (c) => c === "AutoNhiemVuChinhTuyen" || c === "AutoTrain";
const MAC_DINH = ["AutoNhiemVuChinhTuyen", "AutoTrain", "AutoFireDragonBoss", "AutoBloodCastle", "AutoDemonPlaza", BO, "-AutoNhiemVuDungSi", "-AutoBossMeCung"], CA = [[0, 86400]];

/** Gia tri mac dinh cua tool, tinh mot lan tu bo mau. */
export function lamMau(x) {
  const m = new Map(), cay = (n) => { if (n.key && n.value != null) m.set(n.settingPath + "|" + n.key, n.value); (n.items ?? []).forEach(cay); }; x.cay.forEach(cay);
  for (const [k, v] of Object.entries(x.md)) m.set(k, v); for (const g of x.gio) m.set(HD + g + "_tbStartTime", CA);
  m.set(TI + "bNhatDoNhanh", 1); m.set(VP + "AutoMarketTrading_bAutoMarketTrading", 0); m.set(VP + "AutoGuiVatPhamVaoKho_tbItems", []); for (const b of [1, 4, 6, 7]) m.set(`${HD}${BO}_bSan_${b}`, 1); m.set(TI + "bAutoThuHoiKhiNhat", 1);
  return m;
}

export class CaiDat {
  constructor(kho, nv, mau, giaMau, them) {
    Object.assign(this, { kho, nv, mau, giaMau, guiDi: them, hd: mau.hd, chiGio: mau.gio }); const s = kho.doc("nv." + nv, { ov: {}, order: [] });
    this.ov = s.ov; this.lenh = kho.doc("lenh." + nv, { ov: {} }); let t = this.lenh.tt ?? s.order; if (!t.length) t = [];
    this.thuTu = structuredClone(t); for (const c of MAC_DINH) { const k = c.replace("-", ""); if (this.viTri(k) < 0) this.thuTu.push({ c: k, e: +!c.startsWith("-") }); } for (const [k] of this.hd) if (this.viTri(k) < 0) this.thuTu.push({ c: k, e: 0 });
  }
  gia(k) { return k in this.lenh.ov ? this.lenh.ov[k] : k in this.ov ? this.ov[k] : this.giaMau.get(k); }
  bat(k) { const v = this.gia(k); return v === true || (typeof v === "number" && Math.trunc(v) === 1); }
  ghi(ov, tt, doi) { if (ov) Object.assign(this.lenh.ov, ov); if (tt) this.lenh.tt = tt; this.kho.ghi("lenh." + this.nv, this.lenh); this.guiDi(ov, tt, doi); }
  dat(v, ...k) { const o = {}, b1 = boss(1, ""), b6 = boss(6, ""); for (const x of k) { o[x] = v; if (x.startsWith(b1)) o[b6 + x.slice(b1.length)] = v; } this.ghi(o); } // boss do: loai 1 va 6 chung mot bo
  nhom(lop) { return this.mau.cay.find((x) => x.szClass === lop)?.items ?? []; }
  viTri(c) { return this.thuTu.findIndex((x) => x.c === c); }
  hdBat(c) { return !!this.thuTu[this.viTri(c)]?.e; }
  hdDat(c, b) { this.thuTu[this.viTri(c)].e = +b; this.ghi(null, this.thuTu, c); }
  /** Dua c ve ngay truoc (hoac ngay sau) t. */
  doiCho(c, t, sau) { const x = this.thuTu[this.viTri(c)], r = this.thuTu.filter((o) => o !== x), i = r.findIndex((o) => o.c === t); r.splice(i + +sau, 0, x); this.thuTu = r; this.ghi(null, r, "*"); }
}
