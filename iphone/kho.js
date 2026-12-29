// Moi thu chi nam trong localStorage cua may nay. Ma noi khong gui di dau: tram chi nhan ten phong (bam) va goi kin.
const D = "autofree.";
export const kho = {
  doc(k, macDinh = null) { try { const s = localStorage.getItem(D + k); return s === null ? macDinh : JSON.parse(s); } catch { return macDinh; } },
  ghi(k, v) { try { localStorage.setItem(D + k, JSON.stringify(v)); } catch { throw new Error("bộ nhớ của trình duyệt đầy hoặc bị chặn, hãy tắt duyệt web riêng tư"); } },
  xoa(k) { try { localStorage.removeItem(D + k); } catch { /* khong co gi de xoa */ } },
};
