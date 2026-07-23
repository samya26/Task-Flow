'use strict';

const STORAGE_KEY = 'taskflow_data_v1';

const COLUMNS = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'todo', label: 'To Do' },
  { id: 'inprogress', label: 'In Progress' },
  { id: 'review', label: 'Review' },
  { id: 'completed', label: 'Completed' }
];

const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const QUOTES = [
  'Small steps every day add up to big progress.',
  'Progress, not perfection.',
  'Focus on one task at a time and the rest will follow.',
  'A clear board is a clear mind.',
  'Done is better than perfect.',
  'Every task you finish is momentum for the next.',
  'Consistency beats intensity.'
];

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoStr(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function formatDate(iso) {
  if (!iso) return 'No due date';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : String(str);
  return div.innerHTML;
}

function defaultState() {
  const p1 = uid();
  const p2 = uid();
  const now = Date.now();
  return {
    projects: [
      { id: p1, name: 'Website Redesign', createdAt: now - 86400000 * 6 },
      { id: p2, name: 'Mobile App Launch', createdAt: now - 86400000 * 3 }
    ],
    tasks: [
      {
        id: uid(), projectId: p1, title: 'Wireframe homepage', description: 'Rough layout for hero, features and footer sections.',
        priority: 'High', dueDate: todayStr(), estimatedHours: 4, labels: ['design'],
        checklist: [
          { id: uid(), text: 'Sketch hero section', done: true },
          { id: uid(), text: 'Sketch feature grid', done: false }
        ],
        notes: '', color: 'orange', avatarColor: 'a1', status: 'inprogress',
        createdAt: now - 86400000 * 2, completedAt: null
      },
      {
        id: uid(), projectId: p1, title: 'Set up design tokens', description: 'Color, spacing and type scale in the shared stylesheet.',
        priority: 'Medium', dueDate: daysAgoStr(-2), estimatedHours: 2, labels: ['design', 'setup'],
        checklist: [], notes: '', color: 'olive', avatarColor: 'a2', status: 'todo',
        createdAt: now - 86400000, completedAt: null
      },
      {
        id: uid(), projectId: p1, title: 'Cross-browser QA pass', description: 'Check layout on Chrome, Firefox, Safari.',
        priority: 'Low', dueDate: daysAgoStr(-6), estimatedHours: 3, labels: ['qa'],
        checklist: [], notes: '', color: 'default', avatarColor: 'a3', status: 'backlog',
        createdAt: now - 86400000 * 4, completedAt: null
      },
      {
        id: uid(), projectId: p1, title: 'Publish style guide', description: 'Document components for handoff.',
        priority: 'Medium', dueDate: daysAgoStr(1), estimatedHours: 2, labels: ['docs'],
        checklist: [{ id: uid(), text: 'Export tokens', done: true }], notes: '', color: 'sand', avatarColor: 'a4',
        status: 'completed', createdAt: now - 86400000 * 5, completedAt: now - 3600000
      },
      {
        id: uid(), projectId: p2, title: 'Draft app store listing', description: 'Write description, keywords and screenshots plan.',
        priority: 'Urgent', dueDate: todayStr(), estimatedHours: 3, labels: ['marketing'],
        checklist: [{ id: uid(), text: 'Write description', done: false }, { id: uid(), text: 'Pick screenshots', done: false }],
        notes: '', color: 'rose', avatarColor: 'a5', status: 'review', createdAt: now - 86400000 * 2, completedAt: null
      },
      {
        id: uid(), projectId: p2, title: 'Fix onboarding crash', description: 'Crash on step 3 for new Android devices.',
        priority: 'Urgent', dueDate: daysAgoStr(-1), estimatedHours: 5, labels: ['bug'],
        checklist: [], notes: '', color: 'charcoal', avatarColor: 'a1', status: 'inprogress',
        createdAt: now - 43200000, completedAt: null
      },
      {
        id: uid(), projectId: p2, title: 'Plan launch day checklist', description: 'Coordinate support, marketing and engineering.',
        priority: 'Medium', dueDate: daysAgoStr(-10), estimatedHours: 2, labels: [],
        checklist: [], notes: '', color: 'default', avatarColor: 'a2', status: 'backlog',
        createdAt: now - 86400000 * 3, completedAt: null
      }
    ],
    activity: [
      { text: 'Project "Mobile App Launch" created', time: now - 86400000 * 3 },
      { text: 'Task "Publish style guide" completed', time: now - 3600000 }
    ],
    settings: {
      userName: 'Alex',
      compactMode: false,
      defaultBoard: 'dashboard',
      defaultPriority: 'Medium',
      confirmBeforeDelete: true
    },
    ui: {
      activeProjectId: p1,
      boardSearch: '',
      filterPriority: '',
      filterLabel: '',
      filterStatus: '',
      sortBy: 'created'
    }
  };
}

function isValidState(obj) {
  return obj && Array.isArray(obj.projects) && Array.isArray(obj.tasks) &&
    obj.settings && typeof obj.settings === 'object';
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!isValidState(parsed)) return defaultState();
    parsed.activity = parsed.activity || [];
    parsed.ui = parsed.ui || {};
    parsed.ui.activeProjectId = parsed.ui.activeProjectId || (parsed.projects[0] && parsed.projects[0].id);
    parsed.ui.boardSearch = parsed.ui.boardSearch || '';
    parsed.ui.filterPriority = parsed.ui.filterPriority || '';
    parsed.ui.filterLabel = parsed.ui.filterLabel || '';
    parsed.ui.filterStatus = parsed.ui.filterStatus || '';
    parsed.ui.sortBy = parsed.ui.sortBy || 'created';
    return parsed;
  } catch (e) {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();
let currentScreen = state.settings.defaultBoard || 'dashboard';
let workingChecklist = [];
let confirmCallback = null;

function logActivity(text) {
  state.activity.unshift({ text, time: Date.now() });
  state.activity = state.activity.slice(0, 20);
}

function toast(message, type) {
  const stack = document.getElementById('toastStack');
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' toast-' + type : '');
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'all 200ms ease';
    setTimeout(() => el.remove(), 220);
  }, 2600);
}

