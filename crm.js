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
    list.innerHTML = '<p class="portal-empty">No Realtors have been invited yet.</p>';
    return;
  }
  list.innerHTML = accounts.map((account) => `
    <article class="portal-account-row">
      <div><strong>${esc(account.realtor_name)}</strong><small>${esc(account.realtor_email)}</small></div>
      <span class="portal-status ${account.access_status === "active" ? "is-active" : ""}">${esc(account.access_status)}</span>
      <small>${esc(account.access_type)} access</small>
    </article>`).join("");
};
const loadAccounts = async () => {
  const list = $("[data-account-list]");
  list.innerHTML = '<p class="portal-empty">Loading accounts…</p>';
  try { renderAccounts((await invokeAdmin({ action: "list_accounts" })).accounts || []); }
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
const showWorkspace = async (user, role) => {
  if (role === "admin") {
    show(adminPanel);
    await loadAccounts();
    return;
  }
  if (role !== "realtor") throw new Error("This account does not have CRM access.");
  const { data: account, error } = await supabase.from("crm_accounts")
    .select("id,realtor_name,access_status").eq("realtor_user_id", user.id).maybeSingle();
  if (error) throw error;
  if (!account || account.access_status !== "active") throw new Error("This Realtor account is not active. Contact Waleed for access.");
  activeAccountId = account.id;
  $("[data-realtor-heading]").textContent = `Welcome, ${account.realtor_name}.`;
  show(realtorPanel);
  await loadWorkspace();
  realtimeChannel = supabase.channel(`realtor-${account.id}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "crm_leads", filter: `account_id=eq.${account.id}` }, loadWorkspace)
    .on("postgres_changes", { event: "*", schema: "public", table: "crm_events", filter: `account_id=eq.${account.id}` }, loadWorkspace)
    .on("postgres_changes", { event: "*", schema: "public", table: "crm_tasks", filter: `account_id=eq.${account.id}` }, loadWorkspace)
    .subscribe();
};
const restoreSession = async (session) => {
  if (!session) { show(authPanel); return; }
  const { data: profile, error } = await supabase.from("crm_profiles").select("role,full_name").eq("user_id", session.user.id).maybeSingle();
  if (error || !profile) throw error || new Error("CRM profile was not found. Contact the administrator.");
  await showWorkspace(session.user, profile.role);
};

document.querySelector("#year").textContent = new Date().getFullYear();
if (!config.url || !config.anonKey) {
  show(authPanel);
  setupNote.hidden = false;
  document.querySelectorAll('[data-login-form] input, [data-login-form] button, [data-reset-password]').forEach((control) => { control.disabled = true; });
} else {
  supabase = createClient(config.url, config.anonKey);
  supabase.auth.getSession().then(({ data, error }) => {
    if (error) setMessage(authMessage, error.message, true);
    else if (location.hash.includes("type=recovery") && data.session) {
      show(authPanel);
      $("[data-login-form]").hidden = true;
      $("[data-recovery-form]").hidden = false;
      setMessage(authMessage, "Choose a new password for your account.");
    } else restoreSession(data.session).catch((problem) => setMessage(authMessage, problem.message, true));
  });
  supabase.auth.onAuthStateChange((eventName, session) => {
    if (eventName === "PASSWORD_RECOVERY" && session) {
      show(authPanel);
      $("[data-login-form]").hidden = true;
      $("[data-recovery-form]").hidden = false;
      setMessage(authMessage, "Choose a new password for your account.");
      return;
    }
    if (!session) {
      activeAccountId = null;
      $("[data-login-form]").hidden = false;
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
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.href });
    setMessage(authMessage, error ? error.message : "If an account exists, a password reset email has been sent.", Boolean(error));
  });
  $$("[data-signout]").forEach((button) => button.addEventListener("click", async () => {
    if (realtimeChannel) await supabase.removeChannel(realtimeChannel);
    realtimeChannel = null;
    await supabase.auth.signOut();
  }));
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
