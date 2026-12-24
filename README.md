# SellerOps — F-commerce Seller Ops

ফেসবুক পেজ সেলারদের জন্য বাংলা-প্রথম, মোবাইল-প্রথম অর্ডার ব্যবস্থাপনা সফটওয়্যার।
Next.js (App Router) + TypeScript + Tailwind CSS + Drizzle ORM + PostgreSQL।
সব প্যাকেজ ফ্রি/ওপেন সোর্স — ০ টাকা খরচ (Neon/Vercel ফ্রি টিয়ার)।

## দুই মোডে চলে

- **Demo মোড (DATABASE_URL নেই):** mock ডেটা (`lib/mock-data.ts`) দিয়ে সব পেজ চলে,
  লগইন ছাড়াই ড্যাশবোর্ড দেখা যায়। Live site DB যুক্ত হওয়ার আগ পর্যন্ত এভাবেই থাকবে — ভাঙবে না।
- **আসল মোড (DATABASE_URL আছে):** ইমেইল+পাসওয়ার্ড অ্যাকাউন্ট (scrypt hash, httpOnly
  session cookie), প্রতিটা দোকানের ডেটা আলাদা (shop-scoped query), অর্ডার/পণ্য/সেটিংস
  সব ডেটাবেসে সেভ হয়, অ্যাডমিন পেজ শুধু admin role-এর জন্য।

## নিজের PC-তে চালানো

আগে Node.js (v18 বা তার বেশি) ইনস্টল থাকতে হবে — nodejs.org থেকে ফ্রি।

```bash
cd app
npm install
npm run dev        # demo মোডে চলবে
```

তারপর ব্রাউজারে খুলুন: http://localhost:3000

## ডেটাবেস যুক্ত করা (Neon ফ্রি)

1. neon.tech-এ ফ্রি প্রজেক্ট বানিয়ে connection string নিন।
2. `.env.example` দেখে `.env` বানান — মূলত `DATABASE_URL` লাগবে।
   অ্যাডমিনের জন্য `ADMIN_EMAIL` / `ADMIN_PASSWORD`-ও দিন (শক্ত পাসওয়ার্ড!)।
3. টেবিল + প্রাথমিক ডেটা তৈরি করুন:

```bash
npm run db:setup   # migration + seed (per-entity idempotent — duplicate হয় না)
npm run build && npm start
```

Seed-এর নিয়ম (live DB-তে দুর্বল default পাসওয়ার্ড কখনো ব্যবহার হয় না):

- **প্যাকেজ** (Starter ৳499 / Growth ৳999 / Pro ৳1,999) সবসময় তৈরি হয়।
- **অ্যাডমিন** শুধু `ADMIN_PASSWORD` দিলেই তৈরি হয় — কোনো default পাসওয়ার্ড নেই,
  দুর্বল/পরিচিত পাসওয়ার্ডও গ্রহণ হয় না। `ADMIN_PASSWORD` ছাড়া প্রথম deploy হলেও
  site live হবে, signup চলবে, শুধু অ্যাডমিন থাকবে না; পরে env বসিয়ে
  redeploy করলেই অ্যাডমিন তৈরি হয়ে যাবে (আগের ডেটা থাকলেও)।
- **Demo ডেটা** (demo সেলার/দোকান/sample অর্ডার) শুধু opt-in:
  `DEMO_SELLER_PASSWORD` দিলে অথবা `SEED_DEMO=1` দিলে। না দিলে live DB-তে
  কোনো demo অ্যাকাউন্ট তৈরি হয় না।

Vercel-এ: Project Settings → Environment Variables-এ `DATABASE_URL`,
`ADMIN_EMAIL`, `ADMIN_PASSWORD` বসিয়ে redeploy করুন। **Build-এর সময়ই**
migration+seed অটো চলে (`scripts/db-setup.mjs`) — আলাদা করে চালাতে হয় না।
`DATABASE_URL` না থাকলে build demo মোডে হয় (migration/seed skip);
`DATABASE_URL` থাকলেও DB-তে পৌঁছানো না গেলে build ইচ্ছা করে fail করে,
যাতে site চুপচাপ mock মোডে live না হয়ে যায় (আগের live version চলতে থাকে)।

## পেজের তালিকা

| পেজ | ঠিকানা | কী আছে |
|---|---|---|
| Landing | `/` | রিটার্ন লসের সমস্যা, ফিচার, দাম ৳499/999/1,999, ফ্রি ট্রায়াল |
| Login / Signup | `/login`, `/signup` | ইমেইল+পাসওয়ার্ড (Google শীঘ্রই), signup-এ দোকান + ১৪ দিন ট্রায়াল |
| Seller Dashboard | `/dashboard` | আজকের অর্ডার/ডেলিভারি/রিটার্ন/COD কার্ড, কল লিস্ট, সাপ্তাহিক গ্রাফ |
| Orders | `/orders` | স্ট্যাটাস ফিল্টার, নম্বর/নাম সার্চ, ঝুঁকির ব্যাজ |
| নতুন অর্ডার | `/orders/new` | ৩০ সেকেন্ডের ফর্ম, COD হিসাব অটো, নম্বর দিলেই ঝুঁকি যাচাই |
| Order detail | `/orders/[id]` | কাস্টমার ইতিহাস, লাভ, স্ট্যাটাস বদল, রিটার্ন কারণ, কুরিয়ার/ট্র্যাকিং |
| ঝুঁকি যাচাই | `/fraud-check` | নম্বর দিয়ে নিজের দোকানের আগের ইতিহাস ও পরামর্শ |
| Customers | `/customers` | কাস্টমার তালিকা, ঝুঁকির ব্যাজ, সার্চ |
| Products | `/products` | পণ্য যোগ/সম্পাদনা/মোছা, স্টক সতর্কতা, লাভ |
| Reports | `/reports` | বিক্রি, লাভ, COD, রিটার্নের কারণ, CSV ডাউনলোড |
| Settings | `/settings` | দোকানের তথ্য, ডেলিভারি চার্জ, প্যাকেজ + bKash/Nagad TrxID জমা |
| Admin | `/admin` | সব সেলার, পেমেন্ট অনুমোদন/বাতিল, প্যাকেজ চালু/বন্ধ, MRR (শুধু admin) |

## যা এখনো বাকি (সৎভাবে)

- কুরিয়ার API বুকিং (Steadfast/Pathao/RedX) — এখন কুরিয়ারের নাম + ট্র্যাকিং নম্বর
  হাতে লিখে রাখা যায়, অটো বুকিং পরের ধাপে।
- Google login — বাটন আছে, "শীঘ্রই আসছে" লেখা; ইমেইল login-ই এখন আসল।
- SMS/WhatsApp কনফার্মেশন, অর্ডার লিমিট প্রয়োগ, পাসওয়ার্ড রিসেট — পরের phase।
- ঝুঁকি যাচাই শুধু নিজের দোকানের ডেটা থেকে — অন্য দোকানের ডেটা ব্যবহারের আগে
  আইনি যাচাই দরকার।

## টেস্ট

```bash
npm test           # smoke test: hashing, validation, status transition, risk, fallback
npm run build      # production build যাচাই
```

Plan: `../phase-plan.md`। প্রতিযোগী বিশ্লেষণ: `../competitor-check.md`।