/* ---------------- Screen switching ---------------- */

function switchScreen(name) {
  currentScreen = name;
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('is-active'));
  document.getElementById('screen-' + name).classList.add('is-active');
  document.querySelectorAll('.nav-item').forEach(btn => {
    const active = btn.dataset.screen === name;
    btn.classList.toggle('is-active', active);
    if (active) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
  });
  closeSidebarMobile();
  renderAll();
}

function closeSidebarMobile() {
  document.getElementById('sidebar').classList.remove('is-open');
  document.getElementById('sidebarOverlay').classList.remove('is-open');
  document.getElementById('mobileNavToggle').setAttribute('aria-expanded', 'false');
}

/* ---------------- Derived data helpers ---------------- */

function getProject(id) {
  return state.projects.find(p => p.id === id);
}

function getProjectTasks(projectId) {
  return state.tasks.filter(t => t.projectId === projectId);
}

function checklistPercent(checklist) {
  if (!checklist || checklist.length === 0) return 0;
  const done = checklist.filter(i => i.done).length;
  return Math.round((done / checklist.length) * 100);
}

function isOverdue(task) {
  return task.dueDate && task.dueDate < todayStr() && task.status !== 'completed';
}

function isDueToday(task) {
  return task.dueDate === todayStr();
}

/* ---------------- Rendering: Dashboard ---------------- */

function renderDashboard() {
  document.getElementById('dashboardUserName').textContent = state.settings.userName || 'Friend';
  document.getElementById('sidebarUserName').textContent = 'Hi, ' + (state.settings.userName || 'Friend');
  document.getElementById('headerAvatar').textContent = (state.settings.userName || 'TF').slice(0, 2).toUpperCase();

  const quoteIndex = new Date().getDate() % QUOTES.length;
  document.getElementById('motivationalQuote').textContent = QUOTES[quoteIndex];

  const today = todayStr();
  const dueToday = state.tasks.filter(t => t.dueDate === today && t.status !== 'completed').length;
  const completedToday = state.tasks.filter(t => t.status === 'completed' && t.completedAt &&
    new Date(t.completedAt).toISOString().slice(0, 10) === today).length;

  document.getElementById('statDueToday').textContent = dueToday;
  document.getElementById('statCompletedToday').textContent = completedToday;
  document.getElementById('statTotalProjects').textContent = state.projects.length;
  document.getElementById('statTotalTasks').textContent = state.tasks.length;

  renderWeeklyChart();
  renderQuickAddProjectOptions();
  renderUpcomingDeadlines();
  renderRecentActivity();
}

function renderWeeklyChart() {
  const container = document.getElementById('weeklyChart');
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const count = state.tasks.filter(t => t.completedAt &&
      new Date(t.completedAt).toISOString().slice(0, 10) === iso).length;
    days.push({ label: d.toLocaleDateString(undefined, { weekday: 'short' }), count });
  }
  const max = Math.max(1, ...days.map(d => d.count));
  container.innerHTML = days.map(d => `
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;">
      <div style="font-size:0.72rem;color:var(--muted);font-weight:700;">${d.count}</div>
      <div style="width:100%;background:var(--bg-alt);border-radius:6px 6px 0 0;height:150px;display:flex;align-items:flex-end;">
        <div style="width:100%;background:var(--orange);border-radius:6px 6px 0 0;height:${(d.count / max) * 100}%;min-height:${d.count ? '6px' : '0'};transition:height 200ms ease;"></div>
      </div>
      <div style="font-size:0.7rem;color:var(--muted);">${d.label}</div>
    </div>
  `).join('');
}

