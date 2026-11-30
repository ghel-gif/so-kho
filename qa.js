/* Sổ Kho — PHÒNG QA/QC
   QC-QT.02 Quy trình kiểm tra vật tư nhập kho (lần ban hành 02, 02/01/2026):
     BM.01 Sổ kiểm tra nhãn · BM.02 Sổ kiểm tra túi/cuộn màng · BM.03 Sổ kiểm tra chai/nắp · BM.04 Sổ kiểm tra thùng/hộp · BM.05 Sổ kiểm tra vật tư hằng ngày
   QC-QT.05 Quy trình xử lý đầu ra không phù hợp: BM.01 Sổ theo dõi sự không phù hợp.
   QC ghi vật tư về + kết quả kiểm tra (hạn 48 giờ, hàng gấp 60 phút) → TP. QA/QC xác nhận. Cột thu mua để trống, ký tay khi in. */
"use strict";
(function () {
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const D = s => { s = String(s || "").slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s.split("-").reverse().join("/") : s; };
  const DM = s => { s = String(s || "").slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s.slice(8, 10) + "/" + s.slice(5, 7) : s; };
  const N = v => { const x = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(x) ? (Math.round(x * 1000) / 1000).toLocaleString("vi-VN") : ""; };
  /* Nhà cung cấp bao bì — tên đầy đủ do anh Ghel cung cấp 19/11/2026. Sổ cũ ghi tắt (Nghĩa Nam, Trí Tín…) hiện và in theo tên đầy đủ; gõ tắt rồi rời ô thì tự đổi. */
  const NCC_BB = [["Công ty TNHH SX TM Nghĩa Nam", /nghia nam/], ["Công ty TNHH In Bao bì Trí Tín", /tri tin/], ["Công ty TNHH SX TM Phát triển Thái Linh", /thai linh/], ["Công ty TNHH Bao bì nhựa Phương Nam", /phuong nam/], ["Công ty CP Hitaka", /hitaka/], ["Công ty TNHH Nông nghiệp AVN", /(^|[^a-z])avn([^a-z]|$)/]];
  const nccFold = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
  const nccFull = v => { const s = String(v || "").trim(); if (!s) return ""; const f = nccFold(s), m = NCC_BB.find(x => x[1].test(f)); return m ? m[0] : s; };
  document.addEventListener("change", e => { const t = e.target; if (t && t.matches && t.matches('input[data-k="ncc"]')) { const f = nccFull(t.value); if (f && f !== t.value) { t.value = f; t.dispatchEvent(new Event("input", { bubbles: true })); } } });
  const today = () => (typeof S !== "undefined" && S.today) || new Date().toISOString().slice(0, 10);
  const TP = () => !!(S.me && S.me.vaiTro === "Quản lý" && S.me.ten === "Nguyễn Ô Ghel"); /* TP. QA/QC xác nhận */
  const QC = () => !!(S.me && (S.me.qc || S.me.vaiTro === "Quản lý"));
  /* người kiểm (bao bì, cân): bấm chọn Nhi · Tiên · Ghel; người khác gõ tên */
  const KIEM = ["Châu Trần Yến Nhi", "Phan Thị Cẩm Tiên", "Nguyễn Ô Ghel"];
  const kiemPick = (attr, v, dis, others) => { const on = KIEM.includes(v), id = "pk" + Math.random().toString(36).slice(2, 8);
    return `<span class="pick qa-pk">${KIEM.map(n => { const p = n.split(" "), l = p.pop(); return `<label class="pk"><input type="radio" name="${id}" value="${E(n)}"${v === n ? " checked" : ""} ${dis || ""}> ${E(p.join(" "))} <b>${E(l)}</b></label>`; }).join("")}<input class="pkx" placeholder="Người khác (nếu có)" list="${id}L" value="${E(on ? "" : v || "")}" autocomplete="off" ${dis || ""}><datalist id="${id}L">${(others || []).filter(x => !KIEM.includes(x)).map(x => `<option value="${E(x)}">`).join("")}</datalist><input type="hidden" ${attr} value="${E(v || "")}"></span>`; };
  const kiemWire = root => root.querySelectorAll(".qa-pk").forEach(P => { if (P._w) return; P._w = 1; const H = P.querySelector("input[type=hidden]"), X = P.querySelector(".pkx");
    const upd = () => { const r = P.querySelector("input[type=radio]:checked"); H.value = r ? r.value : X.value.trim(); H.dispatchEvent(new Event("change", { bubbles: true })); };
    P.addEventListener("change", e => { if (e.target.type === "radio") { X.value = ""; upd(); } }); X.addEventListener("input", () => { if (X.value.trim()) P.querySelectorAll("input[type=radio]").forEach(r => r.checked = false); upd(); }); });
  window.kiemPick = kiemPick; window.kiemWire = kiemWire;
  /* mã bao bì = mã kho trong Danh mục vật tư (nhóm Bao bì) */
  const BB_PRE = { NHAN: ["BB.NHAN.", "BB.NP.", "BB.TEMCHAI.", "BB.TEMTHUNG.", "BB.TCG.", "BB.TCB"], TUI: ["BB.GOI.", "BB.TUI.", "BB.BAO."], CHAI: ["BB.CHAI.", "BB.CAN.", "BB.XO.", "BB.NAP.", "BB.HU."], THUNG: ["BB.THUNG.", "BB.HOP.", "BB.DAI"] };
  const bbAll = () => ((typeof S !== "undefined" && S.items) || []).filter(i => i.nhom === "Bao bì");
  const dvEq = (x, y) => String(x || "").trim().toLowerCase() === String(y || "").trim().toLowerCase();
  const dayDiff = (x, y) => (new Date(String(x || "").slice(0, 10)) - new Date(String(y || "").slice(0, 10))) / 864e5;
  const bbBy = ma => { const m = String(ma || "").trim().toLowerCase(); return m ? bbAll().find(i => i.ma.toLowerCase() === m) : null; };
  const bbCodes = so => { const P = BB_PRE[so] || [], A = bbAll(), f = i => P.some(p => i.ma.toUpperCase().startsWith(p)); return A.filter(f).concat(A.filter(i => !f(i))); };
  /* mã cũ theo danh mục quy cách (VD ALP-D7) → mã kho BB.NHAN.ALP-D7 … nếu chỉ có 1 mã khớp */
  const bbMap = (ma, so) => { const v = String(ma || "").trim().toUpperCase(); if (!v || bbBy(v)) return ""; const C = ["BB.NHAN.", "BB.GOI.", "BB.CHAI.", "BB.THUNG.", "BB.HOP."].map(p => bbBy(p + v)).filter(Boolean); return C.length === 1 ? C[0].ma : ""; };
  const META = (bm, ngay) => `Mã số: <b>${bm}</b><br>Phiên bản: 02<br>Ngày hiệu lực: ${ngay || "02/01/2026"}`;
  const OKV = ["Đạt", "Không đạt"];
  /* cỡ mẫu theo hướng dẫn kiểm tra (QC-HD.02 → 05) */
  const MAU = {
    NHAN: n => n >= 501 && n <= 3200 ? "13 mẫu (định lượng, kích thước: 10 mẫu; ngoại quan, khác: toàn bộ 13 mẫu) · cho phép 1 KPH" : n >= 3201 && n <= 35000 ? "20 mẫu (định lượng, kích thước: 10 mẫu; ngoại quan: toàn bộ) · cho phép 1 KPH" : "",
    TUI: n => MAU.NHAN(n),
    CHAI: n => n >= 501 && n <= 1200 ? "20 mẫu (định lượng: 10 mẫu; trải nhựa, ngoại quan: toàn bộ)" : n >= 1201 && n <= 10000 ? "32 mẫu (định lượng: 10 mẫu; trải nhựa, ngoại quan: toàn bộ)" : n >= 10001 && n <= 35000 ? "50 mẫu (định lượng: 10 mẫu; trải nhựa, ngoại quan: toàn bộ)" : n > 35000 ? "80 mẫu (định lượng: 10 mẫu; trải nhựa, ngoại quan: toàn bộ)" : "",
    THUNG: n => n >= 26 && n <= 150 ? "3 mẫu (kích thước, ngoại quan: toàn bộ mẫu)" : n > 150 ? "5 mẫu (kích thước, ngoại quan: toàn bộ mẫu)" : ""
  };
  const DAT = ["Đạt", "Không đạt"];
  const mauN = (so, sl) => { const m = /^(\d+)\s*mẫu/.exec(MAU[so] ? MAU[so](+sl || 0) : ""); return m ? +m[1] : 0; };
  const SO = {
    NHAN: { bm: "BM.01-QC-QT.02", ngan: "Nhãn", tieuDe: "SỔ KIỂM TRA NHÃN", hd: "QC-HD.04", nguong: 5, qc: "V (g/ml)", ten: "Tên nhãn", loaiTxt: "Loại nhãn",
      loai: ["Nhãn dán hồ", "Nhãn decal", "Nhãn phụ", "Dán thùng / dán hộp"], /* túi, túi cuộn → BM.02; hộp → BM.04 (phiếu cũ ghi loại khác vẫn giữ, sửa được) */
      ct: [["chinhTa", "Chính tả", ["Đúng", "Sai"]], ["kichThuoc", "Kích thước", DAT], ["dinhLuong", "Định lượng", DAT], ["ngoaiQuan", "Ngoại quan", ["Bình thường", "Không đạt"]]],
      nang: "Sai font, sai kích thước, sai nội dung, sai vị trí hình ảnh so với file thiết kế (decal: không đứt bế, giấy lót đứt rời; dán thùng/hộp: cắt phạm)", nhe: "Nhòe màu nhưng vẫn đọc được nội dung, nhãn bị cắt xéo chiều rộng" },
    TUI: { bm: "BM.02-QC-QT.02", ngan: "Túi / cuộn màng", tieuDe: "SỔ KIỂM TRA TÚI/CUỘN MÀNG", hd: "QC-HD.02", nguong: 5, qc: "Quy cách", ten: "Tên thương phẩm", loaiTxt: "Loại bao bì",
      loai: ["Túi ép 3 biên", "Cuộn màng", "Túi nhôm không in", "Túi PE"], /* chỉ 4 loại này (phiếu cũ ghi loại khác vẫn giữ, sửa được) */
      ct: [["kichThuoc", "Kích thước", DAT], ["dinhLuong", "Định lượng", DAT], ["ngoaiQuan", "Ngoại quan", DAT]],
      nang: "Ngoại quan và nội dung sai với thiết kế, độ dày không đạt, sai kích thước, đường hàn bong tróc, lẫn túi lạ, rách túi", nhe: "Lệch màu, lệch khung chữ, nhòe màu nhưng không mất nội dung, nhăn nhúm, cắt sát biên" },
    CHAI: { bm: "BM.03-QC-QT.02", ngan: "Chai / nắp", tieuDe: "SỔ KIỂM TRA CHAI - NẮP", hd: "QC-HD.03", nguong: 5, qc: "Quy cách", ten: "Tên sản phẩm", loaiTxt: "Loại vật tư",
      loai: ["Chai", "Nắp", "Chai + nắp"],
      ct: [["dinhLuong", "Định lượng", DAT], ["ngoaiQuan", "Ngoại quan", DAT]],
      nang: "Không đủ định lượng, thủng, không seal, nổi bong bóng, trải nhựa không đều, chai bị biến dạng", nhe: "Miệng chai không phẳng, khó siết nắp" },
    THUNG: { bm: "BM.04-QC-QT.02", ngan: "Thùng / hộp", tieuDe: "SỔ KIỂM TRA THÙNG/HỘP", hd: "QC-HD.05", nguong: 2, qc: "Quy cách", ten: "Tên thùng/hộp", loaiTxt: "Loại vật tư",
      loai: ["Thùng carton lớn", "Thùng carton nhỏ", "Hộp giấy trắng", "Hộp giấy đựng chai"], /* phiếu cũ ghi "Thùng" / "Hộp" vẫn giữ, sửa được */
      ct: [["kichThuoc", "Kích thước", DAT], ["ngoaiQuan", "Ngoại quan", DAT]],
      nang: "Kích thước, thiết kế không đúng, rách, bong màng, dính keo, rách giấy", nhe: "Trầy xước, biến dạng" }
  };
  const ORDER = ["NHAN", "TUI", "CHAI", "THUNG"];
  const XN = ["Đạt", "Y/c: Điều chỉnh đợt sau", "Không đạt – trả NCC", "Không đạt – chấp nhận sử dụng (có email BLĐ)"];
  const TTQC = ["Bình thường", "Cách ly – chờ xử lý (nhãn vàng)", "Trả NCC (nhãn đỏ)"];

  let R = [], USERS = [], view = "vt", fSo = "", fTT = "", fThang = "", ngay5 = "", thangK = ""; let qQ = "";
  const live = L => L.filter(x => !x.xoa);
  const rec = id => R.find(x => x.id === id);
  async function load() { R = await api0("webQAAll", S.auth); qaT = Date.now(); try { qaBadgeSet(); } catch (e) {} try { if (!USERS.length) USERS = await api0("getUserNames"); } catch (e) {} }
  const box = () => document.getElementById("qaBox");
  const vt = () => live(R).filter(x => SO[x.loai]);
  /* hạn kiểm: 48 giờ từ lúc vật tư về (hàng gấp: 60 phút) */
  const tz7 = s => new Date(String(s).replace(" ", "T") + (String(s).length <= 16 ? ":00" : "") + "+07:00");
  const baseT = r => { const d = r.d; if (/^\d{2}:\d{2}/.test(d.gioNhap || "")) return tz7(d.ngayNhap + " " + d.gioNhap.slice(0, 5)); if (r.luc) { const t = tz7(String(r.luc).slice(0, 16)); if (!isNaN(t)) return t; } return tz7(d.ngayNhap + " 08:00"); };
  const hanT = r => new Date(baseT(r).getTime() + (r.d.gap ? 3600e3 : 48 * 3600e3));
  const hanTxt = r => { const ms = hanT(r) - Date.now(), h = Math.abs(ms) / 3600e3, t = h >= 1 ? Math.round(h) + " giờ" : Math.max(1, Math.round(h * 60)) + " phút";
    return ms < 0 ? `<b style="color:#c62828">quá hạn ${t}</b>` : `còn <b style="color:${h < 8 ? "#d97706" : "inherit"}">${t}</b>`; };
  /* Ảnh 2 mặt bao bì: bắt buộc với TÚI ÉP 3 BIÊN (sổ BM.02) về từ ANH_TU; bao bì khác không bắt buộc. Tên file ảnh mang tiền tố MT- (mặt trước) / MS- (mặt sau) để biết đã có mặt nào. */
  const ANH_TU = "2026-11-18", MAT = { T: ["MT-", "Mặt trước"], S: ["MS-", "Mặt sau"] }, matOf = ten => /^MT-/i.test(ten || "") ? "T" : /^MS-/i.test(ten || "") ? "S" : "";
  const anhCan = (d, lo) => lo === "TUI" && !!d && d.loaiVT === "Túi ép 3 biên" /* chỉ túi ép 3 biên (in 2 mặt) mới bắt buộc ảnh 2 mặt; lô đã được TP xác nhận từ trước thì không đòi lại */, thieuAnh = r => anhCan(r.d, r.loai) && !!r.d.ketLuan && !r.d.xnQL && !(r.mt && r.ms),
    /* cảnh báo cho QC (19/11/2026): mọi lô túi ép 3 biên chưa được TP xác nhận mà chưa đủ ảnh mặt trước + mặt sau — kể cả lô chưa kết luận */
    thieu2 = r => anhCan(r.d, r.loai) && !r.d.xnQL && !(r.mt && r.ms), thieu2Txt = r => !r.mt && !r.ms ? "chưa có ảnh mặt trước và mặt sau" : !r.mt ? "thiếu ảnh mặt trước" : "thiếu ảnh mặt sau";
  /* 30/11/2026 (anh Ghel): nhắc chụp ảnh cho MỌI lô bao bì về từ ANH_TU chưa có tấm ảnh nào (nhãn, chai, thùng, hộp…) — chỉ nhắc, không chặn lưu; túi ép 3 biên vẫn bắt buộc 2 mặt như cũ */
  const chuaAnh = r => !!r.d && (r.d.ngayNhap || "") >= ANH_TU && !r.anh && !r.d.xnQL && !anhCan(r.d, r.loai);
  const ttOf = r => r.d.tt || (r.d.xnQL ? "Đã xác nhận" : r.d.ketLuan ? "Chờ xác nhận" : "Chờ kiểm");
  const chip = r => { const t = ttOf(r), x = String(r.d.xnQL || ""), kl = r.d.ketLuan || (/^Không đạt/i.test(x) ? "Không đạt" : x ? "Đạt" : "") /* QC chưa ghi kết luận mà TP đã xác nhận: lấy theo xác nhận, khỏi hiện "Đã xác nhận · đã xác nhận" */, c = t === "Chờ kiểm" ? "#d97706" : t === "Chờ xác nhận" ? "#7c3aed" : kl === "Không đạt" ? "#c62828" : "#2e7d32";
    return `<span class="st" style="background:${c};color:#fff;border-color:${c}">${E(t === "Đã xác nhận" ? kl + " · đã xác nhận" : t === "Chờ xác nhận" ? (kl || "") + " · chờ xác nhận" : "Chờ kiểm")}</span>`; };
  const soLoi = d => { const a = parseFloat(d.loiNang), b = parseFloat(d.loiNhe); return isFinite(a) || isFinite(b) ? (isFinite(a) ? a : 0) + (isFinite(b) ? b : 0) : (d.soLoi ?? ""); };
  const kqTxt = d => { const a = +d.loiNang || 0, b = +d.loiNhe || 0; if (!a && !b) return "Không phát hiện lỗi"; return [b ? "Phát hiện " + b + " lỗi nhỏ" : "", a ? (b ? "" : "Phát hiện ") + a + " lỗi nặng" : ""].filter(Boolean).join(", "); };
  /* gợi ý kết luận theo QC-HD: có lỗi nặng hoặc tiêu chí không đạt → Không đạt; lỗi nhẹ vượt ngưỡng (5 %, thùng/hộp 2 %) → Không đạt */
  const goiY = (so, d) => { const S0 = SO[so]; const bad = S0.ct.filter(([k, , o]) => d[k] && d[k] === o[1]).map(x => x[1]);
    if (+d.loiNang > 0) return ["Không đạt", "có " + d.loiNang + " lỗi nặng"];
    if (bad.length) return ["Không đạt", "tiêu chí " + bad.join(", ") + " không đạt"];
    const n = +d.soMau || 0, b = +d.loiNhe || 0; if (!n) return b ? null : (S0.ct.some(([k]) => d[k]) ? ["Đạt", "không có lỗi"] : null);
    const p = b / n * 100, pt = p.toFixed(1).replace(".", ","); return p > S0.nguong ? ["Không đạt", `lỗi nhẹ ${pt} % > ${S0.nguong} %`] : ["Đạt", `lỗi nhẹ ${pt} % ≤ ${S0.nguong} %`]; };

  /* ---------------- danh sách ---------------- */
  window.renderQA = async function () {
    const b = box(); if (!b) return;
    if (!S.me) { b.innerHTML = '<div class="empty">Vui lòng đăng nhập.</div>'; return; }
    if (!fThang) fThang = today().slice(0, 7); if (!ngay5) ngay5 = today(); if (!thangK) thangK = today().slice(0, 7);
    if (!b.dataset.ok) b.innerHTML = '<div class="empty"><span class="ldg">Đang tải sổ QA/QC…</span></div>';
    try { await load(); } catch (e) { b.innerHTML = `<div class="empty">${E(e.message)}</div>`; return; }
    b.dataset.ok = 1;
    const seg = [["vt", "Kiểm bao bì nhập (BM.01–04)"], ["ngay", "Sổ hằng ngày (BM.05)"], ["kph", "Sự không phù hợp (QC-QT.05)"]];
    let h = `<div class="seg subseg" style="margin-bottom:10px">${seg.map(([k, t]) => `<button type="button" data-v="${k}" aria-pressed="${k === view}">${t}</button>`).join("")}</div>`;
    if (view === "vt") {
      const all = vt(), cho = all.filter(r => ttOf(r) === "Chờ kiểm"), cxn = all.filter(r => ttOf(r) === "Chờ xác nhận");
      let L = all.filter(r => (!fSo || r.loai === fSo) && (!fThang || String(r.d.ngayNhap).slice(0, 7) === fThang || ttOf(r) !== "Đã xác nhận"));
      if (fTT) L = L.filter(r => fTT === "Không đạt" ? r.d.ketLuan === "Không đạt" : fTT === "Thiếu ảnh 2 mặt" ? thieu2(r) : fTT === "Chưa có ảnh" ? chuaAnh(r) : ttOf(r) === fTT);
      L.sort((a, c) => String(c.d.ngayNhap).localeCompare(String(a.d.ngayNhap)) || String(c.luc).localeCompare(String(a.luc)));
      const fold = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase(), W = fold(qQ).split(/\s+/).filter(Boolean);
      if (W.length) L = L.filter(r => { const t = fold([r.d.ten, r.d.ma, r.d.ncc, r.d.npp, r.d.loaiVT].join(" ")); return W.every(w => t.includes(w)); });
      const GR = [["Chờ kiểm", "#d97706"], ["Chờ xác nhận", "#7c3aed"], ["Đã xác nhận", "#2e7d32"]], G = {}; L.forEach(r => { const t = ttOf(r); (G[t] = G[t] || []).push(r); }); Object.keys(G).forEach(t => { if (!GR.some(g => g[0] === t)) GR.push([t, "#64748b"]); });
      const row = r => { const d = r.d, t = ttOf(r), sub = [d.gap && t === "Chờ kiểm" ? '<b style="color:#c62828">GẤP</b>' : "", t === "Chờ kiểm" ? "hạn kiểm " + hanTxt(r) : "",
          thieu2(r) ? `<b style="color:#c62828">⚠ ${thieu2Txt(r)[0].toUpperCase() + thieu2Txt(r).slice(1)}</b>` : "", d.canLech ? `<b class="qa-lech" title="Lần cân trước ${N(d.canLech.tb)} g (${D(d.canLech.ngay)}) — ngưỡng ${N(d.canLech.ng)} %">cân lệch ${d.canLech.p > 0 ? "+" : ""}${N(d.canLech.p)} %</b>` : "",
          d.xnQL && d.ketLuan === "Không đạt" ? "TP. QA/QC: " + E(d.xnQL) : "", d.pnId ? "" : (t === "Đã xác nhận" && d.ketLuan !== "Không đạt" ? '<span style="color:#b45309">chưa nhập kho</span>' : "")].filter(Boolean).join(" · ");
        return `<tr class="click" data-id="${E(r.id)}" style="cursor:pointer"><td>${D(d.ngayNhap)}</td><td><b>${E(d.ten)}</b>${r.anh ? ` <span class="qa-anhc" title="${r.anh} ảnh">📷 ${r.anh}</span>` : ""}${sub ? `<div class="note" style="margin:2px 0 0">${sub}</div>` : ""}</td><td>${E(nccFull(d.ncc) || "—")}</td><td style="text-align:right;white-space:nowrap">${N(d.sl)} <small>${E(d.dvt || "")}</small></td><td>${chip(r)}</td></tr>`; };
      h += `<div class="tools tb-top"><input type="search" id="qaQ" value="${E(qQ)}" placeholder="Tìm lô bao bì: tên, mã, nhà cung cấp…" style="flex:1;min-width:220px"><input type="month" id="qaFM" value="${E(fThang)}" style="width:auto" title="Tháng nhập (trống = tất cả)"><select id="qaFSo" style="width:auto"><option value="">Tất cả sổ</option>${ORDER.map(k => `<option value="${k}"${k === fSo ? " selected" : ""}>${SO[k].bm.slice(0, 5)} · ${SO[k].ngan}</option>`).join("")}</select><select id="qaFTT" style="width:auto">${["", "Chờ kiểm", "Chờ xác nhận", "Đã xác nhận", "Không đạt", "Thiếu ảnh 2 mặt", "Chưa có ảnh"].map(t => `<option value="${t}"${t === fTT ? " selected" : ""}>${t || "Tất cả trạng thái"}</option>`).join("")}</select><button class="btn" type="button" id="qaPr">🖨 In sổ ${fSo ? SO[fSo].bm.slice(0, 5) : "gộp BM.01–04"}${fThang ? " tháng " + fThang.slice(5) + "/" + fThang.slice(0, 4) : ""}</button>${QC() ? '<button class="btn primary" type="button" id="qaNew">+ Ghi bao bì về</button>' : ""}</div>
        ${(T2 => T2.length && fTT !== "Thiếu ảnh 2 mặt" ? `<div class="qa-canh"><div><b>⚠ ${T2.length} lô túi ép 3 biên chưa chụp đủ 2 mặt bao bì</b> — QC chụp bổ sung mặt trước và mặt sau rồi mới kết luận / gửi xác nhận.<div class="note" style="margin:3px 0 0">${T2.slice(0, 4).map(r => `${E(r.d.ten)} (${D(r.d.ngayNhap)}, ${thieu2Txt(r)})`).join(" · ")}${T2.length > 4 ? " · …" : ""}</div></div><button type="button" class="btn small" id="qaT2">Xem ${T2.length} lô</button></div>` : "")(all.filter(thieu2))}
        ${(T3 => T3.length && fTT !== "Chưa có ảnh" ? `<div class="qa-canh"><div><b>📷 ${T3.length} lô bao bì chưa có ảnh</b> — QC chụp nhãn / số lô / thùng hàng (và lỗi thấy được) rồi lưu vào lô.<div class="note" style="margin:3px 0 0">${T3.slice(0, 4).map(r => `${E(r.d.ten)} (${D(r.d.ngayNhap)})`).join(" · ")}${T3.length > 4 ? " · …" : ""}</div></div><button type="button" class="btn small" id="qaT3">Xem ${T3.length} lô</button></div>` : "")(all.filter(chuaAnh))}
        <p class="note" style="margin:0 0 8px">${cho.length ? `<b style="color:#d97706">${cho.length} lô chờ kiểm</b>` : "Không có lô chờ kiểm"} · ${cxn.length ? `<b style="color:#7c3aed">${cxn.length} lô chờ xác nhận</b>` : "không có lô chờ xác nhận"}${fSo || fTT ? ` · đang lọc <b>${E([fSo ? SO[fSo].bm.slice(0, 5) : "", fTT].filter(Boolean).join(", "))}</b> — <a href="#" id="qaFx">bỏ lọc</a>` : ""}. Bấm vào lô để mở.</p>
        ${L.length ? `<div class="dgx tb-tbl qa-tbl"><table><thead><tr><th style="width:92px">Ngày về</th><th>Bao bì</th><th style="width:24%">Nhà cung cấp</th><th style="width:120px;text-align:right">Số lượng</th><th style="width:176px">Kết quả</th></tr></thead><tbody>${GR.filter(([t]) => G[t]).map(([t, c]) => `<tr class="tb-gh"><td colspan="5"><span style="color:${c}">●</span> ${t} <small>· ${G[t].length} lô${t === "Đã xác nhận" && fThang ? " trong tháng " + fThang.slice(5) + "/" + fThang.slice(0, 4) : ""}</small></td></tr>` + G[t].map(row).join("")).join("")}</tbody></table></div>`
          : `<div class="empty"><b>${W.length || fSo || fTT ? "Không có lô nào khớp" : "Chưa có lô bao bì nào" + (fThang ? " trong tháng " + fThang.slice(5) + "/" + fThang.slice(0, 4) : "")}</b>${QC() && !W.length ? "Bấm “Ghi bao bì về” khi nhà cung cấp giao hàng." : ""}</div>`}
        ${delBox(R.filter(x => x.xoa && SO[x.loai]).sort((a, c) => String(c.d.ngayNhap).localeCompare(String(a.d.ngayNhap))), "data-id", x => `<b>${SO[x.loai].bm.slice(0, 5)}</b> · ${E(x.d.ten || "")} · về ${D(x.d.ngayNhap)}`)}`;
    } else if (view === "ngay") {
      const P = live(R).filter(x => x.loai === "KH" && x.d.duKien === ngay5), A = vt().filter(r => r.d.ngayNhap === ngay5).sort((a, c) => String(a.d.gioNhap || "").localeCompare(String(c.d.gioNhap || "")));
      h += `<div class="tools"><input type="date" id="qaN5" value="${E(ngay5)}" style="width:auto">${QC() ? '<button class="btn primary" type="button" id="qaKH">+ Thêm kế hoạch giao</button>' : ""}<button class="btn" type="button" id="qaPr5">🖨 In BM.05 ngày ${D(ngay5)}</button></div>
        <h3 style="margin:8px 0 4px">Kế hoạch giao (thu mua báo)</h3>
        <div class="dgx"><table><thead><tr><th>Dự kiến giao</th><th>NCC</th><th>Tên hàng</th><th>Đơn vị</th><th>Số lượng</th><th>Ghi chú</th></tr></thead><tbody>${P.length ? P.map(p => `<tr class="click" data-kh="${E(p.id)}" style="cursor:pointer"><td>${D(p.d.duKien)}${p.d.gio ? " " + E(p.d.gio) : ""}</td><td>${E(nccFull(p.d.ncc))}</td><td>${E(p.d.ten)}</td><td>${E(p.d.dvt)}</td><td style="text-align:right">${N(p.d.sl)}</td><td>${E(p.d.ghiChu)}</td></tr>`).join("") : '<tr><td colspan="6" class="note">Chưa có kế hoạch giao cho ngày này.</td></tr>'}</tbody></table></div>
        <h3 style="margin:12px 0 4px">Thực tế giao (tự lấy từ các sổ BM.01–04)</h3>
        <div class="dgx"><table><thead><tr><th>Thời gian giao</th><th>NCC</th><th>Loại vật tư</th><th>Tên vật tư</th><th>Quy cách</th><th>NPP</th><th>Số lượng</th><th>Tình trạng</th><th>Đánh giá</th><th>Ghi chú</th><th>Kết quả</th></tr></thead><tbody>${A.length ? A.map(r => `<tr class="click" data-id="${E(r.id)}" style="cursor:pointer"><td>${D(r.d.ngayNhap)}${r.d.gioNhap ? " " + E(r.d.gioNhap) : ""}</td><td>${E(nccFull(r.d.ncc))}</td><td>${E(r.d.loaiVT)}</td><td>${E(r.d.ten)}</td><td>${E(r.d.quyCach)}</td><td>${E(r.d.npp)}</td><td style="text-align:right">${N(r.d.sl)}</td><td>${E(r.d.tinhTrangKho || "")}</td><td>${E(r.d.ketLuan || "Chờ kiểm")}</td><td>${E(r.d.ghiChu)}</td><td>${E(r.d.xnQL || r.d.kqXuLy || "")}</td></tr>`).join("") : '<tr><td colspan="11" class="note">Chưa có vật tư về trong ngày này.</td></tr>'}</tbody></table></div>
        ${delBox(R.filter(x => x.xoa && x.loai === "KH" && x.d.duKien === ngay5), "data-kh", x => `Kế hoạch giao · ${E(x.d.ten || "")} · ${E(nccFull(x.d.ncc))}`)}`;
    } else {
      const L = live(R).filter(x => x.loai === "KPH" && (!thangK || String(x.d.ngay).slice(0, 7) === thangK || !x.d.dong)).sort((a, c) => String(c.d.ngay).localeCompare(String(a.d.ngay)) || String(c.d.so).localeCompare(String(a.d.so)));
      h += `<div class="tools">${QC() ? '<button class="btn primary" type="button" id="qaNewK">+ Ghi sự không phù hợp</button>' : ""}<input type="month" id="qaKM" value="${E(thangK)}" style="width:auto"><button class="btn" type="button" id="qaPrK">🖨 In sổ BM.01-QC-QT.05${thangK ? " tháng " + thangK.slice(5) + "/" + thangK.slice(0, 4) : ""}</button></div>
        <p class="note" style="margin:0 0 8px">Sự KPH chưa xử lý xong luôn hiện, không theo tháng. Lô bao bì không đạt: mở lô ở sổ kiểm tra rồi bấm “Lập phiếu KPH”.</p>
        <div class="list">${L.length ? L.map(k => `<div class="row click" data-k="${E(k.id)}"><div class="name">${E(k.d.so)} · ${E(k.d.suKPH)} <span class="st" style="background:${k.d.dong ? "#2e7d32" : "#c62828"};color:#fff;border-color:${k.d.dong ? "#2e7d32" : "#c62828"}">${k.d.dong ? "Đã xử lý" : "Đang xử lý"}</span>${k.d.mucDo ? ` <span class="st">${E(k.d.mucDo)}</span>` : ""}</div><div class="kg">${N(k.d.slKPH)}<small>KPH</small></div>
          <div class="meta">${D(k.d.ngay)} · ${E(k.d.sanPham || "")}${k.d.bpPhatHien ? " · phát hiện: " + E(k.d.bpPhatHien) : ""}${k.d.khacPhuc ? " · khắc phục: " + E(String(k.d.khacPhuc).slice(0, 80)) : ""}</div></div>`).join("") : '<div class="empty"><b>Chưa có sự không phù hợp nào</b></div>'}</div>
        ${delBox(R.filter(x => x.xoa && x.loai === "KPH").sort((a, c) => String(c.d.ngay).localeCompare(String(a.d.ngay))), "data-k", x => `${E(x.d.so || "")} · ${E(x.d.suKPH || "")} · ${D(x.d.ngay)}`)}`;
    }
    b.innerHTML = h;
    b.querySelectorAll(".seg [data-v]").forEach(x => x.onclick = () => { view = x.dataset.v; renderQA(); });
    b.querySelectorAll("[data-id]").forEach(x => x.onclick = () => { const r = rec(x.dataset.id); if (r) vtDlg(r); });
    b.querySelectorAll("[data-kh]").forEach(x => x.onclick = () => { const r = rec(x.dataset.kh); if (r) khDlg(r); });
    b.querySelectorAll("[data-k]").forEach(x => x.onclick = () => { const r = rec(x.dataset.k); if (r) kphDlg(r); });
    b.querySelectorAll("[data-res]").forEach(x => x.onclick = async ev => { ev.stopPropagation(); x.disabled = true; try { await api("webQADel", S.auth, x.dataset.res, true); toast("Đã khôi phục phiếu"); renderQA(); } catch (e) { x.disabled = false; toast(e.message); } });
    const on = (id, ev, f) => { const el = document.getElementById(id); if (el) el[ev] = f; };
    on("qaNew", "onclick", () => vtDlg(null)); on("qaKH", "onclick", () => khDlg(null)); on("qaNewK", "onclick", () => kphDlg(null));
    on("qaQ", "oninput", e => { qQ = e.target.value; clearTimeout(window.__qaQT); window.__qaQT = setTimeout(() => { renderQA().then(() => { const el = document.getElementById("qaQ"); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }); }, 250); });
    on("qaFx", "onclick", ev => { ev.preventDefault(); fSo = ""; fTT = ""; renderQA(); });
    on("qaT3", "onclick", () => { fSo = ""; fTT = "Chưa có ảnh"; qQ = ""; renderQA(); });
    on("qaT2", "onclick", () => { fSo = ""; fTT = "Thiếu ảnh 2 mặt"; qQ = ""; renderQA(); });
    on("qaFSo", "onchange", e => { fSo = e.target.value; renderQA(); }); on("qaFTT", "onchange", e => { fTT = e.target.value; renderQA(); }); on("qaFM", "onchange", e => { fThang = e.target.value; renderQA(); });
    on("qaN5", "onchange", e => { ngay5 = e.target.value || today(); renderQA(); }); on("qaKM", "onchange", e => { thangK = e.target.value; renderQA(); });
    on("qaPr", "onclick", () => prSo(fSo, fThang)); on("qaPr5", "onclick", () => prNgay(ngay5)); on("qaPrK", "onclick", () => prKPH(thangK));
  };

  /* ---------------- hộp thoại chung ---------------- */
  function dlg(title, body, wide) {
    const w = document.createElement("div"); w.className = "cfm";
    w.innerHTML = `<div class="cfm-box rd-dlg qa-dlg" style="max-width:min(${wide ? 980 : 720}px,97vw);width:${wide ? 980 : 720}px"><h2>${title}</h2>${body}</div>`;
    document.body.appendChild(w); taGrow(w); return w;
  }
  /* ô ghi chú nhiều dòng: tự giãn theo nội dung (trình duyệt chưa hỗ trợ field-sizing thì giãn bằng JS) */
  function taGrow(w) {
    if (window.CSS && CSS.supports && CSS.supports("field-sizing", "content")) return;
    const g = t => { t.style.height = "auto"; t.style.height = (t.scrollHeight + 2) + "px"; };
    w.addEventListener("input", e => { if (e.target.tagName === "TEXTAREA") g(e.target); });
    w.addEventListener("focusin", e => { if (e.target.tagName === "TEXTAREA") g(e.target); });
    setTimeout(() => w.querySelectorAll("textarea").forEach(g), 30);
  }
  const dl = (id, L) => `<datalist id="${id}">${[...new Set(L.filter(Boolean).map(x => String(x).trim()).filter(Boolean))].map(x => `<option value="${E(x)}">`).join("")}</datalist>`;
  const fld = (lab, html, full) => `<label${full ? ' style="grid-column:1/-1"' : ""}>${lab}${html}</label>`;
  const inp = (k, v, at) => `<input data-k="${k}" value="${E(v ?? "")}" ${at || ""}>`;
  const sel = (k, v, L, blank) => `<select data-k="${k}">${blank !== false ? `<option value="">${blank || "—"}</option>` : ""}${L.map(x => `<option${x === v ? " selected" : ""}>${E(x)}</option>`).join("")}${v && !L.includes(v) ? `<option selected>${E(v)}</option>` : ""}</select>`;
  const userSel = (k, v) => kiemPick(`data-k="${k}"`, v, "", USERS);
  const ACC = "image/" + "*";
  async function upQA(id, files) {
    let n = 0;
    for (const f of files) {
      try {
        let b, mime = "image/jpeg";
        try { b = await shrinkImg(f); } catch (e0) { /* máy không giải mã được ảnh (thường là HEIC của iPhone trên máy tính) */
          if (/^image\/(jpeg|png|webp)$/.test(f.type) && f.size <= 8 * 1024 * 1024) { b = await f2b64(f); mime = f.type; }
          else throw new Error(/hei[cf]/i.test(f.type + f.name) ? "ảnh HEIC (iPhone) máy này không đọc được — chụp lại trong Sổ Kho bằng điện thoại, hoặc đổi sang JPG" : "không đọc được ảnh, đổi sang JPG / PNG rồi thử lại"); }
        await api("uploadAnhQA", S.auth, id, f.name, mime, b); n++;
      } catch (e) { toast("Không tải được ảnh " + f.name + ": " + (e && e.message || e)); }
    }
    if (n) toast(`Đã đính kèm ${n} ảnh vào lô bao bì`); return n;
  }
  async function save(o, msg) { const r = await api("webQASave", S.auth, o); if (msg !== false) toast(msg || "Đã lưu"); return r; }
  /* BM.02 túi ép 3 biên — cân túi rỗng: so khối lượng TB 1 túi với lần cân trước của cùng mã bao bì (giống máy chủ: qaCanLech_) */
  const canNg = () => (typeof S !== "undefined" && S.nguong && +S.nguong.canLech) || 5, ymdOk = v => /^\d{4}-\d{2}-\d{2}$/.test(v || "");
  const canLech = (d, id) => { const ma = String(d.ma || "").trim().toUpperCase(); if (d.loaiVT !== "Túi ép 3 biên" || !(+d.tlTui > 0) || !ma) return null;
    const ng = ymdOk(d.ngayKT) ? d.ngayKT : ymdOk(d.ngayNhap) ? d.ngayNhap : ""; let p = null;
    R.forEach(x => { if (x.loai !== "TUI" || x.xoa || x.id === id || !x.d || x.d.loaiVT !== "Túi ép 3 biên" || !(+x.d.tlTui > 0) || String(x.d.ma || "").trim().toUpperCase() !== ma) return;
      const n = ymdOk(x.d.ngayKT) ? x.d.ngayKT : ymdOk(x.d.ngayNhap) ? x.d.ngayNhap : ""; if (ng && n && n > ng) return; if (ng && n === ng && id && x.id > id) return;
      if (!p || n > p.ngay || (n === p.ngay && x.id > p.id)) p = { id: x.id, ngay: n, tb: +x.d.tlTui, ncc: x.d.ncc || "" }; });
    if (!p) return null; const pct = Math.round((d.tlTui - p.tb) / p.tb * 10000) / 100; return { p: pct, tb: p.tb, ngay: p.ngay, ncc: p.ncc, ng: canNg(), vuot: Math.abs(pct) > canNg() }; };
  /* thanh nút chung của phiếu QA/QC (giống BM.06 / BM.08): Lưu = phiếu mới · Cập nhật = phiếu đã lưu · Xoá · Khôi phục (phiếu đã xoá) */
  const canRes = r => !!r && (TP() || r.nguoi === S.me.ten || !!(r.d && r.d.tuPN && QC())); /* phiếu kiểm tự tạo từ phiếu nhập kho: QC nào cũng xoá / khôi phục được */
  const acts = (r, canW, canDel) => r && r.xoa
    ? `<div class="actions">${canRes(r) ? '<button class="btn ok qa-res" type="button" data-a="res">↺ Khôi phục</button>' : ""}<span style="flex:1"></span><button class="btn" type="button" data-a="x">Đóng</button></div>`
    : `<div class="actions">${r && canDel ? '<button class="btn danger" type="button" data-a="del">Xoá</button>' : ""}<span style="flex:1"></span><button class="btn" type="button" data-a="x">Đóng</button>${canW ? `<button class="btn${r ? "" : " primary"}" type="button" data-a="sv"${r ? ' disabled title="Phiếu đã lưu — sửa xong bấm Cập nhật"' : ""}>Lưu</button><button class="btn${r ? " primary" : ""}" type="button" data-a="up"${r ? "" : ' disabled title="Lưu phiếu mới trước"'}>Cập nhật</button>` : ""}</div>`;
  const delNote = r => r && r.xoa ? `<p class="note qa-delnote">🗑 Phiếu này đã bị xoá${r.sua ? " (" + E(r.sua) + ")" : ""}. ${canRes(r) ? "Bấm <b>Khôi phục</b> để đưa lại vào sổ." : "Chỉ người lập hoặc TP. QA/QC khôi phục được."}</p>` : "";
  /* phiếu đã xoá của một mục: cuối danh sách, bấm để xem / khôi phục (giống “Phiếu đã xoá” ở biểu mẫu đóng gói) */
  const delBox = (L, attr, line) => { const X = L.filter(canRes); if (!X.length) return "";
    return `<details class="qa-del"><summary>🗑 Phiếu đã xoá (${X.length}) — bấm để xem / khôi phục</summary><div class="list">${X.map(x => `<div class="row click" ${attr}="${E(x.id)}"><div class="name">${line(x)} <span class="st" style="background:#eceff1;color:#455a64;border-color:#b0bec5">Đã xoá${x.sua ? " · " + E(x.sua) : ""}</span></div><div class="kg"><button type="button" class="btn small ok" data-res="${E(x.id)}">↺ Khôi phục</button></div></div>`).join("")}</div></details>`; };
  const qcCodes = () => (S.dg && S.dg.qc) || [];
  function codesFor(so) {
    const Q = qcCodes(), out = [];
    Q.forEach(q => { const v = (q.luong ? q.luong + " " + (q.dvl || "") : "").trim();
      if (so === "NHAN" || so === "TUI") { if (q.nhan) out.push([q.nhan, (so === "TUI" ? "Túi " : "Nhãn ") + q.sp + (v ? " - " + v : "") + " " + q.nhan, v]); }
      if (so === "CHAI" && q.chai) out.push([q.chai, "Chai " + q.chai + (q.moTaChai ? " (" + q.moTaChai + ")" : ""), v]);
      if (so === "THUNG") { if (q.hop) out.push([q.hop, "Hộp " + q.hop, ""]); if (q.thung) out.push([q.thung, "Thùng " + q.thung, ""]); } });
    const seen = new Set(); return out.filter(x => !seen.has(x[0]) && seen.add(x[0]));
  }

  /* ---------------- quy cách: gợi ý mẫu theo sổ, gợi ý theo mã bao bì ---------------- */
  const QC_PH = { NHAN: "VD 100ml, 450ml, 1L, 1kg (dung tích / khối lượng sản phẩm)", TUI: "VD túi 350 × 250 mm · 1kg · cuộn màng 90 × 128 mm · 20ml", CHAI: "VD chai 100ml HDPE · nắp 24mm", THUNG: "VD 375 × 280 × 210 mm · 5 lớp · đựng 100 chai × 100ml" };
  function qcGoiY(so, ma) {
    const out = [], add = v => { v = String(v || "").replace(/\s+/g, " ").trim(); if (v && !out.some(x => x.toLowerCase() === v.toLowerCase())) out.push(v); };
    const M = String(ma || "").trim().toUpperCase(), A = vt();
    if (M) A.filter(x => x.loai === so && String(x.d.ma || "").toUpperCase() === M && x.d.quyCach).sort((a, b) => String(b.d.ngayNhap).localeCompare(String(a.d.ngayNhap))).forEach(x => add(x.d.quyCach));
    const m = /^BB\.([A-Z]+)\.(.+)$/.exec(M), Q = (S.dg && S.dg.qc) || [], cd = x => typeof dgCode === "function" ? dgCode(x) : String(x || "").trim().toUpperCase().replace(/\s+/g, "");
    if (m && Q.length) { const k = m[1], c = cd(m[2]), by = f => Q.filter(q => cd(q[f]) === c);
      const sz = q => { const l = +q.luong, u = String(q.dvl || "").toLowerCase(); if (!(l > 0)) return String(q.quyCach || "").replace(/^(chai|gói|can|xô|bao|hũ|túi)\s+/i, "");
        return u === "ml" && l >= 1000 && l % 1000 === 0 ? l / 1000 + "L" : u === "g" && l >= 1000 && l % 1000 === 0 ? l / 1000 + "kg" : l + u; };
      if (["NHAN", "NP", "TEMCHAI", "TEMTHUNG", "GOI", "TUI", "BAO"].includes(k)) by("nhan").forEach(q => add(so === "NHAN" ? sz(q) : (q.loai ? q.loai + " " : "") + sz(q)));
      if (["CHAI", "CAN", "XO", "HU", "NAP"].includes(k)) by("chai").forEach(q => add((q.loai || "chai") + " " + sz(q))); by("chai").forEach(q => { if (q.moTaChai) add((q.loai || "chai") + " " + sz(q) + " · " + q.moTaChai); });
      if (k === "HOP") by("hop").forEach(q => add(q.dvHop ? `đựng ${q.dvHop} ${q.loai || "chai"} × ${sz(q)}` : `hộp ${sz(q)}`));
      if (k === "THUNG") by("thung").forEach(q => add(q.dvThung ? `đựng ${q.dvThung} ${q.loai || "chai"} × ${sz(q)}` : `thùng ${sz(q)}`)); }
    const F = {}; A.filter(x => x.loai === so && x.d.quyCach).forEach(x => { const v = String(x.d.quyCach).trim(); F[v] = (F[v] || 0) + 1; });
    Object.keys(F).sort((a, b) => F[b] - F[a]).forEach(add);
    return out.slice(0, 14);
  }
  /* ---------------- ghi mã bao bì mới vào Danh mục vật tư ---------------- */
  function bbNew(so, ma0, ten0, dv0, done, loai) {
    if (!QC() && !["Quản lý", "Kế toán"].includes(S.me.vaiTro)) { toast("Chỉ QC, Quản lý hoặc Kế toán ghi mã mới."); return; }
    const pre = so === "THUNG" && /^hộp/i.test(loai || "") ? "BB.HOP." : (BB_PRE[so] || ["BB."])[0], v0 = String(ma0 || "").trim().toUpperCase().replace(/\s+/g, ""), ma1 = !v0 ? pre : /^BB\./.test(v0) ? v0 : pre + v0;
    const w = dlg("Ghi mã bao bì mới", `<p class="note">Mã mới thêm vào <b>Danh mục vật tư</b> (nhóm Bao bì · đơn vị cái · Kho bao bì), dùng chung cho kho và sổ kiểm tra. Quy ước: <b>BB.NHAN.</b>… nhãn · <b>BB.GOI.</b>… gói / túi in · <b>BB.CHAI.</b>… chai / can · <b>BB.THUNG.</b>… thùng · <b>BB.HOP.</b>… hộp.</p>
      <div class="two"><label>Mã mới *<input id="bbMa" value="${E(ma1)}" autocomplete="off" spellcheck="false"></label><label>Đơn vị<input id="bbDv" value="${E(dv0 || "cái")}"></label></div>
      <label>Tên bao bì *<input id="bbTen" value="${E(ten0 || "")}" placeholder="VD Nhãn ALP-D7 – ALUPYR 250SC chai 150 ml"></label><p class="note" id="bbH" style="margin:4px 0 0"></p>
      <div class="actions"><span style="flex:1"></span><button class="btn" type="button" data-x>Đóng</button><button class="btn primary" type="button" id="bbOk">Ghi mã mới</button></div>`);
    const $m = w.querySelector("#bbMa"), $t = w.querySelector("#bbTen"), $h = w.querySelector("#bbH");
    const chk = () => { const v = $m.value.trim().toUpperCase(), it = bbBy(v) || ((S.items || []).find(i => i.ma.toLowerCase() === v.toLowerCase()));
      $h.innerHTML = it ? `<span style="color:#c62828">Mã ${E(it.ma)} đã có: ${E(it.ten)} (${E(it.nhom)}) — đóng hộp thoại này và chọn mã đó.</span>` : /^BB\.[A-Z0-9][A-Z0-9._\-+]*$/.test(v) ? "" : "Mã bắt đầu bằng BB. và chỉ gồm chữ, số, dấu chấm, gạch (VD BB.NHAN.ALP-D7)."; return !it; };
    $m.addEventListener("input", chk); chk(); setTimeout(() => { ($t.value ? $m : $t).focus(); }, 50);
    w.querySelector("[data-x]").onclick = () => w.remove();
    w.querySelector("#bbOk").onclick = async e => { const ma = $m.value.trim().toUpperCase().replace(/\s+/g, ""), ten = $t.value.trim(), donVi = w.querySelector("#bbDv").value.trim() || "cái";
      if (!chk()) return; if (!/^BB\.[A-Z0-9][A-Z0-9._\-+]*$/.test(ma)) { toast("Mã bắt đầu bằng BB. (VD BB.NHAN.ALP-D7)."); $m.focus(); return; } if (!ten) { toast("Ghi tên bao bì."); $t.focus(); return; }
      e.target.disabled = true;
      try { const o = await api("webBBNew", S.auth, { ma, ten, donVi }); if (!bbBy(o.ma)) S.items.push(Object.assign({ nhom: "Bao bì", heSo: 1, theoLo: false, kho: "Kho bao bì", donVi }, o)); if (S.bal && !S.bal[o.ma]) S.bal[o.ma] = { ton: 0 };
        w.remove(); done(o.ma); if (typeof refresh === "function") refresh(); } catch (x) { e.target.disabled = false; toast(x.message); } };
  }
  /* ---------------- sổ kiểm tra vật tư (BM.01–04) ---------------- */
  function vtDlg(r, so0) {
    let isNew = !r; const me = S.me.ten, d = r ? JSON.parse(JSON.stringify(r.d)) : { ngayNhap: today(), tinhTrangKho: "Bình thường", ngayKT: today(), nguoiKT: me, dvt: "cái", nhapKho: true };
    let so = r ? r.loai : (so0 || fSo || "NHAN");
    const tp = TP(); let locked, canEd; const st = () => { locked = !!(r && r.d.xnQL && !tp); canEd = QC() && !locked && !(r && r.xoa); }; st();
    if (!d.nguoiKT) d.nguoiKT = me;
    /* QC nhập kho bao bì luôn khi ghi sổ kiểm: máy ghi phiếu nhập đi kèm (khác đơn vị kho thì ghi thêm số lượng theo đơn vị kho) */
    const nkHtml = () => { const it = bbBy(d.ma), khac = !!(it && d.dvt && !dvEq(d.dvt, it.donVi));
      return `<div class="qa-nk" id="qaNk" style="grid-column:1/-1"><label class="qa-chk qa-nk-c"><input type="checkbox" data-k="nhapKho"${d.nhapKho ? " checked" : ""}> <b>📥 Nhập kho luôn</b> <span>— ghi phiếu nhập vào kho bao bì cùng lúc lưu sổ kiểm</span></label>
        <div class="qa-nk-g qa-g"${d.nhapKho ? "" : " hidden"}>${fld("Số chứng từ (hoá đơn / phiếu giao hàng)", inp("chungTu", d.chungTu, 'placeholder="nếu có"'))}<label id="qaSlKhoL"${khac ? "" : " hidden"}>Số lượng nhập kho (<span id="qaSlKhoDv">${E(it ? it.donVi : "")}</span>)${inp("slKho", d.slKho, 'type="number" step="any" min="0" inputmode="decimal" data-need')}</label></div>
        <small class="note" id="qaNkH"></small></div>`; };
    const draw = () => {
      const S0 = SO[so], A = vt(), C = codesFor(so), ro = canEd ? "" : "disabled";
      const g = goiY(so, d);
      return `${delNote(r)}${isNew ? `<div class="seg subseg" style="margin-bottom:8px">${ORDER.map(k => `<button type="button" data-so="${k}" aria-pressed="${k === so}">${SO[k].bm.slice(0, 5)} · ${SO[k].ngan}</button>`).join("")}</div><p class="note" style="margin:-2px 0 8px">Chọn <b>mã bao bì</b> bên dưới — sổ tự chuyển theo mã (nhãn, túi, chai, thùng), không cần đổi tab.</p>` : `<p class="note" style="margin:0 0 6px"><b>${S0.bm}</b> · ${S0.tieuDe.toLowerCase()} · ghi bởi ${E(r.nguoi)}${r.sua && r.sua !== r.nguoi ? " · sửa cuối " + E(r.sua) : ""}${d.nguon ? " · " + E(d.nguon) : ""}</p>`}
        ${locked ? `<p class="note" style="background:#e8f5e9;padding:6px 8px;border-radius:6px">✓ TP. QA/QC đã xác nhận (${E(d.xnQLNguoi || "")}${d.xnQLLuc ? " · " + E(d.xnQLLuc) : ""}) — chỉ xem.</p>` : ""}
        <fieldset class="qa-fs" ${ro}><legend>Quản lý kho — vật tư về</legend><div class="two qa-g">
          ${fld("Ngày nhập", inp("ngayNhap", d.ngayNhap, 'type="date"'))}
          ${fld("Nhà cung cấp", inp("ncc", nccFull(d.ncc), 'list="qaNcc"') + dl("qaNcc", NCC_BB.map(x => x[0]).concat(A.map(x => nccFull(x.d.ncc)))), true)}
          ${fld("Nhà phân phối", inp("npp", d.npp, 'list="qaNpp" data-opt placeholder="nếu có"') + dl("qaNpp", A.map(x => x.d.npp).concat(S.chuHang || [])), true)}<i class="fitbr"></i>
          ${fld(S0.loaiTxt, so !== "CHAI" ? sel("loaiVT", d.loaiVT, S0.loai, { NHAN: "— chọn loại nhãn —", TUI: "— chọn loại bao bì —", THUNG: "— chọn loại thùng / hộp —" }[so]) : inp("loaiVT", d.loaiVT, 'list="qaLoai"') + dl("qaLoai", S0.loai.concat(A.filter(x => x.loai === so).map(x => x.d.loaiVT))))}
          <div class="qa-ma" data-fit="grow" style="grid-column:1/-1"><label class="qa-mal">Mã bao bì (Danh mục vật tư) *${inp("ma", d.ma, `autocomplete="off" role="combobox" aria-expanded="false" aria-controls="qaMaS" placeholder="Tìm mã / tên bao bì, VD: alupyr 100 ml · ${E((BB_PRE[so] || ["BB."])[0])}…" data-need`)}<div class="qa-mas" id="qaMaS" role="listbox" hidden></div></label>${canEd ? '<button type="button" class="btn" id="qaMaNew">＋ Ghi mã mới</button>' : ""}<small class="note qa-mah" id="qaMaH"></small></div>
          <i class="fitbr"></i>${fld(S0.ten, inp("ten", d.ten, 'list="qaTen"') + dl("qaTen", A.filter(x => x.loai === so).map(x => x.d.ten)), true)}
          ${fld(S0.qc, inp("quyCach", d.quyCach, `list="qaQc" autocomplete="off" placeholder="${E(QC_PH[so] || "")}"`) + `<datalist id="qaQc">${qcGoiY(so, d.ma).map(v => `<option value="${E(v)}">`).join("")}</datalist><small class="note" id="qaQcH"></small>`)}<i class="fitbr"></i>
          ${fld("Số lượng thực tế", inp("sl", d.sl, 'type="number" step="any" min="0"'))}${fld("Đơn vị", inp("dvt", d.dvt, 'list="qaDvt" data-w="96"') + dl("qaDvt", ["cái", "kg", "cuộn", "bó", "thùng"]))}
          ${fld("Tình trạng khi nhận", inp("tinhTrangKho", d.tinhTrangKho, 'list="qaTTK"') + dl("qaTTK", ["Bình thường", "Móp / méo", "Ướt", "Thiếu số lượng", "Rách bao gói"]))}
          <label class="qa-chk" data-fit="auto"><input type="checkbox" data-k="gap"${d.gap ? " checked" : ""}> Hàng gấp — báo kết quả trong 60 phút</label>
          ${nkHtml()}
        </div></fieldset>
        <div class="qa-anh"><div class="qa-anh-h"><b>📷 Ảnh bao bì</b><small id="qaAnhS"></small></div>
          <div class="qa-mat" id="qaMat" hidden></div><div class="anhs" id="qaAnhL" hidden></div>
          ${canEd ? `<div class="qa-anh-b"><label class="btn small"><input type="file" accept="${ACC}" capture="environment" multiple hidden data-anh>📷 Chụp ảnh</label><label class="btn small"><input type="file" accept="${ACC}" multiple hidden data-anh>🖼 Chọn ảnh có sẵn</label><span class="qa-anh-tip">hoặc <b>kéo thả</b> ảnh vào đây · <b>Ctrl+V</b> để dán ảnh đã copy</span></div>` : ""}<small class="note" id="qaAnhN"></small></div>
        <fieldset class="qa-fs" ${ro}><legend>Kiểm tra (${S0.hd})</legend><div class="two qa-g">
          ${canEd ? `<div class="qa-quick" style="grid-column:1/-1"><button type="button" class="btn ok" data-a="all">✓ Đạt hết</button><span class="note">Bấm khi lô không có lỗi: điền tất cả tiêu chí đạt, 0 lỗi, cỡ mẫu theo ${S0.hd}, kết luận Đạt. Có lỗi thì sửa riêng ô đó.</span></div>` : ""}
          ${fld("Ngày kiểm tra", inp("ngayKT", d.ngayKT, 'type="date"'))}          ${fld("Cỡ mẫu kiểm tra", inp("soMau", d.soMau, 'type="number" min="0" step="1"'))}<small class="note" id="qaMauG" data-fit="grow">${E(MAU[so](+d.sl || 0) ? "Theo " + S0.hd + ": " + MAU[so](+d.sl || 0) : (+d.sl ? "Cỡ lô " + N(d.sl) + ": ngoài bảng lấy mẫu của " + S0.hd : ""))}</small><i class="fitbr"></i>
          <div class="qa-pkw" style="grid-column:1/-1"><span class="qa-pkl">Người kiểm mẫu</span>${userSel("nguoiKT", d.nguoiKT)}</div>
          ${S0.ct.map(([k, t, o]) => fld(t, sel(k, d[k], o))).join("")}
          ${fld("Số lỗi nặng", inp("loiNang", d.loiNang, 'type="number" min="0" step="1"'))}${fld("Số lỗi nhẹ", inp("loiNhe", d.loiNhe, 'type="number" min="0" step="1"'))}
          <p class="note" style="grid-column:1/-1;margin:0">Lỗi nặng: ${E(S0.nang)}. · Lỗi nhẹ: ${E(S0.nhe)}.</p>
          ${so === "TUI" ? `<div class="qa-can" id="qaCan" style="grid-column:1/-1"${d.loaiVT === "Túi ép 3 biên" ? "" : " hidden"}><div class="qa-can-h"><b>⚖ Cân túi rỗng</b><small>Túi ép 3 biên: cân vài túi rỗng, ghi tổng khối lượng. Số trung bình 1 túi được dùng sẵn làm <b>khối lượng bao bì</b> ở phiếu thông tin đóng gói (BM.05) của các mã hàng dùng túi này.</small></div>
            <div class="qa-can-g">${fld("Số túi cân", inp("canSo", d.canSo || "10", 'type="number" min="1" step="1" inputmode="numeric"'))}${fld("Tổng khối lượng cân (g)", inp("canKL", d.canKL, 'type="number" min="0" step="any" inputmode="decimal" placeholder="VD 123,5"'))}<div class="qa-can-tb"><span>TB 1 túi</span><b id="qaTlTui">—</b></div></div>
            <small class="note qa-can-ss" id="qaCanSS"></small>
            <small class="note" id="qaCanQC"></small></div>` : ""}
          ${fld("Ghi chú (mô tả lỗi)", `<textarea data-k="ghiChu" rows="2" placeholder="Mô tả lỗi: lỗi gì, ở đâu, bao nhiêu cái, mức độ… — ô tự giãn khi ghi dài">${E(d.ghiChu || "")}</textarea>`, true)}
          ${so === "NHAN" ? fld("Kết quả", inp("ketQua", d.ketQua, `placeholder="${E(kqTxt(d))}" data-opt`)) + fld("Tình trạng", sel("tinhTrangQC", d.tinhTrangQC || "Bình thường", TTQC, false)) : ""}
          <div style="grid-column:1/-1" class="qa-klr${d.ketLuan ? "" : " trong"}"><b>Kết luận</b> <span class="qa-kl">${OKV.map(v => `<button type="button" class="btn${d.ketLuan === v ? (v === "Đạt" ? " ok" : " bad") : ""}" data-kl="${v}" ${ro}>${v}</button>`).join(" ")}</span>${d.ketLuan ? "" : ' <span class="qa-klt">Chưa chọn kết luận</span>'}
            <small class="note" id="qaGY">${g ? `Gợi ý theo ${S0.hd}: <b style="color:${g[0] === "Đạt" ? "#2e7d32" : "#c62828"}">${g[0]}</b> (${E(g[1])})` : "Ghi số mẫu, số lỗi để có gợi ý."}</small></div>
          ${fld(so === "NHAN" ? "Phiếu yêu cầu xử lý SPKPH" : so === "TUI" ? "Yêu cầu xử lý SP KPH" : "Phiếu yêu cầu xử lý SPKPH", inp("ycXuLy", d.ycXuLy, 'placeholder="số phiếu KPH (nếu có)"'))}${r && canEd ? `<button type="button" class="btn small" id="qaMkK" data-fit="auto">Lập phiếu KPH</button>` : ""}
        </div></fieldset>
        <fieldset class="qa-fs" ${tp && !(r && r.xoa) ? "" : "disabled"}><legend>Xác nhận</legend><div class="two qa-g">
          ${fld("Xác nhận của quản lý phòng QC (TP. QA/QC)", inp("xnQL", d.xnQL, 'list="qaXN" data-opt') + dl("qaXN", XN))}
          ${fld("Kết quả xử lý", inp("kqXuLy", d.kqXuLy, "data-opt"))}
          <p class="note" style="grid-column:1/-1;margin:0">${d.xnQL ? "Đã xác nhận: " + E(d.xnQLNguoi || "") + (d.xnQLLuc ? " · " + E(D(d.xnQLLuc) + String(d.xnQLLuc).slice(10)) : "") + ". " : ""}${tp ? "Xoá ô xác nhận rồi bấm Cập nhật để mở lại cho QC sửa." : "Chỉ TP. QA/QC (Nguyễn Ô Ghel) xác nhận."} Xác nhận của bộ phận thu mua: ký tay trên bản in.</p>
        </div></fieldset>
        ${acts(r, canEd || (tp && !(r && r.xoa)), r && (tp || (canEd && (r.nguoi === me || !!r.d.tuPN))))}`;
    };
    let anh = null, pend = []; /* anh: ảnh đã lưu của phiếu · pend: ảnh chụp khi phiếu chưa lưu, tải lên ngay sau khi bấm Lưu */
    const w = dlg((isNew ? "Ghi bao bì về" : "Lô bao bì") + " — " + SO[so].bm, draw(), true), bx = w.querySelector(".cfm-box");
    const anhPaint = () => {
      const L = bx.querySelector("#qaAnhL"), n = bx.querySelector("#qaAnhN"); if (!L) return; const A = anh || [];
      const cap = m => m ? `<i class="qa-matc">${MAT[m][1]}</i>` : "", co = m => A.filter(x => matOf(x.ten) === m).length + pend.filter(p => p.mat === m).length, M = bx.querySelector("#qaMat");
      { const can = anhCan(d, so), sm = bx.querySelector("#qaAnhS"); if (M) M.hidden = !can; if (sm) sm.innerHTML = can ? "túi ép 3 biên: <b>bắt buộc chụp 2 mặt</b> (trước + sau) trước khi ghi kết luận" : "không bắt buộc · chụp nhãn, số lô, thùng hàng, lỗi thấy được"; }
      if (M) M.innerHTML = ["T", "S"].map(m => { const k = co(m); return `<div class="qa-mat-o${k ? " ok" : ""}" data-m="${m}"><b>${MAT[m][1]}</b><span>${k ? "✓ đã có " + k + " ảnh" : "chưa chụp"}</span>${canEd ? `<label class="btn small${k ? "" : " primary"}"><input type="file" accept="${ACC}" capture="environment" hidden data-mat="${m}">📷 ${k ? "Chụp thêm" : "Chụp"}</label><label class="btn small"><input type="file" accept="${ACC}" hidden data-mat="${m}">Chọn ảnh</label><small class="qa-mat-k">hoặc kéo thả ảnh ${MAT[m][1].toLowerCase()} vào ô này (kéo ảnh đã có bên dưới lên cũng được)</small>` : ""}</div>`; }).join("");
      if (M) M.querySelectorAll("input[data-mat]").forEach(inp => inp.onchange = () => { const fs = [...(inp.files || [])]; inp.value = ""; anhAdd(fs, inp.dataset.mat); });
      L.innerHTML = A.map(x => `<span class="qa-sv"><a class="anh" data-fid="${E(x.fid)}" data-xoay="${+x.xoay || 0}" title="${E(x.ten)}${x.nguoi ? " · " + E(x.nguoi) : ""}"><span><span class="ldg">Đang tải</span></span></a>${cap(matOf(x.ten))}${canEd ? `<button type="button" class="qa-px" data-del="${E(x.fid)}" title="Xoá ảnh này" aria-label="Xoá ảnh này">✕</button>` : ""}</span>`).join("")
        + pend.map((p, i) => `<span class="anh qa-pend" title="${E(p.f.name)} — chưa lưu"><img alt="" src="${p.url}">${cap(p.mat)}<button type="button" class="qa-px" data-px="${i}" aria-label="Bỏ ảnh này">✕</button></span>`).join("");
      L.hidden = !A.length && !pend.length;
      if (A.length && typeof anhLoad === "function") anhLoad(L);
      L.querySelectorAll("[data-del]").forEach(b => b.onclick = async e => { e.stopPropagation(); e.preventDefault(); if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Xoá?"; b.classList.add("sure"); setTimeout(() => { if (b.isConnected) { b.dataset.sure = ""; b.textContent = "✕"; b.classList.remove("sure"); } }, 3000); return; }
        b.disabled = true; try { anh = await api("webXoaAnhQA", S.auth, r.id, b.dataset.del); anhPaint(); renderQA(); toast("Đã xoá ảnh"); } catch (err) { toast(err.message); b.disabled = false; } });
      L.querySelectorAll("[data-px]").forEach(b => b.onclick = e => { e.stopPropagation(); const p = pend.splice(+b.dataset.px, 1)[0]; if (p) URL.revokeObjectURL(p.url); anhPaint(); });
      /* ảnh vừa chụp (chưa lưu) cũng bấm vào để xem lớn, phóng to, xoay */
      L.querySelectorAll(".qa-pend img").forEach(im => im.onclick = e => { e.stopPropagation(); if (typeof anhZoom === "function") anhZoom(im.src, [...L.querySelectorAll("img")].map(x => x.src)); });
      if (n) n.innerHTML = r && r.id ? (anh == null ? "Đang tải ảnh…" : A.length ? `${A.length} ảnh · bấm ảnh để xem lớn, phóng to, xoay (xoay xong bấm Lưu hướng xoay để lần sau khỏi xoay lại). Ảnh lưu trên web 45 ngày rồi tự chuyển sang Google Drive, vẫn xem được ở đây.` : canEd ? "Chưa có ảnh." : "Không có ảnh.")
        : pend.length ? `<b>${pend.length} ảnh</b> sẽ tải lên khi bấm <b>Lưu</b> · bấm ảnh để xem lớn.` : "Chụp xong, ảnh tải lên khi bấm Lưu.";
    };
    const anhGet = async () => { if (!r || !r.id) return; try { anh = await api("webAnhQA", S.auth, r.id); } catch (e) { anh = anh || []; } if (bx.isConnected) anhPaint(); };
    const pull = () => { bx.querySelectorAll("[data-k]").forEach(el => { const k = el.dataset.k; d[k] = el.type === "checkbox" ? el.checked : el.value.trim(); });
      if (so === "TUI") { const n = +String(d.canSo || "").replace(",", "."), t = +String(d.canKL || "").replace(",", "."); d.tlTui = d.loaiVT === "Túi ép 3 biên" && n > 0 && t > 0 ? Math.round(t / n * 1000) / 1000 : ""; } };
    const setD = x => { Object.keys(d).forEach(k => { delete d[k]; }); Object.assign(d, x || {}); }; /* thay hẳn bằng bản máy chủ trả về (bỏ các ô máy chủ đã xoá, VD phiếu nhập) */
    /* khối "Nhập kho luôn": phiếu nhập đã ghi / sẽ ghi gì, cảnh báo trùng chuyến hàng (tồn cộng 2 lần), lô không đạt */
    const nkUp = () => { const c = bx.querySelector("#qaNk"); if (!c) return; const on = !!d.nhapKho, it = bbBy(d.ma), g = c.querySelector(".qa-nk-g"), L = c.querySelector("#qaSlKhoL"), h = c.querySelector("#qaNkH");
      const khac = !!(it && d.dvt && !dvEq(d.dvt, it.donVi)), sl = khac ? d.slKho : d.sl, dv = it ? it.donVi : d.dvt || "", tra = /trả NCC/i.test(d.xnQL || "");
      if (g) g.hidden = !on; if (L) { L.hidden = !on || !khac; const u = L.querySelector("#qaSlKhoDv"); if (u) u.textContent = dv; }
      let t;
      if (d.pnId) { const miss = on && khac && !(+sl > 0), doi = !miss && on && it && (String(d.pnMa || "") !== it.ma || +d.pnSl !== +sl || d.pnNgay !== d.ngayNhap);
        t = on ? `✓ <b>Đã nhập kho ${N(d.pnSl)} ${E(d.pnDv || "")}</b> ngày ${D(d.pnNgay)} · phiếu nhập ${E(d.pnId)}${d.pnNguoi ? " (" + E(d.pnNguoi) + ")" : ""}.${miss ? ` <b style="color:#b45309">Sổ kiểm ghi đơn vị ${E(d.dvt)}, kho tính theo ${E(dv)}: ghi Số lượng nhập kho theo ${E(dv)}.</b>` : doi ? ` <b style="color:#b45309">Bấm Cập nhật để sửa phiếu nhập theo: ${N(sl)} ${E(dv)} ngày ${D(d.ngayNhap)}${it && d.pnMa !== it.ma ? ", mã " + E(it.ma) : ""}.</b>` : " Sửa số lượng, ngày, NCC ở đây thì phiếu nhập tự sửa theo."}`
          : `<b style="color:#c62828">Bấm Cập nhật: phiếu nhập ${E(d.pnId)} (${N(d.pnSl)} ${E(d.pnDv || "")}) bị xoá, tồn bao bì giảm theo.</b>`; }
      else if (on) t = !it ? (d.ma ? `<span style="color:#c62828">Mã ${E(d.ma)} chưa có trong Danh mục vật tư — chưa nhập kho được.</span>` : "Chọn mã bao bì để nhập kho.")
        : +sl > 0 ? `Bấm <b>${r ? "Cập nhật" : "Lưu"}</b>: máy ghi phiếu nhập <b>${N(sl)} ${E(dv)}</b> mã <b>${E(it.ma)}</b> vào ${E(it.kho || "Kho bao bì")}, ngày ${D(d.ngayNhap)} — tồn tăng ngay, không cần lập phiếu nhập riêng.`
        : `Ghi ${khac ? "<b>số lượng nhập kho</b> theo " + E(dv) + " (sổ kiểm ghi " + E(d.dvt) + ")" : "số lượng thực tế"} để nhập kho.`;
      else t = r && r.d && r.d.pnId ? "" : "Không nhập kho — chỉ ghi sổ kiểm.";
      if (on && (d.ketLuan === "Không đạt" || tra)) t += `<br><b style="color:#c62828">Lô không đạt${tra ? ", trả NCC" : ""}: trả cả lô thì bỏ chọn “Nhập kho luôn” rồi Cập nhật (phiếu nhập tự xoá); trả một phần thì lập phiếu xuất trả NCC.</b>`;
      const M = String(d.ma || "").trim().toUpperCase(), dup = on && M ? vt().filter(x => x !== r && !(r && x.id === r.id) && String(x.d.ma || "").trim().toUpperCase() === M && Math.abs(dayDiff(x.d.ngayNhap, d.ngayNhap)) <= 3 && (x.d.pnId || ttOf(x) === "Chờ kiểm")) : [];
      if (dup.length) { const x = dup[0]; t += `<br><span class="qa-nk-dup">⚠ Đã có lô cùng mã về ${D(x.d.ngayNhap)} (${E(SO[x.loai].bm.slice(0, 5))}, ${E(ttOf(x).toLowerCase())}${x.d.pnId ? ", đã nhập kho " + N(x.d.pnSl) + " " + E(x.d.pnDv || "") : ""}${x.d.tuPN ? ", từ phiếu nhập của " + E(x.d.pnNguoi || "kho") : ""}). Cùng 1 chuyến hàng thì mở lô đó, đừng ghi thêm — tồn sẽ bị cộng 2 lần. <button type="button" class="btn small" data-dup="${E(x.id)}">Mở lô đó</button></span>`; }
      if (h) { h.innerHTML = t; h.hidden = !t; const b = h.querySelector("[data-dup]"); if (b) b.onclick = () => { const x = rec(b.dataset.dup); if (x) { w.remove(); vtDlg(x); } }; } };
    /* quy cách theo mã bao bì: lần ghi trước của cùng mã → quy cách đóng gói (QuyCachDG) của mã nhãn / chai / hộp / thùng → các quy cách đã dùng trong sổ.
       Ô còn trống (hoặc vẫn là số tự gợi ý) thì tự điền gợi ý đầu tiên; luôn sửa tay được. */
    let qcAsk = 0;
    const qcSug = fill => { const q = bx.querySelector('[data-k="quyCach"]'), L = bx.querySelector("#qaQc"), h = bx.querySelector("#qaQcH"); if (!q || !L) return;
      if (!S.dg && !qcAsk && typeof dgLoad === "function" && /^BB\./i.test(String(d.ma || ""))) { qcAsk = 1; dgLoad().then(() => { if (bx.isConnected) qcSug(fill); }).catch(() => {}); }
      const G = qcGoiY(so, d.ma); L.innerHTML = G.map(v => `<option value="${E(v)}">`).join("");
      const first = G.length && d.ma ? G[0] : "", auto = q.dataset.auto || "";
      if (fill && first && (!q.value.trim() || q.value === auto)) { q.value = first; q.dataset.auto = first; pull(); }
      if (h) h.innerHTML = first && q.value === q.dataset.auto ? `Gợi ý theo mã <b>${E(String(d.ma || "").toUpperCase())}</b> — sửa được. Bấm vào ô để xem các quy cách khác.` : G.length ? "Bấm vào ô để chọn quy cách gợi ý." : ""; };
    /* túi ép 3 biên: hiện khối cân, tính TB 1 túi, cho biết số cân sẽ dùng cho mã hàng nào (mã bao bì BB.GOI.<mã nhãn> ↔ quy cách đóng gói) */
    let dgAsk = 0;
    const canUp = () => { anhPaint(); const c = bx.querySelector("#qaCan"); if (!c) return; const on = d.loaiVT === "Túi ép 3 biên"; c.hidden = !on; if (!on) return;
      const tb = bx.querySelector("#qaTlTui"); if (tb) tb.textContent = d.tlTui ? N(d.tlTui) + " g" : "—";
      { const ss = bx.querySelector("#qaCanSS"), L = canLech(d, r && r.id); /* so với lần cân trước của cùng mã bao bì */
        if (ss) { ss.classList.toggle("bad", !!(L && L.vuot)); ss.innerHTML = !d.tlTui ? "" : !L ? "Chưa có lần cân trước của mã này để so."
          : `Lần cân trước: <b>${N(L.tb)} g</b> (${D(L.ngay)}${L.ncc ? " · " + E(L.ncc) : ""}) — ` + (L.vuot ? `<b>⚠ lệch ${L.p > 0 ? "+" : ""}${N(L.p)} %, quá ngưỡng ${N(L.ng)} %</b>. Kiểm lại số túi cân và tổng khối lượng; nếu cân đúng thì ghi lý do ở ô Ghi chú (đổi nhà cung cấp, đổi độ dày màng…).` : `lệch ${L.p > 0 ? "+" : ""}${N(L.p)} % (trong ngưỡng ${N(L.ng)} %).`); } }
      const n = bx.querySelector("#qaCanQC"); if (!n) return; const m = /^BB\.(?:GOI|TUI|BAO)\.(.+)$/i.exec(String(d.ma || "").trim());
      if (!m) { n.innerHTML = "Chọn <b>mã bao bì</b> dạng BB.GOI.&lt;mã nhãn&gt; (VD BB.GOI.DFZ-D6) để số cân gắn đúng mã hàng."; return; }
      if (!S.dg || !S.dg.qc) { n.textContent = "Đang tìm mã hàng dùng túi này…"; if (!dgAsk && typeof dgLoad === "function") { dgAsk = 1; dgLoad().then(() => { if (bx.isConnected) canUp(); }).catch(() => { n.textContent = ""; }); } return; }
      const cd = x => typeof dgCode === "function" ? dgCode(x) : String(x || "").trim().toUpperCase(), Q = S.dg.qc.filter(q => cd(q.nhan) === cd(m[1]));
      n.innerHTML = Q.length ? `Dùng cho ${Q.length} mã hàng: ${Q.slice(0, 4).map(q => `<b>${E(q.qc)}</b> (${E(q.sp)}${q.quyCach ? " " + E(q.quyCach) : ""})`).join(", ")}${Q.length > 4 ? "…" : ""} — lưu xong, BM.05 của các mã này lấy sẵn ${d.tlTui ? "<b>" + N(d.tlTui) + " g</b>" : "số cân"} làm khối lượng bao bì.`
        : `<span style="color:#b45309">Mã ${E(m[1])} chưa có trong quy cách đóng gói (QuyCachDG) — số cân vẫn lưu trong sổ, nhưng BM.05 chưa lấy được.</span>`; };
    const re = () => { const y = bx.scrollTop; bx.innerHTML = `<h2>${(isNew ? "Ghi bao bì về" : "Lô bao bì") + " — " + SO[so].bm}</h2>` + draw(); wire(); bx.scrollTop = y; };
    const hint = () => { const g = goiY(so, d), el = bx.querySelector("#qaGY"), S0 = SO[so]; if (el) el.innerHTML = g ? `Gợi ý theo ${S0.hd}: <b style="color:${g[0] === "Đạt" ? "#2e7d32" : "#c62828"}">${g[0]}</b> (${E(g[1])})` : "Ghi số mẫu, số lỗi để có gợi ý.";
      const m = bx.querySelector("#qaMauG"), t = MAU[so](+d.sl || 0); if (m) m.textContent = t ? "Theo " + S0.hd + ": " + t : (+d.sl ? "Cỡ lô " + N(d.sl) + ": ngoài bảng lấy mẫu của " + S0.hd : "");
      const k = bx.querySelector('[data-k="ketQua"]'); if (k) k.placeholder = kqTxt(d); };
    /* thêm ảnh: chụp / chọn file, DÁN (Ctrl+V ảnh đã copy, ảnh chụp màn hình) hoặc KÉO THẢ ảnh vào phiếu */
    /* mat = "T" / "S": ảnh của mặt trước / mặt sau (đổi tên file thêm MT- / MS-). mat = "auto" (dán, kéo thả): lần lượt vào mặt còn thiếu, dư thì là ảnh khác */
    const anhAdd = async (fs, mat) => { fs = (fs || []).filter(f => f && /^image\//.test(f.type || "") || /\.(jpe?g|png|webp|heic|heif|gif|bmp)$/i.test((f && f.name) || "")); if (!fs.length) return 0;
      const co = m => (anh || []).filter(x => matOf(x.ten) === m).length + pend.filter(p => p.mat === m).length, thieu = ["T", "S"].filter(m => !co(m));
      const G = fs.map(f => { const m = mat === "T" || mat === "S" ? mat : mat === "auto" && anhCan(d, so) ? (thieu.shift() || "") : ""; if (!m) return { f, mat: "" };
        let g = f; try { g = new File([f], MAT[m][0] + String(f.name || "anh.jpg").replace(/^M[TS]-/i, ""), { type: f.type || "image/jpeg" }); } catch (e) {} return { f: g, mat: m }; });
      if (r && r.id) { if (await upQA(r.id, G.map(x => x.f))) { await anhGet(); renderQA(); } }
      else { G.forEach(x => pend.push({ f: x.f, mat: x.mat, url: URL.createObjectURL(x.f) })); anhPaint(); }
      const z = bx.querySelector(".qa-anh"); if (z) z.scrollIntoView({ block: "nearest", behavior: "smooth" }); return fs.length; };
    if (canEd) {
      const named = (f, i) => { if (f.name && !/^image\.\w+$/i.test(f.name)) return f; const ext = ((f.type || "image/png").split("/")[1] || "png").replace("jpeg", "jpg"); try { return new File([f], "dan-" + new Date().toISOString().slice(0, 19).replace(/[-:T]/g, "") + "-" + (i + 1) + "." + ext, { type: f.type || "image/png" }); } catch (e) { return f; } };
      const onPaste = e => { if (!w.isConnected) { document.removeEventListener("paste", onPaste); return; } if ([...document.querySelectorAll(".cfm")].pop() !== w) return; /* có hộp thoại khác đang mở phía trên */
        const cd = e.clipboardData; if (!cd) return; let fs = [...(cd.files || [])]; if (!fs.length) fs = [...(cd.items || [])].filter(it => it.kind === "file").map(it => it.getAsFile()).filter(Boolean);
        fs = fs.filter(f => /^image\//.test(f.type || "")); if (!fs.length) return; e.preventDefault(); anhAdd(fs.map(named), "auto").then(n => n && toast("Đã dán " + n + " ảnh")); };
      document.addEventListener("paste", onPaste);
      let dn = 0; const TY = e => (e.dataTransfer && [...(e.dataTransfer.types || [])]) || [], hasF = e => TY(e).some(t => t === "Files" || t === "text/x-qa-fid" || t === "text/x-qa-pend"), zone = on => { const z = bx.querySelector(".qa-anh"); if (z) z.classList.toggle("drop", on); };
      w.addEventListener("dragenter", e => { if (!hasF(e)) return; e.preventDefault(); dn++; zone(true); });
      const oMat = e => { const o = e.target && e.target.closest ? e.target.closest(".qa-mat-o[data-m]") : null; bx.querySelectorAll(".qa-mat-o.over").forEach(x => { if (x !== o) x.classList.remove("over"); }); if (o) o.classList.add("over"); return o; };
      w.addEventListener("dragover", e => { if (!hasF(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = "copy"; oMat(e); });
      w.addEventListener("dragleave", e => { if (!hasF(e)) return; dn = Math.max(0, dn - 1); if (!dn) zone(false); });
      /* kéo một ảnh ĐÃ CÓ trong lô (ảnh đã lưu hoặc ảnh chờ lưu) thả vào ô Mặt trước / Mặt sau = gắn mặt cho chính ảnh đó, không tạo bản sao */
      w.addEventListener("dragstart", e => { const t = e.target && e.target.closest ? e.target : null; if (!t || !e.dataTransfer) return; const sv = t.closest(".qa-sv"), a = sv && sv.querySelector("a.anh[data-fid]"), pd = t.closest(".qa-pend");
        if (a) e.dataTransfer.setData("text/x-qa-fid", a.dataset.fid); else if (pd) { const b = pd.querySelector("[data-px]"); if (b) e.dataTransfer.setData("text/x-qa-pend", b.dataset.px); } });
      w.addEventListener("drop", e => { if (!hasF(e)) return; e.preventDefault(); dn = 0; zone(false); const o = oMat(e), m = o ? o.dataset.m : ""; bx.querySelectorAll(".qa-mat-o.over").forEach(x => x.classList.remove("over"));
        const fid = e.dataTransfer.getData("text/x-qa-fid"), pi = e.dataTransfer.getData("text/x-qa-pend");
        if (fid || pi !== "") { if (!m) return; /* thả ra ngoài 2 ô: không làm gì */
          if (fid) { if (!r || !r.id) return; api("webMatAnhQA", S.auth, r.id, fid, m).then(L => { anh = L; anhPaint(); renderQA(); toast("Đã gắn ảnh là " + MAT[m][1].toLowerCase()); }).catch(err => toast(err.message)); }
          else { const p = pend[+pi]; if (p) { p.mat = m; try { p.f = new File([p.f], MAT[m][0] + String(p.f.name || "anh.jpg").replace(/^M[TS]-/i, ""), { type: p.f.type || "image/jpeg" }); } catch (x) {} anhPaint(); toast("Đã gắn ảnh là " + MAT[m][1].toLowerCase()); } }
          return; }
        const all = [...(e.dataTransfer.files || [])]; anhAdd(all, m || "auto").then(n => { if (n) toast("Đã thêm " + n + " ảnh" + (m ? " " + MAT[m][1].toLowerCase() : "")); else if (all.length) toast("File kéo vào không phải ảnh."); }); });
    }
    function wire() {
      bx.querySelectorAll("[data-so]").forEach(x => x.onclick = () => { pull(); so = x.dataset.so; re(); });
      bx.querySelectorAll("input[data-anh]").forEach(inp => inp.onchange = () => { const fs = [...(inp.files || [])]; inp.value = ""; anhAdd(fs); });
      anhPaint();
      bx.querySelectorAll("[data-k]").forEach(el => el.addEventListener("change", () => { pull(); hint(); canUp(); nkUp(); }));
      canUp(); nkUp();
      kiemWire(bx);
      const ma = bx.querySelector('[data-k="ma"]'), maH = () => { const h = bx.querySelector("#qaMaH"); if (!h || !ma) return; const v = ma.value.trim(), it = bbBy(v), mp = !it && bbMap(v, so);
        h.innerHTML = !v ? "Bắt buộc. Chưa có mã trong Danh mục vật tư thì bấm <b>＋ Ghi mã mới</b> rồi chọn mã." : it ? `<span style="color:#2e7d32">✓ ${E(it.ten)}</span>` : mp ? `Mã cũ ${E(v)} → mã kho <b>${E(mp)}</b> <button type="button" class="btn small" id="qaMaMap">Dùng mã này</button>` : `<span style="color:#c62828">⚠ Mã ${E(v)} chưa có trong Danh mục vật tư — bấm <b>＋ Ghi mã mới</b> để tạo mã trước.</span>`;
        const mb = bx.querySelector("#qaMaMap"); if (mb) mb.onclick = () => { ma.value = mp; ma.dispatchEvent(new Event("change")); }; };
      /* ô tìm mã bao bì: gõ mã hoặc tên (không cần dấu, nhiều từ) → danh sách khớp, bấm / Enter để chọn */
      if (ma && canEd) { const box = bx.querySelector("#qaMaS"), fo = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase(); let cur = -1, R = [];
        const all = bbCodes(so).map(i => ({ i, k: fo(i.ma + " " + i.ten) })), P0 = BB_PRE[so] || [];
        const hide = () => { box.hidden = true; ma.setAttribute("aria-expanded", "false"); cur = -1; };
        const show = () => { const w = fo(ma.value).split(/\s+/).filter(Boolean), M = all.filter(x => w.every(t => x.k.includes(t))); R = M.slice(0, 40).map(x => x.i);
          if (!R.length) { box.innerHTML = `<div class="qa-mas-e">Không có mã nào khớp “${E(ma.value.trim())}” — kiểm tra lại từ khoá hoặc bấm <b>＋ Ghi mã mới</b>.</div>`; }
          else box.innerHTML = R.map((i, n) => `<div class="qa-mas-i${n === cur ? " on" : ""}" role="option" data-n="${n}"><b>${E(i.ma)}</b><span>${E(i.ten)}</span>${P0.some(p => i.ma.toUpperCase().startsWith(p)) ? "" : `<i>${(k => k ? SO[k].bm.slice(0, 5) + " · " + SO[k].ngan : "sổ khác")(ORDER.find(k => (BB_PRE[k] || []).some(p => i.ma.toUpperCase().startsWith(p))))}</i>`}</div>`).join("") + (M.length > R.length ? `<div class="qa-mas-e">… còn ${M.length - R.length} mã nữa — gõ thêm để lọc.</div>` : "");
          box.hidden = false; ma.setAttribute("aria-expanded", "true"); };
        const pick = n => { const it = R[n]; if (!it) return; ma.value = it.ma; hide(); ma.dispatchEvent(new Event("change", { bubbles: true })); };
        ma.addEventListener("input", () => { cur = -1; show(); }); ma.addEventListener("focus", () => { if (!bbBy(ma.value)) show(); }); ma.addEventListener("click", show);
        ma.addEventListener("keydown", e => { if (box.hidden) { if (e.key === "ArrowDown") { show(); e.preventDefault(); } return; }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); cur = Math.max(0, Math.min(R.length - 1, cur + (e.key === "ArrowDown" ? 1 : -1))); show(); const o = box.querySelector(".on"); if (o) o.scrollIntoView({ block: "nearest" }); }
          else if (e.key === "Enter") { if (R.length) { e.preventDefault(); pick(cur >= 0 ? cur : 0); } } else if (e.key === "Escape") { e.stopPropagation(); hide(); } });
        box.addEventListener("mousedown", e => { const o = e.target.closest("[data-n]"); e.preventDefault(); if (o) pick(+o.dataset.n); });
        ma.addEventListener("blur", () => setTimeout(hide, 150)); }
      if (ma) { ma.addEventListener("input", maH); ma.addEventListener("change", () => { const it = bbBy(ma.value); if (it) { ma.value = it.ma; const t = bx.querySelector('[data-k="ten"]'), u = bx.querySelector('[data-k="dvt"]'); if (t && !t.value.trim()) t.value = it.ten; if (u && it.donVi && (!u.value.trim() || u.value.trim() === "cái")) u.value = it.donVi;
          /* mã thuộc sổ khác (VD chọn mã chai khi đang ở sổ nhãn) → tự chuyển đúng sổ, khỏi phải nhớ đổi tab */
          if (isNew) { const U = it.ma.toUpperCase(), k = ORDER.find(k => (BB_PRE[k] || []).some(p => U.startsWith(p))); if (k && k !== so) { pull(); so = k; re(); toast("Mã " + it.ma + " thuộc sổ " + SO[k].bm.slice(0, 5) + " · " + SO[k].ngan + " — đã tự chuyển sổ"); return; } } }
        pull(); maH(); qcSug(true); nkUp(); }); maH(); qcSug(false); }
      const mn = bx.querySelector("#qaMaNew"); if (mn) mn.onclick = () => { pull(); bbNew(so, d.ma, d.ten, d.dvt, m => { const it = bbBy(m), U = String(m).toUpperCase(), k = ORDER.find(k => (BB_PRE[k] || []).some(p => U.startsWith(p)));
        d.ma = m; if (it) { d.ten = it.ten; if (it.donVi) d.dvt = it.donVi; } if (isNew && k) so = k; /* nạp ngay mã vừa ghi: tên, đơn vị, đúng sổ — không phải đóng mở lại */
        re(); qcSug(true); nkUp(); toast("Đã ghi mã mới " + m + (k && isNew ? " · sổ " + SO[k].bm.slice(0, 5) : "")); }, d.loaiVT); };
      bx.querySelectorAll("[data-kl]").forEach(x => x.onclick = () => { pull(); d.ketLuan = d.ketLuan === x.dataset.kl ? "" : x.dataset.kl; re(); });
      const all = bx.querySelector('[data-a="all"]'); if (all) all.onclick = () => { pull(); const S0 = SO[so];
        S0.ct.forEach(([k, , o]) => { d[k] = o[0]; }); d.loiNang = "0"; d.loiNhe = "0";
        if (!d.soMau) { const n = mauN(so, d.sl); if (n) d.soMau = String(n); }
        if (!d.ngayKT) d.ngayKT = today(); if (!d.nguoiKT) d.nguoiKT = me; if (so === "NHAN") d.tinhTrangQC = "Bình thường";
        d.ketLuan = "Đạt"; re(); toast("Đã điền tất cả tiêu chí đạt — kiểm lại rồi bấm Lưu"); };
      /* gõ / chọn tên đã từng kiểm: điền NCC, loại, quy cách, NPP, ĐVT, mã như lần gần nhất (chỉ điền ô còn trống) */
      const tn = bx.querySelector('[data-k="ten"]'); if (tn) tn.addEventListener("change", () => { pull(); const t = String(d.ten || "").trim().toLowerCase(); if (!t) return;
        const L = vt().filter(x => x.loai === so && x !== r && String(x.d.ten || "").trim().toLowerCase() === t).sort((a, c) => String(c.d.ngayNhap).localeCompare(String(a.d.ngayNhap)))[0]; if (!L) return;
        let n = 0; ["ncc", "loaiVT", "quyCach", "npp", "dvt", "ma"].forEach(k => { const el = bx.querySelector(`[data-k="${k}"]`), v = L.d[k]; if (!el || !v) return;
          if (!el.value.trim() || (k === "dvt" && el.value.trim() === "cái" && v !== "cái")) { el.value = v; n++; } });
        if (n) { pull(); hint(); maH(); toast("Đã điền theo lần kiểm gần nhất (" + D(L.d.ngayNhap) + "): NCC, loại, quy cách…"); } });
      const mk = bx.querySelector("#qaMkK"); if (mk) mk.onclick = async () => { pull(); try { const o = await save({ id: r.id, loai: so, d }, "Đã lưu lô bao bì"); setD(o.d); if (o.pn && typeof refresh === "function") refresh(); w.remove(); kphDlg(null, { ngay: d.ngayKT || today(), suKPH: "Vật tư nhập không đạt: " + d.ten, nn: { vatTu: true }, hienTrang: d.ghiChu || "", moTa: [d.loaiVT, d.ncc ? "NCC " + d.ncc : "", d.ngayNhap ? "về " + D(d.ngayNhap) : ""].filter(Boolean).join(" · "), sanPham: [d.ten, d.npp, d.quyCach].filter(Boolean).join(" - "), slKPH: soLoi(d), slKT: d.soMau || "", mucDo: +d.loiNang > 0 ? "Nặng" : "Nhẹ", bpPhatHien: "Phòng QA/QC", bpLienQuan: "Thu mua", nguon: r.id }); } catch (e) { toast(e.message); } };
      bx.querySelector('[data-a="x"]').onclick = () => w.remove();
      const dv = bx.querySelector('[data-a="del"]'); if (dv) dv.onclick = async () => { const pn = r.d.pnId ? r.d : null, L0 = ["Xoá lô bao bì này khỏi sổ? Khôi phục được ở mục “Phiếu đã xoá” cuối danh sách."];
        if (pn) L0.push("⚠ Phiếu nhập kho đi kèm (" + N(pn.pnSl) + " " + (pn.pnDv || "") + ", ngày " + D(pn.pnNgay) + ") cũng bị xoá — tồn bao bì giảm theo. Khôi phục lô thì phiếu nhập được ghi lại.");
        if (!await askConfirm(L0, { t: "Xoá lô bao bì?", ok: "Xoá", n: "" })) return;
        try { await api("webQADel", S.auth, r.id, false); toast("Đã xoá" + (pn ? " lô và phiếu nhập kho đi kèm" : "") + " — khôi phục được ở mục “Phiếu đã xoá”"); w.remove(); renderQA(); if (pn && typeof refresh === "function") refresh(); } catch (e) { toast(e.message); } };
      const rs = bx.querySelector('[data-a="res"]'); if (rs) rs.onclick = async () => { rs.disabled = true; try { const A = await api("webQADel", S.auth, r.id, true), x = (A || []).find(y => y.id === r.id); r.xoa = 0; if (x) { r.d = x.d; setD(JSON.parse(JSON.stringify(x.d))); }
          toast("Đã khôi phục lô bao bì vào sổ" + (d.pnId ? " · phiếu nhập kho ghi lại " + N(d.pnSl) + " " + (d.pnDv || "") : "")); st(); re(); renderQA(); if (d.pnId && typeof refresh === "function") refresh(); } catch (e) { rs.disabled = false; toast(e.message); } };
      /* Lưu (phiếu mới) và Cập nhật (phiếu đã lưu): lưu xong vẫn mở phiếu để ghi tiếp, bấm Đóng khi xong */
      const doSave = async btn => { pull(); if (!r) { const it = bbBy(d.ma), f = () => { const e = bx.querySelector('[data-k="ma"]'); if (e) { e.focus(); e.scrollIntoView({ block: "center" }); } };
          if (!d.ma) { toast("Ghi mã bao bì (theo Danh mục vật tư). Chưa có mã thì bấm “＋ Ghi mã mới”."); f(); return; }
          if (!it) { toast("Mã " + d.ma + " chưa có trong Danh mục vật tư — bấm “＋ Ghi mã mới” để tạo mã trước."); f(); return; } d.ma = it.ma; }
        if (!d.ten) { toast("Ghi " + SO[so].ten.toLowerCase() + "."); return; }
        /* bắt buộc đủ ảnh 2 mặt: khi QC ghi kết luận lần đầu, và khi TP. QA/QC xác nhận (lô về từ ngày áp dụng) */
        if (anhCan(d, so)) { const co = m => (anh || []).filter(x => matOf(x.ten) === m).length + pend.filter(p => p.mat === m).length, th = ["T", "S"].filter(m => !co(m)).map(m => MAT[m][1].toLowerCase());
          const klMoi = d.ketLuan && !(r && r.d && r.d.ketLuan), xnMoi = d.xnQL && !(r && r.d && r.d.xnQL);
          if (th.length && (klMoi || xnMoi)) { toast((xnMoi && !klMoi ? "Chưa xác nhận được: lô còn thiếu ảnh " : "Chụp đủ 2 mặt bao bì rồi mới lưu kết luận (túi ép 3 biên) — còn thiếu ảnh ") + th.join(" và ") + "."); const e = bx.querySelector(".qa-anh"); if (e) { e.scrollIntoView({ block: "center" }); e.classList.add("drop"); setTimeout(() => e.classList.remove("drop"), 1800); } return; } }
        if (!d.ketQua && so === "NHAN" && d.ketLuan) d.ketQua = kqTxt(d); if (d.loiNang !== "" || d.loiNhe !== "") d.soLoi = soLoi(d);
        /* nhắc chụp ảnh: ghi kết luận / xác nhận mà lô chưa có tấm ảnh nào → hỏi lại (vẫn cho lưu) */
        if (!anhCan(d, so) && (d.ngayNhap || "") >= ANH_TU && !(anh || []).length && !pend.length && ((d.ketLuan && !(r && r.d && r.d.ketLuan)) || (d.xnQL && !(r && r.d && r.d.xnQL))) && typeof askConfirm === "function") {
          if (!await askConfirm(["Lô bao bì này <b>chưa có ảnh</b>.", "Chụp nhãn / số lô / thùng hàng (và lỗi thấy được) để lưu hồ sơ IQC."], { t: "Chưa chụp ảnh bao bì", ok: "Vẫn lưu", no: "Quay lại chụp ảnh", n: "" })) { const e = bx.querySelector(".qa-anh"); if (e) { e.scrollIntoView({ block: "center" }); e.classList.add("drop"); setTimeout(() => e.classList.remove("drop"), 1800); } return; } }
        if (so === "TUI") { const L = canLech(d, r && r.id); /* cân túi rỗng lệch quá ngưỡng: hỏi lại trước khi lưu (không hỏi lại nếu số cân này đã lưu kèm cảnh báo) */
          if (L && L.vuot && !(r && r.d && r.d.canLech && +r.d.tlTui === +d.tlTui) && typeof askConfirm === "function" && !await askConfirm([`Khối lượng trung bình 1 túi: ${N(d.tlTui)} g — lệch ${L.p > 0 ? "+" : ""}${N(L.p)} % so với lần cân trước (${N(L.tb)} g, ngày ${D(L.ngay)}${L.ncc ? ", " + L.ncc : ""}).`, `Ngưỡng cho phép: ${N(L.ng)} %. Số này sẽ thành khối lượng bao bì ở BM.05 của các mã hàng dùng túi này.`],
            { t: "Cân túi rỗng lệch nhiều so với lần trước", n: "Kiểm lại <b>số túi cân</b> và <b>tổng khối lượng</b>. Nếu cân đúng (đổi nhà cung cấp, đổi độ dày màng…) thì ghi lý do ở ô Ghi chú rồi bấm <b>Vẫn lưu</b>.", no: "Quay lại sửa", ok: "Vẫn lưu" })) return; }
        /* TP xác nhận mà QC chưa ghi kết luận → hỏi ghi kết luận theo xác nhận (sổ BM.02 cần cột kết luận) */
        if (d.xnQL && !d.ketLuan && typeof askConfirm === "function") { const kl = /^Không đạt/i.test(d.xnQL) ? "Không đạt" : "Đạt";
          if (!await askConfirm([`Lô này chưa có kết luận kiểm tra của QC (ô Kết luận đang trống).`, `Ghi kết luận “${kl}” theo xác nhận “${d.xnQL}” rồi lưu?`], { t: "Chưa có kết luận kiểm tra", n: "Muốn để QC tự kết luận thì bấm <b>Quay lại</b> và xoá ô xác nhận.", no: "Quay lại", ok: "Ghi “" + kl + "” và lưu" })) return;
          d.ketLuan = kl; }
        btn.disabled = true; const moi = !r;
        const m0 = d.xnQL && tp ? (moi ? "Đã lưu và xác nhận" : "Đã cập nhật và xác nhận") : d.ketLuan ? (moi ? "Đã lưu" : "Đã cập nhật") + " kết quả kiểm tra — chờ TP. QA/QC xác nhận" : moi ? "Đã lưu: vật tư về — chờ kiểm (hạn 48 giờ)" : "Đã cập nhật lô bao bì";
        try { const o = await save({ id: r && r.id, loai: so, d }, false);
          const P = moi ? pend.splice(0) : []; if (moi) anh = [];
          setD(o.d); r = Object.assign(r || { loai: so, nguoi: me, xoa: 0 }, { id: o.id, d: JSON.parse(JSON.stringify(o.d)), sua: me }); isNew = false; st(); re(); renderQA();
          const pnT = { moi: "📥 đã nhập kho " + N(d.pnSl) + " " + (d.pnDv || ""), sua: "📥 phiếu nhập kho sửa theo (" + N(d.pnSl) + " " + (d.pnDv || "") + ")", xoa: "đã xoá phiếu nhập kho đi kèm", doima: "📥 phiếu nhập kho ghi lại theo mã " + (d.pnMa || "") }[o.pn] || "";
          if (o.cbb && S.dg) S.dg.cbb = o.cbb;
          toast(o.canQC && o.canQC.length && d.tlTui ? "⚖ Đã ghi " + N(d.tlTui) + " g/túi làm khối lượng bao bì cho " + o.canQC.join(", ") + " — BM.05 lấy sẵn" + (pnT ? " · " + pnT : "") : m0 + (pnT ? " · " + pnT : ""));
          if (o.pn && typeof refresh === "function") refresh();
          if (P.length) { await upQA(r.id, P.map(p => p.f)); P.forEach(p => URL.revokeObjectURL(p.url)); await anhGet(); renderQA(); } } catch (e) { btn.disabled = false; toast(e.message); } };
      ["sv", "up"].forEach(k => { const b0 = bx.querySelector(`[data-a="${k}"]`); if (b0) b0.onclick = () => doSave(b0); });
    }
    /* cỡ mẫu tự điền theo số lượng (chỉ khi ô còn trống hoặc vẫn là số tự điền) */
    if (r && r.id) anhGet();
    bx.addEventListener("input", e => { pull(); canUp(); nkUp(); if (e.target.dataset && e.target.dataset.k === "sl") { const sm = bx.querySelector('[data-k="soMau"]'), n = mauN(so, d.sl); if (sm && (!sm.value || sm.value === sm.dataset.auto)) { sm.value = n ? String(n) : ""; sm.dataset.auto = sm.value; pull(); } } hint(); });
    wire();
  }

  /* ---------------- BM.05: kế hoạch giao ---------------- */
  function khDlg(r) {
    const d = r ? Object.assign({}, r.d) : { duKien: ngay5 || today(), dvt: "cái" }, ed = QC() && !(r && r.xoa);
    const w = dlg(r ? "Kế hoạch giao" : "Thêm kế hoạch giao (BM.05)", `${delNote(r)}<fieldset class="qa-fs" ${ed ? "" : "disabled"}><div class="two qa-g">
      ${fld("Ngày dự kiến giao", inp("duKien", d.duKien, 'type="date"'))}${fld("Giờ", inp("gio", d.gio, 'type="time"'))}
      ${fld("Nhà cung cấp", inp("ncc", nccFull(d.ncc), 'list="qaNcc2"') + dl("qaNcc2", NCC_BB.map(x => x[0]).concat(live(R).map(x => nccFull(x.d.ncc)))), true)}${fld("Tên hàng", inp("ten", d.ten))}
      ${fld("Đơn vị", inp("dvt", d.dvt))}${fld("Số lượng", inp("sl", d.sl, 'type="number" step="any" min="0"'))}
      ${fld("Ghi chú", inp("ghiChu", d.ghiChu), true)}</div></fieldset>
      ${acts(r, ed, ed && canRes(r))}`);
    const bx = w.querySelector(".cfm-box"), pull = () => bx.querySelectorAll("[data-k]").forEach(el => d[el.dataset.k] = el.value.trim());
    bx.querySelector('[data-a="x"]').onclick = () => w.remove();
    const dv = bx.querySelector('[data-a="del"]'); if (dv) dv.onclick = async () => { if (!await askConfirm(["Xoá kế hoạch giao này? Khôi phục được ở mục “Phiếu đã xoá”."])) return; try { await api("webQADel", S.auth, r.id, false); toast("Đã xoá — khôi phục được ở mục “Phiếu đã xoá”"); w.remove(); renderQA(); } catch (e) { toast(e.message); } };
    const rs = bx.querySelector('[data-a="res"]'); if (rs) rs.onclick = async () => { rs.disabled = true; try { await api("webQADel", S.auth, r.id, true); toast("Đã khôi phục kế hoạch giao"); w.remove(); renderQA(); } catch (e) { rs.disabled = false; toast(e.message); } };
    ["sv", "up"].forEach(k => { const b0 = bx.querySelector(`[data-a="${k}"]`); if (b0) b0.onclick = async () => { pull(); b0.disabled = true; const moi = !r;
      try { const o = await save({ id: r && r.id, loai: "KH", d }, moi ? "Đã lưu kế hoạch giao" : "Đã cập nhật kế hoạch giao"); ngay5 = d.duKien || ngay5; w.remove(); renderQA(); if (moi) { const n = { id: o.id, loai: "KH", d: o.d, nguoi: S.me.ten, xoa: 0 }; khDlg(n); } } catch (e) { b0.disabled = false; toast(e.message); } }; });
  }

  /* ---------------- QC-QT.05: sổ theo dõi sự không phù hợp ---------------- */
  const NN = [["thietBi", "Thiết bị"], ["vatTu", "Vật tư"], ["nguyenLieu", "Nguyên liệu"], ["quaTrinh", "Quá trình"], ["conNguoi", "Con người"]];
  const tiLe = d => { const a = parseFloat(d.slKPH), b = parseFloat(d.slKT); return isFinite(a) && b > 0 ? (Math.round(a / b * 10000) / 100).toLocaleString("vi-VN") + " %" : ""; };
  function kphDlg(r, seed) {
    const d = r ? JSON.parse(JSON.stringify(r.d)) : Object.assign({ ngay: today(), nn: {}, bpPhatHien: "Phòng QA/QC" }, seed || {}), ed = QC() && !(r && r.xoa);
    if (!d.nn) d.nn = {};
    const w = dlg(r ? "Sự không phù hợp " + E(d.so || "") : "Ghi sự không phù hợp (BM.01-QC-QT.05)", `${delNote(r)}<fieldset class="qa-fs" ${ed ? "" : "disabled"}><div class="two qa-g">
      ${fld("Ngày", inp("ngay", d.ngay, 'type="date"'))}${fld("Số phiếu", inp("so", d.so, 'placeholder="tự đánh số KPH-yyMM-nn"'))}
      ${fld("Sự không phù hợp", inp("suKPH", d.suKPH), true)}
      <div style="grid-column:1/-1"><b>Nguyên nhân</b> ${NN.map(([k, t]) => `<label class="qa-chk" style="display:inline-flex;margin-right:12px"><input type="checkbox" data-nn="${k}"${d.nn[k] ? " checked" : ""}> ${t}</label>`).join("")}</div>
      ${fld("Hiện trạng lỗi", `<textarea data-k="hienTrang" rows="3">${E(d.hienTrang || "")}</textarea>`)}${fld("Mô tả chi tiết", `<textarea data-k="moTa" rows="3">${E(d.moTa || "")}</textarea>`)}
      ${fld("Sản phẩm - Nhà phân phối - Ngày sản xuất - Quy cách", inp("sanPham", d.sanPham), true)}
      ${fld("Số lượng sản phẩm KPH", inp("slKPH", d.slKPH, 'type="number" step="any" min="0"'))}${fld("Số lượng thùng có sản phẩm KPH", inp("slThung", d.slThung, 'type="number" step="any" min="0"'))}
      ${fld("Số lượng đvsp kiểm tra", inp("slKT", d.slKT, 'type="number" step="any" min="0"'))}${fld("Tỉ lệ KPH", `<input id="qaTL" value="${E(tiLe(d))}" disabled>`)}
      ${fld("Mức độ lỗi", sel("mucDo", d.mucDo, ["Nhẹ", "Nặng"]))}${fld("Bộ phận phát hiện", inp("bpPhatHien", d.bpPhatHien))}
      ${fld("Sự khắc phục", `<textarea data-k="khacPhuc" rows="3">${E(d.khacPhuc || "")}</textarea>`)}${fld("Hành động khắc phục", `<textarea data-k="hanhDong" rows="3">${E(d.hanhDong || "")}</textarea>`)}
      ${fld("Bộ phận liên quan", inp("bpLienQuan", d.bpLienQuan))}
      <label class="qa-chk"><input type="checkbox" data-k="dong"${d.dong ? " checked" : ""}> Đã xử lý xong${d.dongNguoi ? " (" + E(d.dongNguoi) + (d.dongLuc ? " · " + E(d.dongLuc) : "") + ")" : ""}</label>
      </div></fieldset>
      ${d.nguon && rec(d.nguon) ? `<p class="note">Từ lô bao bì: <a href="#" id="qaSrc">${E(rec(d.nguon).d.ten)}</a></p>` : ""}
      ${acts(r, ed, ed && canRes(r))}`, true);
    const bx = w.querySelector(".cfm-box");
    const pull = () => { bx.querySelectorAll("[data-k]").forEach(el => d[el.dataset.k] = el.type === "checkbox" ? el.checked : el.value.trim()); bx.querySelectorAll("[data-nn]").forEach(el => d.nn[el.dataset.nn] = el.checked); };
    bx.addEventListener("input", () => { pull(); const t = bx.querySelector("#qaTL"); if (t) t.value = tiLe(d); });
    bx.querySelector('[data-a="x"]').onclick = () => w.remove();
    const src = bx.querySelector("#qaSrc"); if (src) src.onclick = ev => { ev.preventDefault(); w.remove(); vtDlg(rec(d.nguon)); };
    const dv = bx.querySelector('[data-a="del"]'); if (dv) dv.onclick = async () => { if (!await askConfirm(["Xoá sự không phù hợp này? Khôi phục được ở mục “Phiếu đã xoá”."])) return; try { await api("webQADel", S.auth, r.id, false); toast("Đã xoá — khôi phục được ở mục “Phiếu đã xoá”"); w.remove(); renderQA(); } catch (e) { toast(e.message); } };
    const rs = bx.querySelector('[data-a="res"]'); if (rs) rs.onclick = async () => { rs.disabled = true; try { await api("webQADel", S.auth, r.id, true); toast("Đã khôi phục sự không phù hợp"); w.remove(); view = "kph"; renderQA(); } catch (e) { rs.disabled = false; toast(e.message); } };
    ["sv", "up"].forEach(k => { const b0 = bx.querySelector(`[data-a="${k}"]`); if (b0) b0.onclick = async () => { pull(); b0.disabled = true; const moi = !r;
      try { const o = await save({ id: r && r.id, loai: "KPH", d }, moi ? "Đã lưu sự không phù hợp" : "Đã cập nhật sự không phù hợp");
        if (moi && d.nguon) { const v = rec(d.nguon); if (v && !v.d.ycXuLy) { try { await api("webQASave", S.auth, { id: v.id, loai: v.loai, d: Object.assign({}, v.d, { ycXuLy: o.d.so }) }); } catch (e) {} } }
        w.remove(); view = "kph"; renderQA(); if (moi) kphDlg({ id: o.id, loai: "KPH", d: o.d, nguoi: S.me.ten, xoa: 0 }); } catch (e) { b0.disabled = false; toast(e.message); } }; });
  }

  /* ---------------- bản in ---------------- */
  const PRCSS = `<style>.pq.qap table{table-layout:fixed;width:100%}.pq.qap td,.pq.qap th{font-size:8.5pt;padding:2px 3px;line-height:1.25;word-break:normal;overflow-wrap:break-word;hyphens:manual}.pq.qap td{vertical-align:top}.pq.qap td.nw{white-space:nowrap}.pq.qap td.c{text-align:center;font-size:8pt}.pq.qap td.r{text-align:right}.pq.qap th{font-size:8pt}.pq.qap .qgrp th{font-size:9pt;background:#e5e7eb}.pq.qap .hd .tt{font-size:14pt}.pq.qap .hd td{font-size:9.5pt}</style>`;
  const pr = (bm, title, tbl, ngay) => { const K = window.BMK; K.pr(`${K.PCSS}${PRCSS}<div class="pq qap">${K.head(title, META(bm, ngay))}<div class="gap"></div>${tbl}</div>`, true); };
  /* độ rộng cột theo mm (khổ A4 ngang ≈ 277 mm, tự chia lại theo tỉ lệ) · "nw" không xuống dòng · "c" canh giữa · "r" canh phải */
  const COLS = {
    NHAN: [["Quản lý kho", [["Ngày nhập", r => D(r.d.ngayNhap), 16, "nw c"], ["Nhà cung cấp", r => r.d.ncc, 12], ["Loại nhãn", r => r.d.loaiVT, 12], ["Tên nhãn", r => r.d.ten, 28], ["V (g/ml)", r => r.d.quyCach, 11, "c"], ["Nhà phân phối", r => r.d.npp, 9], ["Số lượng thực tế", r => N(r.d.sl), 11, "nw r"], ["Tình trạng", r => r.d.tinhTrangKho, 11, "c"]]],
      ["Kiểm tra", [["Ngày kiểm tra", r => D(r.d.ngayKT), 16, "nw c"], ["Người kiểm mẫu", r => r.d.nguoiKT, 14], ["Chính tả", r => r.d.chinhTa, 10, "c"], ["Kích thước", r => r.d.kichThuoc, 9, "c"], ["Định lượng", r => r.d.dinhLuong, 9, "c"], ["Ngoại quan", r => r.d.ngoaiQuan, 11, "c"], ["Số lượng lỗi", r => soLoi(r.d), 9.5, "c"], ["Ghi chú", r => r.d.ghiChu, 31], ["Kết quả", r => r.d.ketQua || (r.d.ketLuan ? kqTxt(r.d) : ""), 14], ["Tình trạng", r => r.d.tinhTrangQC || (r.d.ketLuan ? "Bình thường" : ""), 11, "c"]]],
      ["Xác nhận", [["Xác nhận của quản lý phòng QC", r => r.d.xnQL, 15], ["Xác nhận của bộ phận thu mua", () => "", 11], ["Kết quả xử lý", r => r.d.kqXuLy, 11]]]],
    TUI: [["Quản lý kho", [["Ngày nhập vật tư", r => D(r.d.ngayNhap), 16, "nw c"], ["Nhà cung cấp", r => r.d.ncc, 12], ["Loại bao bì", r => r.d.loaiVT, 12], ["Tên thương phẩm", r => r.d.ten, 32], ["Quy cách", r => r.d.quyCach, 11, "c"], ["Số lượng", r => N(r.d.sl), 11, "nw r"], ["Phân phối", r => r.d.npp, 10], ["Tình trạng", r => r.d.tinhTrangKho, 11, "c"]]],
      ["Kiểm tra", [["Ngày kiểm tra", r => D(r.d.ngayKT), 16, "nw c"], ["Người kiểm tra", r => r.d.nguoiKT, 14], ["Kích thước", r => r.d.kichThuoc, 9, "c"], ["Định lượng", r => r.d.dinhLuong, 9, "c"], ["Ngoại quan", r => r.d.ngoaiQuan, 11, "c"], ["Kết luận", r => r.d.ketLuan, 10, "c"], ["Ghi chú", r => [r.d.tlTui ? "Cân " + (r.d.canSo || "") + " túi rỗng: TB " + N(r.d.tlTui) + " g/túi" : "", r.d.ghiChu].filter(Boolean).join(" · "), 34], ["Yêu cầu xử lý SP KPH", r => r.d.ycXuLy, 13]]],
      ["Xác nhận", [["Xác nhận quản lý phòng QC", r => r.d.xnQL, 16], ["Xác nhận của bộ phận thu mua", () => "", 12], ["Kết quả xử lý", r => r.d.kqXuLy, 12]]]],
    CHAI: [["Quản lý kho", [["Ngày nhập", r => D(r.d.ngayNhap), 16, "nw c"], ["Nhà cung cấp", r => r.d.ncc, 13], ["Loại vật tư", r => r.d.loaiVT, 12], ["Tên sản phẩm", r => r.d.ten, 34], ["Quy cách", r => r.d.quyCach, 12, "c"], ["Số lượng", r => N(r.d.sl), 11, "nw r"], ["Tình trạng", r => r.d.tinhTrangKho, 11, "c"]]],
      ["Kiểm tra", [["Ngày kiểm tra", r => D(r.d.ngayKT), 16, "nw c"], ["Người kiểm tra", r => r.d.nguoiKT, 14], ["Định lượng", r => r.d.dinhLuong, 10, "c"], ["Ngoại quan", r => r.d.ngoaiQuan, 11, "c"], ["Ghi chú", r => r.d.ghiChu, 36], ["Kết luận", r => r.d.ketLuan, 10, "c"], ["Phiếu yêu cầu xử lý SPKPH", r => r.d.ycXuLy, 14]]],
      ["Xác nhận", [["Xác nhận quản lý phòng QC", r => r.d.xnQL, 16], ["Xác nhận của phòng vật tư", () => "", 12], ["Kết quả xử lý", r => r.d.kqXuLy, 12]]]],
    THUNG: [["Quản lý kho", [["Ngày nhập", r => D(r.d.ngayNhap), 16, "nw c"], ["Nhà cung cấp", r => r.d.ncc, 14], ["Loại vật tư", r => r.d.loaiVT, 12], ["Tên thùng/hộp", r => r.d.ten, 36], ["Quy cách", r => r.d.quyCach, 14, "c"], ["Số lượng", r => N(r.d.sl), 11, "nw r"], ["Trạng thái", r => r.d.tinhTrangKho, 11, "c"]]],
      ["Kiểm tra", [["Kích thước", r => r.d.kichThuoc, 10, "c"], ["Ngoại quan", r => r.d.ngoaiQuan, 11, "c"], ["Ghi chú", r => r.d.ghiChu, 42], ["Kết luận", r => r.d.ketLuan, 10, "c"], ["Phiếu yêu cầu xử lý SPKPH", r => r.d.ycXuLy, 14]]],
      ["Xác nhận", [["Xác nhận của quản lý phòng QC", r => r.d.xnQL, 17], ["Xác nhận của bộ phận vật tư", () => "", 13], ["Kết quả xử lý", r => r.d.kqXuLy, 13]]]]
  };
  const tblOf = (G, L, pad) => { const C = G.flatMap(g => g[1]), tw = C.reduce((s, c) => s + c[2], 0);
    return `<table><colgroup>${C.map(c => `<col style="width:${(c[2] / tw * 100).toFixed(2)}%">`).join("")}</colgroup><thead><tr class="qgrp">${G.map(g => `<th colspan="${g[1].length}">${E(g[0])}</th>`).join("")}</tr><tr>${C.map(c => `<th>${E(c[0])}</th>`).join("")}</tr></thead>
      <tbody>${L.map(r => `<tr>${C.map(c => `<td${c[3] ? ` class="${c[3]}"` : ""}>${E(c[1](r) ?? "")}</td>`).join("")}</tr>`).join("")}${Array(Math.max(1, (pad || 0) - L.length)).fill("<tr>" + C.map(() => "<td>&nbsp;</td>").join("") + "</tr>").join("")}</tbody></table>`; };
  /* In chung "Tất cả sổ": GỘP 4 sổ BM.01–04 vào MỘT bảng (cột Sổ cho biết lô thuộc sổ nào; tiêu chí sổ đó không kiểm thì để "–"). Chọn riêng 1 sổ thì in đúng mẫu sổ đó. */
  const COLS_ALL = [["Quản lý kho", [["Ngày nhập", r => D(r.d.ngayNhap), 15, "nw c"], ["Sổ", r => SO[r.loai].bm.slice(0, 5) + " " + SO[r.loai].ngan, 13], ["Nhà cung cấp", r => r.d.ncc, 12], ["Loại", r => r.d.loaiVT, 12], ["Tên bao bì", r => r.d.ten, 30], ["Quy cách", r => r.d.quyCach, 10, "c"], ["Số lượng", r => N(r.d.sl), 11, "nw r"], ["Tình trạng", r => r.d.tinhTrangKho, 10, "c"]]],
    ["Kiểm tra", [["Ngày kiểm tra", r => D(r.d.ngayKT), 15, "nw c"], ["Người kiểm", r => r.d.nguoiKT, 13], ["Chính tả", r => r.loai === "NHAN" ? r.d.chinhTa : "–", 9.5, "c"], ["Kích thước", r => r.loai === "CHAI" ? "–" : r.d.kichThuoc, 8, "c"], ["Định lượng", r => r.loai === "THUNG" ? "–" : r.d.dinhLuong, 8, "c"], ["Ngoại quan", r => r.d.ngoaiQuan, 9, "c"], ["Kết luận", r => r.d.ketLuan, 9, "c"], ["Ghi chú", r => [r.d.tlTui ? "Cân " + (r.d.canSo || "") + " túi rỗng: TB " + N(r.d.tlTui) + " g/túi" : "", r.d.ghiChu].filter(Boolean).join(" · "), 28.5]]],
    ["Xác nhận", [["Xác nhận quản lý phòng QC", r => r.d.xnQL, 14], ["Xác nhận bộ phận thu mua / vật tư", () => "", 12], ["Kết quả xử lý", r => r.d.kqXuLy, 11]]]];
  function prSo(so, thang) {
    const yr = (thang || today()).slice(0, 4), K = window.BMK, ky = (thang ? " THÁNG " + thang.slice(5) : "") + " NĂM " + yr;
    const lay = k => vt().filter(r => (k ? r.loai === k : ORDER.includes(r.loai)) && (thang ? String(r.d.ngayNhap).slice(0, 7) === thang : String(r.d.ngayNhap).slice(0, 4) === yr)).sort((a, c) => String(a.d.ngayNhap).localeCompare(String(c.d.ngayNhap)) || String(a.luc).localeCompare(String(c.luc)));
    const L = lay(so);
    if (!L.length) { toast("Chưa có lô bao bì nào" + (so ? " ở sổ " + SO[so].bm.slice(0, 5) : "") + " trong " + (thang ? "tháng " + thang.slice(5) + "/" + yr : "năm " + yr) + "."); return; }
    const html = so ? `<div class="pq qap">${K.head(SO[so].tieuDe + ky, META(SO[so].bm))}<div class="gap"></div>${tblOf(COLS[so], L, 12)}</div>`
      : `<div class="pq qap">${K.head("SỔ KIỂM TRA BAO BÌ NHẬP (NHÃN · TÚI / CUỘN MÀNG · CHAI / NẮP · THÙNG / HỘP)" + ky, META("BM.01–04-QC-QT.02"))}<div class="gap"></div>${tblOf(COLS_ALL, L, 12)}</div>`;
    K.pr(`${K.PCSS}${PRCSS}${html}`, true);
  }
  function prNgay(n) {
    const P = live(R).filter(x => x.loai === "KH" && x.d.duKien === n), A = vt().filter(r => r.d.ngayNhap === n).sort((a, c) => String(a.d.gioNhap || "").localeCompare(String(c.d.gioNhap || ""))), m = Math.max(P.length, A.length, 12);
    /* mm trên khổ A4 ngang; ghi chú, tên vật tư rộng hơn — ngày giờ không xuống dòng */
    const W = [17, 13, 24, 9, 11, 15, 17, 13, 12, 27, 11, 10, 11, 11, 10, 33, 15], C = (v, r) => `<td${r === 1 ? ' class="nw r"' : r ? ` class="${r}"` : ""}>${E(v ?? "")}</td>`;
    const rows = Array.from({ length: m }, (_, i) => { const p = P[i], a = A[i];
      return `<tr>${p ? C(D(p.d.duKien) + (p.d.gio ? " " + p.d.gio : ""), "c") + C(p.d.ncc) + C(p.d.ten) + C(p.d.dvt, "c") + C(N(p.d.sl), 1) + C(p.d.ghiChu) : "<td>&nbsp;</td>".repeat(6)}${a ? C(D(a.d.ngayNhap) + (a.d.gioNhap ? " " + a.d.gioNhap : ""), "c") + C(a.d.ncc) + C(a.d.loaiVT) + C(a.d.ten) + C(a.d.quyCach, "c") + C(a.d.npp) + C(N(a.d.sl), 1) + C(a.d.tinhTrangKho, "c") + C(a.d.ketLuan || "Chờ kiểm", "c") + C(a.d.ghiChu) + C(a.d.xnQL || a.d.kqXuLy) : "<td>&nbsp;</td>".repeat(11)}</tr>`; }).join("");
    pr("BM.05-QC-QT.02", "SỔ KIỂM TRA VẬT TƯ HẰNG NGÀY<br><span style=\"font-size:11pt;font-weight:400\">Ngày " + D(n) + "</span>", `<table><colgroup>${W.map(x => `<col style="width:${(x / W.reduce((t, v) => t + v, 0) * 100).toFixed(2)}%">`).join("")}</colgroup><thead><tr class="qgrp"><th colspan="6">KẾ HOẠCH</th><th colspan="11">THỰC TẾ</th></tr><tr>${["Dự kiến giao", "NCC", "Tên hàng", "Đơn vị", "Số lượng", "Ghi chú", "Thời gian giao", "NCC", "Loại vật tư", "Tên vật tư", "Quy cách", "NPP", "Số lượng", "Tình trạng", "Đánh giá", "Ghi chú", "Kết quả"].map(t => `<th>${t}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`);
  }
  function prKPH(thang) {
    const yr = (thang || today()).slice(0, 4), L = live(R).filter(x => x.loai === "KPH" && (thang ? String(x.d.ngay).slice(0, 7) === thang : String(x.d.ngay).slice(0, 4) === yr)).sort((a, c) => String(a.d.ngay).localeCompare(String(c.d.ngay)) || String(a.d.so).localeCompare(String(c.d.so)));
    const ck = v => v ? "✓" : "", W = [3, 5, 9, 3.5, 3.5, 3.5, 3.5, 3.5, 8, 9, 9, 4, 4, 4, 4, 4, 7, 7, 5, 5, 5];
    const body = L.map((k, i) => `<tr><td style="text-align:center">${i + 1}</td><td>${D(k.d.ngay)}</td><td>${E(k.d.suKPH)}</td>${NN.map(([n]) => `<td style="text-align:center">${ck(k.d.nn && k.d.nn[n])}</td>`).join("")}<td>${E(k.d.hienTrang)}</td><td>${E(k.d.moTa)}</td><td>${E(k.d.sanPham)}</td><td style="text-align:right">${N(k.d.slKPH)}</td><td style="text-align:right">${N(k.d.slThung)}</td><td style="text-align:right">${N(k.d.slKT)}</td><td style="text-align:right">${E(tiLe(k.d))}</td><td>${E(k.d.mucDo)}</td><td>${E(k.d.khacPhuc)}</td><td>${E(k.d.hanhDong)}</td><td>${E(k.d.so)}</td><td>${E(k.d.bpPhatHien)}</td><td>${E(k.d.bpLienQuan)}</td></tr>`).join("") + Array(Math.max(1, 10 - L.length)).fill(`<tr>${"<td>&nbsp;</td>".repeat(21)}</tr>`).join("");
    pr("BM.01-QC-QT.05", (thang ? "THÁNG " + thang.slice(5) + " NĂM " + yr : "NĂM " + yr) + " — SỔ THEO DÕI SỰ KHÔNG PHÙ HỢP", `<table><colgroup>${W.map(x => `<col style="width:${(x / W.reduce((t, v) => t + v, 0) * 100).toFixed(2)}%">`).join("")}</colgroup><thead><tr class="qgrp"><th rowspan="2">STT</th><th rowspan="2">Ngày</th><th rowspan="2">Sự KPH</th><th colspan="5">NGUYÊN NHÂN</th><th colspan="2">MÔ TẢ</th><th rowspan="2">Sản phẩm - Nhà phân phối - Ngày sản xuất - Quy cách</th><th rowspan="2">Số lượng sản phẩm KPH</th><th rowspan="2">Số lượng thùng có sản phẩm KPH</th><th rowspan="2">Số lượng đvsp kiểm tra</th><th rowspan="2">Tỉ lệ KPH</th><th rowspan="2">Mức độ lỗi</th><th rowspan="2">Sự khắc phục</th><th rowspan="2">Hành động khắc phục</th><th rowspan="2">Số phiếu</th><th rowspan="2">Bộ phận phát hiện</th><th rowspan="2">Bộ phận liên quan</th></tr><tr>${NN.map(([, t]) => `<th>${t}</th>`).join("")}<th>Hiện trạng lỗi</th><th>Mô tả chi tiết</th></tr></thead><tbody>${body}</tbody></table>`);
  }

  /* ---------------- cho Bàn làm việc ---------------- */
  window.qaTasks = async function () {
    if (!S.me || !QC()) return [];
    try { await load(); } catch (e) { return []; }
    const tp = TP(), out = [];
    vt().forEach(r => { const d = r.d, t = ttOf(r);
      if (t === "Chờ kiểm") { const late = hanT(r) < Date.now(); out.push({ id: r.id, c: late || d.gap ? "#c62828" : "#d97706", t: `${d.gap ? "🚨 <b>GẤP</b> · " : "📦 "}<b>${E(SO[r.loai].bm.slice(0, 5))}</b> · ${E(d.ten)} · ${E(nccFull(d.ncc))} · ${N(d.sl)} ${E(d.dvt || "")} — về ${DM(d.ngayNhap)}${d.gioNhap ? " " + E(d.gioNhap) : ""}, <b>chưa kiểm</b> (${hanTxt(r)})` }); }
      if (thieu2(r)) out.push({ id: r.id, c: "#c62828", t: `📷 <b>${E(SO[r.loai].bm.slice(0, 5))}</b> · ${E(d.ten)} · ${E(nccFull(d.ncc))} — về ${DM(d.ngayNhap)}, <b style="color:#c62828">${thieu2Txt(r)}</b> (túi ép 3 biên phải chụp đủ 2 mặt)` });
      if (tp && t === "Chờ xác nhận") out.push({ id: r.id, c: d.ketLuan === "Không đạt" ? "#c62828" : "#7c3aed", t: `✍ <b>${E(SO[r.loai].bm.slice(0, 5))}</b> · ${E(d.ten)} — QC ${E(d.nguoiKT || "")} kết luận <b>${E(d.ketLuan)}</b>, chờ anh xác nhận` });
    });
    if (tp) live(R).filter(x => x.loai === "KPH" && !x.d.dong).forEach(k => out.push({ id: k.id, c: "#c62828", t: `⚠ <b>${E(k.d.so)}</b> · ${E(k.d.suKPH)} — chưa xử lý xong (${D(k.d.ngay)})` }));
    return out;
  };
  /* số nhấp nháy ở mục "IQC bao bì" (menu trái): lô chờ kiểm (QC) + lô chờ TP. QA/QC xác nhận — gồm cả phiếu kiểm tự tạo khi kho lập phiếu nhập bao bì */
  function qaBadgeSet() { const c = document.getElementById("navQaCnt"); if (!c) return; if (!S.me || !QC()) { c.hidden = true; return; }
    const A = vt(), cho = A.filter(r => ttOf(r) === "Chờ kiểm"), tre = cho.filter(r => hanT(r) < Date.now()), xn = TP() ? A.filter(r => ttOf(r) === "Chờ xác nhận") : [], t2 = A.filter(thieu2), n = new Set(cho.concat(xn, t2).map(r => r.id)).size;
    const t = [cho.length ? cho.length + " lô bao bì chờ kiểm" + (tre.length ? " (" + tre.length + " quá hạn 48 giờ)" : "") : "", xn.length ? xn.length + " lô chờ TP. QA/QC xác nhận" : "", t2.length ? t2.length + " lô túi 3 biên chưa chụp đủ 2 mặt" : ""].filter(Boolean).join(" · ");
    c.hidden = !n; c.textContent = n > 99 ? "99+" : n ? String(n) : ""; c.title = t; c.setAttribute("aria-label", t || ""); }
  let qaBusy = 0, qaT = 0;
  window.qaBadge = async function (force) { if (!S.me || !QC()) { qaBadgeSet(); return; } if (qaBusy) return;
    if (!force && qaT && Date.now() - qaT < 60e3) { qaBadgeSet(); return; }
    qaBusy = 1; try { await load(); } catch (e) {} finally { qaBusy = 0; } };
  /* tìm nhanh (ô tìm ở đầu trang): phiếu kiểm bao bì theo mã, tên, NCC, ngày */
  window.qaSearch = async function (toks, fd) { try { if (!R.length) await load(); } catch (e) { return []; }
    return vt().filter(r => { const d = r.d || {}, h = fd([d.ma, d.ten, d.ncc, d.loaiVT, d.npp, d.quyCach, D(d.ngayNhap), SO[r.loai].bm, SO[r.loai].ngan].join(" ")); return toks.every(t => h.includes(t)); })
      .sort((a, c) => String(c.d.ngayNhap || "").localeCompare(String(a.d.ngayNhap || ""))).slice(0, 8)
      .map(r => ({ id: r.id, ten: r.d.ten || "", ma: r.d.ma || "", bm: SO[r.loai].bm.slice(0, 5) + " · " + SO[r.loai].ngan, ngay: r.d.ngayNhap || "", ncc: r.d.ncc || "", tt: ttOf(r), kl: r.d.ketLuan || "" })); };
  window.qaOpen = function (id) { setTab("qa"); setTimeout(async () => { try { if (!R.length) await load(); const r = rec(id); if (!r) return; if (r.loai === "KPH") { view = "kph"; kphDlg(r); } else if (r.loai === "KH") khDlg(r); else vtDlg(r); } catch (e) {} }, 300); };
})();
