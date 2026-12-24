// কাস্টমার কনফার্মেশন মেসেজ টেমপ্লেট — copy করে WhatsApp/SMS-এ পাঠানোর জন্য।
// কোনো SMS gateway নয় (খরচ শূন্য): wa.me লিংক আর sms: লিংক ব্যবহার হয়।

import { cod, taka, type Order } from "./mock-data";
import { normalizePhone } from "./validate";

export function confirmationMessage(order: Order, shopName: string): string {
  return [
    `আসসালামু আলাইকুম ${order.customer}, ${shopName} থেকে আপনার অর্ডারটি পেয়েছি।`,
    `অর্ডার নম্বর: ${order.id}`,
    `পণ্য: ${order.product}`,
    `মোট COD: ${taka(cod(order))} (ডেলিভারির সময় পরিশোধ করবেন)`,
    `ঠিকানা: ${order.address}, ${order.district}`,
    `অর্ডারটি কনফার্ম করতে "হ্যাঁ" লিখে উত্তর দিন। কোনো ভুল থাকলে জানাবেন। ধন্যবাদ!`,
  ].join("\n");
}

export function shippedMessage(order: Order, shopName: string): string {
  const lines = [
    `আসসালামু আলাইকুম ${order.customer}, ${shopName} থেকে আপনার অর্ডার (${order.id}) কুরিয়ারে পাঠানো হয়েছে।`,
  ];
  if (order.courier) lines.push(`কুরিয়ার: ${order.courier}`);
  if (order.tracking) lines.push(`ট্র্যাকিং নম্বর: ${order.tracking}`);
  lines.push(`ডেলিভারির সময় COD ${taka(cod(order))} প্রস্তুত রাখবেন। ধন্যবাদ!`);
  return lines.join("\n");
}

export function deliveredMessage(order: Order, shopName: string): string {
  return [
    `আসসালামু আলাইকুম ${order.customer}, ${shopName} থেকে কেনাকাটার জন্য ধন্যবাদ!`,
    `আপনার অর্ডার (${order.id}) ডেলিভারি হয়েছে। পণ্য নিয়ে কোনো সমস্যা থাকলে আমাদের জানাবেন।`,
    `আবার কেনাকাটা করলে খুশি হব।`,
  ].join("\n");
}

export function messageForStatus(order: Order, shopName: string): string {
  if (order.status === "shipped") return shippedMessage(order, shopName);
  if (order.status === "delivered") return deliveredMessage(order, shopName);
  return confirmationMessage(order, shopName);
}

// wa.me-এর জন্য আন্তর্জাতিক ফরম্যাট: 8801XXXXXXXXX
export function whatsappLink(phone: string, message: string): string | null {
  const p = normalizePhone(phone);
  if (!p) return null;
  return `https://wa.me/880${p.slice(1)}?text=${encodeURIComponent(message)}`;
}

export function smsLink(phone: string, message: string): string | null {
  const p = normalizePhone(phone);
  if (!p) return null;
  return `sms:${p}?&body=${encodeURIComponent(message)}`;
}