function renderQuickAddProjectOptions() {
  const select = document.getElementById('quickTaskProject');
  const prev = select.value;
  select.innerHTML = state.projects.map(p => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join('');
  if (state.projects.some(p => p.id === prev)) select.value = prev;
}

function renderUpcomingDeadlines() {
  const list = document.getElementById('upcomingDeadlines');
  const today = todayStr();
  const upcoming = state.tasks
    .filter(t => t.dueDate && t.dueDate >= today && t.status !== 'completed')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 6);

  if (upcoming.length === 0) {
    list.innerHTML = '<li class="empty-note">No upcoming deadlines. Enjoy the calm.</li>';
    return;
  }
  list.innerHTML = upcoming.map(t => {
    const proj = getProject(t.projectId);
    return `<li><span class="li-title">${escapeHtml(t.title)}</span><span class="li-meta">${escapeHtml(proj ? proj.name : '')} · ${formatDate(t.dueDate)}</span></li>`;
  }).join('');
}

function renderRecentActivity() {
  const list = document.getElementById('recentActivity');
  if (state.activity.length === 0) {
    list.innerHTML = '<li class="empty-note">No activity yet.</li>';
    return;
  }
  list.innerHTML = state.activity.slice(0, 8).map(a => {
    const time = new Date(a.time);
    const timeStr = time.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' · ' +
      time.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    return `<li><span class="li-title">${escapeHtml(a.text)}</span><span class="li-meta">${timeStr}</span></li>`;
  }).join('');
}

/* ---------------- Rendering: Boards ---------------- */

function renderProjectTabs() {
  const container = document.getElementById('projectTabs');
  if (state.projects.length === 0) {
    container.innerHTML = '<p class="empty-note">No projects yet. Create one to get started.</p>';
    return;
  }
  if (!getProject(state.ui.activeProjectId)) {
    state.ui.activeProjectId = state.projects[0].id;
  }
  container.innerHTML = state.projects.map(p => `
    <div class="project-tab ${p.id === state.ui.activeProjectId ? 'is-active' : ''}" data-project-id="${p.id}" role="tab" tabindex="0" aria-selected="${p.id === state.ui.activeProjectId}">
      <span class="tab-name">${escapeHtml(p.name)}</span>
      <button type="button" class="tab-menu-btn" data-action="rename" data-project-id="${p.id}" aria-label="Rename ${escapeHtml(p.name)}">&#9998;</button>
      <button type="button" class="tab-menu-btn" data-action="delete" data-project-id="${p.id}" aria-label="Delete ${escapeHtml(p.name)}">&times;</button>
    </div>
  `).join('');
}

function renderProjectStats() {
  const container = document.getElementById('projectStats');
  const projectId = state.ui.activeProjectId;
  const tasks = getProjectTasks(projectId);
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const inprogress = tasks.filter(t => t.status === 'inprogress' || t.status === 'review').length;
  const pending = tasks.filter(t => t.status === 'backlog' || t.status === 'todo').length;
  const overdue = tasks.filter(isOverdue).length;
  const pct = total ? Math.round((completed / total) * 100) : 0;

  const stats = [
    ['Total tasks', total],
    ['Completed', completed],
    ['In progress', inprogress],
    ['Pending', pending],
    ['Overdue', overdue],
    ['Completion', pct + '%']
  ];
  container.innerHTML = stats.map(([label, value]) => `
    <div class="mini-stat"><span class="mini-value">${value}</span><span class="mini-label">${label}</span></div>
  `).join('');
}

function populateLabelFilter() {
  const select = document.getElementById('filterLabel');
  const prev = select.value;
  const labels = new Set();
  getProjectTasks(state.ui.activeProjectId).forEach(t => (t.labels || []).forEach(l => labels.add(l)));
  select.innerHTML = '<option value="">All labels</option>' +
    Array.from(labels).sort().map(l => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('');
  if (labels.has(prev)) select.value = prev; else select.value = '';
}

function getFilteredSortedTasks() {
  const q = state.ui.boardSearch.trim().toLowerCase();
  let tasks = getProjectTasks(state.ui.activeProjectId);

  if (q) {
    tasks = tasks.filter(t => t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q));
  }
  if (state.ui.filterPriority) {
    tasks = tasks.filter(t => t.priority === state.ui.filterPriority);
  }
  if (state.ui.filterLabel) {
    tasks = tasks.filter(t => (t.labels || []).includes(state.ui.filterLabel));
  }
  if (state.ui.filterStatus === 'completed') {
    tasks = tasks.filter(t => t.status === 'completed');
  } else if (state.ui.filterStatus === 'overdue') {
    tasks = tasks.filter(isOverdue);
  } else if (state.ui.filterStatus === 'today') {
    tasks = tasks.filter(isDueToday);
  }

  const priorityRank = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
  const sortFns = {
    created: (a, b) => b.createdAt - a.createdAt,
    alpha: (a, b) => a.title.localeCompare(b.title),
    priority: (a, b) => priorityRank[a.priority] - priorityRank[b.priority],
    due: (a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999')
  };
  tasks = tasks.slice().sort(sortFns[state.ui.sortBy] || sortFns.created);
  return tasks;
}

function renderBoard() {
  const board = document.getElementById('board');
  if (!state.ui.activeProjectId) {
    board.innerHTML = '<p class="empty-note">Create a project to start building your board.</p>';
    return;
  }
  const tasks = getFilteredSortedTasks();

  board.innerHTML = COLUMNS.map(col => {
    const colTasks = tasks.filter(t => t.status === col.id);
    return `
    <div class="column" data-status="${col.id}">
      <div class="column-head">
        <span class="column-title">${col.label}</span>
        <span class="column-count">${colTasks.length}</span>
      </div>
      <div class="column-tasks" data-status="${col.id}">
        ${colTasks.length ? colTasks.map(renderTaskCard).join('') : '<div class="empty-column-note">No tasks here</div>'}
      </div>
    </div>`;
  }).join('');

  board.querySelectorAll('.column-tasks').forEach(el => {
    el.addEventListener('dragover', onColumnDragOver);
    el.addEventListener('dragleave', onColumnDragLeave);
    el.addEventListener('drop', onColumnDrop);
  });
  board.querySelectorAll('.task-card').forEach(el => {
    el.addEventListener('dragstart', onTaskDragStart);
    el.addEventListener('dragend', onTaskDragEnd);
    el.addEventListener('click', () => openTaskModal(el.dataset.taskId));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTaskModal(el.dataset.taskId); }
    });
  });
}

