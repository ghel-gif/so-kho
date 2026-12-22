-- SỔ KHO · chặn một tài khoản xem tồn kho (22/12/2026). Chạy 1 lần trong Supabase SQL Editor. Chạy lại được, không mất dữ liệu.
-- Tài khoản gắn khong_xem_ton = true: máy chủ KHÔNG trả các trang phiếu kho (Phieu, TonKho, PhieuXNB) → không tính ra được tồn kho, lô, lịch sử nhập xuất.
-- Các trang khác (lệnh, gửi mẫu, biểu mẫu…) vẫn xem như cũ. Tài khoản Quản lý không bị ảnh hưởng dù có gắn cờ.
begin;

alter table nguoi_dung add column if not exists khong_xem_ton boolean not null default false;

create or replace function public.da_dang_nhap() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from nguoi_dung where auth_uid = auth.uid()) $$;
grant execute on function public.da_dang_nhap() to authenticated;

create or replace function public.khong_xem_ton() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select khong_xem_ton and vai_tro <> 'Quản lý' from nguoi_dung where auth_uid = auth.uid()), false) $$;
grant execute on function public.khong_xem_ton() to authenticated;

drop policy if exists doc on sheet_rows;
create policy doc on sheet_rows for select to authenticated
  using (public.da_dang_nhap() and not (public.khong_xem_ton() and sheet in ('Phieu', 'TonKho', 'PhieuXNB')));

-- bảng cũ (nếu còn): cũng không cho đọc phiếu kho
do $$ declare t text; begin
  foreach t in array array['phieu', 'phieu_xnb'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop policy if exists doc on %I', t);
      execute format('create policy doc on %I for select to authenticated using (public.da_dang_nhap() and not public.khong_xem_ton())', t);
    end if;
  end loop; end $$;

-- gắn cờ cho tài khoản cần chặn
update nguoi_dung set khong_xem_ton = true where ten = 'Lê Thị Trúc Thanh';

commit;

-- kiểm tra
select ten, vai_tro, khong_xem_ton from nguoi_dung order by ten;
-- Bỏ chặn sau này:  update nguoi_dung set khong_xem_ton = false where ten = 'Lê Thị Trúc Thanh';
