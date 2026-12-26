-- SỔ KHO · SỐ HIỂN THỊ THAY THẾ cho tài khoản "không xem tồn kho" (27/12/2026). Chạy 1 lần trong Supabase SQL Editor, SAU file 22.
-- Chạy lại được, KHÔNG mất dữ liệu, không đổi số liệu kho.
--
-- Ý anh Ghel: tài khoản bị chặn xem tồn vẫn thấy mục Tồn kho có số như bình thường, nhưng KHÔNG phải số thật.
--   • Cột mới so_gia: bật kèm "không xem tồn" thì máy chủ gửi "tồn đầu kỳ × một hệ số cố định riêng từng mã" (0,15 – 0,55 hoặc 1,8 – 4,0) thay cho số 0.
--     Bán thành phẩm (không có tồn đầu kỳ): số bịa từ mã, không liên quan tồn thật.
--     Không có phiếu nhập / xuất nào đi kèm → không suy ngược ra số thật. Thành phẩm, bao bì: hiện 0.
--   • Quản lý bật / tắt trong Sổ Kho: Phân quyền → cột "Hiện số thay thế".
begin;

alter table nguoi_dung add column if not exists so_gia boolean not null default false;

-- hệ số cố định của từng mã (cùng mã luôn ra cùng hệ số)
create or replace function public.he_so_gia_(p_ma text) returns numeric language sql immutable as
$$ select case when h % 2 = 0 then 0.15 + ((h / 2) % 1000) / 1000.0 * 0.40      -- nửa số mã: chỉ còn 0,15 – 0,55 lần
              else 1.80 + ((h / 2) % 1000) / 1000.0 * 2.20 end                  -- nửa còn lại: gấp 1,8 – 4,0 lần
   from (select abs(hashtext(coalesce(p_ma, ''))) as h) z $$;

-- bán thành phẩm không có tồn đầu kỳ: số bịa hoàn toàn từ mã (không dính gì tới tồn thật); khoảng 3/10 mã để 0
create or replace function public.so_gia_btp_(p_ma text) returns numeric language sql immutable as
$$ select case when h % 10 < 3 then 0 else round(20 + ((h / 10) % 2480) + ((h / 7) % 10) / 10.0, 1) end
   from (select abs(hashtext('btp:' || coalesce(p_ma, ''))) as h) z $$;

create or replace function public.xem_vattu_(p_che_ten boolean, p_gia boolean) returns jsonb
language sql stable security definer set search_path = public as
$$
  select jsonb_build_object('n', coalesce(max(idx), 0) + 1, 'syn', 0, 'rows', coalesce(jsonb_agg(jsonb_build_array(idx,
    case when idx = 0 then data else (
      select case when jsonb_array_length(d1) > 5 then jsonb_set(d1, '{5}',
               case when not p_gia then '0'::jsonb
                    when public.so_(data->>5) > 0 then to_jsonb(round(public.so_(data->>5) * public.he_so_gia_(data->>0), 1))
                    when coalesce(data->>2, '') = 'Bán thành phẩm' then to_jsonb(public.so_gia_btp_(data->>0))
                    else '0'::jsonb end) else d1 end
      from (select case when p_che_ten and coalesce(data->>2, '') in ('Nguyên liệu', 'Phụ gia / dung môi') and jsonb_array_length(data) > 1
                        then jsonb_set(data, '{1}', data->0) else data end as d1) z) end) order by idx), '[]'::jsonb))
  from sheet_rows where sheet = 'VatTu'
$$;
revoke all on function public.xem_vattu_(boolean, boolean) from public, anon, authenticated;
revoke all on function public.he_so_gia_(text) from public, anon, authenticated;
revoke all on function public.so_gia_btp_(text) from public, anon, authenticated;

create or replace function public.doc_tat_ca(p_biet jsonb default '{}', p_nhe boolean default false, p_nhu text default null, p_thu jsonb default null) returns jsonb
language plpgsql stable security definer set search_path = public as
$$
declare me nguoi_dung; u nguoi_dung; an text[]; lenh text[] := '{}'; ma text[] := '{}'; sp text[] := '{}';
  loc boolean; kt boolean; chete boolean; gia boolean; pvh text := ''; r record; khoa text; tr jsonb; sheets jsonb := '{}'; doi text[] := '{}'; thu boolean := false;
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
    end if;
  end if;
  an := public.trang_an_cua_(u);
  loc := not public.la_toan_quyen_(u) and coalesce(u.theo_lenh, false);
  kt := not public.la_toan_quyen_(u) and coalesce(u.khong_xem_ton, false);
  chete := not public.la_toan_quyen_(u) and not coalesce(u.xem_cong_thuc, false) and not loc;
  gia := kt and not loc and coalesce(u.so_gia, false);
  if loc then
    lenh := public.pv_lenh_(u.ten); sp := public.pv_sp_(lenh); ma := public.pv_ma_(lenh);
    pvh := md5(lenh::text || '|' || ma::text || '|' || to_char(public.vn_nay_(), 'YYYYMMDD'));
  end if;
  for r in select sheet, ver from sheet_ver where sheet not like 'ao:%' and not (sheet = any (an)) order by sheet loop
    khoa := r.ver::text
      || case when loc and r.sheet in ('Phieu', 'CongThuc', 'DinhMucPL', 'BienBanSX') then ':' || pvh else '' end
      || case when r.sheet = 'VatTu' and (loc or kt or chete) then ':m' || (case when chete then '1' else '0' end) || (case when gia then 'g' else '' end) else '' end;
    if (p_biet->>r.sheet) is not distinct from khoa then continue; end if;
    doi := doi || r.sheet;
    if p_nhe then continue; end if;
    if r.sheet = 'Phieu' and loc then tr := public.xem_phieu_(u.ten, lenh, ma);
    elsif r.sheet = 'VatTu' and (loc or kt or chete) then tr := public.xem_vattu_(chete, gia);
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
                              'khong_xem_ton', u.khong_xem_ton, 'theo_lenh', u.theo_lenh, 'so_gia', coalesce(u.so_gia, false), 'email', case when thu then null else u.email end),
    'xem_thu', thu, 'an', to_jsonb(an), 'doi', to_jsonb(doi),
    'pv', case when loc then jsonb_build_object('lenh', to_jsonb(lenh), 'sp', to_jsonb(sp), 'ma', to_jsonb(ma), 'gio', public.so_gio_mo_()) else null end,
    'sheets', sheets);
end $$;
revoke all on function public.doc_tat_ca(jsonb, boolean, text, jsonb) from public;
grant execute on function public.doc_tat_ca(jsonb, boolean, text, jsonb) to authenticated;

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
    so_gia = coalesce((p_quyen->>'so_gia')::boolean, so_gia)
  where ten = p_ten;
  return (select jsonb_build_object('ten', ten, 'vai_tro', vai_tro, 'xem_cong_thuc', coalesce(xem_cong_thuc, false), 'khong_xem_ton', khong_xem_ton, 'theo_lenh', theo_lenh, 'so_gia', so_gia)
          from nguoi_dung where ten = p_ten);
end $$;
revoke all on function public.dat_quyen(text, jsonb) from public;
grant execute on function public.dat_quyen(text, jsonb) to authenticated;

commit;

select ten, vai_tro, coalesce(xem_cong_thuc, false) as xem_cong_thuc, khong_xem_ton, theo_lenh, so_gia from nguoi_dung order by vai_tro, ten;
