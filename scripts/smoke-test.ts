// Smoke test: auth hashing, validation, status transitions, risk logic, mock fallback।
// চালানো: npm test  (DATABASE_URL লাগবে না)
import assert from "node:assert";
import { hashPassword, verifyPassword, newSessionToken, hashToken } from "../lib/password";
import { canTransition, cleanAmount, emailOk, phoneOk } from "../lib/validate";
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
