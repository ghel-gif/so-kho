/* In sau khi vòng xoay "Đang lưu" đã tắt hẳn (tránh treo vòng xoay phía sau hộp thoại in) */
window.khPrintNow=function(pg){let n=0;const go=()=>{const ov=document.getElementById("busyOv");if(ov&&ov.classList.contains("on")&&n++<40)return setTimeout(go,150);
  try{if(pg)pg.dataset.live="1";window.print()}catch(e){toast("Không mở được hộp thoại in: "+e.message)}};setTimeout(go,200)};
/* Sổ Kho bản web — KẾ HOẠCH PHỐI TRỘN
 * Kế hoạch gắn với lệnh SX BTP: ngày phối trộn, máy, giờ, ưu tiên, người phối chế, QC.
 * Xem: Theo ngày · Hôm nay · Ngày mai · Kanban · Lịch · Giờ máy · Danh mục máy. Gửi kế hoạch → xưởng xem + copy dán Zalo + in. */
/* Danh sách thiết bị sản xuất theo Bản thuyết minh điều kiện SX (mục 4.1–4.3) — dùng khi chưa khai báo Danh mục máy */
window.MAY_TM=[{"ma": "AHK-17", "ten": "Hệ thống trộn tạo hạt", "dang": "AB, GR, RB, SP, WG, WP", "ghiChu": "Sản lượng: 400-500kg/h"}, {"ma": "AHK-36", "ten": "Máy nghiền búa tự động", "dang": "AB, GR, RB, SP, WG, WP", "ghiChu": "Sản lượng: 400 – 500kg/h"}, {"ma": "AHK-37", "ten": "Máy nghiền búa", "dang": "AB, GR, RB, SP, WG, WP", "ghiChu": "Sản lượng: 200 – 300kg/h"}, {"ma": "AHK-38", "ten": "Máy vo viên tạo hạt", "dang": "AB, GR, RB, SP, WG, WP", "ghiChu": "Sản lượng: 400 – 500kg/h"}, {"ma": "AHK-09", "ten": "Hệ thống máy nghiền tự động Jet Mill", "dang": "AB, GR, RB, SP, WG, WP", "ghiChu": "Sản lượng: 400-500kg/h"}, {"ma": "AHK-34", "ten": "Máy trộn ướt", "dang": "AB, GR, RB, SP, WG, WP", "ghiChu": "Sản lượng: 250kg/h"}, {"ma": "AHK-08", "ten": "Máy đùn tự động dạng cốm", "dang": "AB, GR, RB, SP, WG, WP", "ghiChu": "Sản lượng: 250kg/h"}, {"ma": "AHK-39", "ten": "Máy sấy", "dang": "AB, GR, RB, SP, WG, WP", "ghiChu": "Sản lượng: 100-200kg/mẻ"}, {"ma": "AHK-18", "ten": "Máy sàng rung", "dang": "AB, GR, RB, SP, WG, WP", "ghiChu": "Công suất: 7kW;"}, {"ma": "AHK-41", "ten": "Máy sàng rung", "dang": "AB, GR, RB, SP, WG, WP", "ghiChu": "Công suất: 7kW;"}, {"ma": "AHK-21", "ten": "Máy khuấy phân tán 03 (Có bồn cố định)", "dang": "CS, EC, ME, SL", "ghiChu": "Dung tích: 5000L Tốc độ khuấy: 1000-1500 vòng/phút"}, {"ma": "AHK-20", "ten": "Máy khuấy phân tán 02 (Có bồn cố định)", "dang": "CS, EC, ME, SL", "ghiChu": "Dung tích: 2000L Tốc độ khuấy: 1000-1500 vòng/phút"}, {"ma": "AHK-42", "ten": "Bồn phối trộn, dung tích: 1000L", "dang": "CS, EC, ME, SL", "ghiChu": "Dung tích: 1000L"}, {"ma": "AHK-43", "ten": "Bồn phối trộn, dung tích: 1000L", "dang": "CS, EC, ME, SL", "ghiChu": "Dung tích: 1000L"}, {"ma": "AHK-12", "ten": "Máy nghiền bi ngang", "dang": "FS, OD, SC", "ghiChu": "Thể tích buồng nghiền: 50L Sản lượng: 300-500kg/h"}, {"ma": "AHK-13", "ten": "Máy nghiền bi ngang", "dang": "FS, OD, SC", "ghiChu": "Thể tích buồng nghiền: 50L Sản lượng: 300-500kg/h"}, {"ma": "AHK-14", "ten": "Máy nghiền bi ngang", "dang": "FS, OD, SC", "ghiChu": "Thể tích buồng nghiền: 50L Sản lượng: 300-500kg/h"}, {"ma": "AHK-15", "ten": "Máy nghiền bi ngang", "dang": "FS, OD, SC", "ghiChu": "Thể tích buồng nghiền: 30L Sản lượng: 300-500kg/h"}, {"ma": "AHK-16", "ten": "Máy nghiền bi đứng", "dang": "FS, OD, SC", "ghiChu": "Thể tích buồng nghiền: 30L Sản lượng: 200-400kg/h"}, {"ma": "AHK-82", "ten": "Máy nghiền bi đứng", "dang": "FS, OD, SC", "ghiChu": "Thể tích buồng nghiền: 5L Sản lượng: 50-100kg/h"}, {"ma": "AHK-83", "ten": "Máy nghiền bi đứng", "dang": "FS, OD, SC", "ghiChu": "Thể tích buồng nghiền: 5L Sản lượng: 50-100kg/h"}, {"ma": "AHK-79", "ten": "Máy nghiền bi ngang", "dang": "FS, OD, SC", "ghiChu": "Thể tích buồng nghiền: 20L Sản lượng: 200-300kg/h"}, {"ma": "AHK-19", "ten": "Máy khuấy phân tán 01 (Có bồn cố định)", "dang": "FS, OD, SC", "ghiChu": "Dung tích 2000L Tốc độ khuấy: 1000-1500 vòng/phút"}, {"ma": "AHK-22", "ten": "Máy khuấy phân tán 04", "dang": "FS, OD, SC", "ghiChu": "Tốc độ khuấy: 1000-1500 vòng/phút"}, {"ma": "AHK-44", "ten": "Bồn phối trộn, dung tích: 1000L", "dang": "FS, OD, SC", "ghiChu": "Dung tích: 1000L"}, {"ma": "AHK-45", "ten": "Bồn phối trộn, dung tích: 1000L", "dang": "FS, OD, SC", "ghiChu": "Dung tích: 1000L"}];
(function(){
const K={data:null,view:"ngay",tu:"",den:"",q:"",thang:"",loading:null};
const UU=["Gấp","Cao","Bình thường","Thấp"],UUC={"Gấp":"kh-gap","Cao":"kh-cao","Bình thường":"","Thấp":"kh-thap"};
const TT_ORDER=["Tạo mới","Sửa sau khi gửi","Đã gửi","Đang SX","Xong phối trộn","Hoàn thành","Đã huỷ"];
const TTC={"Tạo mới":"kh-moi","Sửa sau khi gửi":"kh-sua","Đã gửi":"kh-gui","Đang SX":"kh-run","Xong phối trộn":"kh-xong","Hoàn thành":"kh-ht","Đã huỷ":"kh-huy"};
const addD=(ymd,n)=>{const t=new Date(ymd+"T12:00:00");t.setDate(t.getDate()+n);return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")};
const thu=ymd=>["CN","T2","T3","T4","T5","T6","T7"][new Date(ymd+"T12:00:00").getDay()];
const mins=(a,b)=>{if(!a||!b)return 0;const p=s=>{const m=/(\d{1,2}):(\d{2})$/.exec(s);return m?(+m[1])*60+(+m[2]):NaN};const v=p(b)-p(a);return v>0?v:0};
const minsTs=(a,b)=>{if(!a||!b)return 0;const v=(new Date(b.replace(" ","T"))-new Date(a.replace(" ","T")))/6e4;return v>0?Math.round(v):0};
const gio=m=>m?(m>=60?Math.floor(m/60)+" giờ"+(m%60?" "+(m%60)+"′":""):m+" phút"):"—";
const mayTen=s=>String(s||"").split(",").map(x=>x.trim()).filter(String).map(ma=>{const m=(K.data.may||[]).find(x=>x.ma===ma);return m?m.ten:ma}).join(" + ");
const dang=sp=>{const m=/\d\s*(?:%\s*W\/[WV]\s*)?(WP|WG|WDG|SC|EC|SL|OD|FS|EW|ME|SE|CS|GR|SP|DF|SG|DC)\b/i.exec((sp&&sp.ten)||"");return m?m[1].toUpperCase():""};
function full(k){const o=S.lenh.find(x=>x.so===k.so)||{},sp=itemBy(o.maSP)||{ma:o.maSP||"",ten:""};
  const tt=o.trangThai==="Đã huỷ"?"Đã huỷ":o.trangThai==="Hoàn thành"?"Hoàn thành":k.ktTT?"Xong phối trộn":k.bdTT?"Đang SX":k.tt==="Sửa sau khi gửi"?"Sửa sau khi gửi":k.gui?"Đã gửi":"Tạo mới";
  return Object.assign({},k,{o,sp,tt,sl:o.trangThai==="Hoàn thành"?o.slThucTe:o.slDuKien,phut:mins(k.bd,k.kt),phutTT:minsTs(k.bdTT,k.ktTT)})}
const canKH=()=>typeof can!=="undefined"&&can.phieu()&&S.me&&S.me.ct;
async function load(force){if(K.data&&!force)return K.data;K.loading=K.loading||api("webKHGet",S.auth).then(d=>{if(!d.may||!d.may.length){d.may=MAY_TM.map(x=>Object.assign({},x));d.mayTM=1}K.data=d;return d}).finally(()=>K.loading=null);return K.loading}
function rowsAll(){return (K.data.kh||[]).map(full)}
/* máy của kế hoạch vừa chạy BTP khác mà chưa có biên bản vệ sinh BM.05 Đạt */
const kodes=s=>String(s||"").split(",").map(x=>x.trim()).filter(String),kkey=k=>k.bdTT||((k.ngay||"")+" "+(k.bd||"00:00"));
function vsMiss(id){const r=(K.data.kh||[]).find(x=>x.id===id);if(!r)return[];const oc=S.lenh.find(x=>x.so===r.so)||{},out=[];
  kodes(r.may).forEach(code=>{const prev=(K.data.kh||[]).filter(p=>p.so!==r.so&&kodes(p.may).includes(code)&&kkey(p)<kkey(r)&&(S.lenh.find(x=>x.so===p.so)||{}).trangThai!=="Đã huỷ").sort((a,b)=>kkey(a)<kkey(b)?1:-1)[0];
    if(!prev)return;const op=S.lenh.find(x=>x.so===prev.so)||{};if(!op.maSP||op.maSP===oc.maSP)return;
    if(!(K.data.vs||[]).some(v=>v.lenh===prev.so&&v.kq==="Đạt"&&v.may.includes(code)))out.push({code,so:prev.so,maSP:op.maSP})});return out}
/* danh sách Phối trộn: lệnh nào đã có biên bản vệ sinh BM.05 (theo dữ liệu kế hoạch; chưa tải thì tải rồi vẽ lại danh sách) */
let vsT=0;window.vsHas=function(){if(!K.data){if(!vsT){vsT=1;load().then(()=>{if(window.renderLsx&&S.tab==="lsx")renderLsx()}).catch(()=>{}).finally(()=>{vsT=0})}return null}
  const o={};(K.data.vs||[]).forEach(v=>{if(v.lenh)o[v.lenh]=1});return o};
window.vsLoad=()=>load().then(()=>window.vsHas());
window.khReload=()=>{if(K.data)load(true).then(()=>{if(document.getElementById("khBox")&&!document.getElementById("tab-khpt").hidden)khRender()}).catch(()=>{})};

/* ---------- khung chính ---------- */
window.khRender=async function(){const box=$("khBox");if(!box)return;
  if(!K.tu){K.tu=addD(S.today,-3);K.den=addD(S.today,7);K.thang=S.today.slice(0,7)}
  if(!K.data)box.innerHTML='<p class="note">Đang tải kế hoạch…</p>';
  try{await load()}catch(e){box.innerHTML='<div class="warnbox">'+esc(e.message)+'</div>';return}
  const V=[["ngay","Theo ngày"],["homnay","Hôm nay"],["mai","Ngày mai"],["kanban","Kanban"],["lich","Lịch"],["gio","Giờ máy"]].concat(S.me.vaiTro==="Quản lý"?[["may","Danh mục máy"]]:[]);
  box.innerHTML=`<div class="kh-bar kh-tools"><div class="seg kh-seg">${V.map(v=>`<button type="button" data-v="${v[0]}" aria-pressed="${K.view===v[0]}">${v[1]}</button>`).join("")}</div>
    ${canKH()?'<button class="btn primary" type="button" id="khNew">+ Lập kế hoạch</button>':""}</div><div id="khView"></div>`;
  box.querySelectorAll(".kh-seg button").forEach(b=>b.onclick=()=>{K.view=b.dataset.v;khRender()});
  if($("khNew"))$("khNew").onclick=()=>khForm(null,K.view==="mai"?addD(S.today,1):S.today);
  ({ngay:vNgay,homnay:()=>vNgay(S.today,S.today),mai:()=>vNgay(addD(S.today,1),addD(S.today,1)),kanban:vKanban,lich:vLich,gio:vGio,may:vMay})[K.view]();
};

/* ---------- Theo ngày / Hôm nay / Ngày mai ---------- */
function vNgay(tu,den){const one=!!tu;tu=tu||K.tu;den=den||K.den;const v=$("khView");
  const q=K.q.toLowerCase(),R=rowsAll().filter(r=>r.ngay>=tu&&r.ngay<=den&&r.tt!=="Đã huỷ"&&(!q||(r.so+" "+r.sp.ma+" "+r.sp.ten+" "+mayTen(r.may)+" "+r.may+" "+r.pc1+" "+r.pc2+" "+r.qc).toLowerCase().includes(q)));
  const byD={};R.forEach(r=>(byD[r.ngay]=byD[r.ngay]||[]).push(r));
  const days=Object.keys(byD).sort((a,b)=>b.localeCompare(a));
  days.forEach(d=>byD[d].sort((a,b)=>(a.bd||"99").localeCompare(b.bd||"99")||UU.indexOf(a.uuTien)-UU.indexOf(b.uuTien)));
  v.innerHTML=(one?"":`<div class="kh-bar"><label class="kh-inl">Từ <input type="date" id="khTu" value="${tu}"></label><label class="kh-inl">đến <input type="date" id="khDen" value="${den}"></label>
      <input type="search" id="khQ" placeholder="Tìm lệnh, BTP, máy, người…" value="${esc(K.q)}" autocomplete="off"></div>`)+
    (days.length?days.map(d=>dayBlock(d,byD[d])).join(""):`<div class="list"><div class="row"><div class="name">${one?"Chưa có kế hoạch phối trộn cho "+thu(tu)+" "+dmy(tu)+".":"Không có kế hoạch trong khoảng ngày này."}</div></div></div>`)+
    `<p class="note">Bấm vào dòng để sửa. Trạng thái: Tạo mới → <b>Gửi</b> (xưởng thấy ở Hôm nay / Ngày mai, copy dán Zalo) → Bắt đầu → Kết thúc phối trộn → hoàn thành lệnh SX để trừ nguyên liệu, nhập BTP.</p>`;
  if(!one){$("khTu").onchange=e=>{K.tu=e.target.value||K.tu;khRender()};$("khDen").onchange=e=>{K.den=e.target.value||K.den;khRender()};
    const qi=$("khQ");qi.oninput=()=>{K.q=qi.value;clearTimeout(qi._t);qi._t=setTimeout(()=>{const p=qi.selectionStart;khRender().then(()=>{const n=$("khQ");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}})},250)}}
  bindRows(v);
}
function dayBlock(d,L){const chua=L.filter(r=>!r.bdTT&&["Tạo mới","Sửa sau khi gửi"].includes(r.tt)).length,tong=L.reduce((s,r)=>s+(+r.sl||0),0);
  return `<div class="kh-day"><div class="kh-dh"><b>${thu(d)} ${dmy(d)}</b><span class="note">${L.length} lệnh · ${kg(tong)} kg${d===S.today?" · <b>hôm nay</b>":d===addD(S.today,1)?" · ngày mai":""}</span>
    <span class="kh-dact">${canKH()&&chua?`<button class="btn small primary" type="button" data-gui="${d}">Gửi kế hoạch (${chua})</button>`:""}<button class="btn small" type="button" data-zalo="${d}">Copy gửi Zalo</button><button class="btn small" type="button" data-in="${d}">In</button></span></div>
  <div class="dgx kh-tb"><table><thead><tr><th>#</th><th>Lệnh / số lô</th><th>Bán thành phẩm</th><th class="n">SL (kg)</th><th>Máy</th><th>Giờ</th><th>Ưu tiên</th><th>Phối chế · QC</th><th>Trạng thái</th><th></th></tr></thead><tbody>
  ${L.map((r,i)=>`<tr data-id="${esc(r.id)}" class="${r.tt==="Hoàn thành"?"kh-dim":""}"><td>${i+1}</td><td><b>${esc(r.so)}</b></td><td>${esc(r.sp.ten||r.sp.ma)}${dang(r.sp)?` <span class="kh-tt">${esc(dang(r.sp))}</span>`:""}${r.ghiChu?`<br><small class="note">${esc(r.ghiChu)}</small>`:""}</td><td class="n">${kg(r.sl)}</td>
    <td>${esc(mayTen(r.may))||'<span class="note">chưa chọn</span>'}</td><td>${r.bd||"?"} – ${r.kt||"?"}${r.phut?` <small class="note">(${gio(r.phut)})</small>`:""}${r.bdTT?`<br><small class="note">thực tế ${esc(r.bdTT.slice(11))}${r.ktTT?"–"+esc(r.ktTT.slice(11)):""}</small>`:""}</td>
    <td><span class="kh-uu ${UUC[r.uuTien]||""}">${esc(r.uuTien)}</span></td><td>${esc([r.pc1,r.pc2].filter(Boolean).join(", "))||"—"}<br><small class="note">QC: ${esc(r.qc)||"—"}</small></td>
    <td><span class="kh-tt ${TTC[r.tt]}">${esc(r.tt)}</span>${r.gui&&r.tt!=="Tạo mới"?`<br><small class="note">gửi ${esc(dmy(r.gui.slice(0,10)).slice(0,5))} ${esc(r.gui.slice(11))}</small>`:""}</td>
    <td class="kh-act">${actBtns(r)}</td></tr>`).join("")}</tbody></table></div></div>`}
function actBtns(r){const vs=(r.tt==="Hoàn thành"||r.tt==="Xong phối trộn")?`<button class="btn small" type="button" data-vsl="${esc(r.so)}" title="Biên bản vệ sinh thiết bị (BM.04 Jet Mill / BM.05 khuấy trộn)">Vệ sinh</button>`:"";
  if(!canKH()||r.tt==="Hoàn thành"||r.tt==="Đã huỷ")return r.tt==="Hoàn thành"?`<button class="btn small" type="button" data-lenh="${esc(r.so)}">Xem lệnh</button>`+vs:"";
  if(r.tt==="Xong phối trộn")return `<button class="btn small primary" type="button" data-lenh="${esc(r.so)}">Hoàn thành lệnh</button>`+vs;
  if(r.tt==="Đang SX")return `<button class="btn small primary" type="button" data-act="kt" data-k="${esc(r.id)}">Kết thúc</button>`;
  return `<button class="btn small" type="button" data-act="bd" data-k="${esc(r.id)}">Bắt đầu</button>`}
function bindRows(v){
  v.querySelectorAll("tr[data-id]").forEach(tr=>tr.onclick=e=>{if(e.target.closest("button"))return;const r=rowsAll().find(x=>x.id===tr.dataset.id);if(r)khForm(r)});
  v.querySelectorAll("[data-act]").forEach(b=>b.onclick=async e=>{e.stopPropagation();if(b.dataset.act==="bd"&&!b.dataset.ok){const miss=vsMiss(b.dataset.k);if(miss.length&&window.vsWarn)return vsWarn(miss,()=>{b.dataset.ok="1";b.click()})}b.disabled=true;try{await api("webKHAct",S.auth,b.dataset.k,b.dataset.act);toast(b.dataset.act==="bd"?"Đã ghi giờ bắt đầu":"Đã ghi giờ kết thúc phối trộn");await load(true);khRender()}catch(x){handleErr(x);b.disabled=false}});
  v.querySelectorAll("[data-vsl]").forEach(b=>b.onclick=e=>{e.stopPropagation();if(window.vsDlg)vsDlg(b.dataset.vsl)});
  v.querySelectorAll("[data-lenh]").forEach(b=>b.onclick=e=>{e.stopPropagation();setTab("lsx");setTimeout(()=>openOrder(b.dataset.lenh),50)});
  v.querySelectorAll("[data-gui]").forEach(b=>b.onclick=()=>guiNgay(b.dataset.gui,b));
  v.querySelectorAll("[data-zalo]").forEach(b=>b.onclick=()=>copyZalo(b.dataset.zalo));
  v.querySelectorAll("[data-in]").forEach(b=>b.onclick=()=>inNgay(b.dataset.in));
  v.querySelectorAll(".kh-card[data-id]").forEach(c=>c.onclick=()=>{const r=rowsAll().find(x=>x.id===c.dataset.id);if(r)khForm(r)});
}
function ngayRows(d){return rowsAll().filter(r=>r.ngay===d&&r.tt!=="Đã huỷ").sort((a,b)=>(a.bd||"99").localeCompare(b.bd||"99"))}
async function guiNgay(d,b){const L=ngayRows(d).filter(r=>!r.bdTT&&["Tạo mới","Sửa sau khi gửi"].includes(r.tt));if(!L.length)return;
  b.disabled=true;try{const n=await api("webKHGui",S.auth,L.map(r=>r.id));await load(true);toast("Đã gửi kế hoạch "+n+" lệnh ngày "+dmy(d)+". Đã copy nội dung để dán vào nhóm Zalo.");copyZalo(d,true);khRender()}catch(e){handleErr(e);b.disabled=false}}
function zaloText(d){const L=ngayRows(d);
  return "KẾ HOẠCH PHỐI TRỘN "+({CN:"CHỦ NHẬT",T2:"THỨ 2",T3:"THỨ 3",T4:"THỨ 4",T5:"THỨ 5",T6:"THỨ 6",T7:"THỨ 7"})[thu(d)]+" "+dmy(d)+" ("+L.length+" lệnh)\n"+L.map((r,i)=>(i+1)+". "+(r.bd||"?")+"–"+(r.kt||"?")+" · "+(mayTen(r.may)||"chưa chọn máy")+"\n   "+(r.sp.ten||r.sp.ma)+" · lô "+r.so+" · "+kg(r.sl)+" kg"+(r.uuTien!=="Bình thường"?" · ƯU TIÊN "+r.uuTien.toUpperCase():"")+
    "\n   Phối chế: "+([r.pc1,r.pc2].filter(Boolean).join(", ")||"—")+" · QC: "+(r.qc||"—")+(r.ghiChu?"\n   Ghi chú: "+r.ghiChu:"")).join("\n")}
async function copyZalo(d,quiet){const t=zaloText(d);try{await navigator.clipboard.writeText(t);if(!quiet)toast("Đã copy kế hoạch ngày "+dmy(d)+". Mở nhóm Zalo và dán (Ctrl+V).")}
  catch(e){const w=document.createElement("div");w.className="cfm";w.innerHTML=`<div class="cfm-box"><h2>Copy gửi Zalo</h2><textarea style="width:100%;height:300px">${esc(t)}</textarea><div class="actions"><button class="btn primary" type="button">Đóng</button></div></div>`;document.body.appendChild(w);w.querySelector("textarea").select();w.querySelector("button").onclick=()=>w.remove()}}
function inNgay(d){const L=ngayRows(d);
  $("printArea").innerHTML=`<div style="font:12px/1.35 Arial,sans-serif;color:#000"><div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #000;padding-bottom:4px;margin-bottom:6px"><div><b style="font-size:13px">CÔNG TY CP BVTV ASATA HOA KỲ</b></div><div style="font-size:18px;font-weight:700">KẾ HOẠCH PHỐI TRỘN NGÀY ${dmy(d)}</div><div>${thu(d)} · ${L.length} lệnh</div></div>
  <table style="width:100%;border-collapse:collapse" border="1" cellpadding="4"><thead><tr style="background:#eee"><th>#</th><th>Giờ</th><th>Máy</th><th>Bán thành phẩm</th><th>Lô</th><th>SL (kg)</th><th>Ưu tiên</th><th>Phối chế</th><th>QC</th><th>Bắt đầu TT</th><th>Kết thúc TT</th><th>Ghi chú</th></tr></thead><tbody>
  ${L.map((r,i)=>`<tr><td>${i+1}</td><td>${r.bd||""}–${r.kt||""}</td><td>${esc(mayTen(r.may))}</td><td>${esc(r.sp.ten||r.sp.ma)}</td><td>${esc(r.so)}</td><td style="text-align:right">${kg(r.sl)}</td><td>${esc(r.uuTien)}</td><td>${esc([r.pc1,r.pc2].filter(Boolean).join(", "))}</td><td>${esc(r.qc)}</td><td>${r.bdTT?esc(r.bdTT.slice(11)):""}</td><td>${r.ktTT?esc(r.ktTT.slice(11)):""}</td><td>${esc(r.ghiChu)}</td></tr>`).join("")}</tbody></table>
  <div style="display:flex;justify-content:space-around;margin-top:14px;text-align:center"><div><b>Người lập</b><br><br><br></div><div><b>Tổ trưởng SX</b><br><br><br></div><div><b>QC</b><br><br><br></div></div></div>`;
  let pg=document.getElementById("pgA4");if(!pg){pg=document.createElement("style");pg.id="pgA4";document.head.appendChild(pg)}pg.textContent="@media print{@page{size:A4 landscape;margin:8mm}html,body,#printArea{margin:0!important;padding:0!important}}";
  khPrintNow(pg)}

/* ---------- Kanban ---------- */
function vKanban(){const v=$("khView"),from=addD(S.today,-14),R=rowsAll().filter(r=>r.ngay>=from&&r.tt!=="Đã huỷ");
  const cols=["Tạo mới","Đã gửi","Đang SX","Xong phối trộn","Hoàn thành"],col=r=>r.tt==="Sửa sau khi gửi"?"Tạo mới":r.tt;
  v.innerHTML=`<div class="kh-kb">${cols.map(c=>{const L=R.filter(r=>col(r)===c).sort((a,b)=>a.ngay.localeCompare(b.ngay)||(a.bd||"").localeCompare(b.bd||""));
    if(c==="Hoàn thành")L.reverse();const show=c==="Hoàn thành"?L.slice(0,20):L;
    return `<div class="kh-kcol"><div class="kh-kh"><span class="kh-tt ${TTC[c]}">${c}</span><b>${L.length}</b></div>${show.map(r=>`<div class="kh-card" data-id="${esc(r.id)}"><div class="kh-c1"><b>${esc(r.so)}</b><span class="kh-uu ${UUC[r.uuTien]||""}">${esc(r.uuTien)}</span></div><div>${esc(r.sp.ten||r.sp.ma)}</div><div class="note">${thu(r.ngay)} ${dmy(r.ngay).slice(0,5)} · ${r.bd||"?"}–${r.kt||"?"} · ${kg(r.sl)} kg</div><div class="note">${esc(mayTen(r.may))||"chưa chọn máy"}${r.pc1?" · "+esc(r.pc1):""}</div></div>`).join("")||'<p class="note">—</p>'}</div>`}).join("")}</div><p class="note">Kế hoạch từ ${dmy(from)} trở đi. Bấm thẻ để sửa.</p>`;
  bindRows(v)}

/* ---------- Lịch tháng ---------- */
function vLich(){const v=$("khView"),[y,m]=K.thang.split("-").map(Number),first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),lead=(first.getDay()+6)%7;
  const R=rowsAll().filter(r=>r.ngay.slice(0,7)===K.thang&&r.tt!=="Đã huỷ"),by={};R.forEach(r=>(by[r.ngay]=by[r.ngay]||[]).push(r));
  let cells="";for(let i=0;i<lead;i++)cells+='<div class="kh-cd kh-cd0"></div>';
  for(let d=1;d<=days;d++){const k=K.thang+"-"+String(d).padStart(2,"0"),L=(by[k]||[]).sort((a,b)=>(a.bd||"").localeCompare(b.bd||""));
    cells+=`<div class="kh-cd${k===S.today?" kh-today":""}" data-d="${k}"><div class="kh-cdn">${d}</div>${L.slice(0,4).map(r=>`<div class="kh-ev ${TTC[r.tt]}" data-id="${esc(r.id)}" title="${esc(r.so+" · "+(r.sp.ten||""))}">${esc(r.bd||"")} ${esc((r.sp.ten||r.sp.ma).replace(/^BTP\s+/i,""))}</div>`).join("")}${L.length>4?`<div class="note">+${L.length-4} lệnh</div>`:""}</div>`}
  const mm=(dlt)=>{const t=new Date(y,m-1+dlt,1);return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")};
  v.innerHTML=`<div class="kh-bar"><button class="btn small" type="button" id="khPrev">‹</button><b>Tháng ${m}/${y}</b><button class="btn small" type="button" id="khNext">›</button><button class="btn small" type="button" id="khNow">Tháng này</button><span class="note">${R.length} lệnh</span></div>
    <div class="kh-cal">${["T2","T3","T4","T5","T6","T7","CN"].map(x=>`<div class="kh-cw">${x}</div>`).join("")}${cells}</div>`;
  $("khPrev").onclick=()=>{K.thang=mm(-1);khRender()};$("khNext").onclick=()=>{K.thang=mm(1);khRender()};$("khNow").onclick=()=>{K.thang=S.today.slice(0,7);khRender()};
  v.querySelectorAll(".kh-ev").forEach(e=>e.onclick=ev=>{ev.stopPropagation();const r=rowsAll().find(x=>x.id===e.dataset.id);if(r)khForm(r)});
  v.querySelectorAll(".kh-cd[data-d]").forEach(c=>c.onclick=()=>{K.tu=c.dataset.d;K.den=c.dataset.d;K.view="ngay";khRender()})}

/* ---------- Giờ máy ---------- */
function vGio(){const v=$("khView"),R=rowsAll().filter(r=>r.ngay.slice(0,7)===K.thang&&r.tt!=="Đã huỷ"),by={};
  R.forEach(r=>{const ms=String(r.may||"").split(",").map(x=>x.trim()).filter(String);(ms.length?ms:["(chưa chọn máy)"]).forEach(ma=>{const x=by[ma]=by[ma]||{me:0,kg:0,kh:0,tt:0,ttMe:0};x.me++;x.kg+=(+r.sl||0)/ms.length||0;x.kh+=r.phut;if(r.phutTT){x.tt+=r.phutTT;x.ttMe++}})});
  const ks=Object.keys(by).sort((a,b)=>by[b].kh-by[a].kh),[y,m]=K.thang.split("-");
  v.innerHTML=`<div class="kh-bar"><label class="kh-inl">Tháng <input type="month" id="khM" value="${K.thang}"></label><span class="note">${R.length} lệnh trong tháng</span></div>
   <div class="dgx"><table><thead><tr><th>Máy</th><th class="n">Số mẻ</th><th class="n">KL (kg)</th><th class="n">Giờ kế hoạch</th><th class="n">Giờ thực tế</th><th class="n">TB / mẻ (thực tế)</th></tr></thead><tbody>
   ${ks.length?ks.map(k=>{const x=by[k];return `<tr><td><b>${esc(k)}</b> ${esc(mayTen(k)!==k?mayTen(k):"")}</td><td class="n">${x.me}</td><td class="n">${kg(x.kg)}</td><td class="n">${gio(x.kh)}</td><td class="n">${x.ttMe?gio(x.tt):"—"}</td><td class="n">${x.ttMe?gio(Math.round(x.tt/x.ttMe)):"—"}</td></tr>`}).join(""):'<tr><td colspan="6">Chưa có kế hoạch trong tháng.</td></tr>'}</tbody></table></div>
   <p class="note">Giờ thực tế tính từ lúc bấm <b>Bắt đầu</b> đến <b>Kết thúc</b>. Lệnh chạy nhiều máy thì KL chia đều cho các máy.</p>`;
  $("khM").onchange=e=>{K.thang=e.target.value||S.today.slice(0,7);khRender()}}

/* ---------- Danh mục máy ---------- */
function vMay(){const v=$("khView"),L=K.data.mayTM?[]:(K.data.may||[]).map(x=>Object.assign({},x));if(!L.length)L.push({ma:"",ten:"",dang:"",ghiChu:"",ngung:false});
  const draw=()=>{v.innerHTML=`<div class="dgx"><table><thead><tr><th>Mã máy</th><th>Tên máy</th><th>Dạng BTP chạy</th><th>Ghi chú</th><th>Ngừng dùng</th><th></th></tr></thead><tbody>
    ${L.map((m,i)=>`<tr><td><input data-i="${i}" data-f="ma" value="${esc(m.ma)}" placeholder="VD: MNJ-01"></td><td><input data-i="${i}" data-f="ten" value="${esc(m.ten)}" placeholder="Máy nghiền Jetmill 01"></td><td><input data-i="${i}" data-f="dang" value="${esc(m.dang)}" placeholder="WP, WG"></td><td><input data-i="${i}" data-f="ghiChu" value="${esc(m.ghiChu)}"></td><td style="text-align:center"><input type="checkbox" data-i="${i}" data-f="ngung" ${m.ngung?"checked":""} style="width:auto"></td><td><button class="btn small danger" type="button" data-del="${i}">Xoá</button></td></tr>`).join("")}</tbody></table></div>
    <div class="kh-bar"><button class="btn" type="button" id="mayAdd">+ Thêm máy</button><button class="btn" type="button" id="mayTM">Nạp thiết bị từ bản thuyết minh (${MAY_TM.length})</button><button class="btn primary" type="button" id="maySave">Lưu danh mục máy</button></div>
    <p class="note">Máy ngừng dùng không hiện khi lập kế hoạch mới nhưng vẫn giữ trong kế hoạch cũ.</p>`;
    v.querySelectorAll("input[data-f]").forEach(x=>x.oninput=x.onchange=()=>{L[+x.dataset.i][x.dataset.f]=x.type==="checkbox"?x.checked:x.value});
    v.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{L.splice(+b.dataset.del,1);draw()});
    $("mayTM").onclick=()=>{let n=0;MAY_TM.forEach(m=>{if(!L.some(x=>x.ma.toUpperCase()===m.ma.toUpperCase())){L.push(Object.assign({ngung:false},m));n++}});for(let i=L.length-1;i>=0;i--)if(!L[i].ma&&!L[i].ten)L.splice(i,1);draw();toast("Đã thêm "+n+" thiết bị. Bấm Lưu danh mục máy để lưu.")};
    $("mayAdd").onclick=()=>{L.push({ma:"",ten:"",dang:"",ghiChu:"",ngung:false});draw();const ins=v.querySelectorAll('input[data-f="ma"]');ins[ins.length-1].focus()};
    $("maySave").onclick=async()=>{$("maySave").disabled=true;try{K.data.may=await api("webMaySave",S.auth,L);toast("Đã lưu danh mục máy");khRender()}catch(e){handleErr(e);$("maySave").disabled=false}}};
  draw()}

/* ---------- form lập / sửa kế hoạch ---------- */
function soGoiY(ngay){let mx=0;S.lenh.forEach(o=>{const m=/^AHK\.\d{4}\.(\d{3})$/.exec(o.so);if(m)mx=Math.max(mx,+m[1])});return "AHK."+ngay.slice(2,4)+ngay.slice(5,7)+"."+String(mx+1).padStart(3,"0")}
function khForm(r,ngay){if(!canKH()&&!r)return;const ro=!canKH()||(r&&(r.tt==="Hoàn thành"||r.tt==="Đã huỷ"));
  const used=new Set(rowsAll().filter(x=>!r||x.id!==r.id).map(x=>x.so));
  const cho=S.lenh.filter(o=>o.trangThai==="Đang SX"&&!used.has(o.so)&&(itemBy(o.maSP)||{}).nhom==="Bán thành phẩm");
  const may=withKhac((K.data.may||[]).filter(m=>!m.ngung||(r&&String(r.may).split(",").map(x=>x.trim()).includes(m.ma))));
  const curMay=r?String(r.may||"").split(",").map(x=>x.trim()).filter(String):[];
  const dl=(id,a)=>`<datalist id="${id}">${(a||[]).map(x=>`<option value="${esc(x)}"></option>`).join("")}</datalist>`;
  const d=r||{ngay:ngay||S.today,bd:"07:30",kt:"16:30",uuTien:"Bình thường",pc1:"",pc2:"",qc:"",ghiChu:"",may:""};
  const w=document.createElement("div");w.className="cfm";w.id="khDlg";
  w.innerHTML=`<form class="cfm-box kh-dlg" novalidate><h2>${r?"Kế hoạch phối trộn · "+esc(r.so):"Lập kế hoạch phối trộn"}</h2>
   ${r?`<p class="note">${esc(r.sp.ten||r.sp.ma)} · ${kg(r.sl)} kg · <span class="kh-tt ${TTC[r.tt]}">${esc(r.tt)}</span>${r.nguoiLap?" · lập bởi "+esc(r.nguoiLap):""}</p>`:
   `<div class="seg kh-seg2"><button type="button" data-m="cu" aria-pressed="${cho.length?"true":"false"}">Lệnh SX đang chờ (${cho.length})</button><button type="button" data-m="moi" aria-pressed="${cho.length?"false":"true"}">Lập lệnh mới</button></div>
   <div id="khCu" ${cho.length?"":"hidden"}><label>Lệnh SX<select id="khSo">${cho.map(o=>{const sp=itemBy(o.maSP)||{};return `<option value="${esc(o.so)}">${esc(o.so)} · ${esc(sp.ten||o.maSP)} · ${kg(o.slDuKien)} kg</option>`}).join("")}</select></label></div>
   <div id="khMoi" ${cho.length?"hidden":""}><div class="two"><label>Số lệnh = số lô<input id="khSoM" value=""></label><label>Bán thành phẩm<select id="khSP"><option value="">— Chọn BTP —</option>${itemOpts(i=>i.nhom==="Bán thành phẩm"&&inScope(i))}</select></label></div>
     <div class="two"><label>Khối lượng (kg)<input id="khSL" type="number" inputmode="decimal" step="any" min="0"></label><label id="khTTw">Tỷ trọng (g/ml)<input id="khTT" type="number" inputmode="decimal" step="0.001" min="0" placeholder="dạng lỏng bắt buộc"></label></div>
     <label>Khách hàng (in thẻ nhận diện)<input id="khKH" list="khKHdl">${dl("khKHdl",(S.goiY&&S.goiY.kh)||[])}</label></div>`}
   <div class="two"><label>Ngày phối trộn<input id="khNgay" type="date" value="${esc(d.ngay)}"></label><label>Ưu tiên<select id="khUu">${UU.map(u=>`<option${u===d.uuTien?" selected":""}>${u}</option>`).join("")}</select></label></div>
   <div class="two"><label>Giờ bắt đầu<input id="khBd" type="time" value="${esc(d.bd)}"></label><label>Giờ kết thúc<input id="khKt" type="time" value="${esc(d.kt)}"></label></div>
   <div class="kh-mayl"><span class="lb">Máy${may.length?"":' <small class="note">(chưa có danh mục máy'+(S.me.vaiTro==="Quản lý"?' — vào mục "Danh mục máy" để khai báo':"")+')</small>'}</span>${may.length>6?'<input type="search" id="khMayQ" placeholder="🔍 Tìm nhanh máy theo mã hoặc tên…" autocomplete="off" style="margin:6px 0">':""}<div class="kh-mays">${may.map(m=>`<label class="kh-chk" data-s="${esc((m.ma+" "+m.ten).toLowerCase())}"><input type="checkbox" value="${esc(m.ma)}" ${curMay.includes(m.ma)?"checked":""}><span><b>${esc(m.ma)}</b> ${esc(m.ten)}${m.dang?` <small class="note">${esc(m.dang)}</small>`:""}</span></label>`).join("")}</div>
     <input id="khMayX" placeholder="Máy khác / ghi rõ thiết bị khác (gõ tay, cách nhau dấu phẩy)" value="${esc(curMay.filter(x=>!may.some(m=>m.ma===x)).join(", "))}"></div>
   <div class="two"><label>Phối chế 1<input id="khP1" list="khNdl" value="${esc(d.pc1)}"></label><label>Phối chế 2<input id="khP2" list="khNdl" value="${esc(d.pc2)}"></label></div>${dl("khNdl",K.data.nsx)}
   <label>QC theo dõi<input id="khQC" list="khQdl" value="${esc(d.qc)}"></label>${dl("khQdl",K.data.qc)}
   <label>Ghi chú<input id="khGC" value="${esc(d.ghiChu)}" placeholder="VD: Nghiền tráng vệ sinh máy"></label>
   <p class="note" id="khTime"></p>
   <div class="actions">${r&&canKH()&&!ro?'<button class="btn danger" type="button" data-x="del">Xoá kế hoạch</button>':""}${r&&r.bdTT&&!r.ktTT&&canKH()&&!ro?'<button class="btn" type="button" data-x="huybd">Bỏ ghi bắt đầu</button>':""}<span style="flex:1"></span><button class="btn" type="button" data-x="close">Đóng</button>${ro?"":'<button class="btn primary" type="submit">Lưu kế hoạch</button>'}</div></form>`;
  document.body.appendChild(w);const f=w.querySelector("form"),close=()=>w.remove();
  if(ro)f.querySelectorAll("input,select").forEach(x=>x.disabled=true);
  let mode=r?"":(cho.length?"cu":"moi");
  w.querySelectorAll(".kh-seg2 button").forEach(b=>b.onclick=()=>{mode=b.dataset.m;w.querySelectorAll(".kh-seg2 button").forEach(x=>x.setAttribute("aria-pressed",x===b));$("khCu").hidden=mode!=="cu";$("khMoi").hidden=mode!=="moi"});
  if($("khSoM")){$("khSoM").value=soGoiY(d.ngay);$("khSP").onchange=()=>{const sp=itemBy($("khSP").value);$("khTTw").firstChild.textContent="Tỷ trọng (g/ml)"+(isLiq(sp)?" *":"");if(sp&&!$("khTT").value){const t=lastTT(sp.ma);if(t)$("khTT").value=t}if(sp&&!$("khKH").value)$("khKH").value=khMacDinh(sp)}}
  const tm=()=>{const p=mins($("khBd").value,$("khKt").value);$("khTime").textContent=p?"Thời gian phối trộn: "+gio(p):""};$("khBd").oninput=$("khKt").oninput=tm;tm();
  {const c=w.querySelector('.kh-mays input[value="'+TB_KHAC.ma+'"]');if(c)c.addEventListener("change",()=>{if(c.checked){$("khMayX").focus();toast("Ghi rõ thiết bị khác vào ô bên dưới (nếu cần)")}})}
  if($("khMayQ")){const fd=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLowerCase();$("khMayQ").oninput=()=>{const q=fd($("khMayQ").value).trim();w.querySelectorAll(".kh-mays .kh-chk").forEach(l=>{l.hidden=q&&!fd(l.dataset.s).includes(q)&&!l.querySelector("input").checked})}}
  w.onclick=e=>{if(e.target===w)close()};
  w.querySelectorAll("[data-x]").forEach(b=>b.onclick=async()=>{const x=b.dataset.x;if(x==="close")return close();
    if(x==="del"&&!confirm("Xoá kế hoạch phối trộn của lệnh "+r.so+"? (Lệnh SX vẫn giữ nguyên)"))return;
    b.disabled=true;try{await api("webKHAct",S.auth,r.id,x==="del"?"xoa":"huybd");await load(true);close();toast(x==="del"?"Đã xoá kế hoạch":"Đã bỏ giờ bắt đầu");khRender()}catch(e){handleErr(e);b.disabled=false}});
  f.onsubmit=async e=>{e.preventDefault();if(ro)return;
    const may=[...w.querySelectorAll(".kh-mays input:checked")].map(x=>x.value).concat($("khMayX").value.split(",").map(x=>x.trim()).filter(String));
    const o={id:r?r.id:"",ngay:$("khNgay").value,bd:$("khBd").value,kt:$("khKt").value,uuTien:$("khUu").value,may:[...new Set(may)].join(", "),pc1:$("khP1").value.trim(),pc2:$("khP2").value.trim(),qc:$("khQC").value.trim(),ghiChu:$("khGC").value.trim()};
    if(r)o.so=r.so;else if(mode==="cu"){o.so=$("khSo").value}else{Object.assign(o,{moi:1,so:$("khSoM").value.trim(),maSP:$("khSP").value,slDuKien:$("khSL").value,tyTrong:$("khTT").value,khachHang:$("khKH").value.trim()});
      const sp=itemBy(o.maSP);if(!o.so){$("khSoM").focus();return toast("Ghi số lệnh.")}if(!sp){$("khSP").focus();return toast("Chọn bán thành phẩm.")}if(!(parseFloat(o.slDuKien)>0)){$("khSL").focus();return toast("Ghi khối lượng.")}
      if(isLiq(sp)&&!(parseFloat(o.tyTrong)>0)){$("khTT").focus();return toast(sp.ten+" là dạng lỏng: ghi tỷ trọng (g/ml).")}if(!o.khachHang){$("khKH").focus();return toast("Ghi tên khách hàng để in thẻ nhận diện.")}}
    if(!o.so)return toast("Chọn lệnh SX.");if(!o.ngay)return toast("Chọn ngày phối trộn.");if(o.bd&&o.kt&&o.kt<=o.bd)return toast("Giờ kết thúc phải sau giờ bắt đầu.");
    const sb=f.querySelector('[type="submit"]');sb.disabled=true;
    try{await api("webKHSave",S.auth,o);if(o.moi)await refresh();await load(true);close();toast(r?"Đã sửa kế hoạch "+o.so:"Đã lập kế hoạch "+o.so+(o.moi?" (đã lập lệnh SX)":""));if(K.view!=="ngay"&&K.view!=="kanban"&&K.view!=="lich"){K.view="ngay"}if(o.ngay<K.tu)K.tu=o.ngay;if(o.ngay>K.den)K.den=o.ngay;khRender()}
    catch(x){handleErr(x);sb.disabled=false}};
  setTimeout(()=>{const fi=f.querySelector("select,input:not([type=hidden])");if(fi&&!ro)fi.focus()},50)}
window.khReload=()=>{K.data=null};
})();

