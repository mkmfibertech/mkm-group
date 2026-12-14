

/* ===== إعدادات الموقع — عدّل هنا فقط ===== */
const MKM = {
  whatsapp: "201012646236",           // رقم واتساب بالصيغة الدولية بدون +
  email: "",                           // اتركه فاضي لو مفيش إيميل، مش هيظهر
  area: "",                            // مثال: "القاهرة والجيزة" — يظهر في صفحة اتصل بنا لو اتكتب
  hours: "",                           // مثال: "السبت إلى الخميس، 10 ص – 8 م"
  social: {                            // اترك الفاضي فاضي — مش هيظهر. أضف الرابط لما الحساب يتحول
    facebook: "https://www.facebook.com/mkmfibertechno",
    youtube: "https://www.youtube.com/@mkmgrouptech",
    instagram: "https://www.instagram.com/mkm.group.tech",
    tiktok: "https://www.tiktok.com/@mkmfibertechno",
    kwai: "https://www.kwai.com/@mkmfibertechno"
  }
};

const waLink = (text = "") =>
  `https://wa.me/${MKM.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}`;

/* تحميل الهيدر والفوتر في كل الصفحات (<div data-include="header">) */
async function loadComponents() {
  const slots = document.querySelectorAll("[data-include]");
  await Promise.all([...slots].map(async el => {
    try {
      const res = await fetch(`components/${el.dataset.include}.html`);
      el.innerHTML = await res.text();
    } catch (e) { console.error("component load failed", e); }
  }));
  initChrome();
}

function initChrome() {
  // تمييز الصفحة الحالية في القائمة
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-link").forEach(a => {
    if (a.getAttribute("href") === page) a.classList.add("active");
  });
  // روابط واتساب
  document.querySelectorAll("[data-wa]").forEach(a => {
    a.href = waLink("مرحباً MKM Group، أريد الاستفسار.");
    a.target = "_blank"; a.rel = "noopener";
  });
  // أي نص ظاهر يحتوي على كلمة واتساب يحصل على أيقونة موحّدة بجانبه.
  document.querySelectorAll("a, button, strong, p, label, h1, h2, h3, h4, h5, h6").forEach(el => {
    if (el.textContent.includes("واتساب")) el.classList.add("has-wa-icon");
  });
  // السوشيال: يظهر فقط اللي له رابط
  const box = document.getElementById("social-links");
  if (box) {
    const names = { facebook: "فيسبوك", youtube: "يوتيوب", instagram: "إنستجرام", tiktok: "تيك توك", kwai: "كواي" };
    const items = Object.entries(MKM.social).filter(([, url]) => url);
    box.innerHTML = items.map(([k, url]) => `<a href="${url}" target="_blank" rel="noopener" aria-label="${names[k]}" title="${names[k]}"><span class="social-icon social-icon-${k}" aria-hidden="true"></span></a>`).join("");
    box.hidden = items.length === 0;
  }
  const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
}

/* نموذج "اطلب خدمة" → رسالة واتساب جاهزة */
function initRequestForm() {
  const form = document.getElementById("request-form");
  if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const d = new FormData(form);
    const msg = [
      "طلب جديد من موقع MKM Group",
      `الاسم: ${d.get("name")}`,
      `القسم: ${d.get("dept")}`,
      `التفاصيل: ${d.get("details") || "-"}`
    ].join("\n");
    window.open(waLink(msg), "_blank", "noopener");
  });
}

/* ظهور تدريجي للعناصر عند التمرير بدون مكتبات إضافية */
function initScrollAnimations() {
  const targets = document.querySelectorAll(
    ".section > .container > h2, .section > .container > .lead-sm, " +
    ".section > .container > .row, .section > .container > .dept, " +
    ".section > .container > .project, .section > .container > .form-box, " +
    ".section > .container > .course-list, .section > .container > .table-responsive, " +
    ".section > .container > .vendors, .workflow-step, .gallery-tile, " +
    ".website-package, .software-card, .design-page .trio-box, " +
    ".design-page .hero-point-btn, .site-footer .footer-nav a, .site-footer .footer-follow"
  );

  targets.forEach((el, index) => {
    el.classList.add("reveal-on-scroll");
    el.style.setProperty("--reveal-delay", `${Math.min(index % 5, 4) * 70}ms`);
    if (el.matches(".workflow-step, .gallery-tile, .website-package, .software-card, .design-page .trio-box")) {
      el.classList.add("reveal-card");
    }
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach(el => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  targets.forEach(el => observer.observe(el));
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadComponents();
  initRequestForm();
  initScrollAnimations();
});
