const banners = [
  [
    "hero",
    "Everyday health,|रोजचे आरोग्य,|हर दिन सेहत,",
    "closer to home.|तुमच्या जवळ.|आपके करीब।",
    "Your neighbourhood pharmacy in Pune.|पुण्यातील तुमचे शेजारचे औषधालय.|पुणे में आपके पड़ोस की फार्मेसी।",
    "View medicine prices|औषधांचे दर पहा|दवाओं की कीमतें देखें",
    "prices",
  ],
  [
    "u90",
    "Daily vitamins,|जीवनसत्त्वे|विटामिन",
    "made simple.|दररोज.|हर दिन।",
    "Explore vitamins and supplements.|जीवनसत्त्वे आणि पूरक आहार.|विटामिन और सप्लीमेंट देखें।",
    cats[0],
    "category/0",
  ],
  [
    "u75",
    "Little ones,|लहान मुलांची|नन्हों की",
    "big priorities.|काळजी.|देखभाल।",
    "Shop everyday essentials for your baby.|बाळासाठी आवश्यक वस्तू.|बच्चों के लिए ज़रूरी सामान।",
    cats[6],
    "category/6",
  ],
  [
    "u55",
    "Health checks,|आरोग्य तपासणी|स्वास्थ्य जाँच",
    "right at home.|घरीच.|घर पर।",
    "Browse monitors and thermometers.|आरोग्य उपकरणे पहा.|स्वास्थ्य उपकरण देखें।",
    cats[2],
    "category/2",
  ],
];
function hero() {
  const [im, a, b, c, d, path] = banners[slide];
  return `<div class="hero h${slide}" >${film(heroFilm[slide])}<div class="wrap"><div class="kicker"><em></em> ${esc(S.settings.store)}</div><h1>${T(a)}<strong>${T(b)}</strong></h1><p>${T(c)}</p>${A(path, T(d) + I("ArrowRight", 18), "btn")}<div class="pager">${banners.map((_, i) => B("slide:" + i, "", slide === i ? "selected" : "", "Slide " + (i + 1))).join("")}${B("pause", I(paused ? "Play" : "Pause", 14), "", paused ? "Play" : "Pause")}</div></div></div>`;
}
const benefits = [
  ["team", "UserRound", L.support],
  ["contact", "Store", L.pickup],
  ["prices", "Tag", "Clear pricing|स्पष्ट दर|स्पष्ट कीमतें"],
  ["returns", "Bike", L.delivery],
];
const promos = [
  [3, 32],
  [2, 55],
  [0, 85],
  [4, 38],
  [6, 76],
  [11, 100],
  [9, 35],
  [10, 69],
];
const promo = ([i, n]) =>
  A(
    "category/" + i,
    `${film(categoriesFilm[i])}<b>${catName(i)}</b><span>${l("buy")} ${I("ArrowRight", 16)}</span>`,
    "promo",
  );
const faqs = [
  [
    "How do I check a medicine price?",
    "Open the price list and enter a product or generic name. Each row shows the pack size and sample price in rupees.",
  ],
  [
    "Can I send a prescription?",
    "Try a sample PDF or photo on the upload page. No file leaves this device. This demo does not provide clinical review.",
  ],
  [
    "Can I collect my order in store?",
    "Choose free pickup at checkout and select a time slot. Track the sample order under My orders.",
  ],
  [
    "Which areas do you deliver to?",
    "Try a Pune PIN such as 411011. The demo accepts six-digit 411 codes. Local delivery costs ₹40, waived above ₹499.",
  ],
  [
    "How can I change an order?",
    "Open My orders and choose an order to cancel before dispatch. You can also add available items back to your cart.",
  ],
  [
    "Are payments live?",
    "All payment methods are simulated. Never enter banking details or share a real OTP.",
  ],
];
const accordion = (list) =>
  list
    .map(
      ([q, a]) =>
        `<details><summary>${q}${I("Plus")}</summary><p>${a}</p></details>`,
    )
    .join("");
const collection = (k, arr, path) =>
  `<section>${head(k, path)}${grid(arr.map(product).filter((p) => p && !p.hidden))}</section>`;
