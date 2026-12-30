const adminNav = [
  "Overview",
  "Products",
  "Inventory",
  "Pricing",
  "Prescriptions",
  "Orders",
  "Customers",
  "Expiry",
  "Import & export",
  "Licences",
  "Staff",
  "Reports",
  "Website",
  "Notifications",
  "Settings",
];
const update = (id, data) => {
  S.updates[id] = { ...S.updates[id], ...data };
};
const expiry = (p) =>
  new Date(Date.now() + (14 + ((p.id * 13) % 365)) * 86400000)
    .toISOString()
    .slice(0, 10);
function admin() {
  if (!adminAuth)
    return frame(
      title(
        "Staff demo",
        "Local preview only · This PIN is not real authentication.",
      ) +
        form(
          "admin",
          field(
            "pin",
            "Demo PIN · 2468",
            "",
            "password",
            'required inputmode="numeric"',
          ),
          "Open dashboard",
        ),
    );
  const n = +param || 0,
    ps = products(),
    orders = S.orders.filter((o) => o.stage >= 0),
    stats = [
      ["Products", ps.length, 1],
      ["Low stock", ps.filter((p) => p.stock < 5).length, 2],
      ["Orders", orders.length, 5],
      ["Revenue", money(orders.reduce((a, b) => a + b.total, 0)), 11],
    ];
  const summaryGrid = `<div class="grid">${stats.map(([k, v, i]) => A("admin/" + i, `<small>${k}</small><h2>${v}</h2>`, "box")).join("")}</div>`;
  const table = (n, list) =>
    `<div class="table"><table><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>${n === 7 ? "Sample expiry" : "Storefront"}</th><th>Edit</th></tr></thead><tbody>${list.map((p) => `<tr><td>${esc(p.name)}<small>#${p.id} · ${esc(p.pack)}</small></td><td>${money(p.price)}</td><td>${p.stock}</td><td>${n === 7 ? expiry(p) : p.hidden ? "Hidden" : "Visible"}</td><td>${B("edit:" + p.id, I("Pencil"), "round", "Edit " + p.name)}</td></tr>`).join("")}</tbody></table></div>`;
  const ordersView =
    S.orders.map((o) => orderCard(o, true)).join("") ||
    "<p>No demo orders yet.</p>";
  const list = (key, heading) =>
    S[key]
      .map(
        (v, i) =>
          `<div class="line"><span class="grow">${esc(v)}</span>${B("remove:" + key + ":" + i, "Remove", "link")}</div>`,
      )
      .join("") + form("add:" + key, field("text", heading), "Add");
  let body;
  if ([1, 2, 3, 7].includes(n)) {
    let rows = ps.filter((p) =>
      p.name.toLowerCase().includes(filter.toLowerCase()),
    );
    if (n === 7)
      rows = rows
        .filter(
          (p) =>
            expiry(p) <= new Date(Date.now() + 90 * 86400000).toISOString(),
        )
        .sort((a, b) => expiry(a).localeCompare(expiry(b)));
    if (n === 2) rows.sort((a, b) => a.stock - b.stock);
    body =
      `<div class="filters">${form("adminFilter", field("filter", "Search products", filter, "search", ""), "Filter")}${B("edit:new", "Add product", "btn")}</div>` +
      table(n, rows);
  } else
    body = {
      0:
        summaryGrid +
        head("Recent orders", "admin/5") +
        ordersView +
        head("Low stock", "admin/2") +
        table(
          2,
          ps.filter((p) => p.stock < 5),
        ),
      4:
        S.rx
          .map(
            (x, i) =>
              `<div class="line">${x.id} · ${x.date} · ${x.status} ${B("reviewRx:" + i, "Mark reviewed", "outline")}</div>`,
          )
          .join("") || "No sample requests.",
      5: ordersView,
      6: `<div class="box">${esc(S.profile.name)} · ${esc(S.profile.phone)}<p>${S.orders.length} orders · ${S.addresses.length} addresses</p></div>`,
      8: `<p>Download the workbook, edit Price, MRP or Stock, then upload the .xlsx to preview changes. Keep IDs unchanged. Only use the local template.</p>${B("export", "Download catalogue", "btn")}<input type="file" id="import" aria-label="Upload workbook" accept=".xlsx"><div id="importResults"></div>`,
      9: registryEditor() + list("docs", "Public sample document title"),
      10: list("staff", "Staff name and role"),
      11:
        summaryGrid +
        head("Stock by category") +
        cats
          .map((c, i) => {
            let amount = ps
              .filter((p) => p.cat === i)
              .reduce((a, p) => a + p.stock, 0);
            return `<div class="line"><span class="grow">${T(c)} · ${amount}</span><progress max="1000" value="${amount}"></progress></div>`;
          })
          .join("") +
        B("print", "Print report", "outline"),
      12: form(
        "content",
        field("store", "Location", S.settings.store) +
          field("hours", "Opening hours", S.settings.hours) +
          field("message", "Announcement (English)", S.settings.message),
      ),
      13:
        list("notifications", "Local message (not sent)") +
        head("Restock requests") +
        S.stockAlerts.map((i) => `<p>${esc(product(i).name)}</p>`).join(""),
      14: `<p>This demo uses shared browser storage. It has no server, access controls or live integrations.</p>${B("dark", "Toggle theme", "outline")} ${B("signout", "Lock staff view", "btn")}`,
    }[n];
  return frame(
    `<div class="admin"><aside>${adminNav.map((s, i) => A("admin/" + i, s, i === n ? "active" : "")).join("")}${B("signout", "Sign out")}</aside><div>${title(adminNav[n] || "Overview", "Staff demo · Local changes")}${body}</div></div>`,
  );
}
function editor(id) {
  let p =
    id === "new"
      ? { name: "", pack: "", cat: 0, price: 1, mrp: 1, stock: 0 }
      : product(id);
  pop(
    "Product editor",
    form(
      "edit:" + id,
      field("name", "Product name", p.name) +
        field("pack", "Pack size", p.pack) +
        sel(
          "cat",
          cats.map((c, i) => [i, T(c)]),
          p.cat,
        ) +
        ["price", "mrp", "stock"]
          .map((k) =>
            field(
              k,
              k.toUpperCase(),
              p[k],
              "number",
              `min="${k === "stock" ? 0 : 1}" max="100000" required`,
            ),
          )
          .join("") +
        `<label><input type="checkbox" name="hidden" ${p.hidden ? "checked" : ""}> Hide from shop</label><label><input type="checkbox" name="review" ${p.review || id === "new" ? "checked" : ""}> Review only</label>`,
    ),
  );
}
async function excel() {
  if (!window.ExcelJS)
    await new Promise((ok, fail) => {
      let el = document.createElement("script");
      el.onload = ok;
      el.onerror = fail;
      el.src = "assets/excel.js";
      document.head.append(el);
    });
  return new ExcelJS.Workbook();
}
let pending = [];
async function exportSheet() {
  const wb = await excel(),
    sheet = wb.addWorksheet("Synergy");
  sheet.columns = ["ID", "Product", "Pack", "Price", "MRP", "Stock"].map(
    (header, i) => ({ header, width: [9, 40, 30, 16, 16, 18][i] }),
  );
  let list =
    route === "admin"
      ? products()
      : matches($("#priceSearch")?.value || "", priceList());
  list.forEach((p) =>
    sheet.addRow([
      p.id ?? "",
      p.name,
      p.pack,
      p.price,
      p.mrp ?? "",
      p.review && route !== "admin" ? "Review" : p.stock,
    ]),
  );
  sheet.getRow(1).font = { bold: true };
  sheet.views = [{ state: "frozen", ySplit: 1 }];
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()]));
  a.download = "Synergy-prices.xlsx";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 8000);
}
async function importSheet(f) {
  const result = $("#importResults");
  pending = [];
  try {
    if (!f || f.size > 1000000) throw Error();
    let wb = await excel();
    await wb.xlsx.load(await f.arrayBuffer());
    let ids = new Set(),
      rows = [];
    wb.worksheets[0].eachRow((r, n) => {
      if (n === 1) return;
      const [, id, name, pack, price, mrp, stock] = r.values,
        p = product(id);
      if (
        !Number.isInteger(id) ||
        ids.has(id) ||
        !p ||
        name !== p.name ||
        pack !== p.pack ||
        ![price, mrp, stock].every(
          (v) => Number.isInteger(v) && v >= 0 && v <= 100000,
        ) ||
        price < 1 ||
        mrp < price
      )
        throw Error();
      ids.add(id);
      if (price !== p.price || mrp !== p.mrp || stock !== p.stock)
        rows.push({ id, price, mrp, stock });
    });
    pending = rows;
    result.innerHTML =
      `<p>${rows.length} changes</p>` +
      rows
        .map(
          (p) =>
            `<p>${esc(product(p.id).name)} · ${money(p.price)} · MRP ${money(p.mrp)} · ${p.stock} units</p>`,
        )
        .join("") +
      (rows.length ? B("apply", "Apply changes", "btn") : "");
  } catch {
    result.textContent =
      "Invalid workbook. Use a fresh template with unique IDs and whole numbers. MRP must be at least the price.";
  }
}