function renderTaskCard(task) {
  const pct = checklistPercent(task.checklist);
  const overdue = isOverdue(task);
  const labels = (task.labels || []).slice(0, 3).map(l => `<span class="label-badge">${escapeHtml(l)}</span>`).join('');
  return `
    <div class="task-card" draggable="true" tabindex="0" role="button" aria-label="Open task ${escapeHtml(task.title)}"
      data-task-id="${task.id}" data-color="${task.color}">
      <div class="task-card-head">
        <span class="task-title">${escapeHtml(task.title)}</span>
        <span class="task-avatar" data-a="${task.avatarColor}">${(task.avatarColor || 'a1').slice(1).toUpperCase()}</span>
      </div>
      ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
      <div class="task-tags">
        <span class="priority-badge priority-${task.priority.toLowerCase()}">${task.priority}</span>
        ${labels}
      </div>
      <div class="task-card-foot">
        <span class="task-due ${overdue ? 'is-overdue' : ''}">${overdue ? 'Overdue · ' : ''}${formatDate(task.dueDate)}</span>
        <span>${task.estimatedHours ? task.estimatedHours + 'h' : ''}</span>
      </div>
      ${task.checklist && task.checklist.length ? `<div class="mini-progress-track"><div class="mini-progress-fill" style="width:${pct}%"></div></div>` : ''}
    </div>`;
}

/* ---------------- Drag and drop ---------------- */

let draggedTaskId = null;

function onTaskDragStart(e) {
  draggedTaskId = e.currentTarget.dataset.taskId;
  e.currentTarget.classList.add('is-dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', draggedTaskId);
}

function onTaskDragEnd(e) {
  e.currentTarget.classList.remove('is-dragging');
  document.querySelectorAll('.column').forEach(c => c.classList.remove('is-dragover'));
}

function onColumnDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  e.currentTarget.closest('.column').classList.add('is-dragover');
}

function onColumnDragLeave(e) {
  e.currentTarget.closest('.column').classList.remove('is-dragover');
}

function onColumnDrop(e) {
  e.preventDefault();
  const column = e.currentTarget.closest('.column');
  column.classList.remove('is-dragover');
  const newStatus = e.currentTarget.dataset.status;
  const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
  const task = state.tasks.find(t => t.id === taskId);
  if (!task || task.status === newStatus) return;
  const oldStatus = task.status;
  task.status = newStatus;
  if (newStatus === 'completed' && oldStatus !== 'completed') {
    task.completedAt = Date.now();
  } else if (newStatus !== 'completed') {
    task.completedAt = null;
  }
  logActivity(`Moved "${task.title}" to ${COLUMNS.find(c => c.id === newStatus).label}`);
  saveState();
  renderAll();
  toast('Task moved to ' + COLUMNS.find(c => c.id === newStatus).label, 'success');
}

/* ---------------- Rendering: Analytics ---------------- */

function renderAnalytics() {
  const created7 = state.tasks.filter(t => t.createdAt >= Date.now() - 7 * 86400000).length;
  const completed7 = state.tasks.filter(t => t.completedAt && t.completedAt >= Date.now() - 7 * 86400000).length;
  const total = state.tasks.length;
  const completedTotal = state.tasks.filter(t => t.status === 'completed').length;
  const rate = total ? Math.round((completedTotal / total) * 100) : 0;

  document.getElementById('analyticsCreated').textContent = created7;
  document.getElementById('analyticsCompleted').textContent = completed7;
  document.getElementById('analyticsRate').textContent = rate + '%';

  renderAnalyticsBarChart();
  renderAnalyticsDonutChart();
  renderAnalyticsProjectChart();
}