function rangeItems() {
  return rangeId === 0
    ? [107, 3, 112, 6].map(product).filter((p) => !p.hidden)
    : all()
        .filter((p) => p.cat === rangeId)
        .slice(0, 4);
}
function home() {
  let brands = [
    "Cetaphil",
    "Omron",
    "Himalaya",
    "Revital",
    "Accu-Chek",
    "Sensodyne",
    "Sebamed",
    "Dettol",
    "Nivea",
    "Zandu",
    "VLCC",
    "Dabur",
    "OneTouch",
    "Liveasy",
    "Venusia",
  ];
  return `<div id="hero">${hero()}</div><div class="benefits"><div class="wrap">${benefits.map(([a, i, n]) => A(a, I(i, 27) + `<span>${T(n)}</span>`)).join("")}</div></div>
 <div class="wrap sections">${collection(T("Popular essentials|लोकप्रिय उत्पादने|लोकप्रिय उत्पाद"), [107, 99, 21, 108], "shop")}
 <div class="promos">${promos.slice(0, 3).map(promo).join("")}</div>
 <section>${head(T("Shop by category|श्रेणीनुसार खरेदी|श्रेणी से खरीदें"), "categories")}<div class="cats">${categories()}</div></section>
 <section class="box">${head(l("prices"), "prices")}${priceTable(priceList().slice(0, 4))}<div class="actions">${A("availability", I("Search") + l("avail"), "outline")}${uploadLink()}</div></section>
 ${savings()}
 ${departments()}
 ${marketShelf("careRail", "Skin care shelf|त्वचा निगा|त्वचा की देखभाल", byCategory(3), 3)}
 <section>${head(T("Shop by brand|ब्रँडनुसार खरेदी|ब्रांड से खरीदें"))}<div class="scroll">${brands.map((n) => A("brand/" + encodeURIComponent(n), img(all().find((p) => p.brand === n)?.pic || "u5") + n, "brand")).join("")}</div></section>
 ${marketShelf("devicesRail", catName(2), byCategory(2), 2)}
 <section id="pocket">${pocket()}</section>
 ${marketShelf("babyRail", catName(6), byCategory(6), 6)}
 <div class="promos">${promos.slice(3, 6).map(promo).join("")}</div>
 ${marketShelf("nutritionRail", catName(11), byCategory(11), 11)}
 ${moreDepartments()}
 ${marketShelf("dailyRail", "Bath & hair care|आंघोळ आणि केसांची निगा|स्नान और बालों की देखभाल", [...byCategory(8), ...byCategory(4)])}
 <section>${head(T("More to explore|आणखी उत्पादने|और उत्पाद"))}<div class="tabs">${[0, 8, 6].map((i) => B("range:" + i, catName(i), i === rangeId ? "active" : "")).join("")}</div><div id="range">${grid(rangeItems())}</div></section>
 ${marketShelf("monitorRail", catName(1), byCategory(1), 1)}
 ${marketShelf("smileRail", catName(5), byCategory(5), 5)}
 <section id="marketFeed">${marketFeed()}</section>
 ${S.seen.length ? collection("Recently viewed", S.seen.slice(0, 4), "") : ""}
 <section class="feature">${img("u14", "Pharmacy counter")}<div><span class="kicker">SYNERGY PHARMACY</span><h2>${T("Care in your neighbourhood|आपल्या परिसरातील सेवा|आपके पड़ोस में देखभाल")}</h2><p>Find us in Rasta Peth, Pune. Browse prices, arrange a pickup or ask our pharmacy team for help.</p><div class="actions">${A("about", "About Synergy", "btn")}${A("team", "Meet the team " + I("ArrowRight", 16))}</div></div></section>
 <section>${head(T("How to order|ऑर्डर कशी करावी|ऑर्डर कैसे करें"))}<div class="tiles">${[
   ["shop", "Search", L.search],
   ["upload", "CloudUpload", L.upload],
   [
     "cart",
     "ShoppingCart",
     "Choose pickup or delivery|घरी मागवा किंवा दुकानातून घ्या|घर मँगाएँ या स्टोर से लें",
   ],
 ]
   .map(([a, i, n], j) =>
     A(a, `${I(i, 29)}<small>0${j + 1}</small><b>${T(n)}</b>`, "box tile"),
   )
   .join("")}</div></section>
 <section class="split"><div class="box" id="review">${reviews()}</div><div class="box">${head(l("faq"), "faq")}${accordion(faqs.slice(0, 3))}</div></section>
 ${registrationStrip()}${locationCard()}</div>`;
}
function reviews() {
  let [s, n] = [
    [
      "I could see the price and pack size before walking to the store.",
      "Aditi",
    ],
    ["I saved the products we use every month in one place.", "Rohan"],
    ["Finding the pickup option on my phone was easy.", "Meera"],
  ][showReview];
  return `<small>Customer stories · illustrative</small><blockquote>“${s}”</blockquote><div class="between"><b>${n} · Pune</b>${B("review", I("ArrowRight"), "round", "Next review")}</div>`;
}
const clean = (s) => s.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/g, "");
function matches(q, list) {
  const term = clean(q);
  if (!term) return list;
  const exact = list.filter((p) =>
    clean(
      p.name + p.pack + cats[p.cat] + (p.id === 107 ? "multivitamin" : ""),
    ).includes(term),
  );
  if (exact.length || term.length < 4) return exact;
  const variants = (s) =>
    Array.from(s, (_, i) => s.slice(0, i) + s.slice(i + 1)).concat(s);
  let keys = variants(term);
  return list.filter((p) =>
    p.name
      .split(" ")
      .some((w) => variants(clean(w)).some((v) => keys.includes(v))),
  );
}
function suggestions() {
  const q = $("#search").value.trim(),
    hits = q ? matches(q, priceList()) : [107, 91, 21].map(product);
  $("#results").innerHTML =
    (q
      ? ""
      : `<div class="suggest">${S.searches.map((n) => A("search/" + encodeURIComponent(n), esc(n), "outline")).join("")}<small>Popular searches</small></div>`) +
    hits
      .slice(0, 5)
      .map((p) =>
        A(
          p.pic ? "product/" + p.id : "prices/" + encodeURIComponent(p.name),
          row(p),
        ),
      )
      .join("") +
    (q
      ? A(
          "search/" + encodeURIComponent(q),
          hits.length
            ? l("view") + " " + I("ArrowRight")
            : "No matches · request availability",
          "suggest",
        )
      : "");
}
function catalogue() {
  let cat = route === "category" ? +param : route === "medicines" ? 13 : -1;
  let list = route === "search" ? matches(param, priceList()) : all();
  if (route === "brand") list = list.filter((p) => p.brand === param);
  if (cat >= 0) list = list.filter((p) => p.cat === cat);
  const titleText =
    route === "search"
      ? `${l("search")} · ${esc(param)}`
      : route === "brand"
        ? esc(param)
        : cat >= 0
          ? catName(cat)
          : l("shop");
  let brands = [...new Set(list.map((p) => p.brand))].sort();
  if (brand) list = list.filter((p) => p.brand === brand);
  if (inStock) list = list.filter((p) => p.stock);
  if (sort !== "popular")
    list.sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : sort === "low"
          ? a.price - b.price
          : b.price - a.price,
    );
  const meds = list.filter((p) => !p.pic),
    filtered = list.filter((p) => p.pic);
  return frame(
    (cat >= 0 && cat < 14
      ? `<div class="collectionHero">${film(categoriesFilm[cat])}<div>${A("categories", I("ArrowLeft", 16) + l("categories"))}<h1>${catName(cat)}</h1>${list.length} ${T("results|निकाल|परिणाम")}</div></div>`
      : title(
          titleText,
          `${list.length} ${T("results|निकाल|परिणाम")}`,
          A("categories", I("Menu") + l("categories"), "outline"),
        )) +
      `<div class="filters">${sel("brand", [["", "All brands"], ...brands.map((b) => [b, b])], brand)}${sel(
        "sort",
        [
          ["popular", "Recommended"],
          ["low", "Price · low first"],
          ["high", "Price · high first"],
          ["name", "A to Z"],
        ],
        sort,
      )}<label><input type="checkbox" name="inStock" ${inStock ? "checked" : ""}> ${l("ready")}</label>${B("reset", "Reset")}</div>
 ${cat === 13 && !inStock && !brand ? `<div class="box">${head(l("prices"), "prices")}${priceTable(priceList().filter((p) => !p.pic))}${uploadLink()}</div>` : ""}
 ${meds.length ? priceTable(meds) : ""}${filtered.length ? grid(filtered.slice(0, limit)) : meds.length ? "" : empty("No products found", "Try a different search or ask for availability.", A("availability", l("avail"), "btn"))}
 ${filtered.length > limit ? B("more", "Show more " + I("ChevronDown"), "outline center") : ""}
 ${
   cat >= 0 && promos.some((a) => a[0] === cat)
     ? `<div class="promos">${promos
         .filter((a) => a[0] !== cat)
         .slice(-3)
         .map(promo)
         .join("")}</div>`
     : ""
 }`,
  );
}
function item(p, quick = false) {
  return `<div class="productView"><div class="zoom">${B("zoom:" + p.id, pic(p) + I("ZoomIn", 26), "", "Zoom image")}</div><div><div class="between">${A("brand/" + encodeURIComponent(p.brand), esc(p.brand), "kicker")}${heart(p)}</div><h1>${esc(p.name)}</h1><p>${esc(p.pack)} · ${catName(p.cat)}</p><small>Demo price & availability</small>
 <strong class="${p.stock ? "stock" : ""}">${p.stock ? (p.stock <= 4 ? "Only " + p.stock + " left" : l("ready")) : l("out")}</strong>
 <div class="cost">${money(p.price)} <s>MRP ${money(p.mrp)}</s> <small>Save ${money(p.mrp - p.price)}</small></div>
 ${controls(p)}<div class="line">${I("Truck")}<span class="grow">${l("delivery")} · ${esc(S.pin)}</span>${B("pin", "Change", "link")}</div>
 ${
   quick
     ? A("product/" + p.id, "Product details " + I("ArrowRight"), "more")
     : accordion([
         [
           "Product details",
           `${esc(p.name)} · ${esc(p.pack)}. Brand: ${esc(p.brand)}. Check the label for the manufacturer, ingredients and storage instructions.`,
         ],
         [
           "Pickup & delivery",
           "Choose pickup from Rasta Peth or local delivery. This demo does not ship products.",
         ],
       ]) + B("remind:" + p.id, I("Bell") + l("reminders"), "more")
 }</div></div>`;
}
function productPage() {
  const p = product(+param);
  if (!p || p.hidden) return frame(empty("Product unavailable"));
  S.seen = [p.id, ...S.seen.filter((n) => n !== p.id)].slice(0, 8);
  save();
  return frame(
    `<div class="crumb">${A("shop", l("shop"))} / ${A("category/" + p.cat, catName(p.cat))}</div>` +
      item(p) +
      collection(
        "You may also like",
        all()
          .filter((x) => x.cat === p.cat && x.id !== p.id)
          .slice(0, 4)
          .map((x) => x.id),
        "category/" + p.cat,
      ) +
      (S.seen.length > 1
        ? collection("Recently viewed", S.seen.slice(1, 5), "")
        : ""),
  );
}
const priceTable = (list) =>
  `<div class="table"><table><thead><tr>${["Product|उत्पादन|उत्पाद", "Pack|पॅक|पैक", "MRP", "Price|दर|कीमत", "Availability|उपलब्धता|उपलब्धता"].map((s) => `<th>${T(s)}</th>`).join("")}</tr></thead><tbody>${list.map((p) => `<tr><td>${A(p.pic ? "product/" + p.id : "upload", esc(p.name))}</td><td>${esc(p.pack)}</td><td>${p.mrp ? money(p.mrp) : "—"}</td><td><b>${money(p.price)}</b></td><td>${p.review ? A("upload", l("review"), "link") : p.stock ? `<span class="stock">${l("ready")}</span>` : l("out")}</td></tr>`).join("")}</tbody></table></div>`;
