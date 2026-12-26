-- SỔ KHO · PHÂN QUYỀN XEM TỒN KHO / CÔNG THỨC THEO LỆNH (27/12/2026). Chạy 1 lần trong Supabase SQL Editor, SAU file 20.
-- Chạy lại được, KHÔNG mất dữ liệu, không đổi số liệu kho.
--
-- Ý anh Ghel (26–27/12/2026):
--   • Nhân viên được gắn "chỉ thấy theo lệnh" (cột theo_lenh): chỉ thấy CÔNG THỨC và TỒN KHO của vật tư thuộc lệnh mình đang làm
--     (lệnh phối trộn: người lập / người sản xuất / QC theo dõi / người hoàn thành; lệnh đóng gói: người lập),
--     từ lúc có lệnh đến khi lệnh hoàn thành + 72 giờ. Hết hạn tự đóng.
--   • Ngoài các lệnh đó: vẫn nhập kho, xuất kho, QC bình thường nhưng KHÔNG thấy số tồn — máy chủ tự kiểm lúc lưu, thiếu hàng thì báo "Không đủ tồn".
--   • Tài khoản gắn "không xem tồn": không có phiếu kho, tồn đầu kỳ cũng không gửi về.
--   • Tài khoản không được xem công thức: tên nguyên liệu, phụ gia hiện bằng mã.
-- Cách làm: các tài khoản bị hạn chế KHÔNG còn đọc thẳng bảng dữ liệu; mọi thứ đi qua hàm doc_tat_ca() — máy chủ lọc xong mới gửi.
-- Quản lý và tài khoản Hệ thống: như cũ. Tài khoản chưa gắn hạn chế nào (và được xem công thức): như cũ.
begin;

alter table nguoi_dung add column if not exists theo_lenh boolean not null default false;

-- ===== tiện ích =====
create or replace function public.so_(t text) returns numeric language sql immutable as
$$ select case when t ~ '^\s*[-+]?([0-9]+([.,][0-9]*)?|[.,][0-9]+)([eE][-+]?[0-9]+)?\s*$' then replace(btrim(t), ',', '.')::numeric else 0 end $$;
create or replace function public.tach_(t text) returns text[] language sql immutable as
$$ select coalesce(array_agg(btrim(x)), '{}') from unnest(string_to_array(coalesce(t, ''), ',')) x where btrim(x) <> '' $$;
create or replace function public.vn_nay_() returns timestamp language sql stable as
$$ select now() at time zone 'Asia/Ho_Chi_Minh' $$;
-- Số giờ còn xem được sau khi lệnh hoàn thành (mặc định 72). Đổi: thêm dòng "Số giờ xem sau khi xong lệnh" vào trang Cài đặt.
create or replace function public.so_gio_mo_() returns int language sql stable security definer set search_path = public as
$$ select coalesce((select nullif(so_(data->>1), 0)::int from sheet_rows where sheet = 'CaiDat' and btrim(data->>0) = 'Số giờ xem sau khi xong lệnh' limit 1), 72) $$;

-- Người dùng có phải Quản lý / Hệ thống (không bị hạn chế gì)
create or replace function public.la_toan_quyen_(u nguoi_dung) returns boolean language sql immutable as
$$ select u.vai_tro in ('Quản lý', 'Hệ thống') $$;
-- Tài khoản phải đọc qua hàm (không đọc thẳng bảng): có bất kỳ hạn chế nào
create or replace function public.qua_ham_(u nguoi_dung) returns boolean language sql immutable as
$$ select not public.la_toan_quyen_(u) and (coalesce(u.theo_lenh, false) or coalesce(u.khong_xem_ton, false) or not coalesce(u.xem_cong_thuc, false)) $$;
-- Trang không gửi về cho người này. theo_lenh: vẫn có trang công thức nhưng chỉ các dòng của lệnh đang làm.
create or replace function public.trang_an_cua_(u nguoi_dung) returns text[] language sql immutable as
$$
  select case when public.la_toan_quyen_(u) then '{}'::text[]
    else (case when coalesce(u.xem_cong_thuc, false) then '{}'::text[]
               when coalesce(u.theo_lenh, false) then array['PhongRD']
               else array['CongThuc', 'DinhMucPL', 'BienBanSX', 'PhongRD'] end)
      || (case when coalesce(u.khong_xem_ton, false) then array['Phieu', 'TonKho', 'PhieuXNB'] else '{}'::text[] end) end
