(() => {
  'use strict';
  const PWA_ENABLED = false;
  const LIMITS = Object.freeze({
    tasks: 10000,
    groups: 200,
    templates: 200,
    subtasks: 200,
    notes: 100000,
    noteCount: 1000,
    focusLog: 10000,
  });
  const $ = (s) => document.querySelector(s),
    esc = (s) =>
      String(s ?? '').replace(
        /[&<>"']/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
      ),
    uid = () =>
      globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2),
    dateKey = (d = new Date()) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
    parseDate = (s) => new Date(s + 'T12:00:00'),
    addDays = (s, n) => {
      let d = parseDate(s);
      d.setDate(d.getDate() + n);
      return dateKey(d);
    },
    today = () => dateKey(),
    weekStart = () => addDays(today(), -((new Date().getDay() + 6) % 7));
  const I = {
    menu: 'M4 6h16M4 12h16M4 18h16',
    calendar: 'M4 5h16v16H4zM4 9h16M8 3v4M16 3v4',
    inbox: 'M4 4h16l2 12v4H2v-4zM2 16h6l2 2h4l2-2h6',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    checkcircle: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM7 12l3 3 7-7',
    chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    focus: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 12h.01',
    note: 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5',
    settings:
      'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM10 2h4l1 3 3 1 3 2-1 4 1 4-3 2-3 1-1 3h-4l-1-3-3-1-3-2 1-4-1-4 3-2 3-1z',
    search: 'M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM16 16l5 5',
    moon: 'M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z',
    sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
    plus: 'M12 5v14M5 12h14',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    kanban: 'M3 4h5v16H3zM10 4h5v10h-5zM17 4h4v13h-4z',
    check: 'M5 12l5 5L19 7',
    more: 'M5 12h.01M12 12h.01M19 12h.01',
    edit: 'M4 20l4-1L20 7l-4-4L4 15zM14 5l4 4',
    trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    flag: 'M5 22V3h13l-2 5 2 5H5',
    repeat: 'M3 9a6 6 0 0 1 6-6h10l-3-3M19 3l-3 3M21 15a6 6 0 0 1-6 6H5l3 3M5 21l3-3',
    sub: 'M4 4v12h14M14 12l4 4-4 4',
    arrow: 'M5 12h14m-5-5 5 5-5 5',
    left: 'M15 5l-7 7 7 7',
    right: 'M9 5l7 7-7 7',
    close: 'M6 6l12 12M18 6L6 18',
    shield: 'M12 2l8 3v7c0 6-8 10-8 10S4 18 4 12V5zM8 12l3 3 5-6',
    folder: 'M3 6h7l2 3h9v12H3z',
    tag: 'M3 3h8l10 10-8 8L3 11zM7 7h.01',
    up: 'M12 20V4l-6 6m6-6 6 6',
    down: 'M12 4v16l-6-6m6 6 6-6',
    download: 'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',
    play: 'M7 4l14 8-14 8z',
    pause: 'M8 4v16M16 4v16',
    reset: 'M4 8a9 9 0 1 1-1 7M4 3v5h5',
    layout: 'M3 4h18v16H3zM15 4v16',
  };
  I.pin = 'M15 3l6 6-2 2-1-1-5 5v4l-2 1-7-7 1-2h4l5-5-1-1zM8 16l-5 5';
  const icon = (n) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[n] || I.more}"/></svg>`;
  const words = {
    today: ['Сегодня', 'Today'],
    all: ['Все задачи', 'All tasks'],
    upcoming: ['Предстоящие', 'Upcoming'],
    done: ['Выполненные', 'Completed'],
    timeline: ['Расписание', 'Timeline'],
    focus: ['Фокус', 'Focus'],
    stats: ['Статистика', 'Analytics'],
    notes: ['Заметки', 'Notes'],
    settings: ['Настройки', 'Settings'],
    templates: ['Шаблоны', 'Templates'],
    projects: ['Проекты', 'Projects'],
    categories: ['Категории', 'Categories'],
    workspace: ['Пространство', 'Workspace'],
    tools: ['Инструменты', 'Tools'],
    search: ['Найти задачу', 'Find a task'],
    add: ['Новая задача', 'New task'],
    title: ['Название задачи', 'Task name'],
    date: ['Дата', 'Date'],
    time: ['Время', 'Time'],
    priority: ['Приоритет', 'Priority'],
    project: ['Проект', 'Project'],
    category: ['Категория', 'Category'],
    repeat: ['Повтор', 'Repeat'],
    none: ['Нет', 'None'],
    low: ['Низкий', 'Low'],
    medium: ['Средний', 'Medium'],
    high: ['Высокий', 'High'],
    daily: ['Каждый день', 'Daily'],
    weekly: ['Каждую неделю', 'Weekly'],
    monthly: ['Каждый месяц', 'Monthly'],
    cancel: ['Отмена', 'Cancel'],
    save: ['Сохранить', 'Save'],
    active: ['Активные', 'Active'],
    allFilter: ['Все', 'All'],
    ready: ['Готовые', 'Done'],
    late: ['Просроченные', 'Overdue'],
    sortDate: ['По сроку', 'Due date'],
    sortPriority: ['По приоритету', 'Priority'],
    sortManual: ['Вручную', 'Manual'],
    list: ['Список', 'List'],
    cards: ['Карточки', 'Cards'],
    board: ['Доска', 'Board'],
    long: ['Длинные', 'Wide'],
    searchToggle: ['Поиск задач', 'Search tasks'],
    edit: ['Редактировать', 'Edit'],
    delete: ['Удалить', 'Delete'],
    undo: ['Отменить', 'Undo'],
    completed: ['Выполнено', 'Completed'],
    created: ['Задача создана', 'Task created'],
    deleted: ['Задача удалена', 'Task deleted'],
    restored: ['Задача восстановлена', 'Task restored'],
    storage: ['Сохранено локально', 'Saved locally'],
    storageError: [
      'Хранилище недоступно — изменения временные',
      'Storage unavailable — changes are temporary',
    ],
    noTasks: ['Здесь пока нет задач', 'No tasks here yet'],
    noMatch: ['Нет задач по выбранным условиям', 'No matching tasks'],
    dayGoal: ['Цель на день', 'Daily goal'],
    weekGoal: ['Цель на неделю', 'Weekly goal'],
    plan: ['План на сегодня', 'Today’s schedule'],
    seeAll: ['Расписание', 'Open timeline'],
    unscheduled: ['Без времени', 'Unscheduled'],
    subtasks: ['Подзадачи', 'Subtasks'],
    subAdd: ['Добавить подзадачу', 'Add subtask'],
    goalReached: ['Цель достигнута!', 'Goal reached!'],
    focusTitle: ['Одна задача за раз', 'One task at a time'],
    focusHint: [
      'Запишите одну задачу и уделите ей всё внимание.',
      'Write one task and give it your full attention.',
    ],
    start: ['Начать', 'Start'],
    pause: ['Пауза', 'Pause'],
    reset: ['Сбросить', 'Reset'],
    finish: ['Завершить задачу', 'Complete task'],
    fullscreen: ['Режим без отвлечений', 'Distraction-free mode'],
    exit: ['Выйти из фокуса', 'Exit focus mode'],
    noActive: ['Нет активных задач', 'No active tasks'],
    duration: ['Длительность, мин', 'Duration, min'],
    day: ['День', 'Day'],
    week: ['Неделя', 'Week'],
    total: ['Всего задач', 'Total tasks'],
    rate: ['Доля выполненных', 'Completion rate'],
    activity: ['Выполнено за 7 дней', 'Completed in 7 days'],
    notesHint: ['Мысли, ссылки, идеи…', 'Ideas, links, notes…'],
    appearance: ['Оформление', 'Appearance'],
    theme: ['Тема', 'Theme'],
    light: ['Светлая', 'Light'],
    dark: ['Тёмная', 'Dark'],
    system: ['Системная', 'System'],
    language: ['Язык', 'Language'],
    density: ['Плотность', 'Density'],
    compact: ['Компактная', 'Compact'],
    balanced: ['Обычная', 'Balanced'],
    comfort: ['Свободная', 'Comfortable'],
    accent: ['Акцент', 'Accent'],
    layout: ['Рабочая область', 'Workspace layout'],
    rail: ['Показывать боковые виджеты', 'Show side widgets'],
    motion: ['Анимации', 'Animations'],
    goals: ['Цели', 'Goals'],
    data: ['Данные', 'Data'],
    export: ['Экспорт JSON', 'Export JSON'],
    import: ['Импорт JSON', 'Import JSON'],
    removeDemo: ['Удалить примеры', 'Remove examples'],
    demo: ['Демо-данные', 'Sample tasks'],
    shortcuts: ['Горячие клавиши', 'Keyboard shortcuts'],
    newTemplate: ['Новый шаблон', 'New template'],
    templateName: ['Название шаблона', 'Template name'],
    templateUse: ['Использовать', 'Use'],
    templateSave: ['Сохранить как шаблон', 'Save as template'],
    noTemplate: [
      'Пока нет шаблонов. Сохраните задачу как шаблон.',
      'No templates yet. Save a task as a template.',
    ],
    newProject: ['Новый проект', 'New project'],
    newCategory: ['Новая категория', 'New category'],
    name: ['Название', 'Name'],
    moveUp: ['Выше', 'Move up'],
    moveDown: ['Ниже', 'Move down'],
    invalid: ['Проверьте введённые данные', 'Check your input'],
    imported: ['Данные импортированы', 'Data imported'],
    overwrite: ['Заменить текущие данные импортированными?', 'Replace current data with imported data?'],
    timeZone: ['Локальное время', 'Local time'],
    clear: ['Очистить', 'Clear'],
    noTime: ['Нет запланированных дел', 'No scheduled tasks'],
    dailyHint: ['задач выполнено сегодня', 'tasks completed today'],
    weeklyHint: ['задач выполнено за неделю', 'tasks completed this week'],
    mobileMenu: ['Меню', 'Menu'],
    noDate: ['Без даты', 'No date'],
    sort: ['Сортировка', 'Sort'],
    desc: ['Описание', 'Description'],
    confirmDelete: ['Удалить все примеры?', 'Remove sample tasks?'],
    sortGroup: ['Группировка', 'Grouping'],
    groupStatus: ['По статусу', 'By status'],
    groupProject: ['По проекту', 'By project'],
    groupCategory: ['По категории', 'By category'],
    groupDate: ['По дате', 'By date'],
    noProject: ['Без проекта', 'No project'],
    noCategory: ['Без категории', 'No category'],
    later: ['Позже', 'Later'],
    quick: ['Быстрые действия', 'Quick actions'],
    importError: ['Файл не подходит для импорта', 'Invalid import file'],
    dailyGoal: ['Дневная цель', 'Daily goal'],
    weeklyGoal: ['Недельная цель', 'Weekly goal'],
    deleteSub: ['Удалить подзадачу', 'Delete subtask'],
    addFromTemplate: ['Создать из шаблона', 'Create from template'],
    timerDone: ['Время фокуса завершено', 'Focus time finished'],
    font: ['Шрифт', 'Typeface'],
    systemFont: ['Системный', 'System'],
    roundFont: ['Мягкий', 'Rounded'],
    deleteList: ['Удалить раздел? Задачи сохранятся.', 'Delete section? Tasks will remain.'],
    focusMinutes: ['Минут фокуса', 'Focus minutes'],
    selectTask: ['Выбрать задачу', 'Choose a task'],
    todayOnly: ['Сегодня', 'Today'],
    timeSlot: ['Добавить задачу на это время', 'Add task at this time'],
    showDone: ['Показать выполненные', 'Show completed'],
    hideDone: ['Скрыть выполненные', 'Hide completed'],
  };
  let stored = true;
  const KEY = 'mrsho.daily.v3';
  function task(title, extra = {}) {
    return {
      id: uid(),
      title,
      description: '',
      date: '',
      time: '',
      priority: 'none',
      project: '',
      category: '',
      repeat: 'none',
      done: false,
      completedAt: null,
      subtasks: [],
      sample: false,
      ...extra,
    };
  }
  function defaults() {
    return {
      version: 14,
      tasks: [],
      projects: [],
      categories: [],
      templates: [],
      notes: [],
      focusLog: [],
      settings: {
        lang: 'ru',
        glass: 'prism',
        theme: 'light',
        density: 'balanced',
        accent: '#2858d8',
        rail: true,
        motion: true,
        collapsed: false,
        view: 'list',
        group: 'status',
        sort: 'date',
        dailyGoal: 3,
        weeklyGoal: 15,
        font: 'system',
        planStart: 9,
        planEnd: 19,
        sound: true,
        uiSound: true,
        glassQuality: 'auto',
      },
      focusSession: null,
    };
  }
  function normalizeFocusSession(x) {
    if (!x || typeof x !== 'object') return null;
    let duration = [5, 15, 25, 50].includes(x.duration) ? x.duration : 25;
    let remaining = Number.isInteger(x.remaining)
      ? Math.max(0, Math.min(duration * 60, x.remaining))
      : duration * 60;
    let end =
      Number.isFinite(x.end) && x.end > 0 && x.end <= Date.now() + duration * 60000 + 60000 ? x.end : null;
    return { duration, remaining, end, id: typeof x.id === 'string' ? x.id.slice(0, 100) : '' };
  }
  function validDate(v) {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || v < '1900-01-01' || v > '2199-12-31')
      return false;
    const d = parseDate(v);
    return Number.isFinite(d.getTime()) && dateKey(d) === v;
  }
  function normalizeState(raw) {
    const d = defaults(),
      o = raw && typeof raw === 'object' ? raw : {},
      str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : ''),
      one = (v, allowed, f) => (allowed.includes(v) ? v : f),
      integer = (v, min, max, f) => (Number.isInteger(v) && v >= min && v <= max ? v : f);
    const date = (v) => (validDate(v) ? v : '');
    const time = (v) => (typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '');
    const ids = new Set(),
      safeId = (v) => (typeof v === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(v) ? v : uid());
    const cleanList = (v) =>
      Array.isArray(v)
        ? [
            ...new Set(
              v
                .filter((x) => typeof x === 'string')
                .map((x) => x.trim().slice(0, 50))
                .filter(Boolean),
            ),
          ].slice(0, LIMITS.groups)
        : [];
    const cleanTask = (x) => {
      if (!x || typeof x !== 'object') return null;
      let title = str(x.title, 180).trim();
      if (!title) return null;
      let id = safeId(x.id);
      while (ids.has(id)) id = uid();
      ids.add(id);
      let completedAt = null;
      if (x.done === true && typeof x.completedAt === 'string') {
        let a = new Date(x.completedAt);
        if (Number.isFinite(a.getTime())) completedAt = a.toISOString();
      }
      return {
        id,
        title,
        description: str(x.description, 2000),
        date: date(x.date),
        time: time(x.time),
        priority: one(x.priority, ['none', 'low', 'medium', 'high'], 'none'),
        project: str(x.project, 50),
        category: str(x.category, 50),
        repeat: one(x.repeat, ['none', 'daily', 'weekly', 'monthly'], 'none'),
        done: x.done === true,
        completedAt,
        subtasks: Array.isArray(x.subtasks)
          ? x.subtasks
              .slice(0, LIMITS.subtasks)
              .filter((y) => y && typeof y.title === 'string' && y.title.trim())
              .map((y) => {
                let subId = safeId(y.id);
                while (ids.has(subId)) subId = uid();
                ids.add(subId);
                return { id: subId, title: str(y.title, 150).trim(), done: y.done === true };
              })
          : [],
        sample: false,
        ...(x.generatedEdited === true ? { generatedEdited: true } : {}),
        ...(Number.isInteger(x.repeatDay) && x.repeatDay >= 1 && x.repeatDay <= 31
          ? { repeatDay: x.repeatDay }
          : {}),
        ...(typeof x.generatedFingerprint === 'string' && x.generatedFingerprint.length <= 16
          ? { generatedFingerprint: x.generatedFingerprint }
          : {}),
        ...(typeof x.generatedFrom === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(x.generatedFrom)
          ? { generatedFrom: x.generatedFrom }
          : {}),
      };
    };
    const p = o.settings && typeof o.settings === 'object' ? o.settings : {};
    const settings = { ...d.settings };
    for (const [k, allowed] of Object.entries({
      lang: ['ru', 'en'],
      glass: ['prism', 'emerald'],
      theme: ['light', 'dark', 'system'],
      density: ['compact', 'balanced', 'comfort'],
      view: ['list', 'cards', 'long', 'board'],
      group: ['status', 'project', 'category', 'date'],
      sort: ['date', 'priority'],
      font: ['system', 'rounded'],
      glassQuality: ['auto', 'full', 'balanced', 'light'],
    }))
      settings[k] = one(p[k], allowed, settings[k]);
    for (const k of ['rail', 'motion', 'collapsed', 'sound', 'uiSound'])
      if (typeof p[k] === 'boolean') settings[k] = p[k];
    settings.view = 'list';
    settings.accent =
      typeof p.accent === 'string' && /^#[0-9a-f]{6}$/i.test(p.accent) ? p.accent : d.settings.accent;
    settings.dailyGoal = integer(p.dailyGoal, 1, 100, d.settings.dailyGoal);
    settings.weeklyGoal = integer(p.weeklyGoal, 1, 700, d.settings.weeklyGoal);
    settings.planStart = integer(p.planStart, 0, 23, 9);
    settings.planEnd = integer(p.planEnd, 0, 24, 19);
    if (settings.planStart > settings.planEnd) {
      settings.planStart = 9;
      settings.planEnd = 19;
    }
    return {
      version: 14,
      focusSession: normalizeFocusSession(o.focusSession),
      tasks: Array.isArray(o.tasks)
        ? o.tasks
            .slice(0, LIMITS.tasks)
            .filter((x) => !x?.sample)
            .map(cleanTask)
            .filter(Boolean)
        : [],
      projects: cleanList(o.projects),
      categories: cleanList(o.categories),
      templates: Array.isArray(o.templates)
        ? o.templates
            .slice(0, LIMITS.templates)
            .map((x) => {
              let y = cleanTask(x);
              return y ? { ...y, name: str(x.name, 180) || y.title } : null;
            })
            .filter(Boolean)
        : [],
      notes: normalizeNotes(o.notes),
      focusLog: Array.isArray(o.focusLog)
        ? o.focusLog
            .slice(-LIMITS.focusLog)
            .filter(
              (x) => x && date(x.date) && Number.isFinite(x.minutes) && x.minutes > 0 && x.minutes <= 1440,
            )
            .map((x) => ({
              date: date(x.date),
              minutes: x.minutes,
              task: str(x.task, 100),
              kind: x.kind === 'break' || (x.kind !== 'focus' && x.minutes === 15) ? 'break' : 'focus',
            }))
        : [],
      settings,
    };
  }
  let state,
    corruptRaw = null,
    externalChange = false,
    lastStored = null;
  try {
    const x = localStorage.getItem(KEY);
    lastStored = x;
    if (x !== null) {
      try {
        const raw = JSON.parse(x);
        if (
          !raw ||
          !Array.isArray(raw.tasks) ||
          exceedsStorageLimits(raw) ||
          raw.tasks.some(
            (t) => !t || typeof t.title !== 'string' || !t.title.trim() || t.title.length > 180,
          ) ||
          (raw.version >= 13 &&
            !validImport({ ...raw, tasks: raw.tasks.filter((t) => t?.sample !== true) }))
        )
          throw Error('Invalid or over-limit data');
        state = normalizeState(raw);
      } catch {
        corruptRaw = x;
        stored = false;
        state = normalizeState(defaults());
      }
    } else state = normalizeState(defaults());
  } catch {
    state = normalizeState(defaults());
    stored = false;
  }

  const t = (k) => words[k]?.[state.settings.lang === 'en' ? 1 : 0] || k,
    bi = (a, b) => (state.settings.lang === 'en' ? b : a);
  function updateStorageStatus() {
    const el = $('.storage');
    if (el && el.textContent !== t(stored ? 'storage' : 'storageError'))
      el.innerHTML = icon('shield') + esc(t(stored ? 'storage' : 'storageError'));
    document.querySelectorAll('[data-save-status]').forEach((n) => {
      const msg = t(stored ? 'storage' : 'storageError');
      if (n.textContent !== msg) n.textContent = msg;
    });
    const banner = $('#storage-warning');
    if (banner) {
      banner.hidden = stored;
      if (stored) return;
      banner.textContent = externalChange
        ? bi(
            'Другая вкладка открыта для записи или изменила данные. Экспортируйте несохранённые изменения, закройте другую вкладку и обновите страницу.',
            'Another tab is writing or has changed the data. Export unsaved edits, close the other tab and reload.',
          )
        : corruptRaw !== null
          ? bi(
              'Повреждённые данные сохранены. Скачайте их в настройках перед восстановлением.',
              'Damaged data preserved. Download it in Settings before recovery.',
            )
          : t('storageError');
    }
  }

  let page = 'today',
    searchOpen = false,
    filter = 'active',
    search = '',
    selectedGroup = '',
    editing = null,
    subOpen = new Set(),
    subDraft = new Set(),
    mobileOpen = false,
    timelineDate = today(),
    undo = null,
    toastTimer,
    focusId = '',
    focusDuration = 25,
    focusRemaining = 1500,
    focusEnd = null,
    focusOnly = false,
    modalKind = null,
    openMenu = null;
  const action = (a, label, ico, cls = 'icon', data = '') =>
    `<button type="button" class="${cls}" data-action="${a}" ${data} title="${esc(label)}" aria-label="${esc(label)}">${icon(ico)}</button>`;
  const textBtn = (a, label, cls = 'secondary', data = '') =>
    `<button type="button" class="${cls}" data-action="${a}" ${data}>${esc(label)}</button>`;
  const opt = (value, label, current) =>
    `<option value="${esc(value)}" ${value === current ? 'selected' : ''}>${esc(label)}</option>`;
  function formatDate(s) {
    if (!s) return t('noDate');
    if (s === today()) return t('today');
    if (s === addDays(today(), 1)) return bi('Завтра', 'Tomorrow');
    if (s === addDays(today(), -1)) return bi('Вчера', 'Yesterday');
    return parseDate(s).toLocaleDateString(state.settings.lang === 'en' ? 'en-GB' : 'ru-RU', {
      day: 'numeric',
      month: 'short',
      ...(s.slice(0, 4) !== today().slice(0, 4) ? { year: 'numeric' } : {}),
    });
  }
  const dateFormats = new Map();
  function localDate(d, kind) {
    const key = state.settings.lang + kind;
    if (!dateFormats.has(key))
      dateFormats.set(
        key,
        new Intl.DateTimeFormat(
          state.settings.lang === 'en' ? 'en-GB' : 'ru-RU',
          kind === 'long' ? { weekday: 'long', day: 'numeric', month: 'long' } : { [kind]: 'short' },
        ),
      );
    return dateFormats.get(key).format(d);
  }
  const longDate = (s) =>
    localDate(parseDate(s), 'long') + (s.slice(0, 4) === today().slice(0, 4) ? '' : ', ' + s.slice(0, 4));
  function doneDay() {
    return state.tasks.filter(
      (x) => x.done && x.completedAt && dateKey(new Date(x.completedAt)) === today(),
    ).length;
  }
  function doneWeek() {
    return state.tasks.filter(
      (x) =>
        x.done &&
        x.completedAt &&
        dateKey(new Date(x.completedAt)) >= weekStart() &&
        dateKey(new Date(x.completedAt)) <= today(),
    ).length;
  }
  function applyTheme() {
    const dark =
      state.settings.theme === 'dark' ||
      (state.settings.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.body.classList.toggle('dark', dark);
    document.body.classList.toggle('compact', state.settings.density === 'compact');
    document.body.classList.toggle('comfort', state.settings.density === 'comfort');
    document.body.classList.toggle('no-motion', !state.settings.motion);
    document.body.classList.toggle('focus-only', focusOnly && page === 'focus');
    document.documentElement.style.setProperty(
      '--accent',
      dark && state.settings.accent === '#2858d8' ? '#81a1ff' : state.settings.accent,
    );
    document.documentElement.style.setProperty(
      '--font',
      state.settings.font === 'rounded'
        ? 'ui-rounded,"Arial Rounded MT Bold",-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif'
        : '-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif',
    );
    document.documentElement.lang = state.settings.lang;
    document.title = bi(
      'MRSHO Daily — список задач, расписание и фокус',
      'MRSHO Daily — To-do list, schedule and focus',
    );
    document.body.style.colorScheme = dark ? 'dark' : 'light';
    {
      document.body.dataset.glass = state.settings.glass === 'emerald' ? 'emerald' : 'prism';
      document.body.dataset.screen = page;
      if (state.settings.accent === '#2858d8') {
        document.documentElement.style.setProperty(
          '--accent',
          state.settings.glass === 'emerald'
            ? document.body.classList.contains('dark')
              ? '#46c7b2'
              : '#137c69'
            : document.body.classList.contains('dark')
              ? '#75b8ff'
              : '#1762e7',
        );
      }
      document.querySelector('meta[name=theme-color]').content =
        state.settings.glass === 'emerald' ? '#b8e4da' : '#87add4';
    }
    {
      const b = document.body,
        custom = state.settings.accent !== '#2858d8';
      const hex = state.settings.accent;
      let rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      if (custom && rgb.every(Number.isFinite)) {
        const [r, g, bl] = rgb.map((x) => x / 255),
          max = Math.max(r, g, bl),
          min = Math.min(r, g, bl),
          d = max - min;
        let hue =
          d === 0
            ? 215
            : max === r
              ? 60 * (((g - bl) / d) % 6)
              : max === g
                ? 60 * ((bl - r) / d + 2)
                : 60 * ((r - g) / d + 4);
        hue = (hue + 360) % 360;
        const c = (h, s, l) => `hsl(${h} ${s}% ${l}%)`;
        for (const [k, v] of Object.entries({
          '--bg': c(hue, 32, dark ? 18 : 86),
          '--wave-a': c(hue, 56, dark ? 30 : 64),
          '--wave-b': c((hue + 18) % 360, 64, dark ? 39 : 83),
          '--wave-c': c((hue + 35) % 360, 43, dark ? 29 : 75),
          '--wave-d': c((hue + 325) % 360, 40, dark ? 27 : 90),
          '--surface': c(hue, 30, dark ? 22 : 93),
          '--accent': c(hue, 64, dark ? 75 : 37),
        }))
          b.style.setProperty(k, v);
      } else {
        for (let k of ['--bg', '--wave-a', '--wave-b', '--wave-c', '--wave-d', '--surface', '--accent'])
          b.style.removeProperty(k);
      }
      b.style.setProperty('--on-accent', dark ? '#122039' : '#ffffff');
    }
    {
      const b = document.body,
        d = dark;
      const palette = d
        ? {
            '--ink': '#f4f6fa',
            '--muted': '#c2cad6',
            '--surface': '#192536',
            '--glass': 'rgba(22,34,49,.82)',
            '--glass-edge': 'rgba(224,241,255,.22)',
            '--soft': '#293b50',
            '--line': '#405167',
            '--on-accent': '#ffffff',
          }
        : {
            '--ink': '#111827',
            '--muted': '#37475b',
            '--surface': '#f5f8fc',
            '--glass': 'rgba(247,251,255,.79)',
            '--glass-edge': 'rgba(255,255,255,.88)',
            '--soft': '#e4eaf2',
            '--line': '#bccbd9',
            '--on-accent': '#ffffff',
          };
      for (const [k, v] of Object.entries(palette)) b.style.setProperty(k, v);
      document.querySelector('meta[name=theme-color]').content = d ? '#192536' : '#f5f8fc';
    }
    {
      applyGlassQuality();
    }
  }
  function navButton(p, ico, number) {
    return `<button data-action="navigate" data-page="${p}" class="${page === p ? 'active' : ''}" ${page === p ? 'aria-current="page"' : ''}>${icon(ico)}<span>${t(p)}</span>${number == null ? '' : `<span class="count">${number}</span>`}</button>`;
  }
  function groupNav(type, values) {
    return values
      .map(
        (x) =>
          `<button data-action="section" data-type="${type}" data-value="${esc(x)}" ${page === type && selectedGroup === x ? 'aria-current="page"' : ''} class="${page === type && selectedGroup === x ? 'active' : ''}">${icon(type === 'project' ? 'folder' : 'tag')}<span>${esc(x)}</span><span class="count">${state.tasks.filter((y) => y[type] === x && !y.done).length}</span></button>`,
      )
      .join('');
  }
  function side() {
    let n = state.tasks.filter((x) => !x.done);
    return `<aside class="sidebar" id="sidebar"><div class="brand"><div class="logo brand-mark" aria-hidden="true">${brandMark()}</div><div><strong>MRSHO</strong><small>DAILY / 23</small></div></div><div class="side-label">${t('workspace')}</div><nav class="nav">${navButton('today', 'calendar', n.filter((x) => x.date && x.date <= today()).length)}${navButton('all', 'inbox', n.length)}${navButton('upcoming', 'clock', n.filter((x) => x.date > today()).length)}${navButton('done', 'checkcircle')}${navButton('timeline', 'list')}</nav><div class="side-label" style="display:flex;justify-content:space-between;align-items:center">${t('categories')}${action('new-category', t('newCategory'), 'plus', 'icon', 'style="width:26px;height:26px"')}</div><nav class="nav">${groupNav('category', state.categories)}</nav><div class="side-label">${t('tools')}</div><nav class="nav">${navButton('focus', 'focus')}${navButton('stats', 'chart')}${navButton('notes', 'note')}${navButton('templates', 'grid')}</nav><div class="side-foot"><div class="storage">${icon('shield')}${t(stored ? 'storage' : 'storageError')}</div></div></aside>`;
  }
  function title() {
    return ['project', 'category'].includes(page) ? selectedGroup : t(page);
  }

  function baseTasks() {
    let a = state.tasks;
    if (page === 'today')
      a = a.filter((x) =>
        x.done
          ? (x.completedAt && dateKey(new Date(x.completedAt)) === today()) || x.date === today()
          : x.date && x.date <= today(),
      );
    if (page === 'upcoming') a = a.filter((x) => !x.done && x.date > today());
    if (page === 'done') a = a.filter((x) => x.done);
    if (page === 'project' || page === 'category') a = a.filter((x) => x[page] === selectedGroup);
    return a;
  }
  function visibleTasks() {
    let a = baseTasks().filter((x) => filter === 'all' || (filter === 'done') === x.done);
    let q = search.trim().toLowerCase();
    if (q)
      a = a.filter((x) =>
        [x.title, x.description, x.project, x.category, ...x.subtasks.map((s) => s.title)]
          .join(' ')
          .toLowerCase()
          .includes(q),
      );
    if (state.settings.sort === 'priority') {
      const rank = { high: 0, medium: 1, low: 2, none: 3 };
      a.sort(
        (x, y) => rank[x.priority] - rank[y.priority] || (x.date || '9999').localeCompare(y.date || '9999'),
      );
    } else if (state.settings.sort === 'date')
      a.sort(
        (x, y) =>
          (x.date || '9999').localeCompare(y.date || '9999') ||
          (x.time || '99').localeCompare(y.time || '99'),
      );
    return a;
  }

  function taskRow(x) {
    const id = esc(x.id),
      meta = [
        x.date
          ? `<span class="${x.date < today() && !x.done ? 'late-text' : ''}">${icon('calendar')}${esc(formatDate(x.date))}${x.time ? ' · ' + esc(x.time) : ''}</span>`
          : x.time
            ? `<span>${icon('clock')}${esc(x.time)}</span>`
            : '',
        x.priority !== 'none'
          ? `<span class="priority-${esc(x.priority)}">${icon('flag')}${t(x.priority)}</span>`
          : '',
        x.project ? `<span>${icon('folder')}${esc(x.project)}</span>` : '',
        x.category ? `<span>${icon('tag')}${esc(x.category)}</span>` : '',
        x.repeat !== 'none' ? `<span>${icon('repeat')}${t(x.repeat)}</span>` : '',
        x.subtasks.length
          ? `<span>${icon('sub')}${x.subtasks.filter((s) => s.done).length}/${x.subtasks.length}</span>`
          : '',
      ]
        .filter(Boolean)
        .join('');
    let sub = subOpen.has(x.id)
      ? `<div class="subtasks">${x.subtasks.map((s) => `<div class="subtask ${s.done ? 'done-sub' : ''}"><input type="checkbox" aria-label="${esc(s.title)}" data-change="sub-toggle" data-id="${id}" data-sub="${esc(s.id)}" ${s.done ? 'checked' : ''}><span>${esc(s.title)}</span>${action('sub-delete', t('deleteSub'), 'close', 'icon', `data-id="${id}" data-sub="${esc(s.id)}"`)}</div>`).join('')}${subDraft.has(x.id) ? `<form data-form="sub" data-id="${id}" class="cluster sub-composer"><input name="title" aria-label="${t('subAdd')}" placeholder="${t('subAdd')}" required maxlength="150" autocomplete="off"><button class="icon" type="submit" aria-label="${t('subAdd')}">${icon('check')}</button><button type="button" class="icon" data-action="sub-cancel" data-id="${id}" aria-label="${t('cancel')}">${icon('close')}</button></form>` : `<button type="button" class="sub-add-button" data-action="sub-compose" data-id="${id}">${icon('plus')} ${t('subAdd')}</button>`}</div>`
      : '';
    return `<article class="task ${x.done ? 'done' : ''}" data-task="${id}" >${editing === x.id ? '' : action('toggle', x.done ? bi('Вернуть задачу', 'Reopen task') : t('completed'), 'check', 'check', `data-id="${id}" role="checkbox" aria-describedby="task-${id}" aria-checked="${x.done}"`).replace(icon('check'), `<span>${x.done ? icon('check') : ''}</span>`)}<div class="task-body" id="task-${id}">${editing === x.id ? `<form class="inline" data-form="edit" data-id="${id}">${taskFields(x, true)}<div class="cluster">${textBtn('cancel-edit', t('cancel'))}<button type="submit" class="primary">${t('save')}</button></div></form>` : `<button class="task-title" data-action="edit" data-id="${id}">${esc(x.title)}</button>${meta ? `<div class="meta">${meta}</div>` : ''}${sub}`}</div>${editing === x.id ? '' : `<div class="task-actions">${action('sub-open', t('subtasks'), 'sublist', 'icon', `data-id="${id}" aria-expanded="${subOpen.has(x.id)}"`)}${action('task-menu', t('quick'), 'more', 'icon', `data-id="${id}" aria-expanded="${openMenu === x.id}"`)}</div>`}${openMenu === x.id ? `<div class="task-pop" data-menu><button data-action="edit" data-id="${id}">${icon('edit')}${t('edit')}</button><button data-action="make-template" data-id="${id}">${icon('grid')}${t('templateSave')}</button><button data-action="focus-task" data-id="${id}" ${x.done ? 'disabled' : ''}>${icon('focus')}${t('focus')}</button><button data-action="delete" data-id="${id}" style="color:var(--danger)">${icon('trash')}${t('delete')}</button></div>` : ''}</article>`;
  }
  function groups(a) {
    if (state.settings.group === 'status') {
      return [
        [t('late'), a.filter((x) => !x.done && x.date && x.date < today()), 'late'],
        [t('active'), a.filter((x) => !x.done && (!x.date || x.date >= today())), ''],
        [t('done'), a.filter((x) => x.done), ''],
      ];
    }
    let map = new Map();
    for (let x of a) {
      let k = state.settings.group === 'date' ? x.date || '' : x[state.settings.group] || '';
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(x);
    }
    let entries = [...map];
    if (state.settings.group === 'date')
      entries.sort((a, b) => (a[0] || '9999').localeCompare(b[0] || '9999'));
    return entries.map(([k, v]) => [
      state.settings.group === 'date'
        ? formatDate(k)
        : k || t(state.settings.group === 'project' ? 'noProject' : 'noCategory'),
      v,
      '',
    ]);
  }
  function groupHeader(label, n, cls = '') {
    return `<div class="group-head ${cls}"><span>${esc(label)}</span><span>${n}</span><span class="line"></span></div>`;
  }
  function taskList(a) {
    const complete = !a.length && filter === 'active' && baseTasks().some((x) => x.done);
    if (!a.length && (filter === 'done' || page === 'done') && !search)
      return `<div class="empty done-empty"><div class="done-empty-inner"><div class="empty-symbol">${icon('checkcircle')}</div><h2>${bi('Здесь будут ваши достижения', 'Your achievements go here')}</h2><p>${bi('Выполните первую задачу. Даже маленький шаг приближает к цели.', 'Complete your first task. Every small step brings you closer to your goal.')}</p></div></div>`;
    if (!a.length)
      return `<div class="empty"><div class="empty-symbol">${icon('checkcircle')}</div><h2>${search ? t('noMatch') : filter === 'done' || page === 'done' ? bi('Пока ничего не выполнено', 'Nothing completed yet') : complete ? bi('Все дела выполнены', 'All caught up') : bi('Задач пока нет', 'No tasks yet')}</h2><p>${search ? bi('Попробуйте другой запрос.', 'Try another search.') : filter === 'done' || page === 'done' ? bi('Здесь появятся завершённые задачи.', 'Completed tasks will appear here.') : complete ? bi('Можно отдохнуть или запланировать следующее дело.', 'Take a break or plan your next task.') : bi('Добавьте первую задачу и спланируйте свой день.', 'Add your first task and start small.')}</p>${filter === 'done' || page === 'done' || search ? '' : `<button class="primary empty-add" data-action="add">${icon('plus')}${bi('Добавить задачу', 'Add task')}</button>`}</div>`;
    if (page === 'upcoming' && state.settings.group === 'status')
      return `<div class="task-group">${a.map(taskRow).join('')}</div>`;
    return `<div>${groups(a)
      .filter((g) => g[1].length)
      .map(
        ([label, arr, cls]) =>
          `${groupHeader(label, arr.length, cls)}<div class="task-group">${arr.map(taskRow).join('')}</div>`,
      )
      .join('')}</div>`;
  }
  function goalBlock(label, n, max, hint) {
    return `<div class="goal-line"><strong>${n}</strong><span class="muted">/ ${max}</span></div><div class="bar" role="progressbar" aria-label="${t(label)}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.min(n, max)}"><i style="width:${Math.min(100, (n / max) * 100)}%"></i></div><p class="panel-note">${t(hint)}</p>`;
  }

  function header(extra = '', progress = '') {
    return `<div class="header"><div class="heading-block"><div class="eyebrow">${esc(longDate(page === 'timeline' ? timelineDate : today()))}</div><div class="heading"><h1>${esc(title())}</h1>${progress}</div></div>${extra}</div>`;
  }
  function tasksScreen() {
    const values = page === 'done' ? ['done'] : ['all', 'active', 'done'],
      idx = Math.max(0, values.indexOf(filter));
    let a = baseTasks(),
      n = a.filter((x) => x.done).length,
      p = a.length ? Math.round((n / a.length) * 100) : 0;
    let prog = a.length
      ? `<div class="progress-chip" title="${p}% ${t('completed')}"><span class="ring" style="--pct:${p}%"></span><span>${n}/${a.length}</span></div>`
      : '';
    const toolbar =
      page === 'upcoming'
        ? `<div class="upcoming-count">${icon('calendar')} ${bi('Запланировано', 'Scheduled')} <b>${a.length}</b></div>`
        : `<div class="filters" style="--filter-count:${values.length};--filter-index:${idx}" data-filter-index="${idx}"><i class="filter-lens" aria-hidden="true"></i>${(page ===
          'done'
            ? [['done', 'ready']]
            : [
                ['all', 'allFilter'],
                ['active', 'active'],
                ['done', 'ready'],
              ]
          )
            .map(
              ([v, k]) =>
                `<button data-action="filter" data-value="${v}" class="${filter === v ? 'active' : ''}" aria-pressed="${filter === v}">${t(k)}</button>`,
            )
            .join('')}</div>`;
    return (
      header('', page === 'upcoming' ? '' : prog) +
      `<div class="work ${state.settings.rail && page === 'today' ? '' : 'wide'}"><section class="task-space"><div class="toolrow">${toolbar}<div class="cluster"><div class="picker-field sort-field" data-picker="sort"><input type="hidden" value="${esc(state.settings.sort)}"><button type="button" class="picker-line sort-trigger" data-picker-open aria-expanded="false" aria-label="${t('sort')}"><span class="picker-value"><span>${esc(pickerLabel('sort', state.settings.sort))}</span>${icon('down')}</span></button><div class="picker-menu" hidden></div></div></div></div>${searchOpen ? `<label class="search task-search">${icon('search')}<input id="search" type="search" placeholder="${t('search')}" value="${esc(search)}" aria-label="${t('search')}"></label>` : ''}<div id="task-list">${taskList(visibleTasks())}</div></section>${state.settings.rail && page === 'today' ? rail() : ''}</div>`
    );
  }

  function stats() {
    let n = state.tasks.filter((x) => x.done).length,
      total = state.tasks.length,
      days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6)),
      vals = days.map(
        (d) =>
          state.tasks.filter((x) => x.done && x.completedAt && dateKey(new Date(x.completedAt)) === d)
            .length,
      ),
      max = Math.max(1, ...vals);
    return (
      header() +
      `<div class="stats-grid">${[
        [t('total'), total],
        [t('completed'), n],
        [t('rate'), (total ? Math.round((n / total) * 100) : 0) + '%'],
      ]
        .map(
          ([l, v]) =>
            `<section class="panel"><p class="muted" style="font-size:12px">${l}</p><div class="stat-num">${v}</div></section>`,
        )
        .join(
          '',
        )}</div><section class="panel"><h2>${t('activity')}</h2><div class="chart">${days.map((d, i) => `<div class="chart-col"><div class="chart-track" title="${d}: ${vals[i]}"><i style="height:${(vals[i] / max) * 100}%"></i></div><span>${parseDate(d).toLocaleDateString(state.settings.lang === 'ru' ? 'ru-RU' : 'en-GB', { weekday: 'short' })} · ${vals[i]}</span></div>`).join('')}</div></section><div class="settings-grid" style="margin-top:16px"><section class="panel"><h3 class="center-goal"><button data-action="edit-goal">${t('dayGoal')} ${icon('edit')}</button></h3>${goalBlock('dayGoal', doneDay(), state.settings.dailyGoal, 'dailyHint')}</section><section class="panel"><h3 class="center-goal"><button data-action="edit-week-goal">${t('weekGoal')} ${icon('edit')}</button></h3>${goalBlock('weekGoal', doneWeek(), state.settings.weeklyGoal, 'weeklyHint')}</section><section class="panel"><h3>${t('focusMinutes')}</h3><div class="stat-num">${state.focusLog.reduce((n, x) => n + (x.kind === 'break' ? 0 : x.minutes), 0)}</div></section></div>`
    );
  }

  function timerText() {
    return `${String(Math.floor(focusRemaining / 60)).padStart(2, '0')}:${String(focusRemaining % 60).padStart(2, '0')}`;
  }
  function settingSelect(k, label, values) {
    return `<label class="field">${t(label)}<select data-setting="${k}">${values.map(([v, l]) => opt(v, t(l), String(state.settings[k]))).join('')}</select></label>`;
  }
  function settingsMarkup() {
    return (
      header() +
      `<div class="settings-grid"><section class="panel"><h2>${t('appearance')}</h2><label class="field">${bi('Интенсивность стекла', 'Glass intensity')}<select data-setting="glassQuality">${opt('auto', bi('Автоматически', 'Automatic'), state.settings.glassQuality)}${opt('full', bi('Полная', 'Full'), state.settings.glassQuality)}${opt('balanced', bi('Сбалансированная', 'Balanced'), state.settings.glassQuality)}${opt('light', bi('Облегчённая', 'Light'), state.settings.glassQuality)}</select><small id="glass-quality-status" class="muted" aria-live="polite"></small></label><label class="switch-row">${bi('Звуки интерфейса', 'Interface sounds')}<input type="checkbox" data-setting="uiSound" ${state.settings.uiSound ? 'checked' : ''}></label><label class="switch-row">${bi('Звуки таймера', 'Timer sounds')}<input type="checkbox" data-setting="sound" ${state.settings.sound ? 'checked' : ''}></label><div class="skin-choices">${[
        ['prism', 'Prism Glass'],
        ['emerald', 'Emerald Glass'],
      ]
        .map(
          ([v, l]) =>
            `<button class="skin-choice ${state.settings.glass === v ? 'active' : ''}" data-action="glass-skin" data-value="${v}" aria-pressed="${state.settings.glass === v}"><span>${l}</span></button>`,
        )
        .join('')}</div>${settingSelect('theme', 'theme', [
        ['system', 'system'],
        ['light', 'light'],
        ['dark', 'dark'],
      ])}${settingSelect('density', 'density', [
        ['compact', 'compact'],
        ['balanced', 'balanced'],
        ['comfort', 'comfort'],
      ])}${settingSelect('font', 'font', [
        ['system', 'systemFont'],
        ['rounded', 'roundFont'],
      ])}<div class="field">${t('accent')}<span class="swatches">${['#2858d8', '#176f8a', '#4656b5', '#386c50', '#89552b'].map((c) => `<button class="swatch ${state.settings.accent === c ? 'active' : ''}" data-action="accent" data-value="${c}" style="--sw:${c}" aria-label="${c}" aria-pressed="${state.settings.accent === c}"></button>`).join('')}</span></div><label class="switch-row">${t('motion')}<input type="checkbox" data-setting="motion" ${state.settings.motion ? 'checked' : ''}></label><label class="field">${t('language')}<select data-setting="lang">${opt('ru', 'Русский', state.settings.lang)}${opt('en', 'English', state.settings.lang)}</select></label></section><section class="panel"><h2>${t('data')}</h2><p class="muted" style="font-size:12px;line-height:1.55;margin-bottom:12px">${bi('Данные находятся в этом браузере, без облачной синхронизации. Экспортируйте резервную копию перед очисткой браузера. Не храните пароли и секреты.', 'Data stays in this browser without cloud sync. Export a backup before clearing browser data. Do not store passwords or secrets.')}</p>${textBtn('export', t('export'))}${textBtn('import', t('import'))}<input type="file" id="import-file" accept="application/json,.json" hidden><p data-save-status class="muted" style="font-size:12px">${t(stored ? 'storage' : 'storageError')}</p></section><section class="panel"><h2>${t('categories')}</h2>${state.categories.map((v) => `<div class="template-row"><span>${esc(v)}</span>${action('delete-section', t('delete'), 'trash', 'icon', `data-type="category" data-value="${esc(v)}"`)}</div>`).join('')}${textBtn('new-category', t('newCategory'))}</section><section class="panel"><h2>${t('shortcuts')}</h2><div class="switch-row"><span>${t('add')}</span><kbd>Alt + N</kbd></div><div class="switch-row"><span>${t('cancel')}</span><kbd>Esc</kbd></div></section>${corruptRaw !== null ? `<section class="panel"><h2>${bi('Восстановление данных', 'Data recovery')}</h2><p class="muted">${bi('Исходные данные не перезаписаны. Сначала скачайте копию.', 'Original data has not been overwritten. Download a copy first.')}</p><div class="cluster">${textBtn('export-corrupt', bi('Скачать исходные данные', 'Download original data'))}${textBtn('recover-storage', bi('Заменить текущими', 'Replace with current data'))}</div></section>` : ''}</div>`
    );
  }
  function templates() {
    return (
      header(textBtn('new-template', t('newTemplate'), 'primary')) +
      `<section class="panel">${state.templates.length ? state.templates.map((x) => `<div class="template-row"><span>${esc(x.name || x.title)}</span><div class="cluster">${textBtn('use-template', t('templateUse'), 'secondary', `data-id="${esc(x.id)}"`)}${action('delete-template', t('delete'), 'trash', 'icon', `data-id="${esc(x.id)}"`)}</div></div>`).join('') : `<p class="muted">${t('noTemplate')}</p>`}</section>`
    );
  }
  // Notes use the same local transaction as tasks, including backup and restore.
  function validNotes(value) {
    if (value === undefined || typeof value === 'string') return !value || value.length <= LIMITS.notes;
    if (!Array.isArray(value) || value.length > LIMITS.noteCount) return false;
    const ids = new Set();
    return value.every((n) => {
      if (!n || typeof n.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(n.id) || ids.has(n.id))
        return false;
      ids.add(n.id);
      return (
        typeof n.title === 'string' &&
        n.title.length <= 160 &&
        typeof n.body === 'string' &&
        n.body.length <= LIMITS.notes &&
        typeof n.pinned === 'boolean' &&
        Number.isSafeInteger(n.updated) &&
        n.updated >= 0 &&
        n.updated <= 8640000000000000
      );
    });
  }
  function newNote(body = '') {
    return { id: uid(), title: '', body, pinned: false, updated: Date.now() };
  }
  function normalizeNotes(value) {
    if (typeof value === 'string') return value.length ? [newNote(value)] : [];
    return (value || []).map(({ id, title, body, pinned, updated }) => ({
      id,
      title,
      body,
      pinned,
      updated,
    }));
  }
  let noteId = null,
    noteQuery = '',
    noteEditing = false,
    noteDirty = false,
    noteDelay = 0,
    deletedNote = null;
  const noteById = () => state.notes.find((n) => n.id === noteId);
  const noteName = (n) =>
    n.title.trim() || n.body.trim().split('\n', 1)[0].slice(0, 70) || bi('Без названия', 'Untitled');
  const noteTime = (n) =>
    new Date(n.updated).toLocaleString(state.settings.lang === 'ru' ? 'ru-RU' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  const notePresent = (n) => !!(n && (n.title.trim() || n.body.trim()));
  function orderedNotes() {
    return [...state.notes].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updated - a.updated);
  }
  function noteRows() {
    const q = noteQuery.trim().toLowerCase();
    const rows = orderedNotes().filter(
      (n) => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q),
    );
    if (!rows.length)
      return `<p class="note-hint">${q ? bi('Ничего не найдено', 'No results') : bi('Здесь появятся ваши заметки', 'Your notes will appear here')}</p>`;
    return rows
      .map(
        (
          n,
        ) => `<button class="note-row" data-action="note-open" data-id="${esc(n.id)}" aria-pressed="${n.id === noteId}">
      <strong>${n.pinned ? icon('pin') : ''}${esc(noteName(n))}</strong>
      <span>${esc(n.body.trim().slice(0, 110) || bi('Без текста', 'No text'))}</span>
      <small>${esc(noteTime(n))}${n.pinned ? ' · ' + bi('Закреплено', 'Pinned') : ''}</small>
    </button>`,
      )
      .join('');
  }
  function noteStatus(n) {
    if (!stored) return t('storageError');
    if (noteDirty) return bi('Сохранение…', 'Saving…');
    return n
      ? bi('Сохранено', 'Saved') + ' · ' + noteTime(n)
      : bi('Автосохранение включено', 'Autosave on');
  }
  function notesScreen() {
    if (noteId === null || (noteId && !noteById())) noteId = orderedNotes()[0]?.id || '';
    const n = noteById(),
      heading = bi('Название заметки', 'Note title');
    const pin = n?.pinned ? bi('Открепить', 'Unpin') : bi('Закрепить', 'Pin');
    const disabled = n ? '' : 'disabled';
    return (
      header() +
      `<div class="notebook ${noteEditing ? 'editing-note' : ''}">
      <section class="panel note-library" aria-label="${bi('Список заметок', 'Notes list')}">
        <button type="button" class="primary note-new" data-action="note-new">${icon('plus')} ${bi('Новая заметка', 'New note')}</button>
        <label class="note-find">${icon('search')}<input type="search" id="note-query" value="${esc(noteQuery)}" placeholder="${bi('Поиск по заметкам', 'Search notes')}" aria-label="${bi('Поиск по заметкам', 'Search notes')}"></label>
        <div id="note-rows">${noteRows()}</div>
      </section>
      <section class="panel note-editor" aria-label="${bi('Редактор заметки', 'Note editor')}">
        <div class="note-tools">
          ${action('note-back', bi('К списку', 'Back to notes'), 'left', 'icon note-back')}
          ${action('note-pin', pin, 'pin', 'icon', `aria-pressed="${!!n?.pinned}" ${disabled}`)}
          ${action('note-download', bi('Скачать TXT', 'Download TXT'), 'download', 'icon', disabled)}
          ${action('note-delete', bi('Удалить заметку', 'Delete note'), 'trash', 'icon', disabled)}
          <button type="button" class="primary" data-action="note-save" ${notePresent(n) ? '' : 'disabled'}>${t('save')}</button>
        </div>
        <input id="note-title" maxlength="160" placeholder="${heading}" aria-label="${heading}" value="${esc(n?.title || '')}">
        <textarea id="notes" maxlength="${LIMITS.notes}" aria-label="${bi('Текст заметки', 'Note text')}" placeholder="${t('notesHint')}">\n${esc(n?.body || '')}</textarea>
        <footer class="note-footer"><span id="note-state" role="status">${esc(noteStatus(n))}</span><span id="note-count">${n?.body.length || 0} / ${LIMITS.notes}</span></footer>
      </section></div>`
    );
  }
  function syncNotes() {
    if (page !== 'notes' || !$('#note-rows')) return;
    const n = noteById(),
      rows = $('#note-rows'),
      top = rows.scrollTop;
    rows.innerHTML = noteRows();
    rows.scrollTop = top;
    $('#note-state').textContent = noteStatus(n);
    $('#note-count').textContent = `${n?.body.length || 0} / ${LIMITS.notes}`;
    for (const btn of document.querySelectorAll('.note-tools [data-action]:not(.note-back)'))
      btn.disabled = btn.dataset.action === 'note-save' ? !notePresent(n) : !n;
  }
  function flushNotes(force = false) {
    clearTimeout(noteDelay);
    if (!noteDirty && !force) return stored;
    noteDirty = false;
    const ok = persist();
    syncNotes();
    return ok;
  }
  function editNote() {
    let n = noteById();
    const title = $('#note-title').value,
      body = $('#notes').value;
    if (!n) {
      if (!title.trim() && !body.trim()) return;
      if (!canAdd(state.notes, LIMITS.noteCount)) return;
      n = newNote();
      noteId = n.id;
      state.notes.unshift(n);
    }
    Object.assign(n, { title, body, updated: Date.now() });
    noteDirty = true;
    clearTimeout(noteDelay);
    $('#note-state').textContent = noteStatus(n);
    $('#note-count').textContent = `${body.length} / ${LIMITS.notes}`;
    for (const btn of document.querySelectorAll('.note-tools [data-action]:not(.note-back)'))
      btn.disabled = btn.dataset.action === 'note-save' ? !notePresent(n) : false;
    noteDelay = setTimeout(flushNotes, 350);
  }
  function noteAction(a, id) {
    const n = noteById();
    if (a === 'note-save') {
      if (!notePresent(n)) return;
      if (flushNotes(true)) {
        playCue('save');
        $('#note-state').textContent = bi('Заметка сохранена', 'Note saved') + ' ✓';
      } else notify(t('storageError'));
      return;
    }
    flushNotes();
    switch (a) {
      case 'note-new':
        if (!canAdd(state.notes, LIMITS.noteCount)) return;
        noteId = '';
        noteEditing = true;
        noteQuery = '';
        clearToast();
        playCue('open');
        break;
      case 'note-open':
        noteId = id;
        noteEditing = true;
        playCue('tap');
        break;
      case 'note-back':
        noteEditing = false;
        playCue('tap');
        break;
      case 'note-pin':
        if (!n) return;
        n.pinned = !n.pinned;
        persist();
        playCue('tap');
        break;
      case 'note-download': {
        if (!n) return;
        const text = [n.title, n.body].filter(Boolean).join('\n\n');
        const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download =
          (noteName(n)
            .replace(/[\\/:*?"<>|\x00-\x1f]/g, '-')
            .slice(0, 54) || 'MRSHO') + '.txt';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        return;
      }
      case 'note-delete':
        if (!n) return;
        deletedNote = n;
        state.notes = state.notes.filter((x) => x.id !== n.id);
        noteId = null;
        noteEditing = false;
        persist();
        playCue('remove');
        notify(bi('Заметка удалена', 'Note deleted'), 'note-undo');
        break;
      case 'note-undo':
        if (!deletedNote || !canAdd(state.notes, LIMITS.noteCount)) return;
        state.notes.unshift(deletedNote);
        noteId = deletedNote.id;
        deletedNote = null;
        noteQuery = '';
        noteEditing = true;
        persist();
        clearToast();
        playCue('restore');
        break;
      default:
        return;
    }
    const top = $('#note-rows')?.scrollTop || 0;
    render();
    if (a === 'note-open' || a === 'note-back' || a === 'note-delete') $('#note-rows').scrollTop = top;
    if (a === 'note-new') $('#note-title')?.focus({ preventScroll: true });
    if (a === 'note-open' || a === 'note-new' || a === 'note-back') {
      if (innerWidth <= 920) window.scrollTo(0, 0);
      enter($(a === 'note-back' ? '.note-library' : '.note-editor'), 0, 5, 205);
    }
  }
  document.addEventListener('keydown', (e) => {
    if (page !== 'notes' || modalKind || mobileOpen || e.isComposing) return;
    if ((e.metaKey || e.ctrlKey) && e.code === 'KeyS') {
      e.preventDefault();
      noteAction('note-save');
    } else if (e.key === 'Escape' && noteEditing && innerWidth <= 920 && !e.target.matches('#note-query')) {
      e.preventDefault();
      noteAction('note-back');
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flushNotes();
  });

  const afterRender = [];
  function render({ keepSearch = false } = {}) {
    flushNotes();
    ribbonObserver?.disconnect();
    ribbonObserver = null;
    const previousScroll = $('.sidebar')?.scrollTop || 0;
    const previousFocus = document.activeElement,
      key = previousFocus?.dataset?.action,
      id = previousFocus?.dataset?.id;
    const wasSearch = keepSearch && document.activeElement?.id === 'search',
      pos = wasSearch ? document.activeElement.selectionStart : null;
    applyTheme();
    let screen = ['today', 'all', 'upcoming', 'done', 'project', 'category'].includes(page)
      ? tasksScreen()
      : page === 'timeline'
        ? timeline()
        : page === 'stats'
          ? stats()
          : page === 'focus'
            ? focusScreen()
            : page === 'settings'
              ? settings()
              : page === 'notes'
                ? notesScreen()
                : templates();
    $('#app').innerHTML =
      `<div class="shell ${state.settings.collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}">${side()}<button class="scrim" data-action="sidebar" aria-label="${bi('Закрыть', 'Close')}"></button><main class="main">${topBar()}<div class="content">${screen}</div></main>${mobile()}${['today', 'all', 'upcoming', 'project', 'category', 'timeline'].includes(page) && !(page !== 'timeline' && filter === 'done') ? action('add', t('add'), 'plus', 'fab') : ''}</div>`;
    if (wasSearch && $('#search')) {
      $('#search').focus();
      try {
        $('#search').setSelectionRange(pos, pos);
      } catch {}
    }
    for (const hook of afterRender) hook();
    $('.sidebar').scrollTop = previousScroll;
    if (id && key && !modalKind && document.activeElement === document.body)
      document
        .querySelector(`[data-action="${CSS.escape(key)}"][data-id="${CSS.escape(id)}"]`)
        ?.focus({ preventScroll: true });
  }
  function clearToast() {
    clearTimeout(toastTimer);
    $('#toast').replaceChildren();
  }
  function notify(msg, canUndo = false) {
    if (!stored && msg !== t('storageError')) msg += ' · ' + t('storageError');
    clearTimeout(toastTimer);
    $('#toast').innerHTML =
      `<div class="toast" role="status">${esc(msg)}${canUndo ? textBtn(canUndo === 'note-undo' ? 'note-undo' : 'undo', t('undo'), '') : ''}${action('dismiss', bi('Закрыть', 'Close'), 'close', 'icon', 'style="width:24px;height:24px"')}</div>`;
    toastTimer = setTimeout(
      () => {
        $('#toast').innerHTML = '';
      },
      canUndo ? 10000 : 3500,
    );
  }
  function celebration() {
    if (!state.settings.motion || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let el = $('#celebrate');
    el.innerHTML = Array.from(
      { length: 18 },
      (_, i) =>
        `<span class="particle" style="--x:${Math.cos((i * Math.PI) / 9) * (80 + i * 6)}px;--y:${Math.sin((i * Math.PI) / 9) * (80 + i * 6)}px;--r:${i * 35}deg;${i % 3 === 0 ? 'background:var(--ink)' : ''}"></span>`,
    ).join('');
    setTimeout(() => (el.innerHTML = ''), 800);
  }
  function navigateBase(p) {
    subDraft.clear();
    clearToast();
    if (page === 'notes' && p !== 'notes') {
      flushNotes();
      noteEditing = false;
      noteQuery = '';
    }
    page = p;
    filter = p === 'done' ? 'done' : ['today', 'upcoming'].includes(p) ? 'active' : 'all';
    search = '';
    searchOpen = false;
    editing = null;
    openMenu = null;
    mobileOpen = false;
    focusOnly = false;
    render();
    window.scrollTo(0, 0);
  }

  function closeModal() {
    let m = $('#modal');
    m.hidden = true;
    m.innerHTML = '';
    modalKind = null;
    document.body.style.overflow = '';
    $('#app').removeAttribute('inert');
    document.body.classList.remove('modal-open');
    if (modalReturn?.isConnected) modalReturn.focus({ preventScroll: true });
    modalReturn = null;
  }
  function modal(title, body, kind) {
    modalReturn = document.activeElement;
    clearToast();
    document.body.classList.add('modal-open');
    modalKind = kind;
    let m = $('#modal');
    m.hidden = false;
    m.innerHTML = `<div class="overlay"><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2>${action('close-modal', bi('Закрыть', 'Close'), 'close')}</div>${body}</section></div>`;
    document.body.style.overflow = 'hidden';
    $('#app').setAttribute('inert', '');
    enter(m.querySelector('.dialog'), 0, 10, 250);
    requestAnimationFrame(() =>
      (m.querySelector('input:not([type=hidden])') || m.querySelector('textarea,select,button'))?.focus(),
    );
  }
  function addModal(pref = {}) {
    modalTemplate = pref.subtasks ? pref : null;
    openMenu = null;
    editing = null;
    let x = task('', {
      date:
        page === 'today'
          ? today()
          : page === 'timeline'
            ? timelineDate
            : page === 'upcoming'
              ? addDays(today(), 1)
              : '',
      project: page === 'project' ? selectedGroup : '',
      category: page === 'category' ? selectedGroup : '',
      ...pref,
    });
    modal(
      t('add'),
      `<form data-form="add"><div class="fields">${state.templates.length ? templatePicker(pref.id || '') : ''}${taskFields(x)}</div><div class="dialog-foot">${textBtn('close-modal', t('cancel'))}<button class="primary" type="submit">${bi('Создать задачу', 'Create task')}</button></div></form>`,
      'add',
    );
  }
  function namedModal(kind) {
    let title =
      kind === 'project' ? t('newProject') : kind === 'category' ? t('newCategory') : t('newTemplate');
    modal(
      title,
      `<form data-form="named" data-kind="${kind}"><div class="fields"><label class="field">${t('name')}<input name="name" required maxlength="50"></label>${kind === 'template' ? `<label class="field">${t('title')}<input name="title" required maxlength="180"></label>` : ''}</div><div class="dialog-foot">${textBtn('close-modal', t('cancel'))}<button class="primary" type="submit">${t('save')}</button></div></form>`,
      kind,
    );
  }
  function fromForm(f) {
    let d = Object.fromEntries(new FormData(f));
    return {
      title: String(d.title || '')
        .trim()
        .slice(0, 180),
      description: String(d.description || '')
        .trim()
        .slice(0, 2000),
      date: validDate(d.date) ? d.date : '',
      time: /^([01]\d|2[0-3]):[0-5]\d$/.test(d.time || '') ? d.time : '',
      priority: ['none', 'low', 'medium', 'high'].includes(d.priority) ? d.priority : 'none',
      project: String(d.project || '').slice(0, 50),
      category: String(d.category || '').slice(0, 50),
      repeat: ['none', 'daily', 'weekly', 'monthly'].includes(d.repeat) ? d.repeat : 'none',
    };
  }
  function changeTask(id, values) {
    let x = state.tasks.find((y) => y.id === id);
    if (x) {
      if (
        (values.date !== undefined && values.date !== x.date) ||
        (values.repeat !== undefined && values.repeat !== x.repeat)
      )
        delete x.repeatDay;
      if (x.generatedFrom && Object.keys(values).some((k) => x[k] !== values[k])) x.generatedEdited = true;
      Object.assign(x, values);
      playCue('save');
    }
    persist();
    editing = null;
    render();
  }
  function templateFrom(x) {
    let {
      id,
      done,
      completedAt,
      sample,
      generatedFrom,
      generatedFingerprint,
      generatedEdited,
      repeatDay,
      ...data
    } = x;
    return {
      ...data,
      id: uid(),
      name: x.title,
      subtasks: x.subtasks.map((s) => ({ ...s, id: uid(), done: false })),
    };
  }

  function timerReset() {
    focusEnd = null;
    focusRemaining = focusDuration * 60;
    saveFocusSession();
  }
  function timerUpdate() {
    if (!focusEnd || writerMode === 'blocked') return;
    const left = Math.max(0, Math.ceil((focusEnd - Date.now()) / 1000));
    if (left === focusRemaining && left > 0) return;
    focusRemaining = left;
    const timer = $('#timer');
    if (timer) {
      timer.textContent = timerText();
      timer
        .closest('.timer-wrap')
        .style.setProperty('--timer-pct', `${(focusRemaining / (focusDuration * 60)) * 100}%`);
    }
    if (!focusRemaining) {
      const endedAt = focusEnd;
      focusEnd = null;
      recordFocus(focusDuration, focusId, dateKey(new Date(endedAt)));
      state.focusSession = normalizeFocusSession({
        duration: focusDuration,
        remaining: 0,
        end: null,
        id: focusId,
      });
      persist();
      if (page === 'focus') render();
      playFocusSound('done');
      celebration();
    }
  }
  let lastDay = today();
  function refreshDay() {
    const now = today();
    if (lastDay === now || modalKind || editing || subDraft.size) return;
    if (timelineDate === lastDay) timelineDate = now;
    lastDay = now;
    if (page !== 'notes') render({ keepSearch: true });
  }
  setInterval(() => {
    if (focusEnd) timerUpdate();
  }, 250);
  setInterval(refreshDay, 30000);
  window.addEventListener('focus', refreshDay);
  function exportData() {
    let a = document.createElement('a'),
      url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    a.href = url;
    a.download = 'MRSHO-Daily-' + today() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function editDialog(x) {
    const id = x.id;
    modal(
      t('edit'),
      `<form data-form="modal-edit" data-id="${esc(id)}"><div class="fields">${taskFields(x)}</div><div class="dialog-foot">${textBtn('close-modal', t('cancel'))}<button class="primary" type="submit">${t('save')}</button></div></form>`,
      'edit',
    );
  }
  document.addEventListener('click', (e) => {
    let b = e.target.closest('[data-action]');
    if (!b) {
      if (e.target.closest('form,.picker-field')) return;
      if (e.target.classList.contains('overlay')) closeModal();
      else if (openMenu && !e.target.closest('[data-menu]')) {
        openMenu = null;
        render();
      }
      return;
    }
    let { action: a, id, value, type, time } = b.dataset,
      x = state.tasks.find((y) => y.id === id);
    if (a !== 'task-menu' && openMenu && !modalKind) {
      openMenu = null;
      if (!['edit', 'make-template', 'focus-task', 'move', 'delete'].includes(a)) render();
    }
    if (a.startsWith('note-')) {
      noteAction(a, id);
      return;
    }
    switch (a) {
      case 'navigate':
        navigate(b.dataset.page);
        break;
      case 'section':
        selectedGroup = value;
        navigate(type);
        break;
      case 'sidebar':
        playCue('tap');
        clearToast();
        if (matchMedia('(max-width:740px)').matches) mobileOpen = !mobileOpen;
        else {
          state.settings.collapsed = !state.settings.collapsed;
          persist();
        }
        render();
        break;
      case 'accent':
        state.settings.accent = value;
        persist();
        render();
        break;
      case 'search-toggle':
        playCue('tap');
        searchOpen = !searchOpen;
        if (!searchOpen) search = '';
        render();
        if (searchOpen) $('#search')?.focus();
        break;
      case 'add':
        playCue('open');
        addModal();
        break;
      case 'time-add':
        playCue('open');
        addModal({ date: timelineDate, time });
        break;
      case 'close-modal':
        closeModal();
        break;
      case 'toggle':
        toggle(id);
        break;
      case 'edit':
        clearToast();
        if (!x) break;
        if (innerWidth <= 740) {
          editDialog(x);
          break;
        }
        editing = id;
        render();
        requestAnimationFrame(() => document.querySelector('[data-inline-title]')?.focus());
        break;
      case 'cancel-edit':
        editing = null;
        render();
        break;
      case 'task-menu':
        playCue('tap');
        clearToast();
        openMenu = openMenu === id ? null : id;
        render();
        break;
      case 'sub-open':
        clearToast();
        if (subOpen.has(id)) {
          subOpen.delete(id);
          subDraft.delete(id);
        } else {
          subOpen.add(id);
        }
        render();
        break;
      case 'sub-compose':
        subDraft.add(id);
        render();
        requestAnimationFrame(() =>
          document.querySelector(`form[data-form=sub][data-id="${CSS.escape(id)}"] input`)?.focus(),
        );
        break;
      case 'sub-cancel':
        subDraft.delete(id);
        render();
        break;
      case 'sub-delete':
        if (x) {
          if (x.generatedFrom) x.generatedEdited = true;
          x.subtasks = x.subtasks.filter((s) => s.id !== b.dataset.sub);
          persist();
          render();
        }
        break;
      case 'delete':
        if (x) {
          let index = state.tasks.indexOf(x);
          undo = { x, index };
          state.tasks.splice(index, 1);
          playCue('remove');
          if (editing === id) editing = null;
          subOpen.delete(id);
          subDraft.delete(id);
          if (focusId === id) {
            focusId = '';
            timerReset();
          }
          persist();
          render();
          notify(t('deleted'), true);
        }
        break;
      case 'undo':
        if (undo && canAdd(state.tasks, LIMITS.tasks)) {
          state.tasks.splice(Math.min(undo.index, state.tasks.length), 0, undo.x);
          playCue('restore');
          undo = null;
          persist();
          render();
          notify(t('restored'));
        }
        break;
      case 'dismiss':
        $('#toast').innerHTML = '';
        break;
      case 'make-template':
        if (x && canAdd(state.templates, LIMITS.templates)) {
          state.templates.push(templateFrom(x));
          persist();
          render();
          notify(bi('Шаблон сохранён', 'Template saved'));
        }
        break;
      case 'new-template':
        namedModal('template');
        break;
      case 'new-project':
        namedModal('project');
        break;
      case 'new-category':
        namedModal('category');
        break;
      case 'delete-section':
        if (confirm(t('deleteList'))) {
          let key = type === 'project' ? 'projects' : 'categories';
          state[key] = state[key].filter((y) => y !== value);
          state.tasks.forEach((y) => {
            if (y[type] === value) y[type] = '';
          });
          state.templates.forEach((y) => {
            if (y[type] === value) y[type] = '';
          });
          persist();
          render();
        }
        break;
      case 'use-template': {
        let tmp = state.templates.find((y) => y.id === id);
        if (tmp) addModal({ ...tmp, date: today() });
        break;
      }
      case 'delete-template':
        state.templates = state.templates.filter((y) => y.id !== id);
        persist();
        render();
        break;
      case 'timeline-edit':
        if (x) editDialog(x);
        break;
      case 'focus-task':
        if (focusId !== id) {
          focusId = id;
          timerReset();
        }
        navigate('focus');
        break;
      case 'focus-only':
        focusOnly = !focusOnly;
        render();
        break;
      case 'focus-complete':
        if (focusId) {
          if (toggle(focusId)) notify(t('completed'));
        }
        break;
      case 'timer-start':
        if (focusEnd) {
          timerUpdate();
          focusEnd = null;
        } else {
          if (!focusRemaining) focusRemaining = focusDuration * 60;
          focusEnd = Date.now() + focusRemaining * 1000;
        }
        saveFocusSession();
        render();
        break;
      case 'timer-reset':
        timerReset();
        render();
        break;
      case 'export':
        exportData();
        break;
      case 'export-corrupt': {
        if (corruptRaw !== null) {
          const a = document.createElement('a'),
            u = URL.createObjectURL(new Blob([corruptRaw], { type: 'text/plain' }));
          a.href = u;
          a.download = 'MRSHO-recovery.txt';
          a.click();
          setTimeout(() => URL.revokeObjectURL(u), 10000);
        }
        break;
      }
      case 'recover-storage':
        if (
          corruptRaw !== null &&
          confirm(
            bi(
              'Заменить повреждённые данные текущими задачами?',
              'Replace damaged data with current tasks?',
            ),
          )
        ) {
          if (writeState(state, { allowRecovery: true })) {
            corruptRaw = null;
            render();
          } else notify(t('storageError'));
        }
        break;
      case 'import':
        $('#import-file')?.click();
        break;
    }
  });
  document.addEventListener('submit', (e) => {
    let f = e.target;
    if (!f.matches('[data-form]')) return;
    e.preventDefault();
    if (!prepareTaskSubmit(f)) return;
    let kind = f.dataset.form;
    if (kind === 'plan-range') {
      savePlanRange(f);
      return;
    }
    if (['add', 'edit', 'modal-edit'].includes(kind)) {
      let d = fromForm(f);
      if (!d.title) {
        const input = f.elements.title;
        input.setCustomValidity(bi('Введите название задачи', 'Enter a task title'));
        input.reportValidity();
        input.focus();
        return;
      }
      if (kind === 'add') {
        if (state.tasks.length >= LIMITS.tasks) {
          notify(
            bi(
              'Достигнут лимит задач. Экспортируйте архив и удалите лишнее.',
              'Task limit reached. Export a backup and remove old tasks.',
            ),
          );
          return;
        }
        let selected = f.querySelector('[data-change=template-pick]')?.value,
          tmp = state.templates.find((x) => x.id === selected);
        if (!tmp && modalTemplate) tmp = modalTemplate;
        let x = task(d.title, {
          ...d,
          subtasks: tmp?.subtasks?.map((s) => ({ id: uid(), title: s.title, done: false })) || [],
        });
        state.tasks.push(x);
        playCue('save');
        closeModal();
        persist();
        if (page === 'timeline') {
          if (x.date) {
            timelineDate = x.date;
            render();
          } else navigate('all');
          notify(t('created'));
          return;
        }
        if (
          page === 'done' ||
          !['today', 'all', 'upcoming', 'project', 'category', 'timeline'].includes(page) ||
          (page === 'today' && (!x.date || x.date > today())) ||
          (page === 'upcoming' && (!x.date || x.date <= today())) ||
          (page === 'project' && x.project !== selectedGroup) ||
          (page === 'category' && x.category !== selectedGroup)
        )
          navigate('all');
        else {
          filter = ['today', 'upcoming'].includes(page) ? 'active' : 'all';
          search = '';
          render();
        }
        showCreated(x);
        notify(t('created'));
      } else {
        if (!f.elements.project) delete d.project;
        if (kind === 'modal-edit') closeModal();
        changeTask(f.dataset.id, d);
      }
    } else if (kind === 'sub') {
      let x = state.tasks.find((y) => y.id === f.dataset.id),
        title = f.elements.title.value.trim().slice(0, 150);
      if (x && title) {
        if (x.subtasks.length >= LIMITS.subtasks) {
          notify(bi('Максимум 200 подзадач', 'Maximum 200 subtasks'));
          return;
        }
        if (x.generatedFrom) x.generatedEdited = true;
        x.subtasks.push({ id: uid(), title, done: false });
        subDraft.delete(x.id);
        persist();
        render();
        document
          .querySelector(`[data-action=sub-compose][data-id="${CSS.escape(x.id)}"]`)
          ?.focus({ preventScroll: true });
      }
    } else if (kind === 'named') {
      let name = f.elements.name.value.trim().slice(0, 50),
        type = f.dataset.kind;
      if (!name) return;
      if (type === 'template') {
        let title = f.elements.title.value.trim();
        if (!title || !canAdd(state.templates, LIMITS.templates)) return;
        state.templates.push({ ...templateFrom(task(title)), name });
      } else {
        let key = type === 'project' ? 'projects' : 'categories';
        if (state[key].includes(name)) {
          notify(bi('Такое название уже есть', 'Name already exists'));
          return;
        }
        if (!addGroup(key, name)) return;
      }
      closeModal();
      persist();
      render();
    }
  });
  let modalTemplate = null;
  document.addEventListener('input', (e) => {
    let el = e.target;
    if (el.id === 'search') {
      search = el.value;
      openMenu = null;
      editing = null;
      if (!['today', 'all', 'upcoming', 'done', 'project', 'category'].includes(page)) {
        page = 'all';
        filter = 'all';
        render({ keepSearch: true });
      } else {
        const list = $('#task-list');
        if (list) list.innerHTML = taskList(visibleTasks());
      }
    } else if (el.id === 'notes' || el.id === 'note-title') editNote();
    else if (el.id === 'note-query') {
      noteQuery = el.value;
      $('#note-rows').innerHTML = noteRows();
    }
  });
  document.addEventListener('change', async (e) => {
    let el = e.target,
      change = el.dataset.change,
      key = el.dataset.setting;
    if (key) {
      let v = el.type === 'checkbox' ? el.checked : el.value;
      if (key === 'dailyGoal' || key === 'weeklyGoal') {
        v = Math.min(key === 'dailyGoal' ? 100 : 700, Math.max(1, Math.floor(Number(v) || 1)));
      }
      state.settings[key] = v;
      if (key === 'uiSound' && v) playCue('save');
      persist();
      render();
      if (key === 'theme') enter($('.settings-grid'), 0, 3, 240);
      if (key === 'motion' || key === 'sound' || key === 'uiSound')
        document.querySelector(`[data-setting="${key}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (change === 'sub-toggle') {
      let x = state.tasks.find((y) => y.id === el.dataset.id),
        s = x?.subtasks.find((y) => y.id === el.dataset.sub);
      if (s) {
        if (x.generatedFrom) x.generatedEdited = true;
        s.done = el.checked;
        playCue(s.done ? 'subtask' : 'restore');
        persist();
        refreshTaskRow(x);
      }
    } else if (change === 'template-pick') {
      let tmp = state.templates.find((y) => y.id === el.value);
      modalTemplate = tmp || null;
      if (tmp) {
        let f = el.form;
        for (let key of ['title', 'description', 'time', 'priority', 'repeat', 'project', 'category'])
          if (f.elements[key]) {
            const field = f.elements[key].closest('.picker-field');
            if (field) setPicker(field, tmp[key] || '');
            else {
              f.elements[key].value = tmp[key] || '';
              f.elements[key].setCustomValidity('');
            }
          }
      }
    } else if (el.id === 'import-file') {
      let f = el.files?.[0];
      if (!f) return;
      try {
        if (f.size > 32000000) throw Error();
        let data = JSON.parse(await f.text());
        if (!validImport(data)) throw Error();
        if (confirm(t('overwrite'))) {
          importState(data);
        }
      } catch {
        notify(t('importError'));
      }
      el.value = '';
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modalKind) closeModal();
      else if (mobileOpen) {
        mobileOpen = false;
        render();
        $('.top [data-action=sidebar]')?.focus();
      } else if (editing) {
        editing = null;
        render();
      } else if (openMenu) {
        const old = openMenu;
        openMenu = null;
        render();
        document
          .querySelector(`[data-action=task-menu][data-id="${CSS.escape(old)}"]`)
          ?.focus({ preventScroll: true });
      } else if (searchOpen) {
        searchOpen = false;
        search = '';
        render();
      } else if (focusOnly) {
        focusOnly = false;
        render();
      }
      return;
    }
    if (modalKind) return;
    if (
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) ||
      document.activeElement?.isContentEditable ||
      e.isComposing ||
      e.ctrlKey ||
      e.metaKey ||
      !e.altKey
    )
      return;
    if (e.code === 'KeyN') {
      if (page === 'notes') {
        e.preventDefault();
        noteAction('note-new');
        return;
      }
      e.preventDefault();
      if (page !== 'done' && filter !== 'done') addModal();
    }
  });

  I.home = 'M3 11l9-8 9 8v10h-6v-7H9v7H3z';
  I.user = 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-2a8 8 0 0 1 16 0v2';
  I.spark = 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z';
  I.stop = 'M6 6h12v12H6z';
  I.skip = 'M5 5l11 7-11 7zM19 5v14';
  words.stats = ['Аналитика', 'Analytics'];
  words.timeline = ['План на день', 'Daily plan'];
  words.cards = ['Плашки', 'Cards'];
  words.long = ['Длинные', 'Wide'];

  function topBar() {
    return `<header class="top"><div class="cluster">${action('sidebar', t('mobileMenu'), 'menu', 'icon glass-control', `aria-expanded="${mobileOpen || !state.settings.collapsed}" aria-controls="sidebar"`)}</div><div class="top-wordmark"><b class="mini-mark brand-mark" aria-hidden="true">${brandMark()}</b><b>MRSHO</b><span>Daily</span></div><div class="cluster">${['today', 'all', 'upcoming', 'done', 'category', 'project'].includes(page) ? action('search-toggle', t('searchToggle'), 'search', 'icon glass-control', `aria-expanded="${searchOpen}"`) : ''}${action('navigate', t('settings'), 'settings', 'icon glass-control', 'data-page="settings"')}</div></header>`;
  }
  let prevNav = 0;

  function rail() {
    let n = doneDay(),
      max = state.settings.dailyGoal,
      p = Math.min(100, Math.round((n / max) * 100));
    return `<aside class="rail"><button class="panel goal-panel" data-action="edit-goal" aria-label="${t('edit')} · ${t('dayGoal')} ${n}/${max}"><div class="goal-ring" style="--pct:${p}%"><span>${p}%</span></div><div class="goal-copy"><strong>${t('dayGoal')}</strong><small>${bi('Выполнено', 'Completed')} ${n} ${bi('из', 'of')} ${max}</small><div class="bar" role="progressbar" aria-label="${t('edit')} · ${t('dayGoal')}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.min(n, max)}"><i style="width:${p}%"></i></div></div>${icon('right')}</button></aside>`;
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-action="glass-skin"]');
    if (!b) return;
    state.settings.glass = b.dataset.value === 'emerald' ? 'emerald' : 'prism';
    persist();
    render();
  });
  // Press and hold: sustained optical compression, context menu on task names; release restores spring.
  let press = null,
    holdTimer = null,
    suppressClick = false,
    startX = 0,
    startY = 0;
  function releasePress() {
    clearTimeout(holdTimer);
    if (press) {
      press.classList.remove('is-pressed', 'is-held');
      press = null;
    }
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      let b = e.target.closest('button:not(:disabled)');
      if (!b || e.button !== 0) return;
      suppressClick = false;
      releasePress();
      press = b;
      startX = e.clientX;
      startY = e.clientY;
      b.classList.add('is-pressed');
      holdTimer = setTimeout(() => {
        if (press !== b) return;
        b.classList.add('is-held');
        if (b.matches('.task-title') && b.dataset.id) {
          clearToast();
          suppressClick = true;
          openMenu = b.dataset.id;
          releasePress();
          render();
          setTimeout(() => (suppressClick = false), 700);
        }
      }, 480);
    },
    true,
  );
  document.addEventListener(
    'pointermove',
    (e) => {
      if (press && Math.hypot(e.clientX - startX, e.clientY - startY) > 12) releasePress();
    },
    true,
  );
  for (let n of ['pointerup', 'pointercancel', 'lostpointercapture'])
    document.addEventListener(n, releasePress, true);
  document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.task-title')) e.preventDefault();
  });
  document.addEventListener(
    'click',
    (e) => {
      if (suppressClick) {
        suppressClick = false;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  let previousScreen = '';
  afterRender.push(function syncMobileNavigation() {
    const changed = page !== previousScreen;
    previousScreen = page;
    let nav = $('.mobile-nav');
    if (nav) {
      requestAnimationFrame(() => {
        if (nav.isConnected) nav.style.setProperty('--nav-index', nav.dataset.navIndex);
      });
    }
    if (changed) {
      $('.content')?.classList.remove('screen-enter');
    }
  });

  // Domain limits, recurrence and focused updates. No DOM in recurrence calculation.
  function canAdd(items, max) {
    if (items.length < max) return true;
    notify(
      bi(
        'Достигнут лимит. Экспортируйте архив и удалите лишнее.',
        'Limit reached. Export a backup and remove old items.',
      ),
    );
    return false;
  }
  function addGroup(key, name) {
    if (state[key].includes(name)) return true;
    if (!canAdd(state[key], LIMITS.groups)) return false;
    state[key].push(name);
    return true;
  }
  function repeatFingerprint(x) {
    const text = JSON.stringify([
      x.title,
      x.description,
      x.date,
      x.time,
      x.priority,
      x.project,
      x.category,
      x.repeat,
      x.repeatDay || 0,
      x.subtasks.map((s) => [s.title, s.done]),
    ]);
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return (h >>> 0).toString(16);
  }
  function nextRepeat(d, r, anchor) {
    const from = d || today();
    if (r === 'daily' || r === 'weekly') {
      const delta = r === 'daily' ? 1 : 7;
      let nxt = addDays(from, delta);
      if (nxt <= today()) {
        const diff = (Date.parse(today()) - Date.parse(nxt)) / 86400000;
        nxt = addDays(nxt, (1 + Math.floor(diff / delta)) * delta);
      }
      return nxt;
    }
    if (r === 'monthly') {
      const dt = parseDate(from),
        day = anchor || dt.getDate();
      do {
        dt.setDate(1);
        dt.setMonth(dt.getMonth() + 1);
        dt.setDate(Math.min(day, new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate()));
      } while (dateKey(dt) <= today());
      return dateKey(dt);
    }
    return '';
  }
  function toggle(id) {
    const x = state.tasks.find((y) => y.id === id);
    if (!x) return;
    const before = doneDay(),
      w = doneWeek();
    if (
      !x.done &&
      x.repeat !== 'none' &&
      !state.tasks.some((y) => y.generatedFrom === x.id) &&
      !canAdd(state.tasks, LIMITS.tasks)
    )
      return;
    x.done = !x.done;
    playCue(x.done ? 'complete' : 'restore');
    if (x.done) {
      x.completedAt = new Date().toISOString();
      if (x.repeat !== 'none' && !state.tasks.some((y) => y.generatedFrom === x.id)) {
        if (x.repeat === 'monthly') x.repeatDay = x.repeatDay || parseDate(x.date || today()).getDate();
        const next = task(x.title, {
          ...x,
          id: uid(),
          done: false,
          completedAt: null,
          date: nextRepeat(x.date, x.repeat, x.repeatDay),
          generatedFrom: x.id,
          subtasks: x.subtasks.map((s) => ({ ...s, id: uid(), done: false })),
        });
        delete next.generatedEdited;
        next.generatedFingerprint = repeatFingerprint(next);
        if (validDate(next.date)) state.tasks.push(next);
        else notify(bi('Следующая дата за пределами календаря', 'Next date is outside the calendar'));
      }
    } else {
      x.completedAt = null;
      state.tasks = state.tasks.filter(
        (y) =>
          y.generatedFrom !== x.id ||
          y.done ||
          y.generatedEdited ||
          !y.generatedFingerprint ||
          y.generatedFingerprint !== repeatFingerprint(y),
      );
    }
    if (focusId && !state.tasks.some((y) => y.id === focusId && !y.done)) {
      focusId = '';
      timerReset();
    } else persist();
    if (x.done && filter === 'active' && motionOK() && page !== 'focus' && page !== 'timeline')
      animateCompletedRow(x.id);
    else render();
    if (x.done) {
      if (page !== 'focus') celebration();
      if (
        page !== 'focus' &&
        ((before < state.settings.dailyGoal && doneDay() >= state.settings.dailyGoal) ||
          (w < state.settings.weeklyGoal && doneWeek() >= state.settings.weeklyGoal))
      )
        notify(t('goalReached'));
    }
    return true;
  }
  function recordFocus(duration, id, date) {
    state.focusLog.push({ date, minutes: duration, task: id, kind: duration === 15 ? 'break' : 'focus' });
    if (state.focusLog.length > LIMITS.focusLog)
      state.focusLog.splice(0, state.focusLog.length - LIMITS.focusLog);
  }
  function refreshTaskRow(x) {
    const row = document.querySelector(`.task[data-task="${CSS.escape(x.id)}"]`);
    if (!row || row.closest('.slide-ghost')) {
      render();
      return;
    }
    const active = document.activeElement,
      sub = active?.dataset?.sub;
    const template = document.createElement('template');
    template.innerHTML = taskRow(x);
    row.replaceWith(template.content);
    if (sub) document.querySelector(`[data-sub="${CSS.escape(sub)}"]`)?.focus({ preventScroll: true });
  }
  // Storage transaction boundary. Existing key retained for backward compatibility.
  let dirtyTab = false,
    writerMode = 'fallback',
    releaseWriter = null;
  async function acquireWriter() {
    if (!navigator.locks?.request) return;
    writerMode = 'pending';
    await new Promise((resolve) => {
      navigator.locks
        .request(KEY + ':writer', { mode: 'exclusive', ifAvailable: true }, (lock) => {
          if (!lock) {
            writerMode = 'blocked';
            stored = false;
            externalChange = true;
            updateStorageStatus();
            resolve();
            return;
          }
          writerMode = 'owned';
          resolve();
          return new Promise((done) => {
            releaseWriter = done;
          });
        })
        .catch(() => {
          writerMode = 'fallback';
          resolve();
        });
    });
  }
  window.addEventListener('pagehide', () => {
    flushNotes();
    if (releaseWriter) {
      releaseWriter();
      releaseWriter = null;
      writerMode = 'pending';
    }
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && writerMode === 'pending')
      acquireWriter().then(() => {
        try {
          if (localStorage.getItem(KEY) !== lastStored) {
            externalChange = true;
            stored = false;
          }
        } catch {
          stored = false;
        }
        updateStorageStatus();
      });
  });
  function writeState(candidate, { allowRecovery = false } = {}) {
    if (
      (corruptRaw !== null && !allowRecovery) ||
      externalChange ||
      ['blocked', 'pending'].includes(writerMode)
    ) {
      dirtyTab = true;
      stored = false;
      updateStorageStatus();
      return false;
    }
    try {
      const current = localStorage.getItem(KEY);
      if (current !== lastStored) {
        externalChange = true;
        stored = false;
        updateStorageStatus();
        return false;
      }
      const serialized = JSON.stringify(candidate);
      localStorage.setItem(KEY, serialized);
      lastStored = serialized;
      stored = true;
      dirtyTab = false;
    } catch {
      stored = false;
    }
    updateStorageStatus();
    return stored;
  }
  function persist() {
    return writeState(state);
  }
  // An unchanged secondary tab can take over once the previous writer has closed.
  window.addEventListener('focus', async () => {
    if (writerMode !== 'blocked' || dirtyTab) return;
    try {
      await acquireWriter();
      if (writerMode === 'owned' && localStorage.getItem(KEY) === lastStored && corruptRaw === null) {
        stored = true;
        externalChange = false;
        updateStorageStatus();
      }
    } catch {
      stored = false;
      updateStorageStatus();
    }
  });

  function exceedsStorageLimits(o) {
    return (
      (Array.isArray(o.tasks) && o.tasks.length > LIMITS.tasks) ||
      (Array.isArray(o.categories) && o.categories.length > LIMITS.groups) ||
      (Array.isArray(o.projects) && o.projects.length > LIMITS.groups) ||
      (Array.isArray(o.templates) && o.templates.length > LIMITS.templates) ||
      !validNotes(o.notes) ||
      (Array.isArray(o.focusLog) && o.focusLog.length > LIMITS.focusLog) ||
      [...(o.tasks || []), ...(Array.isArray(o.templates) ? o.templates : [])].some(
        (x) => Array.isArray(x?.subtasks) && x.subtasks.length > LIMITS.subtasks,
      )
    );
  }
  function validImport(o) {
    const list = (v, max, test) =>
      v === undefined || (Array.isArray(v) && v.length <= max && v.every(test));
    const text = (v, max) => v === undefined || (typeof v === 'string' && v.length <= max);
    const taskOK = (x) =>
      x &&
      typeof x.title === 'string' &&
      x.title.trim() &&
      x.title.length <= 180 &&
      text(x.description, 2000) &&
      x.sample !== true &&
      text(x.category, 50) &&
      text(x.project, 50) &&
      (x.date === undefined || x.date === '' || validDate(x.date)) &&
      (x.time === undefined ||
        x.time === '' ||
        (typeof x.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x.time))) &&
      (x.done === undefined || typeof x.done === 'boolean') &&
      (!x.completedAt ||
        (typeof x.completedAt === 'string' && Number.isFinite(Date.parse(x.completedAt)))) &&
      list(
        x.subtasks,
        LIMITS.subtasks,
        (s) =>
          s &&
          typeof s.title === 'string' &&
          s.title.trim() &&
          s.title.length <= 150 &&
          (s.done === undefined || typeof s.done === 'boolean'),
      );
    return !!(
      o &&
      [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].includes(o.version) &&
      Array.isArray(o.tasks) &&
      o.tasks.length <= LIMITS.tasks &&
      o.tasks.every(taskOK) &&
      o.settings &&
      typeof o.settings === 'object' &&
      !Array.isArray(o.settings) &&
      list(o.categories, LIMITS.groups, (v) => typeof v === 'string' && v.trim() && v.length <= 50) &&
      list(o.projects, LIMITS.groups, (v) => typeof v === 'string' && v.trim() && v.length <= 50) &&
      list(o.templates, LIMITS.templates, taskOK) &&
      validNotes(o.notes) &&
      (o.version !== 14 || Array.isArray(o.notes)) &&
      list(
        o.focusLog,
        LIMITS.focusLog,
        (x) => x && validDate(x.date) && Number.isFinite(x.minutes) && x.minutes > 0 && x.minutes <= 1440,
      )
    );
  }
  function importState(data) {
    const candidate = normalizeState(data);
    if (!writeState(candidate, { allowRecovery: true })) {
      notify(
        bi(
          'Импорт не сохранён. Текущие данные оставлены без изменений.',
          'Import not saved. Your current data is unchanged.',
        ),
      );
      return false;
    }
    clearTimeout(noteDelay);
    noteDirty = false;
    noteId = null;
    noteQuery = '';
    noteEditing = false;
    deletedNote = null;
    state = candidate;
    corruptRaw = null;
    undo = null;
    subOpen.clear();
    subDraft.clear();
    editing = null;
    timelineDate = today();
    focusId = '';
    focusEnd = null;
    focusRemaining = 1500;
    focusDuration = 25;
    stopAlarm();
    restoreImportedFocus();
    navigateBase('today');
    notify(stored ? t('imported') : t('storageError'));
    return true;
  }

  function goalModal(weekly = false) {
    const key = weekly ? 'weeklyGoal' : 'dailyGoal';
    modal(
      weekly ? t('weekGoal') : t('dayGoal'),
      `<form data-form="goal" data-key="${key}" class="goal-form"><div class="fields"><p class="muted">${weekly ? bi('Сколько задач хотите выполнить за неделю?', 'How many tasks per week?') : bi('Сколько задач хотите выполнить сегодня?', 'How many tasks today?')}</p><label class="field">${t(key)}<input name="goal" type="number" min="1" max="${weekly ? 700 : 100}" required value="${state.settings[key]}"></label></div><div class="dialog-foot">${textBtn('close-modal', t('cancel'))}<button class="primary" type="submit">${t('save')}</button></div></form>`,
      'goal',
    );
  }

  // Timeline ribbon scrolls natively on touch and supports mouse drag and wheel.
  let ribbonAnchor = today(),
    ribbonObserver = null;
  function dayMarkup(d) {
    if (!validDate(d)) return '';
    const dt = parseDate(d),
      active = d === timelineDate;
    return `<button type="button" class="date-tile ${active ? 'active' : ''}" data-day="${d}" tabindex="${active ? 0 : -1}" aria-pressed="${active}" aria-label="${esc(longDate(d))}"><span>${localDate(dt, 'weekday')}</span><strong>${dt.getDate()}</strong><span>${localDate(dt, 'month')}</span></button>`;
  }

  // Use a clean content split instead of the previous date controls.
  function scheduleBody() {
    let a = state.tasks.filter((x) => x.date === timelineDate),
      hours = new Set(
        Array.from(
          { length: Math.min(23, state.settings.planEnd) - state.settings.planStart + 1 },
          (_, i) => state.settings.planStart + i,
        ),
      );
    a.filter((x) => x.time).forEach((x) => hours.add(Number(x.time.slice(0, 2))));
    return `${
      a.some((x) => !x.time)
        ? `<div class="panel" style="margin-bottom:14px"><h3>${t('unscheduled')}</h3>${a
            .filter((x) => !x.time)
            .map(taskRow)
            .join('')}</div>`
        : ''
    }<div class="timeline">${[...hours]
      .sort((a, b) => a - b)
      .map((h) => {
        let time = String(h).padStart(2, '0') + ':00',
          arr = a
            .filter((x) => x.time && Number(x.time.slice(0, 2)) === h)
            .sort((a, b) => a.time.localeCompare(b.time));
        return `<div class="hour"><button data-action="time-add" data-time="${time}" aria-label="${t('timeSlot')} ${time}">${time}</button><div class="hour-events">${arr.map((x) => `<button class="event ${x.done ? 'done-event' : ''}" data-action="timeline-edit" data-id="${esc(x.id)}">${esc(x.time)} · ${esc(x.title)}</button>`).join('') || `<button class="hour-empty" data-action="time-add" data-time="${time}">＋ ${bi('Добавить задачу', 'Add task')}</button>`}</div></div>`;
      })
      .join('')}</div>`;
  }
  function timeline() {
    ribbonAnchor = timelineDate;
    return (
      header() +
      `<div class="timeline-nav"><div role="group" class="date-strip" aria-label="${t('date')}">${Array.from({ length: 91 }, (_, i) => dayMarkup(addDays(ribbonAnchor, i - 45))).join('')}</div><div class="date-actions">${textBtn('ribbon-today', t('today'))}<button type="button" class="secondary range-trigger" data-action="plan-range">${icon('clock')} ${String(state.settings.planStart).padStart(2, '0')}:00–${String(state.settings.planEnd % 24).padStart(2, '0')}:00 ${icon('down')}</button></div></div><div class="timeline-content">${scheduleBody()}</div>`
    );
  }
  function nearestDay(strip) {
    const r = strip.getBoundingClientRect(),
      mid = r.left + r.width / 2;
    let lo = 0,
      hi = strip.children.length - 1;
    while (lo < hi) {
      const i = (lo + hi) >> 1,
        box = strip.children[i].getBoundingClientRect();
      if (box.left + box.width / 2 < mid) lo = i + 1;
      else hi = i;
    }
    const dist = (b) => {
      const box = b.getBoundingClientRect();
      return Math.abs(box.left + box.width / 2 - mid);
    };
    const b = strip.children[lo];
    return lo > 0 && dist(strip.children[lo - 1]) < dist(b) ? strip.children[lo - 1] : b;
  }
  function selectDay(d) {
    if (!validDate(d) || d === timelineDate || modalKind || page !== 'timeline') return;
    let dir = d > timelineDate ? 1 : -1;
    editing = null;
    openMenu = null;
    timelineDate = d;
    const s = $('.date-strip');
    if (!s) return;
    for (let el of s.children) {
      el.tabIndex = el.dataset.day === d ? 0 : -1;
      el.classList.toggle('active', el.dataset.day === d);
      el.setAttribute('aria-pressed', el.dataset.day === d);
    }
    let label = $('.header .eyebrow');
    slideText(label, longDate(d), dir);
    let c = $('.timeline-content');
    c.classList.remove('enter');
    slideContent(c, scheduleBody(), dir, 'schedule-slide');
  }

  const modes = () => [
    [5, bi('Короткий', 'Short')],
    [15, bi('Перерыв', 'Break')],
    [25, bi('Стандарт', 'Standard')],
    [50, bi('Глубокий', 'Deep')],
  ];
  function focusScreen() {
    let x = state.tasks.find((y) => y.id === focusId && !y.done);
    if (!x) focusId = '';
    let label = modes().find((m) => m[0] === focusDuration)?.[1] || t('focus');
    return (
      header() +
      `<section class="focus-screen">${focusOnly ? `<div class="focus-exit">${textBtn('focus-only', t('exit'))}</div>` : ''}<div class="timer-wrap" style="--timer-pct:${(focusRemaining / (focusDuration * 60)) * 100}%"><span class="focus-glyph">${icon('spark')}</span><div class="timer" id="timer" role="timer">${timerText()}</div><span class="muted">${esc(label)}</span></div><div class="focus-controls">${action('timer-reset', t('reset'), 'reset')}${action('timer-start', t(focusEnd ? 'pause' : 'start'), focusEnd ? 'pause' : 'play', 'icon focus-play')}${action('focus-only', t(focusOnly ? 'exit' : 'fullscreen'), 'focus')}</div><div class="mode-picker">${action('mode-prev', bi('Предыдущий режим', 'Previous mode'), 'left', 'icon', focusEnd ? 'disabled' : '')}<div class="mode-label"><strong>${esc(label)}</strong><small>${focusDuration} ${bi('мин', 'min')}</small></div>${action('mode-next', bi('Следующий режим', 'Next mode'), 'right', 'icon', focusEnd ? 'disabled' : '')}</div>${x ? `<div class="focus-current">${icon('checkcircle')}<span>${esc(x.title)}</span></div><button class="secondary" data-action="focus-complete">${icon('check')} ${t('finish')}</button>` : ''}</section>`
    );
  }

  // Custom glass fields retain form names, so existing CRUD, templates and imports work.
  function templatePicker(selected) {
    return `<div class="picker-field template-field" data-picker="template">
      <input type="hidden" data-change="template-pick" value="${esc(selected)}">
      <button type="button" class="picker-line" data-picker-open aria-expanded="false" aria-controls="template-options">
        ${icon('grid')}<span class="template-caption"><span class="picker-label">${t('addFromTemplate')}</span>
          <span class="picker-value"><span>${esc(pickerLabel('template', selected))}</span></span>
        </span>${icon('down')}
      </button>
      <div class="picker-menu" id="template-options" role="group" aria-label="${t('addFromTemplate')}" hidden></div>
    </div>`;
  }
  function showTemplates(menu, value) {
    menu.innerHTML = choicesFor('template')
      .map(
        ([id, label]) =>
          `<button type="button" class="picker-option ${value === id ? 'selected' : ''}" data-picker-value="${esc(id)}" aria-pressed="${value === id}"><span>${esc(label)}</span>${value === id ? icon('check') : ''}</button>`,
      )
      .join('');
    const selected = menu.querySelector('.selected');
    if (selected) menu.scrollTop = selected.offsetTop - menu.offsetTop;
  }
  document.addEventListener('keydown', (e) => {
    const field = e.target.closest('.template-field');
    if (!field || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const menu = field.querySelector('.picker-menu'),
      wasClosed = menu.hidden;
    if (wasClosed) openPicker(field);
    const options = [...menu.children];
    let index = options.indexOf(e.target);
    if (e.key === 'Home') index = 0;
    else if (e.key === 'End') index = options.length - 1;
    else if (index < 0) index = Math.max(0, options.indexOf(menu.querySelector('.selected')));
    else index = (index + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
    options[index]?.focus();
  });
  document.addEventListener(
    'click',
    (e) => {
      const field = $('.template-field');
      if (field && !field.contains(e.target) && !field.querySelector('.picker-menu').hidden)
        closePicker(field);
    },
    true,
  );

  const choicesFor = (k) =>
    k === 'template'
      ? [['', t('none')], ...state.templates.map((x) => [x.id, x.name || x.title])]
      : ['start', 'end'].includes(k)
        ? Array.from({ length: k === 'end' ? 25 : 24 }, (_, i) => [
            String(i),
            String(i).padStart(2, '0') + ':00',
          ])
        : k === 'sort'
          ? [
              ['date', t('sortDate')],
              ['priority', t('sortPriority')],
            ]
          : k === 'priority'
            ? ['none', 'low', 'medium', 'high'].map((x) => [x, t(x)])
            : k === 'repeat'
              ? ['none', 'daily', 'weekly', 'monthly'].map((x) => [x, t(x)])
              : k === 'project'
                ? [['', t('noProject')], ...state.projects.map((x) => [x, x])]
                : [['', t('noCategory')], ...state.categories.map((x) => [x, x])];
  const pickerLabel = (k, v) =>
    k === 'date'
      ? formatDate(v)
      : k === 'time'
        ? v || bi('Без времени', 'No time')
        : choicesFor(k).find((x) => x[0] === v)?.[1] || t('none');
  function picker(k, v) {
    const ico = {
      date: 'calendar',
      time: 'clock',
      priority: 'flag',
      repeat: 'repeat',
      project: 'folder',
      category: 'tag',
    }[k];
    return `<div class="picker-field" data-picker="${k}"><input type="hidden" name="${k}" value="${esc(v || '')}"><button type="button" class="picker-line" data-picker-open aria-expanded="false"><span class="picker-label">${icon(ico)}${t(k)}</span><span class="picker-value"><span>${esc(pickerLabel(k, v))}</span>${icon('right')}</span></button><div class="picker-menu" hidden></div></div>`;
  }
  function taskFields(x, inline = false) {
    return `<label class="field">${t('title')}<input name="title" required maxlength="180" value="${esc(x.title)}" placeholder="${t('title')}" ${inline ? 'data-inline-title' : ''}></label><div class="${inline ? 'inline-grid' : 'field-row'} picker-fields">${['date', 'time', 'repeat', 'priority', 'category'].map((k) => picker(k, x[k])).join('')}</div><label class="field">${t('desc')}<textarea name="description" rows="2" maxlength="2000">${esc(x.description)}</textarea></label>`;
  }
  function option(v, l, selected) {
    return `<button type="button" class="picker-option ${selected ? 'selected' : ''}" data-picker-value="${esc(v)}">${esc(l)}${selected ? icon('check') : ''}</button>`;
  }
  function closePicker(p) {
    p.querySelector('.picker-menu').hidden = true;
    p.querySelector('[data-picker-open]').setAttribute('aria-expanded', 'false');
  }
  function setPicker(p, v, close = true) {
    p.querySelector('input').value = v;
    p.querySelector('.picker-value span').textContent = pickerLabel(p.dataset.picker, v);
    if (close) {
      const restore = p.contains(document.activeElement);
      closePicker(p);
      if (restore) p.querySelector('[data-picker-open]').focus({ preventScroll: true });
    }
  }
  function calendarMarkup(month, v) {
    let dt = parseDate(month + '-01'),
      n = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate(),
      offset = (dt.getDay() + 6) % 7;
    return `<div class="calendar-head"><button type="button" data-month-step="-1" ${month <= '1900-01' ? 'disabled' : ''} aria-label="${bi('Предыдущий месяц', 'Previous month')}">${icon('left')}</button><strong>${esc(dt.toLocaleDateString(state.settings.lang === 'ru' ? 'ru-RU' : 'en-GB', { month: 'long', year: 'numeric' }))}</strong><button type="button" data-month-step="1" ${month >= '2199-12' ? 'disabled' : ''} aria-label="${bi('Следующий месяц', 'Next month')}">${icon('right')}</button></div><div class="calendar-grid">${(state.settings.lang === 'ru' ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']).map((x) => `<span>${x}</span>`).join('')}${'<span></span>'.repeat(offset)}${Array.from(
      { length: n },
      (_, i) => {
        let d = month + '-' + String(i + 1).padStart(2, '0');
        return `<button type="button" data-picker-value="${d}" class="${d === v ? 'selected' : ''}">${i + 1}</button>`;
      },
    ).join('')}</div>`;
  }
  function wheelMarkup(n, part) {
    return `<div class="time-wheel" data-part="${part}" tabindex="0" role="spinbutton" aria-valuemin="0" aria-valuemax="${n - 1}" aria-label="${part === 'h' ? bi('Часы', 'Hours') : bi('Минуты', 'Minutes')}">${Array.from({ length: n }, (_, i) => `<button type="button" tabindex="-1" data-wheel-value="${i}">${String(i).padStart(2, '0')}</button>`).join('')}</div>`;
  }
  function wheelSelect(w, i, scroll = false) {
    i = Math.max(0, Math.min(w.children.length - 1, i));
    if (scroll || (w.dataset.selected !== undefined && Number(w.dataset.selected) !== i))
      w.dataset.edited = '1';
    w.dataset.selected = i;
    w.setAttribute('aria-valuenow', String(i));
    [...w.children].forEach((el, j) => el.classList.toggle('selected', j === i));
    if (scroll) {
      w.dataset.targetIndex = i;
      w.scrollTo({ top: i * 48, behavior: motionOK() ? 'smooth' : 'instant' });
      if (Math.abs(w.scrollTop - i * 48) < 1) delete w.dataset.targetIndex;
    }
  }
  function bindTimeWheel(w) {
    let start = null,
      moved = false;
    w.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button === 0) {
        start = { y: e.clientY, top: w.scrollTop };
        moved = false;
      }
    });
    w.addEventListener('pointermove', (e) => {
      if (!start || (Math.abs(e.clientY - start.y) < 5 && !moved)) return;
      moved = true;
      w.dataset.dragged = '1';
      w.style.scrollSnapType = 'none';
      w.setPointerCapture(e.pointerId);
      w.scrollTop = start.top - (e.clientY - start.y);
    });
    function end() {
      if (!start) return;
      start = null;
      w.style.scrollSnapType = '';
      if (moved) {
        wheelSelect(w, Math.round(w.scrollTop / 48), true);
        setTimeout(() => {
          moved = false;
          delete w.dataset.dragged;
        }, 150);
      }
    }
    w.addEventListener('pointerup', end);
    w.addEventListener('pointercancel', end);
    w.addEventListener(
      'click',
      (e) => {
        if (moved) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      },
      true,
    );
  }
  function openTaskPicker(p) {
    document.querySelectorAll('.picker-field').forEach((x) => {
      if (x !== p) {
        const menu = x.querySelector('.picker-menu');
        if (!menu.hidden && x.dataset.picker === 'time') {
          const wheels = [...menu.querySelectorAll('.time-wheel')];
          if (wheels.some((w) => w.dataset.edited))
            setPicker(
              x,
              wheels
                .map((w) => String(w.dataset.targetIndex ?? w.dataset.selected).padStart(2, '0'))
                .join(':'),
            );
        }
        if (!menu.hidden && x.dataset.picker === 'category') {
          const field = menu.querySelector('[data-picker-new]'),
            value = field?.value.trim();
          if (value && addGroup('categories', value)) {
            persist();
            setPicker(x, value);
          }
        }
        closePicker(x);
      }
    });
    let m = p.querySelector('.picker-menu'),
      k = p.dataset.picker,
      v = p.querySelector('input').value;
    if (!m.hidden) {
      closePicker(p);
      return;
    }
    m.hidden = false;
    p.querySelector('[data-picker-open]').setAttribute('aria-expanded', 'true');
    if (k === 'template') {
      showTemplates(m, v);
      return;
    }
    if (k === 'date') {
      m.innerHTML = `<div class="date-presets">${option(today(), t('today'), v === today())}${option(addDays(today(), 1), bi('Завтра', 'Tomorrow'), v === addDays(today(), 1))}${option('', t('noDate'), !v)}<button type="button" class="picker-option" data-calendar-open>${bi('Выбрать дату', 'Choose date')}${icon('calendar')}</button></div><div class="calendar-picker" hidden></div>`;
    } else if (k === 'time') {
      let [h, min] = (v || '09:00').split(':').map(Number);
      m.innerHTML = `<div class="time-wheels">${wheelMarkup(24, 'h')}<b>:</b>${wheelMarkup(60, 'm')}</div><button type="button" class="secondary" data-time-apply>${t('save')}</button>${option('', bi('Без времени', 'No time'), !v)}`;
      for (let w of m.querySelectorAll('.time-wheel')) {
        let i = w.dataset.part === 'h' ? h : min;
        wheelSelect(w, i);
        w.scrollTop = i * 48;
        w.addEventListener(
          'scroll',
          () => {
            if (w.dataset.targetIndex !== undefined) {
              if (Math.abs(w.scrollTop - Number(w.dataset.targetIndex) * 48) > 1) return;
              delete w.dataset.targetIndex;
            }
            wheelSelect(w, Math.round(w.scrollTop / 48));
          },
          { passive: true },
        );
        w.addEventListener('pointerdown', () => {
          delete w.dataset.targetIndex;
        });
        w.addEventListener(
          'wheel',
          () => {
            delete w.dataset.targetIndex;
          },
          { passive: true },
        );
        bindTimeWheel(w);
        w.addEventListener('keydown', (e) => {
          if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            wheelSelect(w, Number(w.dataset.selected) + (e.key === 'ArrowDown' ? 1 : -1), true);
          }
        });
      }
    } else {
      m.innerHTML =
        choicesFor(k)
          .map(([v2, l]) => option(v2, l, v === v2))
          .join('') +
        (['project', 'category'].includes(k)
          ? `<div class="picker-create"><input type="text" data-picker-new maxlength="50" placeholder="${esc(k === 'project' ? t('newProject') : t('newCategory'))}" aria-label="${esc(k === 'project' ? t('newProject') : t('newCategory'))}"><button type="button" class="secondary" data-picker-create aria-label="${t('add')}">${icon('plus')}</button></div>`
          : '');
    }
  }
  // Gestures: follow pointer continuously, commit once at release, preserve native vertical scrolling.
  let lensDrag = null,
    ignoreLensClick = 0;
  function lensIndex(el, x) {
    const r = el.getBoundingClientRect(),
      n = el.querySelectorAll('button').length;
    return Math.max(0, Math.min(n - 1, ((x - r.left - 4) / (r.width - 8)) * n - 0.5));
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      let el = e.target.closest('.filters,.mobile-nav');
      if (!el || e.button !== 0) return;
      lensDrag = { el, x: e.clientX, y: e.clientY, id: e.pointerId, started: false };
    },
    true,
  );
  document.addEventListener(
    'pointermove',
    (e) => {
      let g = lensDrag;
      if (!g || g.id !== e.pointerId) return;
      let dx = e.clientX - g.x,
        dy = e.clientY - g.y;
      if (!g.started && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
        lensDrag = null;
        return;
      }
      if (!g.started && Math.abs(dx) > 7) {
        g.started = true;
        releasePress();
        g.el.classList.add('drag-lens');
        g.el.setPointerCapture(e.pointerId);
      }
      if (g.started) {
        const k = g.el.matches('.filters') ? '--filter-index' : '--nav-index';
        g.el.style.setProperty(k, lensIndex(g.el, e.clientX));
        e.preventDefault();
      }
    },
    { capture: true, passive: false },
  );
  function lensEnd(e, cancel = false) {
    let g = lensDrag;
    if (!g || e.pointerId !== g.id) return;
    lensDrag = null;
    if (!g || !g.started) return;
    let f = g.el.matches('.filters'),
      i = cancel
        ? Number(f ? g.el.dataset.filterIndex : g.el.dataset.navIndex)
        : Math.round(lensIndex(g.el, e.clientX));
    g.el.classList.remove('drag-lens');
    g.el.style.setProperty(f ? '--filter-index' : '--nav-index', i);
    if (cancel) return;
    ignoreLensClick = Date.now() + 300;
    let btn = g.el.querySelectorAll('button')[i];
    if (f) {
      setFilter(btn.dataset.value);
    } else {
      prevNav = i;
      navigate(btn.dataset.page);
    }
  }
  document.addEventListener('pointerup', (e) => lensEnd(e), true);
  document.addEventListener('pointercancel', (e) => lensEnd(e, true), true);

  document.addEventListener(
    'click',
    (e) => {
      let el = e.target.closest('button');
      if (!el) return;
      let a = el.dataset.action,
        p = el.closest('.picker-field');
      if (el.closest('.time-wheel')?.dataset.dragged === '1') {
        e.stopImmediatePropagation();
        return;
      }
      if (el.closest('.filters,.mobile-nav') && Date.now() < ignoreLensClick) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      if (p) {
        let m = p.querySelector('.picker-menu');
        if (el.hasAttribute('data-picker-open')) openPicker(p);
        else if (el.hasAttribute('data-picker-value')) {
          setPicker(p, el.dataset.pickerValue);
          if (p.dataset.picker === 'template') {
            p.querySelector('input').dispatchEvent(new Event('change', { bubbles: true }));
          }
          if (p.dataset.picker === 'sort') {
            state.settings.sort = el.dataset.pickerValue;
            persist();
            const list = $('#task-list');
            if (list) {
              list.getAnimations().forEach((x) => x.cancel());
              list.classList.remove('sliding');
              list.innerHTML = taskList(visibleTasks());
            } else render();
          }
        } else if (el.hasAttribute('data-picker-create')) {
          let input = m.querySelector('[data-picker-new]'),
            v = input.value.trim().slice(0, 50),
            key = p.dataset.picker === 'project' ? 'projects' : 'categories';
          if (v) {
            if (addGroup(key, v)) {
              persist();
              setPicker(p, v);
            }
          } else input.focus();
        } else if (el.hasAttribute('data-calendar-open')) {
          let cal = m.querySelector('.calendar-picker');
          cal.hidden = false;
          cal.dataset.month = (p.querySelector('input').value || today()).slice(0, 7);
          cal.innerHTML = calendarMarkup(cal.dataset.month, p.querySelector('input').value);
        } else if (el.hasAttribute('data-month-step')) {
          let cal = m.querySelector('.calendar-picker'),
            d = parseDate(cal.dataset.month + '-01');
          d.setMonth(d.getMonth() + Number(el.dataset.monthStep));
          cal.dataset.month = dateKey(d).slice(0, 7);
          cal.innerHTML = calendarMarkup(cal.dataset.month, p.querySelector('input').value);
        } else if (el.hasAttribute('data-wheel-value')) {
          let w = el.closest('.time-wheel');
          wheelSelect(w, Number(el.dataset.wheelValue), true);
        } else if (el.hasAttribute('data-time-apply')) {
          let v = [...m.querySelectorAll('.time-wheel')]
            .map((w) => String(w.dataset.targetIndex ?? w.dataset.selected).padStart(2, '0'))
            .join(':');
          setPicker(p, v);
        } else return;
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      if (!['filter', 'ribbon-today', 'edit-goal', 'edit-week-goal', 'mode-prev', 'mode-next'].includes(a))
        return;
      e.stopImmediatePropagation();
      if (a === 'filter') setFilter(el.dataset.value);
      else if (a === 'ribbon-today') {
        let s = $('.date-strip'),
          b = s?.querySelector(`[data-day="${today()}"]`);
        if (b) {
          selectDay(today());
          centerDay(s, b);
        } else {
          timelineDate = today();
          render();
        }
      } else if (a === 'edit-goal' || a === 'edit-week-goal') goalModal(a === 'edit-week-goal');
      else if (!focusEnd) {
        switchFocusMode(a === 'mode-next' ? 1 : -1);
      }
    },
    true,
  );
  document.addEventListener(
    'submit',
    (e) => {
      if (e.target.dataset.form !== 'goal') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      let k = e.target.dataset.key,
        n = Number(e.target.elements.goal.value);
      if (!Number.isInteger(n) || n < 1 || n > (k === 'dailyGoal' ? 100 : 700)) return;
      state.settings[k] = n;
      persist();
      closeModal();
      render();
    },
    true,
  );
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.target.matches('[data-picker-new]') && e.key === 'Enter') {
        e.preventDefault();
        e.stopImmediatePropagation();
        e.target.closest('.picker-create').querySelector('button').click();
      }
    },
    true,
  );

  afterRender.push(() => {
    if (page === 'timeline') bindRibbon();
  });

  words.dayGoal = ['Цели на день', 'Daily goals'];
  function motionOK() {
    return (
      typeof Element.prototype.animate === 'function' &&
      state.settings.motion &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function mobile() {
    let tabs = [
        ['today', 'home', bi('Главная', 'Home')],
        ['timeline', 'calendar', bi('План', 'Plan')],
        ['focus', 'clock', t('focus')],
        ['stats', 'chart', t('stats')],
      ],
      idx = tabs.findIndex((x) => x[0] === page);
    let from = prevNav < 0 ? Math.max(idx, 0) : prevNav;
    prevNav = idx;
    return `<nav class="mobile-nav ${idx < 0 ? 'no-selection' : ''}" aria-label="${bi('Навигация', 'Navigation')}" style="--nav-index:${from}" data-nav-index="${Math.max(0, idx)}"><i class="nav-lens" aria-hidden="true"></i>${tabs.map(([p, i, l], j) => `<button data-action="navigate" data-page="${p}" class="${j === idx ? 'active' : ''}" ${j === idx ? 'aria-current="page"' : ''}>${icon(i)}<span>${l}</span></button>`).join('')}</nav>`;
  }
  // Change focus presets in place so the rest of the screen never jumps.
  function switchFocusMode(dir) {
    if (focusEnd) return;
    const m = modes(),
      idx = m.findIndex((x) => x[0] === focusDuration),
      next = m[(idx + dir + m.length) % m.length];
    focusDuration = next[0];
    timerReset();
    let timer = $('#timer'),
      label = $('.timer-wrap .muted'),
      mode = $('.mode-label'),
      wrap = $('.timer-wrap');
    if (!timer || !label || !mode) {
      render();
      return;
    }
    timer.textContent = timerText();
    label.textContent = next[1];
    mode.querySelector('strong').textContent = next[1];
    mode.querySelector('small').textContent = focusDuration + ' ' + bi('мин', 'min');
    wrap.style.setProperty('--timer-pct', '100%');
    if (motionOK()) {
      for (const el of [timer, label, mode]) {
        el.getAnimations().forEach((a) => a.cancel());
        el.animate(
          [
            { translate: dir * 12 + 'px 0', opacity: 0 },
            { translate: '0px 0', opacity: 1 },
          ],
          { duration: 310, easing: 'cubic-bezier(.22,.72,.20,1)' },
        );
      }
    }
  }

  // Clicking elsewhere closes only the sort popup; task form pickers keep their state.
  document.addEventListener(
    'pointerdown',
    (e) => {
      let p = $('.sort-field');
      if (p && !p.contains(e.target)) closePicker(p);
    },
    true,
  );
  let statsSeen = false;
  afterRender.push(function animateStatistics() {
    if (page === 'stats') {
      if (!statsSeen && motionOK()) {
        const panels = [...document.querySelectorAll('.content .panel')];
        panels.forEach((el, i) =>
          el.animate(
            [
              { opacity: 0.5, scale: 0.985 },
              { opacity: 1, scale: 1 },
            ],
            { duration: 300, delay: i * 24, easing: 'cubic-bezier(.22,.75,.22,1)', fill: 'backwards' },
          ),
        );
        document.querySelectorAll('.chart-track i,.content .bar i').forEach((el, i) =>
          el.animate(
            [
              {
                scale: el.closest('.bar') ? '0 1' : '1 0',
                transformOrigin: el.closest('.bar') ? 'left' : 'bottom',
              },
              { scale: '1 1', transformOrigin: el.closest('.bar') ? 'left' : 'bottom' },
            ],
            { duration: 440, delay: 75 + i * 20, easing: 'cubic-bezier(.22,.75,.22,1)', fill: 'backwards' },
          ),
        );
      }
      statsSeen = true;
    } else statsSeen = false;
  });

  function setFilter(v) {
    let el = $('.filters');
    if (!el) return;
    let idx = [...el.querySelectorAll('button')].findIndex((x) => x.dataset.value === v),
      old = Number(el.dataset.filterIndex);
    if (idx < 0) return;
    if (idx === old) return;
    playCue('tap');
    openMenu = null;
    editing = null;
    filter = v;
    el.dataset.filterIndex = idx;
    el.style.setProperty('--filter-index', idx);
    for (let b of el.querySelectorAll('button')) {
      b.classList.toggle('active', b.dataset.value === v);
      b.setAttribute('aria-pressed', b.dataset.value === v);
    }
    let fab = $('.fab');
    if (v === 'done') {
      fab?.remove();
    } else if (!fab && ['today', 'all', 'upcoming', 'project', 'category'].includes(page))
      $('.shell').insertAdjacentHTML('beforeend', action('add', t('add'), 'plus', 'fab'));
    slideContent($('#task-list'), taskList(visibleTasks()), idx > old ? 1 : -1, 'task-slide-current');
  }
  // Commit pending task controls before the explicit JS-only save. A typed category
  // is not silently discarded and a visible time picker saves its selected time.
  function prepareTaskSubmit(f) {
    if (!['add', 'edit', 'modal-edit', 'sub', 'named'].includes(f.dataset.form)) return true;
    for (const input of f.querySelectorAll('input[name=title],input[name=name]')) {
      input.setCustomValidity(input.value.trim() ? '' : bi('Заполните поле', 'Enter a value'));
      if (!input.reportValidity()) {
        input.focus();
        return false;
      }
    }
    const time = f.querySelector('[data-picker="time"] .picker-menu:not([hidden])');
    if (time) {
      const wheels = [...time.querySelectorAll('.time-wheel')];
      if (wheels.length === 2)
        setPicker(
          time.closest('.picker-field'),
          wheels
            .map((w) => String(w.dataset.targetIndex ?? w.dataset.selected ?? 0).padStart(2, '0'))
            .join(':'),
        );
    }
    const category = f.querySelector('[data-picker="category"] [data-picker-new]');
    if (category && !category.closest('.picker-menu').hidden && category.value.trim()) {
      const v = category.value.trim().slice(0, 50);
      if (!addGroup('categories', v)) return false;
      setPicker(category.closest('.picker-field'), v);
    }
    return true;
  }
  document.addEventListener(
    'input',
    (e) => {
      if (e.target.matches('form[data-form] input[name="title"],form[data-form] input[name="name"]'))
        e.target.setCustomValidity('');
    },
    true,
  );
  // Explicit submission is routed through native validation and one submit event, avoiding global delegated click rerenders.
  document.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('button[type="submit"]');
      if (!b || b.disabled || !b.form || !b.form.matches('[data-form]')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const f = b.form;
      f.requestSubmit(b);
    },
    true,
  );
  function rangeField(k, v) {
    return `<div class="picker-field range-field" data-picker="${k}"><input type="hidden" name="${k}" value="${v}"><button type="button" class="picker-line" data-picker-open aria-expanded="false"><span class="picker-label">${icon('clock')}${k === 'start' ? bi('Начало', 'Start') : bi('Конец', 'End')}</span><span class="picker-value"><span>${String(v % 24).padStart(2, '0')}:00</span>${icon('down')}</span></button><div class="picker-menu" hidden></div></div>`;
  }
  function planRangeModal() {
    let h = state.settings;
    modal(
      bi('Часы расписания', 'Schedule hours'),
      `<form data-form="plan-range"><div class="range-editor"><p class="muted">${bi('Выберите начало и конец дня. Задачи за пределами диапазона останутся видимыми.', 'Choose your day’s start and end. Tasks outside the range stay visible.')}</p>${rangeField('start', h.planStart)}${rangeField('end', h.planEnd)}<p class="range-error" role="alert" hidden></p></div><div class="dialog-foot">${textBtn('close-modal', t('cancel'))}<button type="submit" class="primary">${t('save')}</button></div></form>`,
      'range',
    );
  }

  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('[data-action="plan-range"]')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        planRangeModal();
      }
    },
    true,
  );
  function savePlanRange(f) {
    for (const w of f.querySelectorAll('.range-wheel')) {
      if (!w.closest('.picker-menu').hidden) {
        let p = w.closest('.picker-field'),
          h =
            (w.dataset.targetIndex !== undefined
              ? Number(w.dataset.targetIndex)
              : Math.round(w.scrollTop / 48)) % 24;
        p.querySelector('input').value = String(p.dataset.picker === 'end' && h === 0 ? 24 : h);
      }
    }
    let values = new FormData(f),
      start = Number(values.get('start')),
      end = Number(values.get('end'));
    if (
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < 0 ||
      start > 23 ||
      end < 0 ||
      end > 24 ||
      start > end
    ) {
      let err = f.querySelector('.range-error');
      err.hidden = false;
      err.textContent = bi('Начало должно быть не позже конца', 'Start must not be after end');
      return;
    }
    state.settings.planStart = start;
    state.settings.planEnd = end;
    persist();
    closeModal();
    render();
    notify(stored ? bi('Часы расписания сохранены', 'Schedule hours saved') : t('storageError'));
  }

  // Restore focus after dismissing dialogs without stealing mobile keyboard during render.
  let modalReturn = null;

  const NAV_ORDER = {
    today: 0,
    all: 1,
    upcoming: 2,
    done: 3,
    timeline: 4,
    focus: 5,
    stats: 6,
    notes: 7,
    templates: 8,
    settings: 9,
    category: 2,
    project: 2,
  };
  const tween = 'cubic-bezier(.22,.74,.24,1)';
  function enter(el, dx = 0, dy = 0, duration = 300) {
    if (!el || !motionOK()) return;
    el.animate(
      [
        { opacity: 0.25, transform: `translate3d(${dx}px,${dy}px,0)` },
        { opacity: 1, transform: 'translate3d(0,0,0)' },
      ],
      { duration, easing: tween },
    );
  }
  function navigate(p) {
    if (p === page && !['category', 'project'].includes(p)) {
      if (mobileOpen) {
        mobileOpen = false;
        render();
      }
      return;
    }
    const dir = (NAV_ORDER[p] ?? 2) >= (NAV_ORDER[page] ?? 2) ? 1 : -1;
    navigateBase(p);
    enter($('.content'), dir * 18, 0, 320);
  }
  function slideText(el, value, dir) {
    if (el) {
      el.textContent = value;
      el.getAnimations().forEach((a) => a.cancel());
      enter(el, dir * 10);
    }
  }
  function slideContent(el, html, dir, cls) {
    if (!el) return;
    el.innerHTML = `<div class="slide-current ${cls}">${html}</div>`;
    enter(el.firstElementChild, dir * 16, 0, cls === 'schedule-slide' ? 360 : 280);
  }
  function showCreated(x) {
    const row = document.querySelector(`[data-task="${CSS.escape(x.id)}"]`);
    if (!row) return;
    const rect = row.getBoundingClientRect();
    if (rect.bottom > innerHeight - 115 || rect.top < 60)
      row.scrollIntoView({ block: 'center', behavior: motionOK() ? 'smooth' : 'instant' });
    enter(row, 0, 7, 260);
  }
  function animateCompletedRow(id) {
    const row = document.querySelector(`[data-task="${CSS.escape(id)}"]`);
    if (!row) {
      render();
      return;
    }
    row.classList.add('completing-task');
    row.inert = true;
    const check = row.querySelector('button.check');
    if (check) {
      check.setAttribute('aria-checked', 'true');
      check.innerHTML = `<span>${icon('check')}</span>`;
    }
    const exit = row.animate(
      [
        { opacity: 1, transform: 'translateX(0)' },
        { opacity: 0, transform: 'translateX(10px)' },
      ],
      { delay: 175, duration: 185, easing: 'ease-in', fill: 'forwards' },
    );
    exit.finished
      .then(() => {
        if (!row.isConnected) return;
        const list = $('#task-list');
        if (!list || list.querySelector('.inline,.sub-composer,.task-pop')) {
          render();
          return;
        }
        const visible = new Map();
        for (const el of list.querySelectorAll('.task')) {
          const r = el.getBoundingClientRect();
          if (r.top > innerHeight + 100) break;
          if (r.bottom >= 0) visible.set(el.dataset.task, r.top);
        }
        render();
        if (!motionOK()) return;
        for (const el of document.querySelectorAll('#task-list .task')) {
          const top = visible.get(el.dataset.task);
          if (top === undefined) continue;
          const shift = top - el.getBoundingClientRect().top;
          if (shift && Math.abs(shift) < 240)
            el.animate([{ transform: `translateY(${shift}px)` }, { transform: 'translateY(0)' }], {
              duration: 225,
              easing: tween,
            });
        }
        enter($('#task-list .empty'), 0, 6, 245);
      })
      .catch(() => {});
  }

  // A lightweight, original iOS-inspired start chime and repeating completion alarm.
  let audioCtx = null;
  function unlockAudio() {
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      if (!audioCtx || audioCtx.state === 'closed') audioCtx = new C();
      if (audioCtx.state === 'suspended' || audioCtx.state === 'interrupted')
        audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch {
      return null;
    }
  }
  // Short envelopes avoid clicks at the beginning and end of each voice.
  // Each entry contains offset, initial Hz, final Hz, duration and peak gain.
  const interfaceGain = 1.2;
  const cues = {
    tap: [[0, 780, 485, 0.045, 0.052]],
    open: [[0, 490, 690, 0.072, 0.06]],
    save: [[0, 740, 784, 0.12, 0.068]],
    remove: [[0, 465, 255, 0.105, 0.06]],
    restore: [[0, 390, 580, 0.093, 0.06]],
    subtask: [[0, 973, 1046.5, 0.14, 0.06]],
    complete: [
      [0, 645, 659.25, 0.18, 0.1],
      [0.087, 975, 987.77, 0.29, 0.095],
      [0.087, 1975.54, 1975.54, 0.105, 0.014],
    ],
  };
  let lastTap = -Infinity;
  function playCue(name) {
    if (!state.settings.uiSound) return;
    if (name === 'tap' && performance.now() - lastTap < 65) return;
    const ctx = unlockAudio();
    if (!ctx) return;
    if (name === 'tap') lastTap = performance.now();
    try {
      const now = ctx.currentTime + 0.005;
      for (const [offset, from, to, length, volume] of cues[name]) {
        const osc = ctx.createOscillator(),
          envelope = ctx.createGain();
        const start = now + offset,
          end = start + length;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(from, start);
        osc.frequency.exponentialRampToValueAtTime(to, start + length * 0.42);
        envelope.gain.setValueAtTime(0, start);
        envelope.gain.linearRampToValueAtTime(volume * interfaceGain, start + 0.004);
        envelope.gain.exponentialRampToValueAtTime(0.0001, end - 0.003);
        envelope.gain.linearRampToValueAtTime(0, end);
        osc.connect(envelope);
        envelope.connect(ctx.destination);
        osc.onended = () => {
          osc.disconnect();
          envelope.disconnect();
        };
        osc.start(start);
        osc.stop(end);
      }
    } catch {
      // Audio is optional. A blocked or interrupted output must not cancel an action.
    }
  }
  // A single animation clock controls
  // both the lens and the horizontal scroll position.
  let dateScrollToken = 0;
  function dateButtons(strip) {
    return [...strip.querySelectorAll('.date-tile')];
  }
  function lensPosition(strip, x, w = 62) {
    strip.style.setProperty('--date-lens-x', x + 'px');
    strip.style.setProperty('--date-lens-width', w + 'px');
    strip.dataset.lensX = String(x);
    strip.classList.add('has-date-lens');
  }
  function syncDateLens(strip, button) {
    if (!strip || !button) return;
    lensPosition(strip, button.offsetLeft, button.offsetWidth);
  }
  function lensAtCenter(strip) {
    const first = strip.querySelector('.date-tile'),
      last = strip.querySelector('.date-tile:last-child');
    if (!first || !last) return;
    const x = strip.scrollLeft + (strip.clientWidth - first.offsetWidth) / 2;
    lensPosition(strip, Math.max(first.offsetLeft, Math.min(last.offsetLeft, x)), first.offsetWidth);
  }
  function centerDay(strip, button, behavior = 'smooth') {
    if (!strip || !button) return;
    const token = ++dateScrollToken;
    const targetLens = button.offsetLeft,
      width = button.offsetWidth,
      target = Math.max(
        0,
        Math.min(strip.scrollWidth - strip.clientWidth, targetLens + width / 2 - strip.clientWidth / 2),
      );
    const from = strip.scrollLeft,
      fromLens = Number(strip.dataset.lensX ?? targetLens),
      dx = target - from,
      dl = targetLens - fromLens;
    if (behavior === 'instant' || !motionOK() || (Math.abs(dx) < 0.5 && Math.abs(dl) < 0.5)) {
      strip.classList.remove('smooth-date');
      strip.scrollLeft = target;
      syncDateLens(strip, button);
      return;
    }
    strip.classList.add('smooth-date');
    const start = performance.now(),
      duration = 360;
    // Same cubic-bezier clock as the schedule and date heading. No delayed scroll.
    const ease = (u) => {
      let lo = 0,
        hi = 1;
      for (let i = 0; i < 15; i++) {
        const t = (lo + hi) / 2,
          k = 1 - t,
          x = 3 * k * k * t * 0.25 + 3 * k * t * t * 0.25 + t * t * t;
        if (x < u) lo = t;
        else hi = t;
      }
      const t = (lo + hi) / 2,
        k = 1 - t;
      return 3 * k * k * t * 0.65 + 3 * k * t * t + t * t * t;
    };
    function frame(now) {
      if (token !== dateScrollToken || !strip.isConnected) return;
      const u = Math.min(1, Math.max(0, (now - start) / duration)),
        p = ease(u);
      strip.scrollLeft = from + dx * p;
      const stretch = Math.min(10, Math.abs(dl) * 0.08) * Math.sin(Math.PI * p);
      lensPosition(strip, fromLens + dl * p - stretch / 2, width + stretch);
      if (u < 1) requestAnimationFrame(frame);
      else {
        strip.scrollLeft = target;
        syncDateLens(strip, button);
        strip.classList.remove('smooth-date');
      }
    }
    requestAnimationFrame(frame);
  }
  // Extend near an edge; preserve the exact selected tile's visual position.
  function extendRibbon(strip, button) {
    const tiles = dateButtons(strip),
      i = tiles.indexOf(button);
    if (i < 0 || (i > 20 && i < tiles.length - 21)) return;
    const before = button.offsetLeft,
      oldScroll = strip.scrollLeft,
      lens = Number(strip.dataset.lensX ?? before),
      batch = 60;
    const first = tiles[0].dataset.day,
      last = tiles.at(-1).dataset.day;
    if (i <= 20 && first > '1900-01-01') {
      strip.insertAdjacentHTML(
        'afterbegin',
        Array.from({ length: batch }, (_, j) => dayMarkup(addDays(first, j - batch))).join(''),
      );
      if (strip.children.length > 211) for (let j = 0; j < batch; j++) strip.lastElementChild.remove();
    } else if (i >= tiles.length - 21 && last < '2199-12-31') {
      strip.insertAdjacentHTML(
        'beforeend',
        Array.from({ length: batch }, (_, j) => dayMarkup(addDays(last, j + 1))).join(''),
      );
      if (strip.children.length > 211) for (let j = 0; j < batch; j++) strip.firstElementChild.remove();
    } else return;
    const shift = button.offsetLeft - before;
    strip.scrollLeft = oldScroll + shift;
    lensPosition(strip, lens + shift, button.offsetWidth);
  }
  function bindRibbon() {
    const strip = $('.date-strip');
    if (!strip) return;
    strip.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const tile = strip.querySelector('.active');
      const b = e.key === 'ArrowRight' ? tile.nextElementSibling : tile.previousElementSibling;
      if (b) {
        choose(b);
        b.focus({ preventScroll: true });
      }
    });
    let drag = null,
      moved = false,
      settle = 0,
      ready = false,
      down = false;
    function choose(b) {
      if (!b || !strip.isConnected || modalKind) return;
      clearTimeout(settle);
      selectDay(b.dataset.day);
      extendRibbon(strip, b);
      centerDay(strip, b);
    }
    function interrupt() {
      dateScrollToken++;
      strip.classList.remove('smooth-date');
      clearTimeout(settle);
    }
    requestAnimationFrame(() => {
      if (!strip.isConnected) return;
      centerDay(strip, strip.querySelector('.date-tile.active'), 'instant');
      ready = true;
    });
    strip.addEventListener('pointerdown', (e) => {
      interrupt();
      down = true;
      moved = false;
      if (e.pointerType === 'mouse' && e.button === 0)
        drag = { id: e.pointerId, x: e.clientX, top: strip.scrollLeft };
    });
    strip.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (Math.abs(e.clientX - drag.x) > 5 || moved) {
        moved = true;
        strip.classList.add('dragging-date');
        strip.setPointerCapture(e.pointerId);
        strip.scrollLeft = drag.top - (e.clientX - drag.x);
        lensAtCenter(strip);
      }
    });
    function release() {
      down = false;
      if (drag) {
        drag = null;
        strip.classList.remove('dragging-date');
        if (moved) {
          choose(nearestDay(strip));
          setTimeout(() => (moved = false), 150);
          return;
        }
      }
      clearTimeout(settle);
      settle = setTimeout(() => {
        if (!down && !strip.classList.contains('smooth-date')) choose(nearestDay(strip));
      }, 100);
    }
    strip.addEventListener('pointerup', release);
    strip.addEventListener('pointercancel', release);
    strip.addEventListener('click', (e) => {
      const b = e.target.closest('[data-day]');
      if (!moved && b) choose(b);
    });
    strip.addEventListener(
      'wheel',
      (e) => {
        interrupt();
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          strip.scrollLeft +=
            e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? strip.clientWidth : 1);
        }
      },
      { passive: false },
    );
    strip.addEventListener(
      'scroll',
      () => {
        if (!ready || strip.classList.contains('smooth-date')) return;
        lensAtCenter(strip);
        clearTimeout(settle);
        if (!down && !drag)
          settle = setTimeout(() => {
            if (strip.isConnected && page === 'timeline' && !modalKind) choose(nearestDay(strip));
          }, 100);
      },
      { passive: true },
    );
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(() => {
        if (ready && !down && strip.isConnected)
          centerDay(strip, strip.querySelector('.active'), 'instant');
      });
      observer.observe(strip);
      ribbonObserver = observer;
    }
  }
  // Short feedback tones and a distinct, repeating original completion alarm.
  let alarmNodes = new Set(),
    alarmTimeout = 0;
  function stopAlarm() {
    clearTimeout(alarmTimeout);
    for (const osc of alarmNodes) {
      try {
        osc.stop();
      } catch {}
    }
    alarmNodes.clear();
    const notice = $('#focus-alarm');
    if (notice) {
      notice.hidden = true;
      notice.replaceChildren();
    }
  }
  function playFocusSound(kind) {
    if (kind === 'done') {
      stopAlarm();
      const notice = $('#focus-alarm');
      if (notice) {
        notice.innerHTML = `<div><strong>${bi('Время вышло', 'Time is up')}</strong><small>${bi('Сессия фокуса завершена', 'Focus session complete')}</small></div><button class="secondary" data-action="alarm-stop">${bi('ОК', 'OK')}</button>`;
        notice.hidden = false;
      }
      alarmTimeout = setTimeout(stopAlarm, 30000);
    } else stopAlarm();
    if (!state.settings.sound) return;
    const ctx = unlockAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + 0.035;
      const phrase = [
        [0, 880, 0.3],
        [0.22, 1174.66, 0.36],
        [0.48, 987.77, 0.33],
        [0.72, 1318.51, 0.45],
      ];
      const notes =
        kind === 'start'
          ? [
              [0, 523.25, 0.25],
              [0.095, 783.99, 0.34],
              [0.19, 1046.5, 0.42],
            ]
          : kind === 'pause'
            ? [
                [0, 783.99, 0.2],
                [0.105, 587.33, 0.32],
              ]
            : Array.from({ length: 8 }, (_, i) => phrase.map(([d, h, l]) => [d + i * 3, h, l])).flat();
      for (const [delay, hz, length] of notes) {
        const osc = ctx.createOscillator(),
          gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = hz;
        const start = now + delay;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(kind === 'done' ? 0.19 : 0.13, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, start + length);
        osc.connect(gain);
        gain.connect(ctx.destination);
        if (kind === 'done') alarmNodes.add(osc);
        osc.onended = () => {
          alarmNodes.delete(osc);
          osc.disconnect();
          gain.disconnect();
        };
        osc.start(start);
        osc.stop(start + length + 0.025);
      }
    } catch {
      /* The visual completion notice remains available if audio is denied. */
    }
  }
  function saveFocusSession() {
    state.focusSession = normalizeFocusSession({
      duration: focusDuration,
      remaining: focusRemaining,
      end: focusEnd,
      id: focusId,
    });
    persist();
  }

  document.addEventListener(
    'click',
    (e) => {
      let b = e.target.closest('button[data-action]');
      if (!b || b.disabled) return;
      let a = b.dataset.action;
      if (a === 'alarm-stop') {
        e.stopImmediatePropagation();
        stopAlarm();
        return;
      }
      if (a === 'timer-start') playFocusSound(focusEnd ? 'pause' : 'start');
      else if (a === 'timer-reset') stopAlarm();
    },
    true,
  );
  document.addEventListener(
    'change',
    (e) => {
      if (e.target.matches('[data-setting=sound]') && !e.target.checked) stopAlarm();
    },
    true,
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      refreshDay();
      timerUpdate();
      if (audioCtx && audioCtx.state === 'suspended' && alarmNodes.size) audioCtx.resume().catch(() => {});
    }
  });
  function restoreImportedFocus() {
    const previousFocus = state.focusSession;
    if (previousFocus) {
      focusDuration = previousFocus.duration;
      focusRemaining = previousFocus.remaining;
      focusId = state.tasks.some((x) => x.id === previousFocus.id && !x.done) ? previousFocus.id : '';
      focusEnd = previousFocus.end;
      if (focusEnd && focusEnd <= Date.now()) {
        focusEnd = null;
        focusRemaining = 0;
        recordFocus(focusDuration, focusId, dateKey(new Date(previousFocus.end)));
        saveFocusSession();
      } else if (focusEnd) {
        focusRemaining = Math.max(0, Math.ceil((focusEnd - Date.now()) / 1000));
      }
    }
  }

  function openPicker(p) {
    if (!['start', 'end'].includes(p.dataset.picker)) return openTaskPicker(p);
    const m = p.querySelector('.picker-menu'),
      op = p.querySelector('[data-picker-open]');
    if (!m.hidden) {
      closePicker(p);
      return;
    }
    document.querySelectorAll('.picker-field').forEach((x) => {
      if (x !== p) closePicker(x);
    });
    m.hidden = false;
    op.setAttribute('aria-expanded', 'true');
    m.classList.add('range-drum-menu');
    const input = p.querySelector('input'),
      label = p.querySelector('.picker-value span'),
      end = p.dataset.picker === 'end';
    m.innerHTML = `<div class="range-wheel-wrap"><div class="range-wheel" tabindex="0" role="spinbutton" aria-valuemin="0" aria-valuemax="23" aria-label="${end ? bi('Конец дня', 'End of day') : bi('Начало дня', 'Start of day')}">${Array.from({ length: 72 }, (_, i) => `<button type="button" data-hour-index="${i}" tabindex="-1">${String(i % 24).padStart(2, '0')}:00</button>`).join('')}</div></div><div class="range-wheel-note">${bi('Прокрутите для выбора часа', 'Scroll to select an hour')}</div>`;
    const w = m.querySelector('.range-wheel'),
      items = [...w.children],
      row = 48;
    let idle,
      drag = null,
      moved = false,
      ready = false;
    function choose(i) {
      i = Math.max(0, Math.min(71, i));
      let h = i % 24;
      input.value = String(end && h === 0 ? 24 : h);
      label.textContent = String(h).padStart(2, '0') + ':00';
      w.dataset.index = i;
      w.setAttribute('aria-valuenow', h);
      w.setAttribute('aria-valuetext', label.textContent);
      items.forEach((b, j) => {
        b.classList.toggle('selected', j === i);
        b.setAttribute('aria-pressed', j === i ? 'true' : 'false');
      });
    }
    function center(i, behavior = 'smooth') {
      i = Math.max(0, Math.min(71, i));
      choose(i);
      w.dataset.targetIndex = i;
      w.scrollTo({ top: i * row, behavior: motionOK() ? behavior : 'instant' });
      if (Math.abs(w.scrollTop - i * row) < 1) delete w.dataset.targetIndex;
    }
    let initial = 24 + (Number(input.value) % 24);
    choose(initial);
    w.scrollTop = initial * row;
    ready = true;
    w.addEventListener(
      'scroll',
      () => {
        if (!ready) return;
        let target = w.dataset.targetIndex;
        if (target !== undefined) {
          if (Math.abs(w.scrollTop - Number(target) * row) < 2) delete w.dataset.targetIndex;
          else return;
        }
        choose(Math.round(w.scrollTop / row));
        clearTimeout(idle);
        idle = setTimeout(() => {
          if (!w.isConnected || drag || m.hidden) return;
          let i = Math.round(w.scrollTop / row);
          if (i < 12 || i > 59) {
            w.scrollTop = (24 + (i % 24)) * row;
            choose(24 + (i % 24));
          }
        }, 170);
      },
      { passive: true },
    );
    w.addEventListener('click', (e) => {
      let b = e.target.closest('[data-hour-index]');
      if (!b || moved) return;
      center(Number(b.dataset.hourIndex));
    });
    w.addEventListener('keydown', (e) => {
      if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      let i = Number(w.dataset.index);
      center(e.key === 'Home' ? 24 : e.key === 'End' ? 47 : i + (e.key === 'ArrowDown' ? 1 : -1));
    });
    w.addEventListener(
      'wheel',
      () => {
        delete w.dataset.targetIndex;
      },
      { passive: true },
    );
    w.addEventListener('pointerdown', (e) => {
      delete w.dataset.targetIndex;
      if (e.pointerType === 'mouse' && e.button === 0) {
        drag = { id: e.pointerId, y: e.clientY, top: w.scrollTop };
        moved = false;
      }
    });
    w.addEventListener('pointermove', (e) => {
      if (!drag || (Math.abs(e.clientY - drag.y) < 5 && !moved)) return;
      moved = true;
      w.style.scrollSnapType = 'none';
      w.setPointerCapture(e.pointerId);
      w.scrollTop = drag.top - (e.clientY - drag.y);
    });
    function release() {
      if (!drag) return;
      drag = null;
      w.style.scrollSnapType = '';
      if (moved) {
        center(Math.round(w.scrollTop / row));
        setTimeout(() => (moved = false), 180);
      }
    }
    w.addEventListener('pointerup', release);
    w.addEventListener('pointercancel', release);
  }

  I.sublist = 'M8 5h12M8 12h8M8 19h8M3 5h.01M3 12h.01M3 19h.01M20 15v6M17 18h6';

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Enter' || e.isComposing || e.target.matches('textarea,[data-picker-new],button'))
        return;
      const f = e.target.closest('form[data-form]');
      if (!f || !e.target.matches('input:not([type=hidden])')) return;
      e.preventDefault();
      f.requestSubmit();
    },
    true,
  );

  // Visible persistence state and recovery; keyboard modal focus containment.
  afterRender.push(updateStorageStatus);

  window.addEventListener('storage', (e) => {
    if ((e.key === KEY || e.key === null) && e.newValue !== lastStored) {
      externalChange = true;
      stored = false;
      updateStorageStatus();
    }
  });
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Tab' || !modalKind) return;
      const d = $('#modal .dialog');
      if (!d) return;
      const f = [
        ...d.querySelectorAll(
          'button:not(:disabled),input:not([type=hidden]):not(:disabled),select,textarea,[tabindex="0"]',
        ),
      ].filter((el) => el.getClientRects().length && el.tabIndex >= 0);
      if (!f.length) return;
      if (e.shiftKey && (document.activeElement === f[0] || !d.contains(document.activeElement))) {
        e.preventDefault();
        e.stopImmediatePropagation();
        f.at(-1).focus();
      } else if (
        !e.shiftKey &&
        (document.activeElement === f.at(-1) || !d.contains(document.activeElement))
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        f[0].focus();
      }
    },
    true,
  );

  // Adaptive glass quality uses hardware hints + short, visible-only frame samples. Never sample the intro.
  let autoGlassLevel = (() => {
    const ram = Number(navigator.deviceMemory) || 0,
      cores = Number(navigator.hardwareConcurrency) || 0;
    const support =
      CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)');
    if (!support || (ram && ram <= 2) || (cores && cores <= 2)) return 2;
    if ((ram && ram <= 4) || (cores && cores <= 4)) return 1;
    return 0;
  })();
  let slowSamples = 0,
    fastSamples = 0,
    glassSampling = false;
  const minimumGlassLevel = autoGlassLevel;
  function applyGlassQuality() {
    const mode = state.settings.glassQuality;
    const level = mode === 'light' ? 2 : mode === 'balanced' ? 1 : mode === 'full' ? 0 : autoGlassLevel;
    document.documentElement.dataset.glassQuality = ['full', 'balanced', 'light'][level];
    const label = $('#glass-quality-status');
    if (label)
      label.textContent = bi(
        ['Полный эффект', 'Сбалансированный эффект', 'Облегчённый эффект'][level],
        ['Full effects', 'Balanced effects', 'Light effects'][level],
      );
  }
  function sampleGlassFrames() {
    if (
      glassSampling ||
      document.hidden ||
      state.settings.glassQuality !== 'auto' ||
      document.body.classList.contains('launching')
    )
      return;
    glassSampling = true;
    let prev = 0,
      count = 0,
      slow = 0;
    function frame(now) {
      if (document.hidden || state.settings.glassQuality !== 'auto') {
        glassSampling = false;
        return;
      }
      if (prev) {
        const dt = now - prev;
        count++;
        if (dt > 25) slow++;
      }
      prev = now;
      if (count < 60) {
        requestAnimationFrame(frame);
        return;
      }
      glassSampling = false;
      if (slow / count > 0.35) {
        fastSamples = 0;
        if (++slowSamples >= 2) {
          autoGlassLevel = Math.min(2, autoGlassLevel + 1);
          slowSamples = 0;
          applyGlassQuality();
        }
      } else {
        slowSamples = 0;
        if (slow / count < 0.08 && autoGlassLevel > minimumGlassLevel) {
          if (++fastSamples >= 5) {
            autoGlassLevel--;
            fastSamples = 0;
            applyGlassQuality();
          }
        } else fastSamples = 0;
      }
    }
    requestAnimationFrame(frame);
  }

  afterRender.push(applyGlassQuality);
  setTimeout(sampleGlassFrames, 5000);
  setInterval(sampleGlassFrames, 15000);

  function settings() {
    const template = document.createElement('template');
    template.innerHTML = settingsMarkup();
    template.content.querySelectorAll('select[data-setting]').forEach((sel) => {
      const label = sel.closest('label');
      if (!label) return;
      const caption = [...label.childNodes]
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent)
        .join('')
        .trim();
      const opts = [...sel.options],
        selected = opts.find((o) => o.selected) || opts[0],
        field = document.createElement('div');
      field.className = 'setting-field';
      field.innerHTML = `<span>${esc(caption)}</span><details class="setting-pop"><summary aria-label="${esc(caption)}: ${esc(selected.textContent)}"><span>${esc(selected.textContent)}</span>${icon('down')}</summary><div class="setting-options">${opts.map((o) => `<button type="button" data-setting-choice="${esc(o.value)}" aria-pressed="${o.selected}"><span>${esc(o.textContent)}</span>${o.selected ? icon('check') : ''}</button>`).join('')}</div></details>`;
      sel.hidden = true;
      field.append(sel);
      const status = label.querySelector('#glass-quality-status');
      if (status) field.append(status);
      label.replaceWith(field);
    });
    if (isHosted()) appendInstallPanel(template);
    return template.innerHTML;
  }
  document.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('[data-setting-choice]');
      if (!b) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const field = b.closest('.setting-field'),
        sel = field.querySelector('select[data-setting]');
      if (!sel || ![...sel.options].some((o) => o.value === b.dataset.settingChoice)) return;
      const key = sel.dataset.setting;
      sel.value = b.dataset.settingChoice;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      document
        .querySelector(`.setting-field:has(select[data-setting="${CSS.escape(key)}"]) summary`)
        ?.focus({ preventScroll: true });
    },
    true,
  );
  document.addEventListener(
    'pointerdown',
    (e) => {
      document.querySelectorAll('.setting-pop[open]').forEach((d) => {
        if (!d.contains(e.target)) d.open = false;
      });
    },
    true,
  );

  // Release: shared brand, accessibility, installation and startup.
  function brandMark() {
    return `<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M18 76V24L50 57L82 24V76" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="82" cy="88" r="4.5" fill="currentColor"/></svg>`;
  }
  // Custom icon family: one 24px grid, consistent optical stroke and corner geometry.
  Object.assign(I, {
    home: 'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z',
    calendar:
      'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 10h18M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01',
    chart: 'M4 20h16M7 16v-5M12 16V5M17 16V9',
    focus: 'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l8-8M16 4h4v4',
    inbox: 'M4 5h16l2 11v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-3L4 5ZM2 16h6l2 2h4l2-2h6',
    sublist: 'M4 5h16M4 12h9M4 19h9M18 15v8M14 19h8',
  });

  let installPrompt = null,
    workerError = false;
  const isHosted = () =>
    PWA_ENABLED &&
    'serviceWorker' in navigator &&
    (location.protocol === 'https:' ||
      (location.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)));
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function pwaStatus() {
    const b = $('#pwa-install');
    if (b) {
      b.hidden = !installPrompt || installed();
    }
    const s = $('#pwa-status');
    if (s)
      s.textContent = installed()
        ? bi('Приложение установлено.', 'App installed.')
        : workerError
          ? bi(
              'Не удалось включить офлайн-режим. Обновите страницу.',
              'Offline mode could not start. Reload the page.',
            )
          : navigator.serviceWorker?.controller
            ? bi('Офлайн-режим готов.', 'Offline mode ready.')
            : bi('Подготовка офлайн-режима…', 'Preparing offline access…');
  }
  function appendInstallPanel(tpl) {
    const grid = tpl.content.querySelector('.settings-grid');
    if (grid) {
      const panel = document.createElement('section');
      panel.className = 'panel install-panel';
      panel.innerHTML = `<h2>${bi('Установка приложения', 'Install app')}</h2><p id="pwa-status" class="muted" aria-live="polite"></p><p class="muted">${bi('На iPhone: Safari → Поделиться → На экран «Домой». На компьютере используйте меню установки браузера.', 'On iPhone: Safari → Share → Add to Home Screen. On desktop, use the browser install menu.')}</p><button type="button" class="secondary" id="pwa-install" hidden>${bi('Установить MRSHO', 'Install MRSHO')}</button>`;
      grid.append(panel);
    }
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt = e;
    pwaStatus();
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    pwaStatus();
  });
  document.addEventListener(
    'click',
    (e) => {
      if (!e.target.closest('#pwa-install') || !installPrompt) return;
      e.preventDefault();
      const prompt = installPrompt;
      installPrompt = null;
      prompt
        .prompt()
        .catch(() => {})
        .finally(pwaStatus);
    },
    true,
  );
  function syncNavigationAccessibility() {
    const side = $('.sidebar'),
      toggle = $('.top [data-action="sidebar"]'),
      desktop = innerWidth > 740,
      open = desktop ? !state.settings.collapsed : mobileOpen;
    const drawer = !desktop && open;
    for (const el of document.querySelectorAll('.main,.mobile-nav,.fab')) el.inert = drawer;
    document.body.classList.toggle('drawer-open', drawer);
    if (side) {
      side.inert = !open;
      side.setAttribute('aria-hidden', String(!open));
      side
        .querySelectorAll('nav')
        .forEach((n, i) => n.setAttribute('aria-label', bi('Разделы ' + (i + 1), 'Sections ' + (i + 1))));
    }
    toggle?.setAttribute('aria-expanded', String(open));
  }
  afterRender.push(function syncReleaseAccessibility() {
    const main = $('.main');
    if (main) {
      main.id = 'main';
      main.tabIndex = -1;
    }
    const h = $('.content h1');
    if (h) {
      h.id = 'screen-heading';
      h.tabIndex = -1;
    }
    syncNavigationAccessibility();
    pwaStatus();
    document.querySelectorAll('.time-wheel').forEach((w, i) => {
      w.setAttribute('aria-label', i === 0 ? bi('Часы', 'Hours') : bi('Минуты', 'Minutes'));
    });
  });
  afterRender.push(() => {
    const menu = $('.task-pop');
    if (menu) {
      const r = menu.getBoundingClientRect(),
        gap = innerWidth <= 740 ? 94 : 20;
      if (r.bottom > innerHeight - gap && r.top > r.height + 85) menu.classList.add('pop-up');
      else if (r.bottom > innerHeight - gap) menu.scrollIntoView({ block: 'center' });
      if (!menu.matches(':focus-within')) menu.querySelector('button')?.focus({ preventScroll: true });
    }
    if (mobileOpen && innerWidth <= 740 && !modalKind)
      document.querySelector('.sidebar .nav button')?.focus({ preventScroll: true });
  });

  // Escape closes an open custom dropdown before closing an entire task dialog.
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape') return;
      const d = e.target.closest('.setting-pop[open]');
      if (d) {
        e.preventDefault();
        e.stopImmediatePropagation();
        d.open = false;
        d.querySelector('summary')?.focus();
        return;
      }
      const picker =
        e.target.closest('.picker-field') ||
        document.querySelector('.picker-field:has(.picker-menu:not([hidden]))');
      if (picker && picker.querySelector('.picker-menu:not([hidden])')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closePicker(picker);
        picker.querySelector('[data-picker-open]')?.focus();
      }
    },
    true,
  );
  // Keyboard navigation moves focus to the new heading after the original handler rerenders.
  document.addEventListener(
    'click',
    (e) => {
      const button = e.target.closest('[data-action="navigate"],[data-action="sidebar"]');
      if (!button || e.detail !== 0) return;
      const sidebar = button.dataset.action === 'sidebar';
      requestAnimationFrame(() => {
        if (sidebar) {
          const dest =
            innerWidth <= 740 && mobileOpen ? $('.sidebar .nav button') : $('.top [data-action="sidebar"]');
          dest?.focus({ preventScroll: true });
        } else $('#screen-heading')?.focus({ preventScroll: true });
      });
    },
    true,
  );
  let lastDesktop = innerWidth > 740;
  window.addEventListener('resize', () => {
    const desktop = innerWidth > 740;
    if (desktop !== lastDesktop) {
      lastDesktop = desktop;
      if (desktop) mobileOpen = false;
      syncNavigationAccessibility();
    }
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (state.settings.theme === 'system') applyTheme();
  });
  async function startApplication() {
    await acquireWriter();
    if (lastStored === null && corruptRaw === null && writerMode !== 'blocked') persist();
    restoreImportedFocus();
    render();
    const intro = $('#intro');
    let repeatLaunch = false;
    try {
      repeatLaunch = localStorage.getItem('mrsho.daily.seen') === '1';
      localStorage.setItem('mrsho.daily.seen', '1');
    } catch {}
    if (!state.settings.motion || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      intro.hidden = true;
    } else {
      if (repeatLaunch) document.body.classList.add('quick-launch');
      const finish = () => {
        if (intro.hidden) return;
        intro.hidden = true;
        document.body.classList.remove('launching', 'quick-launch');
      };
      intro.addEventListener('animationend', (e) => {
        if (e.target === intro) finish();
      });
      document.body.classList.add('launching');
      for (const event of ['pointerdown', 'keydown'])
        window.addEventListener(event, finish, { once: true, capture: true });
      setTimeout(finish, repeatLaunch ? 410 : 1600);
    }
    if (isHosted()) {
      for (const [rel, href] of [
        ['manifest', './manifest.webmanifest'],
        ['apple-touch-icon', './icons/app-180.png'],
      ]) {
        const l = document.createElement('link');
        l.rel = rel;
        l.href = href;
        document.head.append(l);
      }
    }
    if (isHosted() && 'serviceWorker' in navigator) {
      const registerWorker = async () => {
        try {
          const registration = await navigator.serviceWorker.register('./sw.js', {
            scope: './',
            updateViaCache: 'none',
          });
          const watch = () => {
            const installing = registration.installing;
            if (installing)
              installing.addEventListener('statechange', () => {
                if (installing.state === 'redundant' && !registration.active) {
                  workerError = true;
                  pwaStatus();
                }
              });
          };
          watch();
          registration.addEventListener('updatefound', watch);
          await navigator.serviceWorker.ready;
          workerError = false;
          pwaStatus();
        } catch {
          workerError = true;
          pwaStatus();
        }
      };
      if (document.readyState === 'complete') registerWorker();
      else window.addEventListener('load', registerWorker, { once: true });
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (navigator.serviceWorker.controller) workerError = false;
        pwaStatus();
      });
    }
  }
  startApplication().catch((error) => {
    console.error(error);
    document.body.classList.remove('launching');
    const intro = $('#intro');
    if (intro) intro.hidden = true;
    $('#app').textContent = 'Не удалось открыть список задач. Перезагрузите страницу.';
  });
})();
