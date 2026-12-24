// Smoke test: auth hashing, validation, status transitions, risk logic, mock fallback।
// চালানো: npm test  (DATABASE_URL লাগবে না)
import assert from "node:assert";
import { hashPassword, verifyPassword, newSessionToken, hashToken } from "../lib/password";
import { canTransition, cleanAmount, districtOk, emailOk, normalizePhone, phoneOk } from "../lib/validate";
import { mapSteadfastStatus, steadfastConfigured } from "../lib/courier";
import { confirmationMessage, shippedMessage, smsLink, whatsappLink } from "../lib/messages";
import { googleAuthUrl, googleConfigured, googleRedirectUri } from "../lib/google";
import { historyFromOrders, riskFromOrders, orders } from "../lib/mock-data";
import { getDb } from "../lib/db";
import { getOrders, getProducts, getAdminData } from "../lib/data";

async function main() {
  // password
  const h = hashPassword("secret123");
  assert.ok(h.startsWith("scrypt:"));
  assert.ok(verifyPassword("secret123", h));
  assert.ok(!verifyPassword("wrong", h));
  assert.ok(!verifyPassword("secret123", "garbage"));

  // session token
  const { token, tokenHash } = newSessionToken();
  assert.equal(hashToken(token), tokenHash);
  assert.notEqual(token, tokenHash);

  // validation
  assert.ok(phoneOk("01712345678"));
  assert.ok(!phoneOk("01212345678"));
  assert.ok(!phoneOk("0171234567"));
  assert.ok(emailOk("a@b.com"));
  assert.ok(!emailOk("a@b"));
  assert.equal(cleanAmount("499"), 499);
  assert.equal(cleanAmount(-5), null);
  assert.equal(cleanAmount("abc"), null);

  // phone normalize (+880 / 880 / স্পেস-ড্যাশ)
  assert.equal(normalizePhone("+8801712345678"), "01712345678");
  assert.equal(normalizePhone("8801712345678"), "01712345678");
  assert.equal(normalizePhone("01712-345 678"), "01712345678");
  assert.equal(normalizePhone("01212345678"), null);
  assert.equal(normalizePhone("017123456"), null);
  assert.ok(phoneOk("+880 1712-345678"));

  // জেলা যাচাই (৬৪ জেলা + অন্যান্য)
  assert.ok(districtOk("ঢাকা"));
  assert.ok(districtOk("কক্সবাজার"));
  assert.ok(districtOk("নেত্রকোনা"));
  assert.ok(!districtOk("লন্ডন"));
  assert.ok(!districtOk(""));

  // Steadfast status mapping
  assert.equal(mapSteadfastStatus("delivered"), "delivered");
  assert.equal(mapSteadfastStatus("partial_delivered"), "delivered");
  assert.equal(mapSteadfastStatus("cancelled"), "returned");
  assert.equal(mapSteadfastStatus("in_review"), null);
  assert.equal(mapSteadfastStatus("pending"), null);
  assert.equal(mapSteadfastStatus("delivered_approval_pending"), null);
  assert.equal(mapSteadfastStatus("cancelled_approval_pending"), null);
  assert.equal(mapSteadfastStatus("hold"), null);
  assert.equal(mapSteadfastStatus("unknown"), null);
  if (!process.env.STEADFAST_API_KEY) assert.equal(steadfastConfigured(), false);

  // মেসেজ টেমপ্লেট + লিংক
  const sample = orders[0];
  const conf = confirmationMessage(sample, "ঢাকা ফ্যাশন হাউস");
  assert.ok(conf.includes(sample.id) && conf.includes(sample.customer) && conf.includes("হ্যাঁ"));
  const shipped = shippedMessage({ ...sample, courier: "Steadfast", tracking: "ABC123" }, "ঢাকা ফ্যাশন হাউস");
  assert.ok(shipped.includes("ABC123") && shipped.includes("Steadfast"));
  const wa = whatsappLink(sample.phone, conf);
  assert.ok(wa?.startsWith("https://wa.me/8801712345678?text="));
  assert.ok(smsLink(sample.phone, conf)?.startsWith("sms:01712345678"));
  assert.equal(whatsappLink("0123", conf), null);

  // Google OAuth URL/state (env ছাড়া বন্ধ)
  if (!process.env.GOOGLE_CLIENT_ID) assert.equal(googleConfigured(), false);
  assert.equal(
    googleRedirectUri("https://f-commerce-seller.vercel.app"),
    process.env.GOOGLE_REDIRECT_URI || "https://f-commerce-seller.vercel.app/api/auth/google/callback",
  );
  const authUrl = googleAuthUrl("https://f-commerce-seller.vercel.app", "test-state-123");
  assert.ok(authUrl.startsWith("https://accounts.google.com/o/oauth2/v2/auth?"));
  assert.ok(authUrl.includes("state=test-state-123"));
  assert.ok(authUrl.includes("scope=openid+email+profile"));

  // status transitions
  assert.ok(canTransition("new", "confirmed"));
  assert.ok(canTransition("confirmed", "shipped"));
  assert.ok(canTransition("shipped", "delivered"));
  assert.ok(canTransition("shipped", "returned"));
  assert.ok(canTransition("new", "cancelled"));
  assert.ok(!canTransition("new", "delivered"));
  assert.ok(!canTransition("delivered", "returned"));
  assert.ok(!canTransition("cancelled", "confirmed"));

  // risk/history (নিজের দোকানের ডেটা)
  const risky = riskFromOrders(orders, "01366778899");
  assert.equal(risky.risk, "high");
  const trusted = riskFromOrders(orders, "01712345678");
  assert.equal(trusted.risk, "low");
  const hist = historyFromOrders(orders, "01712345678");
  assert.equal(hist.total, 2);
  assert.equal(hist.delivered, 1);

  // fallback: DATABASE_URL না থাকলে mock
  if (!process.env.DATABASE_URL) {
    assert.equal(getDb(), null);
    assert.equal((await getOrders("demo-shop")).length, orders.length);
    assert.ok((await getProducts("demo-shop")).length > 0);
    const admin = await getAdminData();
    assert.ok(admin.sellers.length > 0 && admin.payments.length > 0);
  }

  console.log("সব smoke test পাস ✅");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
