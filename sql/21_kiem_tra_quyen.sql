-- SỔ KHO · KIỂM TRA QUYỀN ĐỌC CỦA TỪNG TÀI KHOẢN (chỉ đọc, không đổi gì). Chạy trong Supabase SQL Editor SAU file 20.
-- Máy chủ lần lượt "đóng vai" từng tài khoản rồi đếm xem tài khoản đó đọc được bao nhiêu dòng ở từng nhóm trang.
-- Đọc kết quả: cột cong_thuc, dinh_muc_bien_ban_rd phải = 0 với người không có quyền xem công thức;
--              cột phieu_kho phải = 0 với người gắn "không xem tồn"; cột bang_cu phải = 0 với mọi người trừ Quản lý / Hệ thống.
drop table if exists pg_temp.kq_quyen;
create temp table kq_quyen (ten text, vai_tro text, xem_cong_thuc boolean, khong_xem_ton boolean, so_trang int, tong_dong int,
  cong_thuc int, dinh_muc_bien_ban_rd int, phieu_kho int, vat_tu int, lenh_sx int, bang_cu int, thay_tai_khoan int);

do $$
declare u record; n int[]; n_cu int;
begin
  for u in select ten, vai_tro, coalesce(xem_cong_thuc, false) as ct, khong_xem_ton as kt, auth_uid from nguoi_dung where auth_uid is not null order by ten loop
    perform set_config('request.jwt.claims', json_build_object('sub', u.auth_uid, 'role', 'authenticated')::text, true);
    perform set_config('request.jwt.claim.sub', u.auth_uid::text, true);
    set local role authenticated;
    n_cu := 0;
    if to_regclass('public.cong_thuc') is not null then execute 'select count(*) from public.cong_thuc' into n_cu; end if;
    execute 'select array[
        (select count(*) from public.sheet_ver),
        (select count(*) from public.sheet_rows),
        (select count(*) from public.sheet_rows where sheet = ''CongThuc''),
        (select count(*) from public.sheet_rows where sheet in (''DinhMucPL'', ''BienBanSX'', ''PhongRD'')),
        (select count(*) from public.sheet_rows where sheet in (''Phieu'', ''TonKho'', ''PhieuXNB'')),
        (select count(*) from public.sheet_rows where sheet = ''VatTu''),
        (select count(*) from public.sheet_rows where sheet = ''LenhSX''),
        (select count(*) from public.nguoi_dung)]::int[]' into n;
    reset role;
    insert into kq_quyen values (u.ten, u.vai_tro, u.ct, u.kt, n[1], n[2], n[3], n[4], n[5], n[6], n[7], n_cu, n[8]);
  end loop;
  perform set_config('request.jwt.claims', '', true);
  perform set_config('request.jwt.claim.sub', '', true);
end $$;

select * from kq_quyen order by vai_tro, ten;