$$;
create or replace function public.trang_an() returns text[]
language sql stable security definer set search_path = public as
$$ select public.trang_an_cua_(u) from nguoi_dung u where u.auth_uid = auth.uid() $$;
create or replace function public.qua_ham() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select public.qua_ham_(u) from nguoi_dung u where u.auth_uid = auth.uid()), true) $$;
revoke all on function public.trang_an() from public; grant execute on function public.trang_an() to authenticated;
revoke all on function public.qua_ham() from public; grant execute on function public.qua_ham() to authenticated;

-- ===== phạm vi theo lệnh =====
-- Các lệnh người này đang làm: Đang SX, hoặc Hoàn thành chưa quá số giờ quy định (tính từ hết ngày hoàn thành).
create or replace function public.pv_lenh_(p_ten text) returns text[]
language sql stable security definer set search_path = public as
$$
  with lx as (
    select data->>0 as so, coalesce(nullif(btrim(data->>4), ''), 'Đang SX') as tt, coalesce(data->>5, '') as ht,
           btrim(coalesce(data->>7, '')) as lap, btrim(coalesce(data->>8, '')) as nht, data->>11 as nsx, data->>12 as qc
    from sheet_rows where sheet = 'LenhSX' and idx > 0 and coalesce(data->>0, '') <> ''),
  kh as (
    select data->>1 as so from sheet_rows where sheet = 'KeHoachPT' and idx > 0
      and p_ten in (btrim(coalesce(data->>7, '')), btrim(coalesce(data->>8, '')), btrim(coalesce(data->>9, ''))))
  select coalesce(array_agg(distinct so), '{}') from lx
  where (tt = 'Đang SX' or (tt = 'Hoàn thành' and ht ~ '^\d{4}-\d{2}-\d{2}$'
          and (ht::date + 1)::timestamp + make_interval(hours => public.so_gio_mo_()) > public.vn_nay_()))
    and (lap = p_ten or nht = p_ten or p_ten = any (public.tach_(nsx)) or p_ten = any (public.tach_(qc)) or so in (select so from kh))
$$;
-- Người này có tên trên lệnh không (bất kể lệnh còn hạn hay hết hạn): dùng để chặn sửa lệnh của người khác
create or replace function public.co_ten_tren_lenh_(d jsonb, p_ten text) returns boolean language sql stable security definer set search_path = public as
$$
  select btrim(coalesce(d->>7, '')) = p_ten or btrim(coalesce(d->>8, '')) = p_ten or p_ten = any (public.tach_(d->>11)) or p_ten = any (public.tach_(d->>12))
    or exists (select 1 from sheet_rows k where k.sheet = 'KeHoachPT' and k.idx > 0 and k.data->>1 = d->>0
               and p_ten in (btrim(coalesce(k.data->>7, '')), btrim(coalesce(k.data->>8, '')), btrim(coalesce(k.data->>9, ''))))
$$;
-- Sản phẩm của các lệnh đó (được xem công thức)
create or replace function public.pv_sp_(p_lenh text[]) returns text[]
language sql stable security definer set search_path = public as
$$ select coalesce(array_agg(distinct data->>2), '{}') from sheet_rows where sheet = 'LenhSX' and idx > 0 and data->>0 = any (p_lenh) and coalesce(data->>2, '') <> '' $$;
-- Vật tư thuộc các lệnh đó (được xem tồn thật): sản phẩm, vật tư trong công thức, trong định mức phối liệu, trong kế hoạch đóng gói, và mọi mã đã có phiếu theo lệnh
create or replace function public.pv_ma_(p_lenh text[]) returns text[]
language sql stable security definer set search_path = public as
$$
  select coalesce(array_agg(distinct m), '{}') from (
    select unnest(public.pv_sp_(p_lenh)) as m
    union
    select ct.data->>1 from sheet_rows ct where ct.sheet = 'CongThuc' and ct.idx > 0 and ct.data->>0 = any (public.pv_sp_(p_lenh))
    union
    select ph.data->>4 from sheet_rows ph where ph.sheet = 'Phieu' and ph.idx > 0 and ph.data->>12 = any (p_lenh)
    union
    select (regexp_matches(coalesce(x.data->>2, '') || coalesce(x.data->>1, ''), '"ma"\s*:\s*"([^"]+)"', 'g'))[1]
      from sheet_rows x where x.sheet in ('LenhDG', 'DinhMucPL') and x.idx > 0 and x.data->>0 = any (p_lenh)
  ) q where coalesce(m, '') <> ''
