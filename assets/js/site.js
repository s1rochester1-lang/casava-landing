const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const header = document.querySelector("[data-header]");
const menuButton = document.querySelector("[data-menu-button]");
const mobileNav = document.querySelector("[data-mobile-nav]");

const updateHeader = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const closeMenu = () => {
  if (!menuButton || !mobileNav) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  mobileNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
};

menuButton?.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  mobileNav?.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

mobileNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href*='#']");
  if (!link) return;
  const destination = new URL(link.href, window.location.href);
  if (destination.origin !== window.location.origin || destination.pathname !== window.location.pathname || !destination.hash) return;
  const target = document.getElementById(destination.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  closeMenu();
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  window.history.pushState(null, "", destination.hash);
});

const revealItems = document.querySelectorAll(".reveal");

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -7%" },
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 3, 2) * 70}ms`;
    revealObserver.observe(item);
  });
}

const rotatingWord = document.querySelector("[data-rotating-word]");
const rotatingWords = ["confirmed bookings.", "quotes and invoices.", "paid events.", "more capacity."];
let rotatingIndex = 0;

if (rotatingWord && !reduceMotion) {
  window.setInterval(() => {
    rotatingWord.classList.remove("word-in");
    rotatingWord.classList.add("word-out");

    window.setTimeout(() => {
      rotatingIndex = (rotatingIndex + 1) % rotatingWords.length;
      rotatingWord.textContent = rotatingWords[rotatingIndex];
      rotatingWord.classList.remove("word-out");
      void rotatingWord.offsetWidth;
      rotatingWord.classList.add("word-in");
    }, 330);
  }, 3200);
}

const parallaxSection = document.querySelector("[data-parallax-section]");
const parallaxBackdrop = document.querySelector("[data-parallax-backdrop]");
let parallaxFrame = null;

const renderParallax = () => {
  parallaxFrame = null;
  if (!parallaxSection || !parallaxBackdrop) return;
  const bounds = parallaxSection.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
  const travel = window.innerHeight + bounds.height;
  const progress = (window.innerHeight - bounds.top) / travel;
  const offset = (progress - 0.5) * 110;
  parallaxBackdrop.style.setProperty("--parallax-y", `${offset.toFixed(2)}px`);
};

const queueParallax = () => {
  if (parallaxFrame !== null) return;
  parallaxFrame = window.requestAnimationFrame(renderParallax);
};

if (parallaxSection && parallaxBackdrop && !reduceMotion && window.matchMedia("(min-width: 761px)").matches) {
  renderParallax();
  window.addEventListener("scroll", queueParallax, { passive: true });
  window.addEventListener("resize", queueParallax, { passive: true });
}

const phone = document.querySelector("[data-phone]");
const heroStage = document.querySelector("[data-hero-stage]");
let stageTiltX = 0;
let stageTiltY = 0;
let phoneScroll = 0;
let phoneFrame = null;

const renderPhoneMotion = () => {
  if (!phone) return;
  phone.style.transform = `translateX(-50%) translateY(${phoneScroll}px) rotate(${stageTiltX - 1.5}deg) rotateY(${stageTiltY}deg)`;
  phoneFrame = null;
};

const queuePhoneMotion = () => {
  if (phoneFrame !== null) return;
  phoneFrame = window.requestAnimationFrame(renderPhoneMotion);
};

if (phone && heroStage && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
  heroStage.addEventListener("pointermove", (event) => {
    const bounds = heroStage.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    stageTiltX = x * 2.4;
    stageTiltY = y * -2.4;
    queuePhoneMotion();
  });

  heroStage.addEventListener("pointerleave", () => {
    stageTiltX = 0;
    stageTiltY = 0;
    queuePhoneMotion();
  });
}

if (phone && heroStage && !reduceMotion) {
  window.addEventListener(
    "scroll",
    () => {
      const bounds = heroStage.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
      phoneScroll = Math.max(-22, Math.min(22, bounds.top * -0.025));
      queuePhoneMotion();
    },
    { passive: true },
  );
}

const workflowSteps = [
  {
    kicker: "Step 1, automatic",
    title: "They tell you what they need",
    copy: "A simple request form captures the event details on their time, at any hour of the day.",
    detail: "No missed calls. No back and forth just to get started.",
    label: "New catering request",
    person: "Amina Okafor",
    initials: "AO",
    occasion: "Saturday dinner",
    rows: [
      ["Guests", "60 people"],
      ["Service", "Buffet"],
      ["Location", "Lagos"],
    ],
    status: "Casava is preparing a response",
    floatTop: ["Reply sent", "Instantly"],
    floatBottom: ["Details captured", "Complete"],
  },
  {
    kicker: "Step 2, automatic",
    title: "A quote, built in seconds",
    copy: "Casava prices every line using your menu, service rules and deposit terms, then sends it to the client.",
    detail: "Every quote is consistent with the way you run your business.",
    label: "Quote prepared",
    person: "Amina Okafor",
    initials: "AO",
    occasion: "Dinner for 60 guests",
    rows: [
      ["Subtotal", "$1,800"],
      ["Deposit", "$900"],
      ["Valid for", "7 days"],
    ],
    status: "Quote sent to the customer",
    floatTop: ["Menu items", "8 included"],
    floatBottom: ["Pricing rules", "Applied"],
  },
  {
    kicker: "Step 3, your one move",
    title: "Tap approve",
    copy: "Review the booking and approve from WhatsApp, Telegram, SMS or email. There is no new app to learn.",
    detail: "One clear decision keeps you in control and moves everything else forward.",
    label: "Ready for approval",
    person: "Amina's dinner",
    initials: "AD",
    occasion: "Quote summary",
    rows: [
      ["Guests", "60 people"],
      ["Total", "$1,800"],
      ["Deposit", "50%"],
    ],
    status: "Waiting for your approval",
    floatTop: ["Approval", "One tap"],
    floatBottom: ["Your decision", "Required"],
  },
  {
    kicker: "Step 4, automatic",
    title: "Invoice, on its way",
    copy: "The invoice is created and sent as soon as you approve, with your payment terms already applied.",
    detail: "No copying totals. No formatting documents. No forgotten follow up.",
    label: "Invoice sent",
    person: "Invoice #1048",
    initials: "IN",
    occasion: "Amina's dinner",
    rows: [
      ["Total", "$1,800"],
      ["Due now", "$900"],
      ["Balance", "$900"],
    ],
    status: "Customer has received the invoice",
    floatTop: ["Created", "Automatically"],
    floatBottom: ["Payment terms", "Included"],
  },
  {
    kicker: "Step 5, automatic",
    title: "Payment, tracked",
    copy: "Deposits, balances and reminders are handled without the awkward chase. You always know what is due.",
    detail: "Casava keeps the money conversation clear for you and your customer.",
    label: "Payment received",
    person: "Amina's dinner",
    initials: "AD",
    occasion: "Deposit confirmed",
    rows: [
      ["Paid", "$900"],
      ["Balance", "$900"],
      ["Status", "On track"],
    ],
    status: "Deposit recorded successfully",
    floatTop: ["Payment", "Confirmed"],
    floatBottom: ["Reminder", "Scheduled"],
  },
  {
    kicker: "Step 6, automatic",
    title: "On the calendar",
    copy: "The event is booked when payment clears. Confirmation is sent and your calendar stays protected.",
    detail: "The details your customer shared at the start arrive with the confirmed event.",
    label: "Event confirmed",
    person: "Amina's dinner",
    initials: "AD",
    occasion: "Saturday, 6:00 PM",
    rows: [
      ["Guests", "60 people"],
      ["Service", "Buffet"],
      ["Status", "Booked"],
    ],
    status: "Added to your calendar",
    floatTop: ["Customer", "Notified"],
    floatBottom: ["Calendar", "Protected"],
  },
];

const workflowTabs = [...document.querySelectorAll("[data-step]")];
const workflowStage = document.querySelector(".workflow-stage");
const workflowCopy = document.querySelector(".workflow-copy");
const workflowDemo = document.querySelector("[data-workflow-demo]");
const demoCard = document.querySelector(".demo-card-main");
const demoFloatTop = document.querySelector(".demo-float-top");
const demoFloatBottom = document.querySelector(".demo-float-bottom");
const stageKicker = document.querySelector("[data-stage-kicker]");
const stageTitle = document.querySelector("[data-stage-title]");
const stageCopy = document.querySelector("[data-stage-copy]");
const stageDetail = document.querySelector("[data-stage-detail]");
let currentStep = 0;
let workflowTimer = null;

const demoCardMarkup = (step) => `
  <span class="demo-label">${step.label}</span>
  <div class="demo-person">
    <span>${step.initials}</span>
    <div><strong>${step.person}</strong><small>${step.occasion}</small></div>
  </div>
  <div class="demo-rows">
    ${step.rows.map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join("")}
  </div>
  <div class="demo-status"><i></i><span>${step.status}</span></div>
