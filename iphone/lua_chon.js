// Bang lua chon, chep tu Manual.java (luaChon, nhieu, HE_PHAI, TEN_*). Doi ben Android thi doi theo.
const HPB = [["LUA", "Lửa"], ["BANG", "Băng"], ["GIO", "Gió"], ["DAT", "Đất"], ["SET", "Sét"], ["NUOC", "Nước"]], KHONG = [["OFF", "Không mua"], ["20000LockedCoin", "20000 Coin khóa"]], DS = [["OFF", "Tắt"], ["LIST", "Trong danh sách"], ["ALL", "Tất cả"]];
const THUOC_TINH = [["excellentDamageChance", "Tỉ lệ sát thương hoàn hảo"], ["attackSpeed", "Tốc độ đánh"], ["client_physAndWizBaseDmgByLevel", "Sát thương theo cấp"], ["client_physAndWizBaseDmg_mul", "Sát thương tăng theo %"], ["healthAfterMonsterKillAbsolute", "Hồi HP khi giết quái"], ["manaAfterMonsterKillAbsolute", "Hồi MP khi giết quái"], ["maximumHealth_mul", "HP tối đa"], ["maximumMana_mul", "MP tối đa"], ["damageReceiveDecrement", "Giảm sát thương nhận"], ["damageReflection", "Phản sát thương"], ["defenseRatePvm_mul", "Tỉ lệ phòng thủ"], ["moneyAmountRate", "Tăng tiền rơi"]];
const GIO_KU = [["39600", "11 giờ"], ["54000", "15 giờ"], ["68400", "19 giờ"], ["82800", "23 giờ"]];
/** Danh sach tool luu dang so. */
export const LA_SO = new Set(["tbStartTimes", "tbVaoDongTimes", "tbBoxOpenTimes", "tbBuyEquipTimes", "tbMapBoss", "tbBoxesToOpen"]);
/** Muc chon mot. */
export const MOT = {
  szPartyMode: [["SINGLE", "Đi một mình"], ["PARTY", "Đi theo đội"]],
  szNhanThuong: [["THUONG", "x1"], ["X2", "x2"], ["X3", "x3"], ["X4", "x4"], ["X5", "x5"], ["X6", "x6"]],
  szSelectFloorMode: [["AUTO", "Tự chọn tầng"], ["MANUAL", "Theo số đã nhập"]],
  szPhucLoiMode: [["OFF", "Không dùng"], ["AUTO", "Tự động"], ["MANUAL", "Theo số"]],
  szPhanKhang: [["OFF", "Tắt"], ["BI_DONG", "Đánh trả"], ["CHU_DONG", "Chủ động"]],
  szPrivateCmdMode: [["OFF", "Tắt"], ["LIST", "Danh sách"], ["ALL", "Tất cả"]],
  szAutoJoin: [["OFF", "Tắt"], ["LIST", "Danh sách"], ["ALL", "Tất cả"]],
  szAutoInvite: [["OFF", "Tắt"], ["LIST", "Danh sách"], ["ALL", "Tất cả"]],
  szMemberMode: [["OFF", "Tắt"], ["LIST", "Danh sách"], ["ALL", "Tất cả"]],
  szKS_Mode: [["OFF", "Vẫn đánh"], ["KS", "Cướp boss"], ["IGNORE_BOSS", "Bỏ qua"]],
  szModeKeoXe: [["OFF", "Đi riêng"], ["FOLLOW", "Theo đội trưởng"]],
  szBossSelectionMode: [["ALL", "Đi mọi nơi"], ["TRAIN_POS", "Ưu tiên bãi luyện công"]],
  szRewardType: [["OFF", "Không chọn"], ["DEVIL", "Vé Devil Square"], ["BLOOD", "Vé Blood Castle"]],
  szLoaiNgoc: [["OFF", "Không khảm"], ["LUA", "Lửa"], ["BANG", "Băng"], ["GIO", "Gió"], ["DAT", "Đất"], ["SET", "Sét"], ["NUOC", "Nước"]],
  szCheDoConDau: [["LEN_BAI", "Khi lên bãi"], ["MOI_LAN", "Mọi lần đi xa"]],
  szNguyenTo: [["OFF", "Không khảm"], ["CONG", "Công"], ["THU", "Thủ"]],
  szNhanLenhDieuKhienCua: [["PARTY_CONFIG_AND_LIST", "Tổ đội và danh sách riêng"], ["LIST", "Danh sách riêng"]],
  szModeUyThacLuyenCong: [["ONLY_CMD", "Khi có lệnh hoặc hết giờ chờ"]],
  nMode: [["1", "Giảm hình"], ["2", "Tắt hình"]],
  szCheDoThuocTinh: [["GIU_KHI_CO_DONG", "Giữ khi có dòng"], ["TACH_KHI_CO_DONG", "Tách khi có dòng"]],
  szSelectTaskMode: [["ONLY_3STAR", "Chỉ 3 sao"], ["ALL", "Tất cả"]],
  szKSBossMode: [["OFF", "Vẫn đánh"], ["KS_BOSS", "Cướp boss"], ["IGNORE_BOSS", "Bỏ qua"]],
  szModeResistOpponents: [["OFF", "Tắt"], ["CHU_DONG_DANH", "Đánh trả"]],
  szMode: [["OFF", "Tắt"], ["MOI_NGAY_1_LAN", "Mỗi ngày 1 lần"], ["LIEN_TUC", "Liên tục"]],
  szAutoBuyMasterSkillExp: [["OFF", "Không mua"], ["20000LockedCoin", "20000 Coin khóa"]],
  szAutoBuyTalentSkillExp: [["OFF", "Không mua"], ["20000LockedCoin", "20000 Coin khóa"]],
  szAutoBuySkillEvolveExp: [["OFF", "Không mua"], ["20000LockedCoin", "20000 Coin khóa"]],
  szAutoMuaTinhHoaBua: [["OFF", "Không mua"], ["20000LockedCoin", "20000 Coin khóa"]],
  szAutoUpgradeVip: [["OFF", "Không mua"], ["1500LockedCoin", "1500 Coin khóa"]],
  szCheDoCo: [["HO_KY", "Hộ Kỳ: lấy cờ"], ["BAO_KE", "Bảo Kê: đánh quanh cờ"]],
  szCheDoKhoang: [["DAO_KHOANG", "Đào khoáng"], ["BAO_KE", "Bảo Kê: chỉ đánh"]],
  szDoMode: [["ChiDanhBoss", "Chỉ đánh boss"], ["BossVaQuai", "Đánh cả quái"], ["ChiTanCongPlayerKhiBossLag", "Đánh người khi boss lag"]],
  szAutoMode: [["CHI_NHAT_MANH_DA", "Chỉ nhặt mảnh đá"], ["DAY_DU", "Nhặt chìa, mở rương"]],
  szBuffType: [["ELF_FIX_POS", "Vị trí đã ghi"], ["TIM_ELF", "Tìm Elf theo tên"]],
  szElementPlanMode: [["AUTO", "Giữ như đang dùng"], ["1", "Phương án 1"], ["2", "Phương án 2"]],
  szCongThu: [["OFF", "Tắt"], ["TRAI", "Cổng trái"], ["GIUA", "Cổng giữa"], ["PHAI", "Cổng phải"]],
  szHuyHieuToiDa: [["KHONG", "Không giới hạn"], ["1", "Đồng"], ["2", "Bạc"], ["3", "Vàng"], ["4", "Bạch Kim"], ["5", "Gem"], ["6", "Ánh Sao"], ["7", "Vương Giả"], ["8", "Vinh Quang"], ["9", "Thần Thánh"], ["10", "Vĩnh Hằng"]],
};
/** Muc tick nhieu. */
export const NHIEU = {
  tbStartTimes: [["39600", "11 giờ"], ["54000", "15 giờ"], ["68400", "19 giờ"], ["82800", "23 giờ"]],
  tbVaoDongTimes: [["39600", "11 giờ"], ["54000", "15 giờ"], ["68400", "19 giờ"], ["82800", "23 giờ"]],
  tbBoxOpenTimes: [["39600", "11 giờ"], ["54000", "15 giờ"], ["68400", "19 giờ"], ["82800", "23 giờ"]],
  tbBuyEquipTimes: [["39600", "11 giờ"], ["54000", "15 giờ"], ["68400", "19 giờ"], ["82800", "23 giờ"]],
  tbMapBoss: [["1090003", "Thiên Đường"], ["1090013", "Địa Ngục"], ["1090023", "Vực Sâu"], ["1090033", "Hành Lang"]],
  tbBoxesToOpen: [["1", "Rương thường"], ["2", "Rương bạc"], ["3", "Rương Hoàng Kim"]],
  tbBoQuaKhongTanCong: [["SAME_GUILD", "Cùng guild"], ["SAME_UNION_CAMP", "Cùng liên minh"], ["SAME_PC", "Cùng máy tính"]],
  tbPickupTypes: [["TRANG_BI_DO", "Trang bị đỏ"], ["TRANG_BI_LUC", "Trang bị lục"], ["NGUYEN_LIEU", "Nguyên liệu"], ["GEM", "Gem"], ["SACH_KY_NANG", "Sách kỹ năng"], ["QUANG_DA_QUY", "Quặng đá quý"]],
  tbMonsterBoss: [["1", "Boss đỏ"], ["4", "Boss Hoàng Kim"]],
  tbLoaiBanDo: [["1", "Bản đồ thường"], ["2", "Bản đồ khóa"]],
  tbBossMapTypeIndex: [["0", "Bản đồ thường"], ["1", "Bản đồ VIP"], ["100", "Bản đồ Liên Server"]],
  tbAllowTradable: [["Bless", "Ngọc Bless"], ["Soul", "Ngọc Soul"], ["Chaos", "Ngọc Chaos"]],
  tbThuocTinh: THUOC_TINH,
  tbThuocTinhTach: THUOC_TINH,
  tbLoaiTrai: [["105002", "Trái Sức Mạnh"], ["105003", "Trái Nhanh Nhẹn"], ["105004", "Trái Thể Chất"], ["105005", "Trái Trí Tuệ"], ["105006", "Trái SD"], ["105007", "Trái Liên Kích"], ["105008", "Trái Chỉ Huy"], ["105009", "Trái Liên Kích Siêu"], ["105010", "Trái SD Thần Dụ"]],
  tbCongViec: [["CONG_THANH", "Công thành"], ["THU_THANH", "Thủ thành"], ["SAN_BOSS_THU_VE", "Săn boss Thủ Vệ"]],
  tbSlots: [["helm", "Mũ"], ["armor", "Áo"], ["glove", "Găng tay"], ["pant", "Quần"], ["boot", "Giày"], ["right_weapon", "Vũ khí phải"], ["left_weapon", "Vũ khí trái"], ["wing", "Cánh"], ["right_ring", "Nhẫn phải"], ["left_ring", "Nhẫn trái"], ["right_Earring", "Khuyên tai phải"], ["left_Earring", "Khuyên tai trái"]],
  tbLoaiNgoc: HPB.map(([a, b]) => [a, "Ghép Ngọc " + b]),
};
export const HE_PHAI = [["111", "Dark Knight"], ["124", "Dark Wizard"], ["131", "Elf nhanh nhẹn"], ["134", "Elf trí tuệ"], ["141", "Magic Gladiator sức mạnh"], ["144", "Magic Gladiator trí tuệ"], ["151", "Dark Lord sức mạnh"], ["155", "Dark Lord chỉ huy"], ["164", "Summoner"], ["171", "Grow Lancer"], ["181", "Fighter sức mạnh"], ["184", "Fighter trí tuệ"]];
export const KENH_CHAT = [[2050001, "Thế giới"], [2050003, "Guild"], [2050004, "Đội"], [2050005, "Gần đây"], [2050011, "Liên minh"]];
export const TEN_NGAN = [["Tự động mặc và chuyển", "Tự mặc đồ tốt hơn"], ["Tự động ghép Ngọc Huỳnh Quang", "Tự ghép Ngọc Huỳnh Quang"], ["Tự động ghép Đá May Mắn", "Tự ghép Đá May Mắn"], ["Tự động sử dụng pet", "Tự đổi pet"], ["Tự động tách Trang bị đỏ", "Tự tách trang bị đỏ"], ["Tự động trang bị Ngọc", "Tự khảm ngọc, nguyên tố, chòm sao, bùa"], ["Cường hoá trang bị", "Tự cường hóa trang bị"], ["Nâng cấp Phù hiệu Guild", "Tự nâng cấp Phù hiệu Guild"], ["Rã huy chương", "Tự rã huy chương Nguyên Tố"], ["Tách Bùa", "Tự tách Bùa"], ["Tách Chòm Sao", "Tự tách Chòm Sao"], ["Ghép Chòm Sao", "Tự ghép Chòm Sao"], ["Tự động nhận thưởng", "Tự nhận thưởng hằng ngày"], ["Tự động nhận thư", "Tự nhận thư có quà"], ["Tự động tăng điểm", "Tự cộng điểm"], ["Tự dùng nước Exp", "Tự dùng nước EXP"], ["Bày bán Nguyên Liệu", "Bày bán nguyên liệu"], ["Mua vật phẩm trên chợ", "Mua vật phẩm ở chợ"], ["Mua đồ giới hạn", "Mua đồ giới hạn ở Shop"], ["Sử dụng Vật Phẩm", "Tự dùng vật phẩm"], ["Thu hồi vật phẩm", "Thu hồi, phá hủy vật phẩm"]];
export const TEN_THAY = [["nNguongLamMoiBuff", "Ngưỡng làm mới buff"], ["nHostId", "Mã server"], ["szPlayerIdElfBuffName", "Tên Elf"], ["nPlayerIdElfBuff", "Mã nhân vật Elf"], ["nMinLevel", "Từ cấp"], ["nMaxLevel", "Đến cấp"], ["nPercentBossDown", "Từ % máu"], ["nPercentBoss", "Đến % máu"], ["tbMemberList", "Thành viên"], ["szCaptionName", "Đội trưởng"]];