$$;
-- Một dòng phiếu kho có gửi về cho người này không: phiếu của lệnh đang làm, hoặc phiếu do chính mình lập trong số giờ quy định
create or replace function public.phieu_thay_(d jsonb, p_ten text, p_lenh text[], p_tu text) returns boolean language sql immutable as
$$
  select (coalesce(d->>12, '') <> '' and (d->>12) = any (p_lenh))
      or (btrim(coalesce(d->>10, '')) = p_ten and coalesce(d->>1, '') ~ '^\d{4}-\d{2}-\d{2} \d{2}:' and (d->>1) >= p_tu)
$$;

-- Trang phiếu kho gửi cho tài khoản "theo lệnh":
--   • dòng thật: phiếu của lệnh đang làm + phiếu mình lập gần đây; các dòng khác KHÔNG gửi;
--   • cuối trang thêm các dòng "số dư" (mã ~…, không có thật trên sổ):
--       – vật tư thuộc lệnh đang làm: phần tồn còn lại → tổng đúng bằng tồn thật;
--       – vật tư khác: chỉ báo "có hàng" (số 9 tỷ, màn hình hiện "—") hoặc "hết hàng" (0), không lộ số tồn.
create or replace function public.xem_phieu_(p_ten text, p_lenh text[], p_ma text[]) returns jsonb
language sql stable security definer set search_path = public as
$$
  with tu as (select to_char(public.vn_nay_() - make_interval(hours => public.so_gio_mo_()), 'YYYY-MM-DD HH24:MI:SS') as t),
  n as (select coalesce(max(idx), 0) + 1 as n from sheet_rows where sheet = 'Phieu'),
  vt as (select data->>0 as ma, coalesce(data->>7, '') = 'Có' as theo_lo, public.so_(data->>5) as dau
         from sheet_rows where sheet = 'VatTu' and idx > 0 and coalesce(data->>0, '') <> ''),
  p as (select r.idx, r.data, coalesce(r.data->>4, '') as ma, coalesce(r.data->>13, '') as lo, coalesce(r.data->>3, '') as loai,
               public.so_(r.data->>7) as kg, btrim(coalesce(r.data->>11, '')) as tt, coalesce(r.data->>12, '') as lenh,
               coalesce(r.data->>2, '') as ngay, coalesce(r.data->>14, '') as nsx, coalesce(r.data->>15, '') as hsd,
               public.phieu_thay_(r.data, p_ten, p_lenh, (select t from tu)) as thay
        from sheet_rows r where r.sheet = 'Phieu' and r.idx > 0 and coalesce(r.data->>0, '') <> ''),
  q as (select p.*, case when coalesce(vt.theo_lo, false) then p.lo else '' end as lg,
               case when p.tt <> '' then 0 when p.loai = 'Nhập' then p.kg when p.loai = 'Xuất' then -p.kg else p.kg end as net
        from p left join vt on vt.ma = p.ma),
  g as (select ma, lg, sum(net) as tot, coalesce(sum(net) filter (where thay), 0) as vis,
               array_agg(nsx order by idx) filter (where loai = 'Nhập' and tt = '' and nsx <> '') as nsxs,
               array_agg(ngay order by idx) filter (where loai = 'Nhập' and tt = '' and lenh <> '') as ngl,
               array_agg(hsd order by idx) filter (where loai = 'Nhập' and tt = '' and hsd <> '') as hsds,
               count(*) filter (where loai = 'Nhập' and tt = '' and not thay) as hn
        from q group by ma, lg),
  gg as (select coalesce(g.ma, v.ma) as ma, coalesce(g.lg, '') as lg, coalesce(g.tot, 0) as tot, coalesce(g.vis, 0) as vis,
                coalesce(v.dau, 0) as dau, g.nsxs, g.ngl, g.hsds, coalesce(g.hn, 0) as hn
         from g full join (select ma, dau from vt where dau <> 0) v on v.ma = g.ma and g.lg = ''),
  d as (select ma, lg,
               case when ma = any (p_ma) then dau + tot - vis
                    else (case when dau + tot > 1e-6 then 9e9 else 0 end) - vis end as dd,
               coalesce(nsxs[array_upper(nsxs, 1)], ngl[1], '') as nsx, coalesce(hsds[array_upper(hsds, 1)], '') as hsd, hn
        from gg),
  s0 as (select ma, lg, 'Nhập'::text as loai, greatest(dd, 0) as kg, nsx, hsd, 1 as k from d where dd > 1e-9 or (lg <> '' and (dd < -1e-9 or hn > 0))
         union all
         select ma, lg, 'Xuất', -dd, nsx, hsd, 2 from d where dd < -1e-9),
  s as (select row_number() over (order by ma, lg, k) as rn, * from s0)
  select jsonb_build_object(
    'n', (select n from n),
    'syn', (select count(*) from s),
    'rows', coalesce((select jsonb_agg(x.r order by x.i) from (
        select r.idx as i, jsonb_build_array(r.idx, r.data) as r from sheet_rows r where r.sheet = 'Phieu' and r.idx = 0
        union all select p.idx, jsonb_build_array(p.idx, p.data) from p where p.thay
        union all select (select n from n) + s.rn - 1,
          jsonb_build_array((select n from n) + s.rn - 1,
            jsonb_build_array('~' || s.rn, '', '2000-01-01', s.loai, s.ma, s.kg, 'kg', s.kg, '', 'Số dư ngoài các lệnh đang làm', '', '', '', s.lg, s.nsx, s.hsd, ''))
          from s) x), '[]'::jsonb))
