-- SỔ KHO · TÀI KHOẢN "THEO LỆNH": XEM ĐƯỢC 7 NGÀY, HÀNG MỚI NHẬP KHO CŨNG 7 NGÀY (28/12/2026). Chạy 1 lần trong Supabase SQL Editor, SAU file 22–24.
-- Chạy lại được, KHÔNG mất dữ liệu, không đổi số liệu kho.
--
-- Ý anh Ghel:
--   • Lệnh được giao: thấy tồn kho + công thức tới 7 ngày sau khi xong lệnh (trước là 72 giờ).
--   • Hàng mới nhập kho (phiếu Nhập không thuộc lệnh nào — mua về, khách gửi, chuyển kho đến): trong 7 ngày kể từ ngày nhập,
--     tài khoản theo lệnh thấy phiếu nhập đó và số tồn thật của mã vừa nhập.
--   • Muốn đổi số ngày: thêm dòng "Số giờ xem sau khi xong lệnh" ở trang CaiDat (ví dụ 168 = 7 ngày).
begin;

create or replace function public.so_gio_mo_() returns int language sql stable security definer set search_path = public as
$$ select coalesce((select nullif(so_(data->>1), 0)::int from sheet_rows where sheet = 'CaiDat' and btrim(data->>0) = 'Số giờ xem sau khi xong lệnh' limit 1), 168) $$;

-- ngày sớm nhất còn trong hạn xem (YYYY-MM-DD)
create or replace function public.tu_ngay_mo_() returns text language sql stable security definer set search_path = public as
$$ select to_char(public.vn_nay_() - make_interval(hours => public.so_gio_mo_()), 'YYYY-MM-DD') $$;

-- vật tư trong phạm vi: của lệnh được giao + mã có phiếu nhập kho (không thuộc lệnh) trong hạn xem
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
    select ph.data->>4 from sheet_rows ph where ph.sheet = 'Phieu' and ph.idx > 0 and ph.data->>3 = 'Nhập' and coalesce(ph.data->>12, '') = ''
      and coalesce(ph.data->>2, '') ~ '^\d{4}-\d{2}-\d{2}' and left(ph.data->>2, 10) >= public.tu_ngay_mo_()
    union
    select (regexp_matches(coalesce(x.data->>2, '') || coalesce(x.data->>1, ''), '"ma"\s*:\s*"([^"]+)"', 'g'))[1]
      from sheet_rows x where x.sheet in ('LenhDG', 'DinhMucPL') and x.idx > 0 and x.data->>0 = any (p_lenh)
  ) q where coalesce(m, '') <> ''
$$;

-- phiếu được thấy nguyên dòng: của lệnh trong phạm vi · tự lập trong hạn · phiếu nhập kho (không thuộc lệnh) trong hạn
create or replace function public.phieu_thay_(d jsonb, p_ten text, p_lenh text[], p_tu text) returns boolean language sql immutable as
$$
  select (coalesce(d->>12, '') <> '' and (d->>12) = any (p_lenh))
      or (btrim(coalesce(d->>10, '')) = p_ten and coalesce(d->>1, '') ~ '^\d{4}-\d{2}-\d{2} \d{2}:' and (d->>1) >= p_tu)
      or (d->>3 = 'Nhập' and coalesce(d->>12, '') = '' and coalesce(d->>2, '') ~ '^\d{4}-\d{2}-\d{2}' and left(d->>2, 10) >= left(p_tu, 10))
$$;
revoke all on function public.tu_ngay_mo_() from public, anon, authenticated;

commit;

select public.so_gio_mo_() as so_gio_xem, public.tu_ngay_mo_() as xem_tu_ngay;
