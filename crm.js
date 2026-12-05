import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const config = window.CRM_SUPABASE_CONFIG || {};
const authPanel = document.querySelector("[data-auth-panel]");
const adminPanel = document.querySelector("[data-admin-panel]");
const realtorPanel = document.querySelector("[data-realtor-panel]");
const authMessage = document.querySelector("[data-auth-message]");
const setupNote = document.querySelector("[data-setup-note]");
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const dateLabel = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: value.includes("T") ? "short" : undefined }).format(new Date(value)) : "No date";
let supabase;
let activeAccountId = null;
let realtimeChannel = null;
let adminChannel = null;
let presenceTimer = null;
let recoveryInProgress = location.hash.includes("type=recovery");

const show = (panel) => {
  authPanel.hidden = panel !== authPanel;
  adminPanel.hidden = panel !== adminPanel;
  realtorPanel.hidden = panel !== realtorPanel;
};
const setMessage = (target, message, error = false) => {
  target.textContent = message;
  target.classList.toggle("is-error", error);
};
const resolveLoginEmail = (value) => {
  const login = String(value || "").trim();
  if (login.includes("@")) return login.toLowerCase();
  if (config.ownerUsername && config.ownerEmail && login.toLowerCase() === config.ownerUsername.toLowerCase()) return config.ownerEmail.toLowerCase();
  return "";
};
const invokeAdmin = async (body) => {
  const { data, error } = await supabase.functions.invoke("admin-crm", { body });
  if (error) {
    let detail = error.message;
    try { detail = (await error.context.json()).error || detail; } catch {}
    throw new Error(detail);
  }
  if (data?.error) throw new Error(data.error);
  return data;
};
const renderAccounts = (accounts = []) => {
  const list = $("[data-account-list]");
  if (!accounts.length) {
    list.innerHTML = '<p class="portal-empty">No access requests or Realtor accounts yet.</p>';
    return;
  }
  list.innerHTML = accounts.map((account) => `
    <article class="portal-account-row">
      <div class="portal-account-person"><strong>${esc(account.realtor_name)}</strong><small>${esc(account.realtor_email)}</small><small>${account.is_online ? '<i class="portal-online-dot"></i>Online now' : `Last active ${esc(dateLabel(account.last_seen_at))}`}</small></div>
      <span class="portal-status ${account.access_status === "active" ? "is-active" : account.access_status === "pending" ? "is-pending" : ""}">${esc(account.access_status)}</span>
      <div class="portal-account-stats"><small>${account.leads_count} leads · ${account.events_count} appointments · ${account.open_tasks_count} open tasks</small><small>${esc(account.access_type)} access · joined ${esc(dateLabel(account.created_at))}</small></div>
      <div class="portal-account-actions"><button class="portal-account-action" type="button" data-view-account="${esc(account.id)}" data-account-name="${esc(account.realtor_name)}">View CRM</button><button class="portal-account-action" type="button" data-account-status="${esc(account.id)}" data-next-status="${account.access_status === "active" ? "suspended" : "active"}">${account.access_status === "pending" ? "Approve access" : account.access_status === "active" ? "Suspend" : "Restore access"}</button></div>
    </article>`).join("");
};
const renderActivity = (activity = []) => {
  const list = $("[data-admin-activity]");
  list.innerHTML = activity.length ? activity.map((item) => {
    const account = Array.isArray(item.crm_accounts) ? item.crm_accounts[0] : item.crm_accounts;
    return `<article class="portal-record"><div class="portal-record-main"><strong>${esc(account?.realtor_name || "Realtor")} · ${esc(String(item.action || "updated CRM").replaceAll("_", " "))}</strong><small>${esc(item.record_type)} · ${esc(dateLabel(item.occurred_at))}</small></div></article>`;
  }).join("") : '<p class="portal-empty">No Realtor activity yet.</p>';
};
const loadAccounts = async () => {
  const list = $("[data-account-list]");
  list.innerHTML = '<p class="portal-empty">Loading accounts…</p>';
  try {
    const result = await invokeAdmin({ action: "list_accounts" });
    const accounts = result.accounts || [];
    renderAccounts(accounts);
    renderActivity(result.activity || []);
    $("[data-pending-total]").textContent = String(accounts.filter((account) => account.access_status === "pending").length);
    $("[data-online-total]").textContent = String(accounts.filter((account) => account.is_online).length);
    $("[data-admin-lead-total]").textContent = String(accounts.reduce((total, account) => total + account.leads_count, 0));
    $("[data-admin-event-total]").textContent = String(accounts.reduce((total, account) => total + account.events_count, 0));
  }
  catch (error) { list.innerHTML = `<p class="portal-empty is-error">${esc(error.message)}</p>`; }
};
const renderLeads = (leads = []) => {
  $("[data-lead-total]").textContent = String(leads.length);
  const stages = ["New","Contacted","Showing","Offer","Under contract","Closed"];
  $("[data-leads-list]").innerHTML = leads.length ? leads.map((lead) => `
    <article class="portal-record">
      <div class="portal-record-main"><strong>${esc(lead.name)}</strong><small>${esc(lead.email || lead.lead_type || "Lead")}</small></div>
      <label class="portal-stage-label"><span class="visually-hidden">Lead stage</span><select data-lead-stage="${esc(lead.id)}">${stages.map((stage) => `<option ${lead.stage === stage ? "selected" : ""}>${stage}</option>`).join("")}</select></label>
    </article>`).join("") : '<p class="portal-empty">No leads yet. Add your first lead above.</p>';
};
const renderEvents = (events = []) => {
  $("[data-event-total]").textContent = String(events.length);
  $("[data-events-list]").innerHTML = events.length ? events.map((event) => `
    <article class="portal-record"><div class="portal-record-main"><strong>${esc(event.title)}</strong><small>${esc(event.contact_name || event.event_type)} · ${esc(dateLabel(event.starts_at))}</small></div></article>`).join("") : '<p class="portal-empty">Your upcoming appointments will appear here.</p>';
};
const renderTasks = (tasks = []) => {
  const open = tasks.filter((task) => !task.is_complete);
  $("[data-task-total]").textContent = String(open.length);
  $("[data-tasks-list]").innerHTML = tasks.length ? tasks.map((task) => `
    <article class="portal-record ${task.is_complete ? "is-complete" : ""}"><label class="portal-task-check"><input type="checkbox" data-task-done="${esc(task.id)}" ${task.is_complete ? "checked" : ""}><span></span></label><div class="portal-record-main"><strong>${esc(task.title)}</strong><small>${esc(dateLabel(task.due_at))}</small></div></article>`).join("") : '<p class="portal-empty">Add follow-ups so the next step stays clear.</p>';
};
const loadWorkspace = async () => {
  const [leadsResult, eventsResult, tasksResult] = await Promise.all([
    supabase.from("crm_leads").select("id,name,email,lead_type,stage").eq("account_id", activeAccountId).order("updated_at", { ascending: false }),
    supabase.from("crm_events").select("id,title,event_type,contact_name,starts_at").eq("account_id", activeAccountId).gte("starts_at", new Date(Date.now() - 86400000).toISOString()).order("starts_at"),
    supabase.from("crm_tasks").select("id,title,due_at,is_complete").eq("account_id", activeAccountId).order("is_complete").order("due_at"),
  ]);
  const error = leadsResult.error || eventsResult.error || tasksResult.error;
  if (error) throw error;
  renderLeads(leadsResult.data || []);
  renderEvents(eventsResult.data || []);
  renderTasks(tasksResult.data || []);
};
const pingPresence = async (userId) => {
  if (!activeAccountId) return;
  await supabase.from("crm_presence").upsert({
    realtor_user_id: userId, account_id: activeAccountId, last_seen_at: new Date().toISOString()
  }, { onConflict: "realtor_user_id" });
};
const showWorkspace = async (user, role) => {
  if (role === "admin") {
    show(adminPanel);
    await loadAccounts();
    adminChannel = supabase.channel("owner-crm-monitor")
      .on("postgres_changes", { event: "*", schema: "public", table: "crm_accounts" }, loadAccounts)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "crm_activity" }, loadAccounts)
      .subscribe();
    presenceTimer = setInterval(loadAccounts, 60_000);
    return;
  }
  if (role !== "realtor") throw new Error("This account does not have CRM access.");
  const { data: account, error } = await supabase.from("crm_accounts")
    .select("id,realtor_name,access_status").eq("realtor_user_id", user.id).maybeSingle();
  if (error) throw error;
  if (!account) throw new Error("Your Realtor account is not in the access queue. Contact Waleed for help.");
  if (account.access_status === "pending") throw new Error("Your access request is waiting for Waleed’s approval. Check back here to sign in after approval.");
  if (account.access_status !== "active") throw new Error("This Realtor account is suspended. Contact Waleed for access.");
  activeAccountId = account.id;
  $("[data-realtor-heading]").textContent = `Welcome, ${account.realtor_name}.`;
  show(realtorPanel);
  await loadWorkspace();
  await pingPresence(user.id);
  clearInterval(presenceTimer);
  presenceTimer = setInterval(() => pingPresence(user.id), 30_000);
  supabase.from("crm_activity").insert({ account_id: account.id, actor_user_id: user.id, action: "signed_in", record_type: "session" });
  realtimeChannel = supabase.channel(`realtor-${account.id}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "crm_leads", filter: `account_id=eq.${account.id}` }, loadWorkspace)
    .on("postgres_changes", { event: "*", schema: "public", table: "crm_events", filter: `account_id=eq.${account.id}` }, loadWorkspace)
    .on("postgres_changes", { event: "*", schema: "public", table: "crm_tasks", filter: `account_id=eq.${account.id}` }, loadWorkspace)
    .subscribe();
};
const restoreSession = async (session) => {
  // A recovery link also creates a session. Keep it on the password form
  // instead of letting the normal owner/Realtor auto-login replace that form.
  if (recoveryInProgress) return;
  if (!session) { show(authPanel); return; }
  const { data: profile, error } = await supabase.from("crm_profiles").select("role,full_name").eq("user_id", session.user.id).maybeSingle();
  if (error || !profile) throw error || new Error("CRM profile was not found. Contact the administrator.");
  await showWorkspace(session.user, profile.role);
};

document.querySelector("#year").textContent = new Date().getFullYear();
if (!config.url || !config.anonKey) {
  show(authPanel);
  setupNote.hidden = false;
  document.querySelectorAll('[data-login-form] input, [data-login-form] button, [data-signup-form] input, [data-signup-form] button, [data-reset-password]').forEach((control) => { control.disabled = true; });
} else {
  supabase = createClient(config.url, config.anonKey);
  const showRecoveryForm = () => {
    recoveryInProgress = true;
    show(authPanel);
    $("[data-login-form]").hidden = true;
    $("[data-signup-form]").hidden = true;
    $("[data-recovery-form]").hidden = false;
    setMessage(authMessage, "Choose a new password for your account.");
  };
  supabase.auth.getSession().then(({ data, error }) => {
    if (error) setMessage(authMessage, error.message, true);
    else if (recoveryInProgress && data.session) showRecoveryForm();
    else restoreSession(data.session).catch((problem) => setMessage(authMessage, problem.message, true));
  });
  supabase.auth.onAuthStateChange((eventName, session) => {
    if (eventName === "PASSWORD_RECOVERY" && session) {
      showRecoveryForm();
      return;
    }
    if (!session) {
      activeAccountId = null;
      clearInterval(presenceTimer);
      presenceTimer = null;
      if (adminChannel) supabase.removeChannel(adminChannel);
      adminChannel = null;
      if (realtimeChannel) supabase.removeChannel(realtimeChannel);
      realtimeChannel = null;
      $("[data-login-form]").hidden = false;
      $("[data-signup-form]").hidden = true;
      $("[data-recovery-form]").hidden = true;
      show(authPanel);
      setMessage(authMessage, "");
    }
  });
  $("[data-recovery-form]").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("confirm")) return setMessage(authMessage, "The passwords do not match.", true);
    const { error } = await supabase.auth.updateUser({ password: form.get("password") });
    if (error) return setMessage(authMessage, error.message, true);
    recoveryInProgress = false;
    history.replaceState(null, "", `${location.pathname}${location.search}`);
    const { data } = await supabase.auth.getSession();
    setMessage(authMessage, "Password updated.");
    try { await restoreSession(data.session); }
    catch (problem) { setMessage(authMessage, problem.message, true); }
  });
  $("[data-login-form]").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setMessage(authMessage, "Signing in…");
    const email = resolveLoginEmail(form.get("email"));
    if (!email) return setMessage(authMessage, "Use the owner username or an invited Realtor email address.", true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: form.get("password") });
    if (error) return setMessage(authMessage, error.message, true);
    try { await restoreSession(data.session); }
    catch (problem) { await supabase.auth.signOut(); setMessage(authMessage, problem.message, true); }
  });
  $("[data-reset-password]").addEventListener("click", async () => {
    const email = resolveLoginEmail($("[data-login-form] [name=email]").value);
    if (!email) return setMessage(authMessage, "Enter your username or invited account email first.", true);
    const redirectUrl = new URL(location.href);
    redirectUrl.hash = "";
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirectUrl.toString() });
    setMessage(authMessage, error ? error.message : "If an account exists, a password reset email has been sent.", Boolean(error));
  });
  $$("[data-signout]").forEach((button) => button.addEventListener("click", async () => {
    if (realtimeChannel) await supabase.removeChannel(realtimeChannel);
    realtimeChannel = null;
    if (adminChannel) await supabase.removeChannel(adminChannel);
    adminChannel = null;
    clearInterval(presenceTimer);
    presenceTimer = null;
    await supabase.auth.signOut();
  }));
  $("[data-show-signup]").addEventListener("click", () => {
    $("[data-login-form]").hidden = true;
    $("[data-recovery-form]").hidden = true;
    $("[data-signup-form]").hidden = false;
    $("[data-show-signup]").hidden = true;
    $("[data-show-login]").hidden = false;
    setMessage(authMessage, "Your request will appear in Waleed’s owner portal for approval.");
  });
  $("[data-show-login]").addEventListener("click", () => {
    $("[data-login-form]").hidden = false;
    $("[data-signup-form]").hidden = true;
    $("[data-show-signup]").hidden = false;
    $("[data-show-login]").hidden = true;
    setMessage(authMessage, "");
  });
  $("[data-signup-form]").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const submit = $('button[type="submit"]', event.currentTarget);
    submit.disabled = true;
    setMessage(authMessage, "Sending your access request…");
    try {
      const { data, error } = await supabase.auth.signUp({
        email: String(form.get("email")).trim().toLowerCase(),
        password: String(form.get("password")),
        options: { data: { full_name: String(form.get("name")).trim() }, emailRedirectTo: `${location.origin}/crm.html` },
      });
      if (error) throw error;
      if (data.session) await supabase.auth.signOut();
      event.currentTarget.reset();
      $("[data-signup-form]").hidden = true;
      $("[data-show-login]").hidden = false;
      setMessage(authMessage, "Request received. Check your email if verification is requested. Waleed will review your access in the owner CRM.");
    } catch (problem) { setMessage(authMessage, problem.message, true); }
    finally { submit.disabled = false; }
  });
  $("[data-account-list]").addEventListener("click", async (event) => {
    const viewButton = event.target.closest("[data-view-account]");
    if (viewButton) {
      const workspace = $("[data-admin-workspace]");
      workspace.hidden = false;
      $("[data-admin-workspace-title]").textContent = `${viewButton.dataset.accountName} · CRM`;
      workspace.scrollIntoView({ behavior: "smooth", block: "start" });
      for (const key of ["leads", "events", "tasks"]) $("[data-admin-${key}]").innerHTML = '<p class="portal-empty">Loading…</p>';
      const accountId = viewButton.dataset.viewAccount;
      const [leads, events, tasks] = await Promise.all([
        supabase.from("crm_leads").select("name,email,phone,lead_type,stage,interest,budget,next_follow_up,notes,updated_at").eq("account_id", accountId).order("updated_at", { ascending: false }),
        supabase.from("crm_events").select("title,event_type,contact_name,starts_at,notes").eq("account_id", accountId).order("starts_at", { ascending: true }),
        supabase.from("crm_tasks").select("title,due_at,is_complete,created_at").eq("account_id", accountId).order("is_complete").order("due_at"),
      ]);
      const problem = leads.error || events.error || tasks.error;
      if (problem) {
        $("[data-admin-leads]").innerHTML = `<p class="portal-empty is-error">${esc(problem.message)}</p>`;
        return;
      }
      const record = (title, details) => `<article class="portal-record"><div class="portal-record-main"><strong>${esc(title)}</strong><small>${esc(details.filter(Boolean).join(" · "))}</small></div></article>`;
      $("[data-admin-leads]").innerHTML = leads.data?.length ? leads.data.map((lead) => record(lead.name, [lead.email, lead.phone, lead.lead_type, lead.stage, lead.interest, lead.budget ? `Budget ${lead.budget}` : "", lead.next_follow_up ? `Follow-up ${lead.next_follow_up}` : "", lead.notes])).join("") : '<p class="portal-empty">No leads yet.</p>';
      $("[data-admin-events]").innerHTML = events.data?.length ? events.data.map((item) => record(item.title, [item.contact_name, item.event_type, dateLabel(item.starts_at), item.notes])).join("") : '<p class="portal-empty">No appointments yet.</p>';
      $("[data-admin-tasks]").innerHTML = tasks.data?.length ? tasks.data.map((task) => record(task.title, [task.is_complete ? "Completed" : "Open", dateLabel(task.due_at)])).join("") : '<p class="portal-empty">No tasks yet.</p>';
      return;
    }
    const button = event.target.closest("[data-account-status]");
    if (!button) return;
    button.disabled = true;
    try {
      await invokeAdmin({ action: "set_access_status", account_id: button.dataset.accountStatus, access_status: button.dataset.nextStatus });
      await loadAccounts();
    } catch (problem) {
      button.disabled = false;
      setMessage($("[data-invite-message]"), problem.message, true);
    }
  });
  $("[data-create-realtor]").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message = $("[data-invite-message]");
    const button = $('button[type="submit"]', event.currentTarget);
    button.disabled = true;
    setMessage(message, "Creating isolated account and sending invitation…");
    try {
      const result = await invokeAdmin({ action: "create_realtor", name: form.get("name"), email: form.get("email") });
      event.currentTarget.reset();
      setMessage(message, `Invitation sent to ${result.email}.`);
      await loadAccounts();
    } catch (problem) { setMessage(message, problem.message, true); }
    finally { button.disabled = false; }
  });
  $("[data-add-lead]").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const { error } = await supabase.from("crm_leads").insert({
      account_id: activeAccountId, name: form.get("name"), email: form.get("email") || null, lead_type: form.get("lead_type")
    });
    if (error) return setMessage($("[data-leads-list]"), error.message, true);
    event.currentTarget.reset();
    await loadWorkspace();
  });
  $("[data-add-event]").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const { error } = await supabase.from("crm_events").insert({
      account_id: activeAccountId, title: form.get("title"), contact_name: form.get("contact_name") || null,
      starts_at: new Date(form.get("starts_at")).toISOString()
    });
    if (error) return setMessage($("[data-events-list]"), error.message, true);
    event.currentTarget.reset();
    await loadWorkspace();
  });
  $("[data-add-task]").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const due = form.get("due_at");
    const { error } = await supabase.from("crm_tasks").insert({
      account_id: activeAccountId, title: form.get("title"), due_at: due ? new Date(due).toISOString() : null
    });
    if (error) return setMessage($("[data-tasks-list]"), error.message, true);
    event.currentTarget.reset();
    await loadWorkspace();
  });
  $("[data-leads-list]").addEventListener("change", async (event) => {
    const select = event.target.closest("[data-lead-stage]");
    if (!select) return;
    const { error } = await supabase.from("crm_leads").update({ stage: select.value, updated_at: new Date().toISOString() })
      .eq("id", select.dataset.leadStage).eq("account_id", activeAccountId);
    if (error) setMessage($("[data-leads-list]"), error.message, true);
  });
  $("[data-tasks-list]").addEventListener("change", async (event) => {
    const checkbox = event.target.closest("[data-task-done]");
    if (!checkbox) return;
    const { error } = await supabase.from("crm_tasks").update({ is_complete: checkbox.checked })
      .eq("id", checkbox.dataset.taskDone).eq("account_id", activeAccountId);
    if (error) setMessage($("[data-tasks-list]"), error.message, true);
    else await loadWorkspace();
  });
}