$$;

-- Danh mục vật tư gửi cho tài khoản bị hạn chế: tồn đầu kỳ luôn = 0 (đã cộng vào dòng "số dư" ở trang phiếu, hoặc không gửi);
-- tài khoản không xem công thức: tên nguyên liệu, phụ gia thay bằng mã.
create or replace function public.xem_vattu_(p_che_ten boolean) returns jsonb
language sql stable security definer set search_path = public as
$$
  select jsonb_build_object('n', coalesce(max(idx), 0) + 1, 'syn', 0, 'rows', coalesce(jsonb_agg(jsonb_build_array(idx,
    case when idx = 0 then data else (
      select case when jsonb_array_length(d1) > 5 then jsonb_set(d1, '{5}', '0'::jsonb) else d1 end
      from (select case when p_che_ten and coalesce(data->>2, '') in ('Nguyên liệu', 'Phụ gia / dung môi') and jsonb_array_length(data) > 1
                        then jsonb_set(data, '{1}', data->0) else data end as d1) z) end) order by idx), '[]'::jsonb))
  from sheet_rows where sheet = 'VatTu'
$$;

-- Trang chỉ gửi các dòng có cột đầu thuộc danh sách (công thức theo sản phẩm; định mức phối liệu, biên bản theo số lệnh)
create or replace function public.xem_theo_khoa_(p_sheet text, p_khoa text[]) returns jsonb
language sql stable security definer set search_path = public as
$$
  select jsonb_build_object('n', (select coalesce(max(idx), 0) + 1 from sheet_rows where sheet = p_sheet), 'syn', 0,
    'rows', coalesce((select jsonb_agg(jsonb_build_array(idx, data) order by idx) from sheet_rows
                      where sheet = p_sheet and (idx = 0 or (data->>0) = any (p_khoa))), '[]'::jsonb))
$$;

-- ===== ĐỌC: 1 lần gọi trả về mọi trang đã đổi kể từ lần trước (đã lọc theo quyền) =====
-- p_biet: {tên trang: khoá phiên bản máy đang giữ}. p_nhe = true: chỉ hỏi có gì đổi không.
-- p_nhu / p_thu: CHỈ Quản lý — xem thử đúng những gì tài khoản khác thấy (p_thu: thử trước một cách phân quyền chưa lưu).
create or replace function public.doc_tat_ca(p_biet jsonb default '{}', p_nhe boolean default false, p_nhu text default null, p_thu jsonb default null) returns jsonb
language plpgsql stable security definer set search_path = public as
$$
declare me nguoi_dung; u nguoi_dung; an text[]; lenh text[] := '{}'; ma text[] := '{}'; sp text[] := '{}';
  loc boolean; kt boolean; chete boolean; pvh text := ''; r record; khoa text; tr jsonb; sheets jsonb := '{}'; doi text[] := '{}'; thu boolean := false;