function renderAnalyticsBarChart() {
  const container = document.getElementById('analyticsBarChart');
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const created = state.tasks.filter(t => new Date(t.createdAt).toISOString().slice(0, 10) === iso).length;
    const completed = state.tasks.filter(t => t.completedAt && new Date(t.completedAt).toISOString().slice(0, 10) === iso).length;
    days.push({ label: d.toLocaleDateString(undefined, { weekday: 'short' }), created, completed });
  }
  const max = Math.max(1, ...days.map(d => Math.max(d.created, d.completed)));
  container.innerHTML = days.map(d => `
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;">
      <div style="width:100%;height:150px;display:flex;align-items:flex-end;gap:3px;">
        <div title="Created: ${d.created}" style="flex:1;background:var(--orange);border-radius:4px 4px 0 0;height:${(d.created / max) * 100}%;min-height:${d.created ? '4px' : '0'};"></div>
        <div title="Completed: ${d.completed}" style="flex:1;background:var(--olive);border-radius:4px 4px 0 0;height:${(d.completed / max) * 100}%;min-height:${d.completed ? '4px' : '0'};"></div>
      </div>
      <div style="font-size:0.7rem;color:var(--muted);">${d.label}</div>
    </div>
  `).join('');
  container.insertAdjacentHTML('beforeend', `
    <div style="flex-basis:100%;display:flex;gap:16px;justify-content:center;margin-top:8px;font-size:0.75rem;color:var(--charcoal-soft);">
      <span><span style="display:inline-block;width:10px;height:10px;background:var(--orange);border-radius:2px;margin-right:5px;"></span>Created</span>
      <span><span style="display:inline-block;width:10px;height:10px;background:var(--olive);border-radius:2px;margin-right:5px;"></span>Completed</span>
    </div>
  `);
  container.style.flexWrap = 'wrap';
}

function renderAnalyticsDonutChart() {
  const container = document.getElementById('analyticsDonutChart');
  const counts = PRIORITIES.map(p => ({ label: p, count: state.tasks.filter(t => t.priority === p).length }));
  const total = counts.reduce((s, c) => s + c.count, 0);
  const colors = { Low: '#737c46', Medium: '#d99a3e', High: '#d9732c', Urgent: '#b3543f' };

  if (total === 0) {
    container.innerHTML = '<p class="empty-note">No tasks yet.</p>';
    return;
  }
  let acc = 0;
  const stops = counts.map(c => {
    const start = (acc / total) * 360;
    acc += c.count;
    const end = (acc / total) * 360;
    return `${colors[c.label]} ${start}deg ${end}deg`;
  }).join(', ');

  container.innerHTML = `
    <div style="display:flex;align-items:center;gap:24px;flex-wrap:wrap;justify-content:center;">
      <div style="width:150px;height:150px;border-radius:50%;background:conic-gradient(${stops});box-shadow: var(--shadow-sm);"></div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${counts.map(c => `
          <div style="display:flex;align-items:center;gap:8px;font-size:0.82rem;">
            <span style="width:11px;height:11px;border-radius:3px;background:${colors[c.label]};display:inline-block;"></span>
            ${c.label}: <strong>${c.count}</strong>
          </div>`).join('')}
      </div>
    </div>`;
}

function renderAnalyticsProjectChart() {
  const container = document.getElementById('analyticsProjectChart');
  if (state.projects.length === 0) {
    container.innerHTML = '<p class="empty-note">No projects yet.</p>';
    return;
  }
  const data = state.projects.map(p => ({ name: p.name, count: getProjectTasks(p.id).length }));
  const max = Math.max(1, ...data.map(d => d.count));
  container.innerHTML = `<div style="width:100%;display:flex;flex-direction:column;gap:12px;">` +
    data.map(d => `
      <div>
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--charcoal-soft);margin-bottom:4px;">
          <span>${escapeHtml(d.name)}</span><span>${d.count}</span>
        </div>
        <div style="background:var(--bg-alt);border-radius:999px;height:10px;overflow:hidden;">
          <div style="background:var(--orange);height:100%;width:${(d.count / max) * 100}%;border-radius:999px;"></div>
        </div>
      </div>
    `).join('') + `</div>`;
}

/* ---------------- Rendering: Settings ---------------- */

function renderSettings() {
  document.getElementById('settingUserName').value = state.settings.userName || '';
  document.getElementById('settingCompactMode').checked = !!state.settings.compactMode;
  document.getElementById('settingDefaultBoard').value = state.settings.defaultBoard || 'dashboard';
  document.getElementById('settingDefaultPriority').value = state.settings.defaultPriority || 'Medium';
  document.getElementById('settingConfirmDelete').checked = state.settings.confirmBeforeDelete !== false;
}

/* ---------------- Master render ---------------- */

function renderAll() {
  if (currentScreen === 'dashboard') renderDashboard();
  if (currentScreen === 'boards') {
    renderProjectTabs();
    renderProjectStats();
    populateLabelFilter();
    renderBoard();
  }
  if (currentScreen === 'analytics') renderAnalytics();
  if (currentScreen === 'settings') renderSettings();
  document.body.classList.toggle('compact', !!state.settings.compactMode);
}

/* ---------------- Task modal ---------------- */

