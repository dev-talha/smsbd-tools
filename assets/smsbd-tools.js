/* sms.bd Smart Tools 01 — Vanilla JavaScript. No external requests or AI models. */
(function () {
  "use strict";
  // Rates are in paisa to avoid floating-point currency errors.
  // Update this single object when the official pricing changes.
  const PACKAGES = Object.freeze({
    basic:      { recharge: 1500,  regular: 40, branded: 64, validity: "6 months" },
    standard:   { recharge: 10000, regular: 38, branded: 62, validity: "6 months" },
    business:   { recharge: 22000, regular: 35, branded: 60, validity: "1 year" },
    enterprise: { recharge: 50000, regular: 33, branded: 56, validity: "1 year" },
    platinum:   { recharge: 90000, regular: 31, branded: 55, validity: "1 year" }
  });
  const GSM = new Set(Array.from("@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà"));
  const GSM_EXT = new Set(Array.from("\f^{}\\[~]|€"));
  function analyzeSMS(value) {
    const chars = Array.from(String(value || ""));
    const gsm = chars.every(c => GSM.has(c) || GSM_EXT.has(c));
    const sizes = chars.map(c => gsm ? (GSM_EXT.has(c) ? 2 : 1) : c.length);
    const units = sizes.reduce((a, b) => a + b, 0);
    const single = gsm ? 160 : 70, multi = gsm ? 153 : 67;
    if (units === 0) return { encoding: gsm ? "GSM-7" : "Unicode", units, segments: 0, remaining: single, single, multi };
    if (units <= single) return { encoding: gsm ? "GSM-7" : "Unicode", units, segments: 1, remaining: single - units, single, multi };
    // Pack complete extension characters / surrogate pairs without splitting them.
    let segments = 1, used = 0;
    for (const size of sizes) {
      if (used + size > multi) { segments++; used = 0; }
      used += size;
    }
    return { encoding: gsm ? "GSM-7" : "Unicode", units, segments, remaining: multi - used, single, multi };
  }
  const CONFIG = {
    offer:       { label: "Offer details", placeholder: "যেমন: সব পোশাকে ২০% ছাড়", help: "Provide only real, confirmed offer details.", extra: "Call to action / additional information", extraPlaceholder: "যেমন: ৩১ ডিসেম্বর পর্যন্ত অফার", sample: ["সব পোশাকে ২০% ছাড়", "৩১ ডিসেম্বর পর্যন্ত অফার"] },
    otp:         { label: "Verification purpose", placeholder: "যেমন: লগইন", enPlaceholder: "e.g. login", help: "Use a legitimate verification flow for your own application. [OTP] is a placeholder.", extra: "Validity / expiration (optional)", extraPlaceholder: "যেমন: ৫ মিনিট", enExtra: "e.g. 5 minutes", sample: ["লগইন", "৫ মিনিট"], sampleEn: ["login", "5 minutes"] },
    order:       { label: "Order reference", placeholder: "যেমন: ORD-1025", help: "Use an order reference or a placeholder such as [ORDER_ID].", extra: "Additional order information", extraPlaceholder: "যেমন: ডেলিভারির তথ্য পরে জানানো হবে", sample: ["ORD-1025", "ডেলিভারির তথ্য পরে জানানো হবে"] },
    shipping:    { label: "Order / tracking reference", placeholder: "যেমন: ORD-1025", help: "Use a reference for a shipment that has actually been dispatched.", extra: "Tracking information", extraPlaceholder: "যেমন: ট্র্যাকিং নম্বর TRK-789", sample: ["ORD-1025", "ট্র্যাকিং নম্বর TRK-789"] },
    payment:     { label: "Due payment details", placeholder: "যেমন: ১,৫০০ টাকা", help: "Use the correct amount or an approved template variable.", extra: "Due date / payment instructions", extraPlaceholder: "যেমন: ৩০ ডিসেম্বরের মধ্যে পরিশোধ করুন", sample: ["১,৫০০ টাকা", "৩০ ডিসেম্বরের মধ্যে পরিশোধ করুন"] },
    appointment: { label: "Appointment date and time", placeholder: "যেমন: ২৮ ডিসেম্বর, সকাল ১০টা", help: "Enter the actual appointment date and time.", extra: "Location / instructions", extraPlaceholder: "যেমন: ১০ মিনিট আগে উপস্থিত থাকুন", sample: ["২৮ ডিসেম্বর, সকাল ১০টা", "১০ মিনিট আগে উপস্থিত থাকুন"] },
    renewal:     { label: "Service name", placeholder: "যেমন: ওয়েব হোস্টিং", help: "Specify the service the customer needs to renew.", extra: "Expiry date / renewal instructions", extraPlaceholder: "যেমন: মেয়াদ শেষ ৩১ ডিসেম্বর", sample: ["ওয়েব হোস্টিং", "মেয়াদ শেষ ৩১ ডিসেম্বর"] },
    event:       { label: "Event name and time", placeholder: "যেমন: প্রশিক্ষণ, ২৯ ডিসেম্বর সকাল ১০টা", help: "Provide confirmed event information.", extra: "Venue / instructions", extraPlaceholder: "যেমন: প্রধান কার্যালয়", sample: ["প্রশিক্ষণ, ২৯ ডিসেম্বর সকাল ১০টা", "প্রধান কার্যালয়"] },
    notice:      { label: "Notice details", placeholder: "যেমন: ২৫ ডিসেম্বর অফিস বন্ধ থাকবে", help: "Keep the notice accurate and concise.", extra: "Additional instructions", extraPlaceholder: "যেমন: জরুরি প্রয়োজনে যোগাযোগ করুন", sample: ["২৫ ডিসেম্বর অফিস বন্ধ থাকবে", "জরুরি প্রয়োজনে যোগাযোগ করুন"] },
    cart:        { label: "Cart / product details", placeholder: "যেমন: আপনার পছন্দের পণ্য", help: "Use non-sensitive product details; send only to consenting recipients.", extra: "Call to action", extraPlaceholder: "যেমন: ওয়েবসাইটে গিয়ে অর্ডার সম্পন্ন করুন", sample: ["আপনার পছন্দের পণ্য", "ওয়েবসাইটে গিয়ে অর্ডার সম্পন্ন করুন"] },
    other:       { label: "Message details", placeholder: "যেমন: আপনার জরুরি তথ্য এখানে লিখুন", help: "Include your company or brand name.", extra: "Additional note", extraPlaceholder: "যেমন: ধন্যবাদ", sample: ["আপনার অনুরোধটি সফলভাবে গ্রহণ করা হয়েছে", "বিস্তারিত জানতে যোগাযোগ করুন"] }
  };
  function clean(value) { return String(value || "").trim().replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " "); }
  function stripEnd(value) { return clean(value).replace(/[।.!?;:]+$/u, ""); }
  function createDrafts(brand, purpose, language, detail, extra) {
    const b = clean(brand), d = stripEnd(detail), e = stripEnd(extra);
    if (!b || !d || !Object.hasOwn(CONFIG, purpose)) return [];
    const bnEnd = e ? ` ${e}।` : "";
    const enEnd = e ? ` ${e}.` : "";
    let messages;
    if (purpose !== "offer" && language === "en") {
      const enTable = {
        otp: [`${b}: Your ${d} OTP is [OTP].${e ? ` Valid for ${e}.` : ""} Do not share this code.`, `${b}: Use [OTP] to verify your ${d}.${e ? ` Valid for ${e}.` : ""} Keep this code private.`, `${b} verification code: [OTP] for ${d}.${e ? ` Valid for ${e}.` : ""} Do not share it.`],
        order: [`${b}: Your order ${d} is confirmed.${enEnd}`, `${b}: Order ${d} has been received successfully.${enEnd}`, `${b}: Thank you for your order ${d}.${enEnd}`],
        shipping: [`${b}: Your order ${d} has been shipped.${enEnd}`, `${b}: Order ${d} is out for delivery.${enEnd}`, `${b}: Shipment update for order ${d}.${enEnd}`],
        payment: [`Payment reminder for ${d}.${enEnd} | ${b}`, `Dear customer, please complete payment of ${d}.${enEnd} | ${b}`, `Reminder to pay ${d}.${enEnd} - ${b}`],
        appointment: [`${b}: Your appointment is scheduled for ${d}.${enEnd}`, `${b}: Reminder: appointment on ${d}.${enEnd}`, `${b}: Please arrive on time for your appointment (${d}).${enEnd}`],
        renewal: [`Please renew your ${d} service.${enEnd} | ${b}`, `Renewal reminder for ${d}.${enEnd} | ${b}`, `Keep your ${d} active by renewing soon.${enEnd} - ${b}`],
        event: [`Upcoming event: ${d}.${enEnd} | ${b}`, `Reminder for ${d}.${enEnd} | ${b}`, `You are invited to ${d}.${enEnd} - ${b}`],
        notice: [`${b}: ${d}.${enEnd}`, `${b}: Important notice — ${d}.${enEnd}`, `${b}: Dear customer, ${d}.${enEnd}`],
        cart: [`You left ${d} in your cart.${enEnd} | ${b}`, `Complete your order for ${d}.${enEnd} | ${b}`, `Reminder: ${d} is waiting in your cart.${enEnd} - ${b}`],
        other: [`${d}.${enEnd} | ${b}`, `Dear customer, ${d}.${enEnd} | ${b}`, `${b} update: ${d}.${enEnd}`]
      };
      messages = enTable[purpose];
    } else {
      const endBrand = new Set(["payment", "renewal", "event", "cart", "other"]);
      const table = {
        offer: [`${b}: ${d}।`, `${b}-এর বিশেষ অফার: ${d}।`, `${b}: আমাদের বর্তমান অফার ${d}।`],
        otp: [`${b}: ${d}-এর OTP [OTP]।`, `${b}: ${d} যাচাই করতে [OTP] ব্যবহার করুন।`, `${b}: আপনার ${d} যাচাইকরণ কোড [OTP]।`],
        order: [`${b}: আপনার অর্ডার ${d} নিশ্চিত হয়েছে।`, `${b}: অর্ডার ${d} সফলভাবে গ্রহণ করা হয়েছে।`, `${b}: আমাদের সঙ্গে থাকার জন্য ধন্যবাদ। আপনার অর্ডার ${d} নিশ্চিত হয়েছে।`],
        shipping: [`${b}: অর্ডার ${d} পাঠানো হয়েছে।`, `${b}: আপনার অর্ডার ${d} ডেলিভারির জন্য পাঠানো হয়েছে।`, `${b}: অর্ডার ${d}-এর পণ্য প্রেরণ করা হয়েছে।`],
        payment: [`আপনার বকেয়া ${d} পরিশোধ করুন।`, `সম্মানিত গ্রাহক, আপনার বকেয়া ${d} পরিশোধের অনুরোধ রইল।`, `পেমেন্ট স্মরণবার্তা: বকেয়া ${d} পরিশোধ করুন।`],
        appointment: [`${b}: আপনার অ্যাপয়েন্টমেন্ট ${d}।`, `${b}: মনে করিয়ে দিচ্ছি, আপনার অ্যাপয়েন্টমেন্ট ${d}।`, `${b}: নির্ধারিত অ্যাপয়েন্টমেন্টের সময় ${d}। অনুগ্রহ করে উপস্থিত থাকুন।`],
        renewal: [`আপনার ${d} নবায়ন করুন।`, `আপনার ${d} সেবা নবায়নের অনুরোধ রইল।`, `সেবা চালু রাখতে আপনার ${d} নবায়ন করুন।`],
        event: [`আসন্ন অনুষ্ঠান ${d}।`, `মনে করিয়ে দিচ্ছি, ${d}।`, `অনুষ্ঠানের স্মরণবার্তা: ${d}।`],
        notice: [`${b}: ${d}।`, `${b}: গুরুত্বপূর্ণ বিজ্ঞপ্তি: ${d}।`, `${b}: সম্মানিত গ্রাহক, আপনাকে জানানো যাচ্ছে যে ${d}।`],
        cart: [`${d} কার্টে রয়েছে।`, `আপনার কার্টে ${d} অপেক্ষা করছে।`, `মনে করিয়ে দিচ্ছি, ${d} কার্টে রয়েছে।`],
        other: [`${d}।`, `সম্মানিত গ্রাহক, ${d}।`, `${d} — ধন্যবাদ।`]
      };
      messages = table[purpose].map(msg => purpose === "otp" ? msg + (e ? ` মেয়াদ ${e}।` : "") + " কোডটি কাউকে জানাবেন না।" : endBrand.has(purpose) ? `${msg}${bnEnd} | ${b}` : msg + bnEnd);
    }
    return messages.map((message, index) => ({ style: ["Concise", "Friendly", "Professional"][index], message }));
  }
  function validRecipients(input) {
    if (String(input).trim() === "") return null;
    const n = Number(input);
    return Number.isSafeInteger(n) && n >= 1 && n <= 10000000 ? n : null;
  }
  function estimate(packageName, type, recipients, segments) {
    const p = PACKAGES[packageName];
    if (!p || !["regular", "branded"].includes(type) || validRecipients(recipients) === null || !Number.isSafeInteger(segments) || segments < 0) return null;
    return { rate: p[type], billable: Number(recipients) * segments, paisa: p[type] * Number(recipients) * segments };
  }
  const money = p => "৳" + (p / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const number = n => n.toLocaleString("en-US");
  const role = (root, name) => root.querySelector(`[data-role="${name}"]`);
  function setStatus(el, message, error = false) {
    el.textContent = message; el.classList.toggle("is-error", error);
  }
  async function copyText(text) {
    if (!text || !text.trim()) return false;
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (_) { /* fallback */ }
    }
    const active = document.activeElement;
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed"; temp.style.left = "-9999px"; temp.style.top = "0";
    document.body.appendChild(temp); temp.select();
    let success = false;
    try { success = document.execCommand("copy"); } catch (_) {}
    temp.remove();
    if (active && typeof active.focus === "function") active.focus();
    return success;
  }
  function initGenerator(root) {
    if (root.dataset.sbdReady) return;
    root.dataset.sbdReady = "true";
    const $ = name => role(root, name);
    let variants = [], selected = 0, currentBrand = "", currentPurpose = "";
    const form = $("form"), msg = $("message"), lang = $("language"), purpose = $("purpose"), detail = $("detail"), extra = $("extra");
    function configure(clearFields = false) {
      const item = CONFIG[purpose.value];
      if (!item) return;
      lang.disabled = purpose.value !== "otp";
      if (lang.disabled) lang.value = "bn";
      const en = lang.value === "en";
      $("language-note").textContent = purpose.value === "otp"
        ? "English or Bangla OTP templates are available. Use only your own legitimate verification flow; replace [OTP] securely on the server."
        : "Promotional and notification messages must be drafted in Bengali under sms.bd's published terms.";
      $("detail-label").textContent = item.label;
      detail.placeholder = en ? item.enPlaceholder || item.placeholder : item.placeholder;
      $("detail-help").textContent = item.help;
      $("extra-label").textContent = item.extra.replace(" (optional)", "");
      extra.placeholder = en ? item.enExtra || item.extraPlaceholder : item.extraPlaceholder;
      $("extra-help").textContent = purpose.value === "otp" ? "Enter the actual validity period, if applicable." : "Include only verified information; use Bengali for notification and promotional content.";
      if (clearFields) { detail.value = ""; extra.value = ""; }
    }
    function updateCost(a) {
      const rate = PACKAGES[$("package").value][$("sms-type").value];
      $("rate").textContent = money(rate);
      const count = validRecipients($("recipients").value);
      $("recipients").classList.toggle("is-invalid", count === null);
      $("recipients").setAttribute("aria-invalid", count === null ? "true" : "false");
      const cost = count === null ? null : estimate($("package").value, $("sms-type").value, count, a.segments);
      $("billable").textContent = cost ? number(cost.billable) : "—";
      $("cost").textContent = cost ? money(cost.paisa) : "—";
      $("cost-note").textContent = count === null
        ? "Enter a whole recipient count between 1 and 10,000,000."
        : `${PACKAGES[$("package").value].validity} package validity. Published rates reviewed December 22, 2026. Estimates assume all recipients receive the same message. Final billing, charges and package eligibility are determined by sms.bd; this is not a recharge quotation.`;
    }
    function update() {
      const text = msg.value, a = analyzeSMS(text);
      $("encoding").textContent = a.encoding; $("units").textContent = number(a.units);
      $("segments").textContent = number(a.segments); $("remaining").textContent = number(a.remaining);
      $("preview-sender").textContent = $("sms-type").value === "branded" ? (currentBrand || "Brand") + " (illustrative)" : "01XXXXXXXXX";
      $("preview-message").textContent = text || "Your message preview";
      const warnings = [];
      if (text && currentBrand && !text.toLocaleLowerCase().includes(currentBrand.toLocaleLowerCase())) warnings.push("Include your business name in the SMS body.");
      if (text && currentPurpose !== "otp" && !/[\u0980-\u09FF]/u.test(text)) warnings.push("Use Bengali for promotional and notification messages.");
      if (currentPurpose === "otp" && text && !text.includes("[OTP]")) warnings.push("Use an OTP placeholder for development; do not paste live codes.");
      if (a.segments > 1) warnings.push(`Estimated ${a.segments} billable segments per recipient. Try the concise draft or shorten your content to reduce costs.`);
      $("insight").textContent = warnings.length ? warnings.join(" ") : a.segments === 1
        ? `Your draft fits within one estimated ${a.encoding} SMS segment. Review accuracy and approval requirements before sending.`
        : "Enter a message to see length and cost insights.";
      $("insight").classList.toggle("is-warning", warnings.length > 0);
      $("copy").disabled = !text.trim(); $("download").disabled = !text.trim();
      updateCost(a);
    }
    function renderVariants() {
      $("variants").replaceChildren();
      variants.forEach((v, i) => {
        const button = document.createElement("button");
        button.type = "button"; button.className = "sbd-variant";
        button.textContent = v.style; button.setAttribute("aria-pressed", String(i === selected));
        button.addEventListener("click", () => {
          variants[selected].message = msg.value;
          selected = i; msg.value = variants[i].message;
          Array.from($("variants").children).forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
          setStatus($("copy-status"), ""); update();
        });
        $("variants").appendChild(button);
      });
    }
    function generate() {
      if (!form.reportValidity()) return;
      const b = clean($("brand").value), d = clean(detail.value), e = clean(extra.value);
      if (!b || !d) { setStatus($("form-status"), "Enter a brand and message details, not just spaces.", true); return; }
      variants = createDrafts(b, purpose.value, lang.value, d, e);
      if (!variants.length) return;
      currentBrand = b; currentPurpose = purpose.value; selected = 0; msg.value = variants[0].message;
      $("empty").hidden = true; $("results").hidden = false;
      renderVariants(); update();
      setStatus($("form-status"), "Three editable drafts generated.");
      setStatus($("copy-status"), "");
    }
    form.addEventListener("submit", event => { event.preventDefault(); generate(); });
    purpose.addEventListener("change", () => configure(true));
    lang.addEventListener("change", () => configure(true));
    $("sample").addEventListener("click", () => {
      $("brand").value = "Alpha Mart"; configure(false);
      const example = purpose.value === "otp" && lang.value === "en" ? CONFIG.otp.sampleEn : CONFIG[purpose.value].sample;
      detail.value = example[0]; extra.value = example[1]; generate();
    });
    $("reset").addEventListener("click", () => {
      form.reset(); $("package").value = "basic"; $("sms-type").value = "regular"; $("recipients").value = "100";
      variants = []; selected = 0; currentBrand = ""; currentPurpose = ""; msg.value = "";
      $("variants").replaceChildren(); $("results").hidden = true; $("empty").hidden = false;
      setStatus($("form-status"), ""); setStatus($("copy-status"), "");
      configure(false); update();
    });
    msg.addEventListener("input", update);
    ["package", "sms-type", "recipients"].forEach(name => $(name).addEventListener("input", update));
    $("copy").addEventListener("click", async () => {
      const ok = await copyText(msg.value);
      setStatus($("copy-status"), ok ? "Message copied." : "Copy unavailable. Select and copy the message manually.", !ok);
    });
    $("download").addEventListener("click", () => {
      if (!msg.value.trim()) return;
      const url = URL.createObjectURL(new Blob([msg.value], {type: "text/plain;charset=utf-8"}));
      const a = document.createElement("a");
      a.href = url; a.download = "smsbd-message.txt"; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    configure(false); update();
  }
  function initLibrary(root) {
    if (root.dataset.sbdReady) return;
    root.dataset.sbdReady = "true";
    let category = "all";
    const search = role(root, "search"), count = role(root, "count"), noResults = role(root, "no-results");
    const cards = Array.from(root.querySelectorAll("[data-sbd-prompt]"));
    const filters = Array.from(root.querySelectorAll("[data-filter]"));
    function filter() {
      const q = search.value.trim().toLowerCase();
      let visible = 0;
      cards.forEach(card => {
        const match = (category === "all" || card.dataset.category === category) && (!q || card.textContent.toLowerCase().includes(q));
        card.hidden = !match; if (match) visible++;
      });
      count.textContent = `Showing ${visible} of ${cards.length} prompts`;
      noResults.hidden = visible !== 0;
    }
    filters.forEach(btn => btn.addEventListener("click", () => {
      category = btn.dataset.filter;
      filters.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      filter();
    }));
    search.addEventListener("input", filter);
    cards.forEach(card => {
      const text = card.querySelector("[data-prompt-text]");
      const button = card.querySelector("[data-copy-prompt]");
      const status = card.querySelector("[data-prompt-status]");
      button.addEventListener("click", async () => {
        const ok = await copyText(text.textContent.trim());
        setStatus(status, ok ? "Prompt copied. Open an AI assistant and paste it." : "Copy unavailable. Open the prompt and copy it manually.", !ok);
        if (!ok) card.querySelector("details").open = true;
      });
    });
    filter();
  }
  function init() {
    document.querySelectorAll("[data-sbd-generator]").forEach(initGenerator);
    document.querySelectorAll("[data-sbd-library]").forEach(initLibrary);
  }
  // Optional manual initialization after your CMS dynamically inserts a section.
  if (typeof window !== "undefined") window.SmsBdSmartTools = { init, analyzeSMS, createDrafts, estimate, PACKAGES };
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true});
    else init();
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { analyzeSMS, createDrafts, estimate, validRecipients, PACKAGES };
})();