begin
  select * into me from nguoi_dung where auth_uid = auth.uid();
  if not found then raise exception 'Vui lòng đăng nhập.'; end if;
  u := me;
  if p_nhu is not null and p_nhu <> me.ten then
    if me.vai_tro <> 'Quản lý' then raise exception 'Chỉ Quản lý được xem thử như tài khoản khác.'; end if;
    select * into u from nguoi_dung where ten = p_nhu;
    if not found then raise exception 'Không có tài khoản %.', p_nhu; end if;
    thu := true;
    if p_thu is not null then
      u.theo_lenh := coalesce((p_thu->>'theo_lenh')::boolean, u.theo_lenh);
      u.khong_xem_ton := coalesce((p_thu->>'khong_xem_ton')::boolean, u.khong_xem_ton);
      u.xem_cong_thuc := coalesce((p_thu->>'xem_cong_thuc')::boolean, u.xem_cong_thuc);
    end if;
  end if;
  an := public.trang_an_cua_(u);
  loc := not public.la_toan_quyen_(u) and coalesce(u.theo_lenh, false);
  kt := not public.la_toan_quyen_(u) and coalesce(u.khong_xem_ton, false);
  chete := not public.la_toan_quyen_(u) and not coalesce(u.xem_cong_thuc, false) and not loc;
  if loc then
    lenh := public.pv_lenh_(u.ten); sp := public.pv_sp_(lenh); ma := public.pv_ma_(lenh);
    pvh := md5(lenh::text || '|' || ma::text || '|' || to_char(public.vn_nay_(), 'YYYYMMDD'));
  end if;
  for r in select sheet, ver from sheet_ver where sheet not like 'ao:%' and not (sheet = any (an)) order by sheet loop
    khoa := r.ver::text
      || case when loc and r.sheet in ('Phieu', 'CongThuc', 'DinhMucPL', 'BienBanSX') then ':' || pvh else '' end
      || case when r.sheet = 'VatTu' and (loc or kt or chete) then ':m' || (case when chete then '1' else '0' end) else '' end;
    if (p_biet->>r.sheet) is not distinct from khoa then continue; end if;
    doi := doi || r.sheet;
    if p_nhe then continue; end if;
    if r.sheet = 'Phieu' and loc then tr := public.xem_phieu_(u.ten, lenh, ma);
    elsif r.sheet = 'VatTu' and (loc or kt or chete) then tr := public.xem_vattu_(chete);
    elsif r.sheet = 'CongThuc' and loc then tr := public.xem_theo_khoa_('CongThuc', sp);
    elsif r.sheet in ('DinhMucPL', 'BienBanSX') and loc then tr := public.xem_theo_khoa_(r.sheet, lenh);
    else
      select jsonb_build_object('n', coalesce(max(idx), 0) + 1, 'syn', 0, 'rows', coalesce(jsonb_agg(jsonb_build_array(idx, data) order by idx), '[]'::jsonb))
        into tr from sheet_rows where sheet = r.sheet;
    end if;
    sheets := sheets || jsonb_build_object(r.sheet, tr || jsonb_build_object('k', khoa, 'ver', r.ver,
      'loc', (loc and r.sheet in ('Phieu', 'CongThuc', 'DinhMucPL', 'BienBanSX')) or (r.sheet = 'VatTu' and (loc or kt or chete))));
  end loop;
  return jsonb_build_object(
    'toi', jsonb_build_object('ten', u.ten, 'vai_tro', u.vai_tro, 'pham_vi', u.pham_vi, 'quyen_qc', u.quyen_qc, 'xem_cong_thuc', u.xem_cong_thuc,
                              'khong_xem_ton', u.khong_xem_ton, 'theo_lenh', u.theo_lenh, 'email', case when thu then null else u.email end),
    'xem_thu', thu, 'an', to_jsonb(an), 'doi', to_jsonb(doi),
    'pv', case when loc then jsonb_build_object('lenh', to_jsonb(lenh), 'sp', to_jsonb(sp), 'ma', to_jsonb(ma), 'gio', public.so_gio_mo_()) else null end,
    'sheets', sheets);
end $$;
revoke all on function public.doc_tat_ca(jsonb, boolean, text, jsonb) from public;
grant execute on function public.doc_tat_ca(jsonb, boolean, text, jsonb) to authenticated;

-- ===== chính sách đọc thẳng bảng: tài khoản bị hạn chế không đọc thẳng được nữa (chỉ qua doc_tat_ca) =====
drop policy if exists doc on sheet_rows;
create policy doc on sheet_rows for select to authenticated
  using ((select public.da_dang_nhap()) and not (select public.qua_ham()) and not (sheet = any ((select public.trang_an())::text[])));
drop policy if exists doc on sheet_ver;
create policy doc on sheet_ver for select to authenticated
  using ((select public.da_dang_nhap()) and not (select public.qua_ham()) and not (sheet = any ((select public.trang_an())::text[])));

