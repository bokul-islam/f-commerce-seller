// সব ডেটা mock — backend এলে শুধু এই ফাইলের উৎস বদলাবে (API/DB), পেজ নয়।

export type OrderStatus =
  | "new"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "returned"
  | "cancelled";

export const statusLabel: Record<OrderStatus, string> = {
  new: "নতুন",
  confirmed: "কনফার্ম",
  shipped: "পাঠানো হয়েছে",
  delivered: "ডেলিভারি হয়েছে",
  returned: "রিটার্ন",
  cancelled: "বাতিল",
};

export const statusColor: Record<OrderStatus, string> = {
  new: "bg-blue-100 text-blue-800",
  confirmed: "bg-green-100 text-green-800",
  shipped: "bg-orange-100 text-orange-800",
  delivered: "bg-emerald-700 text-white",
  returned: "bg-red-100 text-red-800",
  cancelled: "bg-gray-200 text-gray-600",
};

export interface Order {
  id: string;
  customer: string;
  phone: string;
  address: string;
  district: string;
  product: string;
  price: number;
  cost: number;
  deliveryCharge: number;
  status: OrderStatus;
  courier?: string;
  tracking?: string;
  courierStatus?: string;
  date: string;
  returnReason?: string;
  advancePaid?: number;
  createdAt?: string; // ISO — আসল DB থেকে এলে থাকে
}

export const orders: Order[] = [
  { id: "ORD-1042", customer: "রাহাত হোসেন", phone: "01712345678", address: "বাসা ১২, রোড ৫, মিরপুর ১০", district: "ঢাকা", product: "কটন পাঞ্জাবি (নেভি, L)", price: 1250, cost: 720, deliveryCharge: 60, status: "new", date: "আজ, সকাল ৯:৪২" },
  { id: "ORD-1041", customer: "ফারজানা আক্তার", phone: "01898765432", address: "হাউজিং সোসাইটি, ব্লক সি, চট্টগ্রাম", district: "চট্টগ্রাম", product: "থ্রি-পিস সেট (গোলাপি)", price: 1850, cost: 1050, deliveryCharge: 120, status: "new", date: "আজ, সকাল ৯:১৫" },
  { id: "ORD-1040", customer: "তানভীর আহমেদ", phone: "01911223344", address: "কলেজ রোড, সিলেট সদর", district: "সিলেট", product: "ওয়্যারলেস ইয়ারবাড", price: 990, cost: 540, deliveryCharge: 120, status: "confirmed", date: "আজ, সকাল ৮:৩০" },
  { id: "ORD-1039", customer: "শারমিন সুলতানা", phone: "01655667788", address: "উত্তরা সেক্টর ১১, ঢাকা", district: "ঢাকা", product: "স্কিনকেয়ার কম্বো প্যাক", price: 1450, cost: 780, deliveryCharge: 60, status: "shipped", courier: "Steadfast", tracking: "SF88291034", date: "গতকাল, রাত ১০:০৫" },
  { id: "ORD-1038", customer: "মেহেদী হাসান", phone: "01544332211", address: "রাজশাহী বিশ্ববিদ্যালয় এলাকা", district: "রাজশাহী", product: "কটন পাঞ্জাবি (সাদা, M)", price: 1150, cost: 680, deliveryCharge: 120, status: "shipped", courier: "Pathao", tracking: "PTH771209", date: "গতকাল, রাত ৯:১২" },
  { id: "ORD-1037", customer: "নুসরাত জাহান", phone: "01799887766", address: "খুলনা সদর, সোনাডাঙ্গা", district: "খুলনা", product: "থ্রি-পিস সেট (সবুজ)", price: 1750, cost: 980, deliveryCharge: 120, status: "delivered", courier: "Steadfast", tracking: "SF88287710", date: "গতকাল, বিকেল ৪:৪০" },
  { id: "ORD-1036", customer: "আরিফুল ইসলাম", phone: "01366778899", address: "বরিশাল সদর রোড", district: "বরিশাল", product: "স্মার্ট ওয়াচ", price: 2250, cost: 1380, deliveryCharge: 120, status: "returned", courier: "RedX", tracking: "RX551902", date: "২ দিন আগে", returnReason: "ফোন ধরে নাই" },
  { id: "ORD-1035", customer: "সুমাইয়া রহমান", phone: "01477889900", address: "ধানমন্ডি ২৭, ঢাকা", district: "ঢাকা", product: "স্কিনকেয়ার কম্বো প্যাক", price: 1450, cost: 780, deliveryCharge: 60, status: "delivered", courier: "Pathao", tracking: "PTH770845", date: "২ দিন আগে" },
  { id: "ORD-1034", customer: "কামরুল হাসান", phone: "01933445566", address: "কুমিল্লা কান্দিরপাড়", district: "কুমিল্লা", product: "ওয়্যারলেস ইয়ারবাড", price: 990, cost: 540, deliveryCharge: 120, status: "cancelled", date: "২ দিন আগে", returnReason: "কাস্টমার বাতিল করেছে" },
  { id: "ORD-1033", customer: "রাহাত হোসেন", phone: "01712345678", address: "বাসা ১২, রোড ৫, মিরপুর ১০", district: "ঢাকা", product: "স্মার্ট ওয়াচ", price: 2250, cost: 1380, deliveryCharge: 60, status: "delivered", courier: "Steadfast", tracking: "SF88270155", date: "৫ দিন আগে" },
  { id: "ORD-1032", customer: "আরিফুল ইসলাম", phone: "01366778899", address: "বরিশাল সদর রোড", district: "বরিশাল", product: "কটন পাঞ্জাবি (কালো, XL)", price: 1350, cost: 760, deliveryCharge: 120, status: "returned", courier: "Steadfast", tracking: "SF88265501", date: "৬ দিন আগে", returnReason: "নিতে চায় নাই" },
  { id: "ORD-1031", customer: "ফারজানা আক্তার", phone: "01898765432", address: "হাউজিং সোসাইটি, ব্লক সি, চট্টগ্রাম", district: "চট্টগ্রাম", product: "স্কিনকেয়ার কম্বো প্যাক", price: 1450, cost: 780, deliveryCharge: 120, status: "delivered", courier: "RedX", tracking: "RX551077", date: "৭ দিন আগে" },
];

