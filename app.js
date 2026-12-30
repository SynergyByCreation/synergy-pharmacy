const $ = (q) => document.querySelector(q),
  $$ = (q) => Array.from(document.querySelectorAll(q));
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const state = {
  lang: 0,
  dark: false,
  cart: {},
  saved: [],
  seen: [],
  searches: [],
  pin: "411011",
  user: "",
  profile: { name: "Aarav Shah", phone: "9000000000" },
  addresses: [
    { label: "Home", line: "12, Sample Lane, Rasta Peth", pin: "411011" },
  ],
  rx: [],
  reminders: [],
  orders: [],
  updates: {},
  extra: [],
  coupon: "",
  staff: ["Priya · Pharmacist", "Rohan · Store assistant"],
  notifications: [],
  docs: [],
  settings: {
    store: "Rasta Peth, Pune",
    hours: "7 AM – 11 PM",
    message: "Free local delivery on orders over ₹499",
  },
  stockAlerts: [],
};
try {
  Object.assign(
    state,
    JSON.parse(localStorage.getItem("synergyDemoV2") || "{}"),
  );
} catch {}
const S = state,
  save = () => {
    try {
      localStorage.setItem("synergyDemoV2", JSON.stringify(S));
    } catch {
      toast("Local storage unavailable");
    }
  };
let rangeId = 0,
  route,
  param,
  detail,
  slide = 0,
  paused = false,
  mega = "",
  adminAuth = false,
  sort = "popular",
  brand = "",
  inStock = false,
  limit = 16,
  filter = "",
  lastPage = "",
  checkout = {},
  currency = "₹",
  timer,
  showReview = 0;
