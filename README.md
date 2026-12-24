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
| Login / Signup | `/login`, `/signup` | ইমেইল+পাসওয়ার্ড, Google login (env বসালে), signup-এ দোকান + ১৪ দিন ট্রায়াল |
| Seller Dashboard | `/dashboard` | আজকের অর্ডার/ডেলিভারি/রিটার্ন/COD কার্ড, কল লিস্ট, সাপ্তাহিক গ্রাফ |
| Orders | `/orders` | স্ট্যাটাস ফিল্টার, নম্বর/নাম সার্চ, ঝুঁকির ব্যাজ |
| নতুন অর্ডার | `/orders/new` | ৩০ সেকেন্ডের ফর্ম, COD হিসাব অটো, নম্বর দিলেই ঝুঁকি যাচাই |
| Order detail | `/orders/[id]` | কাস্টমার ইতিহাস, লাভ, স্ট্যাটাস বদল, রিটার্ন কারণ (বাধ্যতামূলক), Steadfast বুকিং/স্ট্যাটাস sync, WhatsApp/SMS কনফার্মেশন মেসেজ |
| ঝুঁকি যাচাই | `/fraud-check` | নম্বর দিয়ে নিজের দোকানের আগের ইতিহাস ও পরামর্শ |
| Customers | `/customers` | কাস্টমার তালিকা, ঝুঁকির ব্যাজ, সার্চ |
| Products | `/products` | পণ্য যোগ/সম্পাদনা/মোছা, স্টক সতর্কতা, লাভ |
| Reports | `/reports` | বিক্রি, লাভ, COD, রিটার্নের কারণ, CSV ডাউনলোড |
| Settings | `/settings` | দোকানের তথ্য, ডেলিভারি চার্জ, প্যাকেজ + bKash/Nagad TrxID জমা |
| Admin | `/admin` | সব সেলার, পেমেন্ট অনুমোদন/বাতিল, প্যাকেজ চালু/বন্ধ, MRR (শুধু admin) |

## Steadfast কুরিয়ার চালু করা

কোড তৈরি — শুধু merchant key বসালেই চালু হবে:

1. Steadfast merchant প্যানেলে login করে API key ও secret key নিন
   (merchant অ্যাকাউন্ট না থাকলে আগে Steadfast-এ merchant হিসেবে নিবন্ধন করুন)।
2. Vercel → f-commerce-seller → Settings → Environment Variables-এ বসান:
   `STEADFAST_API_KEY` আর `STEADFAST_SECRET_KEY` (সব environment), তারপর redeploy।
3. অর্ডার কনফার্ম করে অর্ডার পেজে "Steadfast-এ বুকিং করুন" চাপলেই consignment
   তৈরি হবে, ট্র্যাকিং নম্বর সেভ হবে, স্ট্যাটাস "পাঠানো হয়েছে" হবে।
   "স্ট্যাটাস sync" চাপলে Steadfast থেকে ডেলিভারি/রিটার্ন অবস্থা এসে
   অর্ডার স্ট্যাটাস অটো বদলাবে (রিটার্নে স্টকও ফেরত আসবে)।

Key না বসানো পর্যন্ত অর্ডার পেজে সৎভাবে "কুরিয়ার API key বসানো হয়নি" দেখাবে,
আর কুরিয়ারের নাম + ট্র্যাকিং নম্বর হাতে লিখে রাখা যাবে। Key কখনো ওয়েবসাইটে
বা code-এ লিখবেন না — শুধু Vercel env-এ। সতর্কতা: Steadfast-এর sandbox নেই,
live key দিয়ে বুকিং মানেই আসল পার্সেল তৈরি হবে। এই client public API
documentation (portal.packzy.com/api/v1, `/create_order`,
`/status_by_trackingcode`) অনুযায়ী বানানো, কিন্তু live merchant key দিয়ে
এখনো যাচাই করা হয়নি — প্রথম বুকিংটা আসল অর্ডার দিয়েই সাবধানে পরীক্ষা করুন।

## Google login চালু করা

কোড তৈরি — শুধু OAuth client বসালেই চালু হবে (ফ্রি):

1. console.cloud.google.com-এ প্রজেক্ট বানান (বা আগেরটা ব্যবহার করুন)।
2. APIs & Services → OAuth consent screen: External, অ্যাপের নাম SellerOps,
   আপনার ইমেইল দিন, সেভ করুন।
3. APIs & Services → Credentials → Create credentials → OAuth client ID →
   Web application। Authorized redirect URI-তে ঠিক এইটা বসান:
   `https://f-commerce-seller.vercel.app/api/auth/google/callback`
4. Client ID ও Client secret নিয়ে Vercel Environment Variables-এ বসান:
   `GOOGLE_CLIENT_ID` আর `GOOGLE_CLIENT_SECRET`, তারপর redeploy।
5. Login/signup পেজে Google বাটন চালু হয়ে যাবে। নতুন Google user-এর
   দোকান + ১৪ দিন trial অটো তৈরি হবে; আগের ইমেইল অ্যাকাউন্ট থাকলে একই
   অ্যাকাউন্টে ঢুকবে।

Env না বসানো পর্যন্ত বাটন disabled "শীঘ্রই আসছে" থাকবে, ইমেইল login চলবে।
Live Google অ্যাকাউন্ট দিয়ে এই flow এখনো যাচাই করা হয়নি — key বসানোর পর
নিজের Google অ্যাকাউন্ট দিয়ে একবার login করে পরীক্ষা করুন।

## কাস্টমার মেসেজ

অর্ডার পেজে স্ট্যাটাস অনুযায়ী বাংলা মেসেজ তৈরি থাকে (কনফার্মেশন / পাঠানোর /
ধন্যবাদের) — WhatsApp লিংক, SMS লিংক, বা copy করে পাঠানো যায়। কোনো SMS
gateway খরচ নেই; মেসেজ সেলারের নিজের নম্বর থেকেই যায়।

## যা এখনো বাকি (সৎভাবে)

- Pathao/RedX API বুকিং — Steadfast-ই প্রথম; বাকিগুলোতে হাতে ট্র্যাকিং।
- অর্ডার লিমিট প্রয়োগ, পাসওয়ার্ড রিসেট — পরের phase।
- ঝুঁকি যাচাই শুধু নিজের দোকানের ডেটা থেকে — অন্য দোকানের ডেটা ব্যবহারের আগে
  আইনি যাচাই দরকার। Steadfast-এর নিজস্ব fraud check API ব্যবহার করা হয়নি
  (অন্য দোকানের ডেটা — আইনি যাচাই ছাড়া নয়)।

## টেস্ট

```bash
npm test           # smoke test: hashing, validation, status transition, risk, fallback
npm run build      # production build যাচাই
```

Plan: `../phase-plan.md`। প্রতিযোগী বিশ্লেষণ: `../competitor-check.md`।
