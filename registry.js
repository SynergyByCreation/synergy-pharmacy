const regLabel = () => T("Pharmacy registration|फार्मसी नोंदणी|फार्मेसी पंजीकरण");
const regData = () => ({
  licence: "DEMO-MH-20-001",
  second: "DEMO-MH-21-001",
  holder: "Synergy Retail Health • Demo",
  address: "Shop 01, Sample Arcade, Rasta Peth, Pune, Maharashtra 411011",
  pharmacist: "Meera Desai",
  number: "DEMO-MSPC-001",
  secondName: "Arjun Patil",
  secondNumber: "DEMO-MSPC-002",
  site: "",
  ...S.disclosure,
});
const regURL = () => {
  const v = regData().site.trim();
  if (v) {
    try {
      const url = new URL(v);
      if (url.protocol === "https:")
        return url.href.split("#")[0] + "#licences";
    } catch {}
  }
  return /^https?:$/.test(location.protocol)
    ? location.href.split("#")[0] + "#licences"
    : "";
};
function drawRegisterQR() {
  const canvas = $("#regQR");
  if (!canvas) return;
  const r = regData();
  QRCode.toCanvas(
    canvas,
    regURL() ||
      `Synergy Pharmacy • DEMO ONLY\n${r.licence} / ${r.second}\n${r.address}\nNo public URL`,
    { width: 215, margin: 3, color: { dark: "#03283f" } },
  );
}
const stockSnapshot = () =>
  all().map(({ name, brand, pack, stock, price, mrp }) => ({
    name,
    brand,
    pack,
    stock,
    price,
    mrp,
  }));
function publishStock() {
  S.weekly = { updated: new Date().toISOString(), rows: stockSnapshot() };
  save();
}
if (!S.weekly) publishStock();
const updated = () =>
  new Date(S.weekly.updated).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }) + " IST";
