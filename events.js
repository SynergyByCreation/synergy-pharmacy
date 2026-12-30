function render(reset = false) {
  let hash = location.hash.slice(1) || "home";
  // Cart, wishlist and filter updates should not interrupt a clip in progress.
  const existingFilms = !reset && hash === lastPage ? $$("video.footage") : [];
  if (hash !== lastPage) {
    limit = 16;
    sort = "popular";
    brand = filter = "";
    inStock = false;
    slide = 0;
    paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  lastPage = hash;
  [route, param = "", detail] = hash.split("/");
  try {
    param = decodeURIComponent(param);
  } catch {
    param = "";
  }
  if (
    ["category", "product", "admin"].includes(route) &&
    !/^\d{1,5}$/.test(param)
  )
    param = "0";
  document.documentElement.lang = ["en", "mr", "hi"][S.lang];
  document.body.classList.toggle("dark", S.dark);
  const content =
    route === "home"
      ? home()
      : route === "admin"
        ? admin()
        : ["category", "medicines", "shop", "search", "brand"].includes(route)
          ? catalogue()
          : route === "product"
            ? productPage()
            : route === "prices"
              ? prices()
              : special() || misc();
  $("#app").innerHTML = header() + `<main>${content}</main>` + footer();
  addressCheck();
  addFilms(existingFilms);
  drawRegisterQR();
  mountedMarket();
  document.title = `${$("main h1")?.innerText.split("\n")[0] || "Pune"} · Synergy Pharmacy`;
  if (reset) window.scrollTo(0, 0);
  document.body.classList.toggle("scrolled", scrollY > 500);
}
function refresh() {
  save();
  dialog.close();
  render();
}
function add(id, amount) {
  const p = product(id),
    q = (S.cart[id] || 0) + amount;
  if (amount > 0 && (q > p.stock || p.review || p.hidden)) {
    toast("No more stock available");
    return;
  }
  if (q > 0) S.cart[id] = q;
  else delete S.cart[id];
  const drawer = dialog.open && dialog.classList.contains("drawer"),
    quick = dialog.open && !drawer;
  refresh();
  if (drawer) pop(l("cart"), cart(true), true);
  else if (quick) pop("Quick view", item(product(id), true));
  else if (q === 1 && amount > 0)
    toast(T("Added to cart|कार्टमध्ये जोडले|कार्ट में जोड़ा"));
}
function showSlide(i) {
  slide = i;
  if ($("#hero")) {
    const previous = $("#hero video.footage");
    $("#hero").innerHTML = hero();
    if (previous?.ended && !motionOff) {
      // Keep the final frame beneath the incoming clip during the transition.
      previous.classList.remove("footage");
      previous.classList.add("outgoing");
      $(".hero").prepend(previous);
      $(".hero video.footage").classList.add("incoming");
      setTimeout(() => previous.remove(), 560);
    }
    watchVideos();
  }
}
function act(a) {
  let [k, v, u] = a.split(":"),
    id = +v,
    p = product(id);
  switch (k) {
    case "shift":
      shiftRail(v, Number(u));
      return;
    case "budget":
      priceCeiling = id;
      $("#pocket").innerHTML = pocket();
      return;
    case "nextBatch":
      loadBatch();
      return;
    case "redeem":
      S.coupon = "SYNERGY10";
      save();
      $(".offer").outerHTML = savings();
      toast("SYNERGY10 · 10% off");
      return;
    case "stockPublish":
      publishStock();
      refresh();
      toast("Weekly demo snapshot published");
      return;
    case "stockPrint":
      window.print();
      return;
    case "close":
      dialog.close();
      return;
    case "menu":
      pop(
        "Synergy Pharmacy",
        [
          "categories",
          "medicines",
          "shop",
          "prices",
          "upload",
          "availability",
          "licences",
          "services",
          "contact",
          "account",
          "track",
          "faq",
          "admin",
        ]
          .map((n) =>
            A(
              n,
              l(
                {
                  medicines: "med",
                  contact: "store",
                  availability: "avail",
                  licences: "Registration",
                  admin: "Staff demo",
                }[n] || n,
              ) + I("ChevronRight"),
              "line",
            ),
          )
          .join("") + B("dark", "Light / dark", "outline"),
        true,
      );
      return;
    case "mega":
      $("#mega").innerHTML = $("#mega").innerHTML
        ? ""
        : `<div class="wrap cats">${categories()}</div>`;
      return;
    case "pin":
      pop(
        l("avail"),
        form(
          "pin",
          field(
            "pin",
            "Pune PIN code",
            S.pin,
            "text",
            'required pattern="[0-9]{6}" inputmode="numeric"',
          ),
          "Check delivery",
        ) + '<p id="pinResult">Demo service area · 411xxx</p>',
      );
      return;
    case "chat":
      pop(
        "WhatsApp · Demo",
        `<p>Hi! What can we help you find?</p>${["prices", "upload", "track", "contact"].map((n) => A(n, n === "contact" ? "Our store" : l(n), "line")).join("")}<p>No messages are sent externally.</p>`,
        true,
      );
      return;
    case "drawer":
      pop(l("cart"), cart(true), true);
      return;
    case "dark":
      S.dark = !S.dark;
      break;
    case "range":
      $$(".tabs button").forEach((b) =>
        b.classList.toggle("active", b.dataset.act === a),
      );
      rangeId = id;
      $("#range").innerHTML = grid(rangeItems());
      return;
    case "slide":
      showSlide(id);
      return;
    case "pause":
      toggleFilms();
      return;
    case "replay":
      replayFinished();
      return;
    case "review":
      showReview = (showReview + 1) % 3;
      $("#review").innerHTML = reviews();
      return;
    case "top":
      scrollTo({ top: 0, behavior: "smooth" });
      return;
    case "more":
      limit += 16;
      break;
    case "reset":
      inStock = false;
      brand = "";
      sort = "popular";
      break;
    case "quick":
      pop("Quick view", item(p, true));
      return;
    case "zoom":
      pop(esc(p.name), pic(p));
      return;
    case "plus":
    case "minus":
      add(id, k === "plus" ? 1 : -1);
      return;
    case "later":
      delete S.cart[id];
      if (!S.saved.includes(id)) S.saved.push(id);
      break;
    case "wish":
      S.saved = S.saved.includes(id)
        ? S.saved.filter((i) => i !== id)
        : [id, ...S.saved];
      toast(
        S.saved.includes(id) ? "Saved to wishlist" : "Removed from wishlist",
      );
      break;
    case "alert":
      if (!S.stockAlerts.includes(id)) S.stockAlerts.push(id);
      toast("Demo restock alert saved");
      break;
    case "print":
      window.print();
      return;
    case "export":
      exportSheet().catch(() => toast("Workbook export failed"));
      return;
    case "qr":
      pop(
        "Price list QR",
        "<canvas></canvas><p>" +
          (location.protocol === "file:"
            ? "Offline demo · Scan to see sample prices. When hosted, the code opens this directory."
            : "Scan to open the price list.") +
          "</p>",
      );
      QRCode.toCanvas(
        $("canvas"),
        location.protocol === "file:"
          ? "Synergy Pharmacy • Demo\n" +
              priceList()
                .slice(0, 12)
                .map((p) => p.name + " INR " + p.price)
                .join("\n")
          : location.href,
        { width: 270 },
      );
      return;
    case "guest":
      checkout.step = 2;
      break;
    case "mode":
      checkout.mode = id ? "delivery" : "pickup";
      checkout.payment = "";
      break;
    case "prev":
      checkout.step--;
      break;
    case "finish":
      finish();
      return;
    case "removeCoupon":
      S.coupon = "";
      break;
    case "cancel":
      pop(
        "Cancel this demo order?",
        B("confirm:" + v, "Confirm cancellation", "btn"),
      );
      return;
    case "confirm":
    case "advance":
    case "reorder": {
      const o = S.orders.find((o) => o.id === v);
      if (k === "advance") o.stage = Math.min(4, o.stage + 1);
      if (k === "confirm" && o.stage >= 0 && o.stage < 3) {
        o.stage = -1;
        o.items.forEach((x) =>
          update(x.id, { stock: product(x.id).stock + x.qty }),
        );
      }
      if (k === "reorder") {
        o.items.forEach((x) => {
          let item = product(x.id);
          if (item.stock && !item.hidden && !item.review)
            S.cart[x.id] = Math.min(item.stock, (S.cart[x.id] || 0) + x.qty);
        });
        save();
        go("cart");
        return;
      }
      break;
    }
    case "sample":
      $("#preview").innerHTML =
        "<p>Sample-Rx.pdf · Fictional document</p>" +
        B("submitRx", "Simulate submission", "btn");
      return;
    case "submitRx":
      S.rx.unshift({
        id: "RX-" + (101 + S.rx.length),
        date: date(),
        status: "Pending review",
      });
      save();
      go("rx");
      return;
    case "logout":
      S.user = "";
      save();
      go("home");
      return;
    case "remind":
      pop(
        l("reminders"),
        form(
          "reminder",
          field("name", "Item", p?.name || "") +
            field(
              "date",
              "Next reminder",
              "",
              "date",
              `required min="${new Date().toISOString().slice(0, 10)}"`,
            ) +
            sel(
              "repeat",
              ["Once", "Weekly", "Monthly"].map((x) => [x, x]),
            ),
        ),
      );
      return;
    case "deleteReminder":
      S.reminders.splice(id, 1);
      break;
    case "address":
      pop(
        "Sample address",
        form("address:" + v, addressFields(S.addresses[id])),
      );
      return;
    case "deleteAddress":
      S.addresses.splice(id, 1);
      break;
    case "signout":
      adminAuth = false;
      break;
    case "edit":
      editor(v);
      return;
    case "remove":
      S[v].splice(+u, 1);
      break;
    case "reviewRx":
      S.rx[id].status = "Demo reviewed";
      break;
    case "apply":
      pending.forEach(({ id, ...data }) => update(id, data));
      pending = [];
      toast("Catalogue updated");
      break;
  }
  refresh();
}
document.addEventListener("click", (e) => {
  if (
    !e.target.closest(
      "a, [data-act='pause'], [data-act='replay'], [data-act^='slide:']",
    )
  ) {
    replayFinished();
  }
  if (!e.target.closest(".search")) $("#results").innerHTML = "";
  if (!e.target.closest("nav")) $("#mega").innerHTML = "";
  if (e.target === dialog) {
    dialog.close();
    return;
  }
  const b = e.target.closest("[data-act]");
  if (b) {
    e.preventDefault();
    act(b.dataset.act);
    return;
  }
  const a = e.target.closest("a");
  if (a) {
    dialog.close();
    if (a.hash === location.hash) {
      e.preventDefault();
      render(true);
    }
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target,
    d = Object.fromEntries(new FormData(f)),
    [k, v] = f.dataset.form.split(":");
  switch (k) {
    case "registry":
      if (!adminAuth) return;
      S.disclosure = d;
      refresh();
      toast("Saved locally");
      return;
    case "search": {
      let q = d.query.trim();
      if (q) S.searches = [q, ...S.searches.filter((n) => n !== q)].slice(0, 4);
      save();
      go(q ? "search/" + encodeURIComponent(q) : "shop");
      return;
    }
    case "pin":
      if (!goodPin(d.pin)) {
        $("#pinResult").textContent =
          "Outside our delivery area. Store pickup is available.";
        return;
      }
      S.pin = d.pin;
      toast("Delivery available · " + d.pin);
      break;
    case "coupon":
      if (d.code.toUpperCase() !== "SYNERGY10") return toast("Try SYNERGY10");
      S.coupon = d.code;
      break;
    case "login":
      pop(
        "Demo verification",
        form(
          "otp",
          field(
            "otp",
            "Enter demo code 123456",
            "",
            "text",
            'required inputmode="numeric"',
          ) +
            field("name", "Demo name", S.profile.name) +
            `<input type="hidden" name="phone" value="${esc(d.phone)}">`,
          "Sign in",
        ),
      );
      return;
    case "otp":
      if (d.otp !== "123456") return toast("Use demo code 123456");
      S.profile = { phone: d.phone, name: d.name };
      S.user = d.name;
      save();
      go(param === "checkout" ? "checkout" : "account");
      return;
    case "profile":
      S.profile = d;
      if (S.user) S.user = d.name;
      toast("Saved");
      break;
    case "reminder":
      S.reminders.unshift(d);
      save();
      go("reminders");
      return;
    case "address":
      if (v === "new") S.addresses.push(d);
      else S.addresses[v] = d;
      break;
    case "shipping": {
      const del = checkout.mode === "delivery";
      let addr = del
        ? S.addresses[d.address] || { label: d.label, line: d.line, pin: d.pin }
        : null;
      if (del && !goodPin(addr.pin))
        return toast("Use a 411xxx PIN or choose pickup");
      Object.assign(checkout, {
        addr,
        slot: d.slot,
        address: d.address,
        step: 3,
      });
      break;
    }
    case "payment":
      checkout.payment = d.payment;
      checkout.step = 4;
      break;
    case "track":
      go("order/" + encodeURIComponent(d.order.trim().toUpperCase()));
      return;
    case "contact":
      S.notifications.push(d.name + " · " + d.question);
      toast("Demo enquiry saved locally");
      break;
    case "availability":
      $("#avail").innerHTML =
        d.items
          .split("\n")
          .filter((s) => s.trim())
          .map((s) => {
            const list = matches(s, priceList());
            return (
              `<h3>${esc(s)}</h3>` +
              (list.length
                ? priceTable(list)
                : "No matches · Ask the pharmacist in store")
            );
          })
          .join("") + uploadLink();
      return;
    case "admin":
      if (d.pin !== "2468") return toast("Use demo PIN 2468");
      adminAuth = true;
      break;
    case "adminFilter":
      filter = d.filter;
      break;
    case "edit": {
      let { name, pack } = d,
        price = +d.price,
        cat = +d.cat;
      if (+d.mrp < price)
        return toast("MRP must be at least the selling price");
      if (v === "new") S.extra.push([name, pack, price, cat, "u0"]);
      const i = v === "new" ? seed.length + S.extra.length - 1 : +v;
      update(i, {
        name,
        pack,
        brand: name.split(" ")[0],
        cat,
        price,
        stock: +d.stock,
        mrp: +d.mrp,
        hidden: !!d.hidden,
        review: !!d.review,
      });
      if (d.hidden || d.review || !+d.stock) delete S.cart[i];
      else if (S.cart[i] > +d.stock) S.cart[i] = +d.stock;
      toast("Storefront updated");
      break;
    }
    case "content":
      S.settings = d;
      toast("Published locally");
      break;
    case "add":
      S[v].push(d.text);
      break;
  }
  refresh();
});
function addressCheck() {
  if ($("#newAddress"))
    $$("#newAddress input").forEach(
      (i) => (i.disabled = $("#newAddress").hidden),
    );
}
document.addEventListener("change", (e) => {
  const el = e.target;
  switch (el.name) {
    case "language":
      S.lang = +el.value;
      break;
    case "sort":
      sort = el.value;
      break;
    case "brand":
      brand = el.value;
      break;
    case "inStock":
      inStock = el.checked;
      break;
    case "address":
      $("#newAddress").hidden = el.value !== "new";
      addressCheck();
      return;
    default:
      if (el.id === "import") importSheet(el.files[0]);
      if (el.id === "file") {
        const f = el.files[0];
        if (
          !f ||
          f.size > 5242880 ||
          !["image/jpeg", "image/png", "application/pdf"].includes(f.type)
        ) {
          $("#preview").innerHTML =
            "<p>Select a JPG, PNG or PDF under 5 MB.</p>";
          return;
        }
        let url = URL.createObjectURL(f);
        $("#preview").innerHTML =
          (f.type === "application/pdf"
            ? `<a href="${url}" target="_blank" rel="noopener">Preview PDF ↗</a>`
            : `<img src="${url}" alt="Local preview">`) +
          B("submitRx", "Simulate submission", "btn");
      }
      return;
  }
  refresh();
});
document.addEventListener("input", (e) => {
  if (e.target.id === "stockFind")
    $("#stockRows").innerHTML = stockRows(e.target.value);
  if (e.target.id === "search") suggestions();
  if (e.target.id === "priceSearch") {
    const list = matches(e.target.value, priceList());
    $("#priceRows").innerHTML = list.length
      ? priceTable(list)
      : "No matching prices";
  }
  if (e.target.id === "faqSearch")
    $("#answers").innerHTML =
      accordion(
        faqs.filter((a) =>
          a.join(" ").toLowerCase().includes(e.target.value.toLowerCase()),
        ),
      ) || "No matching questions";
});
document.addEventListener("focusin", (e) => {
  if (e.target.id === "search") suggestions();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    $("#results").innerHTML = "";
    $("#mega").innerHTML = "";
  }
});
window.addEventListener("scroll", () =>
  document.body.classList.toggle("scrolled", scrollY > 500),
);
window.onhashchange = () => {
  dialog.close();
  const restore = history.state?.homeY;
  if (restore != null) marketLimit = history.state.marketLimit || 12;
  render(true);
  if (route === "home" && restore != null) {
    document.body.classList.toggle("scrolled", restore > 500);
    window.scrollTo(0, restore);
  }
};
render();
