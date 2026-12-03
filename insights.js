(() => {
  const number = (id) => {
    const field = document.getElementById(id);
    return field ? Math.max(0, Number(field.value) || 0) : 0;
  };
  const setText = (selector, value) => {
    const node = document.querySelector(selector);
    if (node) node.textContent = value;
  };
  const currency = (value, digits = 0) => new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", maximumFractionDigits: digits, minimumFractionDigits: digits
  }).format(Number.isFinite(value) ? value : 0);
  const percent = (part, total) => total > 0 ? (part / total * 100).toFixed(1) + "%" : "0.0%";

  const dashboard = document.querySelector("[data-dashboard]");
  if (dashboard) {
    const values = {
      spend: "dash-spend",
      impressions: "dash-impressions",
      clicks: "dash-clicks",
      leads: "dash-leads",
      appointments: "dash-appointments",
      closings: "dash-closings",
      commission: "dash-commission"
    };
    const output = (key, value) => setText('[data-dash-output="' + key + '"]', value);
    const count = (key, value) => setText('[data-funnel-count="' + key + '"]', new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value));
    const bar = (key, part, total) => {
      const node = document.querySelector('[data-funnel-bar="' + key + '"]');
      if (!node) return;
      const width = total > 0 ? Math.min(100, Math.max(0, part / total * 100)) : 0;
      node.style.width = width + "%";
    };
    const update = () => {
      const v = Object.fromEntries(Object.entries(values).map(([key, id]) => [key, number(id)]));
      output("ctr", percent(v.clicks, v.impressions));
      output("cpc", v.clicks > 0 ? currency(v.spend / v.clicks, 2) : "—");
      output("cpl", v.leads > 0 ? currency(v.spend / v.leads, 2) : "—");
      output("appointmentRate", percent(v.appointments, v.leads));
      output("closingRate", percent(v.closings, v.leads));
      output("roas", v.spend > 0 ? (v.commission / v.spend).toFixed(2) + "×" : "—");
      count("impressions", v.impressions);
      count("clicks", v.clicks);
      count("leads", v.leads);
      count("appointments", v.appointments);
      count("closings", v.closings);
      bar("impressions", v.impressions, v.impressions);
      bar("clicks", v.clicks, v.impressions);
      bar("leads", v.leads, v.clicks);
      bar("appointments", v.appointments, v.leads);
      bar("closings", v.closings, v.appointments);
      const chart = document.querySelector(".funnel-list");
      if (chart) chart.setAttribute("aria-label", "Campaign funnel with " + v.impressions + " impressions, " + v.clicks + " clicks, " + v.leads + " leads, " + v.appointments + " booked appointments, and " + v.closings + " closed transactions.");
    };
    const form = document.getElementById("dashboard-form");
    if (form) {
      form.addEventListener("input", update);
      form.addEventListener("reset", () => requestAnimationFrame(update));
    }
    update();
  }

  const roi = document.querySelector("[data-roi]");
  if (roi) {
    const form = document.getElementById("roi-form");
    const fieldIds = ["roi-budget", "roi-cpl", "roi-rate", "roi-commission"];
    const update = () => {
      const raw = fieldIds.map((id) => document.getElementById(id)?.value ?? "");
      const status = document.querySelector("[data-roi-status]");
      const keys = ["leads", "closings", "gross", "net", "roas", "roi"];
      if (raw.some((value) => value === "")) {
        keys.forEach((key) => setText('[data-roi-output="' + key + '"]', "—"));
        if (status) status.textContent = "Enter your assumptions to see an estimate.";
        return;
      }
      const [budget, cpl, rawRate, commission] = raw.map((value) => Math.max(0, Number(value) || 0));
      const rate = Math.min(100, rawRate);
      if (cpl <= 0) {
        keys.forEach((key) => setText('[data-roi-output="' + key + '"]', "—"));
        if (status) status.textContent = "Enter a cost per lead greater than $0.";
        return;
      }
      const leads = budget / cpl;
      const closings = leads * (rate / 100);
      const gross = closings * commission;
      const net = gross - budget;
      setText('[data-roi-output="leads"]', leads.toFixed(1));
      setText('[data-roi-output="closings"]', closings.toFixed(1));
      setText('[data-roi-output="gross"]', currency(gross));
      setText('[data-roi-output="net"]', currency(net));
      setText('[data-roi-output="roas"]', budget > 0 ? (gross / budget).toFixed(2) + "×" : "—");
      setText('[data-roi-output="roi"]', budget > 0 ? (net / budget * 100).toFixed(1) + "%" : "—");
      if (status) status.textContent = budget > 0 ? "Scenario based on your assumptions; not a forecast or guarantee." : "With a $0 ad budget, return ratios are unavailable.";
    };
    if (form) {
      form.addEventListener("input", update);
      form.addEventListener("reset", () => requestAnimationFrame(update));
    }
    update();
  }
})();