function openTaskModal(taskId, presetStatus) {
  const overlay = document.getElementById('taskModalOverlay');
  const isEdit = !!taskId;
  document.getElementById('taskModalTitle').textContent = isEdit ? 'Edit task' : 'New task';
  document.getElementById('taskId').value = taskId || '';
  document.getElementById('taskDeleteBtn').style.display = isEdit ? 'inline-flex' : 'none';

  if (isEdit) {
    const task = state.tasks.find(t => t.id === taskId);
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDescription').value = task.description || '';
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskDueDate').value = task.dueDate || '';
    document.getElementById('taskEstimatedHours').value = task.estimatedHours || '';
    document.getElementById('taskStatus').value = task.status;
    document.getElementById('taskLabels').value = (task.labels || []).join(', ');
    document.getElementById('taskColor').value = task.color || 'default';
    document.getElementById('taskAvatarColor').value = task.avatarColor || 'a1';
    document.getElementById('taskNotes').value = task.notes || '';
    workingChecklist = (task.checklist || []).map(i => ({ ...i }));
  } else {
    document.getElementById('taskForm').reset();
    document.getElementById('taskPriority').value = state.settings.defaultPriority || 'Medium';
    document.getElementById('taskStatus').value = presetStatus || 'backlog';
    document.getElementById('taskColor').value = 'default';
    document.getElementById('taskAvatarColor').value = 'a1';
    workingChecklist = [];
  }
  renderChecklistUI();
  overlay.classList.add('is-open');
  document.getElementById('taskTitle').focus();
}

function closeTaskModal() {
  document.getElementById('taskModalOverlay').classList.remove('is-open');
}

function renderChecklistUI() {
  const list = document.getElementById('checklistItems');
  const pct = checklistPercent(workingChecklist);
  document.getElementById('checklistProgressLabel').textContent = pct + '%';
  document.getElementById('checklistProgressFill').style.width = pct + '%';

  if (workingChecklist.length === 0) {
    list.innerHTML = '<li class="empty-note">No checklist items yet.</li>';
    return;
  }
  list.innerHTML = workingChecklist.map(item => `
    <li class="checklist-item ${item.done ? 'is-done' : ''}" data-item-id="${item.id}">
      <input type="checkbox" ${item.done ? 'checked' : ''} data-item-id="${item.id}" aria-label="Mark ${escapeHtml(item.text)} complete">
      <span>${escapeHtml(item.text)}</span>
      <button type="button" data-item-id="${item.id}" aria-label="Remove ${escapeHtml(item.text)}">&times;</button>
    </li>
  `).join('');

  list.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const item = workingChecklist.find(i => i.id === cb.dataset.itemId);
      item.done = cb.checked;
      renderChecklistUI();
    });
  });
  list.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      workingChecklist = workingChecklist.filter(i => i.id !== btn.dataset.itemId);
      renderChecklistUI();
    });
  });
}

function addChecklistItem() {
  const input = document.getElementById('checklistNewItem');
  const text = input.value.trim();
  if (!text) return;
  workingChecklist.push({ id: uid(), text, done: false });
  input.value = '';
  renderChecklistUI();
  input.focus();
}

function saveTaskFromForm(e) {
  e.preventDefault();
  const id = document.getElementById('taskId').value;
  const title = document.getElementById('taskTitle').value.trim();
  if (!title) return;
  const labels = document.getElementById('taskLabels').value
    .split(',').map(s => s.trim()).filter(Boolean);
  const status = document.getElementById('taskStatus').value;

  const payload = {
    title,
    description: document.getElementById('taskDescription').value.trim(),
    priority: document.getElementById('taskPriority').value,
    dueDate: document.getElementById('taskDueDate').value,
    estimatedHours: parseFloat(document.getElementById('taskEstimatedHours').value) || 0,
    status,
    labels,
    color: document.getElementById('taskColor').value,
    avatarColor: document.getElementById('taskAvatarColor').value,
    notes: document.getElementById('taskNotes').value.trim(),
    checklist: workingChecklist
  };

  if (id) {
    const task = state.tasks.find(t => t.id === id);
    const wasCompleted = task.status === 'completed';
    Object.assign(task, payload);
    if (status === 'completed' && !wasCompleted) task.completedAt = Date.now();
    if (status !== 'completed') task.completedAt = null;
    logActivity(`Task "${title}" edited`);
    toast('Task edited', 'success');
  } else {
    const task = {
      id: uid(),
      projectId: state.ui.activeProjectId,
      createdAt: Date.now(),
      completedAt: status === 'completed' ? Date.now() : null,
      ...payload
    };
    state.tasks.push(task);
    logActivity(`Task "${title}" added`);
    toast('Task added', 'success');
  }
  saveState();
  closeTaskModal();
  renderAll();
}

function deleteTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  const doDelete = () => {
    state.tasks = state.tasks.filter(t => t.id !== id);
    logActivity(`Task "${task.title}" deleted`);
    saveState();
    closeTaskModal();
    renderAll();
    toast('Task deleted', 'danger');
  };
  if (state.settings.confirmBeforeDelete) {
    openConfirm(`Delete "${task.title}"? This cannot be undone.`, doDelete);
  } else {
    doDelete();
  }
}