/* ===== Biên bản SX BTP (BM.06-QC-QT.03) + Phiếu kiểm nghiệm hoá lý BTP (BM.08-QC-QT.03) ===== */
(function(){
const LOGO=()=>{const i=document.querySelector(".brand img");return i?i.src:""};
const T13='font:13px/1.35 "Times New Roman",Times,serif;color:#000';
const dangOf=sp=>{const m=/\d\s*(?:%\s*W\/[WV]\s*)?(WP|WG|WDG|SC|EC|SL|OD|FS|EW|ME|SE|CS|GR|SP|DF|SG|DC)\b/i.exec((sp&&sp.ten)||"");return m?m[1].toUpperCase():""};
const pr=(html,land)=>{$("printArea").innerHTML=html;let pg=document.getElementById("pgA4");if(!pg){pg=document.createElement("style");pg.id="pgA4";document.head.appendChild(pg)}
  pg.textContent="@media print{@page{size:A4 "+(land?"landscape;margin:8mm}":"portrait;margin:10mm}")+"html,body,#printArea{margin:0!important;padding:0!important}#printArea table{border-collapse:collapse}#printArea table{max-width:calc(100% - 2px)}#printArea td,#printArea th{color:#000!important}}";
  /* tràn trang rất ít (≤10 %) → thu nhỏ vừa 1 trang, tránh in thừa trang trắng */
  try{const mm=96/25.4,W=(land?281:190)*mm,H=(land?194:277)*mm,t=document.createElement("div");t.style.cssText="position:absolute;left:-99999px;top:0;width:"+W+"px";t.innerHTML=html;document.body.appendChild(t);
    /* chừa chỗ ký tối thiểu 3,5 cm (tính cả dòng chức danh), kể cả khi thu nhỏ trang */
    const SG=35*mm,r1=[...t.querySelectorAll("table.sg")].map(x=>x.rows[0]?x.rows[0].getBoundingClientRect().height:0),
      fix=(root,z)=>[...root.querySelectorAll("table.sg")].forEach((x,i)=>{const v=Math.max(0,SG/z-(r1[i]||0));x.querySelectorAll(".nm").forEach(d=>{if(d.getBoundingClientRect().height<v||root!==t)d.style.height=v+"px"})});
    fix(t,1);const h=t.scrollHeight,sh=[...t.querySelectorAll("table.sg")].reduce((a,x)=>a+x.getBoundingClientRect().height,0);t.remove();let z=1;
    if(h>H){const zz=Math.floor((H-sh)/(h-sh)*1000)/1000-0.005;if(zz>=0.8){z=zz;pg.textContent=pg.textContent.replace(/\}$/,"#printArea{zoom:"+z+"}}")}}
    fix($("printArea"),z)}catch(e){}
  khPrintNow(pg)};
/* Mẫu in chung: Times New Roman 12.5pt, khung đều, tiêu đề mục nền xám nhạt */
const PCSS=`<style>
.pq{font:12.5pt/1.4 "Times New Roman",Times,serif;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pq table{width:100%;border-collapse:collapse;table-layout:fixed}.pq td,.pq th{border:1px solid #000;padding:5px 8px;vertical-align:middle;color:#000;word-wrap:break-word}
.pq .hd td{padding:4px 8px}.pq .hd .lg{width:23%;text-align:center}.pq .hd .lg img{height:22mm;max-width:100%;object-fit:contain}.pq .hd .tt{text-align:center;font-size:17pt;font-weight:700;line-height:1.3}
.pq .hd .mt{width:28%;font-size:11.5pt;line-height:1.55}
.pq .sec td{background:#f0f0f0;font-weight:700;padding:4px 8px}.pq .lb{color:#000}.pq b{font-weight:700}
.pq .gap{height:10px}.pq th{background:#f0f0f0;text-align:center;font-weight:700}.pq .c{text-align:center}.pq .r{text-align:right}
.pq .kl td{border:0;padding:3px 4px;text-align:center;width:50%}.pq .klb td{text-align:left;padding:3px 4px 3px 8mm}.pq .klb .kx{display:inline-block;width:1.5em}.pq .klb .kd{display:inline-block;margin-left:1.5em}.pq .kl{margin:2px 0}
.pq .sg{margin-top:12px}.pq .sg td{border:0;text-align:center;vertical-align:top;padding:0 4px}.pq .sg .nm{height:24mm;vertical-align:bottom;padding-bottom:2px}
.pq p{margin:8px 0}
</style>`;
const head=(title,meta)=>`<table class="hd"><tr><td class="lg"><img src="${LOGO()}"></td><td class="tt">${title}</td><td class="mt">${meta}</td></tr></table>`;
const box=c=>`<span style="font-size:14pt;vertical-align:-1px">${c?"☑":"☐"}</span>`;
const sign=L=>`<table class="sg"><tr>${L.map(x=>`<td><b>${x[0]}</b><br><i>(Ký và ghi rõ họ tên)</i></td>`).join("")}</tr><tr>${L.map(x=>`<td class="nm"></td>`).join("")}</tr></table>`;

/* Nút chung cho BM.06 / BM.08: Đóng · Lưu (phiếu mới) · Cập nhật (phiếu đã lưu) · In (chỉ in bản đã lưu) */
const btn4=(canW,saved)=>`<span style="flex:1"></span><button class="btn" type="button" data-x="close">Đóng</button>${canW?`<button class="btn" type="button" data-x="save"${saved?" disabled":""}>Lưu</button><button class="btn" type="button" data-x="upd"${saved?"":" disabled"}>Cập nhật</button>`:""}<button class="btn primary" type="button" data-x="in"${canW&&!saved?" disabled":""}>In</button>`;
function btnState(w,st){const q=x=>w.querySelector('[data-x="'+x+'"]');if(q("save"))q("save").disabled=st.saved;/* 19/11/2026 (theo anh Ghel): "Cập nhật" chỉ hiện khi phiếu đã lưu VÀ đang có thay đổi chưa lưu; bấm xong thì ẩn, sửa gì đó mới hiện lại */
  if(q("upd")){const on=!!(st.saved&&st.dirty);q("upd").disabled=!on;q("upd").hidden=!on;q("upd").classList.toggle("primary",on)}if(q("in"))q("in").disabled=st.canW&&!st.saved}
function btnWire(w,st,save,print){const dz=()=>{if(!st.dirty){st.dirty=true;btnState(w,st)}};w.addEventListener("input",dz);w.addEventListener("change",dz);
  /* nút trong phiếu (✓ Đạt hết, chọn thiết bị, thêm / xoá dòng…) đổi dữ liệu mà không phát sự kiện nhập → coi như có sửa */
  w.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button,[role=button],.pk,.chip");if(b&&!b.hasAttribute("data-x")&&w.contains(b))dz()});btnState(w,st);
  w.querySelectorAll("[data-x]").forEach(b=>b.onclick=async()=>{const x=b.dataset.x;if(x==="close")return w.remove();
    if(x==="in"){if(st.canW&&st.dirty)return toast("Có thay đổi chưa lưu — bấm Cập nhật trước khi in.");return print()}
    b.disabled=true;try{const ok=await save();if(ok!==false){st.saved=true;st.dirty=false;toast(x==="upd"?"Đã cập nhật":"Đã lưu")}}catch(e){handleErr(e)}btnState(w,st)})}
/* ---------- nút trong chi tiết lệnh SX ---------- */
/* 12/11/2026: mọi lệnh phối trộn (AHK, GC, TC…) đều có BM.06 biên bản SX và BM.05 vệ sinh thiết bị; BM.08 phiếu hoá lý chỉ cho lô AHK (lô GC., TC. chỉ cần QC duyệt) */
/* mục "Thiết bị khác" luôn có trong danh sách máy (kế hoạch phối trộn, BM.06, BM.05) — dùng khi làm bằng thiết bị / dụng cụ ngoài danh mục */
/* máy phối trộn: tên theo Danh mục thiết bị; mã AHK không còn trong danh mục (đã bỏ / đổi mã) hoặc không thuộc nhóm Sản xuất thì ẩn */
function mayDM(L){const M=window.tbDM?window.tbDM():[];if(!M.length)return L;const by={};M.forEach(m=>{by[m.ma.toUpperCase()]=m});
  return L.map(x=>{const k=String(x.ma||"").toUpperCase(),m=by[k];if(m)return /^sản xuất/i.test(m.nhom)?Object.assign({},x,{ten:m.ten||x.ten}):null;return /^AHK-/.test(k)?null:x}).filter(Boolean)}
const TB_KHAC={ma:"TB-KHAC",ten:"Thiết bị khác",dang:""};
const withKhac=L=>(L||[]).some(m=>m.ma===TB_KHAC.ma)?L:(L||[]).concat([TB_KHAC]);
const isAHK=s=>/^AHK\./i.test(String(s||"").trim());
/* tình trạng 3 biểu mẫu QC của 1 lệnh SX BTP: { bb: BM.06, hl: BM.08, vs: BM.05 } → { n: đã lập (0/1), gaps: [còn thiếu] } */
async function bmStat(o){const emp=x=>x===undefined||x===null||String(x).trim()==="";
  const [B,H,V]=await Promise.all([api("webBBGet",S.auth,o.so).catch(()=>null),isAHK(o.so)?api("webHLGet",S.auth,o.maSP,o.so,"").catch(()=>null):null,api("webVSGet",S.auth,o.so,"").catch(()=>null)]);const R={};
  const b=B&&B.bb;R.bb={n:b?1:0,gaps:b?[emp(b.ketLuan)&&"kết luận",emp(b.may)&&"thiết bị",!b.tg&&"thời gian sản xuất"].filter(Boolean):[]};
  const h=H&&H.p,kq=(h&&h.kq)||{};if(isAHK(o.so))R.hl={n:h?1:0,gaps:h?[!Object.keys(kq).some(k=>!/^[#_]/.test(k)&&!emp(kq[k]))&&"kết quả kiểm",emp(h.ketLuan)&&"kết luận"].filter(Boolean):[]};
  /* nhiều phiếu vệ sinh / lệnh (như biểu mẫu đóng gói): đếm số phiếu, phiếu nào chưa có kết quả thì báo */
  const ds=(V&&V.ds)||[],ck=ds.filter(x=>emp(x.kq)).map(x=>x.so);R.vs={n:ds.length,gaps:ck.length?["kết quả vệ sinh ("+ck.join(", ")+")"]:[]};return R}
/* tab "Biểu mẫu QC" ở Phối trộn (giống bên Đóng gói): các lệnh SX BTP (lô AHK) có trong ngày — đang SX, ra lệnh hoặc hoàn thành ngày đó —
   kèm tình trạng BM.06 biên bản SX, BM.08 phiếu kiểm hoá lý, BM.05 vệ sinh thiết bị khuấy trộn; bấm để lập / mở phiếu, in thẻ BTP (BM.07) */
const BM_FS=[["bb","BM.06","Biên bản SX"],["hl","BM.08","Phiếu hoá lý"],["vs","BM.04/05","Vệ sinh thiết bị"]];
window.lsxBmTab=async function(box){if(!box)return;const day=S.lsxBmDay||S.today,mine=++lsxBmN;
  const L=(S.lenh||[]).filter(o=>{const sp=itemBy(o.maSP);if(!sp||sp.nhom!=="Bán thành phẩm"||o.trangThai==="Đã huỷ")return false;const a=String(o.ngay||"").slice(0,10),h=String(o.ngayHT||"").slice(0,10);
    return a===day||h===day||(a<=day&&(o.trangThai==="Đang SX"||(h&&h>day)))}).sort((x,y)=>(x.trangThai==="Đang SX"?0:1)-(y.trangThai==="Đang SX"?0:1)||String(y.so).localeCompare(String(x.so),"vi",{numeric:true}));
  box.innerHTML=`<div class="tools" style="align-items:center"><label class="bm-day">Ngày <input type="date" id="lsxBmDay" value="${esc(day)}" max="${esc(S.today)}"></label><span class="note">${L.length} lệnh</span></div>
    <p class="note" style="margin:0">Lệnh phối trộn đang sản xuất, ra lệnh hoặc hoàn thành trong ngày. Mọi lệnh lập <b>BM.06</b> biên bản sản xuất BTP và <b>BM.04/BM.05</b> biên bản vệ sinh thiết bị (Jet Mill / khuấy trộn); lô AHK lập thêm <b>BM.08</b> phiếu kiểm nghiệm hoá lý. Thẻ BTP (BM.07) in trong lệnh đã hoàn thành.</p>
    <div id="lsxBmList">${L.length?'<p class="note">Đang tải tình trạng biểu mẫu…</p>':'<div class="empty">Không có lệnh SX BTP nào trong ngày này.</div>'}</div>`;
  $("lsxBmDay").onchange=e=>{S.lsxBmDay=e.target.value||S.today;lsxBmTab(box)};
  if(!L.length)return;
  const ST=await Promise.all(L.map(o=>bmStat(o).catch(()=>null)));if(mine!==lsxBmN||!$("lsxBmList"))return;
  const chip=(r,code,t)=>{const st=!r?["?","bm-unk","không tải được"]:!r.n?["Chưa lập","bm-no",""]:r.gaps.length?["Cần bổ sung","bm-gap",r.gaps.join(", ")]:["Đủ thông tin","bm-ok",""];
    return `<span class="bm-c ${st[1]}" title="${esc(st[2])}"><b>${code}</b> ${t}: ${st[0]}${st[2]&&r&&r.n?` <small>(${esc(st[2])})</small>`:""}</span>`};
  const old=o=>String(o.ngay||"")<"2026-11-05";
  $("lsxBmList").innerHTML=`<div class="list">${L.map((o,i)=>{const r=ST[i]||{},sp=itemBy(o.maSP)||{},FS=BM_FS.filter(([f])=>f!=="hl"||isAHK(o.so)),nThieu=FS.filter(([f])=>!r[f]||!r[f].n||r[f].gaps.length).length;
    return `<div class="row bm-row${nThieu&&!old(o)?" r-bad":""}${old(o)?" bm-old":""}"><div class="name"><span class="code">${esc(o.so)}</span><span class="tn">${esc(sp.ten||o.maSP)}</span> <span class="bm-tt${o.trangThai==="Đang SX"?" run":""}">${esc(o.trangThai||"")}</span>${old(o)?' <small class="note">(lệnh trước 05/11/2026)</small>':""}</div>
      <div class="kg">${nThieu?`<b style="color:${old(o)?"#64748b":"#c62828"}">thiếu ${nThieu}/${FS.length}</b>`:`<b style="color:#2e7d32">✓ đủ ${FS.length} phiếu</b>`}</div>
      <div class="bm-cs">${FS.map(([f,c,t])=>`<button type="button" class="bm-b" data-so="${esc(o.so)}" data-f="${f}">${chip(r[f],c,t)}</button>`).join("")}<button type="button" class="btn small" data-od="${esc(o.so)}">Mở lệnh</button></div></div>`}).join("")}</div>`;
  $("lsxBmList").querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{const o=L.find(x=>x.so===b.dataset.so);if(!o)return;const f=b.dataset.f;(f==="bb"?()=>bbDlg(o.so):f==="hl"?()=>hlForm(o.maSP,o.so):()=>vsDlg(o.so))()});
  $("lsxBmList").querySelectorAll("[data-od]").forEach(b=>b.onclick=()=>{if(window.openOrder)openOrder(b.dataset.od)})};
let lsxBmN=0;
window.bbBtn=function(o,v){const sp=itemBy(o.maSP);if(!sp||sp.nhom!=="Bán thành phẩm")return;const ahk=isAHK(o.so);
  const h2=v.querySelector("h2"),ins=d=>{if(h2)h2.after(d);else v.prepend(d)};
  if(window.qcTiles){const IC=window.QC_IC,d=document.createElement("div"),emp=x=>x===undefined||x===null||String(x).trim()==="";
    qcTiles(d,[{f:"bb",code:"BM.06",name:"Biên bản sản xuất BTP",icon:IC.doc,open:()=>bbDlg(o.so)}].concat(ahk?[{f:"hl",code:"BM.08",name:"Phiếu kiểm nghiệm hoá lý",icon:IC.flask,open:()=>hlForm(o.maSP,o.so)}]:[]).concat([{f:"vs",code:"BM.04/05",name:"Vệ sinh thiết bị (Jet Mill / khuấy trộn)",icon:IC.home,open:()=>vsDlg(o.so)}]),()=>bmStat(o));
    if(String(o.ngay||"")<"2026-11-05")d.classList.add("old"); /* lệnh trước ngày áp dụng biểu mẫu: không báo đỏ */
    ins(d);return}
  const d=document.createElement("div");d.className="actions";d.style.marginTop="6px";
  d.innerHTML=`<button class="btn" type="button" data-bb>Biên bản SX (BM.06)</button>${ahk?'<button class="btn" type="button" data-hl>Phiếu hoá lý (BM.08)</button>':""}<button class="btn" type="button" data-vs>Vệ sinh thiết bị (BM.04/05)</button>`;
  ins(d);d.querySelector("[data-bb]").onclick=()=>bbDlg(o.so);if(ahk)d.querySelector("[data-hl]").onclick=()=>hlForm(o.maSP,o.so);d.querySelector("[data-vs]").onclick=()=>vsDlg(o.so)};

/* ---------- BM.06 ---------- */
/* Thời gian theo kế hoạch: lấy ngày + giờ của kế hoạch phối trộn; chưa có kế hoạch → giờ hành chính 07:30–16:30. */
function bbKH(o,kh){const n=(kh&&kh.ngay)||o.ngay||"";return{bdN:n,bdG:(kh&&kh.bd)||"07:30",htN:n,htG:(kh&&kh.kt)||"16:30"}}
/* Thời gian in: ô thực tế nào có thì dùng, ô nào trống thì theo kế hoạch. */
function bbTG(t,p){t=t||{};return{bdN:t.bdN||p.bdN,bdG:t.bdG||p.bdG,htN:t.htN||p.htN,htG:t.htG||p.htG}}
async function bbDlg(so){let D;try{D=await api("webBBGet",S.auth,so)}catch(e){return handleErr(e)}
  const o=D.o,sp=itemBy(o.maSP)||{ten:o.maSP},kh=D.kh,done=o.trangThai==="Hoàn thành";
  const mayParse=v=>{v=String(v||"").trim();if(!v)return[];if(v[0]==="["){try{return JSON.parse(v).filter(x=>x&&(x.ten||x.ma))}catch(e){}}return v.split(",").map(x=>x.trim()).filter(String).map(ma=>{const m=(D.may||[]).find(x=>x.ma===ma);return{ma,ten:m?m.ten:""}})};
  const mayL=mayParse((D.bb&&D.bb.may)||(kh&&kh.may));if(!mayL.length)mayL.push({ten:"",ma:""});
  const rowsMay=()=>mayL.map((m,i)=>`<tr><td><input data-j="${i}" data-g="ten" value="${esc(m.ten)}" placeholder="VD: Bồn khuấy SL 3000 lít"></td><td><input data-j="${i}" data-g="ma" value="${esc(m.ma)}" placeholder="VD: BKT-01"></td><td><button class="btn small danger" type="button" data-dm="${i}">×</button></td></tr>`).join("");
  const GBD="07:30",GKT="16:30",sl5=(v,a,b)=>v?String(v).slice(a,b):"";
  const kp=bbKH(o,kh),tg0=(D.bb&&D.bb.tg)||{},tg={bdN:tg0.bdN||sl5(kh&&kh.bdTT,0,10),bdG:tg0.bdG||sl5(kh&&kh.bdTT,11,16),htN:tg0.htN||sl5(kh&&kh.ktTT,0,10)||(done?o.ngayHT||"":""),htG:tg0.htG||sl5(kh&&kh.ktTT,11,16)},te=bbTG(tg,kp);
  const me=(D.bb&&D.bb.me&&D.bb.me.length)?D.bb.me:[{ngay:o.ngayHT||(kh&&kh.ngay)||o.ngay,tu:te.bdG,den:te.htG,nguoi:o.nguoiSX||[kh&&kh.pc1,kh&&kh.pc2].filter(Boolean).join(", "),kg:done?o.slThucTe:(D.nhap&&+D.nhap.sl)||""}];
  /* 27/11/2026 (anh Ghel): KL BTP thực tế ghi ở phần hoàn thành lệnh (lưu tạm) mới hơn biên bản → biên bản 1 mẻ lấy theo số mới, khỏi ghi 2 nơi lệch nhau */
  let meDoi=false;if(!done&&me.length===1&&D.nhap&&+D.nhap.sl>0&&D.bb&&String(D.nhap.luc||"")>String(D.bb.luc||"")&&+me[0].kg!==+D.nhap.sl){me[0]=Object.assign({},me[0],{kg:+D.nhap.sl});meDoi=true}
  const w=document.createElement("div");w.className="cfm";
  const rowsMe=()=>me.map((m,i)=>`<tr><td><input type="date" data-i="${i}" data-f="ngay" value="${esc(m.ngay||"")}"></td><td><input type="time" data-i="${i}" data-f="tu" value="${esc(m.tu||"")}"></td><td><input type="time" data-i="${i}" data-f="den" value="${esc(m.den||"")}"></td><td><input data-i="${i}" data-f="nguoi" value="${esc(m.nguoi||"")}"></td><td><input type="number" step="any" data-i="${i}" data-f="kg" value="${esc(m.kg===""?"":m.kg)}"></td><td><button class="btn small danger" type="button" data-del="${i}">×</button></td></tr>`).join("");
  w.innerHTML=`<div class="cfm-box kh-dlg bb6"><h2>Biên bản sản xuất BTP · ${esc(o.so)}</h2><p class="note">${esc(sp.ten)} · lô ${esc(D.lo)} · ${done?"thực tế "+kg(o.slThucTe)+" kg":"đang SX, dự kiến "+kg(o.slDuKien)+" kg"}. Nguyên liệu tech, máy, khối lượng, hao hụt tự lấy từ lệnh và kế hoạch phối trộn.</p>${(D.nl&&D.nl.length)||(D.nhap&&(D.nhap.lines||[]).some(l=>+l.sl>0))?(D.nl&&D.nl.length?"":`<p class="note" style="margin:6px 0">Mục 2 (tech, số lô) in theo số liệu <b>lưu tạm</b> ở phần hoàn thành lệnh (${esc(D.nhap.nguoi||"")} · ${esc(D.nhap.luc||"")}) — chưa trừ kho.</p>`):`<p class="alert-bad" style="margin:6px 0;padding:8px 10px">⚠ Lệnh chưa có phiếu <b>xuất nguyên liệu</b> nên biên bản tạm in tech <b>theo định mức</b> (số lô tech để trống). Ghi phiếu xuất vật tư cho lệnh ${esc(o.so)} (trong chi tiết lệnh) thì biên bản lấy số cân thực tế và số lô.</p>`}
   <b>1. Thời gian sản xuất</b>
   <p class="note" style="margin:4px 0">Theo kế hoạch${kh?"":" (chưa có kế hoạch → giờ hành chính)"}: <b>${dmy(kp.bdN)} ${esc(kp.bdG)} – ${kp.htN!==kp.bdN?dmy(kp.htN)+" ":""}${esc(kp.htG)}</b>. Có thời gian thực tế thì nhập bên dưới; để trống thì biên bản in theo kế hoạch.</p>
   <div class="two"><label>Thực tế – ngày bắt đầu<input type="date" id="bbBdN" value="${esc(tg.bdN||"")}"></label><label>Giờ bắt đầu<input type="time" id="bbBdG" value="${esc(tg.bdG||"")}"></label></div>
   <div class="two"><label>Thực tế – ngày hoàn thành<input type="date" id="bbHtN" value="${esc(tg.htN||"")}"></label><label>Giờ hoàn thành<input type="time" id="bbHtG" value="${esc(tg.htG||"")}"></label></div>
   <b style="display:block;margin-top:10px">3. Máy móc, thiết bị</b>${kh&&kh.may?' <small class="note">(lấy từ kế hoạch phối trộn, sửa được)</small>':""}<div class="dgx"><table><thead><tr><th>Tên thiết bị</th><th>Mã số</th><th></th></tr></thead><tbody id="bbMayT">${rowsMay()}</tbody></table></div>
   <div class="kh-bar" style="margin-top:6px"><input type="search" id="bbMayQ" placeholder="🔍 Tìm nhanh máy theo mã hoặc tên (VD: AHK-12, nghiền bi, khuấy)…" autocomplete="off"><button class="btn small" type="button" id="bbMayAdd">+ Dòng trống</button></div><div class="kh-pick" id="bbMayL"></div>
   <b style="display:block;margin-top:10px">4. Bán thành phẩm từng mẻ</b><div class="dgx"><table class="bb-me"><colgroup><col style="width:150px"><col style="width:140px"><col style="width:140px"><col><col style="width:92px"><col style="width:40px"></colgroup><thead><tr><th>Ngày SX</th><th>Từ giờ</th><th>Đến giờ</th><th>Thực hiện</th><th>Số lượng (kg)</th><th></th></tr></thead><tbody id="bbMe">${rowsMe()}</tbody></table></div>
   <div class="kh-bar" style="margin-top:6px;flex-wrap:wrap;gap:6px"><button class="btn small" type="button" id="bbAdd">+ Thêm mẻ</button><span class="note">Chọn người thực hiện (bấm để thêm / bỏ ở mẻ đang chọn):</span><span id="bbNg"></span></div>


   <label>Kết luận<select id="bbKL"><option value="">— chưa kết luận —</option>${D.ketLuan.map(k=>`<option${D.bb&&D.bb.ketLuan===k?" selected":""}>${esc(k)}</option>`).join("")}</select></label>
   <label>Ghi chú<input id="bbGC" value="${esc(D.bb?D.bb.ghiChu:"")}"></label>
   ${D.bb?`<p class="note">Lưu lần cuối: ${esc(D.bb.nguoi)} · ${esc(D.bb.luc)}</p>`:""}
   <div class="actions">${btn4(can.phieu(),!!D.bb)}</div></div>`;
  document.body.appendChild(w);
  const bind=()=>{w.querySelectorAll("#bbMe input").forEach(x=>x.oninput=()=>{me[+x.dataset.i][x.dataset.f]=x.value});w.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{me.splice(+b.dataset.del,1);$("bbMe").innerHTML=rowsMe();bind()})};bind();
  const bindMay=()=>{w.querySelectorAll("#bbMayT input").forEach(x=>x.oninput=()=>{mayL[+x.dataset.j][x.dataset.g]=x.value});w.querySelectorAll("[data-dm]").forEach(b=>b.onclick=()=>{mayL.splice(+b.dataset.dm,1);if(!mayL.length)mayL.push({ten:"",ma:""});$("bbMayT").innerHTML=rowsMay();bindMay()})};bindMay();
  $("bbMayAdd").onclick=()=>{mayL.push({ten:"",ma:""});$("bbMayT").innerHTML=rowsMay();bindMay()};
  const DM=withKhac(mayDM(D.may&&D.may.length?D.may:MAY_TM).filter(m=>!m.ngung)),fold=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLowerCase();
  const pick=()=>{const q=fold($("bbMayQ").value).trim(),dg=dangOf(sp),L=DM.filter(m=>m.ma!==TB_KHAC.ma&&!mayL.some(x=>x.ma===m.ma)&&(!q?(!dg||String(m.dang||"").toUpperCase().includes(dg)):fold(m.ma+" "+m.ten).includes(q))).slice(0,14).concat(mayL.some(x=>x.ma===TB_KHAC.ma)?[]:[TB_KHAC]);
    $("bbMayL").innerHTML=L.map(m=>`<button type="button" class="kh-pk" data-ma="${esc(m.ma)}"><b>${esc(m.ma)}</b> ${esc(m.ten)}</button>`).join("")||'<span class="note">Không thấy máy phù hợp — gõ tay ở dòng trống.</span>';
    $("bbMayL").querySelectorAll("[data-ma]").forEach(b=>b.onclick=()=>{const m=DM.find(x=>x.ma===b.dataset.ma);const i=mayL.findIndex(x=>!x.ten&&!x.ma);const o={ten:m.ten,ma:m.ma};if(i>=0)mayL[i]=o;else mayL.push(o);$("bbMayT").innerHTML=rowsMay();bindMay();$("bbMayQ").value="";pick()})};
  $("bbMayQ").oninput=pick;pick();
  /* 26/11/2026: chọn nhanh người thực hiện theo danh sách người sản xuất (trước phải gõ tay) */
  let meCur=0;const ngL=()=>[...new Set(((S.goiY&&S.goiY.nsx)||[]).concat(String(o.nguoiSX||"").split(",").map(x=>x.trim())).filter(Boolean))];
  const ngSplit=v=>String(v||"").split(/\s*[+,]\s*/).map(x=>x.trim()).filter(Boolean);
  const ngDraw=()=>{if(meCur>=me.length)meCur=Math.max(0,me.length-1);const cur=ngSplit(me[meCur]&&me[meCur].nguoi);$("bbNg").innerHTML=ngL().map(n=>`<button type="button" class="btn small${cur.includes(n)?" primary":""}" data-ng="${esc(n)}">${esc(n)}</button>`).join(" ")+(me.length>1?` <small class="note">· mẻ ${meCur+1}</small>`:"");
    $("bbNg").querySelectorAll("[data-ng]").forEach(b=>b.onclick=()=>{if(!me[meCur])return;const a=ngSplit(me[meCur].nguoi),n=b.dataset.ng,i=a.indexOf(n);if(i>=0)a.splice(i,1);else a.push(n);me[meCur].nguoi=a.join(" + ");
      const inp=w.querySelector(`#bbMe input[data-i="${meCur}"][data-f="nguoi"]`);if(inp)inp.value=me[meCur].nguoi;ngDraw()})};
  w.querySelector("#bbMe").addEventListener("focusin",e=>{const i=e.target&&e.target.dataset&&e.target.dataset.i;if(i!=null){meCur=+i;ngDraw()}});
  w.querySelector("#bbMe").addEventListener("input",e=>{if(e.target.dataset.f==="nguoi")ngDraw()});ngDraw();
  $("bbAdd").onclick=()=>{me.push({ngay:me.length?me[me.length-1].ngay:o.ngay,tu:"07:30",den:"16:30",nguoi:me.length?me[me.length-1].nguoi:"",kg:""});$("bbMe").innerHTML=rowsMe();bind()};
  w.onclick=e=>{if(e.target===w)w.remove()};
  const getD=()=>({me,tg:{bdN:$("bbBdN").value,bdG:$("bbBdG").value,htN:$("bbHtN").value,htG:$("bbHtG").value},ketLuan:$("bbKL").value,ghiChu:$("bbGC").value,may:JSON.stringify(mayL.map(m=>({ten:String(m.ten||"").trim(),ma:String(m.ma||"").trim()})).filter(m=>m.ten||m.ma))});
  btnWire(w,{canW:can.phieu(),saved:!!D.bb,dirty:meDoi},()=>api("webBBSave",S.auth,so,getD()),()=>bbPrint(D,getD()))}
function bbPrint(D,d){
  /* 18/11/2026 (theo anh Ghel): BM.06 thống nhất 1 số lẻ thập phân (kg, lít, % hao hụt); phiếu cho xưởng nên không tách hàng nghìn, dấu phẩy thập phân; số nhỏ hơn 0,1 giữ 2 số lẻ (0,05); tỷ trọng vẫn 3 số lẻ */
  const k1=v=>{v=+v||0;const a=Math.abs(v);return(a>0&&a<0.095?v.toFixed(2):(Math.round(v*10)/10).toFixed(1)).replace(".",",")};const o=D.o,sp=itemBy(o.maSP)||{ten:o.maSP},kh=D.kh,done=o.trangThai==="Hoàn thành",ttKH=+o.tyTrong||+D.tt||0,tt=+D.ttLo||(!done&&D.nhap&&+D.nhap.tt)||0; /* 27/11/2026 (anh Ghel): tt = tỷ trọng THỰC TẾ (tỷ trọng lô QC đo → số ghi ở phần hoàn thành lệnh "Lưu tạm"); lệnh chưa xong mà chưa đo thì để trống, không lấy tỷ trọng dự kiến. ttKH (dự kiến) chỉ dùng quy đổi thể tích theo kế hoạch */
  const mayP=v=>{v=String(v||"").trim();if(!v)return[];if(v[0]==="["){try{return JSON.parse(v)}catch(e){}}return v.split(",").map(x=>x.trim()).filter(String).map(ma=>{const m=(D.may||[]).find(x=>x.ma===ma);return{ma,ten:m?m.ten:""}})};const may=mayP(d.may||(kh&&kh.may));
  /* 26/11/2026 (anh Ghel): lệnh chưa có phiếu xuất NL → mục 2 ghi tech theo định mức (công thức × KL kế hoạch), số lô để trống, có ghi chú "theo định mức" */
  /* ưu tiên: phiếu xuất NL → số liệu "Lưu tạm" ở form hoàn thành lệnh (có số lô) → định mức */
  const Nh0=D.nhap?Object.assign({},D.nhap,{lines:(D.nhap.lines||[]).filter(l=>+l.sl>0)}):null,Nh=!done&&!(+D.nlTong>0)&&Nh0&&!D.nl.length&&Nh0.lines.length?Nh0:null,hs=ma=>+((itemBy(ma)||{}).heSo)||1;
  const ctDM=(S.congThuc&&S.congThuc[o.maSP])||[];
  /* lưu tạm mới ghi vài vật tư (VD chỉ tech) → các vật tư còn lại trong công thức tính theo định mức, kẻo tổng NL thiếu, hao hụt ra +16 % */
  const nhThieu=Nh&&+o.slDuKien>0?ctDM.filter(c=>!Nh.lines.some(l=>l.ma===c.ma)):[];const nlDM=!done&&!(+D.nlTong>0)&&!D.nl.length&&!Nh&&ctDM.length&&+o.slDuKien>0; /* lệnh đã hoàn thành / đã có phiếu xuất: chỉ in theo phiếu xuất thật */
  const nl=(()=>{const g={};(Nh?Nh.lines.filter(l=>(itemBy(l.ma)||{}).nhom==="Nguyên liệu").map(l=>({ma:l.ma,ten:(itemBy(l.ma)||{}).ten||"",lo:l.lo||"",kg:Math.round(l.sl*hs(l.ma)*1000)/1000})):nlDM?ctDM.filter(c=>(itemBy(c.ma)||{}).nhom==="Nguyên liệu").map(c=>({ma:c.ma,ten:(itemBy(c.ma)||{}).ten||"",lo:"",kg:Math.round(c.dm*o.slDuKien*1000)/1000})):D.nl).forEach(n=>{const k=n.ma+"|"+(n.lo||"");if(g[k])g[k].kg+=n.kg;else g[k]=Object.assign({},n)});const a=Object.values(g);return a.length?a:[null]})();if(!may.length)may.push(null);const me=(d.me||[]).filter(m=>m&&(m.ngay||m.nguoi||m.kg));if(!me.length)me.push(null);
  const tg=d.tg||{},te=bbTG(tg,bbKH(o,kh)),bd=te.bdN,ht=te.htN,KHN='<br><i style="font-size:10.5pt">(theo kế hoạch)</i>';
  /* 12/11/2026 (theo anh Ghel): hao hụt (%) = (KL thu được − tổng KL nguyên liệu cân thực tế) / KL thu được × 100.
     Tổng NL cân thực tế = tổng các phiếu xuất nguyên liệu của lệnh (tech + phụ gia + dung môi…), VD (1031 − 1021) × 100 / 1031.
     Chưa có phiếu xuất NL thì để trống. (Trước: so với KL kế hoạch → thu nhiều hơn kế hoạch ra số âm.) */
  /* 26/11/2026 (theo anh Ghel): lệnh chưa bấm Hoàn thành mà đã ghi KL từng mẻ ở mục 4 → "Khối lượng thu được" và hao hụt lấy tổng các mẻ (trước để trống) */
  const meT=(d.me||[]).reduce((s,m)=>s+(m&&m.kg!==""&&m.kg!=null?+m.kg||0:0),0);
  const khKg=+o.slDuKien||0,tu=done&&+o.slThucTe?+o.slThucTe:meT||(D.nhap&&+D.nhap.sl)||0,nlT=+D.nlTong||(Nh?Math.round((Nh.lines.reduce((a,l)=>a+l.sl*hs(l.ma),0)+nhThieu.reduce((a,c)=>a+c.dm*o.slDuKien,0))*1000)/1000:nlDM?Math.round(ctDM.reduce((a,c)=>a+(+c.dm||0),0)*o.slDuKien*1000)/1000:0),hh=tu&&khKg?tu*100/khKg-100:null /* 26/11/2026 (anh Ghel): hao hụt chỉ tính theo KL kế hoạch: KL thu được × 100 / KL kế hoạch − 100 (hụt ra số âm), VD 1002 / 1005 → −0,3 % */,L=v=>tt&&v?k1(v/tt)+" L":"",LK=v=>ttKH&&v?k1(v/ttKH)+" L":"";
  const sec=t=>`<tr class="sec"><td colspan="4">${t}</td></tr>`,n=(i,a)=>a.length>1?" ("+(i+1)+")":"";
  const qc=o.qcSX||(kh&&kh.qc)||"",nv=o.nguoiSX||[kh&&kh.pc1,kh&&kh.pc2].filter(Boolean).join(", ");
  const KL=[["Đạt - Chuyển lưu kho BTP","Dán giấy trắng"],["Đạt - Chờ phối trộn","Dán giấy vàng"],["Phối lại","Dán giấy vàng"],["Chưa đạt - Chờ xử lý","Dán giấy đỏ"]];
  pr(`${PCSS}<div class="pq">${head("BIÊN BẢN SẢN XUẤT<br>BÁN THÀNH PHẨM","Mã số: BM.06-QC-QT.03<br>Phiên bản: 02<br>Ngày hiệu lực: 02/01/2026")}
  <table style="margin-top:-1px"><colgroup><col style="width:26%"><col style="width:24%"><col style="width:25%"><col style="width:25%"></colgroup>
   ${sec("1. THÔNG TIN CHUNG")}
   <tr><td colspan="2">Tên sản phẩm: <b>${esc(sp.ten)}</b><br>Mã vật tư: <b>${esc(o.maSP||"")}</b></td><td colspan="2">Số lô SX: <b>${esc(D.lo)}</b></td></tr>
   <tr><td colspan="2">Ngày bắt đầu: <b>${dmy(bd)}</b>${te.bdG?" lúc "+esc(te.bdG):""}${tg.bdN||tg.bdG?"":KHN}</td><td colspan="2">Ngày hoàn thành: <b>${dmy(ht)}</b>${ht&&te.htG?" lúc "+esc(te.htG):""}${tg.htN||tg.htG?"":KHN}</td></tr>
   ${sec("2. NGUYÊN LIỆU THUỐC KỸ THUẬT SỬ DỤNG")}
   ${nl.map((x,i)=>`<tr><td colspan="2">Tên tech${n(i,nl)}: <b>${x?esc(x.ten||x.ma):""}</b>${x&&x.ma?`<br>Mã vật tư: <b>${esc(x.ma)}</b>`:""}</td><td>Số lô: <b>${x?esc(x.lo||""):""}</b></td><td>Số lượng: <b>${x?k1(x.kg)+" kg":""}</b>${x&&nlDM?'<br><i style="font-size:10.5pt">(theo định mức)</i>':""}</td></tr>`).join("")}
   ${sec("3. MÁY MÓC, THIẾT BỊ DÙNG SẢN XUẤT")}
   ${may.map((m,i)=>`<tr><td colspan="2">Tên thiết bị${n(i,may)}: <b>${m?esc(m.ten):""}</b></td><td colspan="2">Mã số: <b>${m?esc(m.ma):""}</b></td></tr>`).join("")}
   ${sec('4. BÁN THÀNH PHẨM <i style="font-weight:400">(ghi nhận lại chi tiết nếu lệnh SX có nhiều mẻ)</i>')}
   ${me.map(m=>`<tr><td>Ngày SX: <b>${m&&m.ngay?dmy(m.ngay):""}</b>${m&&(m.tu||m.den)?`<br>${esc(m.tu||"")} – ${esc(m.den||"")}`:""}</td><td colspan="2">Thực hiện: ${m?esc(m.nguoi||""):""}</td><td>Số lượng: <b>${m&&m.kg!==""&&m.kg!=null?k1(m.kg)+" kg":""}</b></td></tr>`).join("")}
   ${sec("5. KẾT QUẢ")}
   <tr><td>*Khối lượng theo KH:</td><td class="r"><b>${k1(khKg)}</b> kg</td><td>Thể tích: <b>${LK(khKg)}</b></td><td rowspan="2" class="c">Hao hụt (%)<br><b style="font-size:14pt">${hh===null?"":(hh>0?"+":"")+k1(hh)+" %"}</b></td></tr>
   <tr><td>*Khối lượng thu được:</td><td class="r"><b>${tu?k1(tu):""}</b> kg</td><td>Thể tích: <b>${L(tu)}</b></td></tr>
   <tr><td>Tỷ trọng thực tế (nếu có):</td><td class="r"><b>${tt?f3(tt):""}</b>${tt?" g/mL":""}</td><td colspan="2"></td></tr>
   <tr><td><b>*Kết luận:</b></td><td colspan="3"><table class="kl klb"><tr>${KL.slice(0,2).map(k=>`<td><span class="kx">${box(d.ketLuan===k[0])}</span><b>${k[0]}</b><br><i class="kd">(${k[1]})</i></td>`).join("")}</tr><tr>${KL.slice(2).map(k=>`<td><span class="kx">${box(d.ketLuan===k[0])}</span><b>${k[0]}</b><br><i class="kd">(${k[1]})</i></td>`).join("")}</tr></table>${d.ghiChu?`<div style="margin-top:4px">Ghi chú: ${esc(d.ghiChu)}</div>`:""}</td></tr>
  </table>
  ${sign([["Nhân viên phối trộn",nv],["Thủ kho",""],["Nhân viên QC",qc]])}</div>`)}

/* ---------- BM.08 ---------- */
/* Chỉ tiêu BTP theo QC-QĐ.03 "Quy định chất lượng bán thành phẩm" (cốt lõi QCVN 01-188:2018/BNNPTNT) + mẫu BM.08.
   Không gồm độ bền bảo quản (theo dõi ở sổ BM.10) và hàm lượng (phiếu kết quả hàm lượng riêng).
   [mã, tên, ĐVT, dạng áp dụng (null = mọi dạng), yêu cầu] */
const LIQ=["SL","SC","EC","OD","FS","EW","ME","SE","CS","DC","ES","PB-L"];
/* Phân bón: PB-L (lỏng) / PB-R (rắn) — chỉ tiêu hoá lý kiểm tại công ty theo QC-HD.35/37/50/51/52; hàm lượng dinh dưỡng gửi tổ chức thử nghiệm bên ngoài */
const isPB=dg=>/^PB-/.test(dg||"");
const pbOf=sp=>{const t=String((sp&&sp.ten)||""),m=String((sp&&sp.ma)||"");if(!/\bPB\b|PHÂN BÓN|^PB\./i.test(t+" "+m)&&!/^PB\./i.test(m))return "";return /RẮN|BỘT|HẠT|VIÊN|MẢNH/i.test(t)?"PB-R":"PB-L"};
const dangHL=sp=>pbOf(sp)||dangOf(sp);
const CT=[["1","Ngoại quan","-",null,"Đồng nhất, không phân lớp bất thường, không tạp chất lạ, không mùi bất thường"],
  ["pb1","Ngoại quan","-",["PB-L"],"Đồng nhất; màu đúng TCCS; không lắng cặn, không tách lớp, không vẩn đục bất thường; không có vật lạ"],
  ["pb1r","Ngoại quan","-",["PB-R"],"Màu và dạng đúng TCCS; đồng nhất; không vón cục, không chảy nước; không có tạp chất lạ"],
  ["2","pH","-",null,"Theo TCCS"],["2t","Nhiệt độ đo pH","°C",null,""],
  ["pbA","Độ ẩm","%",["PB-R"],"Theo TCCS"],
  ["pbC","Cỡ hạt (tỷ lệ hạt đạt cỡ)","%",["PB-R"],"Theo TCCS"],
  ["pbT","Độ tan (phân bón hoà tan, phân bón lá dạng rắn)","-",["PB-R"],"Tan hoàn toàn hoặc cặn không đáng kể theo TCCS; không làm tắc vòi phun"],
  ["3","Tỷ trọng (đối với dạng lỏng)","g/mL",LIQ,"Theo TCCS"],
  ["4","Độ bọt (sau 1 phút)","mL",["EC","EW","ME","SC","FS","OD","SE","SL","WP","WG"],"≤ 60 mL"],
  ["5","Độ mịn thử rây ướt (cặn trên rây 75 µm)","%",["SC","FS","WP","WG"],"≤ 2 %"],
  ["5d","Phân bố kích thước hạt (% hạt nhỏ hơn … µm)","-",["SC","FS","WP","WG"],"Theo dõi, VD: 90 % hạt < 2,5 µm; 95 % hạt < 2,5 µm"],
  ["11","Quan sát kích thước hạt (kính hiển vi)","-",[] /* 26/11/2026 (anh Ghel): bỏ khỏi phiếu — trả lại ["SC","FS","WP","WG","OD"] nếu cần */,"Theo QC-HD.45: dạng hạt, mức kết tụ, khoảng kích thước quan sát"],
  ["6","Độ thấm ướt","s",["WP","WG"],"Thấm ướt hoàn toàn trong 1 phút"],
  ["12","Tỷ suất lơ lửng","%",[] /* 26/11/2026 (anh Ghel): tạm thời chưa làm tỷ suất lơ lửng cho mọi sản phẩm — trả lại ["SC","FS","WP","WG"] khi làm lại */,"≥ 60 %"],
  ["7","Độ bền nhũ tương — độ tự nhũ ban đầu","-",["EC","EW","ME"],"Hoàn toàn"],
  ["7.1","Độ bền nhũ tương sau 0,5 h — lớp kem","mL",["EC","EW","ME"],"≤ 2 mL"],
  ["7.2","Độ bền nhũ tương sau 2 h — lớp kem (khi nghi ngờ)","mL",["EC","EW","ME"],"≤ 4 mL"],
  ["8","Độ bền pha loãng (sau 18 h)","-",["SL"],"Đồng nhất, trong suốt hoặc trắng sữa, không lắng cặn"],
  ["9","Độ bền phân tán — độ phân tán ban đầu","-",["OD","SE"],"Hoàn toàn"],
  ["9.1k","Độ bền phân tán sau 0,5 h — lớp kem / lớp dầu","mL",["OD","SE"],"≤ 2 mL"],
  ["9.1c","Độ bền phân tán sau 0,5 h — lớp cặn","mL",["OD","SE"],"≤ 0,2 mL"],
  ["17","Kích thước hạt","-",["GR"],"Tỷ lệ đường kính lớn nhất/nhỏ nhất ≤ 4; ≥ 85 % hạt trong khoảng công bố"],
  ["10","Độ bụi (lượng bụi qua rây 50 µm)","%",["GR"],"≤ 1 %"]];
/* tỷ trọng: mặc định 3 số lẻ, dấu phẩy thập phân */
const f3=x=>{const t=String(x==null?"":x).trim();if(!/^\d+([.,]\d+)?$/.test(t))return t;return Number(t.replace(",",".")).toFixed(3).replace(".",",")};
const PBC=new Set(["2","2t","3"]);
const ap=(c,dg)=>isPB(dg)?(c[3]?c[3].includes(dg):PBC.has(c[0])):(c[3]?(!dg?!c[3].every(isPB):c[3].includes(dg)):true);
const fam=(c,dg)=>isPB(dg)?(PBC.has(c[0])||!!(c[3]&&c[3].some(isPB))):!(c[3]&&c[3].every(isPB));
const PHU=new Set(["5d","11"]);
const GN=new Set([]); /* chỉ tiêu chỉ ghi nhận (TCCS không quy định) — không đánh giá Đạt/Không đạt */ /* chỉ tiêu phụ (theo dõi kích thước hạt) — in thành bảng riêng */
/* Phương pháp thử mặc định = hướng dẫn nội bộ trong 8-HƯỚNG DẪN/QC - Hướng dẫn (sửa được trên phiếu) */
const PP={"1":"QC-HD.36","2":"QC-HD.35","3":"QC-HD.37","4":"QC-HD.38","5":"QC-HD.39","6":"QC-HD.40","7":"QC-HD.41","7.1":"QC-HD.41","7.2":"QC-HD.41","8":"QC-HD.42","9":"QC-HD.43","9.1k":"QC-HD.44","9.1c":"QC-HD.44","10":"QC-HD.54","17":"QC-HD.53","11":"QC-HD.45","5d":"QC-HD.45","12":"QC-HD.46","pb1":"QC-HD.52","pb1r":"QC-HD.52","pbA":"QC-HD.51","pbC":"QC-HD.52","pbT":"QC-HD.52"};
/* Thông tin mẫu lưu kèm trong kq với khoá bắt đầu bằng "_" ; đánh giá từng chỉ tiêu "~mã"; phương pháp sửa tay "@mã" */
const HD_DANG={EC:"07",EW:"08",GR:"09",ME:"10",SC:"11",SL:"12",WP:"13",WG:"14",GB:"22",AB:"23",CS:"24",DC:"25",OD:"26",FS:"27",PA:"28",RB:"29",SP:"30",SG:"31",DP:"32",SE:"33",ZC:"34","PB-L":"50","PB-R":"50"};
const hdLM=dg=>HD_DANG[dg]?"QC-HD."+HD_DANG[dg]:"";
/* mẫu lỏng: mL, chai PET / PE-PA kín; mẫu rắn: g, túi màng PE / chai PET kín */
const lmL=dg=>LIQ.includes(dg)||!dg,lmU=dg=>lmL(dg)?"mL":"g",lmBB=dg=>lmL(dg)?["Chai PET kín","Chai PE/PA kín"]:["Túi màng PE kín","Chai PET kín"];
const HLI=[["_lmt","Lấy mẫu theo","","VD: QC-HD.12"],["_ngm","Ngày nhận mẫu","date"],["_lm","Lượng mẫu"],["_bb","Bao bì mẫu"]];
async function hlForm(ma,lo,soPhieu){let D;try{D=await api("webHLGet",S.auth,ma,lo,soPhieu||"")}catch(e){return handleErr(e)}
  const it=D.it||itemBy(D.ma)||{ten:D.ma},p=D.p,ro=!S.me.qc,kq=p?Object.assign({},p.kq):{};let dg=(p&&p.dang)||dangHL(it);
  if(!p&&D.tt&&LIQ.includes(dg))kq["3"]=f3(D.tt);
  if(!p){kq._ngm=S.today;kq._lm="500";Object.assign(kq,D.muc||{})}if(!kq._lmt)kq._lmt=hdLM(dg);
  const w=document.createElement("div");w.className="cfm";let all=false;const dis=ro?"disabled":"";let hlCu=p?p.so:"";
  /* 26/11/2026 (anh Ghel): kích thước hạt ghi "90 % hạt < 2,5 µm" — 2 ô số (% và µm), lưu thành 1 chuỗi để in */
  const pdParse=v=>{const m=/([\d.,]+)\s*%[^\d]*([\d.,]+)\s*(?:µm|um|μm)?/i.exec(String(v||""));return m?[m[1],m[2]]:["",""]};
  const pdCell=k=>{const [a,b]=pdParse(kq[k]);return `<div class="hl-pd"><input type="text" inputmode="decimal" data-pd="p" value="${esc(a)}" ${dis} placeholder="90" data-need> <span>% hạt &lt;</span> <input type="text" inputmode="decimal" data-pd="u" value="${esc(b)}" ${dis} placeholder="2,5" data-need> <span>µm</span><textarea class="hl-kq" data-k="${k}" hidden>${esc(kq[k]||"")}</textarea></div>`};
  const row1=c=>{const k=c[0],ph=PHU.has(k);return `<tr><td>${esc(c[1])}${c[2]&&c[2]!=="-"?` <span class="note">(${esc(c[2])})</span>`:""}${k==="2t"?"":`<textarea class="hl-mu" rows="1" data-m="${k}" ${dis} placeholder="${/TCCS/.test(c[4]||"")?"Mức TCCS, VD: 5,0 – 7,0":"Mức yêu cầu"}" title="Mức yêu cầu" style="display:block;width:100%;margin-top:4px;font-size:12.5px;padding:5px 8px;resize:vertical">${esc(kq["#"+k]||(/TCCS/.test(c[4]||"")?"":c[4]||""))}</textarea>`}</td><td>${k==="5d"?pdCell(k):`<textarea class="hl-kq" rows="1" data-k="${k}" data-need ${dis} placeholder="${/^(1|pb1|pb1r)$/.test(k)?"Mô tả màu sắc, dạng sản phẩm (VD: bột mịn màu trắng ngà)":"Ghi kết quả"}">${esc(kq[k]||"")}</textarea>`}</td>
    <td>${k==="2t"?"":`<input class="hl-pp" style="font-size:13px;padding-left:6px;padding-right:4px" data-p="${k}" value="${esc(kq["@"+k]||PP[k]||"")}" ${dis} placeholder="PP thử">`}</td>
    <td>${k==="2t"?"":ph?'<span class="note">Theo dõi</span>':GN.has(k)?'<span class="note">Ghi nhận</span>':`<select class="hl-dg" data-g="${k}" ${dis}><option value="">—</option>${["Đạt","Không đạt"].map(x=>`<option${kq["~"+k]===x?" selected":""}>${x}</option>`).join("")}</select>`}</td></tr>`};
  const rows=()=>{const L=CT.filter(c=>all?fam(c,dg):ap(c,dg)),a=L.filter(c=>!PHU.has(c[0])),b=L.filter(c=>PHU.has(c[0]));return a.map(row1).join("")+(b.length?`<tr><td colspan="4" style="background:var(--accent-soft);font-weight:700">Chỉ tiêu phụ — kích thước hạt (theo dõi, không dùng để kết luận)</td></tr>`+b.map(row1).join(""):"")};
  const inf=x=>`<label>${x[1]}<input id="hl${x[0]}" ${x[2]?`type="${x[2]}"`:""} value="${esc(kq[x[0]]||"")}" ${dis} placeholder="${esc(x[3]||"")}"></label>`;
  w.innerHTML=`<div class="cfm-box kh-dlg hl8"><h2>Phiếu kiểm nghiệm hoá lý BTP${p?" · "+esc(p.so):""}</h2><p class="note">${esc(it.ten)} · mã ${esc(D.ma)} · lô <b>${esc(D.lo)}</b>${D.nsx?" · NSX "+dmy(String(D.nsx).slice(0,10)):""}</p>
   <div class="two"><label>Số phiếu<input id="hlSo" value="${esc(p?p.so:D.soMoi)}" ${dis}></label><label>Ngày ra phiếu<input id="hlNgay" type="date" value="${esc(p?p.ngay:S.today)}" ${dis}></label></div>
   <label>Dạng chế phẩm <small class="note">(phân bón: PB-L lỏng, PB-R rắn)</small><input id="hlDang" value="${esc(dg)}" ${dis} placeholder="SC, EC, WP… / PB-L, PB-R" list="hlDangL"></label><datalist id="hlDangL"><option value="PB-L">Phân bón lỏng</option><option value="PB-R">Phân bón rắn</option></datalist>
   <b style="display:block;margin-top:8px">Thông tin mẫu</b>
   <div class="two">${inf(HLI[0])}${inf(HLI[1])}</div><div class="two"><label>Lượng mẫu (<span id="hlU">${lmU(dg)}</span>)<input id="hl_lm" type="number" min="0" step="any" value="${esc(/^[\d.,]+$/.test(kq._lm||"")?String(kq._lm).replace(",","."):"")}" ${dis}></label><label>Bao bì mẫu<select id="hl_bb" ${dis}></select></label></div>
   <div class="kh-bar" style="margin:8px 0"><b>Chỉ tiêu</b><label class="kh-chk"><input type="checkbox" id="hlAll"><span>Hiện tất cả chỉ tiêu (không chỉ theo dạng)</span></label></div>
   <div class="dgx hl-tb"><table><colgroup><col style="width:40%"><col style="width:30%"><col style="width:15%"><col style="width:15%"></colgroup><thead><tr><th>Chỉ tiêu · mức yêu cầu (<span id="hlCC">${isPB(dg)?"TCCS":"QC-QĐ.03"}</span>)</th><th>Kết quả</th><th>Phương pháp</th><th>Đánh giá</th></tr></thead><tbody id="hlRows">${rows()}</tbody></table></div>
   <label>Kết luận<select id="hlKL" ${dis}><option value="">— chưa kết luận —</option><option value="Đạt"${p&&p.ketLuan==="Đạt"?" selected":""}>Đạt – cho phép đóng gói</option><option value="Không đạt"${p&&p.ketLuan==="Không đạt"?" selected":""}>Không đạt – xử lý theo quy trình SP không phù hợp</option></select></label>
   <label>Nhận xét<input id="hlNX" value="${esc(p?p.nhanXet:"")}" ${dis}></label>
   <p class="note">Phiếu <b>Đạt</b> tự vào hồ sơ lô (Phiếu kiểm hoá lý: ĐÃ CÓ). Tỷ trọng ghi ở đây cũng cập nhật vào lô. Chỉ tiêu bỏ trống (không kiểm) sẽ không in.${p?" Lưu lần cuối: "+esc(p.nguoi)+" · "+esc(p.luc):""}</p>
   <div class="actions">${ro&&!p?'<span style="flex:1"></span><button class="btn" type="button" data-x="close">Đóng</button>':btn4(!ro,!!p)}</div></div>`;
  document.body.appendChild(w);
  const pdSync=()=>w.querySelectorAll("#hlRows .hl-pd").forEach(d=>{const a=d.querySelector('[data-pd="p"]').value.trim(),b=d.querySelector('[data-pd="u"]').value.trim(),t=d.querySelector(".hl-kq");if(!a&&!b&&t.value&&!pdParse(t.value)[0])return;t.value=a&&b?a+" % hạt < "+b+" µm":a?a+" %":b?"< "+b+" µm":""});
  const keep=()=>{pdSync();w.querySelectorAll("#hlRows .hl-kq").forEach(x=>{kq[x.dataset.k]=x.value});
    w.querySelectorAll("#hlRows .hl-pp").forEach(x=>{const k=x.dataset.p,v=x.value.trim();kq["@"+k]=v&&v!==(PP[k]||"")?v:(v?"":"-")});
    w.querySelectorAll("#hlRows .hl-mu").forEach(x=>{const k=x.dataset.m,c=CT.find(y=>y[0]===k),v=x.value.trim();kq["#"+k]=v&&v!==(c[4]||"")?v:""});w.querySelectorAll("#hlRows .hl-dg").forEach(x=>{kq["~"+x.dataset.g]=x.value});HLI.forEach(x=>{kq[x[0]]=$("hl"+x[0]).value.trim()})};
  const grow=()=>w.querySelectorAll("#hlRows .hl-kq,#hlRows .hl-mu").forEach(t=>{const mu=t.classList.contains("hl-mu"),f=()=>{t.style.height="auto";t.style.height=Math.max(mu?30:38,t.scrollHeight+2)+"px"};t.addEventListener("input",f);f()});
  grow();$("hlAll").onchange=e=>{keep();all=e.target.checked;$("hlRows").innerHTML=rows();grow()};
  const bbOpt=()=>{const L=lmBB(dg),cur=kq._bb&&L.includes(kq._bb)?kq._bb:L[0];$("hl_bb").innerHTML=L.map(x=>`<option${x===cur?" selected":""}>${x}</option>`).join("");$("hlU").textContent=lmU(dg)};bbOpt();
  $("hlDang").oninput=()=>{keep();const o=hdLM(dg);dg=$("hlDang").value.trim().toUpperCase();if(!kq._lmt||kq._lmt===o){kq._lmt=hdLM(dg);$("hl_lmt").value=kq._lmt};bbOpt();$("hlCC").textContent=isPB(dg)?"TCCS":"QC-QĐ.03";$("hlRows").innerHTML=rows();grow()};
  w.onclick=e=>{if(e.target===w)w.remove()};
  const getD=()=>{if(!ro)keep();const d={so:$("hlSo").value.trim(),soCu:hlCu,ma:D.ma,lo:D.lo,ngay:$("hlNgay").value,dang:$("hlDang").value.trim().toUpperCase(),kq,ketLuan:$("hlKL").value,nhanXet:$("hlNX").value.trim(),nguoi:p?p.nguoi:S.me.ten};
    if(!all)CT.forEach(c=>{if(!ap(c,d.dang)){delete kq[c[0]];delete kq["~"+c[0]];delete kq["@"+c[0]];delete kq["#"+c[0]]}}); /* bỏ chỉ tiêu không thuộc dạng (VD: SL không có kích thước hạt) */
    return d};
  btnWire(w,{canW:!ro,saved:!!p,dirty:false},async()=>{const d=getD(),kd=CT.filter(c=>String(kq[c[0]]||"").trim()&&kq["~"+c[0]]==="Không đạt").map(c=>c[1]);
    if(d.ketLuan==="Đạt"&&kd.length&&!confirm("Có chỉ tiêu đánh giá Không đạt ("+kd.join("; ")+") nhưng kết luận Đạt. Vẫn lưu?"))return false;
    await api("webHLSave",S.auth,d);hlCu=d.so;Promise.resolve().then(refresh).catch(()=>{})},()=>hlPrint(it,D,getD()))}
function hlPrint(it,D,d){const dg=d.dang,kq=d.kq||{},v=k=>String(kq[k]||"").trim(),dd=k=>v(k)?dmy(v(k)):"";
  const pp=k=>{const m=v("@"+k);return m==="-"?"":(m||PP[k]||"")};
  const R=[],P=[];CT.forEach(c=>{const k=c[0];if(k==="2t")return;let val=k==="3"?f3(v(k)):k==="2"&&/^\d+([.,]\d+)?$/.test(v(k))?Number(v(k).replace(",",".")).toFixed(1).replace(".",","):k==="12"&&/^\d+([.,]\d+)?$/.test(v(k))?Number(v(k).replace(",",".")).toFixed(1).replace(".",","):v(k);if(val&&!ap(c,dg)&&!v("~"+k)&&PHU.has(k))return;if(k==="2"&&val&&v("2t"))val+=" (ở "+v("2t")+" °C)";if(!val)return;(PHU.has(k)?P:R).push([c[1],c[2],v("#"+k)||c[4]||"",val,pp(k),PHU.has(k)?"Theo dõi":GN.has(k)?"Ghi nhận":v("~"+k)])});
  const tb=(L,empty)=>`<table class="kq"><colgroup><col style="width:5%"><col style="width:22%"><col style="width:6%"><col style="width:23%"><col style="width:24%"><col style="width:11%"><col style="width:9%"></colgroup><thead><tr><th>STT</th><th>Chỉ tiêu</th><th>ĐVT</th><th>Mức yêu cầu</th><th>Kết quả</th><th>Phương pháp thử</th><th>Đánh giá</th></tr></thead><tbody>${L.length?L.map((r,i)=>`<tr><td class="c">${i+1}</td><td>${esc(r[0])}</td><td class="c">${esc(r[1])}</td><td class="sm">${esc(r[2])}</td><td class="c" style="white-space:pre-wrap">${esc(r[3])}</td><td class="c">${esc(r[4])}</td><td class="c">${esc(r[5])}</td></tr>`).join(""):`<tr><td colspan="7" class="c"><i>${empty}</i></td></tr>`}</tbody></table>`;
  const sec=t=>`<tr class="sec"><td colspan="4">${t}</td></tr>`;
  pr(`${PCSS}<style>.pq{font-size:11.5pt;line-height:1.28}.pq p{margin:5px 0}.pq td,.pq th{padding:4px 7px}.pq .kq td,.pq .kq th{font-size:10.5pt;padding:3px 4px;line-height:1.25}.pq .sgw{flex:1 0 26mm;display:flex;margin-top:10px}.pq .sgw .sc{flex:1;text-align:center}.pq .sgw .dt{margin-bottom:3px}.pq .kq .sm{font-size:9.5pt}.pq .tin .lb{background:#fafafa}.pq.dense{font-size:10.5pt;line-height:1.18}.pq.dense td,.pq.dense th{padding:2px 5px}.pq.dense .kq td,.pq.dense .kq th{font-size:9.5pt;padding:2px 3px;line-height:1.15}.pq.dense .hd .lg img{height:17mm}.pq.dense p{margin:3px 0}.pq.hlp{display:flex;flex-direction:column;box-sizing:border-box;min-height:272mm;padding-bottom:15mm}@media print{.pq.hlp .ft{position:fixed;left:0;right:0;bottom:0;background:#fff}}.pq.hlp>table,.pq.hlp>p{flex:none}.pq .ft{font-size:8pt;font-style:italic;line-height:1.25;margin-top:auto;border-top:1px solid #000;padding-top:4px}.pq .ft div{margin:1px 0}</style>
  <div class="pq hlp${R.length+P.length>=8?" dense":""}">${head("PHIẾU KIỂM NGHIỆM<br>HÓA LÝ BÁN THÀNH PHẨM","Mã hiệu: BM.08-QC-QT.03<br>Lần ban hành: 02<br>Ngày ban hành: 02/01/2026<br>Trang: 1/1")}
  <p style="text-align:right;margin:4px 0">Số phiếu: <b>${esc(d.so)}</b></p>
  <table class="tin"><colgroup><col style="width:17%"><col style="width:35%"><col style="width:16%"><col style="width:32%"></colgroup>
   ${sec("1. THÔNG TIN MẪU")}
   <tr><td class="lb">Tên sản phẩm</td><td><b>${esc(it.ten)}</b></td><td class="lb">Mã vật tư</td><td><b>${esc(D.ma||it.ma||"")}</b></td></tr>
   ${(()=>{const sp=itemBy(D.ma)||it,h=(sp&&sp.hamLuong)||(window.hlGoiY?hlGoiY(sp):"");return h?`<tr><td class="lb">Hàm lượng ĐK</td><td colspan="3"><b>${esc(h)}</b></td></tr>`:""})()}
   <tr><td class="lb">Số lô SX</td><td><b>${esc(D.lo)}</b></td><td class="lb">Ngày SX</td><td><b>${D.nsx?dmy(String(D.nsx).slice(0,10)):""}</b></td></tr>
   <tr><td class="lb">${isPB(dg)?"Dạng phân bón":"Dạng chế phẩm"}</td><td><b>${esc(isPB(dg)?(dg==="PB-L"?"Phân bón dạng lỏng":"Phân bón dạng rắn"):dg)}</b></td><td class="lb">Lấy mẫu theo</td><td><b>${esc(v("_lmt"))}</b></td></tr>
   <tr><td class="lb">Ngày nhận mẫu</td><td><b>${dd("_ngm")}</b></td><td class="lb">Lượng mẫu</td><td>${v("_lm")?`<b>${esc(/^[\d.,]+$/.test(v("_lm"))?v("_lm").replace(".",",")+" "+lmU(dg):v("_lm"))}</b>`:""}${v("_bb")?" – "+esc(v("_bb").charAt(0).toLowerCase()+v("_bb").slice(1)):""}</td></tr>
  </table>
  <p style="margin:8px 0 2px"><b>2. KẾT QUẢ KIỂM NGHIỆM</b></p><p style="margin:0 0 4px;font-size:10.5pt"><i>${isPB(dg)?"Căn cứ mức yêu cầu: Tiêu chuẩn cơ sở (TCCS) / hồ sơ công bố hợp quy của sản phẩm; QCVN 106:2025/BNNMT – Quy chuẩn kỹ thuật quốc gia về chất lượng phân bón. Hàm lượng các chất dinh dưỡng do tổ chức thử nghiệm bên ngoài thực hiện (phiếu kết quả riêng).":"Căn cứ mức yêu cầu: Tiêu chuẩn cơ sở (TCCS) của sản phẩm; QC-QĐ.03 – Quy định chất lượng bán thành phẩm; QCVN 01-188:2018/BNNPTNT – Quy chuẩn kỹ thuật quốc gia về chất lượng thuốc bảo vệ thực vật."}</i></p>
  ${tb(R,"Chưa ghi kết quả chỉ tiêu nào")}
  ${P.length?`<p style="margin:8px 0 4px"><b>Chỉ tiêu phụ — kích thước hạt</b> <i>(theo dõi, không dùng để kết luận)</i></p>${tb(P,"")}`:""}
  <p style="margin:8px 0 2px"><b>3. KẾT LUẬN:</b>&nbsp;&nbsp; ${box(d.ketLuan==="Đạt")} Đạt – cho phép đóng gói &nbsp;&nbsp;&nbsp; ${box(d.ketLuan==="Không đạt")} Không đạt – xử lý theo quy trình sản phẩm không phù hợp</p>
  <p style="margin:4px 0"><b>Nhận xét:</b> ${esc(d.nhanXet||"")}</p>
  <div class="sgw"><div class="sc"><div class="dt">&nbsp;</div><b>Người kiểm nghiệm</b><br><i>(Ký và ghi rõ họ tên)</i></div><div class="sc"><div class="dt"><i>${(()=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(d.ngay||"");return m?`${(d.ngay||"")<"2025-07-01"?"Long An":"Tây Ninh"}, ngày ${m[3]} tháng ${m[2]} năm ${m[1]}`:"Tây Ninh, ngày ...... tháng ...... năm .........."})()}</i></div><b>Trưởng phòng QA/QC</b><br><i>(Phê duyệt – ký và ghi rõ họ tên)</i></div></div>
  <div class="ft"><div>- Kết quả chỉ có giá trị đối với mẫu thử của lô nêu trên. Không trích sao một phần phiếu khi chưa có sự đồng ý của phòng QA/QC.</div>
   <div>- Phiếu kiểm soát chất lượng nội bộ theo ISO 9001:2015, làm căn cứ cho phép chuyển công đoạn. Phòng thử nghiệm của công ty chưa được công nhận ISO/IEC 17025; phiếu không thay thế kết quả của tổ chức thử nghiệm được chỉ định / công nhận.</div>
   <div>- Phương pháp thử theo các hướng dẫn nội bộ QC-HD hiện hành; thiết bị đo được kiểm tra, hiệu chuẩn theo kế hoạch của công ty.</div></div>`)}

/* ---------- BM.02-QC-QT.03 Định mức phối liệu – Phiếu hướng dẫn phối liệu (in từ lệnh phối trộn) ----------
   Trang 1: thông tin chung + phần Kế toán kho (định mức, tồn, %w/w). Trang 2: phần Sản xuất (trình tự nạp liệu, kết quả, chữ ký).
   Số liệu lấy từ lệnh và công thức; các bước thao tác do người lập ghi (nhớ theo từng sản phẩm trên máy này). */
/* Mẫu in theo sản phẩm (28/12/2026, anh Ghel gửi file lệnh BE-AMUSA 810WP làm mẫu): số mẻ, Bảng A (thời gian + thông số máy Jet Mill),
   thứ tự in ở phần kế toán kho, thứ tự nạp liệu ở phần xưởng, bước chuẩn bị. KHÔNG ghi số liệu sản xuất vào mã nguồn:
   Quản lý ghi trong hộp in rồi tick "Lưu làm mẫu" — mẫu nằm trong số liệu Sổ Kho (trang DinhMucPL, dòng MAU:<mã SP>), lệnh sau của sản phẩm đó tự lấy lại. */
const PL_BA={ten:"Thời gian làm việc Máy Jet Mill",tg:["Cân liệu","Đổ liệu","Trộn trước","Nghiền","Trộn sau nghiền","Xả liệu"],may:["Tốc độ phân ly","Tốc độ nạp liệu","Tốc độ"]};
const plXep=(L,ks)=>{if(!ks||!ks.length)return L.slice();const vt=x=>{const i=ks.indexOf(x.ma);return i<0?999:i};return L.map((x,i)=>[x,i]).sort((a,b)=>vt(a[0])-vt(b[0])||a[1]-b[1]).map(a=>a[0])};
window.pl02Dlg=async function(o){const sp=itemBy(o.maSP)||{ten:o.tenSP||o.maSP},liq=!!(+o.tyTrong>0)&&!(typeof isRan==="function"&&isRan(sp));
  if(o.trangThai==="Hoàn thành"&&!S.odMoves){try{S.odMoves=await api("getOrderMoves",S.auth,o.so)}catch(e){return handleErr(e)}}
  const mv=(S.odMoves||[]).filter(m=>m.loai==="Xuất"),ct=(S.congThuc[o.maSP]||[]).filter(l=>itemBy(l.ma));
  /* số trên phiếu cho xưởng (theo mẫu Excel BM.02): KHÔNG tách hàng nghìn (1001,56), dấu phẩy thập phân; kg 1 số lẻ (1100,0 — số lẻ hơn thì 2: 0,05); %w/w 2 số lẻ; lít 1 số lẻ; tỷ trọng 3 số lẻ */
  const f2=n=>{if(n===""||n===null||n===undefined||!isFinite(+n))return"";const v=Math.round(+n*100)/100;return (Math.round(v*10)===v*10||Math.abs(Math.round(v*10)-v*10)<1e-9?v.toFixed(1):v.toFixed(2)).replace(".",",")},p2=n=>(Math.round(+n*100)/100).toFixed(2).replace(".",","),f1=n=>(Math.round(+n*10)/10).toFixed(1).replace(".",",");
  /* dòng nguyên liệu: lệnh đã hoàn thành → theo phiếu xuất thật (gộp theo mã + lô); đang SX → theo công thức × khối lượng dự kiến */
  let L;if(mv.length){const G={};mv.forEach(m=>{const k=m.ma+"|"+(m.lo||"");(G[k]=G[k]||{ma:m.ma,lo:m.lo||"",tt:0,dk:null});G[k].tt+=+m.kg||0;if(m.tonSau!==null&&m.tonSau!==undefined)G[k].dk=(+m.tonSau)+(+m.kg||0)});
      L=Object.values(G).map(x=>{const c=ct.find(l=>l.ma===x.ma),it=itemBy(x.ma)||{ten:x.ma,heSo:1};return Object.assign(x,{it,lt:c?c.dm*(+o.slDuKien||0)*(it.heSo||1):x.tt})})}
  else L=ct.map(l=>{const it=itemBy(l.ma),od=(S.odLines||[]).find(x=>x.ma===l.ma);return {ma:l.ma,it,lo:it.theoLo?(od&&od.lo)||"":"",lt:l.dm*(+o.slDuKien||0)*(it.heSo||1),tt:"",dk:S.bal[l.ma]?S.bal[l.ma].ton:null}});
  if(!L.length){toast("Sản phẩm chưa có công thức phối trộn — khai công thức rồi in lệnh.");return}
  /* 28/12/2026 (anh Ghel): định mức từ 1 kg trở lên làm tròn 1 số lẻ (dưới 1 kg giữ số lẻ nhỏ); tổng cộng = cộng các dòng đã làm tròn, như file Excel */
  const chia=typeof dmChia==="function"?dmChia:(V=>V.map(v=>Math.round(v*10)/10));chia(L.map(x=>+x.lt||0),L.map(x=>x.ma)).forEach((v,i)=>{L[i].lt=v}); /* làm tròn 1 số lẻ, tổng giữ đúng — theo thứ tự công thức, giống màn hình lệnh */
  const tong=Math.round(L.reduce((a,x)=>a+(+x.lt||0),0)*1000)/1000,lit=liq?tong/(+o.tyTrong):0;
  const lotTxt=x=>{if(!x.lo)return"";const l=(S.lots[x.ma]||[]).find(y=>y.lo===x.lo);return `${l&&l.nsx?"<br>NSX: "+dmy(l.nsx):""}<br>SL: ${esc(x.lo)}`};
  const K="bm02:"+o.maSP;let mem={};try{mem=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
  /* phần đã lưu của lệnh này (khách hàng, hàm lượng, số lô, NSX, KL ĐK, các bước) */
  let sv=null;try{sv=await api("webPLGet",S.auth,o.so)}catch(e){}const SD=(sv&&sv.d)||null,dkK=x=>x.ma+"|"+(x.lo||"");
  /* MAU: mẫu của sản phẩm (nếu Quản lý đã lưu); phần đã lưu riêng của lệnh này (SD) được ưu tiên hơn mẫu */
  const MAU=(sv&&sv.mau)||null,G0=SD&&(SD.me||SD.tt||SD.ba)?SD:(MAU||{}),laWP=/\d\s*WP\b/i.test(sp.ten||""),laEC=/\d\s*EC\b/i.test(sp.ten||""),MOI=laWP||laEC; /* MOI: dạng đã có mẫu in riêng theo file Excel của anh Ghel (WP 28/12, EC 30/12/2026) */
  if(MAU){if(!mem.b1&&MAU.b1)mem.b1=MAU.b1;if(!mem.buoc&&MAU.buoc)mem.buoc=MAU.buoc}
  const me0=Math.max(1,Math.round(+(G0.me||1))||1),ba0=G0.ba||{},coBA=G0.ba?Object.keys(ba0).length>0:laWP; /* hàng WP chạy máy Jet Mill: mặc định có Bảng A */
  L=plXep(L,G0.tt);const napI=(()=>{const N=plXep(L,G0.nap);return L.map(x=>N.indexOf(x)+1)})();
  if(SD){if(SD.b1)mem.b1=SD.b1;if(SD.buoc!==undefined&&SD.buoc!=="")mem.buoc=SD.buoc;L.forEach(x=>{const v=(SD.dk||{})[dkK(x)];if(v!==undefined)x.dk=v===""?null:+v})}
  const w=document.createElement("div");w.className="cfm";
  w.innerHTML=`<div class="cfm-box kh-dlg"><h2>In định mức phối liệu — BM.02-QC-QT.03</h2>
   <p class="note">Lệnh <b>${esc(o.so)}</b> · ${esc(sp.ten)} · ${f2(tong)} kg${liq?" ≈ "+f1(lit)+" lít":""}. Nguyên liệu và khối lượng lấy từ ${mv.length?"phiếu xuất của lệnh":"công thức × khối lượng dự kiến"}; phần dưới đây ghi thêm cho bản in.</p>
   <div class="two"><label>Khách hàng<input data-opt id="plKH" value="${esc((SD&&SD.kh)||o.khachHang||"Công ty CP BVTV Asata Hoa Kỳ")}"></label><label>Hàm lượng đăng ký<input data-opt id="plHL" value="${esc((SD&&SD.hl)||sp.hamLuong||(typeof hlGoiY==="function"?hlGoiY(sp):"")||"")}"></label></div>
   <div class="two"><label>Số lô SX in trên phiếu<input data-opt id="plLo" value="${esc((SD&&SD.lo)||(typeof gcLo==="function"&&gcLo(o))||o.so)}"></label><label${MOI?" hidden":""}>NSX<input type="date" data-opt id="plNsx" value="${esc((SD&&SD.nsx)||(typeof gcNsx==="function"&&gcNsx(o))||o.ngay||"")}"></label></div>
   <div class="dgx" style="margin:8px 0"><table style="table-layout:fixed;width:100%"><thead><tr><th style="width:52px">Thứ tự in</th><th>Nguyên liệu</th><th style="width:74px;text-align:right">KL SX (kg)</th><th style="width:104px">KL ĐK — PM (kg)</th><th style="width:56px">Thứ tự nạp</th></tr></thead><tbody>${L.map((x,i)=>`<tr><td><input data-tt="${i}" type="number" min="1" max="99" step="1" inputmode="numeric" value="${i+1}" style="width:100%;box-sizing:border-box;text-align:center" data-opt></td><td><b>${esc(x.ma)}</b> · ${esc(x.it.ten)}${x.lo?` <small>· lô ${esc(x.lo)}</small>`:""}</td><td style="text-align:right">${f2(x.lt)}</td><td><input data-dk="${i}" inputmode="decimal" value="${x.dk===null?"":f2(x.dk)}" style="width:100%;min-width:0;box-sizing:border-box;text-align:right" placeholder="ghi tay" data-opt></td><td><input data-nap="${i}" type="number" min="1" max="99" step="1" inputmode="numeric" value="${napI[i]}" style="width:100%;box-sizing:border-box;text-align:center" data-opt></td></tr>`).join("")}</tbody></table></div>
   <p class="note" style="margin:-2px 0 8px"><b>Thứ tự in</b>: thứ tự dòng ở bảng xuất vật tư (phần kế toán kho). <b>Thứ tự nạp</b>: thứ tự đổ liệu ở phần hướng dẫn cho xưởng.</p>
   <p class="note" style="margin:-2px 0 8px">Cột <b>KL ĐK — PM</b> lấy sẵn tồn theo phần mềm, sửa được; số nhập ở đây chỉ dùng cho bản in (bấm Lưu để giữ lại cho lần mở sau), không đổi tồn kho. Nhập số không tách hàng nghìn, dấu phẩy cho số lẻ (VD 4481,08).</p>
   <div class="two"><label>Số mẻ <small class="note">(phần cho xưởng in khối lượng của 1 mẻ)</small><input data-opt id="plMe" type="number" min="1" max="20" step="1" inputmode="numeric" value="${me0}"></label>
    <label style="display:flex;flex-direction:row;align-items:center;gap:8px;align-self:end"><input type="checkbox" id="plCoBA" ${coBA?"checked":""} style="width:20px;height:20px;flex:none"><span>In Bảng A (máy Jet Mill: thời gian, tốc độ phân ly…)</span></label></div>
   <div class="dgx" id="plBA" style="margin:8px 0" ${coBA?"":"hidden"}><table style="table-layout:fixed;width:100%"><thead><tr><th colspan="3">BẢNG A — ${esc(PL_BA.ten)} · Thông số máy <small class="note">(ô nào để trống thì xưởng ghi tay)</small></th></tr></thead><tbody>${[0,1,2].map(r=>`<tr>${[PL_BA.tg[r],PL_BA.tg[r+3],PL_BA.may[r]].map(n=>`<td style="width:33%;vertical-align:top"><div style="font-size:13px;margin-bottom:3px">${esc(n)}</div><input data-ba="${esc(n)}" data-opt value="${esc(ba0[n]||"")}" style="display:block;width:100%;min-width:0;box-sizing:border-box"></td>`).join("")}</tr>`).join("")}</tbody></table></div>
   <label>Bước 1 — chuẩn bị<input data-opt id="plB1" value="${esc(mem.b1||"Kiểm tra thiết bị trước khi phối liệu")}" placeholder="VD: Kiểm tra thiết bị: ống sục khí, chuẩn bị tank IBC"></label>
   <label>Thao tác khi nạp liệu <small class="note">— mỗi dòng một bước, in sau danh sách nguyên liệu. Muốn chen bước vào giữa: ghi số thứ tự nạp và dấu hai chấm ở đầu dòng, VD <b>5: Khuấy đến khi tan hoàn toàn</b> = in ngay sau nguyên liệu nạp thứ 5</small><textarea data-opt id="plBuoc" rows="3" placeholder="VD: 5: Khuấy 25 – 35 Hz đến khi tan hoàn toàn">${esc(mem.buoc||"")}</textarea></label>
   <p class="note" style="margin:4px 0 0">Bấm <b>Lưu</b> để giữ toàn bộ phần ghi ở đây theo lệnh này; lệnh mới của cùng sản phẩm tự lấy lại hai ô bước thao tác lần trước (trên máy đang dùng).</p>
   ${S.me&&S.me.vaiTro==="Quản lý"?`<label style="display:flex;flex-direction:row;align-items:center;gap:8px;margin:8px 0 0"><input type="checkbox" id="plMau" style="width:20px;height:20px;flex:none"><span>Lưu làm mẫu cho các lệnh sau của <b>${esc(sp.ten||o.maSP)}</b> <small class="note">(số mẻ, Bảng A, thứ tự in, thứ tự nạp, hai ô bước thao tác)${MAU?" — sản phẩm này đã có mẫu, tick để ghi đè":""}</small></span></label>`:""}
   <div class="actions"><span class="note" id="plSv" style="flex:1;margin:0">${SD?"Đã lưu "+esc(sv.nguoi||"")+(sv.luc?" · "+esc(String(sv.luc)):""):MAU?"Lấy theo mẫu của sản phẩm — chưa lưu cho lệnh này":"Chưa lưu"}</span><button class="btn" type="button" data-x="close">Đóng</button><button class="btn" type="button" data-x="xls">Xuất Excel</button>${can.phieu()?'<button class="btn" type="button" data-x="save">Lưu</button>':""}<button class="btn primary" type="button" data-x="in">${can.phieu()?"Lưu và in":"In"}</button></div></div>`;
  document.body.appendChild(w);w.querySelector('[data-x="close"]').onclick=()=>w.remove();
  w.querySelector("#plCoBA").onchange=e=>{w.querySelector("#plBA").hidden=!e.target.checked};
  /* đọc thứ tự in / thứ tự nạp (số nhỏ trước; trùng số thì giữ thứ tự đang có), Bảng A */
  const thuTu=at=>L.map((x,i)=>[x,+((w.querySelector(`[${at}="${i}"]`)||{}).value)||999,i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(a=>a[0]);
  const docBA=()=>{const ba={};if(w.querySelector("#plCoBA").checked)w.querySelectorAll("[data-ba]").forEach(x=>{ba[x.dataset.ba]=x.value.trim()});return ba};
  const rdDK=()=>w.querySelectorAll("[data-dk]").forEach(x=>{const v=x.value.trim().replace(/\s/g,""),n=v===""?null:+(/,/.test(v)?v.replace(/\./g,"").replace(",","."):v);L[+x.dataset.dk].dk=n===null||!isFinite(n)?null:n});
  const luu=async()=>{rdDK();const g=id=>w.querySelector("#"+id).value.trim(),dk={};L.forEach(x=>{dk[dkK(x)]=x.dk===null?"":x.dk});
    const cm=w.querySelector("#plMau");
    const r=await api("webPLSave",S.auth,o.so,{kh:g("plKH"),hl:g("plHL"),lo:g("plLo"),nsx:g("plNsx"),b1:g("plB1"),buoc:g("plBuoc"),dk,me:g("plMe"),ba:docBA(),coBA:w.querySelector("#plCoBA").checked,tt:thuTu("data-tt").map(x=>x.ma),nap:thuTu("data-nap").map(x=>x.ma),luuMau:!!(cm&&cm.checked)});w.querySelector("#plSv").textContent="Đã lưu "+(r.nguoi||"")+" · vừa xong";return r};
  if(w.querySelector('[data-x="save"]'))w.querySelector('[data-x="save"]').onclick=async e=>{e.target.disabled=true;try{await luu();toast("Đã lưu")}catch(err){handleErr(err)}finally{e.target.disabled=false}};
  /* 30/12/2026 (anh Ghel): xuất BM.02 ra file Excel để lưu — bố cục 10 cột A–J như file mẫu của anh, có công thức (tổng, %, lít); không tự lưu gì lên phần mềm */
  w.querySelector('[data-x="xls"]').onclick=async e=>{const bt=e.currentTarget;bt.disabled=true;try{rdDK();
    const E=window.ExcelJS||await new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="https:/"+"/cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js";sc.onload=()=>res(window.ExcelJS);sc.onerror=()=>rej(new Error("Không tải được thư viện xuất Excel. Kiểm tra mạng rồi thử lại."));document.head.appendChild(sc)});
    const g=id=>w.querySelector("#"+id).value.trim(),b1=g("plB1")||"Kiểm tra thiết bị trước khi phối liệu",buoc=g("plBuoc").split(/\n+/).map(x=>x.trim()).filter(Boolean);
    const soMe=Math.min(20,Math.max(1,Math.round(+g("plMe"))||1)),bv=docBA(),coA=w.querySelector("#plCoBA").checked;
    const Lp=thuTu("data-tt"),LN=thuTu("data-nap"),ME={};chia(L.map(x=>x.lt/soMe),L.map(x=>x.ma)).forEach((v,i)=>{ME[dkK(L[i])]=v});
    const hc=x=>x.it&&x.it.nhom==="Nguyên liệu",kho=x=>{if(!x.it)return"";if(x.it.chuHang&&x.it.chuHang!=="Asata")return "\n(Kho "+x.it.chuHang+")";if(!hc(x))return"";const k=String(x.it.kho||"Kho nguyên liệu tech").trim();return k?"\n("+k+")":""};
    const hl=x=>{if(!tong||!hc(x))return null;const m=String(x.it.ten||"").match(/(\d+(?:[.,]\d+)?)\s*%/);if(!m)return null;const v=(+x.lt/tong*100)*(+m[1].replace(",","."))/100*10*(liq?+o.tyTrong:1);return isFinite(v)&&v>0?Math.round(v*10)/10:null};
    const nf=v=>{const a=Math.abs(+v||0);return a&&a<0.05?"0.000":Math.abs(Math.round(a*10)-a*10)<1e-9?"0.0":"0.00"};
    const wb=new E.Workbook(),ws=wb.addWorksheet("BM.02",{pageSetup:{paperSize:9,orientation:"portrait",fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,margins:{left:0.2,right:0.2,top:0.4,bottom:0.4,header:0.2,footer:0.2}}});
    ws.columns=(laWP?[3.9,15.6,18,7.7,9.2,9.2,8.8,11.4,11.1,9.9]:[4,14.3,19.7,9.4,9.4,9.4,9.4,9.4,10.3,9.3]).map(x=>({width:x}));
    const F={name:"Times New Roman",size:13},TH={style:"thin"},BD={top:TH,left:TH,bottom:TH,right:TH},CL=n=>"ABCDEFGHIJ"[n-1];
    /* put: ghi 1 ô (gộp từ cột c1 tới c2, từ dòng r tới r2), kẻ khung, chữ Times 13 */
    const put=(r,c1,c2,v,q)=>{q=q||{};const r2=q.r2||r;if(c2>c1||r2>r)ws.mergeCells(r,c1,r2,c2);for(let i=r;i<=r2;i++)for(let c=c1;c<=c2;c++){const cl=ws.getCell(i,c);cl.font=Object.assign({},F,q.b?{bold:true}:{},q.i?{italic:true}:{},q.sz?{size:q.sz}:{});if(q.bd!==false)cl.border=BD;cl.alignment={vertical:"middle",horizontal:q.al||"left",wrapText:!q.nw};if(q.fmt)cl.numFmt=q.fmt}
      if(v!==undefined&&v!==null&&v!=="")ws.getCell(r,c1).value=v;if(q.h)ws.getRow(r).height=q.h};
    /* logo công ty ở ô góc trái trên (A–B, 3 dòng), giữ đúng tỷ lệ ảnh */
    let lg=null;try{const im=document.querySelector(".brand img");if(im&&im.naturalWidth){const cv=document.createElement("canvas");cv.width=im.naturalWidth;cv.height=im.naturalHeight;cv.getContext("2d").drawImage(im,0,0);lg={id:wb.addImage({base64:cv.toDataURL("image/png"),extension:"png"}),k:im.naturalWidth/im.naturalHeight}}}catch(e){lg=null}
    const oW=((laWP?3.9+15.6:4+14.3)*7+10),oH=54*96/72;
    const dau=r=>{put(r,1,2,"",{r2:r+2});if(lg){let h=oH-10,wd=h*lg.k;if(wd>oW-10){wd=oW-10;h=wd/lg.k}ws.addImage(lg.id,{tl:{col:0,row:r-1},ext:{width:wd,height:h},editAs:"oneCell"});const im=ws.getImages().slice(-1)[0];if(im&&im.range&&im.range.tl){im.range.tl.nativeColOff=Math.round((oW-wd)/2*9525);im.range.tl.nativeRowOff=Math.round((oH-h)/2*9525)}}put(r,3,8,"ĐỊNH MỨC PHỐI LIỆU - PHIẾU HƯỚNG DẪN PHỐI LIỆU",{r2:r+2,b:1,al:"center"});["Mã số: BM.02-QC-QT.03","Phiên bản: 02","Ngày hiệu lực: 02/01/2026"].forEach((t,i)=>put(r+i,9,10,t,{sz:9,nw:1,h:18}))};
    const tenIn=String(sp.ten||"").replace(/^BTP\s+/i,"");let r=1;dau(r);r=4;
    put(r,1,10,"I.Thông tin chung",{b:1,bd:false,h:21});r++;
    put(r,1,1,1,{al:"center"});put(r,2,3,"Khách hàng",{b:1,al:"center"});put(r,4,10,g("plKH"),{b:1,al:"center",h:21});r++;
    put(r,1,1,2,{al:"center"});put(r,2,3,"Tên sản phẩm",{b:1,al:"center"});put(r,4,10,tenIn,{b:1,al:"center",sz:16,h:26});r++;
    put(r,1,1,3,{al:"center"});put(r,2,3,laEC?"Hoạt chất - hàm lượng":"Hàm lượng đăng ký",{al:"center"});put(r,4,10,g("plHL"),{i:1,al:"center",h:21});r++;
    const rYC=r;put(r,1,1,4,{al:"center"});put(r,2,3,"Yêu cầu SX",{al:"center"});put(r,4,5,"",{al:"center",fmt:"0.0"});put(r,6,10,liq?"Lít":"kg",{h:21});r++;
    put(r,1,10,"II. Phần dành cho Bộ phận Kế toán kho: (Xuất vật tư, nguyên liệu)",{b:1,bd:false,h:21});r++;
    put(r,1,3,"Số lô SX",{b:1,al:"center"});put(r,4,6,g("plLo")||o.so,{b:1,al:"center"});put(r,7,8,"Ngày ra lệnh",{b:1,al:"center"});put(r,9,10,dmy(o.ngay),{b:1,al:"center",h:21});r++;
    const rSL=r;put(r,1,3,liq?"Số lượng (L)":"Số lượng (kg)",{b:1,al:"center"});put(r,4,6,"",{b:1,al:"center",fmt:"0.0"});put(r,7,8,liq?"Tỷ trọng":"",{b:1,al:"center"});put(r,9,10,liq?+o.tyTrong:"",{b:1,al:"center",fmt:"0.000",h:21});r+=2;
    put(r,1,1,"Stt",{r2:r+1,b:1,al:"center"});put(r,2,2,laEC?"Mã NVL/ Số lô":laWP?"Mã nguyên liệu":"Mã NVL/SL",{r2:r+1,b:1,al:"center"});put(r,3,3,"Tên nguyên liệu",{r2:r+1,b:1,al:"center"});put(r,4,5,"KL SX (kg)",{b:1,al:"center"});put(r,6,7,"KL ĐK (kg)",{b:1,al:"center"});
    put(r,8,8,"KL CK\n(kg)",{r2:r+1,b:1,al:"center"});put(r,9,9,laEC?"KLĐM\n(%)":"%w/w",{r2:r+1,b:1,al:"center"});put(r,10,10,"Hàm lượng\n("+(liq?"g/l":"g/kg")+")",{r2:r+1,b:1,al:"center"});ws.getRow(r).height=21;r++;
    ["LT","TT","PM","TT"].forEach((t,i)=>put(r,4+i,4+i,t,{b:1,al:"center"}));ws.getRow(r).height=34;r++;
    const r0=r,rT=r0+Lp.length,RW={};
    Lp.forEach((x,i)=>{const B=hc(x),rr=r0+i;RW[dkK(x)]=rr;put(rr,1,1,i+1,{b:B,al:"center"});put(rr,2,2,x.ma+(x.it&&x.it.theoLo?"\nLot: "+(x.lo||""):""),{b:B});put(rr,3,3,x.it.ten+kho(x),{b:B});
      put(rr,4,4,+x.lt||0,{b:B,al:"right",fmt:nf(x.lt)});put(rr,5,5,x.tt===""||x.tt==null?"":+x.tt,{al:"right",fmt:"0.0"});put(rr,6,6,x.dk===null?"":+x.dk,{al:"right",fmt:"0.0"});put(rr,7,7,"");put(rr,8,8,"");
      put(rr,9,9,{formula:`D${rr}*100/$D$${rT}`,result:tong?x.lt/tong*100:0},{b:B,al:"right",fmt:"0.00"});put(rr,10,10,hl(x),{b:B,al:"right",fmt:"0.0",h:B?68:28.5})});
    r=rT;put(r,1,3,"TỔNG CỘNG (KG)",{b:1,al:"center"});put(r,4,4,{formula:`SUM(D${r0}:D${rT-1})`,result:tong},{b:1,al:"right",fmt:nf(tong)});[5,6,7,8].forEach(c=>put(r,c,c,""));put(r,9,9,{formula:`SUM(I${r0}:I${rT-1})`,result:100},{b:1,al:"right",fmt:"0.0"});put(r,10,10,"",{h:25.5});r++;
    if(liq){put(r,1,3,"TỔNG CỘNG (L)",{b:1,al:"center"});put(r,4,4,{formula:`D${rT}/I${rSL}`,result:lit},{b:1,al:"right",fmt:"0.0",h:25.5});r++}
    const oTong=liq?{formula:`D${rT+1}`,result:lit}:{formula:`D${rT}`,result:tong};ws.getCell(rYC,4).value=oTong;ws.getCell(rSL,4).value=oTong;
    if(coA){r++;put(r,1,1,"BẢNG A",{r2:r+3,b:1,al:"center",sz:10});ws.getCell(r,1).alignment={vertical:"middle",horizontal:"center",textRotation:90};put(r,2,6,PL_BA.ten,{b:1,al:"center"});put(r,7,9,"Thông số máy",{b:1,al:"center"});r++;
      [0,1,2].forEach(k=>{put(r,2,2,PL_BA.tg[k]+":");put(r,3,3,bv[PL_BA.tg[k]]||"",{al:"center"});put(r,4,5,PL_BA.tg[k+3]+":");put(r,6,6,bv[PL_BA.tg[k+3]]||"",{al:"center"});put(r,7,8,PL_BA.may[k]+":");put(r,9,9,bv[PL_BA.may[k]]||"",{al:"center",h:21});r++})}
    ws.getRow(r).addPageBreak();r++;dau(r);r+=3;
    put(r,1,10,"III. Phần dành cho Bộ phận Sản xuất: (Thực hiện phối trộn theo quy trình dưới đây)",{b:1,bd:false,h:22.5});r++;
    put(r,1,1,"STT",{b:1,al:"center",sz:10,nw:1});put(r,2,5,"Diễn giải thực hiện",{b:1,al:"center"});put(r,6,7,(laWP?"KL lý thuyết":"Khối lượng định mức")+"\n("+(soMe>1?"kg / 1 mẻ":"kg")+")",{b:1,al:"center"});put(r,8,9,"Khối lượng\nthực tế (kg)",{b:1,al:"center"});put(r,10,10,"Ghi chú",{b:1,al:"center",h:41});r++;
    const dong=(so,t,q)=>{put(r,1,1,so,{al:"center"});put(r,2,9,t,q||{});put(r,10,10,"",{h:t.length>70?36:22});r++};
    dong(1,b1);if(!laWP)dong(2,(laEC?"Cho thứ tự nguyên liệu vào bồn như sau:":"Tên nguyên liệu")+(soMe>1?` — chia ${soMe} mẻ (khối lượng dưới đây là của 1 mẻ)`:""));
    const BU=buoc.map(t=>{const m=/^(\d{1,2})\s*:\s*(.+)$/.exec(t);return m?{sau:+m[1]>=1&&+m[1]<LN.length?+m[1]:999,t:m[2]}:{sau:999,t}}),SEQ=[];
    LN.forEach((x,i)=>{SEQ.push({x});BU.filter(b=>b.sau===i+1).forEach(b=>SEQ.push({t:b.t}))});BU.filter(b=>b.sau===999).forEach(b=>SEQ.push({t:b.t}));
    const rS=r;SEQ.forEach((q,i)=>{if(!q.x)return dong("2."+(i+1),q.t,laWP?{i:1,al:"center"}:{});const x=q.x,B=hc(x),v=ME[dkK(x)];
      put(r,1,1,"2."+(i+1),{b:B,al:"center"});put(r,2,5,x.it.ten+kho(x),{b:B});put(r,6,7,soMe>1?v:{formula:`D${RW[dkK(x)]}`,result:v},{b:B,al:"right",fmt:nf(v)});put(r,8,9,"");put(r,10,10,"",{h:B&&kho(x)?34:25});r++});
    dong(3,"Kiểm tra bán thành phẩm, "+(laEC?"đóng gói, ":"")+"vệ sinh thiết bị");dong("3.1","Lấy mẫu mang lên phòng LAB kiểm tra trước khi xả liệu");dong("3.2",'Cân tịnh lại sản phẩm và dán "Phiếu nhận dạng BTP"');
    put(r,1,5,"Tổng cộng",{b:1,al:"center"});put(r,6,7,{formula:`SUM(F${rS}:G${r-4})`,result:L.reduce((a,x)=>a+ME[dkK(x)],0)},{b:1,al:"right",fmt:"0.0"});put(r,8,9,"");put(r,10,10,"",{h:22});r+=2;
    const hao=+o.slThucTe>0&&tong?Math.round((tong-o.slThucTe)/tong*10000)/100:"",thu=+o.slThucTe>0?+o.slThucTe:"",ngHT=o.ngayHT?dmy(o.ngayHT):"";
    const KQ=laEC?[["Ngày hoàn thành",ngHT],["Khối lượng thu được (kg)",thu],["Tỷ trọng thực tế",""],["Thể tích thu được (L)",""],["Hao hụt (%)",hao]]:laWP?[["Ngày sản xuất",ngHT],["Khối lượng thu được (kg)",thu],["Hao hụt (%)",hao]].concat(liq?[["Tỷ trọng thực tế",""],["Thể tích thực (L)",""]]:[]):[["Ngày hoàn thành",ngHT],["Ngoại quan",""],["KL thu được (kg)",thu]].concat(liq?[["Tỷ trọng thực tế",""],["Thể tích thực (L)",""]]:[]);
    const rK=r;put(r,1,5,"KẾT QUẢ",{b:1,h:21});put(r,6,7,"");r++;KQ.forEach(k=>{put(r,1,5,k[0]);put(r,6,7,k[1],{al:"center",h:21});r++});
    if(!MOI){put(rK,8,10,"Thông tin date",{b:1,al:"center"});put(rK+1,8,8,"NSX:");put(rK+1,9,10,dmy(g("plNsx")),{al:"center"});put(rK+2,8,8,"Số lô SX:");put(rK+2,9,10,g("plLo"),{al:"center"})}
    r++;put(r,1,2,"Tổ phối liệu",{bd:false,al:"center"});put(r,3,5,"Giám sát phối liệu",{bd:false,al:"center"});put(r,6,8,"Thủ kho",{bd:false,al:"center"});put(r,9,10,"Phòng R&D",{bd:false,al:"center",h:21});r++;
    put(r,1,2,"1/  ………………",{bd:false,h:30});r+=2;put(r,1,2,"2/  ………………",{bd:false});put(r,3,5,"…………………….",{bd:false,al:"center"});put(r,6,8,"……………………..",{bd:false,al:"center"});put(r,9,10,"…………………",{bd:false,al:"center",h:30});
    ws.pageSetup.printArea="A1:J"+r;
    const buf=await wb.xlsx.writeBuffer(),ten=(o.so+"-"+tenIn.replace(/[\\/:*?"<>|]+/g,"").trim().replace(/\s+/g,"_")+"-LSX.xlsx");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));a.download=ten;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);toast("Đã xuất "+ten)}
    catch(err){handleErr(err)}finally{bt.disabled=false}};
  w.querySelector('[data-x="in"]').onclick=async()=>{if(can.phieu()){try{await luu()}catch(err){return handleErr(err)}}
    w.querySelectorAll("[data-dk]").forEach(x=>{const v=x.value.trim().replace(/\s/g,""),n=v===""?null:+(/,/.test(v)?v.replace(/\./g,"").replace(",","."):v);L[+x.dataset.dk].dk=n===null||!isFinite(n)?null:n});
    const g=id=>w.querySelector("#"+id).value.trim(),b1=g("plB1"),buoc=g("plBuoc").split(/\n+/).map(x=>x.trim()).filter(Boolean);
    try{localStorage.setItem(K,JSON.stringify({b1,buoc:buoc.join("\n")}))}catch(e){}
    const HD=`<table class="h2"><tr><td class="lg"><img src="${LOGO()}"></td><td class="tt">${MOI?"ĐỊNH MỨC PHỐI LIỆU - PHIẾU HƯỚNG DẪN PHỐI LIỆU":"ĐỊNH MỨC PHỐI LIỆU<br>PHIẾU HƯỚNG DẪN PHỐI LIỆU"}</td><td class="mt">Mã số: BM.02-QC-QT.03<br>Phiên bản: 02<br>Ngày hiệu lực: 02/01/2026</td></tr></table>`;
    /* 28/12/2026 (anh Ghel): BM.02 lập theo DẠNG sản phẩm. Mẫu mới (file Excel BE-AMUSA) chỉ dành cho hàng WP: độ rộng 10 cột A–J đo từ file Excel, mọi bảng dùng chung.
       Các dạng khác (SC, EC, SL, WG, GR…) giữ nguyên mẫu cũ cho tới khi có mẫu riêng. */
    const COL=laEC?'<colgroup><col style="width:3.8%"><col style="width:13.7%"><col style="width:18.7%"><col style="width:9%"><col style="width:9%"><col style="width:9%"><col style="width:9%"><col style="width:9%"><col style="width:9.9%"><col style="width:8.9%"></colgroup>':laWP?'<colgroup><col style="width:3.7%"><col style="width:14.9%"><col style="width:17.2%"><col style="width:7.3%"><col style="width:8.8%"><col style="width:8.8%"><col style="width:8.4%"><col style="width:10.9%"><col style="width:10.6%"><col style="width:9.4%"></colgroup>':'<colgroup><col style="width:5%"><col style="width:12.3%"><col style="width:18.4%"><col style="width:8.9%"><col style="width:8.5%"><col style="width:9.7%"><col style="width:8.9%"><col style="width:8.4%"><col style="width:11.1%"><col style="width:8.8%"></colgroup>',COL_NL=MOI?COL:'<colgroup><col style="width:4.5%"><col style="width:12.5%"><col style="width:27%"><col style="width:8.6%"><col style="width:8%"><col style="width:8.6%"><col style="width:7.4%"><col style="width:7.4%"><col style="width:8%"><col style="width:8%"></colgroup>';
    const pct=p=>p>0&&p<0.01?p.toFixed(3).replace(".",","):p2(p),chinh=Math.max.apply(null,L.map(x=>+x.lt||0));
    /* số mẻ; Bảng A; hàm lượng hoạt chất = %w/w × độ tinh khiết ghi trong tên nguyên liệu (VD "95%") × 10 → g/kg; hàng lỏng × tỷ trọng → g/l */
    const soMe=Math.min(20,Math.max(1,Math.round(+g("plMe"))||1)),bv=docBA(),BA=w.querySelector("#plCoBA").checked?{ten:PL_BA.ten,tg:PL_BA.tg.map(n=>[n,bv[n]||""]),may:PL_BA.may.map(n=>[n,bv[n]||""])}:null;
    const LN=thuTu("data-nap"),ME={};chia(L.map(x=>x.lt/soMe),L.map(x=>x.ma)).forEach((v,i)=>{ME[dkK(L[i])]=v});const tron=x=>ME[dkK(x)],tongMe=Math.round(L.reduce((a,x)=>a+ME[dkK(x)],0)*1000)/1000;L=thuTu("data-tt"); /* khối lượng 1 mẻ: cũng làm tròn 1 số lẻ, tổng 1 mẻ giữ đúng */
    const hlOf=x=>{if(!tong||!x.it||x.it.nhom!=="Nguyên liệu")return"";const m=String(x.it.ten||"").match(/(\d+(?:[.,]\d+)?)\s*%/);if(!m)return"";const v=(+x.lt/tong*100)*(+m[1].replace(",","."))/100*10*(liq?+o.tyTrong:1);return isFinite(v)&&v>0?f1(v):""};
    const KN0={"Nguyên liệu":"Kho nguyên liệu tech"},khoTxt=x=>{if(!x.it)return"";if(x.it.chuHang&&x.it.chuHang!=="Asata")return `<br><span class="kh0">(Kho ${esc(x.it.chuHang)})</span>`;if(x.it.nhom!=="Nguyên liệu")return"";const kh=String(x.it.kho||KN0[x.it.nhom]||"").trim();return kh?`<br><span class="kh0">(${esc(kh)})</span>`:""};
    const hc=x=>x.it&&x.it.nhom==="Nguyên liệu",lot2=x=>x.it&&x.it.theoLo?`<br>Lot: ${esc(x.lo||"")}`:"";
    /* mẫu mới của anh Ghel (file lệnh BE-AMUSA 28/12/2026): số lô ghi dưới mã ("Lot: …"), dòng hoạt chất in đậm, không còn bảng "Thông tin date" */
    const nl=MOI?L.map((x,i)=>{const B=hc(x)?' class="bb"':"";return `<tr${B}><td class="c">${i+1}</td><td class="ma">${esc(x.ma)}${lot2(x)}</td><td class="ten"><span class="tn">${esc(x.it.ten)}</span>${khoTxt(x)}</td><td class="r">${f2(x.lt)}</td><td class="r">${f2(x.tt)}</td><td class="r">${x.dk===null?"":f1(x.dk)}</td><td></td><td></td><td class="r">${tong?pct(x.lt/tong*100):""}</td><td class="r">${hlOf(x)}</td></tr>`}).join(""):L.map((x,i)=>{const B="";return `<tr${B}><td class="c">${i+1}</td><td class="ma">${esc(x.ma)}</td><td class="ten"><span class="tn">${esc(x.it.ten)}</span>${lotTxt(x)}</td><td class="r">${f2(x.lt)}</td><td class="r">${f2(x.tt)}</td><td class="r">${x.dk===null?"":f2(x.dk)}</td><td></td><td></td><td class="r">${tong?pct(x.lt/tong*100):""}</td><td></td></tr>`}).join("");
    /* 30/12/2026 (mẫu EC): bước thao tác ghi "5: nội dung" được in ngay sau nguyên liệu nạp thứ 5; dòng không có số in sau cùng — đánh số 2.1, 2.2… liền nhau */
    const BU=buoc.map(t=>{const m=/^(\d{1,2})\s*:\s*(.+)$/.exec(t);return m?{sau:+m[1]>=1&&+m[1]<LN.length?+m[1]:999,t:m[2]}:{sau:999,t}}),SEQ=[];
    LN.forEach((x,i)=>{SEQ.push({x});BU.filter(b=>b.sau===i+1).forEach(b=>SEQ.push({t:b.t}))});BU.filter(b=>b.sau===999).forEach(b=>SEQ.push({t:b.t}));
    const sx=SEQ.map((q,i)=>{const so=`<td class="c">2.${i+1}</td>`,x=q.x;
      if(!x)return laEC?`<tr>${so}<td colspan="8">${esc(q.t)}</td><td></td></tr>`:laWP?`<tr>${so}<td colspan="8" class="c"><i>${esc(q.t).replace(/(Bảng A)/g,"<b>$1</b>")}</i></td><td></td></tr>`:`<tr>${so}<td colspan="8"><i>${esc(q.t)}</i></td><td></td></tr>`;
      return MOI?`<tr${hc(x)?' class="bb"':""}>${so}<td colspan="4" class="ten">${esc(x.it.ten)}${khoTxt(x)}</td><td colspan="2" class="r">${f2(tron(x))}</td><td colspan="2"></td><td></td></tr>`:`<tr>${so}<td colspan="4" class="ten"><b>${esc(x.it.ten)}${lotTxt(x)}</b></td><td colspan="2" class="r"><b>${f2(tron(x))}</b></td><td colspan="2"></td><td></td></tr>`}).join("");
    const CP=laWP?" wp cp":laEC?(L.length>9?" wp cp":" wp"):"",tenIn=String(sp.ten||"").replace(/^BTP\s+/i,"");
    const html=`<style>
.p2{font:13pt/1.25 "Times New Roman",Times,serif;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact}
/* lề trên 1,8 cm: trang in đã có lề 10 mm → thêm 8 mm ở đầu mỗi trang */
.p2{padding-top:8mm;box-sizing:border-box}.p2 table{width:calc(100% - 2px);border-collapse:collapse;table-layout:fixed}.p2 td,.p2 th{border:1px solid #000;padding:3px 3px;vertical-align:middle;color:#000;overflow-wrap:break-word}
.p2 .h2{margin-bottom:2mm}.p2 .h2 td{padding:2mm 3mm}.p2 .h2 .lg{width:17%;text-align:center;padding:1.5mm}.p2 .h2 .lg img{height:19mm;max-width:100%;object-fit:contain;display:block;margin:0 auto}
.p2 .h2 .tt{text-align:center;font-size:15pt;font-weight:700;line-height:1.4;white-space:nowrap}.p2.wp .h2 .lg{width:18.6%}.p2.wp .h2 .tt{font-size:11.5pt;padding:2mm 0}.p2 .h2 .mt{width:25%;font-size:11.5pt;line-height:1.6;white-space:nowrap}.p2.wp .h2 .mt{width:20%;font-size:9.5pt;line-height:1.7;padding:1mm 1.5mm}
.p2 .st{margin:0;padding:1px 2px;font-size:13pt}.p2 .g{background:#f2f2f2}.p2 .c{text-align:center}.p2 .r{text-align:right;white-space:nowrap}.p2 th{background:#fff;text-align:center;font-weight:700}
.p2 .i1 td{text-align:center}.p2 .i1 .lb{font-weight:700}.p2 .i1 .kh{font-size:14pt;font-weight:700}.p2 .i1 .sp{font-size:19pt;font-weight:700;padding:4px 3px}.p2 .i1 .hl{font-style:italic}
.p2 .i2 td{text-align:center;font-weight:700}
.p2 .nlt{margin-top:5mm}.p2 .nlt th{height:8.5mm}.p2 .nlt td{height:13mm}.p2 .nlt .ma{font-size:9.5pt;padding:3px 1px;text-align:center;overflow-wrap:anywhere}.p2.wp .nlt .ma{font-size:11.5pt;padding:3px 2px;text-align:left;line-height:1.2}.p2.wp .nlt .ten{font-size:11.5pt}.p2 .nlt .ten{text-align:left;font-size:12pt;line-height:1.2;overflow-wrap:break-word;word-break:normal;hyphens:none}.p2 .nlt th{font-size:12pt;padding:2px 1px}.p2.wp .nlt th{font-size:11.5pt}.p2 .nlt .r{font-size:12pt}.p2 .nlt tr.bb td{font-weight:700}.p2 .nlt tr.bb .ten{font-weight:400}.p2 .nlt tr.bb .tn{font-weight:700}
.p2 .nlt .tg td{height:12mm;font-weight:700}.p2 .nlt .tl td{height:12mm;font-weight:700}.p2 .nlt .nb{border:0}
.p2 .sxt th{height:11mm}.p2 .sxt td{height:8.2mm}.p2 .sxt .ten{text-align:left;overflow-wrap:break-word;word-break:normal}.p2.wp .sxt td:first-child:not([colspan]),.p2.wp .sxt th:first-child{padding:0;text-align:center;white-space:nowrap;font-size:11.5pt}.p2 .sxt tr.bb td{font-weight:700}.p2 .kh0{font-weight:400}
.p2 .kq2{margin-top:4mm;display:flex;justify-content:space-between;align-items:flex-start}.p2 .kq2 td,.p2 .kq2 th{height:8.2mm}
.p2 .sg2{margin-top:1mm}.p2 .sg2 td{border:0;text-align:center;height:8mm;white-space:nowrap}.p2 .sg2 .dl td{height:13mm;vertical-align:bottom;text-align:left}
.p2 .bga{margin-top:3mm;break-inside:avoid;page-break-inside:avoid}.p2 .bga td,.p2 .bga th{height:7mm;font-size:12pt}.p2 .bga th{font-weight:700}.p2 .bga .nb{border:0}.p2 .bga .dung{padding:0}.p2 .bga .dung span{display:inline-block;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;font-size:11pt}.p2 tr{break-inside:avoid;page-break-inside:avoid}
/* phiếu có Bảng A / nhiều dòng: thu chiều cao dòng để phần kế toán kho gọn 1 trang, phần xưởng gọn 1 trang */
.p2.cp .nlt{margin-top:3mm}.p2.cp .nlt td{height:9.4mm}.p2.cp .bga td,.p2.cp .bga th{height:6.6mm}.p2.cp .nlt .tg td{height:9mm}.p2.cp .sxt th{height:9.5mm}.p2.cp .sxt td{height:6.7mm}.p2.cp .kq2{margin-top:3mm}.p2.cp .kq2 td,.p2.cp .kq2 th{height:6.7mm}.p2.cp .sg2 td{height:6.5mm}.p2.cp .sg2 .dl td{height:9mm}
.p2.pb{break-before:page;page-break-before:always}
</style>
    <div class="p2${CP}">${HD}
     <p class="st"><b>I.Thông tin chung</b></p>
     <table class="i1">${COL}
      <tr><td>1</td><td colspan="2" class="lb">Khách hàng</td><td colspan="7" class="kh">${esc(g("plKH"))}</td></tr>
      <tr><td>2</td><td colspan="2" class="lb">Tên sản phẩm</td><td colspan="7" class="sp">${esc(tenIn)}</td></tr>
      <tr><td>3</td><td colspan="2">${laEC?"Hoạt chất - hàm lượng":"Hàm lượng đăng ký"}</td><td colspan="7" class="hl">${esc(g("plHL"))}</td></tr>
      <tr><td>4</td><td colspan="2">Yêu cầu SX</td><td colspan="2" style="border-right:0">${liq?f1(lit):f2(tong)}</td><td colspan="5" style="border-left:0;text-align:left">${liq?(laEC?"Lít":"lít"):"kg"}</td></tr></table>
     <p class="st"><b>II. Phần dành cho Bộ phận Kế toán kho:</b> (Xuất vật tư, nguyên liệu)</p>
     <table class="i2">${COL}
      <tr><td colspan="3" class="g">Số lô SX</td><td colspan="3">${esc(MOI?(g("plLo")||o.so):o.so)}</td><td colspan="2" class="g">Ngày ra lệnh</td><td colspan="2">${dmy(o.ngay)}</td></tr>
      <tr><td colspan="3" class="g">${liq?(laEC?"Số lượng (L)":"Số lượng (lít)"):"Số lượng (kg)"}</td><td colspan="3">${liq?f1(lit):f2(tong)}</td>${laWP&&!liq?'<td colspan="2"></td><td colspan="2"></td>':`<td colspan="2" class="g">Tỷ trọng</td><td colspan="2">${liq?(+o.tyTrong).toFixed(3).replace(".",","):"—"}</td>`}</tr></table>
     <table class="nlt">${COL_NL}
      <tr><th rowspan="2">Stt</th><th rowspan="2">${laEC?"Mã NVL/ Số lô":laWP?"Mã nguyên liệu":"Mã NVL/SL"}</th><th rowspan="2">Tên nguyên liệu</th><th colspan="2">KL SX (kg)</th><th colspan="2">KL ĐK (kg)</th><th rowspan="2">KL CK<br>(kg)</th><th rowspan="2">${laEC?"KLĐM<br>(%)":"%w/w"}</th><th rowspan="2">Hàm lượng<br>(${liq?"g/l":"g/kg"})</th></tr>
      <tr><th>LT</th><th>TT</th><th>PM</th><th>TT</th></tr>${nl}
      <tr class="tg"><td colspan="3" class="g${MOI?" c":""}">TỔNG CỘNG (KG)</td><td class="r g">${f2(tong)}</td><td class="g"></td><td class="g"></td><td class="g"></td><td class="g"></td><td class="r g">100,0</td><td class="g"></td></tr>
      ${liq?`<tr class="tl"><td colspan="3"${MOI?' class="g c"':""}>TỔNG CỘNG (L)</td><td class="r">${f1(lit)}</td><td colspan="6" class="nb"></td></tr>`:""}</table>
     ${BA?`<table class="bga">${COL}
      <tr><th rowspan="4" class="dung"><span>BẢNG A</span></th><th colspan="5">${esc(BA.ten)}</th><th colspan="3">Thông số máy</th><td class="nb"></td></tr>
      ${[0,1,2].map(r=>`<tr><td>${esc(BA.tg[r][0])}:</td><td class="c">${esc(BA.tg[r][1])}</td><td colspan="2">${esc(BA.tg[r+3][0])}:</td><td class="c">${esc(BA.tg[r+3][1])}</td><td colspan="2">${esc(BA.may[r][0])}:</td><td class="c">${esc(BA.may[r][1])}</td><td class="nb"></td></tr>`).join("")}</table>`:""}</div>
    <div class="p2 pb${laEC?" wp cp":CP}">${HD}
     <p class="st"><b>III. Phần dành cho Bộ phận Sản xuất:</b> (Thực hiện phối trộn theo quy trình dưới đây)</p>
     <table class="sxt">${COL}
      ${laEC?`<tr><th>STT</th><th colspan="4">Diễn giải thực hiện</th><th colspan="2">Khối lượng định mức<br>(${soMe>1?"kg / 1 mẻ":"kg"})</th><th colspan="2">Khối lượng<br>thực tế (kg)</th><th>Ghi chú</th></tr>`:laWP?'<tr><th>Stt</th><th colspan="4">Diễn giải thực hiện</th><th colspan="2">KL lý thuyết<br>(kg)</th><th colspan="2">KL<br>thực tế (kg)</th><th>Ghi chú</th></tr>':`<tr><th style="padding:0;font-size:12pt">STT</th><th colspan="4">Diễn giải thực hiện</th><th colspan="2">Khối lượng<br>(${soMe>1?"kg / 1 mẻ":"kg"})</th><th colspan="2">Khối lượng<br>thực tế (kg)</th><th>Ghi chú</th></tr>`}
      <tr><td>1</td><td colspan="8">${esc(b1||"Kiểm tra thiết bị trước khi phối liệu")}</td><td></td></tr>
      ${laWP?"":`<tr><td>2</td><td colspan="8">${laEC?"Cho thứ tự nguyên liệu vào bồn như sau:":"Tên nguyên liệu"}${soMe>1?` — <b>chia ${soMe} mẻ</b> (khối lượng dưới đây là của 1 mẻ)`:""}</td><td></td></tr>`}${sx}
      <tr><td>3</td><td colspan="8">Kiểm tra bán thành phẩm, ${laEC?"đóng gói, ":""}vệ sinh thiết bị</td><td></td></tr>
      <tr><td class="c">3.1</td><td colspan="8">Lấy <b>mẫu mang lên phòng LAB kiểm tra</b> trước khi xả liệu</td><td></td></tr>
      <tr><td class="c">3.2</td><td colspan="8">Cân tịnh lại sản phẩm và dán <b>"Phiếu nhận dạng BTP"</b></td><td></td></tr>
      <tr><td colspan="5" class="c"><b>Tổng cộng</b></td><td colspan="2" class="r"><b>${f2(tongMe)}</b></td><td colspan="2"></td><td></td></tr></table>
     ${laEC?`<div class="kq2"><table style="width:59.2%"><colgroup><col style="width:69.5%"><col></colgroup>
       <tr><th colspan="2" class="g" style="text-align:left">KẾT QUẢ</th></tr>
       <tr><td>Ngày hoàn thành</td><td class="c">${o.ngayHT?dmy(o.ngayHT):""}</td></tr>
       <tr><td>Khối lượng thu được (kg)</td><td class="r">${+o.slThucTe>0?f2(o.slThucTe):""}</td></tr>
       <tr><td>Tỷ trọng thực tế</td><td></td></tr><tr><td>Thể tích thu được (L)</td><td></td></tr>
       <tr><td>Hao hụt (%)</td><td class="r">${+o.slThucTe>0&&tong?p2((tong-o.slThucTe)/tong*100):""}</td></tr></table></div>`:laWP?`<div class="kq2"><table style="width:51.9%"><colgroup><col style="width:69%"><col></colgroup>
       <tr><th colspan="2" class="g">KẾT QUẢ</th></tr>
       <tr><td>Ngày sản xuất</td><td class="c">${o.ngayHT?dmy(o.ngayHT):""}</td></tr>
       <tr><td>Khối lượng thu được (kg)</td><td class="r">${+o.slThucTe>0?f2(o.slThucTe):""}</td></tr>
       <tr><td>Hao hụt (%)</td><td class="r">${+o.slThucTe>0&&tong?p2((tong-o.slThucTe)/tong*100):""}</td></tr>${liq?"<tr><td>Tỷ trọng thực tế</td><td></td></tr><tr><td>Thể tích thực (L)</td><td></td></tr>":""}</table></div>`:`<div class="kq2"><table style="width:53%"><colgroup><col style="width:67%"><col></colgroup>
       <tr><th colspan="2" class="g">KẾT QUẢ</th></tr>
       <tr><td>Ngày hoàn thành</td><td>${o.ngayHT?dmy(o.ngayHT):""}</td></tr><tr><td>Ngoại quan</td><td></td></tr>
       <tr><td>KL thu được (kg)</td><td>${+o.slThucTe>0?f2(o.slThucTe):""}</td></tr>${liq?"<tr><td>Tỷ trọng thực tế</td><td></td></tr><tr><td>Thể tích thực (L)</td><td></td></tr>":""}</table>
      <table style="width:31%"><colgroup><col style="width:38%"><col></colgroup>
       <tr><th colspan="2" class="g">Thông tin date</th></tr><tr><td>NSX:</td><td>${dmy(g("plNsx"))}</td></tr><tr><td>Số lô SX:</td><td>${esc(g("plLo"))}</td></tr></table></div>`}
     <table class="sg2">${laEC?'<colgroup><col style="width:17.5%"><col style="width:36.7%"><col style="width:27%"><col></colgroup>':laWP?'<colgroup><col style="width:18.6%"><col style="width:24.5%"><col style="width:26%"><col></colgroup>':'<colgroup><col style="width:16.3%"><col style="width:36.8%"><col style="width:27%"><col></colgroup>'}
      <tr><td>Tổ phối liệu</td><td>Giám sát phối liệu</td><td>Thủ kho</td><td>Phòng R&amp;D</td></tr>
      <tr class="dl"><td>1/&nbsp;&nbsp;………………</td><td></td><td></td><td></td></tr>
      <tr class="dl"><td>2/&nbsp;&nbsp;………………</td><td style="text-align:center">…………………….</td><td style="text-align:center">……………………..</td><td style="text-align:center">………………………</td></tr></table></div>`;
    w.remove();pr(html)}};
/* ---------- BM.05-QC-QT.03 Biên bản vệ sinh thiết bị khuấy trộn ---------- */
/* 26/11/2026 (anh Ghel): 1 lệnh nhiều biên bản vệ sinh — đùn WG làm nhiều ngày (mỗi ngày 1 phiếu), lệnh chạy cả Jet Mill (BM.04) lẫn máy khác (BM.05).
   Mở từ lệnh: lệnh đã có phiếu → hiện danh sách phiếu + nút lập phiếu mới; chưa có → lập phiếu mới luôn. */
async function vsDlg(lenh,soPhieu,mau){if(!soPhieu&&lenh){let L;try{L=await api("webVSGet",S.auth,lenh,"*")}catch(e){return handleErr(e)}
    if((L.ds||[]).length)return vsChon(L);soPhieu="*"}
  let D;try{D=await api("webVSGet",S.auth,lenh||"",soPhieu||"")}catch(e){return handleErr(e)}
  if(mau)D.mau=mau;
  const o=D.o,p=D.p,sp=itemBy(o.maSP)||{ten:o.maSP},canW=can.phieu(),dis=canW?"":"disabled",DM=withKhac(mayDM(D.may&&D.may.length?D.may:MAY_TM));
  const tenOf=ma=>{const m=DM.find(x=>x.ma===ma);return m?m.ten:""};
  const now=new Date(),hm=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0");
  /* 26/11/2026 (anh Ghel): máy nghiền Jet Mill dùng mẫu riêng BM.04-QC-QT.03 "Biên bản vệ sinh hệ thống nghiền Jet Mill"
     (vị trí: Jet Mill, Cyclon, túi lọc tay áo, túi hút, bồn trộn 1–2, sàn; thao tác: lau chùi, thổi bụi, quét dọn, tráng kaolin) — máy khác dùng BM.05 thiết bị khuấy trộn */
  const isJM=t=>/jet\s*mill/i.test((t&&t.ten)||"")||/jet\s*mill/i.test(tenOf(t&&t.ma));
  let jm=p?(p.tb||[]).some(t=>t.jm):D.mau?D.mau==="jm":D.tb.some(isJM);
  const jmDef=()=>{const m=D.tb.find(isJM)||{ma:"",ten:"Jet Mill"};return [["Jet Mill",m.ma],["Cyclon",""],["Túi lọc tay áo",""],["Túi hút",""],["Bồn trộn 1",""],["Bồn trộn 2",""],["Sàn khu vực làm việc",""]].map(([ten,ma])=>({jm:1,ma,ten,lau:0,thoi:0,quet:0,kaolin:0}))}; /* 26/11/2026 (anh Ghel): phiếu mới để trống, người làm tự đánh dấu thao tác đã làm */
  const kdDef=()=>D.tb.filter(t=>!isJM(t)).map(t=>({ma:t.ma,ten:t.ten||tenOf(t.ma),quet:0,nuoc:0,dm:0})).concat([{ma:"",ten:"Sàn khu vực làm việc",quet:0,nuoc:0,dm:0}]);
  let tb=p?p.tb.map(t=>Object.assign({},t)):jm?jmDef():kdDef();
  if(!tb.length)tb.push({ma:"",ten:"",quet:0,nuoc:0,dm:0});
  const COLS=()=>jm?[["lau","Lau chùi"],["thoi","Thổi bụi"],["quet","Quét dọn"],["kaolin","Tráng kaolin"]]:[["quet","Quét"],["nuoc","Tráng nước"],["dm","Tráng dung môi"]];
  const ck=(i,f)=>`<input type="checkbox" data-i="${i}" data-f="${f}" ${tb[i][f]?"checked":""} ${dis}>`;
  const rows=()=>tb.map((t,i)=>`<tr><td><input data-i="${i}" data-f="ten" value="${esc(t.ten)}" ${dis}></td>${jm?"":`<td><input data-i="${i}" data-f="ma" value="${esc(t.ma)}" ${dis} data-opt placeholder="nếu có"></td>`}${COLS().map(([f])=>`<td class="c">${ck(i,f)}</td>`).join("")}<td>${canW?`<button class="btn small danger" type="button" data-del="${i}">×</button>`:""}</td></tr>`).join("");
  const head0=()=>`<tr><th>${jm?"Vị trí vệ sinh (hệ thống nghiền Jet Mill)":"Vị trí vệ sinh"}</th>${jm?"":"<th>Mã thiết bị</th>"}${COLS().map(c=>`<th>${c[1]}</th>`).join("")}<th></th></tr>`;
  const sau=D.sau||[],ls=p?(p.lenhSau||p.spSau||""):(sau[0]?sau[0].so:""); /* 26/11/2026: BTP sẽ chạy gõ tự do (tên BTP hoặc số lệnh) — trước chỉ chọn được lệnh trong kế hoạch */
  const w=document.createElement("div");w.className="cfm";
  w.innerHTML=`<div class="cfm-box kh-dlg vs4"><h2><span id="vsTit">${jm?"Biên bản vệ sinh hệ thống nghiền Jet Mill (BM.04)":"Biên bản vệ sinh thiết bị khuấy trộn (BM.05)"}</span>${p?" · "+esc(p.so):""}</h2>
   <div class="seg seg2" style="margin:4px 0 6px"><button type="button" data-mau="kd" aria-pressed="${!jm}" ${dis}>BM.05 · Thiết bị khuấy trộn</button><button type="button" data-mau="jm" aria-pressed="${jm}" ${dis}>BM.04 · Hệ thống nghiền Jet Mill</button></div>
   <p class="note">Sau lệnh <b>${esc(o.so)}</b> · ${esc(sp.ten)}. Thiết bị lấy từ biên bản SX / kế hoạch phối trộn của lệnh, sửa được.</p>
   <div class="two"><label>Số phiếu<input id="vsSo" value="${esc(p?p.so:D.soMoi)}" ${p||!canW?"disabled":""}></label><label>BTP sẽ chạy (nếu có)<input id="vsSau" list="vsSauL" value="${esc(ls)}" ${dis} data-opt placeholder="Tên BTP hoặc số lệnh" autocomplete="off"><datalist id="vsSauL">${sau.map(x=>`<option value="${esc(x.so)}">${esc((itemBy(x.maSP)||{ten:x.maSP}).ten)} · ${esc(dmy(x.ngay))}</option>`).join("")}${(S.items||[]).filter(i=>i.nhom==="Bán thành phẩm").map(i=>`<option value="${esc(i.ten)}"></option>`).join("")}</datalist></label></div>
   <div class="two"><label>Ngày thực hiện<input type="date" id="vsNgay" value="${esc(p?p.ngay:S.today)}" ${dis}></label><label>Giờ thực hiện<input type="time" id="vsGio" value="${esc(p?p.gio:hm)}" ${dis}></label></div>
   <label id="vsJMw" style="max-width:240px"${jm?"":" hidden"}>Mã thiết bị (cả hệ thống Jet Mill)<input id="vsJM" value="${esc(((tb.find(t=>t.ma)||{}).ma)||"")}" ${dis} placeholder="VD: AHK-09"></label>
   <b style="display:block;margin-top:8px">Thao tác thực hiện</b> <small class="note">(đánh dấu = đã thực hiện; bỏ trống = không thực hiện)</small>
   <div class="dgx"><table class="vs-t${jm?"":" kd"}" id="vsTbl"><thead id="vsH">${head0()}</thead><tbody id="vsT">${rows()}</tbody></table></div>
   ${canW?`<div class="kh-bar" style="margin-top:6px"><select id="vsAddM" data-opt${jm?" hidden":""}><option value="">+ Thêm thiết bị từ danh mục…</option>${DM.filter(m=>!m.ngung).map(m=>`<option value="${esc(m.ma)}">${esc(m.ma)} · ${esc(m.ten)}</option>`).join("")}</select><button class="btn small" type="button" id="vsAdd">+ Dòng trống</button></div>`:""}
   <label id="vsDMw"${jm?" hidden":""}>Dung môi tráng<input id="vsDM" value="${esc(p?p.dm:"")}" ${dis} placeholder="VD: nước, Solvesso 150, NMP… (khi có tráng dung môi)"></label>
   <label>Ghi chú<input id="vsGC" value="${esc(p?p.ghiChu:"")}" ${dis}></label>
   <label>Kết quả vệ sinh <small class="note">(QC kết luận)</small><select id="vsKQ" ${canW&&S.me.qc?"":"disabled"}><option value="">— chưa kết luận —</option>${["Đạt","Không đạt"].map(x=>`<option${p&&p.kq===x?" selected":""}>${x}</option>`).join("")}</select></label>
   ${p?`<p class="note">Lưu lần cuối: ${esc(p.nguoi)} · ${esc(p.luc)}</p>`:""}
   <div class="actions">${btn4(canW,!!p)}</div></div>`;
  document.body.appendChild(w);
  const bind=()=>{w.querySelectorAll("#vsT input").forEach(x=>{const f=x.dataset.f,i=+x.dataset.i;x.oninput=x.onchange=()=>{tb[i][f]=x.type==="checkbox"?(x.checked?1:0):x.value}});
    w.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{tb.splice(+b.dataset.del,1);$("vsT").innerHTML=rows();bind()})};bind();
  const blank=(ma,ten)=>jm?{jm:1,ma,ten,lau:0,thoi:0,quet:0,kaolin:0}:{ma,ten,quet:0,nuoc:0,dm:0};
  if(canW){$("vsAdd").onclick=()=>{tb.push(blank("",""));$("vsT").innerHTML=rows();bind()};
    $("vsAddM").onchange=e=>{const ma=e.target.value;if(!ma)return;tb.splice(Math.max(0,tb.length-1),0,blank(ma,tenOf(ma)));e.target.value="";$("vsT").innerHTML=rows();bind()};
    w.querySelectorAll("[data-mau]").forEach(b=>b.onclick=()=>{const v=b.dataset.mau==="jm";if(v===jm)return;jm=v;tb=jm?jmDef():kdDef();
      w.querySelectorAll("[data-mau]").forEach(x=>x.setAttribute("aria-pressed",String((x.dataset.mau==="jm")===jm)));$("vsTit").textContent=jm?"Biên bản vệ sinh hệ thống nghiền Jet Mill (BM.04)":"Biên bản vệ sinh thiết bị khuấy trộn (BM.05)";
      $("vsDMw").hidden=jm;$("vsJMw").hidden=!jm;$("vsTbl").classList.toggle("kd",!jm);$("vsAddM").hidden=jm;if(jm)$("vsJM").value=((tb.find(t=>t.ma)||{}).ma)||"";$("vsH").innerHTML=head0();$("vsT").innerHTML=rows();bind()})}
  w.onclick=e=>{if(e.target===w)w.remove()};
  const getD=()=>{if(jm){const m=$("vsJM").value.trim();tb.forEach((t,i)=>t.ma=i?"":m)}return {so:$("vsSo").value.trim(),lenh:o.so,lenhSau:$("vsSau").value.trim(),ngay:$("vsNgay").value,gio:$("vsGio").value,tb,dm:$("vsDM").value.trim(),ghiChu:$("vsGC").value.trim(),kq:$("vsKQ").value}};
  btnWire(w,{canW,saved:!!p,dirty:false},async()=>{const d0=getD(),F=COLS().map(c=>c[0]),tr=d0.tb.filter(t=>(t.ten||t.ma)&&!F.some(f=>t[f]));
    /* 26/11/2026: phiếu mới để trống — dòng chưa đánh dấu thao tác nào thì nhắc trước khi lưu */
    if(tr.length&&!await askConfirm(["Chưa đánh dấu thao tác nào ở: "+tr.map(t=>t.ten||t.ma).join(", ")+".","Lưu như vậy thì bản in ghi X (không thực hiện) cả dòng."],{t:"Còn vị trí chưa đánh dấu thao tác",ok:"Vẫn lưu",no:"Quay lại đánh dấu"}))return false;
    await api("webVSSave",S.auth,d0);$("vsSo").disabled=true;if(window.khReload)window.khReload()},()=>vsPrint(D,getD()))}
function vsChon(L){const o=L.o,sp=itemBy(o.maSP)||{ten:o.maSP},canW=can.phieu(),w=document.createElement("div");w.className="cfm";
  w.innerHTML=`<div class="cfm-box kh-dlg"><h2>Biên bản vệ sinh · ${esc(o.so)}</h2><p class="note">${esc(sp.ten)}. Lệnh làm nhiều ngày (VD đùn WG) hoặc chạy nhiều loại máy thì lập mỗi lần vệ sinh 1 phiếu.</p>
   <div class="dgx"><table><thead><tr><th>Số phiếu</th><th>Mẫu</th><th>Ngày</th><th>Kết quả</th><th>Người lập</th></tr></thead><tbody>${L.ds.map(x=>`<tr class="click" data-so="${esc(x.so)}" style="cursor:pointer"><td><b>${esc(x.so)}</b></td><td>${x.jm?"BM.04 · Jet Mill":"BM.05 · Khuấy trộn"}</td><td>${dmy(x.ngay)}${x.gio?" "+esc(x.gio):""}</td><td>${x.kq?esc(x.kq):'<span class="note">chưa kết luận</span>'}</td><td>${esc(x.nguoi||"")}</td></tr>`).join("")}</tbody></table></div>
   <div class="actions"><span style="flex:1"></span><button class="btn" type="button" data-x>Đóng</button>${canW?`<button class="btn" type="button" data-m="kd">+ Phiếu mới BM.05 · khuấy trộn</button><button class="btn" type="button" data-m="jm">+ Phiếu mới BM.04 · Jet Mill</button>`:""}</div></div>`;
  document.body.appendChild(w);w.querySelector("[data-x]").onclick=()=>w.remove();w.onclick=e=>{if(e.target===w)w.remove()};
  w.querySelectorAll("[data-so]").forEach(r=>r.onclick=()=>{w.remove();vsDlg(o.so,r.dataset.so)});
  w.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{w.remove();vsDlg(o.so,"*",b.dataset.m)})}
function vsPrint(D,d){const o=D.o,sp=itemBy(o.maSP)||{ten:o.maSP},ss=d.lenhSau?((D.sau||[]).find(x=>x.so===d.lenhSau)||(S.lenh||[]).find(x=>x.so===d.lenhSau)||{so:"",maSP:"",txt:d.lenhSau}):null,spS=ss?(ss.txt?{ten:ss.txt}:(itemBy(ss.maSP)||{ten:ss.maSP})):null;
  const tb=(d.tb||[]).filter(t=>t.ma||t.ten),mk=v=>v?"✓":"X" /* đúng chú thích của mẫu: ✓ đã thực hiện, X không thực hiện */,may=tb.filter(t=>t.ma),jm=tb.some(t=>t.jm);
  pr(`${PCSS}<style>.pq .vs td,.pq .vs th{padding:5px 6px}.pq .vs .c{font-size:13pt}.pq .tin .lb{background:#fafafa}</style><div class="pq">${jm?head("BIÊN BẢN VỆ SINH<br>HỆ THỐNG NGHIỀN JET MILL","Mã hiệu: BM.04-QC-QT.03<br>Lần ban hành: 02<br>Ngày ban hành: 02/01/2026<br>Trang: 1/1"):head("BIÊN BẢN VỆ SINH<br>THIẾT BỊ KHUẤY TRỘN","Mã hiệu: BM.05-QC-QT.03<br>Lần ban hành: 02<br>Ngày ban hành: 02/01/2026<br>Trang: 1/1")}
  <p style="text-align:right;margin:4px 0">Số phiếu: <b>${esc(d.so)}</b></p>
  <table class="tin"><colgroup><col style="width:19%"><col style="width:31%"><col style="width:19%"><col style="width:31%"></colgroup>
   <tr><td class="lb">Tên máy</td><td><b>${jm?"Hệ thống nghiền Jet Mill":esc(may.map(t=>t.ten).join("; "))}</b></td><td class="lb">Mã thiết bị</td><td><b>${esc(may.map(t=>t.ma).join(", "))}</b></td></tr>
   <tr><td class="lb">Ngày thực hiện</td><td><b>${dmy(d.ngay)}</b></td><td class="lb">Thời gian thực hiện</td><td><b>${esc(d.gio||"")}</b></td></tr>
   <tr><td class="lb">Tên BTP vừa chạy</td><td><b>${esc(sp.ten)}</b><br>Lô: ${esc(o.so)}</td><td class="lb">Tên BTP sẽ chạy (nếu có)</td><td>${ss?`<b>${esc(spS.ten)}</b>${ss.so?`<br>Lô: ${esc(ss.so)}`:""}`:""}</td></tr>
  </table>
  <p style="margin:10px 0 4px"><b>Thao tác thực hiện:</b></p>
  ${jm?`<table class="vs"><colgroup><col style="width:8%"><col style="width:36%"><col style="width:14%"><col style="width:14%"><col style="width:14%"><col style="width:14%"></colgroup>
   <thead><tr><th rowspan="2">STT</th><th>Vị trí vệ sinh</th><th colspan="4">Thao tác</th></tr><tr><th>Hệ thống nghiền Jet Mill</th><th>Lau chùi</th><th>Thổi bụi</th><th>Quét dọn</th><th>Tráng kaolin</th></tr></thead>
   <tbody>${tb.map((t,i)=>`<tr><td class="c" style="font-size:12pt">${i+1}</td><td>${esc(t.ten)}</td><td class="c">${mk(t.lau)}</td><td class="c">${mk(t.thoi)}</td><td class="c">${mk(t.quet)}</td><td class="c">${mk(t.kaolin)}</td></tr>`).join("")}</tbody></table>`
  :`<table class="vs"><colgroup><col style="width:7%"><col style="width:37%"><col style="width:16%"><col style="width:11%"><col style="width:12%"><col style="width:17%"></colgroup>
   <thead><tr><th>STT</th><th>Vị trí vệ sinh</th><th>Mã thiết bị</th><th>Quét</th><th>Tráng nước</th><th>Tráng dung môi</th></tr></thead>
   <tbody>${tb.map((t,i)=>`<tr><td class="c" style="font-size:12pt">${i+1}</td><td>${esc(t.ten)}</td><td class="c" style="font-size:12pt">${esc(t.ma)}</td><td class="c">${mk(t.quet)}</td><td class="c">${mk(t.nuoc)}</td><td class="c">${mk(t.dm)}</td></tr>`).join("")}</tbody></table>`}
  <p style="margin:4px 0;font-size:11pt"><i>(Ghi chú: ✓ Đã thực hiện, X Không thực hiện)</i></p>
  ${d.dm&&!jm?`<p style="margin:4px 0"><b>Dung môi tráng:</b> ${esc(d.dm)}</p>`:""}
  <p><b>Ghi chú:</b> ${esc(d.ghiChu||"")}</p>
  <table style="margin-top:6px"><colgroup><col style="width:30%"><col style="width:70%"></colgroup><tr><td><b>Kết quả vệ sinh</b></td><td>${box(d.kq==="Đạt")} ĐẠT &nbsp;&nbsp;&nbsp;&nbsp; ${box(d.kq==="Không đạt")} KHÔNG ĐẠT</td></tr></table>
  ${sign([["Nhân viên pha chế",o.nguoiSX||""],["NV QC",(D.p&&D.p.nguoi)||o.qcSX||""]])}</div>`)}
/* Cảnh báo trước khi bắt đầu lệnh: máy vừa chạy BTP khác mà chưa có biên bản vệ sinh Đạt */
window.vsWarn=function(miss,onGo){const w=document.createElement("div");w.className="cfm";
  w.innerHTML=`<div class="cfm-box"><h2>Chưa có biên bản vệ sinh thiết bị</h2><p>Các máy sau vừa chạy BTP khác nhưng chưa có biên bản vệ sinh (BM.04/BM.05) kết quả <b>Đạt</b>:</p><ul>${miss.map(m=>`<li><b>${esc(m.code)}</b> — sau lệnh ${esc(m.so)} (${esc((itemBy(m.maSP)||{ten:m.maSP}).ten)})</li>`).join("")}</ul>
   <div class="actions"><span style="flex:1"></span><button class="btn" type="button" data-x="huy">Huỷ</button><button class="btn" type="button" data-x="go">Vẫn bắt đầu</button><button class="btn primary" type="button" data-x="vs">Lập biên bản vệ sinh</button></div></div>`;
  document.body.appendChild(w);w.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{w.remove();if(b.dataset.x==="go")onGo();else if(b.dataset.x==="vs")vsDlg(miss[0].so)})};
/* ---------- mở phiếu từ hồ sơ lô (#hl:số phiếu) + nút lập phiếu trên thẻ lô ---------- */
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest('a[href^="#hl:"]');if(!a)return;e.preventDefault();e.stopPropagation();const lc=document.getElementById("lotCard");if(lc)lc.remove();hlForm("","",decodeURIComponent(a.getAttribute("href").slice(4)))},true);
window.hlLotHook=function(boxEl,ma,lo,r){if(!r||!r.btp||!S.me||!S.me.qc)return; /* 29/12/2026 (anh Ghel): BTP nhập về (lô không phải AHK) cũng lập được BM.08 */const has=(r.hs||[]).some(x=>x.loai==="Phiếu kiểm hoá lý");
  const b=document.createElement("button");b.type="button";b.className="btn small";b.style.margin="6px 0";b.textContent=has?"Xem / sửa phiếu hoá lý (BM.08)":"Lập phiếu hoá lý (BM.08)";
  b.onclick=()=>{const lc=document.getElementById("lotCard");if(lc)lc.remove();hlForm(ma,lo)};boxEl.insertBefore(b,boxEl.firstChild.nextSibling||null)};
window.hlForm=hlForm;window.bbDlg=bbDlg;window.vsDlg=vsDlg;window.BMK={PCSS,head,box,sign,pr,btn4,btnWire};
})();