-- ===== GHI =====
create or replace function public.ghi_nhieu(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as
$$
declare me nguoi_dung; s jsonb; v bigint; out jsonb := '{}'; an text[]; loc boolean; kt boolean; chete boolean; sh text; r jsonb; cu jsonb; moi jsonb; i int;
  lenh text[] := '{}'; ma text[] := '{}'; tu text; truoc jsonb; g record; sau numeric; bb_am boolean; kt_ma text[];
begin
  select * into me from nguoi_dung where auth_uid = auth.uid();
  if not found then raise exception 'Vui lòng đăng nhập.'; end if;
  an := public.trang_an_cua_(me);
  loc := not public.la_toan_quyen_(me) and coalesce(me.theo_lenh, false);
  kt := not public.la_toan_quyen_(me) and coalesce(me.khong_xem_ton, false);
  chete := not public.la_toan_quyen_(me) and not coalesce(me.xem_cong_thuc, false) and not loc;
  if loc then
    lenh := public.pv_lenh_(me.ten); ma := public.pv_ma_(lenh);
    tu := to_char(public.vn_nay_() - make_interval(hours => public.so_gio_mo_()), 'YYYY-MM-DD HH24:MI:SS');
  end if;
  for s in select * from jsonb_array_elements(p) loop
    sh := s->>'sheet';
    if me.vai_tro = 'Chỉ xem' and sh not in ('GuiMau', 'NhatKy') then raise exception 'Tài khoản "Chỉ xem" không được ghi dữ liệu.'; end if;
    if sh = any (an) then raise exception 'Tài khoản % không được ghi trang %.', me.ten, sh; end if;
    if sh like 'ao:%' then raise exception 'Không ghi vào kho thử từ tài khoản thật.'; end if;
    -- danh mục vật tư: tài khoản bị hạn chế chỉ nhận bản đã che (tồn đầu kỳ = 0, có khi tên = mã) → không ghi lại cả trang; dòng đã có thì giữ nguyên các ô bị che
    if sh = 'VatTu' and (loc or kt or chete) then
      if coalesce((s->>'replace')::boolean, false) then raise exception 'Tài khoản % không được ghi lại cả trang %.', me.ten, sh; end if;
      s := jsonb_set(s, '{rows}', coalesce((
        select jsonb_agg(jsonb_build_array((e->>0)::int,
          case when o.data is null or (e->>0)::int = 0 then e->1 else (
            select case when chete and jsonb_array_length(m1) > 1 and jsonb_array_length(o.data) > 1 and coalesce(o.data->>2, '') in ('Nguyên liệu', 'Phụ gia / dung môi')
                        then jsonb_set(m1, '{1}', o.data->1) else m1 end
            from (select case when jsonb_array_length(e->1) > 5 and jsonb_array_length(o.data) > 5 then jsonb_set(e->1, '{5}', o.data->5) else e->1 end as m1) z) end))
        from jsonb_array_elements(s->'rows') e left join sheet_rows o on o.sheet = 'VatTu' and o.idx = (e->>0)::int), '[]'::jsonb));
    end if;
    if loc and sh in ('Phieu', 'CongThuc', 'DinhMucPL', 'BienBanSX', 'LenhSX') then
      if coalesce((s->>'replace')::boolean, false) then raise exception 'Tài khoản % không được ghi lại cả trang %.', me.ten, sh; end if;
      if sh = 'CongThuc' then raise exception 'Tài khoản % không được sửa công thức.', me.ten; end if;
      -- tồn trước khi ghi của các (mã, lô) sắp bị đụng tới — để kiểm "không đủ tồn" sau khi ghi
      if sh = 'Phieu' then
        select coalesce(jsonb_object_agg(k, b), '{}') into truoc from (
          select t.ma || '¦' || t.lg as k, public.ton_ma_lo_(t.ma, t.lg) as b from (
            select distinct coalesce(x.d->>4, '') as ma, public.lo_nhom_(coalesce(x.d->>4, ''), coalesce(x.d->>13, '')) as lg from (
              select e->1 as d from jsonb_array_elements(s->'rows') e
              union all select o.data from jsonb_array_elements(s->'rows') e join sheet_rows o on o.sheet = 'Phieu' and o.idx = (e->>0)::int) x
            where coalesce(x.d->>4, '') <> '') t) z;
      end if;
      for r in select * from jsonb_array_elements(s->'rows') loop
        i := (r->>0)::int; moi := r->1;
        select data into cu from sheet_rows where sheet = sh and idx = i;
        if sh = 'Phieu' and i > 0 then
          if cu is not null and coalesce(cu->>0, '') <> '' and not public.phieu_thay_(cu, me.ten, lenh, tu) then
            raise exception 'Dòng phiếu này không thuộc lệnh đang làm của %, không sửa được.', me.ten; end if;
          if coalesce(moi->>3, '') = 'Kiểm kê' and (cu is null or cu is distinct from moi) and not (coalesce(moi->>4, '') = any (ma)) then
            raise exception 'Kiểm kê: chỉ Quản lý, hoặc vật tư thuộc lệnh đang làm.'; end if;
        elsif sh in ('DinhMucPL', 'BienBanSX') and i > 0 then
          if not (coalesce(moi->>0, '') = any (lenh)) or (cu is not null and coalesce(cu->>0, '') <> '' and not ((cu->>0) = any (lenh))) then
            raise exception 'Lệnh % không thuộc việc đang giao cho % (hoặc đã quá % giờ sau khi hoàn thành).', coalesce(moi->>0, ''), me.ten, public.so_gio_mo_(); end if;
          if (cu is null or coalesce(cu->>0, '') = '') and exists (select 1 from sheet_rows o where o.sheet = sh and o.idx > 0 and o.idx <> i and o.data->>0 = moi->>0) then
            raise exception 'Lệnh % đã có dòng ở trang % — tải lại trang rồi làm lại.', moi->>0, sh; end if;
        elsif sh = 'LenhSX' and i > 0 then
          if cu is null or coalesce(cu->>0, '') = '' then
            if btrim(coalesce(moi->>7, '')) <> me.ten or not (coalesce(moi->>2, '') ~ '^TP\.'
                 or exists (select 1 from sheet_rows vt where vt.sheet = 'VatTu' and vt.idx > 0 and vt.data->>0 = moi->>2 and vt.data->>2 = 'Thành phẩm')
                 or (coalesce(moi->>0, '') ~ '^(ĐG|DG)' and not exists (select 1 from sheet_rows ct where ct.sheet = 'CongThuc' and ct.idx > 0 and ct.data->>0 = moi->>2))) then
              raise exception 'Lệnh phối trộn do Quản lý lập và giao. Tài khoản % chỉ lập được lệnh đóng gói.', me.ten; end if;
            if exists (select 1 from sheet_rows o where o.sheet = 'LenhSX' and o.idx > 0 and o.idx <> i and o.data->>0 = moi->>0) then
              raise exception 'Số lệnh % đã có — tải lại trang rồi làm lại.', moi->>0; end if;
          else
            if not public.co_ten_tren_lenh_(cu, me.ten) then raise exception 'Lệnh % không giao cho %, không sửa được.', cu->>0, me.ten; end if;
            if coalesce(cu->>4, '') = 'Hoàn thành' and coalesce(moi->>4, '') <> 'Hoàn thành' and not ((cu->>0) = any (lenh)) then
              raise exception 'Lệnh % đã hoàn thành quá % giờ — nhờ Quản lý mở lại.', cu->>0, public.so_gio_mo_(); end if;
          end if;
        end if;
      end loop;
    end if;
    insert into sheet_ver(sheet) values (sh) on conflict do nothing;
    select ver into v from sheet_ver where sheet = sh for update;
    if v <> (s->>'base_ver')::bigint then raise exception 'DU_LIEU_DOI|%', sh; end if;
    if coalesce((s->>'replace')::boolean, false) then delete from sheet_rows where sheet = sh; end if;
    insert into sheet_rows(sheet, idx, data)
      select sh, (e->>0)::int, e->1 from jsonb_array_elements(s->'rows') e
      on conflict (sheet, idx) do update set data = excluded.data;
    -- xuất "mù": vật tư ngoài lệnh đang làm, sau khi ghi mà tồn thật bị âm thêm → từ chối, không nói còn bao nhiêu
    if loc and sh = 'Phieu' then
      bb_am := coalesce((select btrim(data->>1) = 'Có' from sheet_rows where sheet = 'CaiDat' and btrim(data->>0) = 'Cảnh báo âm kho bao bì' limit 1), false);
      kt_ma := public.tach_(coalesce((select data->>1 from sheet_rows where sheet = 'CaiDat' and btrim(data->>0) = 'Mã không theo dõi tồn' limit 1), 'NL.NUOC'));
      for g in select split_part(k, '¦', 1) as ma, split_part(k, '¦', 2) as lg, (b)::numeric as b from jsonb_each_text(truoc) as t(k, b) loop
        continue when g.ma = any (ma) or g.ma = any (kt_ma);
        continue when not bb_am and exists (select 1 from sheet_rows vt where vt.sheet = 'VatTu' and vt.idx > 0 and vt.data->>0 = g.ma and vt.data->>2 = 'Bao bì');
        sau := public.ton_ma_lo_(g.ma, g.lg);
        if sau < -1e-6 and sau < g.b - 1e-9 then
          raise exception 'Không đủ tồn: %. Phiếu chưa được lưu.', g.ma || case when g.lg <> '' then ' lô ' || g.lg else '' end; end if;
      end loop;
    end if;
    update sheet_ver set ver = ver + 1, updated_at = now(), updated_by = me.ten where sheet = sh returning ver into v;
    out := out || jsonb_build_object(sh, v);
  end loop;
  return out;
end $$;
revoke all on function public.ghi_nhieu(jsonb) from public;
grant execute on function public.ghi_nhieu(jsonb) to authenticated;

-- nhóm lô của 1 dòng phiếu: mã theo dõi lô → theo số lô; mã không theo lô → gộp chung
create or replace function public.lo_nhom_(p_ma text, p_lo text) returns text
language sql stable security definer set search_path = public as
$$ select case when exists (select 1 from sheet_rows where sheet = 'VatTu' and idx > 0 and data->>0 = p_ma and coalesce(data->>7, '') = 'Có') then coalesce(p_lo, '') else '' end $$;
-- tồn thật của 1 (mã, nhóm lô): tồn đầu kỳ (tính vào "không lô") + nhập − xuất ± kiểm kê, bỏ phiếu đã xoá
create or replace function public.ton_ma_lo_(p_ma text, p_lg text) returns numeric
language sql stable security definer set search_path = public as
$$
  select coalesce((select case when p_lg = '' then public.so_(data->>5) else 0 end from sheet_rows where sheet = 'VatTu' and idx > 0 and data->>0 = p_ma limit 1), 0)
       + coalesce((select sum(case when btrim(coalesce(data->>11, '')) <> '' then 0 when data->>3 = 'Nhập' then public.so_(data->>7)
                                   when data->>3 = 'Xuất' then -public.so_(data->>7) else public.so_(data->>7) end)
                   from sheet_rows where sheet = 'Phieu' and idx > 0 and coalesce(data->>0, '') <> '' and data->>4 = p_ma
                     and public.lo_nhom_(p_ma, coalesce(data->>13, '')) = p_lg), 0)
$$;

-- ===== Quản lý đổi quyền của một tài khoản ngay trong Sổ Kho (không cần chạy SQL) =====
create or replace function public.dat_quyen(p_ten text, p_quyen jsonb) returns jsonb
language plpgsql security definer set search_path = public as
$$
declare me nguoi_dung; u nguoi_dung;
begin
  select * into me from nguoi_dung where auth_uid = auth.uid();
  if not found or me.vai_tro <> 'Quản lý' then raise exception 'Chỉ Quản lý đổi được quyền.'; end if;
  select * into u from nguoi_dung where ten = p_ten;
  if not found then raise exception 'Không có tài khoản %.', p_ten; end if;
  if u.vai_tro in ('Quản lý', 'Hệ thống') then raise exception 'Không đổi quyền của tài khoản % (%).', u.ten, u.vai_tro; end if;
  update nguoi_dung set
    xem_cong_thuc = coalesce((p_quyen->>'xem_cong_thuc')::boolean, xem_cong_thuc),
    khong_xem_ton = coalesce((p_quyen->>'khong_xem_ton')::boolean, khong_xem_ton),
    theo_lenh = coalesce((p_quyen->>'theo_lenh')::boolean, theo_lenh)
  where ten = p_ten;
  return (select jsonb_build_object('ten', ten, 'vai_tro', vai_tro, 'xem_cong_thuc', coalesce(xem_cong_thuc, false), 'khong_xem_ton', khong_xem_ton, 'theo_lenh', theo_lenh)
          from nguoi_dung where ten = p_ten);
end $$;
revoke all on function public.dat_quyen(text, jsonb) from public;
grant execute on function public.dat_quyen(text, jsonb) to authenticated;

-- các hàm nội bộ: không cho gọi trực tiếp
do $$ declare f text; begin
  foreach f in array array['public.pv_lenh_(text)', 'public.pv_sp_(text[])', 'public.pv_ma_(text[])', 'public.xem_phieu_(text, text[], text[])', 'public.xem_vattu_(boolean)',
    'public.xem_theo_khoa_(text, text[])', 'public.ton_ma_lo_(text, text)', 'public.lo_nhom_(text, text)', 'public.co_ten_tren_lenh_(jsonb, text)', 'public.so_gio_mo_()'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
  end loop;
end $$;

-- ===== gắn quyền theo quyết định của anh Ghel =====
-- Linh, Phương, Thiêu: không xem tồn kho.
update nguoi_dung set khong_xem_ton = true where ten in ('Phạm Thị Thùy Linh', 'Lê Thị Bích Phương', 'Trần Thị Thiêu') and vai_tro not in ('Quản lý', 'Hệ thống');
-- Tiên, Nhi ("chỉ thấy theo lệnh"): CHƯA bật ở đây. Anh xem thử trong Sổ Kho (mục Phân quyền → Xem thử) rồi tự bật bằng 1 nút.

commit;

select ten, vai_tro, coalesce(xem_cong_thuc, false) as xem_cong_thuc, khong_xem_ton, theo_lenh from nguoi_dung order by vai_tro, ten;