/* ---------------- Project modal ---------------- */

function openProjectModal(projectId) {
  const overlay = document.getElementById('projectModalOverlay');
  document.getElementById('projectModalTitle').textContent = projectId ? 'Rename project' : 'New project';
  document.getElementById('projectId').value = projectId || '';
  document.getElementById('projectName').value = projectId ? getProject(projectId).name : '';
  overlay.classList.add('is-open');
  document.getElementById('projectName').focus();
}

function closeProjectModal() {
  document.getElementById('projectModalOverlay').classList.remove('is-open');
}

function saveProjectFromForm(e) {
  e.preventDefault();
  const id = document.getElementById('projectId').value;
  const name = document.getElementById('projectName').value.trim();
  if (!name) return;

  if (id) {
    const project = getProject(id);
    project.name = name;
    logActivity(`Project renamed to "${name}"`);
    toast('Settings saved', 'success');
  } else {
    const project = { id: uid(), name, createdAt: Date.now() };
    state.projects.push(project);
    state.ui.activeProjectId = project.id;
    logActivity(`Project "${name}" created`);
    toast('Project added', 'success');
  }
  saveState();
  closeProjectModal();
  renderAll();
}

function deleteProject(id) {
  const project = getProject(id);
  if (!project) return;
  const doDelete = () => {
    state.tasks = state.tasks.filter(t => t.projectId !== id);
    state.projects = state.projects.filter(p => p.id !== id);
    if (state.ui.activeProjectId === id) {
      state.ui.activeProjectId = state.projects.length ? state.projects[0].id : null;
    }
    logActivity(`Project "${project.name}" deleted`);
    saveState();
    renderAll();
    toast('Project deleted', 'danger');
  };
  if (state.settings.confirmBeforeDelete) {
    openConfirm(`Delete "${project.name}" and all its tasks? This cannot be undone.`, doDelete);
  } else {
    doDelete();
  }
}

/* ---------------- Confirm modal ---------------- */

function openConfirm(message, callback) {
  document.getElementById('confirmModalMessage').textContent = message;
  document.getElementById('confirmModalOverlay').classList.add('is-open');
  confirmCallback = callback;
  document.getElementById('confirmOkBtn').focus();
}

function closeConfirm() {
  document.getElementById('confirmModalOverlay').classList.remove('is-open');
  confirmCallback = null;
}

/* ---------------- Export / Import ---------------- */

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'taskflow-export-' + todayStr() + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast('Data exported', 'success');
}

function importData(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!isValidState(parsed)) {
        toast('Import failed: invalid file format', 'danger');
        return;
      }
      parsed.activity = parsed.activity || [];
      parsed.ui = parsed.ui || { activeProjectId: parsed.projects[0] && parsed.projects[0].id, boardSearch: '', filterPriority: '', filterLabel: '', filterStatus: '', sortBy: 'created' };
      state = parsed;
      saveState();
      currentScreen = 'dashboard';
      switchScreen('dashboard');
      toast('Data imported successfully', 'success');
    } catch (err) {
      toast('Import failed: could not parse file', 'danger');
    }
  };
  reader.readAsText(file);
}

/* ---------------- Global search ---------------- */

function performGlobalSearch(query) {
  const q = query.trim().toLowerCase();
  if (!q) return;
  let targetProject = state.projects.find(p => p.name.toLowerCase().includes(q));
  if (!targetProject) {
    const task = state.tasks.find(t => t.title.toLowerCase().includes(q));
    if (task) targetProject = getProject(task.projectId);
  }
  if (!targetProject) {
    toast('No matching tasks or projects found', 'danger');
    return;
  }
  state.ui.activeProjectId = targetProject.id;
  state.ui.boardSearch = q;
  switchScreen('boards');
  document.getElementById('boardSearch').value = q;
}

/* ---------------- Event wiring ---------------- */