export const cod = (o: Order) => o.price + o.deliveryCharge - (o.advancePaid ?? 0);
export const profit = (o: Order) => o.price - o.cost;

export interface CustomerHistory {
  phone: string;
  name: string;
  total: number;
  delivered: number;
  returned: number;
  cancelled: number;
}

export function historyFromOrders(list: Order[], phone: string): CustomerHistory {
  const mine = list.filter((o) => o.phone === phone);
  return {
    phone,
    name: mine[0]?.customer ?? "অজানা কাস্টমার",
    total: mine.length,
    delivered: mine.filter((o) => o.status === "delivered").length,
    returned: mine.filter((o) => o.status === "returned").length,
    cancelled: mine.filter((o) => o.status === "cancelled").length,
  };
}

export const historyFor = (phone: string) => historyFromOrders(orders, phone);

export type Risk = "low" | "medium" | "high" | "new-customer";

export function riskFromHistory(h: CustomerHistory): { risk: Risk; label: string; color: string } {
  if (h.total <= 1 && h.delivered === 0)
    return { risk: "new-customer", label: "নতুন কাস্টমার", color: "bg-gray-100 text-gray-700" };
  const bad = h.returned + h.cancelled;
  if (bad >= 2 || (h.total > 0 && bad / h.total >= 0.5))
    return { risk: "high", label: "ঝুঁকি বেশি", color: "bg-red-600 text-white" };
  if (bad === 1)
    return { risk: "medium", label: "মাঝারি ঝুঁকি", color: "bg-amber-100 text-amber-800" };
  return { risk: "low", label: "বিশ্বস্ত", color: "bg-green-100 text-green-800" };
}

export const riskFor = (phone: string) => riskFromHistory(historyFor(phone));
export const riskFromOrders = (list: Order[], phone: string) =>
  riskFromHistory(historyFromOrders(list, phone));

export interface Product {
  id: string;
  name: string;
  price: number;
  cost: number;
  stock: number;
}

export const products: Product[] = [
  { id: "P-01", name: "কটন পাঞ্জাবি (নেভি, L)", price: 1250, cost: 720, stock: 34 },
  { id: "P-02", name: "থ্রি-পিস সেট (গোলাপি)", price: 1850, cost: 1050, stock: 18 },
  { id: "P-03", name: "ওয়্যারলেস ইয়ারবাড", price: 990, cost: 540, stock: 57 },
  { id: "P-04", name: "স্কিনকেয়ার কম্বো প্যাক", price: 1450, cost: 780, stock: 9 },
  { id: "P-05", name: "স্মার্ট ওয়াচ", price: 2250, cost: 1380, stock: 22 },
  { id: "P-06", name: "কটন পাঞ্জাবি (সাদা, M)", price: 1150, cost: 680, stock: 41 },
];

