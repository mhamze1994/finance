# دیدبان — React / Vite / NestJS MVP

ساختار واقعی MVP بدون دیتابیس:

- `apps/web`: React + TypeScript + Vite
- `apps/api`: NestJS + TypeScript
- تم: سرمه‌ای/بنفش یکدست با الهام از تصویر مرجع
- API فعلی: `GET /api/v1/health` و `GET /api/v1/projects`

## اجرا با Docker

```bash
docker compose up --build -d
```

وب: `http://localhost:3000` — API: `http://localhost:3001/api/v1/health`
