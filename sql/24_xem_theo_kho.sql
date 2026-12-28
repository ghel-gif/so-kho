-- SỔ KHO · XEM TỒN THẬT THEO KHO (28/12/2026). Chạy 1 lần trong Supabase SQL Editor, SAU file 22 và 23.
-- Chạy lại được, KHÔNG mất dữ liệu, không đổi số liệu kho.
--
-- Ý anh Ghel: tài khoản được xem "Số thật" có thể chỉ được xem MỘT SỐ KHO (cột Kho của danh mục vật tư).
--   • Cột mới kho_xem (danh sách tên kho; để trống = xem tất cả kho). Chỉ có tác dụng với tài khoản xem Số thật.
--   • Vật tư thuộc kho không được xem: máy chủ không gửi phiếu nhập / xuất của mã đó, tồn hiện dấu —; không lập được phiếu cho mã đó.
--   • Vật tư chưa ghi cột Kho: mặc định là kho của Asata theo nhóm (BTP → "Kho bán thành phẩm", nguyên liệu → "Kho nguyên liệu tech"…), như phiếu chuyển kho.
--   • Sửa kèm: tài khoản "xem số thật nhưng không xem công thức" trước đây bị thiếu tồn đầu kỳ trong số tồn — nay tính đủ.
--   • Quản lý chọn kho trong Sổ Kho: Phân quyền → cột Kho.
begin;

alter table nguoi_dung add column if not exists kho_xem text[];

create or replace function public.kho_cua_(d jsonb) returns text language sql immutable as
$$ select coalesce(nullif(btrim(coalesce(d->>11, '')), ''),
     case coalesce(d->>2, '') when 'Phụ gia / dung môi' then 'Kho nguyên liệu - dung môi nhũ' when 'Phân bón' then 'Kho phân bón' when 'Nguyên liệu' then 'Kho nguyên liệu tech'
       when 'Bán thành phẩm' then 'Kho bán thành phẩm' when 'Bao bì' then 'Kho bao bì' when 'Thành phẩm' then 'Kho thành phẩm' else '(chưa ghi kho)' end) $$;

-- các mã KHÔNG thuộc danh sách kho được xem
create or replace function public.ma_ngoai_kho_(p_kho text[]) returns text[]
language sql stable security definer set search_path = public as
$$ select coalesce(array_agg(data->>0), '{}'::text[]) from sheet_rows
   where sheet = 'VatTu' and idx > 0 and coalesce(data->>0, '') <> '' and not (public.kho_cua_(data) = any (p_kho)) $$;

create or replace function public.xem_phieu_kho_(p_ngoai text[]) returns jsonb
language sql stable security definer set search_path = public as
$$ select jsonb_build_object('n', coalesce(max(idx), 0) + 1, 'syn', 0,
     'rows', coalesce(jsonb_agg(jsonb_build_array(idx, data) order by idx) filter (where idx = 0 or not (coalesce(data->>4, '') = any (p_ngoai))), '[]'::jsonb))
   from sheet_rows where sheet = 'Phieu' $$;

-- danh mục vật tư gửi cho tài khoản bị hạn chế. p_kieu: 'that' giữ tồn đầu kỳ thật · 'khong' = 0 · 'gia' = số thay thế. Mã thuộc p_ngoai: 9e9 (màn hình hiện —).
create or replace function public.xem_vattu_(p_che_ten boolean, p_kieu text, p_ngoai text[]) returns jsonb
language sql stable security definer set search_path = public as
$$
  select jsonb_build_object('n', coalesce(max(idx), 0) + 1, 'syn', 0, 'rows', coalesce(jsonb_agg(jsonb_build_array(idx,
    case when idx = 0 then data else (
      select case when jsonb_array_length(d1) > 5 then jsonb_set(d1, '{5}',
               case when coalesce(data->>0, '') = any (p_ngoai) then '9000000000'::jsonb
                    when p_kieu = 'that' then coalesce(data->5, '0'::jsonb)
                    when p_kieu <> 'gia' then '0'::jsonb
                    when public.so_(data->>5) > 0 then to_jsonb(round(public.so_(data->>5) * public.he_so_gia_(data->>0), 1))
                    when coalesce(data->>2, '') = 'Bán thành phẩm' then to_jsonb(public.so_gia_btp_(data->>0))
                    else '0'::jsonb end) else d1 end
      from (select case when p_che_ten and coalesce(data->>2, '') in ('Nguyên liệu', 'Phụ gia / dung môi') and jsonb_array_length(data) > 1
                        then jsonb_set(data, '{1}', data->0) else data end as d1) z) end) order by idx), '[]'::jsonb))
  from sheet_rows where sheet = 'VatTu'
$$;
revoke all on function public.kho_cua_(jsonb) from public, anon, authenticated;
revoke all on function public.ma_ngoai_kho_(text[]) from public, anon, authenticated;
revoke all on function public.xem_phieu_kho_(text[]) from public, anon, authenticated;
revoke all on function public.xem_vattu_(boolean, text, text[]) from public, anon, authenticated;