`;

const setWorkflowStep = (index, restartTimer = true) => {
  const step = workflowSteps[index];
  if (!step || !workflowCopy || !workflowDemo || !demoCard) return;

  currentStep = index;
  workflowTabs.forEach((tab, tabIndex) => {
    const active = tabIndex === index;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    if (active) {
      const progress = tab.querySelector("i");
      if (progress) {
        progress.style.animation = "none";
        void progress.offsetWidth;
        progress.style.animation = "";
      }
    }
  });

  stageKicker.textContent = step.kicker;
  stageTitle.textContent = step.title;
  stageCopy.textContent = step.copy;
  stageDetail.textContent = step.detail;
  demoCard.innerHTML = demoCardMarkup(step);

  if (demoFloatTop) demoFloatTop.innerHTML = `<span>${step.floatTop[0]}</span><strong>${step.floatTop[1]}</strong>`;
  if (demoFloatBottom) demoFloatBottom.innerHTML = `<span>${step.floatBottom[0]}</span><strong>${step.floatBottom[1]}</strong>`;

  workflowCopy.classList.remove("is-switching");
  workflowDemo.classList.remove("is-switching");
  void workflowCopy.offsetWidth;
  workflowCopy.classList.add("is-switching");
  workflowDemo.classList.add("is-switching");

  if (restartTimer) startWorkflowTimer();
};

const startWorkflowTimer = () => {
  if (reduceMotion || !workflowTabs.length) return;
  window.clearInterval(workflowTimer);
  workflowTimer = window.setInterval(() => {
    setWorkflowStep((currentStep + 1) % workflowSteps.length, false);
  }, 5500);
};

workflowTabs.forEach((tab) => {
  tab.addEventListener("click", () => setWorkflowStep(Number(tab.dataset.step)));
});

workflowStage?.addEventListener("mouseenter", () => window.clearInterval(workflowTimer));
workflowStage?.addEventListener("mouseleave", startWorkflowTimer);
workflowStage?.addEventListener("focusin", () => window.clearInterval(workflowTimer));
workflowStage?.addEventListener("focusout", startWorkflowTimer);
startWorkflowTimer();

const faqItems = document.querySelectorAll(".faq-item");
faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    faqItems.forEach((otherItem) => {
      if (otherItem !== item) otherItem.removeAttribute("open");
    });
  });
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) closeMenu();
});
