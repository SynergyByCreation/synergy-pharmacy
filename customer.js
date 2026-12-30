const customerNav = [
  "account",
  "profile",
  "orders",
  "rx",
  "wish",
  "reminders",
  "addresses",
];
const date = () =>
  new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const addressFields = (a) =>
  field("label", "Label", a?.label || "Home") +
  field("line", "Sample street and locality", a?.line || "") +
  field(
    "pin",
    "Pune PIN code",
    a?.pin || S.pin,
    "text",
    'required pattern="411[0-9]{3}" inputmode="numeric"',
  );
const goodPin = (v) => /^411\d{3}$/.test(v);
function cartSummary() {
  const sub = subtotal(),
    disc = S.coupon ? Math.round(sub * 0.1) : 0,
    fee = checkout.mode === "delivery" && sub <= 499 ? 40 : 0;
  return { sub, disc, fee, total: sub - disc + fee };
}
function summary(o = cartSummary()) {
  return `<div class="summary">${[
    ["Subtotal", o.sub],
    ["Discount", -o.disc],
    [l("delivery"), o.fee],
    [l("total"), o.total],
  ]
    .map(
      ([n, v]) =>
        `<div class="between"><span>${n}</span><b>${money(v)}</b></div>`,
    )
    .join("")}</div>`;
}
function cart(drawer = false) {
  if (!count())
    return empty("Your cart is empty", "Add an item to get started.");
  return `<div class="${drawer ? "" : "split"}"><div>${cartItems()
    .map(
      (p) =>
        `<div class="line">${pic(p)}<div class="grow">${A("product/" + p.id, esc(p.name))}<small>${money(p.price)} × ${S.cart[p.id]}</small>${B("later:" + p.id, "Save for later", "link")}</div>${qty(p)}</div>`,
    )
    .join("")}</div>
 <div class="box">${drawer ? "" : S.coupon ? B("removeCoupon", "SYNERGY10 applied · Remove", "link") : form("coupon", field("code", "Use SYNERGY10 for 10% off", "", "text", 'required placeholder="Coupon code"'), "Apply")}
 ${summary()}<small>Delivery calculated at checkout</small><div class="actions">${drawer ? A("cart", "View cart", "outline") : ""}${A("checkout", l("checkout") + I("ArrowRight", 17), "btn")}</div></div></div>`;
}
const fulfillment = ["Store pickup", "Local delivery"],
  payMethods = [
    "Pay at store",
    "Cash on delivery",
    "UPI",
    "Google Pay",
    "PhonePe",
    "Credit or debit card",
  ];
