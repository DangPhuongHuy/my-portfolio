# Web Portfolio & Nhật ký Tiến độ Full-Stack (Bản V2 — Production-Ready)

Bộ mã nguồn hoàn chỉnh xây dựng trên **Next.js 15+ (App Router)**, **TypeScript**, **Tailwind CSS**, **Zod** và **Supabase (PostgreSQL + Auth MFA + Storage)** với cơ chế bảo mật 4 lớp Single-Admin và tốc độ cache tĩnh ISR.

---

## 1. Cài đặt & Khởi chạy trên máy cục bộ (Localhost)

```bash
# 1. Cài đặt các gói phụ thuộc
npm install

# 2. Tạo file biến môi trường từ mẫu
cp .env.example .env.local
```

Điền đầy đủ 4 biến môi trường trong `.env.local`:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
ADMIN_USER_ID=dan-uuid-tai-khoan-admin-cua-ban-vao-day
```

---

## 2. Thiết lập Cơ sở dữ liệu & Bảo mật Supabase

1. Tạo Project mới trên Supabase (chọn khu vực **Singapore `ap-southeast-1`**).
2. Mở **SQL Editor** trên Supabase Dashboard và chạy lần lượt 2 file trong thư mục `supabase/migrations/`:
   - `01_init_schema.sql`: Tạo 4 bảng (`profile`, `projects`, `posts`, `admin_users`), Indexes, Triggers và Storage Bucket `portfolio-media` (giới hạn 5MB & MIME ảnh).
   - `02_rls_security_policies.sql`: Kích hoạt toàn bộ Row Level Security (RLS) đối chiếu qua `public.is_admin()`.
3. Vào **Authentication → Providers → Email** (hoặc User Signups): **Tắt** `"Allow new users to sign up"`.
4. Vào **Authentication → Users → Add user → Create new user**: Tạo duy nhất 1 tài khoản Admin của bạn, sau đó sao chép **User UID** (UUID).
5. Dán UUID đó vào biến `ADMIN_USER_ID` trong `.env.local` và chạy câu lệnh SQL sau **1 lần duy nhất** trên Supabase SQL Editor (không lưu UUID thật vào Git):

```sql
INSERT INTO public.admin_users (user_id)
VALUES ('dan-uuid-tai-khoan-admin-cua-ban-vao-day');
```

6. Khởi chạy server phát triển:

```bash
npm run dev
```

- Trang công khai (Public ISR): `http://localhost:3000`
- Cổng đăng nhập Admin: `http://localhost:3000/login`
- Khu vực quản trị: `http://localhost:3000/admin` (tại đây bạn có thể quét mã QR để bật xác thực 2 lớp **MFA / TOTP** ngay trên Dashboard).

---

## 3. Lệnh kiểm tra chất lượng mã nguồn & Sinh Types

```bash
# Kiểm tra TypeScript nghiêm ngặt
npm run typecheck

# Kiểm tra ESLint
npm run lint

# Build thử Production để xác nhận các trang Public đạt chuẩn Static / ISR
npm run build

# Tự sinh lại TypeScript types từ Supabase CLI khi mở rộng schema
SUPABASE_PROJECT_ID=your_project_ref npm run gen:types
```

---

## 4. Triển khai Vercel & GitHub Actions Keep-Alive

1. Đẩy mã nguồn lên GitHub (file `.gitignore` đã khóa chặt `.env*.local`).
2. Import repository vào **Vercel**, khai báo đủ 4 biến môi trường (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ADMIN_USER_ID`) và nhấn **Deploy**.
3. Trên Supabase Dashboard (**Authentication → URL Configuration**), cập nhật **Site URL** thành tên miền Vercel của bạn.
4. Trên GitHub Repository (**Settings → Secrets and variables → Actions**), thêm 2 Repository Secrets để Cron Job tự động ping giữ Database Free Tier hoạt động 24/7:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