function prices() {
  return frame(
    title(l("prices"), "Pune · Sample prices per pack, including taxes.") +
      registrationStrip() +
      `<div class="filters"><input id="priceSearch" type="search" placeholder="${l("search")}" value="${esc(param)}">${B("print", I("Printer") + " Print / PDF", "outline")}${B("export", I("Download") + " Excel", "outline")}${B("qr", I("QrCode") + " QR", "outline")}</div><div id="priceRows">${priceTable(matches(param, priceList()))}</div>`,
  );
}
function locationCard() {
  return `<div class="feature">${img("u5", "Illustrative pharmacy interior")}<div><h2>${l("store")}</h2><p>${esc(S.settings.store)} · Maharashtra 411011<br>${esc(S.settings.hours)} · Daily</p><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=Rasta+Peth+Pune+411011">${I("MapPin")} Map of Rasta Peth</a><small>Demo location · neighbourhood only</small></div></div>`;
}
const info = {
  about: [
    "About Synergy",
    "u14",
    "A neighbourhood pharmacy in Rasta Peth, Pune. Explore our sample store, compare pack prices and plan your visit before leaving home.",
    "team",
    "Meet the team",
  ],
  team: [
    "Our pharmacists",
    "u13",
    "Meera Desai · B.Pharm · Morning shift. Arjun Patil · D.Pharm · Evening shift. Fictional profiles and illustrative photography. No live medical advice is available.",
    "contact",
    "Visit the store",
  ],
  licences: [
    "Licences & registrations",
    "u4",
    "Illustrative credentials only. Retail drug licence DEMO-MH-20 • Pharmacist registration DEMO-PUNE-001. No actual business or professional registration is claimed.",
    "about",
    "About us",
  ],
  services: [
    "Pharmacy services",
    "u56",
    "Check product availability, request a prescription review, save refill reminders or arrange pickup.",
    "rates",
    "Service charges",
  ],
  rates: [
    "Service charges",
    "u6",
    "Store pickup ₹0 · Price checks ₹0 · Prescription submission ₹0 · Local delivery ₹40, waived above ₹499. All charges are illustrative.",
    "availability",
    "Check availability",
  ],
  privacy: [
    "Privacy notice",
    "u20",
    "This demo saves simulated account information, cart preferences and orders in your browser. Use fictional details only. Selected files stay on your device. Clear site data to remove demo records.",
    "profile",
    "Profile",
  ],
  terms: [
    "Terms of use",
    "u1",
    "This is an independent design demo. Products, prices, hours, testimonials, availability and credentials are illustrative. No purchases, consultations or payments are processed.",
    "faq",
    "FAQs",
  ],
  policy: [
    "Prescription policy",
    "u21",
    "Prescription requests demonstrate a pharmacist review process. Do not submit real health information. This demo cannot approve, dispense or recommend medicine.",
    "upload",
    "Try the demo",
  ],
  returns: [
    "Delivery & refunds",
    "u19",
    "Simulated local delivery is available for Pune PIN codes beginning with 411. Cancel before dispatch under My orders. Since no money changes hands, there are no real refunds.",
    "track",
    "Track order",
  ],
};
function misc() {
  if (route === "licences") return registerPage();
  if (route === "counter") return counterPage();
  if (route === "categories")
    return frame(
      title(l("categories")) + `<div class="cats">${categories()}</div>`,
    );
  if (route === "availability")
    return frame(
      title(l("avail")) +
        form(
          "availability",
          `<label>Enter one product per line<textarea name="items" placeholder="Cetaphil&#10;Paracetamol" required></textarea></label>`,
          "Check stock",
        ) +
        '<div id="avail"></div>',
    );
  if (route === "contact")
    return frame(
      locationCard() +
        title("Store enquiries", "Demo only. Use sample information.") +
        form(
          "contact",
          field("name", "Name") + field("question", "Your question"),
          "Save demo enquiry",
        ),
    );
  if (route === "faq")
    return frame(
      title(l("faq")) +
        `<input id="faqSearch" placeholder="Search questions"><div id="answers">${accordion(faqs)}</div>`,
    );
  let [name, im, txt, path, label] = info[route] || info.about;
  if (route === "team") {
    const r = regData();
    txt =
      esc(r.pharmacist) +
      " · B.Pharm · Morning shift. " +
      esc(r.secondName) +
      " · D.Pharm · Evening shift. Fictional profiles and illustrative photography. No live medical advice is available.";
    path = "licences";
    label = regLabel();
  }
  return frame(
    `<div class="feature">${img(im)}<div><h1>${name}</h1><p>${txt}</p>${A(path, label, "btn")}</div></div>` +
      (route === "services"
        ? `<div class="actions">${uploadLink()}${A("availability", l("avail"), "outline")}${A("reminders", l("reminders"), "outline")}</div>`
        : "") +
      (route === "licences"
        ? S.docs.map((n) => `<p>${esc(n)}</p>`).join("")
        : ""),
  );
}