-- có giới hạn kho thì cũng phải đọc qua hàm (không đọc thẳng bảng)
create or replace function public.qua_ham_(u nguoi_dung) returns boolean language sql immutable as
$$ select not public.la_toan_quyen_(u) and (coalesce(u.theo_lenh, false) or coalesce(u.khong_xem_ton, false) or not coalesce(u.xem_cong_thuc, false)
     or coalesce(array_length(u.kho_xem, 1), 0) > 0) $$;

create or replace function public.doc_tat_ca(p_biet jsonb default '{}', p_nhe boolean default false, p_nhu text default null, p_thu jsonb default null) returns jsonb
language plpgsql stable security definer set search_path = public as
$$
declare me nguoi_dung; u nguoi_dung; an text[]; lenh text[] := '{}'; ma text[] := '{}'; sp text[] := '{}';
  loc boolean; kt boolean; chete boolean; gia boolean; khoh boolean; ngoai text[] := '{}'; kieu text; pvh text := ''; r record; khoa text; tr jsonb; sheets jsonb := '{}'; doi text[] := '{}'; thu boolean := false;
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
      u.so_gia := coalesce((p_thu->>'so_gia')::boolean, u.so_gia);
      if p_thu ? 'kho_xem' then u.kho_xem := array(select jsonb_array_elements_text(p_thu->'kho_xem')); end if;
    end if;
  end if;
  an := public.trang_an_cua_(u);
  loc := not public.la_toan_quyen_(u) and coalesce(u.theo_lenh, false);
  kt := not public.la_toan_quyen_(u) and coalesce(u.khong_xem_ton, false);
  chete := not public.la_toan_quyen_(u) and not coalesce(u.xem_cong_thuc, false) and not loc;
  gia := kt and not loc and coalesce(u.so_gia, false);
  khoh := not public.la_toan_quyen_(u) and not loc and not kt and coalesce(array_length(u.kho_xem, 1), 0) > 0;
  if khoh then ngoai := public.ma_ngoai_kho_(u.kho_xem); end if;
  kieu := case when gia then 'gia' when loc or kt then 'khong' else 'that' end;
  if loc then
    lenh := public.pv_lenh_(u.ten); sp := public.pv_sp_(lenh); ma := public.pv_ma_(lenh);
    pvh := md5(lenh::text || '|' || ma::text || '|' || to_char(public.vn_nay_(), 'YYYYMMDD'));
  end if;
  for r in select sheet, ver from sheet_ver where sheet not like 'ao:%' and not (sheet = any (an)) order by sheet loop
    khoa := r.ver::text
      || case when loc and r.sheet in ('Phieu', 'CongThuc', 'DinhMucPL', 'BienBanSX') then ':' || pvh else '' end
      || case when r.sheet = 'VatTu' and (loc or kt or chete) then ':m' || (case when chete then '1' else '0' end) || (case when gia then 'g' else '' end) else '' end
      || case when khoh and r.sheet in ('Phieu', 'VatTu') then ':k' || md5(u.kho_xem::text) else '' end;
    if (p_biet->>r.sheet) is not distinct from khoa then continue; end if;
    doi := doi || r.sheet;
    if p_nhe then continue; end if;
    if r.sheet = 'Phieu' and loc then tr := public.xem_phieu_(u.ten, lenh, ma);
    elsif r.sheet = 'Phieu' and khoh then tr := public.xem_phieu_kho_(ngoai);
    elsif r.sheet = 'VatTu' and (loc or kt or chete or khoh) then tr := public.xem_vattu_(chete, kieu, ngoai);
    elsif r.sheet = 'CongThuc' and loc then tr := public.xem_theo_khoa_('CongThuc', sp);
    elsif r.sheet in ('DinhMucPL', 'BienBanSX') and loc then tr := public.xem_theo_khoa_(r.sheet, lenh);
    else
      select jsonb_build_object('n', coalesce(max(idx), 0) + 1, 'syn', 0, 'rows', coalesce(jsonb_agg(jsonb_build_array(idx, data) order by idx), '[]'::jsonb))
        into tr from sheet_rows where sheet = r.sheet;
    end if;
    sheets := sheets || jsonb_build_object(r.sheet, tr || jsonb_build_object('k', khoa, 'ver', r.ver,
      'loc', (loc and r.sheet in ('Phieu', 'CongThuc', 'DinhMucPL', 'BienBanSX')) or (khoh and r.sheet = 'Phieu') or (r.sheet = 'VatTu' and (loc or kt or chete or khoh))));
  end loop;
  return jsonb_build_object(
    'toi', jsonb_build_object('ten', u.ten, 'vai_tro', u.vai_tro, 'pham_vi', u.pham_vi, 'quyen_qc', u.quyen_qc, 'xem_cong_thuc', u.xem_cong_thuc,
                              'khong_xem_ton', u.khong_xem_ton, 'theo_lenh', u.theo_lenh, 'so_gia', coalesce(u.so_gia, false), 'kho_xem', to_jsonb(coalesce(u.kho_xem, '{}'::text[])), 'email', case when thu then null else u.email end),
    'xem_thu', thu, 'an', to_jsonb(an), 'doi', to_jsonb(doi),
    'pv', case when loc then jsonb_build_object('lenh', to_jsonb(lenh), 'sp', to_jsonb(sp), 'ma', to_jsonb(ma), 'gio', public.so_gio_mo_()) else null end,
    'sheets', sheets);
