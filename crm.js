(() => {
  const app = document.querySelector('[data-crm-app]');
  if (!app) return;

  const STORAGE_KEY = 'wms_realtor_crm_preview_v1';
  const dayKey = (offset = 0) => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const prettyDate = (value, options = { month: 'short', day: 'numeric' }) => {
    if (!value) return 'Not set';
    const d = new Date(`${value}T12:00:00`);
    if (Number.isNaN(d.getTime())) return value;
    return new Intl.DateTimeFormat('en-US', options).format(d);
  };
  const dayName = (value) => new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date(`${value}T12:00:00`));
  const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('');
  const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(value) || 0);
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const seed = () => ({
    leads: [
      { id: 'l1', name: 'Jordan Lee', type: 'Buyer', email: 'jordan@example.com', stage: 'Showing', interest: '3-bed · Eastside', budget: 650000, followUp: dayKey(0), source: 'Referral' },
      { id: 'l2', name: 'Morgan Ellis', type: 'Seller', email: 'morgan@example.com', stage: 'Contacted', interest: 'Home valuation', budget: 425000, followUp: dayKey(0), source: 'Website' },
      { id: 'l3', name: 'Taylor Brooks', type: 'Buyer', email: 'taylor@example.com', stage: 'New', interest: 'Condo · Downtown', budget: 875000, followUp: dayKey(1), source: 'Open house' },
      { id: 'l4', name: 'Riley Morgan', type: 'Investor', email: 'riley@example.com', stage: 'Offer', interest: 'Duplex · Northside', budget: 385000, followUp: dayKey(0), source: 'Referral' },
      { id: 'l5', name: 'Cameron Diaz', type: 'Buyer', email: 'cameron@example.com', stage: 'Contacted', interest: 'Townhome · West End', budget: 520000, followUp: dayKey(2), source: 'Social' },
      { id: 'l6', name: 'Avery Patel', type: 'Seller', email: 'avery@example.com', stage: 'Showing', interest: 'Listing consultation', budget: 740000, followUp: dayKey(1), source: 'Website' },
      { id: 'l7', name: 'Jamie Carter', type: 'Buyer', email: 'jamie@example.com', stage: 'New', interest: 'Starter home · South', budget: 295000, followUp: dayKey(3), source: 'Referral' },
      { id: 'l8', name: 'Casey Nguyen', type: 'Buyer', email: 'casey@example.com', stage: 'Contacted', interest: 'Single-family · Lakeside', budget: 610000, followUp: dayKey(2), source: 'Portal' }
    ],
    events: [
      { id: 'e1', title: 'Showing · 18 Willow Lane', contact: 'Jordan Lee', date: dayKey(0), time: '10:30', type: 'Showing' },
      { id: 'e2', title: 'Seller consultation', contact: 'Avery Patel', date: dayKey(0), time: '13:00', type: 'Consultation' },
      { id: 'e3', title: 'Offer review call', contact: 'Riley Morgan', date: dayKey(1), time: '09:15', type: 'Follow-up' },
      { id: 'e4', title: 'Neighborhood tour', contact: 'Taylor Brooks', date: dayKey(2), time: '11:00', type: 'Showing' },
      { id: 'e5', title: 'Listing walkthrough', contact: 'Morgan Ellis', date: dayKey(3), time: '15:30', type: 'Showing' },
      { id: 'e6', title: 'Monthly pipeline review', contact: 'Team workspace', date: dayKey(4), time: '16:00', type: 'Team' }
    ],
    tasks: [
      { id: 't1', title: 'Send disclosure packet', contact: 'Riley Morgan', due: 'Today · 9:30 AM', priority: 'High', done: false },
      { id: 't2', title: 'Confirm showing details', contact: 'Jordan Lee', due: 'Today · 10:00 AM', priority: 'High', done: false },
      { id: 't3', title: 'Share comparable sales', contact: 'Avery Patel', due: 'Today · 2:00 PM', priority: 'Normal', done: false },
      { id: 't4', title: 'Follow up on lender pre-approval', contact: 'Taylor Brooks', due: 'Tomorrow · 11:00 AM', priority: 'Normal', done: false },
      { id: 't5', title: 'Prepare buyer consultation notes', contact: 'Cameron Diaz', due: 'Tomorrow · 1:30 PM', priority: 'Normal', done: false },
      { id: 't6', title: 'Send listing checklist', contact: 'Morgan Ellis', due: 'Fri · 9:00 AM', priority: 'Low', done: false },
      { id: 't7', title: 'Review inspection timeline', contact: 'Riley Morgan', due: 'Yesterday', priority: 'Low', done: true }
    ],
    accounts: [
      { id: 'u1', name: 'Morgan Ellis', email: 'morgan@example.com', path: 'Direct onboarding', status: 'Free · Active', billing: 'No charge', approver: 'Waleed' },
      { id: 'u2', name: 'Riley Morgan', email: 'riley@example.com', path: 'Direct onboarding', status: 'Free · Active', billing: 'No charge', approver: 'Waleed' },
      { id: 'u3', name: 'Taylor Brooks', email: 'taylor@example.com', path: 'Self-serve purchase', status: 'Paid · Active', billing: '$200 / month', approver: 'Checkout' },
      { id: 'u4', name: 'Avery Patel', email: 'avery@example.com', path: 'Self-serve purchase', status: 'Paid · Active', billing: '$200 / month', approver: 'Checkout' }
    ],
    activity: [
      { id: 'a1', initials: 'AJ', text: '<b>Alex Jordan</b> scheduled a showing with <b>Jordan Lee</b>.', when: 'Today · 9:18 AM' },
      { id: 'a2', initials: 'MK', text: '<b>Monica King</b> added a note to <b>Riley Morgan</b>’s offer.', when: 'Today · 8:42 AM' },
      { id: 'a3', initials: 'AJ', text: '<b>Alex Jordan</b> moved <b>Avery Patel</b> to Showing.', when: 'Yesterday · 4:35 PM' },
      { id: 'a4', initials: 'MK', text: '<b>Monica King</b> added <b>Taylor Brooks</b> from the open house.', when: 'Yesterday · 2:10 PM' },
      { id: 'a5', initials: 'AJ', text: '<b>Alex Jordan</b> completed an inspection follow-up.', when: 'Yesterday · 11:04 AM' }
    ]
  });

  let state;
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    state = stored && Array.isArray(stored.leads) && Array.isArray(stored.events) && Array.isArray(stored.tasks) && Array.isArray(stored.activity) && Array.isArray(stored.accounts) ? stored : seed();
  } catch { state = seed(); }

  const titleByView = {
    overview: ['Good to see you, Alex.', 'Here’s the latest across your real estate business.'],
    leads: ['Your leads', 'Every new conversation, with a clear next step.'],
    calendar: ['Your calendar', 'Showings, consultations, and reminders in one weekly view.'],
    tasks: ['Follow-up tasks', 'Make the next action easy to find and finish.'],
    properties: ['Property opportunities', 'Keep the homes connected to active conversations close at hand.'],
    activity: ['Team activity', 'A shared timeline for lead updates and follow-up work.'],
    admin: ['Realtor access', 'Approve free access for the Realtors you onboard. Self-serve buyers use the $200/month plan.']
  };
  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { showToast('This browser could not save the preview changes.'); }
  };
  const stageDot = (stage) => ({ New: 'crm-dot-new', Contacted: 'crm-dot-contacted', Showing: 'crm-dot-showing', Offer: 'crm-dot-offer' })[stage] || 'crm-dot-new';
  const stageOptions = (selected) => ['New', 'Contacted', 'Showing', 'Offer'].map((stage) => `<option${stage === selected ? ' selected' : ''}>${stage}</option>`).join('');

  function addActivity(text) {
    state.activity.unshift({ id: `a${Date.now()}`, initials: 'AJ', text, when: `Just now · ${new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(new Date())}` });
    state.activity = state.activity.slice(0, 14);
  }
  function showToast(message) {
    const toast = document.querySelector('[data-toast]');
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }
  function leadRow(lead, compact = false) {
    const cols = compact
      ? `<td><div class="crm-lead-person"><span class="crm-lead-avatar">${escapeHtml(initials(lead.name))}</span><span><b>${escapeHtml(lead.name)}</b><small>${escapeHtml(lead.type)} · ${escapeHtml(lead.source || 'Website')}</small></span></div></td><td><select class="crm-stage-select" aria-label="Stage for ${escapeHtml(lead.name)}" data-lead-stage="${escapeHtml(lead.id)}">${stageOptions(lead.stage)}</select></td><td>${escapeHtml(lead.interest || 'Not set')}</td><td class="crm-lead-value">${money(lead.budget)}</td><td>${escapeHtml(prettyDate(lead.followUp))}</td>`
      : `<td><div class="crm-lead-person"><span class="crm-lead-avatar">${escapeHtml(initials(lead.name))}</span><span><b>${escapeHtml(lead.name)}</b><small>${escapeHtml(lead.email || lead.type)}</small></span></div></td><td>${escapeHtml(lead.type)}</td><td><select class="crm-stage-select" aria-label="Stage for ${escapeHtml(lead.name)}" data-lead-stage="${escapeHtml(lead.id)}">${stageOptions(lead.stage)}</select></td><td>${escapeHtml(lead.interest || 'Not set')}</td><td class="crm-lead-value">${money(lead.budget)}</td><td>${escapeHtml(prettyDate(lead.followUp))}</td>`;
    return `<tr>${cols}</tr>`;
  }
  function eventBlock(event, compact = false) {
    return compact
      ? `<article class="crm-event"><time>${escapeHtml(event.time)}</time><i class="crm-event-line"></i><div class="crm-event-copy"><b>${escapeHtml(event.title)}</b><small>${escapeHtml(event.contact)} · ${escapeHtml(event.type)}</small><span class="crm-event-badge">${escapeHtml(event.type)}</span></div></article>`
      : `<article class="crm-calendar-event"><time>${escapeHtml(event.time)}</time><i></i><span><b>${escapeHtml(event.title)}</b><small>${escapeHtml(event.contact)} · ${escapeHtml(event.type)}</small></span><span class="crm-calendar-tag">${escapeHtml(event.type)}</span></article>`;
  }
  function taskRow(task) {
    return `<label class="crm-task ${task.done ? 'is-done' : ''}"><input type="checkbox" data-task-check="${escapeHtml(task.id)}"${task.done ? ' checked' : ''}><span class="crm-task-copy"><b>${escapeHtml(task.title)}</b><small>${escapeHtml(task.contact)} · ${escapeHtml(task.due)}</small></span><span class="crm-priority ${task.priority === 'Low' ? 'crm-priority-low' : ''}">${escapeHtml(task.priority)}</span></label>`;
  }
  function activityItem(item) {
    return `<article class="crm-activity-item"><span class="crm-activity-avatar">${escapeHtml(item.initials)}</span><div><p>${item.text}</p><small>${escapeHtml(item.when)}</small></div></article>`;
  }
  function renderAccounts() {
    const free = state.accounts.filter((account) => account.path === 'Direct onboarding');
    const paid = state.accounts.filter((account) => account.path === 'Self-serve purchase');
    document.querySelector('[data-admin-free-count]').textContent = `${free.length} approved account${free.length === 1 ? '' : 's'}`;
    document.querySelector('[data-admin-paid-count]').textContent = `${paid.length} active subscription${paid.length === 1 ? '' : 's'}`;
    document.querySelector('[data-access-table]').innerHTML = state.accounts.length ? state.accounts.map((account) => {
      const isPaid = account.path === 'Self-serve purchase';
      return `<tr><td><div class="crm-lead-person"><span class="crm-lead-avatar">${escapeHtml(initials(account.name))}</span><span><b>${escapeHtml(account.name)}</b><small>${escapeHtml(account.email)}</small></span></div></td><td class="crm-access-route">${escapeHtml(account.path)}<small>${isPaid ? 'Customer purchased online' : 'Approved and onboarded by you'}</small></td><td><span class="crm-access-status ${isPaid ? 'crm-access-status-paid' : ''}">${escapeHtml(account.status)}</span></td><td class="crm-lead-value">${escapeHtml(account.billing)}</td><td class="crm-source">${escapeHtml(account.approver)}${isPaid ? '' : ' · Super Admin'}</td></tr>`;
    }).join('') : '<tr><td colspan="5" class="crm-empty">No preview accounts yet.</td></tr>';
  }

  function render() {
    const activeLeads = state.leads.filter((lead) => lead.stage !== 'Closed');
    const pipelineStages = ['New', 'Contacted', 'Showing', 'Offer'];
    const totalBudget = activeLeads.reduce((sum, lead) => sum + (Number(lead.budget) || 0), 0);
    const openTasks = state.tasks.filter((task) => !task.done);
    document.querySelector('[data-lead-count]').textContent = String(activeLeads.length);
    document.querySelector('[data-task-count]').textContent = String(openTasks.length);
    document.querySelector('[data-metric-leads]').textContent = String(activeLeads.length);
    document.querySelector('[data-metric-followups]').textContent = String(state.tasks.filter((task) => !task.done && task.due.startsWith('Today')).length).padStart(2, '0');
    document.querySelector('[data-metric-showings]').textContent = String(state.events.filter((event) => event.type === 'Showing' && event.date >= dayKey(0) && event.date <= dayKey(6)).length).padStart(2, '0');
    document.querySelector('[data-metric-value]').textContent = totalBudget >= 1000000 ? `$${(totalBudget / 1000000).toFixed(2)}M` : money(totalBudget);
    document.querySelector('[data-pipeline-summary]').innerHTML = pipelineStages.map((stage) => `<div class="crm-pipeline-stage"><span><i class="crm-stage-dot ${stageDot(stage)}"></i>${stage}</span><strong>${state.leads.filter((lead) => lead.stage === stage).length}</strong></div>`).join('');

    const latestLeads = [...state.leads].sort((a, b) => (a.followUp || '').localeCompare(b.followUp || '')).slice(0, 5);
    document.querySelector('[data-overview-leads]').innerHTML = latestLeads.length ? latestLeads.map((lead) => leadRow(lead, true)).join('') : '<tr><td colspan="5" class="crm-empty">Add a lead to start your pipeline.</td></tr>';
    const todayEvents = state.events.filter((event) => event.date === dayKey(0)).sort((a, b) => a.time.localeCompare(b.time));
    document.querySelector('[data-overview-agenda]').innerHTML = `<div class="crm-agenda-day">${escapeHtml(prettyDate(dayKey(0), { month: 'long', day: 'numeric', year: 'numeric' }))}</div>${todayEvents.length ? todayEvents.map((event) => eventBlock(event, true)).join('') : '<p class="crm-event-empty">Nothing scheduled today. Add an event to plan your next step.</p>'}`;
    document.querySelector('[data-overview-tasks]').innerHTML = state.tasks.filter((task) => !task.done).slice(0, 4).map(taskRow).join('') || '<p class="crm-empty">You’re all caught up.</p>';
    document.querySelector('[data-overview-activity]').innerHTML = state.activity.slice(0, 4).map(activityItem).join('') || '<p class="crm-empty">Your recent updates will appear here.</p>';
    document.querySelector('[data-leads-table]').innerHTML = state.leads.length ? state.leads.map((lead) => leadRow(lead, false)).join('') : '<tr><td colspan="6" class="crm-empty">No leads yet. Add one to start your pipeline.</td></tr>';

    const days = Array.from({ length: 7 }, (_, index) => dayKey(index));
    document.querySelector('[data-week-label]').textContent = `${prettyDate(days[0])} – ${prettyDate(days[6], { month: 'short', day: 'numeric', year: 'numeric' })}`;
    document.querySelector('[data-calendar-list]').innerHTML = days.map((date) => {
      const events = state.events.filter((event) => event.date === date).sort((a, b) => a.time.localeCompare(b.time));
      return `<div class="crm-calendar-date"><div class="crm-date-box"><span>${escapeHtml(dayName(date).slice(0, 3))}</span><b>${new Date(`${date}T12:00:00`).getDate()}</b></div><div class="crm-calendar-events">${events.length ? events.map((event) => eventBlock(event)).join('') : '<div class="crm-event-empty">No events scheduled</div>'}</div></div>`;
    }).join('');

    const taskGroups = [
      ['To do', state.tasks.filter((task) => !task.done && task.due.startsWith('Today'))],
      ['Upcoming', state.tasks.filter((task) => !task.done && !task.due.startsWith('Today'))],
      ['Completed', state.tasks.filter((task) => task.done)]
    ];
    document.querySelector('[data-taskboard]').innerHTML = taskGroups.map(([title, tasks]) => `<section class="crm-task-column"><h3>${title}<span>${tasks.length}</span></h3>${tasks.length ? tasks.map((task) => `<article class="crm-task-card"><b>${escapeHtml(task.title)}</b><small>${escapeHtml(task.contact)} · ${escapeHtml(task.due)}</small>${task.done ? '<button type="button" data-task-undo="' + escapeHtml(task.id) + '">Reopen task</button>' : '<button type="button" data-task-done="' + escapeHtml(task.id) + '">Mark complete</button>'}</article>`).join('') : '<p class="crm-event-empty">No tasks in this list.</p>'}</section>`).join('');
    document.querySelector('[data-activity-list]').innerHTML = state.activity.map(activityItem).join('') || '<p class="crm-empty">Your team updates will appear here.</p>';
    const properties = [
      { icon: '⌂', state: 'Active · Showing', address: '18 Willow Lane', place: 'Eastside · 3 bed · 2 bath', price: 650000, lead: 'Jordan Lee' },
      { icon: '⌂', state: 'Offer submitted', address: '64 Cedar Street', place: 'Northside · Duplex · 2,180 sqft', price: 385000, lead: 'Riley Morgan' },
      { icon: '⌂', state: 'Seller consultation', address: '221 Parkview Drive', place: 'West End · 4 bed · 3 bath', price: 740000, lead: 'Avery Patel' }
    ];
    document.querySelector('[data-property-grid]').innerHTML = properties.map((property) => `<article class="crm-property-card"><div class="crm-property-art"><span>${escapeHtml(property.state)}</span>${property.icon}</div><div class="crm-property-body"><h3>${escapeHtml(property.address)}</h3><p>${escapeHtml(property.place)}</p><div class="crm-property-facts"><span><b>${money(property.price)}</b></span><span>Lead · ${escapeHtml(property.lead)}</span></div></div></article>`).join('');
    renderAccounts();
    const searchValue = (document.querySelector('[data-lead-search]')?.value || '').trim().toLowerCase();
    const filtered = state.leads.filter((lead) => [lead.name, lead.type, lead.email, lead.stage, lead.interest, lead.source].join(' ').toLowerCase().includes(searchValue));
    document.querySelector('[data-leads-table]').innerHTML = filtered.length ? filtered.map((lead) => leadRow(lead, false)).join('') : '<tr><td colspan="6" class="crm-empty">No leads match this search.</td></tr>';
    save();
  }

  function setView(view) {
    const selected = titleByView[view] ? view : 'overview';
    document.querySelectorAll('[data-view]').forEach((panel) => panel.classList.toggle('is-active', panel.dataset.view === selected));
    document.querySelectorAll('[data-view-button]').forEach((button) => {
      if (button.dataset.viewButton === selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    document.querySelector('[data-page-title]').textContent = titleByView[selected][0];
    document.querySelector('[data-page-subtitle]').textContent = titleByView[selected][1];
    document.querySelector('[data-current-section]').textContent = selected.toUpperCase();
    if (selected === 'leads') document.querySelector('[data-lead-search]').focus({ preventScroll: true });
  }
  function openModal(selector) {
    const modal = document.querySelector(selector);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    const field = modal.querySelector('input:not([type="hidden"]),select');
    if (field) field.focus();
  }
  function closeModal(modal) {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  const todayText = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());
  document.querySelector('[data-today]').textContent = todayText;
  document.querySelectorAll('[data-view-button]').forEach((button) => button.addEventListener('click', () => setView(button.dataset.viewButton)));
  document.querySelectorAll('[data-jump-view]').forEach((link) => link.addEventListener('click', (event) => { event.preventDefault(); setView(link.dataset.jumpView); window.scrollTo({ top: 0, behavior: 'smooth' }); }));
  document.querySelectorAll('[data-open-lead]').forEach((button) => button.addEventListener('click', () => openModal('[data-lead-modal]')));
  document.querySelectorAll('[data-open-event]').forEach((button) => button.addEventListener('click', () => {
    const dateInput = document.querySelector('[data-event-form] [name="date"]');
    dateInput.value = dayKey(0);
    openModal('[data-event-modal]');
  }));
  document.querySelector('[data-open-free-access]').addEventListener('click', () => openModal('[data-free-access-modal]'));
  document.querySelectorAll('[data-close-modal]').forEach((button) => button.addEventListener('click', () => closeModal(button.closest('.crm-modal-backdrop'))));
  document.querySelectorAll('.crm-modal-backdrop').forEach((backdrop) => backdrop.addEventListener('click', (event) => { if (event.target === backdrop) closeModal(backdrop); }));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') document.querySelectorAll('.crm-modal-backdrop.is-open').forEach(closeModal); });

  document.querySelector('[data-lead-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const lead = { id: `l${Date.now()}`, name: String(values.get('name')).trim(), type: String(values.get('type')), email: String(values.get('email')).trim(), stage: String(values.get('stage')), interest: String(values.get('interest')).trim() || 'Not set', budget: Number(values.get('budget')) || 0, followUp: String(values.get('followUp')) || '', source: 'Added in preview' };
    if (!lead.name) return;
    state.leads.unshift(lead);
    addActivity(`<b>Alex Jordan</b> added a new ${escapeHtml(lead.type.toLowerCase())} lead, <b>${escapeHtml(lead.name)}</b>.`);
    render();
    setView('leads');
    closeModal(document.querySelector('[data-lead-modal]'));
    form.reset();
    showToast(`${lead.name} added to your preview.`);
  });
  document.querySelector('[data-event-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const item = { id: `e${Date.now()}`, title: String(values.get('title')).trim(), contact: String(values.get('contact')).trim() || 'Team workspace', date: String(values.get('date')), time: String(values.get('time')), type: String(values.get('type')) };
    if (!item.title || !item.date || !item.time) return;
    state.events.push(item);
    addActivity(`<b>Alex Jordan</b> added <b>${escapeHtml(item.title)}</b> to the calendar.`);
    render();
    setView('calendar');
    closeModal(document.querySelector('[data-event-modal]'));
    form.reset();
    showToast('Calendar event added to your preview.');
  });
  document.querySelector('[data-free-access-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = String(values.get('name')).trim();
    const email = String(values.get('email')).trim();
    if (!name || !email) return;
    state.accounts.unshift({ id: `u${Date.now()}`, name, email, path: 'Direct onboarding', status: 'Free · Active', billing: 'No charge', approver: 'Waleed' });
    addActivity(`<b>Waleed</b> approved free CRM access for <b>${escapeHtml(name)}</b>.`);
    render();
    setView('admin');
    closeModal(document.querySelector('[data-free-access-modal]'));
    form.reset();
    showToast(`${name} is approved in this preview.`);
  });

  app.addEventListener('change', (event) => {
    const stageSelect = event.target.closest('[data-lead-stage]');
    if (stageSelect) {
      const lead = state.leads.find((item) => item.id === stageSelect.dataset.leadStage);
      if (!lead || lead.stage === stageSelect.value) return;
      const previous = lead.stage;
      lead.stage = stageSelect.value;
      addActivity(`<b>Alex Jordan</b> moved <b>${escapeHtml(lead.name)}</b> from ${escapeHtml(previous)} to ${escapeHtml(lead.stage)}.`);
      render();
      showToast(`${lead.name} moved to ${lead.stage}.`);
      return;
    }
    const taskCheck = event.target.closest('[data-task-check]');
    if (taskCheck) {
      const task = state.tasks.find((item) => item.id === taskCheck.dataset.taskCheck);
      if (!task) return;
      task.done = taskCheck.checked;
      addActivity(`<b>Alex Jordan</b> ${task.done ? 'completed' : 'reopened'} <b>${escapeHtml(task.title)}</b>.`);
      render();
      return;
    }
  });
  app.addEventListener('click', (event) => {
    const doneButton = event.target.closest('[data-task-done],[data-task-undo]');
    if (doneButton) {
      const id = doneButton.dataset.taskDone || doneButton.dataset.taskUndo;
      const task = state.tasks.find((item) => item.id === id);
      if (!task) return;
      task.done = !task.done;
      addActivity(`<b>Alex Jordan</b> ${task.done ? 'completed' : 'reopened'} <b>${escapeHtml(task.title)}</b>.`);
      render();
    }
  });
  document.querySelector('[data-lead-search]').addEventListener('input', () => {
    const value = document.querySelector('[data-lead-search]').value.trim().toLowerCase();
    const filtered = state.leads.filter((lead) => [lead.name, lead.type, lead.email, lead.stage, lead.interest, lead.source].join(' ').toLowerCase().includes(value));
    document.querySelector('[data-leads-table]').innerHTML = filtered.length ? filtered.map((lead) => leadRow(lead, false)).join('') : '<tr><td colspan="6" class="crm-empty">No leads match this search.</td></tr>';
  });
  document.querySelector('[data-task-reset]').addEventListener('click', () => {
    state.tasks.forEach((task) => { if (task.id !== 't7') task.done = false; });
    render();
    showToast('Demo tasks restored.');
  });
  document.querySelector('[data-properties-note]').addEventListener('click', () => showToast('Property sync will be part of the connected product version.'));

  render();
})();