// বাংলাদেশের ৬৪ জেলা + অন্যান্য
export const districts = [
  "ঢাকা", "গাজীপুর", "নারায়ণগঞ্জ", "টাঙ্গাইল", "কিশোরগঞ্জ", "মানিকগঞ্জ",
  "মুন্সীগঞ্জ", "নরসিংদী", "রাজবাড়ী", "মাদারীপুর", "গোপালগঞ্জ", "ফরিদপুর",
  "শরীয়তপুর", "চট্টগ্রাম", "কক্সবাজার", "কুমিল্লা", "ব্রাহ্মণবাড়িয়া", "চাঁদপুর",
  "নোয়াখালী", "লক্ষ্মীপুর", "ফেনী", "খাগড়াছড়ি", "রাঙ্গামাটি", "বান্দরবান",
  "খুলনা", "যশোর", "সাতক্ষীরা", "বাগেরহাট", "নড়াইল", "মাগুরা",
  "ঝিনাইদহ", "কুষ্টিয়া", "চুয়াডাঙ্গা", "মেহেরপুর", "রাজশাহী", "বগুড়া",
  "পাবনা", "সিরাজগঞ্জ", "নাটোর", "জয়পুরহাট", "চাঁপাইনবাবগঞ্জ", "নওগাঁ",
  "সিলেট", "মৌলভীবাজার", "হবিগঞ্জ", "সুনামগঞ্জ", "বরিশাল", "পটুয়াখালী",
  "ভোলা", "পিরোজপুর", "বরগুনা", "ঝালকাঠি", "রংপুর", "দিনাজপুর",
  "কুড়িগ্রাম", "গাইবান্ধা", "নীলফামারী", "লালমনিরহাট", "পঞ্চগড়", "ঠাকুরগাঁও",
  "ময়মনসিংহ", "জামালপুর", "শেরপুর", "নেত্রকোনা", "অন্যান্য",
];

export const returnReasons = [
  { reason: "ফোন ধরে নাই", count: 14 },
  { reason: "নিতে চায় নাই", count: 9 },
  { reason: "ঠিকানা ভুল", count: 6 },
  { reason: "দেরিতে ডেলিভারি", count: 4 },
  { reason: "পণ্যে সমস্যা", count: 2 },
];

export const weeklySales = [
  { day: "শনি", orders: 18, delivered: 14 },
  { day: "রবি", orders: 22, delivered: 17 },
  { day: "সোম", orders: 15, delivered: 12 },
  { day: "মঙ্গল", orders: 25, delivered: 19 },
  { day: "বুধ", orders: 20, delivered: 16 },
  { day: "বৃহস্পতি", orders: 28, delivered: 21 },
  { day: "শুক্র", orders: 12, delivered: 9 },
];

export const sellers = [
  { id: "S-101", shop: "ঢাকা ফ্যাশন হাউস", owner: "রফিকুল ইসলাম", phone: "01711112222", plan: "Growth ৳999", orders: 412, active: true, joined: "নভেম্বর ২০২৬" },
  { id: "S-102", shop: "চট্টগ্রাম কালেকশন", owner: "সাবরিনা ইয়াসমিন", phone: "01833334444", plan: "Starter ৳499", orders: 138, active: true, joined: "ডিসেম্বর ২০২৬" },
  { id: "S-103", shop: "গ্যাজেট বাজার BD", owner: "ইমরান হোসেন", phone: "01955556666", plan: "Pro ৳1,999", orders: 964, active: true, joined: "অক্টোবর ২০২৬" },
  { id: "S-104", shop: "রূপসী বিউটি শপ", owner: "তাসনিম আক্তার", phone: "01677778888", plan: "Starter ৳499", orders: 87, active: false, joined: "ডিসেম্বর ২০২৬" },
  { id: "S-105", shop: "সিলেটি পাঞ্জাবি ঘর", owner: "আব্দুল করিম", phone: "01599990000", plan: "Growth ৳999", orders: 356, active: false, joined: "নভেম্বর ২০২৬" },
];

export const pendingPayments = [
  { id: "PAY-88", shop: "রূপসী বিউটি শপ", amount: 499, method: "bKash", trx: "CKH7X2P9LM", date: "আজ, সকাল ১০:০২" },
  { id: "PAY-87", shop: "সিলেটি পাঞ্জাবি ঘর", amount: 999, method: "Nagad", trx: "NGD4819203", date: "গতকাল, রাত ৯:৪৭" },
];

export const taka = (n: number) => "৳" + n.toLocaleString("en-IN");