const T = (s) => String(s).split("|")[S.lang] || String(s).split("|")[0],
  money = (n) =>
    currency + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const I = (n, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[n] || icons.Pill}</svg>`;
const B = (a, h, c = "", label = "") =>
  `<button type="button" data-act="${esc(a)}" class="${c}" ${label ? `aria-label="${esc(label)}" title="${esc(label)}"` : ""}>${h}</button>`;
const A = (a, h, c = "", label = "") =>
  `<a href="#${esc(a)}" class="${c}" ${label ? `aria-label="${esc(label)}"` : ""}>${h}</a>`;
const img = (n, alt = "", c = "") =>
  `<img loading="lazy" decoding="async" src="assets/${n}.jpg" class="${c}" alt="${esc(alt)}">`;
const logo = () =>
  A(
    "home",
    '<img src="assets/mark.svg" alt=""><span>Synergy<small>PHARMACY</small></span>',
    "logo",
    "Synergy Pharmacy home",
  );
const cats = [
  "Vitamins|जीवनसत्त्वे|विटामिन",
  "Diabetes care|मधुमेह|मधुमेह",
  "Devices|उपकरणे|उपकरण",
  "Skin care|त्वचा|त्वचा",
  "Hair care|केस|बाल",
  "Oral care|दात|दाँत",
  "Baby care|बालसंगोपन|शिशु देखभाल",
  "Women’s care|महिला आरोग्य|महिला स्वास्थ्य",
  "Personal care|स्वच्छता|स्वच्छता",
  "Ayurveda|आयुर्वेद|आयुर्वेद",
  "Senior care|ज्येष्ठ सेवा|बुज़ुर्गों की देखभाल",
  "Nutrition|पोषण|पोषण",
  "First aid|प्रथमोपचार|प्राथमिक उपचार",
  "Medicines|औषधे|दवाइयाँ",
];
const catImgs = [107, 8, 99, 21, 28, 33, 43, 52, 116, 62, 71, 86, 75, 113];
const rxOnly = [
  ["Paracetamol 500 mg", "15 tablets", 30],
  ["Cetirizine 10 mg", "10 tablets", 24],
  ["Amoxicillin 500 mg", "10 capsules", 102],
  ["Metformin 500 mg", "10 tablets", 28],
  ["Pantoprazole 40 mg", "10 tablets", 65],
  ["Ibuprofen 400 mg", "10 tablets", 19],
  ["Azithromycin 500 mg", "3 tablets", 78],
  ["Oral rehydration salts", "1 sachet", 21],
];
function product(id) {
  const [name, pack, price, cat, pic] = [...seed, ...S.extra][id] || [];
  if (!name) return null;
  return {
    id: +id,
    name,
    pack,
    price,
    cat,
    pic,
    brand: name.startsWith("Dr. Morepen") ? "Dr. Morepen" : name.split(" ")[0],
    mrp: Math.ceil((price * 1.15) / 5) * 5,
    stock:
      id % 23 === 16 && id !== 108 ? 0 : id % 15 === 8 ? 3 : 12 + (id % 45),
    review: [25, 27, 29, 60, 61, 62, 63, 67, 69, 70, 113, 114].includes(+id),
    ...S.updates[id],
  };
}
const products = () =>
  Array.from({ length: seed.length + S.extra.length }, (_, i) => product(i));
const all = () => products().filter((p) => !p.hidden);
const priceList = () => [
  ...rxOnly.map(([name, pack, price]) => ({
    name,
    pack,
    price,
    cat: 13,
    review: true,
    brand: "Generic",
  })),
  ...all(),
];
const catName = (i) => T(cats[i]);
const L = {
  search: "Search medicines and products|औषधे आणि उत्पादने शोधा|दवाएँ और उत्पाद खोजें",
  upload: "Upload prescription|प्रिस्क्रिप्शन अपलोड करा|पर्चा अपलोड करें",
  prices: "Medicine prices|औषधांचे दर|दवाओं की कीमतें",
  categories: "All categories|सर्व श्रेणी|सभी श्रेणियाँ",
  view: "View all|सर्व पहा|सभी देखें",
  store: "Our store|आमचे दुकान|हमारा स्टोर",
  cart: "Cart|कार्ट|कार्ट",
  add: "Add to cart|कार्टमध्ये जोडा|कार्ट में डालें",
  wish: "Wishlist|आवडते|पसंदीदा",
  orders: "Orders|ऑर्डर|ऑर्डर",
  account: "My account|माझे खाते|मेरा खाता",
  services: "Services|सेवा|सेवाएँ",
  shop: "All products|सर्व उत्पादने|सभी उत्पाद",
  track: "Track order|ऑर्डर मागोवा|ऑर्डर ट्रैक करें",
  med: cats[13],
  health: "Healthcare|आरोग्य|स्वास्थ्य",
  home: "Home|मुख्यपृष्ठ|होम",
  support: "Pharmacist support|फार्मासिस्ट मदत|फार्मासिस्ट सहायता",
  pickup: "Store pickup|दुकानातून घ्या|स्टोर पिकअप",
  delivery: "Local delivery|घरपोच सेवा|स्थानीय डिलीवरी",
  avail: "Check availability|उपलब्धता तपासा|उपलब्धता देखें",
  price: "Price list|दरपत्रक|मूल्य सूची",
  buy: "Shop now|खरेदी करा|अभी खरीदें",
  faq: "FAQs|सामान्य प्रश्न|सामान्य सवाल",
  login: "Sign in|लॉग इन|लॉग इन",
  rx: "Prescriptions|प्रिस्क्रिप्शन|पर्चे",
  reminders: "Refill reminders|स्मरणपत्रे|रिमाइंडर",
  addresses: "Addresses|पत्ते|पते",
  profile: "Profile|प्रोफाइल|प्रोफ़ाइल",
  save: "Save|जतन करा|सेव करें",
  out: "Out of stock|साठा संपला|स्टॉक समाप्त",
  ready: "In stock|उपलब्ध|उपलब्ध",
  review: "Pharmacist review|फार्मासिस्ट तपासणी|फार्मासिस्ट समीक्षा",
  checkout: "Checkout|ऑर्डर तपासा|ऑर्डर देखें",
  total: "Total|एकूण|कुल",
};
const l = (k) => T(L[k] || k);
const uploadLink = () => A("upload", I("CloudUpload") + l("upload"), "btn");
const title = (name, sub = "", extra = "") =>
  `<div class="heading"><div><h1>${name}</h1>${sub ? `<p>${sub}</p>` : ""}</div>${extra}</div>`;
const head = (name, path = "") =>
  `<div class="heading"><h2>${name}</h2>${path ? A(path, l("view") + I("ArrowRight", 16), "more") : ""}</div>`;
const frame = (html) => `<div class="wrap page">${html}</div>`;
const empty = (name, desc = "", cta = A("shop", l("shop"), "btn")) =>
  `<div class="box empty">${I("ShoppingBag", 36)}<h3>${name}</h3><p>${desc}</p>${cta}</div>`;
const field = (k, n, v = "", type = "text", extra = "required") =>
  `<label>${n}<input name="${k}" type="${type}" value="${esc(v)}" ${extra}></label>`;
const sel = (k, arr, v, label = "") =>
  `<select aria-label="${label || k}" name="${k}">${arr.map(([val, text]) => `<option value="${esc(val)}" ${String(val) === String(v) ? "selected" : ""}>${esc(text)}</option>`).join("")}</select>`;
const submit = (s, c = "btn") =>
  `<button class="${c}" type="submit">${s}</button>`;
const form = (k, html, cta = l("save")) =>
  `<form class="form" data-form="${k}">${html}${cta ? submit(cta) : ""}</form>`;
const dialog = $("dialog");
function pop(name, html, drawer = false) {
  dialog.className = drawer ? "drawer" : "";
  dialog.innerHTML = `<div class="pophead"><h2 id="modalTitle">${name}</h2>${B("close", I("X"), "round", "Close")}</div><div class="popbody">${html}</div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function toast(s) {
  clearTimeout(timer);
  $("#toast").textContent = s;
  timer = setTimeout(() => ($("#toast").textContent = ""), 2500);
}
function go(h) {
  dialog.close();
  if (location.hash === "#" + h) render(true);
  else location.hash = h;
}
const cartItems = () => Object.keys(S.cart).map(product).filter(Boolean);
const count = () => Object.values(S.cart).reduce((a, b) => a + b, 0);
const subtotal = () =>
  cartItems().reduce((v, p) => v + p.price * S.cart[p.id], 0);