function checkoutPage() {
  if (!count()) return frame(empty("Your cart is empty"));
  if (!checkout.step)
    checkout = { step: 1, mode: "pickup", slot: "10 AM – 12 PM" };
  const c = checkout,
    del = c.mode === "delivery";
  let parts = [
    `<div class="actions">${S.user ? "<b>" + esc(S.user) + "</b>" : A("login/checkout", l("login"), "outline")}${B("guest", S.user ? "Continue" : "Continue as guest", "btn")}</div>`,
    `<div class="tabs">${fulfillment.map((s, i) => B("mode:" + i, s, i === +del ? "active" : "")).join("")}</div>` +
      form(
        "shipping",
        (del
          ? (S.addresses.length
              ? sel(
                  "address",
                  [
                    ...S.addresses.map((a, i) => [i, a.label + " · " + a.line]),
                    ["new", "New sample address"],
                  ],
                  c.address ?? 0,
                )
              : "") +
            `<div id="newAddress" ${S.addresses.length && c.address !== "new" ? "hidden" : ""}>${addressFields(c.addr)}</div>`
          : `<p>${esc(S.settings.store)} · Free pickup</p>`) +
          `<label>Tomorrow’s time slot${sel(
            "slot",
            ["10 AM – 12 PM", "2 PM – 4 PM", "6 PM – 8 PM"].map((s) => [s, s]),
            c.slot,
          )}</label>`,
        "Continue",
      ),
    form(
      "payment",
      `<p>Simulated payment only. No bank details needed.</p>${payMethods.map((s, i) => (i === +!del ? "" : `<label class="line"><input type="radio" name="payment" value="${s}" required ${c.payment === s ? "checked" : ""}>${I(i < 2 ? "Wallet" : "CreditCard")}${s}</label>`)).join("")}`,
      "Review order",
    ),
    `<p>${esc(c.payment)} · ${esc(c.slot)}</p><p>${del ? esc(c.addr?.line) + " · " + esc(c.addr?.pin) : esc(S.settings.store)}</p>${B("finish", "Place demo order", "btn")}`,
  ];
  return frame(
    title(l("checkout"), "Demo only · No actual payment or shipping") +
      `<div class="split"><div class="box"><small>STEP ${c.step} OF 4</small><h2>${["Your details", "Pickup or delivery", "Payment method", "Review & confirm"][c.step - 1]}</h2>${parts[c.step - 1]}${c.step > 1 ? B("prev", "← Back", "more") : ""}</div><div class="box">${cartItems()
        .map((p) =>
          row({
            ...p,
            name: p.name + " × " + S.cart[p.id],
            price: p.price * S.cart[p.id],
          }),
        )
        .join("")}${summary()}</div></div>`,
  );
}
function finish() {
  if (!count() || checkout.step !== 4) return;
  if (cartItems().some((p) => p.hidden || p.stock < S.cart[p.id] || p.review))
    return toast("Stock changed. Review your cart.");
  const id = "SYN" + (1001 + S.orders.length);
  S.orders.unshift({
    ...checkout,
    ...cartSummary(),
    id,
    date: date(),
    stage: 0,
    items: cartItems().map((p) => ({ ...p, qty: S.cart[p.id] })),
  });
  for (let p of cartItems()) update(p.id, { stock: p.stock - S.cart[p.id] });
  S.cart = {};
  S.coupon = "";
  checkout = {};
  save();
  go("order/" + id + "/thanks");
}
function stages(o) {
  return [
    "Placed",
    "Confirmed",
    "Preparing",
    o.mode === "delivery" ? "Out for delivery" : "Ready for pickup",
    o.mode === "delivery" ? "Delivered" : "Collected",
  ];
}
function orderCard(o, admin = false) {
  return `<div class="line"><div class="grow"><b>${o.id} · ${money(o.total)}</b><small>${o.date} · ${o.stage < 0 ? "Cancelled" : stages(o)[o.stage]}</small></div>${admin && o.stage >= 0 && o.stage < 4 ? B("advance:" + o.id, "Advance", "outline") : ""}${A("order/" + o.id, "Details " + I("ChevronRight", 16), "link")}</div>`;
}
function orderPage() {
  const o = S.orders.find((x) => x.id === param);
  if (!o)
    return frame(
      empty(
        "Order not found",
        "Create a demo order or check your tracking ID.",
        A("orders", l("orders"), "btn"),
      ),
    );
  return frame(
    title(
      detail === "thanks" ? "Demo order placed" : o.id,
      `${o.id} · ${o.date} · ${esc(o.payment)}`,
      B("print", I("Printer") + " Invoice / PDF", "outline"),
    ) +
      `<div class="split"><div class="box"><h2>${l("track")}</h2>${
        o.stage < 0
          ? "<p>Order cancelled</p>"
          : stages(o)
              .map(
                (s, i) =>
                  `<div class="line ${i <= o.stage ? "stock" : "muted"}">${I(i <= o.stage ? "CircleCheck" : "Clock")}${s}</div>`,
              )
              .join("")
      }<p>${esc(o.addr?.line || S.settings.store)} · ${esc(o.slot)}</p><div class="actions">${o.stage >= 0 && o.stage < 4 ? B("advance:" + o.id, "Simulate next step", "btn") : ""}${o.stage >= 0 && o.stage < 3 ? B("cancel:" + o.id, "Cancel order", "outline") : ""}</div></div><div class="box"><h2>Synergy Pharmacy</h2><small>Demo invoice · no payment collected</small>${o.items.map((p) => row({ ...p, name: p.name + " × " + p.qty, price: p.qty * p.price })).join("")}${summary(o)}${B("reorder:" + o.id, "Reorder", "outline")}</div></div>`,
  );
}
function customer() {
  const nav = customerNav
    .map((n) => A(n, l(n), n === route ? "active" : ""))
    .join("");
  const history =
    S.orders.map((o) => orderCard(o)).join("") || empty("No orders yet");
  const wish = S.saved.map(product).filter((p) => p && !p.hidden);
  let pages = {
    account: `<div class="tiles">${[
      ["orders", S.orders],
      ["wish", wish],
      ["rx", S.rx],
    ]
      .map(([k, a]) => A(k, `<h2>${a.length}</h2>${l(k)}`, "box"))
      .join("")}</div>${head("Recent orders", "orders")}${history}`,
    profile: form(
      "profile",
      field("name", "Sample name", S.profile.name) +
        field(
          "phone",
          "Sample mobile",
          S.profile.phone,
          "tel",
          'pattern="[0-9]{10}" required',
        ),
    ),
    orders: history,
    wish: wish.length
      ? grid(wish)
      : empty(
          "Your wishlist is empty",
          "Tap the heart on a product to save it here.",
        ),
    addresses:
      S.addresses
        .map(
          (a, i) =>
            `<div class="line"><div class="grow"><b>${esc(a.label)}</b><p>${esc(a.line)} · ${esc(a.pin)}</p></div>${B("address:" + i, "Edit", "link")}${B("deleteAddress:" + i, I("Trash2"), "round", "Remove address")}</div>`,
        )
        .join("") + B("address:new", "Add address", "btn"),
    reminders:
      S.reminders
        .map(
          (a, i) =>
            `<div class="line"><div class="grow"><b>${esc(a.name)}</b><p>${esc(a.date)} · ${esc(a.repeat)}</p></div>${B("deleteReminder:" + i, I("Trash2"), "round", "Remove reminder")}</div>`,
        )
        .join("") +
      `<p>Reminders are saved in this demo only.</p>` +
      B("remind", "New reminder", "btn"),
    rx:
      S.rx
        .map(
          (x) =>
            `<div class="line">${I("FileText")} ${x.id} · ${x.date} · ${x.status}</div>`,
        )
        .join("") +
      `<p>Sample records only. No files are stored.</p>` +
      uploadLink(),
  };
  return frame(
    title(
      l(route),
      S.user
        ? "Hello, " + esc(S.user)
        : "Local guest session · Use fictional details only",
      S.user
        ? B("logout", "Sign out", "outline")
        : A("login", "Sign in", "outline"),
    ) + `<div class="tabs">${nav}</div>${pages[route]}`,
  );
}
function special() {
  if (route === "cart") return frame(title(l("cart")) + cart());
  if (route === "order") return orderPage();
  if (route === "checkout") return checkoutPage();
  if (customerNav.includes(route)) return customer();
  if (route === "track")
    return frame(
      title(l("track")) +
        form(
          "track",
          field(
            "order",
            "Order ID",
            S.orders[0]?.id || "",
            "text",
            'required placeholder="SYN1001"',
          ),
          l("track"),
        ) +
        S.orders.map((o) => orderCard(o)).join(""),
    );
  if (route === "login")
    return frame(
      `<div class="split"><div>${title("Welcome to Synergy", "Sign in or create a sample profile. All demo users share this browser’s data.")}${form("login", field("phone", "Sample mobile number", S.profile.phone, "tel", 'required pattern="[0-9]{10}"'), "Get demo OTP")}</div>${img("u13", "Pharmacy", "cover")}</div>`,
    );
  if (route === "upload")
    return frame(
      title(
        l("upload"),
        "Use a fictional sample only. Files never leave your browser.",
      ) +
        `<div class="split"><div class="box">${I("CloudUpload", 44)}<p>JPG, PNG or PDF · up to 5 MB</p><input type="file" id="file" aria-label="Sample file" accept="image/png,image/jpeg,application/pdf"><div id="preview"></div>${B("sample", "Use sample prescription", "outline")}</div><div>${head("What happens next?")}<p>Preview the file and submit a simulated request. You can follow its status in your account. No clinical advice or real fulfilment is provided.</p>${A("policy", "Read prescription policy", "more")}</div></div>`,
    );
}
