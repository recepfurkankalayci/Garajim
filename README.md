# Garajım Backend API

## 1. Proje Özeti

Garajım Backend API araç ve bakım kayıtlarını yönetir, periyodik bakım durumunu hesaplar ve rol tabanlı erişim sağlar. Gemini API tabanlı filo asistanı, araç ve bakım verileriyle ilgili soruları tool-calling ile yanıtlar.

## 2. Kullanılan Teknolojiler

- **Çalışma zamanı ve API:** Node.js 20, Express 5
- **Veri:** PostgreSQL, Prisma 7
- **Kimlik doğrulama ve doğrulama:** JWT, bcryptjs, Zod
- **AI ve günlükleme:** Gemini API, Winston
- **Dokümantasyon ve dağıtım:** Swagger, Docker, Docker Compose
- **Test:** Jest, Supertest

## 3. Proje Mimarisi / Klasör Yapısı

```text
.
├── .github/workflows/
├── docs/
├── prisma/
│   └── migrations/
├── src/
│   ├── controller/
│   ├── services/
│   ├── repositories/
│   ├── router/
│   ├── middleware/
│   ├── validations/
│   ├── constants/
│   ├── utils/
│   └── test/
├── Dockerfile
├── docker-compose.yaml
├── package.json
├── prisma.config.ts
└── swagger-output.json
```

## 4. Veritabanı Şeması

![Garajım Veritabanı ER Diyagramı](./docs/erd.svg)

- **User:** E-posta, ad, parola, telefon ve rol bilgilerini tutar; kullanıcıların birden çok aracı olabilir.
- **Cars:** Araç bilgilerini, yakıt türünü ve sahibini tutar; plaka aynı kullanıcı için benzersizdir.
- **Care:** Araçlara bağlı bakım türü, kilometre, maliyet ve işlem tarihi bilgilerini tutar.

## 5. API Endpoint Tablosu

Korunan rotalar JWT ister; belirtilen istek doğrulamaları Zod ile yapılır. Auth ve AI rotalarında ayrıca özel rate limit uygulanır.

| Method | Path | Yetki / Middleware | Açıklama |
|---|---|---|---|
| `GET` | `/health` | Kimlik doğrulama yok | Veritabanı bağlantısını kontrol eder. |
| `GET` | `/api-docs` | Kimlik doğrulama yok; production dışında ve Swagger belgesi varsa | Swagger UI'ı sunar. |
| `POST` | `/auth/register` | `authLimiter`, kayıt gövdesi doğrulaması | Kullanıcı hesabı oluşturur. |
| `POST` | `/auth/login` | `authLimiter`, giriş gövdesi doğrulaması | Giriş yapar ve JWT döndürür. |
| `GET` | `/araclar/listele` | JWT | Kullanıcının araçlarını listeler. |
| `GET` | `/araclar/filtrele` | JWT, sorgu doğrulaması | Araçları filtreler. |
| `POST` | `/araclar/ekle` | JWT, gövde doğrulaması | Araç ekler. |
| `GET` | `/araclar/:id` | JWT, `id` doğrulaması | Araç bilgisi getirir. |
| `PUT` | `/araclar/:id` | JWT, `id` ve gövde doğrulaması | Aracı günceller. |
| `DELETE` | `/araclar/:id` | JWT, `id` doğrulaması | Aracı siler. |
| `GET` | `/bakimlar/listele` | JWT | Bakım kayıtlarını listeler. |
| `GET` | `/bakimlar/filtrele` | JWT, sorgu doğrulaması | Bakım kayıtlarını filtreler. |
| `POST` | `/bakimlar/olustur` | JWT, gövde doğrulaması | Bakım kaydı oluşturur. |
| `GET` | `/bakimlar/:id` | JWT, `id` doğrulaması | Bakım kaydı getirir. |
| `PUT` | `/bakimlar/:id` | JWT, `id` ve gövde doğrulaması | Bakım kaydını günceller. |
| `DELETE` | `/bakimlar/:id` | JWT, `id` doğrulaması | Bakım kaydını siler. |
| `GET` | `/bakimlar/durum/:carId` | JWT | Aracın bakım durum raporunu getirir. |
| `GET` | `/kullanicilar/listele` | JWT, ADMIN | Kullanıcıları listeler. |
| `GET` | `/kullanicilar/filtrele` | JWT, ADMIN | Kullanıcıları filtreler. |
| `POST` | `/kullanicilar/olustur` | JWT | Kullanıcı oluşturur. |
| `GET` | `/kullanicilar/:id` | JWT, ADMIN, `id` doğrulaması | Kullanıcı kaydı getirir. |
| `PUT` | `/kullanicilar/:id` | JWT, gövde doğrulaması | Kullanıcı profilini günceller. |
| `DELETE` | `/kullanicilar/:id` | JWT, `id` doğrulaması | Kullanıcı kaydını siler. |
| `POST` | `/ai/chat` | JWT, AI rate limiter, gövde doğrulaması | Filo asistanına mesaj gönderir. |

Bakım durumu `GECIKTI`, `YAKLASTI`, `GUNCEL` veya `KAYIT_YOK` olabilir; ADMIN kontrolü kullanıcı listeleme ve kullanıcı getirme rotalarında uygulanır.

## 6. Ortam Değişkenleri

Örnek değerler ve tüm değişkenler için `.env.example` dosyasına bakın.

| Değişken | Zorunlu mu? | Açıklama |
|---|---|---|
| `DATABASE_URL` | Evet | PostgreSQL bağlantı adresi. |
| `DB_PASSWORD` | Docker Compose için evet | Compose içindeki PostgreSQL parolası. |
| `NODE_ENV` | Hayır | Çalışma ortamı. |
| `PORT` | Hayır | HTTP portu; varsayılan `3000`. |
| `CORS_ORIGIN` | Hayır | İzin verilen origin veya virgülle ayrılmış origin listesi. |
| `JWT_SECRET` | Korunan rotalar için evet | JWT imzalama ve doğrulama anahtarı. |
| `GEMINI_API_KEY` | AI kullanımı için evet | Gemini API anahtarı. |

## 7. Kurulum ve Çalıştırma

`.env.example` dosyasını `.env` olarak kopyalayıp bağlantı ve gizli anahtarları ayarlayın. Yerel PostgreSQL çalışırken proje kökünde:

```sh
npm ci
npx prisma generate
npx prisma migrate deploy
npm start
```

Docker Compose ile API ve PostgreSQL'i başlatmak için `.env` içinde `DB_PASSWORD` belirleyip çalıştırın:

```sh
docker compose up --build
```

## 8. Testler

- `npm test` — canlı AI test dosyası hariç Jest testlerini çalıştırır.
- `npm run test:ai-live` — canlı Gemini uçtan uca testlerini çalıştırır; Gemini anahtarı, JWT anahtarı, migration'ları uygulanmış veritabanı ve seed verisi gerekir.

## 9. CI Süreci

GitHub Actions, `main` dalına push ve pull requestlerde Node.js 20 ve PostgreSQL 15 ile bağımlılıkları kurar, Prisma Client üretir, migration'ları uygular, `npm test` çalıştırır ve Docker imajını build eder.