const pic = (p) => img(p.pic, p.name);
const qty = (p) =>
  `<div class="qty">${B("minus:" + p.id, I(S.cart[p.id] === 1 ? "Trash2" : "Minus", 17), "", "Decrease " + p.name)}<b>${S.cart[p.id]}</b>${B("plus:" + p.id, I("Plus", 17), "", "Increase " + p.name)}</div>`;
const controls = (p) =>
  !p.stock
    ? B(
        "alert:" + p.id,
        S.stockAlerts.includes(p.id) ? "Alert saved" : "Notify me",
        "outline",
      )
    : p.review
      ? A("upload", l("review"), "outline")
      : S.cart[p.id]
        ? qty(p)
        : B("plus:" + p.id, I("ShoppingCart", 17) + l("add"), "btn");
const heart = (p) =>
  B(
    "wish:" + p.id,
    I("Heart", 19),
    "round heart " + (S.saved.includes(p.id) ? "liked" : ""),
    l("wish") + " · " + p.name,
  );
function card(p) {
  return `<article class="card">${heart(p)}<div class="photo">${A("product/" + p.id, pic(p))}${B("quick:" + p.id, I("Eye", 16) + " Quick view", "peek")}</div>${A("product/" + p.id, `<strong>${esc(p.name)}</strong><small>${esc(p.pack)}</small>`)}<div class="cost">${money(p.price)} <s>${money(p.mrp)}</s></div>${controls(p)}</article>`;
}
const grid = (list) =>
  list.length
    ? `<div class="grid">${list.map(card).join("")}</div>`
    : empty("No matching products", "Try another name or category.");
const row = (p) =>
  `<div class="line">${p.pic ? pic(p) : I("Pill")}<div class="grow"><b>${esc(p.name)}</b><small>${esc(p.pack)}</small></div><b>${money(p.price)}</b></div>`;
const categories = () =>
  cats
    .map((n, i) =>
      A("category/" + i, img(product(catImgs[i]).pic) + catName(i), "cat"),
    )
    .join("");
