-- SỔ KHO · VÁ BẢO MẬT (26/12/2026). Chạy 1 lần trong Supabase SQL Editor. Chạy lại được, KHÔNG mất dữ liệu, không đổi số liệu kho.
--
-- Trước bản vá: hễ đăng nhập được là đọc được MỌI trang trên máy chủ (kể cả trang công thức), việc "không xem công thức" chỉ là ẩn trên màn hình.
-- Sau bản vá, MÁY CHỦ tự chặn:
--   1. Tài khoản không có quyền xem công thức → không đọc được 4 trang: CongThuc, DinhMucPL, BienBanSX, PhongRD.
--   2. Tài khoản gắn "không xem tồn" → không đọc được Phieu, TonKho, PhieuXNB (như file 19).
--   3. Không ai ghi được vào trang mình không được đọc; "Chỉ xem" chỉ ghi được sổ Gửi mẫu (xác nhận nhận bản cứng).
--   4. Các bảng cũ (số liệu đến 30/10/2026, có cả bảng công thức cũ) và danh sách tài khoản: chỉ Quản lý đọc được.
--   5. Tắt quyền xem công thức của: Phạm Thị Thùy Linh, Lê Thị Bích Phương, Lê Thị Trúc Thanh.
-- Quản lý và tài khoản Hệ thống (sao lưu, báo cáo hằng ngày): không bị ảnh hưởng. Tiên, Nhi: giữ nguyên như đang dùng.
begin;

alter table nguoi_dung add column if not exists khong_xem_ton boolean not null default false;

create or replace function public.da_dang_nhap() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from nguoi_dung where auth_uid = auth.uid()) $$;
grant execute on function public.da_dang_nhap() to authenticated;

create or replace function public.co_vai_tro(vt text[]) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from nguoi_dung where auth_uid = auth.uid() and vai_tro = any(vt)) $$;

create or replace function public.khong_xem_ton() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select khong_xem_ton and vai_tro not in ('Quản lý', 'Hệ thống') from nguoi_dung where auth_uid = auth.uid()), false) $$;
grant execute on function public.khong_xem_ton() to authenticated;

-- Danh sách trang mà người đang đăng nhập KHÔNG được đọc. (Phải khớp anTrang() trong gas-shim.js.)
create or replace function public.trang_an() returns text[]
language sql stable security definer set search_path = public as
$$
  select case when u.vai_tro in ('Quản lý', 'Hệ thống') then '{}'::text[]
    else (case when coalesce(u.xem_cong_thuc, false) then '{}'::text[] else array['CongThuc', 'DinhMucPL', 'BienBanSX', 'PhongRD'] end)
      || (case when coalesce(u.khong_xem_ton, false) then array['Phieu', 'TonKho', 'PhieuXNB'] else '{}'::text[] end) end
  from nguoi_dung u where u.auth_uid = auth.uid()
$$;
revoke all on function public.trang_an() from public;
grant execute on function public.trang_an() to authenticated;

-- 1 + 2. Đọc dữ liệu: phải đăng nhập và trang không nằm trong danh sách bị ẩn. Số phiên bản trang (sheet_ver) cũng ẩn theo,
--        để máy của người bị chặn không lưu "bản rỗng" của trang đó.
drop policy if exists doc on sheet_rows;
create policy doc on sheet_rows for select to authenticated
  using ((select public.da_dang_nhap()) and not (sheet = any ((select public.trang_an())::text[])));
drop policy if exists doc on sheet_ver;
create policy doc on sheet_ver for select to authenticated
  using ((select public.da_dang_nhap()) and not (sheet = any ((select public.trang_an())::text[])));