function wireEvents() {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => switchScreen(btn.dataset.screen));
  });

  document.getElementById('mobileNavToggle').addEventListener('click', () => {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const open = !sidebar.classList.contains('is-open');
    sidebar.classList.toggle('is-open', open);
    overlay.classList.toggle('is-open', open);
    document.getElementById('mobileNavToggle').setAttribute('aria-expanded', String(open));
  });
  document.getElementById('sidebarOverlay').addEventListener('click', closeSidebarMobile);

  document.getElementById('globalSearch').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') performGlobalSearch(e.target.value);
  });

  document.getElementById('exportBtn').addEventListener('click', exportData);
  document.getElementById('importInput').addEventListener('change', (e) => {
    if (e.target.files[0]) importData(e.target.files[0]);
    e.target.value = '';
  });

  document.getElementById('quickAddTaskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('quickTaskTitle').value.trim();
    const projectId = document.getElementById('quickTaskProject').value;
    if (!title || !projectId) return;
    const task = {
      id: uid(), projectId, title, description: '', priority: state.settings.defaultPriority || 'Medium',
      dueDate: '', estimatedHours: 0, labels: [], checklist: [], notes: '', color: 'default', avatarColor: 'a1',
      status: 'backlog', createdAt: Date.now(), completedAt: null
    };
    state.tasks.push(task);
    logActivity(`Task "${title}" added`);
    saveState();
    document.getElementById('quickAddTaskForm').reset();
    renderAll();
    toast('Task added', 'success');
  });

  document.getElementById('quickAddProjectForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('quickProjectName').value.trim();
    if (!name) return;
    const project = { id: uid(), name, createdAt: Date.now() };
    state.projects.push(project);
    state.ui.activeProjectId = project.id;
    logActivity(`Project "${name}" created`);
    saveState();
    document.getElementById('quickAddProjectForm').reset();
    renderAll();
    toast('Project added', 'success');
  });

  document.getElementById('newProjectBtn').addEventListener('click', () => openProjectModal(null));
  document.getElementById('newTaskBtn').addEventListener('click', () => {
    if (!state.ui.activeProjectId) { toast('Create a project first', 'danger'); return; }
    openTaskModal(null);
  });

  document.getElementById('projectTabs').addEventListener('click', (e) => {
    const actionBtn = e.target.closest('.tab-menu-btn');
    if (actionBtn) {
      const projectId = actionBtn.dataset.projectId;
      if (actionBtn.dataset.action === 'rename') openProjectModal(projectId);
      if (actionBtn.dataset.action === 'delete') deleteProject(projectId);
      return;
    }
    const tab = e.target.closest('.project-tab');
    if (tab) {
      state.ui.activeProjectId = tab.dataset.projectId;
      renderAll();
    }
  });

  document.getElementById('boardSearch').addEventListener('input', (e) => {
    state.ui.boardSearch = e.target.value;
    saveState();
    renderBoard();
  });
  document.getElementById('filterPriority').addEventListener('change', (e) => {
    state.ui.filterPriority = e.target.value; saveState(); renderBoard();
  });
  document.getElementById('filterLabel').addEventListener('change', (e) => {
    state.ui.filterLabel = e.target.value; saveState(); renderBoard();
  });
  document.getElementById('filterStatus').addEventListener('change', (e) => {
    state.ui.filterStatus = e.target.value; saveState(); renderBoard();
  });
  document.getElementById('sortBy').addEventListener('change', (e) => {
    state.ui.sortBy = e.target.value; saveState(); renderBoard();
  });

  document.getElementById('taskForm').addEventListener('submit', saveTaskFromForm);
  document.getElementById('taskModalClose').addEventListener('click', closeTaskModal);
  document.getElementById('taskCancelBtn').addEventListener('click', closeTaskModal);
  document.getElementById('taskDeleteBtn').addEventListener('click', () => {
    const id = document.getElementById('taskId').value;
    if (id) deleteTask(id);
  });
  document.getElementById('checklistAddBtn').addEventListener('click', addChecklistItem);
  document.getElementById('checklistNewItem').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addChecklistItem(); }
  });

  document.getElementById('projectForm').addEventListener('submit', saveProjectFromForm);
  document.getElementById('projectModalClose').addEventListener('click', closeProjectModal);
  document.getElementById('projectCancelBtn').addEventListener('click', closeProjectModal);

  document.getElementById('confirmCancelBtn').addEventListener('click', closeConfirm);
  document.getElementById('confirmOkBtn').addEventListener('click', () => {
    const cb = confirmCallback;
    closeConfirm();
    if (cb) cb();
  });

  [taskModalOverlayEl(), projectModalOverlayEl(), confirmModalOverlayEl()].forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('is-open');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.is-open').forEach(o => o.classList.remove('is-open'));
    }
  });

  document.getElementById('settingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.settings.userName = document.getElementById('settingUserName').value.trim() || 'Friend';
    state.settings.compactMode = document.getElementById('settingCompactMode').checked;
    state.settings.defaultBoard = document.getElementById('settingDefaultBoard').value;
    state.settings.defaultPriority = document.getElementById('settingDefaultPriority').value;
    state.settings.confirmBeforeDelete = document.getElementById('settingConfirmDelete').checked;
    saveState();
    renderAll();
    toast('Settings saved', 'success');
  });

  document.getElementById('resetDataBtn').addEventListener('click', () => {
    openConfirm('Reset all data to defaults? This cannot be undone.', () => {
      localStorage.removeItem(STORAGE_KEY);
      state = defaultState();
      saveState();
      switchScreen('dashboard');
      toast('All data reset', 'success');
    });
  });
}

function taskModalOverlayEl() { return document.getElementById('taskModalOverlay'); }
function projectModalOverlayEl() { return document.getElementById('projectModalOverlay'); }
function confirmModalOverlayEl() { return document.getElementById('confirmModalOverlay'); }

/* ---------------- Init ---------------- */

function init() {
  wireEvents();
  switchScreen(currentScreen);
}

document.addEventListener('DOMContentLoaded', init);
