(() => {
  "use strict";
  const ONBOARD_URL = "https://casava-ai.app.n8n.cloud/webhook/onboard";
  const CHECKOUT_URL = "https://casava-ai.app.n8n.cloud/webhook/create-checkout";
  const STRIPE_KEY = "pk_test_51TqJ2eRhvEAt9kbNcuOOnjZFWFlCgUaFeo4LVLnS3KzjZgSLcXCDewbPwS0j86De6CbPLe23qG5VDKhfEEYsUdgI00I6mQ4Gfo";
  const SQUARE_APP_ID = "sq0idp-4yF0xYAmECN1jC3kLh7-gw";
  const STRIPE_CLIENT_ID = "ca_UjSklyvYkQue4eMLICzDr6OyUZerZpiQ";
  const plans = { simmer:{name:"Simmer",price:"$97 per month"}, saute:{name:"Sauté",price:"$199 per month"}, full_flame:{name:"Full Flame",price:"$349 per month"} };
  const params = new URLSearchParams(location.search);
  const tier = (params.get("tier") || "").replace("full-flame", "full_flame");
  const isPaid = params.get("path") === "paid" && Boolean(plans[tier]);
  const form = document.querySelector("#onboarding-form");
  const submitButton = document.querySelector("#submit-button");
  const errorBox = document.querySelector("#form-error");
  const successPanel = document.querySelector("#success-panel");
  const slugInput = document.querySelector("#business-slug");
  const slugPreview = document.querySelector("#slug-preview");
  const notificationContact = document.querySelector("#notification-contact");
  const manualProviderField = document.querySelector("#manual-provider-field");
  const providerID = document.querySelector("#payment-provider-id");
  const connectButton = document.querySelector("#connect-provider-button");
  const retryButton = document.querySelector("#retry-checkout-button");
  const checkoutModal = document.querySelector("#checkout-modal");
  let submittedData;
  let checkoutInstance;

  if (isPaid) {
    document.querySelector("#plan-kicker").textContent = "Selected subscription";
    document.querySelector("#plan-name").textContent = `${plans[tier].name} · ${plans[tier].price}`;
    document.querySelector("#plan-description").textContent = "Complete onboarding first. Secure payment opens only after your details are saved.";
    document.querySelector("#step-two-title").textContent = "Secure payment";
    document.querySelector("#step-two-copy").textContent = "Checkout follows onboarding";
    document.querySelector("#submission-title").textContent = `Continue with ${plans[tier].name}`;
    document.querySelector("#submission-note").textContent = "Onboarding is saved before checkout opens.";
    document.querySelector("#submit-label").textContent = "Submit onboarding and continue";
    document.querySelector("#full-flame-fields").hidden = tier !== "full_flame";
    document.querySelectorAll("[data-paid-only]").forEach((item) => { item.hidden = false; });
  }

  function updateSlug() {
    const slug = slugInput.value.toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/-{2,}/g, "-");
    slugInput.value = slug;
    slugPreview.hidden = !slug;
    document.querySelector("#slug-menu-preview").textContent = slug ? `casava-ai-menu.vercel.app/?businessID=${slug}` : "";
    document.querySelector("#slug-email-preview").textContent = slug ? `intake+${slug}@casava.ai` : "";
  }

  function updateNotification(value) {
    const isEmail = value === "email";
    notificationContact.type = isEmail ? "email" : "tel";
    notificationContact.placeholder = isEmail ? "you@yourbusiness.com" : "+1 416 555 0123";
    document.querySelector("#notification-help").textContent = isEmail ? "Enter the inbox Casava should notify." : "Include your country code.";
  }

  function updateProvider(value) {
    const needsID = value === "quickbooks" || value === "other";
    manualProviderField.hidden = !needsID;
    providerID.required = needsID;
    providerID.placeholder = value === "quickbooks" ? "QuickBooks company ID" : "Account or location ID";
  }

  function setLoading(active) { submitButton.disabled = active; submitButton.classList.toggle("is-loading", active); }
  function showError(message) { errorBox.textContent = message; errorBox.hidden = false; errorBox.scrollIntoView({behavior:"smooth",block:"center"}); }
  function valid() {
    let result = true;
    form.querySelectorAll("[required]").forEach((field) => { const ok = field.checkValidity(); field.setAttribute("aria-invalid", String(!ok)); if (!ok && result) field.focus(); result = result && ok; });
    return result;
  }

  function collect() {
    const v = new FormData(form); const text = (name) => String(v.get(name) || "").trim(); const slug = text("businessSlug");
    return { ownerName:`${text("ownerFirstName")} ${text("ownerLastName")}`.trim(), ownerFirstName:text("ownerFirstName"), ownerLastName:text("ownerLastName"), companyName:text("companyName"), businessSlug:slug, businessID:slug, intakeAddress:`intake+${slug}@casava.ai`, cateringEmail:text("cateringEmail"), businessWebsite:text("businessWebsite"), ownerEmail:text("ownerEmail"), ownerPhone:text("ownerPhone"), calendarEmail:text("calendarEmail"), notificationChannel:text("notificationChannel"), notificationContact:text("notificationContact"), eventsPerMonth:text("eventsPerMonth"), paymentProvider:text("paymentProvider"), paymentProviderID:text("paymentProviderID"), customDomain:text("customDomain"), brandColor:text("brandColor"), logoURL:text("logoURL"), customWorkflowNotes:text("customWorkflowNotes"), submittedAt:new Date().toISOString(), source:"onboarding-form", tier:isPaid?tier:"trial", subscriptionPath:isPaid?"paid":"trial" };
  }

  async function postJSON(url, payload) {
    const response = await fetch(url, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    return (response.headers.get("content-type") || "").includes("application/json") ? response.json() : {};
  }
  const normalise = (response) => Array.isArray(response) ? response[0] || {} : response || {};

  function renderSuccess(data) {
    form.hidden = true; successPanel.hidden = false;
    const details = document.querySelector("#success-details"); details.replaceChildren();
    [["Business",data.companyName],["Owner",data.ownerName],["Intake email",data.intakeAddress]].forEach(([label,value]) => { const dt=document.createElement("dt");const dd=document.createElement("dd");dt.textContent=label;dd.textContent=value;details.append(dt,dd); });
    successPanel.focus();
  }

  function providerURL(provider, slug) {
    if (provider === "square") return `https://connect.squareup.com/oauth2/authorize?client_id=${encodeURIComponent(SQUARE_APP_ID)}&scope=ORDERS_READ+ORDERS_WRITE+INVOICES_READ+INVOICES_WRITE+CUSTOMERS_READ+CUSTOMERS_WRITE+MERCHANT_PROFILE_READ&session=false&state=${encodeURIComponent(slug)}`;
    if (provider === "stripe") return `https://connect.stripe.com/oauth/authorize?response_type=code&client_id=${encodeURIComponent(STRIPE_CLIENT_ID)}&scope=read_write&state=${encodeURIComponent(slug)}`;
    return "";
  }

  function finishTrial(data) {
    document.querySelector("#success-title").textContent = "Your free trial is ready.";
    document.querySelector("#success-copy").textContent = "No payment or card was requested. Check your inbox and Zara will help you finish setup.";
    const url = providerURL(data.paymentProvider, data.businessSlug);
    if (url) { connectButton.href=url; connectButton.textContent=`Connect ${data.paymentProvider === "square" ? "Square" : "Stripe"}`; connectButton.hidden=false; }
  }

  function loadStripe() {
    if (window.Stripe) return Promise.resolve();
    return new Promise((resolve,reject) => { const script=document.createElement("script");script.src="https://js.stripe.com/v3/";script.onload=resolve;script.onerror=()=>reject(new Error("Stripe failed to load"));document.head.appendChild(script); });
  }

  async function beginCheckout() {
    retryButton.hidden=true;
    document.querySelector("#success-title").textContent="Onboarding saved. Preparing payment.";
    document.querySelector("#success-copy").textContent="Your details are safe. Secure checkout will open next.";
    try {
      const result=normalise(await postJSON(CHECKOUT_URL,{tier,email:submittedData.ownerEmail,customerEmail:submittedData.ownerEmail,businessID:submittedData.businessID,companyName:submittedData.companyName}));
      const url=result.url||result.checkoutUrl||result.checkout_url;
      if (url) { location.assign(url); return; }
      if (!result.clientSecret) throw new Error("Missing checkout details");
      await loadStripe(); checkoutModal.hidden=false; document.body.style.overflow="hidden";
      checkoutInstance=await window.Stripe(STRIPE_KEY).initEmbeddedCheckout({clientSecret:result.clientSecret}); checkoutInstance.mount("#stripe-checkout-container");
    } catch (error) {
      document.querySelector("#success-title").textContent="Your onboarding is saved.";
      document.querySelector("#success-copy").textContent="Secure checkout could not open just now. Retry payment without completing the form again.";
      retryButton.hidden=false;
    }
  }

  function closeCheckout() {
    checkoutModal.hidden=true; document.body.style.overflow="";
    if (checkoutInstance) { checkoutInstance.destroy(); checkoutInstance=null; document.querySelector("#stripe-checkout-container").replaceChildren(); }
    retryButton.hidden=false;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault(); errorBox.hidden=true;
    if (!valid()) { showError("Please complete every required field and check the highlighted information."); return; }
    setLoading(true); submittedData=collect();
    try { await postJSON(ONBOARD_URL,submittedData); renderSuccess(submittedData); if (isPaid) await beginCheckout(); else finishTrial(submittedData); }
    catch (error) { showError("We could not save your onboarding details. Nothing was charged. Please try again or email info@casava.ai."); }
    finally { setLoading(false); }
  });

  slugInput.addEventListener("input",updateSlug);
  document.querySelectorAll("input[name=notificationChannel]").forEach((radio)=>radio.addEventListener("change",()=>updateNotification(radio.value)));
  document.querySelectorAll("input[name=paymentProvider]").forEach((radio)=>radio.addEventListener("change",()=>updateProvider(radio.value)));
  retryButton.addEventListener("click",beginCheckout);
  document.querySelector("#checkout-close").addEventListener("click",closeCheckout);
  checkoutModal.addEventListener("click",(event)=>{if(event.target===checkoutModal)closeCheckout()});
  document.addEventListener("keydown",(event)=>{if(event.key==="Escape"&&!checkoutModal.hidden)closeCheckout()});
})();