end $$;
revoke all on function public.doc_tat_ca(jsonb, boolean, text, jsonb) from public;
grant execute on function public.doc_tat_ca(jsonb, boolean, text, jsonb) to authenticated;

create or replace function public.ghi_nhieu(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as
$$
declare me nguoi_dung; s jsonb; v bigint; out jsonb := '{}'; an text[]; loc boolean; kt boolean; chete boolean; sh text; r jsonb; cu jsonb; moi jsonb; i int;
  lenh text[] := '{}'; ma text[] := '{}'; tu text; khoh boolean; ngoai text[] := '{}'; truoc jsonb; g record; sau numeric; bb_am boolean; kt_ma text[];
begin
  select * into me from nguoi_dung where auth_uid = auth.uid();
  if not found then raise exception 'Vui lòng đăng nhập.'; end if;
  an := public.trang_an_cua_(me);
  loc := not public.la_toan_quyen_(me) and coalesce(me.theo_lenh, false);
  kt := not public.la_toan_quyen_(me) and coalesce(me.khong_xem_ton, false);
  chete := not public.la_toan_quyen_(me) and not coalesce(me.xem_cong_thuc, false) and not loc;
  khoh := not public.la_toan_quyen_(me) and not loc and not kt and coalesce(array_length(me.kho_xem, 1), 0) > 0;
  if khoh then ngoai := public.ma_ngoai_kho_(me.kho_xem); end if;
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
    if sh = 'VatTu' and (loc or kt or chete or khoh) then
      if coalesce((s->>'replace')::boolean, false) then raise exception 'Tài khoản % không được ghi lại cả trang %.', me.ten, sh; end if;
      s := jsonb_set(s, '{rows}', coalesce((
        select jsonb_agg(jsonb_build_array((e->>0)::int,
          case when o.data is null or (e->>0)::int = 0 then e->1 else (
            select case when chete and jsonb_array_length(m1) > 1 and jsonb_array_length(o.data) > 1 and coalesce(o.data->>2, '') in ('Nguyên liệu', 'Phụ gia / dung môi')
                        then jsonb_set(m1, '{1}', o.data->1) else m1 end
            from (select case when jsonb_array_length(e->1) > 5 and jsonb_array_length(o.data) > 5 then jsonb_set(e->1, '{5}', o.data->5) else e->1 end as m1) z) end))
        from jsonb_array_elements(s->'rows') e left join sheet_rows o on o.sheet = 'VatTu' and o.idx = (e->>0)::int), '[]'::jsonb));
    end if;
    -- chỉ xem một số kho: không ghi lại cả trang phiếu, không lập / sửa phiếu của vật tư thuộc kho không được xem
    if khoh and sh = 'Phieu' then
      if coalesce((s->>'replace')::boolean, false) then raise exception 'Tài khoản % không được ghi lại cả trang %.', me.ten, sh; end if;
      if exists (select 1 from jsonb_array_elements(s->'rows') e left join sheet_rows o on o.sheet = 'Phieu' and o.idx = (e->>0)::int
                 where (e->>0)::int > 0 and (coalesce(e->1->>4, '') = any (ngoai) or coalesce(o.data->>4, '') = any (ngoai))) then
        raise exception 'Không lập được phiếu cho vật tư này. Liên hệ Quản lý.'; end if;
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
    theo_lenh = coalesce((p_quyen->>'theo_lenh')::boolean, theo_lenh),
    so_gia = coalesce((p_quyen->>'so_gia')::boolean, so_gia),
    kho_xem = case when p_quyen ? 'kho_xem' then array(select jsonb_array_elements_text(p_quyen->'kho_xem')) else kho_xem end
  where ten = p_ten;
  return (select jsonb_build_object('ten', ten, 'vai_tro', vai_tro, 'xem_cong_thuc', coalesce(xem_cong_thuc, false), 'khong_xem_ton', khong_xem_ton, 'theo_lenh', theo_lenh, 'so_gia', so_gia, 'kho_xem', to_jsonb(coalesce(kho_xem, '{}'::text[])))
          from nguoi_dung where ten = p_ten);
end $$;
revoke all on function public.dat_quyen(text, jsonb) from public;
grant execute on function public.dat_quyen(text, jsonb) to authenticated;

commit;

select ten, vai_tro, coalesce(xem_cong_thuc, false) as xem_cong_thuc, khong_xem_ton, theo_lenh, so_gia, kho_xem from nguoi_dung order by vai_tro, ten;