-- 3. Ghi dữ liệu
create or replace function public.ghi_nhieu(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as
$$
declare me nguoi_dung; s jsonb; v bigint; out jsonb := '{}'; an text[];
begin
  select * into me from nguoi_dung where auth_uid = auth.uid();
  if not found then raise exception 'Vui lòng đăng nhập.'; end if;
  an := coalesce(public.trang_an(), '{}'::text[]);
  for s in select * from jsonb_array_elements(p) loop
    if me.vai_tro = 'Chỉ xem' and (s->>'sheet') not in ('GuiMau', 'NhatKy') then raise exception 'Tài khoản "Chỉ xem" không được ghi dữ liệu.'; end if;
    if (s->>'sheet') = any (an) then raise exception 'Tài khoản % không được ghi trang %.', me.ten, s->>'sheet'; end if;
    insert into sheet_ver(sheet) values (s->>'sheet') on conflict do nothing;
    select ver into v from sheet_ver where sheet = s->>'sheet' for update;
    if v <> (s->>'base_ver')::bigint then raise exception 'DU_LIEU_DOI|%', s->>'sheet'; end if;
    if coalesce((s->>'replace')::boolean, false) then delete from sheet_rows where sheet = s->>'sheet'; end if;
    insert into sheet_rows(sheet, idx, data)
      select s->>'sheet', (r->>0)::int, r->1 from jsonb_array_elements(s->'rows') r
      on conflict (sheet, idx) do update set data = excluded.data;
    update sheet_ver set ver = ver + 1, updated_at = now(), updated_by = me.ten where sheet = s->>'sheet' returning ver into v;
    out := out || jsonb_build_object(s->>'sheet', v);
  end loop;
  return out;
end $$;
revoke all on function public.ghi_nhieu(jsonb) from public;
grant execute on function public.ghi_nhieu(jsonb) to authenticated;

-- 4a. Bảng cũ (bản web không dùng nữa; còn số liệu đến 30/10/2026, gồm bảng công thức cũ): chỉ Quản lý / Hệ thống đọc
do $$ declare t text; begin
  foreach t in array array['vat_tu','phieu','lenh_sx','cong_thuc','qc_lo','ty_trong_lo','ham_luong_lo','ho_so_lo','anh_nhap','phieu_xnb','lenh_dg','quy_cach_dg','cai_dat'] loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table %I enable row level security', t);
      execute format('drop policy if exists doc on %I', t);
      execute format('create policy doc on %I for select to authenticated using (public.co_vai_tro(array[''Quản lý'', ''Hệ thống'']))', t);
    end if;
  end loop;
  -- bảng tính sẵn tồn kho của bản cũ: không cho đọc trực tiếp nữa
  foreach t in array array['ton_kho','ton_lo','lo_qc'] loop
    if to_regclass('public.' || t) is not null then execute format('revoke all on %I from anon, authenticated', t); end if;
  end loop;
end $$;
-- hàm ghi của bản cũ (ghi vào bảng cũ): khoá lại
do $$ declare f text; begin
  foreach f in array array['public.luu_phieu(jsonb)', 'public.huy_phieu(text, text)', 'public.luu_qc(text, text, text, text)'] loop
    if to_regprocedure(f) is not null then execute format('revoke all on function %s from public, anon, authenticated', f); end if;
  end loop;
end $$;

-- 4b. Danh sách tài khoản (email nội bộ, quyền của từng người): mỗi người chỉ thấy dòng của mình; Quản lý / Hệ thống thấy tất cả
drop policy if exists doc on nguoi_dung;
create policy doc on nguoi_dung for select to authenticated
  using (auth_uid = auth.uid() or public.co_vai_tro(array['Quản lý', 'Hệ thống']));

-- 5. Tắt quyền xem công thức
update nguoi_dung set xem_cong_thuc = false where ten in ('Phạm Thị Thùy Linh', 'Lê Thị Bích Phương', 'Lê Thị Trúc Thanh');

commit;

-- KẾT QUẢ: quyền từng tài khoản sau khi vá (cột trang_bi_an: các trang máy chủ không trả cho người đó)
select ten, vai_tro, coalesce(xem_cong_thuc, false) as xem_cong_thuc, khong_xem_ton,
  case when vai_tro in ('Quản lý', 'Hệ thống') then '(không ẩn trang nào)'
    else concat_ws(', ', case when not coalesce(xem_cong_thuc, false) then 'CongThuc, DinhMucPL, BienBanSX, PhongRD' end,
                         case when khong_xem_ton then 'Phieu, TonKho, PhieuXNB' end) end as trang_bi_an
from nguoi_dung order by vai_tro, ten;
-- Bật lại sau này (ví dụ):  update nguoi_dung set xem_cong_thuc = true where ten = 'Phạm Thị Thùy Linh';
