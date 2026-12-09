(function () {
  var header = document.querySelector(".site-header");
  var btn = document.getElementById("menuBtn");
  var nav = document.getElementById("nav");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WA_PRIMARY = "919908398920";
  var WA_SECOND = "919502522441";
  var STORAGE_KEY = "aps-recent-enquiry";

  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    function closeNav() {
      nav.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Open menu");
    }
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") closeNav();
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("open") && !nav.contains(e.target) && !btn.contains(e.target)) closeNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { closeNav(); btn.focus(); }
    });
  }

  /* Gallery filters + "view more" on small screens */
  var filters = document.getElementById("filters");
  var items = Array.prototype.slice.call(document.querySelectorAll(".g-item"));
  var moreBtn = document.getElementById("galleryMore");
  var smallMq = window.matchMedia("(max-width: 640px)");
  var GALLERY_LIMIT = 10;
  var activeCat = "all";
  var expanded = false;
  function applyGallery() {
    var shown = 0;
    items.forEach(function (it) {
      var cats = (it.getAttribute("data-cat") || "").split(/\s+/);
      var ok = activeCat === "all" || cats.indexOf(activeCat) !== -1;
      it.classList.toggle("is-hidden", !ok);
      var extra = false;
      if (ok) {
        shown += 1;
        extra = smallMq.matches && !expanded && shown > GALLERY_LIMIT;
      }
      it.classList.toggle("is-more", extra);
    });
    if (moreBtn) moreBtn.hidden = !(smallMq.matches && !expanded && shown > GALLERY_LIMIT);
  }
  if (filters) {
    filters.addEventListener("click", function (e) {
      var b = e.target.closest(".filter");
      if (!b) return;
      activeCat = b.getAttribute("data-filter");
      expanded = false;
      Array.prototype.forEach.call(filters.querySelectorAll(".filter"), function (el) {
        el.setAttribute("aria-selected", el === b ? "true" : "false");
      });
      applyGallery();
    });
  }
  if (moreBtn) moreBtn.addEventListener("click", function () { expanded = true; applyGallery(); });
  if (smallMq.addEventListener) smallMq.addEventListener("change", applyGallery);
  applyGallery();

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function formatDate(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  }

  function tokenFor(dateISO) {
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var tail = "";
    for (var i = 0; i < 4; i++) tail += chars.charAt(Math.floor(Math.random() * chars.length));
    return "APS-" + dateISO.replace(/-/g, "") + "-" + tail;
  }

  function cleanPhone(raw) {
    var d = String(raw || "").replace(/\D/g, "");
    if (d.length === 12 && d.indexOf("91") === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === "0") d = d.slice(1);
    return d;
  }

  function validPhone(d) { return /^[6-9]\d{9}$/.test(d); }

  function prettyPhone(d) { return "+91 " + d.slice(0, 5) + " " + d.slice(5); }

  function selectedServices() {
    return Array.prototype.map.call(document.querySelectorAll('input[name="svc"]:checked'), function (el) {
      return el.value;
    });
  }

  function detailsText(data) {
    var lines = [
      "Amrutha Photo Studio & Gifts — event enquiry",
      "Reference: " + data.ref,
      "Event: " + data.eventType,
      "Date: " + data.dateLabel,
      data.venue ? "Venue / city: " + data.venue : "",
      data.services ? "Services: " + data.services : "",
      "Name: " + data.name,
      "Phone: " + data.phone,
      data.notes ? "Notes: " + data.notes : "",
      "",
      "This is an enquiry only. Please confirm availability with the studio."
    ];
    return lines.filter(Boolean).join("\n");
  }

  function waHref(data, number) {
    var text = "Namaste Amrutha Photo Studio & Gifts,\n\n" +
      "I would like to enquire about an event.\n" +
      detailsText(data);
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(text);
  }

  function saveRecent(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  var form = document.getElementById("enquiryForm");
  var formError = document.getElementById("formError");
  var dateInput = document.getElementById("dateInput");
  var datePretty = document.getElementById("datePretty");
  var confirmCard = document.getElementById("confirmCard");
  var slipTitle = document.getElementById("slipTitle");
  var slipRef = document.getElementById("slipRef");
  var slipDl = document.getElementById("slipDl");
  var slipWa = document.getElementById("slipWa");
  var slipWa2 = document.getElementById("slipWa2");
  var copyBtn = document.getElementById("copyBtn");
  var copyStatus = document.getElementById("copyStatus");
  var resetBtn = document.getElementById("resetBtn");
  var recentCard = document.getElementById("recentCard");
  var recentMeta = document.getElementById("recentMeta");
  var recentWa = document.getElementById("recentWa");
  var recentWa2 = document.getElementById("recentWa2");
  var recentCopy = document.getElementById("recentCopy");

  function updateDatePretty() {
    if (datePretty && dateInput) datePretty.textContent = dateInput.value ? formatDate(dateInput.value) : "";
  }

  if (dateInput) {
    dateInput.min = todayISO();
    if (!dateInput.value) dateInput.value = todayISO();
    dateInput.addEventListener("change", updateDatePretty);
    updateDatePretty();
  }

  function showError(msg) {
    if (!formError) return;
    formError.hidden = !msg;
    formError.textContent = msg || "";
  }

  function fillSlip(data) {
    if (slipRef) slipRef.textContent = data.ref;
    if (slipDl) {
      var rows = [
        ["Event", data.eventType],
        ["Date", data.dateLabel],
        ["Venue / city", data.venue || "—"],
        ["Services", data.services || "—"],
        ["Name", data.name],
        ["Phone", data.phone]
      ];
      if (data.notes) rows.push(["Notes", data.notes]);
      slipDl.innerHTML = rows.map(function (r) {
        return "<dt>" + r[0] + "</dt><dd>" + r[1].replace(/</g, "&lt;") + "</dd>";
      }).join("");
    }
    if (slipWa) slipWa.href = waHref(data, WA_PRIMARY);
    if (slipWa2) slipWa2.href = waHref(data, WA_SECOND);
    if (confirmCard) {
      confirmCard.hidden = false;
      if (slipTitle) slipTitle.focus({ preventScroll: true });
      confirmCard.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    }
  }

  function copyText(text, el) {
    function done(ok) {
      if (!copyStatus) return;
      copyStatus.hidden = false;
      copyStatus.textContent = ok ? "Copied to clipboard." : "Could not copy. Please select the details manually.";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () { done(false); });
    } else {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { done(document.execCommand("copy")); } catch (e) { done(false); }
      document.body.removeChild(ta);
    }
    if (el) el.focus();
  }

  function loadRecent() {
    try {
      var data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!data || !data.ref) return;
      if (recentCard) recentCard.hidden = false;
      if (recentMeta) recentMeta.textContent = data.ref + " · " + data.eventType + " · " + data.dateLabel;
      if (recentWa) recentWa.href = waHref(data, WA_PRIMARY);
      if (recentWa2) recentWa2.href = waHref(data, WA_SECOND);
      if (recentCopy) {
        recentCopy.onclick = function () { copyText(detailsText(data), recentCopy); };
      }
    } catch (e) {}
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      showError("");
      var eventType = (document.getElementById("eventType") || {}).value || "";
      var dateISO = dateInput ? dateInput.value : "";
      var venue = ((document.getElementById("venueInput") || {}).value || "").trim();
      var name = ((document.getElementById("nameInput") || {}).value || "").trim();
      var phone = cleanPhone((document.getElementById("phoneInput") || {}).value);
      var notes = ((document.getElementById("notesInput") || {}).value || "").trim();
      var services = selectedServices();

      if (!eventType) { showError("Please choose an event type."); return; }
      if (!dateISO) { showError("Please choose an event date."); return; }
      if (dateISO < todayISO()) { showError("Please choose today or a future date."); return; }
      if (!name) { showError("Please enter your name."); return; }
      if (!validPhone(phone)) { showError("Please enter a valid 10-digit mobile number."); return; }

      var data = {
        ref: tokenFor(dateISO),
        eventType: eventType,
        dateISO: dateISO,
        dateLabel: formatDate(dateISO),
        venue: venue,
        services: services.join(", "),
        name: name,
        phone: prettyPhone(phone),
        notes: notes,
        created: new Date().toISOString()
      };
      saveRecent(data);
      fillSlip(data);
      loadRecent();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      try {
        var data = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (data) copyText(detailsText(data), copyBtn);
      } catch (e) {}
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      if (confirmCard) confirmCard.hidden = true;
      if (form) form.reset();
      if (dateInput) dateInput.value = todayISO();
      updateDatePretty();
      showError("");
      var nameInput = document.getElementById("nameInput");
      if (nameInput) nameInput.focus();
    });
  }

  loadRecent();

  function initMotion() {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".hero-copy > *", { y: 18, opacity: 0, duration: 0.75, ease: "power2.out", stagger: 0.07 });
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    gsap.set(els, { opacity: 0, y: 22 });
    ScrollTrigger.batch(".reveal", {
      start: "top 90%",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, { y: 0, opacity: 1, duration: 0.7, ease: "power2.out", stagger: 0.06, overwrite: true });
      }
    });
    // Failsafe: never leave content hidden if ScrollTrigger misses it
    window.setTimeout(function () {
      gsap.to(".reveal", { opacity: 1, y: 0, duration: 0.35, overwrite: false });
    }, 1800);
  }
  if (document.readyState === "complete") initMotion();
  else window.addEventListener("load", initMotion);
  /* PhonePe QR lightbox */
  var qrDialog = document.getElementById("qrLightbox");
  if (qrDialog && typeof qrDialog.showModal === "function") {
    var qrImg = document.getElementById("qrLightboxImg");
    var qrTitle = document.getElementById("qrLightboxTitle");
    var qrClose = document.getElementById("qrLightboxClose");
    var qrLast = null;
    document.querySelectorAll(".qr-open").forEach(function (b) {
      b.addEventListener("click", function () {
        var name = b.getAttribute("data-qr-name") || "";
        var kind = b.getAttribute("data-lb-kind") || "PhonePe QR";
        qrImg.src = b.getAttribute("data-qr");
        qrImg.alt = b.getAttribute("data-lb-alt") || ("PhonePe QR code for " + name + ", Amrutha Photo Studio & Gifts");
        qrTitle.textContent = kind + (name ? " · " + name : "");
        qrDialog.classList.toggle("is-poster", kind === "Studio flyer");
        qrLast = b;
        qrDialog.showModal();
        document.documentElement.classList.add("qr-lb-open");
      });
    });
    qrClose.addEventListener("click", function () { qrDialog.close(); });
    qrDialog.addEventListener("click", function (e) { if (e.target === qrDialog || e.target.classList.contains("qr-lb-inner")) qrDialog.close(); });
    qrDialog.addEventListener("close", function () {
      document.documentElement.classList.remove("qr-lb-open");
      if (qrLast) qrLast.focus({ preventScroll: true });
    });
  }
})();