function header() {
  return `<div class="topline"><div class="wrap between"><span><b class="sampleLabel">Demo</b>${I("Truck", 16)} ${S.lang === 0 ? esc(S.settings.message) : T("|₹499 पेक्षा जास्त ऑर्डरवर मोफत वितरण|₹499 से ऊपर मुफ्त डिलीवरी")}</span><div>${A("licences", I("FileCheck", 15) + regLabel())}${A("track", l("track"))}${A("faq", l("faq"))}${sel(
    "language",
    [
      [0, "English"],
      [1, "मराठी"],
      [2, "हिन्दी"],
    ],
    S.lang,
  )}${B("dark", I(S.dark ? "Sun" : "Moon", 16), "", "Switch colour mode")}</div></div></div>
 <header><div class="wrap top">${B("menu", I("Menu", 24), "mob", "Menu")}${logo()}
 <form data-form="search" class="search"><input type="search" autocomplete="off" id="search" name="query" aria-label="${l("search")}" placeholder="${l("search")}"><button aria-label="Search">${I("Search", 22)}</button><div id="results"></div></form>
 <div class="tools">${B("chat", I("MessageCircle", 22), "mob", "WhatsApp demo chat")}${B("pin", I("MapPin", 22) + `<span>Pune ${I("ChevronDown", 15)}<small>${esc(S.pin)}</small>`, "desktop")}${A(S.user ? "account" : "login", I("UserRound", 23) + `<span>${S.user ? esc(S.user.split(" ")[0]) : l("login")}</span>`, "desktop")}${A("wish", I("Heart", 24) + (S.saved.length ? `<i>${S.saved.length}</i>` : ""), "", l("wish"))}${B("drawer", I("ShoppingCart", 25) + `<i>${count()}</i>`, "", l("cart"))}</div></div>
 <div class="mobtools wrap">${B("pin", I("MapPin", 16) + "Pune · " + esc(S.pin) + I("ChevronDown", 13))}${uploadLink()}</div><nav><div class="wrap">${B("mega", I("Menu") + l("categories"))}${A("medicines", l("med"))}${A("prices", l("price"))}${A("shop", l("health"))}${A("services", l("services"))}${A("contact", l("store"))}${uploadLink()}</div><div id="mega"></div></nav></header>`;
}
function footer() {
  return `<footer><div class="wrap"><section>${logo()}<p>${esc(S.settings.store)} · 411011</p><p>${esc(S.settings.hours)}</p>${A("contact", l("store") + " ↗")}${A("licences", regLabel() + " · " + esc(regData().licence))}</section>${[
    ["Shop", ["shop", "categories", "prices", "availability", "upload"]],
    ["About", ["about", "team", "licences", "services", "rates", "contact"]],
    ["Help", ["faq", "track", "privacy", "terms", "policy", "returns"]],
  ]
    .map(
      ([k, arr]) =>
        `<section><b>${k}</b>${arr.map((a) => A(a, l({ availability: "avail", team: "Our pharmacists", policy: "Prescription policy", returns: "Delivery & refunds", rates: "Service charges", about: "About Synergy", contact: "Contact us", licences: "Registration", privacy: "Privacy", terms: "Terms" }[a] || a))).join("")}</section>`,
    )
    .join("")}</div>
 <div class="wrap fine"><span>Synergy Pharmacy · ${T("Demo only. Sample prices, stock and store details. No real transactions.|प्रात्यक्षिक. नमुना दर व साठा. वास्तविक व्यवहार नाहीत.|डेमो। कीमतें और स्टॉक उदाहरण हैं। कोई असली लेनदेन नहीं।")}</span>${A("admin", "Staff demo " + I("ArrowUpRight", 15))}</div></footer>
 <div class="mobilebar">${[
   ["home", "Home", "home"],
   ["categories", "LayoutDashboard", "categories"],
   ["prices", "Tag", "price"],
   ["orders", "Package", "orders"],
   [S.user ? "account" : "login", "CircleUserRound", "account"],
 ]
   .map(([a, i, n]) => A(a, I(i) + l(n), route === a ? "active" : ""))
   .join("")}</div>
 <div class="floating">${B("top", I("ArrowUp"), "round", "Back to top")}${B("chat", I("MessageCircle", 24), "round", "WhatsApp demo chat")}</div>`;
}
