/* Sổ Kho — PHỐI TRỘN LÀM THEO 4 BƯỚC (23/12/2026, anh Ghel: "giúp người nhập làm việc dễ làm quen, họ dở công nghệ lắm")
   Lệnh đang sản xuất chỉ hiện việc của MỘT bước, có câu chỉ dẫn và một nút chính để đi tiếp.
   Chỉ sắp xếp lại các phần sẵn có của màn hình lệnh (cùng ô nhập, cùng cách lưu, cùng cách trừ kho); không tự lưu gì — chỉ lưu khi bấm nút.
   Muốn xem hết trên một trang như trước: bấm "Xem tất cả trên một trang". */
"use strict";
(function () {
  const TEN = ["Giao việc cho xưởng", "Trộn và ghi biên bản", "Ghi số thực tế", "Kiểm lại, hoàn thành"];
  const LAM = [
    "In phiếu phối liệu đưa cho xưởng. Xưởng lĩnh vật tư xong thì bấm nút xanh <b>Bắt đầu sản xuất</b>.",
    "Trộn xong thì bấm vào từng ô biểu mẫu để ghi, rồi in thẻ nhận diện dán lên bao, phuy.",
    "Cân BTP rồi ghi số kg. Sau đó ghi số kg từng vật tư đã dùng, theo số viết tay trên phiếu của xưởng.",
    "Đọc lại các số bên dưới. Đúng hết thì bấm nút xanh ở cuối trang. Sai thì bấm <b>Quay lại</b> để sửa."];
  const $i = id => document.getElementById(id);
  let gon = "1"; try { gon = localStorage.getItem("lsxBuoc") || "1"; } catch (e) {}
  const bat = () => gon !== "0";
  const cur = () => (S._buoc && S.od && S._buoc.so === S.od.so) ? S._buoc : null;
  const dang = () => !!(cur() && $i("odView") && $i("odView").classList.contains("buoc"));

  /* bước đã xong chưa */
  function xong(o) {
    const B = S.lsBm || {}, R = B.R, ok = f => !!(R && R[f] && R[f].n && !R[f].gaps.length), sl = $i("htSL");
    const b1 = lsxSt(o) === "Đang sản xuất", b2 = !B.has || !!B.old || (ok("bb") && ok("vs"));
    const b3 = !!(sl && +sl.value > 0) && (lsKT(o) || !(S.odLines || []).some(l => l.sl === ""));
    return [b1, b2, b3, false];
  }
  const macDinh = o => { const x = xong(o); return !x[0] ? 1 : !x[1] ? 2 : !x[2] ? 3 : 4; };

  /* gắn từng phần của màn hình vào bước của nó */
  function chia(v) {
    const g = (el, b) => { if (el) el.dataset.b = b; }, q = s => v.querySelector(s), f = $i("htForm");
    g($i("lsxTd"), "1"); g($i("gcQ"), "1"); g(q(":scope>.kv"), "1"); g(q(":scope>.odInfo"), "1"); g(q(".dgf-bar"), "2");
    const p = $i("odBM02"); if (p) { p.textContent = "🖨 In phiếu phối liệu đưa xưởng (BM.02)"; $i("bLam").after(p.parentNode); const td = $i("lsxTd"); if (td) p.parentNode.after(td); const r = p.parentNode; g(r, "1 2"); [...r.children].forEach(b => g(b, b === p ? "1" : "2")); }
    if (!f) return; g(f, "3 4");
    /* bước 3: cân BTP và vật tư lên đầu; người làm, số lô, ngày (đã điền sẵn) xuống dưới để kiểm lại */
    const act = [...f.children].find(c => c.classList.contains("actions")), nsx = $i("htNsx"), sau = [...f.querySelectorAll(":scope>.pickw")];
    if (nsx && nsx.type !== "hidden") sau.push(nsx.closest(".two")); const hsd = $i("htHsd"); if (hsd) sau.push(hsd.closest("label"));
    if (act && sau.length) { const h = document.createElement("h2"); h.className = "bh2"; h.textContent = "Kiểm lại người làm, số lô, ngày (đã điền sẵn)"; act.before(h, ...sau.filter(Boolean)); }
    [...f.children].forEach(c => g(c, c.classList.contains("actions") ? "3 4" : "3"));
    g($i("odCancel"), "4"); g($i("htTam"), "3"); g($i("htSave"), "4"); g($i("htNgLuu"), "0");
  }

  /* gọn dòng vật tư: nút "Đúng định mức" từng dòng; vật tư chỉ có 1 lô thì không bắt chọn */
  function vatTu(o, v) {
    const f = $i("htForm"); if (!f) return;
    f.querySelectorAll(".odq").forEach(inp => {
      const l = S.odLines[+inp.dataset.i], row = inp.closest(".line"), it = l && itemBy(l.ma); if (!l || !row || !it) return;
      inp.placeholder = "ghi số " + it.donVi; inp.setAttribute("aria-label", "Số " + it.donVi + " đã dùng của " + it.ten);
      if (l.dm && !row.querySelector(".dmok")) {
        const dm = typeof dmChia === "function" ? dmChia(S.odLines.map(y => y.dm ? y.dm * o.slDuKien : 0), S.odLines.map(y => y.ma))[+inp.dataset.i] : r3(l.dm * o.slDuKien);
        const b = document.createElement("button"); b.type = "button"; b.className = "btn small dmok"; b.textContent = row.classList.contains("vtr") ? "Đúng định mức" : "Đúng " + kg(dm) + " " + it.donVi; b.title = "Dùng đúng định mức: điền " + kg(dm);
        b.onclick = () => { inp.value = String(dm); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); };
        inp.before(b); row.classList.add("co-dm");
      }
      const s = row.querySelector(".odlo"); if (s && s.options.length < 2) { s.hidden = true; const t = row.querySelector("[data-split]"); if (t) t.hidden = true; const c = row.querySelector(".vlo"); if (c && l.lo && !c.querySelector(".vlo1")) { const e = document.createElement("span"); e.className = "vlo1"; e.textContent = (typeof loName === "function" ? loName(l.lo) : l.lo); c.appendChild(e); } }
    });
    const fill = $i("odFill"), h2 = [...f.querySelectorAll("h2:not(.bh2)")].pop();
    if (fill && h2 && !lsKT(o) && !$i("bFill")) {
      const d = document.createElement("div"); d.className = "bfill"; d.dataset.b = "3";
      d.innerHTML = '<button type="button" class="btn" id="bFill">✓ Xưởng dùng đúng định mức hết</button><span class="note">Bấm nút này nếu dùng đúng như phiếu, rồi chỉ sửa dòng nào khác. Ô đã ghi thì giữ nguyên.</span>';
      const n = h2.nextElementSibling; (n && n.classList.contains("note") ? n : h2).after(d); if (n && n.classList.contains("note")) n.textContent = "Vật tư không dùng thì ghi 0."; $i("bFill").onclick = () => fill.click(); fill.hidden = true;
    }
  }

  /* 23/12/2026 (anh Ghel): ghi số cân thực tế → hiện luôn tồn cuối của vật tư đó (tồn hiện tại − tổng số ghi của mọi dòng cùng mã) */
  function tonSau(ma) { const it = itemBy(ma); if (!it || noStock(it) || !S.bal[ma]) return null; const ton = S.bal[ma].ton || 0, L = (S.odLines || []).filter(l => l.ma === ma && l.sl !== "");
    return { ton, co: L.length > 0, sau: r3(ton - L.reduce((s, l) => s + (+l.sl || 0) * (it.heSo || 1), 0)) }; }
  function lotSau(l) { const it = itemBy(l.ma), x = it && it.theoLo && l.lo && (S.lots[l.ma] || []).find(y => y.lo === l.lo); if (!x) return null;
    return r3(x.ton - S.odLines.filter(y => y.ma === l.ma && y.lo === l.lo).reduce((s, y) => s + (+y.sl || 0) * (it.heSo || 1), 0)); }
  function veTon(o) { const f = $i("htForm"); if (!f || lsKT(o)) return;
    f.querySelectorAll(".odq").forEach(inp => { const l = S.odLines[+inp.dataset.i], lb = inp.closest(".line") && inp.closest(".line").querySelector(".lbl"); if (!l || !lb) return;
      let e = lb.querySelector(".tcuoi"); const t = tonSau(l.ma); if (!t || l.sl === "") { if (e) e.remove(); return; }
      if (!e) { e = document.createElement("div"); e.className = "tcuoi"; lb.appendChild(e); }
      const am = t.sau < -0.0005, nl = (S.lots[l.ma] || []).filter(x => x.ton > 0).length > 1, ls = nl ? lotSau(l) : null, lam = ls !== null && ls < -0.0005; e.classList.toggle("am", am || lam);
      e.innerHTML = `Tồn cuối: <b>${kg(t.sau)} kg</b>` + (ls !== null ? ` · riêng lô ${esc(l.lo)}: <b>${kg(ls)} kg</b>` : "") + (am ? " — vượt tồn kho, xem lại số cân" : lam ? " — lô này không đủ, xem lại số cân hoặc chọn thêm lô" : ""); }); }

  /* bước 4: đọc lại toàn bộ số trước khi trừ kho */
  function tomTat(o) {
    const box = $i("bTom"); if (!box) return; const sp = itemBy(o.maSP) || {}, val = id => ($i(id) || {}).value || "", sl = +val("htSL") || 0, kt = lsKT(o), dk = +o.slDuKien || 0;
    const thieu = t => `<b class="out">${t}</b>`, pt = dk && sl ? sl / dk * 100 : 0;
    const D = [["Sản phẩm", esc(sp.ten || o.maSP)], ["Nhập kho", sl ? `<b>${kg(sl)} kg</b> <small>(kế hoạch ${kg(dk)} kg${pt ? ", đạt " + nf.format(Math.round(pt * 10) / 10) + "%" : ""})</small>` : thieu("chưa ghi số kg")],
      ["Số lô sản xuất", esc(val("htLo") || o.so)], ["Ngày sản xuất", val("htNsx") ? dmy(val("htNsx")) : "—"], ["Ngày hoàn thành", val("htNgay") ? dmy(val("htNgay")) : thieu("chưa ghi")],
      ["Người trộn", esc(pickVal("htNSX")) || thieu("chưa chọn")], ["QC", esc(qcVal("htQC")) || thieu("chưa chọn")]];
    if (isLiq(sp)) D.splice(2, 0, ["Tỷ trọng thực tế", +val("htTT") ? ttf(+val("htTT")) + " g/ml" : "chưa đo (ghi sau cũng được)"]);
    const L = S.odLines || [];
    box.innerHTML = `<div class="btom-g">${D.map(([k, x]) => `<div><small>${k}</small><span>${x}</span></div>`).join("")}</div>` + (kt ? `<p class="btom-kt">Lệnh này <b>không trừ vật tư</b>: ${esc(o.lechOK.l)}. Hoàn thành thì chỉ nhập kho BTP.</p>`
      : `<table class="btom-t"><thead><tr><th>Vật tư sẽ trừ kho</th><th>Đã dùng</th><th>Định mức</th><th>Lệch</th><th>Tồn cuối</th></tr></thead><tbody>${L.map(l => { const it = itemBy(l.ma) || {}, dm = l.dm ? l.dm * dk : 0, co = l.sl !== "", x = +l.sl || 0, p = dm && co ? (x - dm) / dm * 100 : null, xa = p !== null && Math.abs(p) >= 2;
        return `<tr class="${!co || xa ? "xa" : ""}"><td>${esc(it.ten || l.ma)}<small>${esc(l.ma)}${l.lo ? " · lô " + esc(l.lo) : ""}</small></td><td>${co ? kg(x) + " " + esc(it.donVi || "kg") : thieu("chưa ghi")}</td><td>${dm ? kg(dm) : "—"}</td><td>${p === null ? "—" : (p > 0 ? "+" : "") + nf.format(Math.round(p * 10) / 10) + "%"}</td><td>${(z => !z ? "—" : z.sau < -0.0005 ? thieu(kg(z.sau) + " kg") : kg(z.sau) + " kg")(tonSau(l.ma))}</td></tr>`; }).join("")}</tbody></table><p class="note">Định mức là số trên phiếu phối liệu. Dòng tô đậm là lệch từ 2% trở lên hoặc chưa ghi: xem lại số trên phiếu.</p>`);
  }

  function hien(cuon) {
    const st = cur(), v = $i("odView"); if (!st || !dang()) return; const b = String(st.b), o = S.od;
    v.querySelectorAll("[data-b]").forEach(e => e.classList.toggle("b-an", !e.dataset.b.split(" ").includes(b)));
    $i("bLam").innerHTML = `<b>Bước ${b}. ${TEN[st.b - 1]}</b><span>${st.b === 3 && lsKT(o) ? "Cân BTP rồi ghi số kg nhập kho. Lệnh này không trừ vật tư nên không cần ghi vật tư." : LAM[st.b - 1]}</span>`;
    const lui = $i("bLui"), toi = $i("bToi"), dsx = lsxSt(o) === "Đang sản xuất";
    lui.hidden = st.b === 1; lui.textContent = "‹ Quay lại bước " + (st.b - 1);
    toi.hidden = st.b === 4; toi.textContent = st.b === 1 ? (dsx ? "Sang bước 2 ›" : "▶ Bắt đầu sản xuất") : st.b === 2 ? "Sang bước 3: ghi số ›" : "💾 Lưu tạm và sang bước 4 ›";
    if (st.b === 4) tomTat(o);
    ve(); if (window.lsChkRender) lsChkRender();
    if (cuon) window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function ve() {
    const st = cur(), ol = $i("bStep"); if (!st || !ol) return; const x = xong(S.od);
    ol.innerHTML = TEN.map((t, i) => `<li class="${i + 1 === st.b ? "cur" : x[i] ? "ok" : ""}" data-toi="${i + 1}" tabindex="0" role="button" aria-label="Bước ${i + 1}: ${t}${x[i] ? ", đã xong" : ""}"><i>${x[i] && i + 1 !== st.b ? "✓" : i + 1}</i><span>${t}</span></li>`).join("");
    ol.querySelectorAll("[data-toi]").forEach(l => { l.onclick = () => den(+l.dataset.toi); l.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); den(+l.dataset.toi); } }; });
  }
  function den(b, cuon = true) { const st = cur(); if (!st || !dang()) return; const doi = st.b !== b; st.b = b; st.tay = 1; if (doi) hien(cuon); }

  /* gọi ở cuối renderOrder() */
  window.buocLenh = function (o, v) {
    v.classList.remove("buoc");
    if (o.trangThai !== "Đang SX" || !$i("htForm")) { S._buoc = null; return; }
    $i("htForm").addEventListener("input", () => veTon(o)); $i("htForm").addEventListener("change", () => veTon(o)); veTon(o);
    const doi = document.createElement("button"); doi.type = "button"; doi.className = "lk bdoi"; doi.textContent = bat() ? "Xem tất cả trên một trang" : "Làm theo từng bước (dễ dùng)";
    doi.onclick = () => { gon = bat() ? "0" : "1"; try { localStorage.setItem("lsxBuoc", gon); } catch (e) {} keepHt(); renderOrder(); };
    v.appendChild(doi); if (!bat()) { S._buoc = null; return; }
    if (!cur()) S._buoc = { so: o.so, b: 0, tay: 0 };
    const st = S._buoc; v.classList.add("buoc");
    const ol = document.createElement("ol"); ol.className = "dgstep bstep"; ol.id = "bStep"; const lam = document.createElement("div"); lam.className = "blam"; lam.id = "bLam";
    const hd = v.querySelector(".dgo-hd"); hd.after(ol, lam);
    const td = $i("lsxTd"); if (td) lam.after(td);
    chia(v); vatTu(o, v);
    const tom = document.createElement("div"); tom.id = "bTom"; tom.dataset.b = "4"; $i("htForm").prepend(tom);
    const nav = document.createElement("div"); nav.className = "bnav"; nav.innerHTML = '<button type="button" class="btn" id="bLui"></button><span></span><button type="button" class="btn primary" id="bToi"></button>'; $i("htForm").after(nav);
    $i("bLui").onclick = () => den(st.b - 1);
    $i("bToi").onclick = async () => {
      if (st.b === 1 && lsxSt(o) !== "Đang sản xuất") { const n = $i("bToi"); n.disabled = true; try { Object.assign(o, await api("setOrderTienDo", S.auth, o.so, "Đang sản xuất", "")); toast("Lệnh " + o.so + ": đang sản xuất"); st.b = 2; st.tay = 1; keepHt(); renderOrder(); window.scrollTo(0, 0); } catch (e) { handleErr(e); } finally { if ($i("bToi")) $i("bToi").disabled = false; } return; }
      if (st.b === 3) { const n = $i("bToi"), t0 = S._htTam; n.disabled = true; await $i("htTam").onclick(); if ($i("bToi")) $i("bToi").disabled = false; if (S._htTam && S._htTam !== t0) den(4); return; }
      den(st.b + 1); };
    /* còn thiếu số thì đưa về đúng chỗ, không báo lỗi suông */
    $i("htForm").addEventListener("submit", e => { if (!dang()) return; const kt = lsKT(o), sl = !(+$i("htSL").value > 0), i = kt ? -1 : S.odLines.findIndex(l => l.sl === ""); if (!sl && i < 0) return;
      e.preventDefault(); e.stopImmediatePropagation(); den(3, false); toast(sl ? "Ghi số kg BTP thực tế nhập kho." : "Ghi số kg của các vật tư còn trống (không dùng thì ghi 0).");
      const el = sl ? $i("htSL") : document.querySelector(`.odq[data-i="${i}"]`); setTimeout(() => { if (el) { el.scrollIntoView({ block: "center" }); el.focus({ preventScroll: true }); } }, 60); }, true);
    if (!st.b) st.b = macDinh(o); hien(false);
  };
  window.buocDen = b => { if (dang() && b) den(b, false); };
  /* bảng "việc cần làm": mỗi bước chỉ nhắc việc của bước đó, bước 4 nhắc hết */
  window.buocLoc = (o, I) => { const st = cur(); return dang() && st ? (st.b === 4 ? I : I.filter(x => x.b === st.b)).map(x => Object.assign({}, x, { t: x.t.replace(" — hoặc bấm “Điền bằng định mức”", "") })) : I; };
  window.buocVe = () => { const st = cur(); if (!dang() || !st) return; if (!st.tay && S.lsBm && S.lsBm.R && !st.bm) { st.bm = 1; const b = macDinh(S.od); if (b !== st.b) { st.b = b; hien(false); return; } } ve(); if (st.b === 4) tomTat(S.od); };

  const hd = $i("bHd"); if (hd) hd.hidden = !bat();
  /* danh sách lệnh: nói thẳng việc tiếp theo */
  window.buocTiep = (o, VS) => { if (o.trangThai !== "Đang SX" || !bat()) return ""; const t = lsxSt(o);
    const [b, x] = t === "Tạm dừng" ? [0, "Đang tạm dừng" + (o.tienDoLyDo ? ": " + o.tienDoLyDo : "")] : t !== "Đang sản xuất" ? [1, "In phiếu phối liệu, giao xưởng"] : VS && !VS[o.so] ? [2, "Trộn xong thì ghi biên bản BM.06, vệ sinh"] : [3, "Ghi số thực tế rồi hoàn thành"];
    return `<div class="btiep" data-b="${b}"><span>${b ? `<b>Bước ${b}/4</b> ` : ""}${esc(x)}</span><em>Mở lệnh ›</em></div>`; };
})();