const stockAge = () => Date.now() - Date.parse(S.weekly.updated) > 7 * 86400000;
function registrationStrip() {
  return `<section class="regstrip box">${I("FileCheck", 34)}<div class="grow"><h3>${regLabel()}</h3><small>Synergy Pharmacy · ${esc(regData().licence)} · ${T("Illustrative details|नमुना माहिती|नमूना विवरण")}</small></div>${A("licences", T("Licences & weekly stock|परवाने व साप्ताहिक साठा|लाइसेंस और साप्ताहिक स्टॉक") + I("ArrowRight", 17), "btn")}</section>`;
}
function stockRows(q = "") {
  const rows = S.weekly.rows.filter((p) =>
    clean(p.name + p.brand + p.pack).includes(clean(q)),
  );
  return rows.length
    ? `<div class="table stockTable"><table><thead><tr>${["Product|उत्पादन|उत्पाद", "Brand|ब्रँड|ब्रांड", "Pack|पॅक|पैक", "Packs in stock|उपलब्ध पॅक|उपलब्ध पैक", "MRP", "Selling price|विक्री दर|बिक्री मूल्य"].map((h) => `<th>${T(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((p) => `<tr><td>${esc(p.name)}</td><td>${esc(p.brand)}</td><td>${esc(p.pack)}</td><td>${p.stock}</td><td>${money(p.mrp)}</td><td>${money(p.price)}</td></tr>`).join("")}</tbody></table></div>`
    : `<p>No matching stock records.</p>`;
}
function registerPage() {
  const r = regData();
  return frame(`<div class="collectionHero registryHero">${film(25)}<div><span class="kicker">Synergy Pharmacy · Pune</span><h1>${regLabel()}</h1><b>${T("Retail pharmacy · Demo only|किरकोळ औषधालय · नमुना|खुदरा फार्मेसी · डेमो")}</b></div></div>
 <div class="regNotice">${I("CircleHelp")}<span>${T("All names, licences and registrations are fictional. Photos show models. This page is an example, not proof of licensing or inspection.|सर्व नावे व नोंदणी क्रमांक काल्पनिक आहेत. छायाचित्रे प्रातिनिधिक आहेत. हे पान परवान्याचा पुरावा नाही.|सभी नाम और लाइसेंस काल्पनिक हैं। चित्र उदाहरण हैं। यह पंजीकरण का प्रमाण नहीं है।")}</span></div>
 <div class="split records"><section class="box">${head(T("Retail drug licences|औषध विक्री परवाने|दवा बिक्री लाइसेंस"))}<dl>${[
   ["Pharmacy|औषधालय|फार्मेसी", "Synergy Pharmacy"],
   ["Licence holder|परवानाधारक|लाइसेंसधारी", r.holder],
   ["Form 20", r.licence],
   ["Form 21", r.second],
   ["Premises|पत्ता|पता", r.address],
   ["Opening hours|वेळ|समय", S.settings.hours],
   ["Licensing authority", "FDA Maharashtra · Demo jurisdiction"],
 ]
   .map(([k, v]) => `<dt>${T(k)}</dt><dd>${esc(v)}</dd>`)
   .join(
     "",
   )}</dl>${S.docs.map((n) => `<p>${esc(n)} · Sample record</p>`).join("")}${A("contact", "Contact the store " + I("ArrowRight", 16), "link")}</section>
 <section class="box">${head(T("Pharmacists|फार्मासिस्ट|फार्मासिस्ट"))}${[
   [13, r.pharmacist, r.number, "B.Pharm", "7 AM – 3 PM"],
   [19, r.secondName, r.secondNumber, "D.Pharm", "3 PM – 11 PM"],
 ]
   .map(
     ([photo, name, num, degree, time]) =>
       `<div class="line">${img("u" + photo, "Illustrative stock photo")}<div class="grow"><h3>${esc(name)}</h3>${degree} · ${time}<small>Maharashtra State Pharmacy Council</small><b>${esc(num)}</b></div></div>`,
   )
   .join(
     "",
   )}<div class="actions">${A("counter", I("QrCode") + " Counter display", "outline")}${A("prices", l("price"), "btn")}</div></section></div>
 <section class="box report">${head(T("Weekly stock|साप्ताहिक साठा|साप्ताहिक स्टॉक"))}<p>${T("Published|प्रकाशित|प्रकाशित")} ${updated()} · ${S.weekly.rows.length} products · ${stockAge() ? "Update due" : "Demo snapshot"}</p><small>Pack counts reflect the last staff publication. Check current availability before visiting. Price-only medicine enquiries are excluded.</small>
 <div class="filters"><input type="search" placeholder="${l("search")}" aria-label="Search weekly stock" id="stockFind">${B("stockPrint", I("Printer") + " Print / PDF", "outline")}${A("availability", l("avail"), "btn")}</div><div id="stockRows">${stockRows()}</div></section>
 <section class="box guidance"><h2>Disclosure guidance</h2>
 <p>Synergy represents a standalone Pune shop. This preview uses the retail fields described by Uttar Pradesh. We could not verify a similar website mandate for every standalone pharmacy in Maharashtra.</p>
 <details><summary>Hospital pharmacy example · Uttar Pradesh ${I("ChevronDown")}</summary><p>The additional purchase and selling price disclosure addresses hospital or inpatient pharmacies where patients lack a practical purchasing alternative. This fictional example is separate from the Pune shop.</p>
 <div class="table"><table><thead><tr><th>Manufacturer</th><th>Brand</th><th>Generic name</th><th>Pack</th><th>Purchase (PTR)</th><th>Sale (PTC)</th><th>MRP</th></tr></thead><tbody><tr><td>Example Pharma</td><td>Sample A</td><td>Paracetamol 500 mg</td><td>15 tablets</td><td>₹18</td><td>₹30</td><td>₹32</td></tr></tbody></table></div></details>
 <details><summary>Price lists and official sources ${I("ChevronDown")}</summary><p>Use current manufacturer or marketer price lists and updates when selling medicines. The sample catalogue here cannot substitute for those documents. The Maharashtra clinical establishments bill addresses rates for covered clinical services.</p>
 <div class="actions"><a class="link" target="_blank" rel="noopener" href="https://information.up.gov.in/admin/UploadDocument/OtherPress/compressed_3c9436ef-2fba-4503-9d72-81340ec9eba5.pdf#page=2">UP government notice ↗</a><a class="link" target="_blank" rel="noopener" href="https://www.nppa.gov.in/storage/uploads/tender/c99b75820cf3e516cffeda63f239a121.pdf">NPPA memorandum ↗</a><a class="link" target="_blank" rel="noopener" href="https://mls.org.in/council-bill/2026/%E0%A4%B5%E0%A4%BF%E0%A4%A7%E0%A4%BE%E0%A4%A8%E0%A4%B8%E0%A4%AD%E0%A5%87%E0%A4%9A%E0%A5%80%20%E0%A4%B8%E0%A4%A8%20%E0%A5%A8%E0%A5%A6%E0%A5%A8%E0%A5%AC%20%E0%A4%9A%E0%A5%80%20%E0%A4%B5%E0%A4%BF%E0%A4%A7%E0%A4%BE%E0%A4%A8%E0%A4%AA%E0%A4%B0%E0%A4%BF%E0%A4%B7%E0%A4%A6%E0%A5%87%E0%A4%A8%E0%A5%87%20%E0%A4%B8%E0%A4%82%E0%A4%AE%E0%A4%A4%20%E0%A4%95%E0%A5%87%E0%A4%B2%E0%A5%87%E0%A4%B2%E0%A5%80%20%E0%A4%B5%E0%A4%BF%E0%A4%A7%E0%A5%87%E0%A4%AF%E0%A4%95%E0%A5%87/%E0%A4%B5%E0%A4%BF.%E0%A4%B8.%20%E0%A4%B5%E0%A4%BF.%20%E0%A4%95%E0%A5%8D%E0%A4%B0.%20%E0%A5%AB%E0%A5%A7/%E0%A4%B5%E0%A4%BF.%20%E0%A4%B8.%20%E0%A4%B5%E0%A4%BF.%20%E0%A4%95%E0%A5%8D%E0%A4%B0.%20%E0%A5%AB%E0%A5%A7%20%E0%A4%87%E0%A4%82%E0%A4%97%E0%A5%8D%E0%A4%B0%E0%A4%9C%E0%A5%80.pdf">Maharashtra bill ↗</a></div></details></section>`);
}
function counterPage() {
  const url = regURL();
  return frame(
    `<section class="box counter">${I("QrCode", 35)}<h1>Synergy Pharmacy</h1><p>${regLabel()} · ${esc(regData().licence)}</p><canvas id="regQR"></canvas><h3>${url ? "Scan for licences and weekly stock" : "Offline preview · Demo details only"}</h3><p>${url ? esc(url) : "No public URL configured. This code contains sample text only. Add the deployed site URL in Staff demo → Licences before printing for use."}</p><div class="actions">${A("licences", regLabel(), "outline")}${B("print", "Print counter card", "btn")}</div></section>`,
  );
}
function registryEditor() {
  let r = regData();
  return (
    `<div class="box"><h3>Weekly stock</h3><p>Published ${updated()} · ${stockAge() ? "Update due" : "Demo"}. Review inventory and publish a new snapshot at least weekly. This updates the local browser only.</p><div class="actions">${B("stockPublish", "Publish weekly stock", "btn")}${A("licences", "View disclosure", "outline")}${A("counter", "Counter card", "outline")}</div></div>
 <h3>Sample licence details</h3><p>Fictional data only. Configure a public address only for a hosted copy. This demo does not synchronise data between devices.</p>` +
    form(
      "registry",
      [
        ["holder", "Licence holder"],
        ["address", "Premises address"],
        ["licence", "Form 20 number"],
        ["second", "Form 21 number"],
        ["pharmacist", "Morning pharmacist"],
        ["number", "Registration number"],
        ["secondName", "Evening pharmacist"],
        ["secondNumber", "Registration number"],
      ]
        .map(([k, n]) => field(k, n, r[k]))
        .join("") +
        field(
          "site",
          "Public website URL for QR (optional)",
          r.site,
          "url",
          'pattern="https://.+" placeholder="https://…"',
        ),
      "Save details on this device",
    )
  );
}
