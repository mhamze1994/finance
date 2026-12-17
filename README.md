# دیدبان — React / Vite / NestJS MVP

ساختار staging با SQLite:

- `apps/web`: React + TypeScript + Vite
- `apps/api`: NestJS + TypeScript
- تم: سرمه‌ای/بنفش یکدست با الهام از تصویر مرجع
- API: احراز هویت، کاربران، نقش‌های `ADMIN` و `ADVISOR`، پروژه‌ها و اعضای پروژه
- دیتابیس: SQLite در مسیر `data/didban.sqlite`؛ برای مهاجرت بعدی، `DB_DRIVER=postgres` و `DATABASE_URL` قابل استفاده است.

## ورود اولیه

کاربر ADMIN اولیه در اولین اجرای API ساخته می‌شود:

- username: `admin`
- password: `ChangeMe123!`

این رمز باید بلافاصله در محیط staging تغییر کند.

## اجرا با Docker

```bash
docker compose up --build -d
```

وب: `http://localhost:3000` — API: `http://localhost:3001/api/v1/health`
