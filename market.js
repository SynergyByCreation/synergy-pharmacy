// The storefront uses the same products and inventory as the category pages.
let marketLimit = 12,
  priceCeiling = 250;
const railOffsets = new Map();
const dealNames = [
  "Skin care for every day|दैनंदिन त्वचा निगा|रोज़ की त्वचा की देखभाल",
  "For the little ones|लहान मुलांसाठी|बच्चों के लिए",
  "Get moving again|हालचालींसाठी आधार|चलने-फिरने में सहारा",
];
const available = (list) =>
  list.filter((p) => p && !p.hidden && p.stock > 0 && !p.review);
function marketShelf(key, name, items, category) {
  const list = available(items);
  if (!list.length) return "";
  return `<section class="marketShelf"><div class="heading"><h2>${T(name)}</h2><div class="railNav">${category == null ? "" : A("category/" + category, l("view"), "link")}${B("shift:" + key + ":-1", I("ChevronLeft"), "round", "Previous products")}${B("shift:" + key + ":1", I("ChevronRight"), "round", "Next products")}</div></div><div class="rail" id="${key}" tabindex="0" aria-label="${T(name)}">${list.map(card).join("")}</div></section>`;
}
function department(id) {
  const title = [3, 6, 10].indexOf(id);
  const list = available(all()).filter((p) => p.cat === id);
  if (!list.length) return "";
  return `<section class="department"><div class="editorial">${img(["u32", "u75", "u69"][title])}<div><small>${catName(id)}</small><h2>${T(dealNames[title])}</h2>${A("category/" + id, l("buy") + I("ArrowRight", 16), "outline")}</div></div><div class="quad">${list
    .slice(0, 4)
    .map((p) =>
      A(
        "product/" + p.id,
        `${pic(p)}<strong>${esc(p.name)}</strong><small>${money(p.price)}</small>`,
      ),
    )
    .join("")}</div></section>`;
}
function departments() {
  return `<div class="departments">${[3, 6, 10].map(department).join("")}</div>`;
}
const byCategory = (cat) => all().filter((p) => p.cat === cat);
function pocket() {
  const pool = available(all())
    .filter((p) => p.price <= priceCeiling)
    .sort((a, b) => ((a.id * 47) % 121) - ((b.id * 47) % 121));
  return `<div class="heading"><h2>${T("Shop by budget|बजेटनुसार खरेदी|बजट में खरीदारी")}</h2><div class="budgetTabs">${[150, 250, 500, 1000].map((n) => B("budget:" + n, "≤ " + money(n), priceCeiling === n ? "chosen" : "")).join("")}</div></div>${pool.length ? grid(pool.slice(0, 8)) : empty("No products at this price")}`;
}
function savings() {
  return `<div class="offer"><div>${I("Tag", 32)}<div><h2>${T("Save 10% on your basket|खरेदीवर १०% सूट|कार्ट पर 10% की छूट")}</h2><span>${T("Demo offer · Use SYNERGY10 at checkout|नमुना ऑफर · SYNERGY10 वापरा|डेमो ऑफर · SYNERGY10 इस्तेमाल करें")}</span></div></div>${S.coupon ? A("cart", I("Check") + " SYNERGY10 · " + l("cart"), "outline") : B("redeem", T("Apply coupon|कूपन वापरा|कूपन लगाएँ") + I("ArrowRight", 16), "outline")}</div>`;
}
function moreDepartments() {
  const list = [
    ["Morning routine|सकाळची सुरुवात|सुबह की शुरुआत", [5, 4, 8, 3]],
    ["Care at home|घरी काळजी|घर पर देखभाल", [2, 1, 12, 10]],
    ["Wellness & nutrition|आरोग्य आणि पोषण|स्वास्थ्य और पोषण", [11, 0, 9, 7]],
  ];
  return `<div class="departments shortcuts">${list.map(([n, ids]) => `<section class="box"><h2>${T(n)}</h2><div class="quad">${ids.map((id) => A("category/" + id, img(product(catImgs[id]).pic) + `<strong>${catName(id)}</strong>`)).join("")}</div>${A("categories", l("categories") + I("ArrowRight", 15), "link")}</section>`).join("")}</div>`;
}
function marketFeed() {
  const mixed = all().sort((a, b) => ((a.id * 43) % 127) - ((b.id * 43) % 127));
  return `${head(T("Discover more products|आणखी उत्पादने शोधा|और उत्पाद खोजें"), "shop")}${grid(mixed.slice(0, marketLimit))}<div class="feedEnd"><small>${Math.min(marketLimit, mixed.length)} / ${mixed.length}</small>${marketLimit < mixed.length ? B("nextBatch", T("Show more products|आणखी उत्पादने पहा|और उत्पाद देखें") + I("ChevronDown", 17), "outline") : B("top", I("ArrowUp", 16) + " Back to top", "outline")}</div>`;
}
function loadBatch() {
  const area = $("#marketFeed");
  if (!area || marketLimit >= all().length) return;
  marketLimit += 12;
  area.innerHTML = marketFeed();
  watchFeed();
}
const nextBatchObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting && entry.target.isConnected && marketLimit < 36)
        loadBatch();
  },
  { rootMargin: "0px 0px 300px" },
);
function watchFeed() {
  nextBatchObserver.disconnect();
  const end = $("#marketFeed .feedEnd");
  if (end && marketLimit < 36) nextBatchObserver.observe(end);
}
function mountedMarket() {
  watchFeed();
  if (route !== "home") return;
  for (const rail of $$(".rail")) {
    rail.scrollLeft = railOffsets.get(rail.id) || 0;
    const update = () => {
      const [prev, next] =
        rail.previousElementSibling.querySelectorAll("button");
      prev.disabled = rail.scrollLeft < 2;
      next.disabled = rail.scrollWidth - rail.scrollLeft - rail.clientWidth < 2;
      railOffsets.set(rail.id, rail.scrollLeft);
    };
    rail.addEventListener("scroll", update, { passive: true });
    update();
  }
}
function shiftRail(name, dir) {
  const el = document.getElementById(name);
  const unit = el.children[1]?.offsetLeft - el.children[0].offsetLeft;
  if (!unit) return;
  el.scrollBy({
    left: dir * unit * Math.max(1, Math.floor((el.clientWidth + 18) / unit)),
    behavior: reduceMedia.matches ? "instant" : "smooth",
  });
}
// Remember a shopper's vertical position when they leave the long home feed.
history.scrollRestoration = "manual";
function rememberHome() {
  if (route === "home" && (location.hash === "" || location.hash === "#home")) {
    history.replaceState({ ...history.state, homeY: scrollY, marketLimit }, "");
  }
}
document.addEventListener(
  "click",
  (event) => {
    if (event.target.closest('a[href^="#"]')) rememberHome();
  },
  true,
);
document.addEventListener("submit", rememberHome, true);
