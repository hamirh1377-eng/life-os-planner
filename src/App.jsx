import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Pill,
  Wallet,
  Target,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Sun,
  Moon,
  Download,
  Upload,
  CheckCircle2,
  Clock,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  ChevronLeft,
  Sunrise,
  CloudSun,
  Sunset,
  AlertCircle,
} from 'lucide-react';

const DAYS_OF_WEEK = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];

const TIME_SLOTS = [
  { id: 'morning', label: 'صبح', icon: Sunrise, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { id: 'noon', label: 'ظهر', icon: CloudSun, color: 'text-sky-500', bg: 'bg-sky-500/10' },
  { id: 'night', label: 'شب', icon: Sunset, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
];

const STORAGE_KEYS = {
  meds: 'lifeos_public_v1_meds',
  routines: 'lifeos_public_v1_routines',
  tasks: 'lifeos_public_v1_tasks',
  accounts: 'lifeos_public_v1_accounts',
  transactions: 'lifeos_public_v1_transactions',
  goals: 'lifeos_public_v1_goals',
  logs: 'lifeos_public_v1_logs',
  dark: 'lifeos_public_v1_dark',
};

const getTodayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const getPersianDayName = (date = new Date()) => {
  const map = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
  return map[date.getDay()];
};

const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return num.toLocaleString('fa-IR');
};

function useLocalStorage(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [key, state]);

  return [state, setState];
}

function Modal({ open, onClose, title, children, dark }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4">
      <div
        className={`w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl border max-h-[90vh] overflow-y-auto transition-all ${
          dark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div
          className={`flex items-center justify-between px-5 py-4 border-b sticky top-0 z-10 ${
            dark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'
          }`}
        >
          <h3 className="font-bold text-base">{title}</h3>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-xl transition ${
              dark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, description, actionLabel, onAction, dark }) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-10 px-4 rounded-2xl border border-dashed ${
        dark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-slate-50/70'
      }`}
    >
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 ${
          dark ? 'bg-slate-800 text-slate-400' : 'bg-white text-slate-400 shadow-sm'
        }`}
      >
        <Icon className="w-6 h-6" />
      </div>
      <p className="font-semibold text-sm mb-1">{title}</p>
      <p className={`text-xs max-w-xs mb-4 leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 active:scale-95 transition dark:bg-indigo-600 dark:hover:bg-indigo-500"
        >
          <Plus className="w-4 h-4" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default function App() {
  const [dark, setDark] = useLocalStorage(STORAGE_KEYS.dark, false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDay, setSelectedDay] = useState(getPersianDayName());
  const todayKey = useMemo(() => getTodayKey(), []);

  // Core data (completely empty by default)
  const [meds, setMeds] = useLocalStorage(STORAGE_KEYS.meds, []);
  const [routines, setRoutines] = useLocalStorage(STORAGE_KEYS.routines, []);
  const [tasks, setTasks] = useLocalStorage(STORAGE_KEYS.tasks, []);
  const [accounts, setAccounts] = useLocalStorage(STORAGE_KEYS.accounts, []);
  const [transactions, setTransactions] = useLocalStorage(STORAGE_KEYS.transactions, []);
  const [goals, setGoals] = useLocalStorage(STORAGE_KEYS.goals, []);
  const [logs, setLogs] = useLocalStorage(STORAGE_KEYS.logs, {}); // { [dateKey]: { meds: {id: bool}, routines: {id: bool} } }

  // Modal state
  const [modal, setModal] = useState({ type: null, item: null });
  const fileInputRef = useRef(null);

  // Quick form states
  const [medForm, setMedForm] = useState({ name: '', dose: '', slot: 'morning' });
  const [routineForm, setRoutineForm] = useState({ title: '', category: 'عمومی', time: '', hours: 1, days: DAYS_OF_WEEK });
  const [taskForm, setTaskForm] = useState({ title: '', note: '' });
  const [accountForm, setAccountForm] = useState({ name: '', type: 'بانکی', balance: '' });
  const [trxForm, setTrxForm] = useState({ type: 'expense', amount: '', category: '', accountId: '', note: '' });
  const [goalForm, setGoalForm] = useState({ title: '', category: 'شخصی', progress: 0, deadline: '' });

  // Today logs helper
  const todayLogs = logs[todayKey] || { meds: {}, routines: {} };

  const toggleMedLog = (id) => {
    setLogs((prev) => {
      const current = prev[todayKey] || { meds: {}, routines: {} };
      return {
        ...prev,
        [todayKey]: {
          ...current,
          meds: { ...current.meds, [id]: !current.meds?.[id] },
        },
      };
    });
  };

  const toggleRoutineLog = (id) => {
    setLogs((prev) => {
      const current = prev[todayKey] || { meds: {}, routines: {} };
      return {
        ...prev,
        [todayKey]: {
          ...current,
          routines: { ...current.routines, [id]: !current.routines?.[id] },
        },
      };
    });
  };

  // Filtered items for selected day
  const dayRoutines = useMemo(
    () => routines.filter((r) => Array.isArray(r.days) && r.days.includes(selectedDay)),
    [routines, selectedDay]
  );

  const todayTasks = useMemo(() => tasks.filter((t) => t.date === todayKey), [tasks, todayKey]);

  // Financial calculations
  const totalAccountsBalance = useMemo(
    () => accounts.reduce((sum, a) => sum + (Number(a.balance) || 0), 0),
    [accounts]
  );

  const totalIncome = useMemo(
    () => transactions.filter((t) => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0),
    [transactions]
  );

  const totalExpense = useMemo(
    () => transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0),
    [transactions]
  );

  const netCashflow = totalIncome - totalExpense;

  // Progress metrics
  const routineDoneCount = dayRoutines.filter((r) => todayLogs.routines?.[r.id]).length;
  const routinePercent = dayRoutines.length > 0 ? Math.round((routineDoneCount / dayRoutines.length) * 100) : 0;

  // Open modal helpers
  const openAddMed = (slot = 'morning') => {
    setMedForm({ name: '', dose: '', slot });
    setModal({ type: 'med', item: null });
  };
  const openEditMed = (item) => {
    setMedForm({ name: item.name, dose: item.dose || '', slot: item.slot || 'morning' });
    setModal({ type: 'med', item });
  };

  const openAddRoutine = () => {
    setRoutineForm({ title: '', category: 'عمومی', time: '', hours: 1, days: [selectedDay] });
    setModal({ type: 'routine', item: null });
  };
  const openEditRoutine = (item) => {
    setRoutineForm({
      title: item.title,
      category: item.category || 'عمومی',
      time: item.time || '',
      hours: item.hours || 1,
      days: item.days || [],
    });
    setModal({ type: 'routine', item });
  };

  const openAddTask = () => {
    setTaskForm({ title: '', note: '' });
    setModal({ type: 'task', item: null });
  };
  const openEditTask = (item) => {
    setTaskForm({ title: item.title, note: item.note || '' });
    setModal({ type: 'task', item });
  };

  const openAddAccount = () => {
    setAccountForm({ name: '', type: 'بانکی', balance: '' });
    setModal({ type: 'account', item: null });
  };
  const openEditAccount = (item) => {
    setAccountForm({ name: item.name, type: item.type || 'بانکی', balance: String(item.balance ?? '') });
    setModal({ type: 'account', item });
  };

  const openAddTrx = (type = 'expense') => {
    setTrxForm({ type, amount: '', category: '', accountId: accounts[0]?.id || '', note: '' });
    setModal({ type: 'trx', item: null });
  };
  const openEditTrx = (item) => {
    setTrxForm({
      type: item.type,
      amount: String(item.amount ?? ''),
      category: item.category || '',
      accountId: item.accountId || '',
      note: item.note || '',
    });
    setModal({ type: 'trx', item });
  };

  const openAddGoal = () => {
    setGoalForm({ title: '', category: 'شخصی', progress: 0, deadline: '' });
    setModal({ type: 'goal', item: null });
  };
  const openEditGoal = (item) => {
    setGoalForm({
      title: item.title,
      category: item.category || 'شخصی',
      progress: Number(item.progress) || 0,
      deadline: item.deadline || '',
    });
    setModal({ type: 'goal', item });
  };

  // Save handlers
  const saveMed = (e) => {
    e.preventDefault();
    if (!medForm.name.trim()) return;
    if (modal.item) {
      setMeds((prev) => prev.map((m) => (m.id === modal.item.id ? { ...m, ...medForm } : m)));
    } else {
      setMeds((prev) => [...prev, { id: Date.now().toString(), ...medForm }]);
    }
    setModal({ type: null, item: null });
  };

  const saveRoutine = (e) => {
    e.preventDefault();
    if (!routineForm.title.trim() || routineForm.days.length === 0) return;
    if (modal.item) {
      setRoutines((prev) => prev.map((r) => (r.id === modal.item.id ? { ...r, ...routineForm } : r)));
    } else {
      setRoutines((prev) => [...prev, { id: Date.now().toString(), ...routineForm }]);
    }
    setModal({ type: null, item: null });
  };

  const saveTask = (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;
    if (modal.item) {
      setTasks((prev) => prev.map((t) => (t.id === modal.item.id ? { ...t, ...taskForm } : t)));
    } else {
      setTasks((prev) => [
        ...prev,
        { id: Date.now().toString(), title: taskForm.title, note: taskForm.note, done: false, date: todayKey },
      ]);
    }
    setModal({ type: null, item: null });
  };

  const saveAccount = (e) => {
    e.preventDefault();
    if (!accountForm.name.trim()) return;
    const payload = { ...accountForm, balance: Number(accountForm.balance) || 0 };
    if (modal.item) {
      setAccounts((prev) => prev.map((a) => (a.id === modal.item.id ? { ...a, ...payload } : a)));
    } else {
      setAccounts((prev) => [...prev, { id: Date.now().toString(), ...payload }]);
    }
    setModal({ type: null, item: null });
  };

  const saveTrx = (e) => {
    e.preventDefault();
    const amountNum = Number(trxForm.amount);
    if (!amountNum || amountNum <= 0) return;
    const payload = { ...trxForm, amount: amountNum, date: modal.item?.date || todayKey };
    if (modal.item) {
      setTransactions((prev) => prev.map((t) => (t.id === modal.item.id ? { ...t, ...payload } : t)));
    } else {
      setTransactions((prev) => [{ id: Date.now().toString(), ...payload }, ...prev]);
    }
    setModal({ type: null, item: null });
  };

  const saveGoal = (e) => {
    e.preventDefault();
    if (!goalForm.title.trim()) return;
    const payload = { ...goalForm, progress: Math.min(100, Math.max(0, Number(goalForm.progress) || 0)) };
    if (modal.item) {
      setGoals((prev) => prev.map((g) => (g.id === modal.item.id ? { ...g, ...payload } : g)));
    } else {
      setGoals((prev) => [...prev, { id: Date.now().toString(), ...payload }]);
    }
    setModal({ type: null, item: null });
  };

  // Backup / Restore JSON
  const handleExport = () => {
    const data = { meds, routines, tasks, accounts, transactions, goals, logs, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `life-os-backup-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (Array.isArray(parsed.meds)) setMeds(parsed.meds);
        if (Array.isArray(parsed.routines)) setRoutines(parsed.routines);
        if (Array.isArray(parsed.tasks)) setTasks(parsed.tasks);
        if (Array.isArray(parsed.accounts)) setAccounts(parsed.accounts);
        if (Array.isArray(parsed.transactions)) setTransactions(parsed.transactions);
        if (Array.isArray(parsed.goals)) setGoals(parsed.goals);
        if (parsed.logs && typeof parsed.logs === 'object') setLogs(parsed.logs);
        alert('اطلاعات با موفقیت بازیابی شد.');
      } catch {
        alert('فایل پشتیبان نامعتبر است.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const navItems = [
    { id: 'dashboard', label: 'امروز', icon: LayoutDashboard },
    { id: 'weekly', label: 'هفتگی', icon: CalendarDays },
    { id: 'meds', label: 'داروها', icon: Pill },
    { id: 'finance', label: 'مالی', icon: Wallet },
    { id: 'goals', label: 'اهداف', icon: Target },
  ];

  const cardCls = dark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/80 text-slate-900 shadow-sm';

  const inputCls = dark
    ? 'w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'
    : 'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900';

  const persianDateStr = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'full' }).format(new Date());
    } catch {
      return todayKey;
    }
  }, [todayKey]);

  return (
    <div
      dir="rtl"
      className={`min-h-screen flex flex-col lg:flex-row transition-colors duration-200 ${
        dark ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:w-64 lg:flex-col border-l p-5 sticky top-0 h-screen ${
          dark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-3 mb-8 px-1">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-700 text-white flex items-center justify-center font-extrabold text-sm shadow">
            OS
          </div>
          <div>
            <h1 className="font-extrabold text-base leading-tight">پلنر شخصی</h1>
            <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>نسخه خام و اختصاصی</p>
          </div>
        </div>

        <nav className="space-y-1.5 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition ${
                  active
                    ? dark
                      ? 'bg-indigo-600 text-white shadow'
                      : 'bg-slate-900 text-white shadow'
                    : dark
                    ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={() => setDark(!dark)}
          className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl border text-xs font-medium transition ${
            dark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
          }`}
        >
          {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          {dark ? 'حالت روشن' : 'حالت تاریک'}
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pb-24 lg:pb-10">
        {/* Top Mobile/Desktop Header */}
        <header
          className={`sticky top-0 z-30 border-b px-4 sm:px-6 py-3.5 flex items-center justify-between backdrop-blur-md ${
            dark ? 'bg-slate-950/85 border-slate-800' : 'bg-slate-50/85 border-slate-200/80'
          }`}
        >
          <div>
            <h2 className="font-extrabold text-lg sm:text-xl">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h2>
            <p className={`text-xs mt-0.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{persianDateStr}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDark(!dark)}
              className={`lg:hidden p-2.5 rounded-xl border ${
                dark ? 'border-slate-700 bg-slate-900 text-amber-400' : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
          {/* ================= DASHBOARD ================= */}
          {activeTab === 'dashboard' && (
            <>
              {/* Day Switcher */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {DAYS_OF_WEEK.map((day) => {
                  const active = selectedDay === day;
                  return (
                    <button
                      key={day}
                      onClick={() => setSelectedDay(day)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition border ${
                        active
                          ? dark
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-slate-900 border-slate-900 text-white'
                          : dark
                          ? 'bg-slate-900 border-slate-800 text-slate-400'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>روتین‌های {selectedDay}</p>
                  <p className="text-2xl font-extrabold">{routinePercent.toLocaleString('fa-IR')}٪</p>
                  <div className={`h-1.5 rounded-full mt-2.5 overflow-hidden ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${routinePercent}%` }}
                    />
                  </div>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>کارهای متفرقه امروز</p>
                  <p className="text-2xl font-extrabold">
                    {todayTasks.filter((t) => t.done).length.toLocaleString('fa-IR')} / {todayTasks.length.toLocaleString('fa-IR')}
                  </p>
                  <p className={`text-[11px] mt-1.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>ثبت‌شده برای امروز</p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>تراز نقدی ثبت‌شده</p>
                  <p className={`text-lg sm:text-xl font-extrabold ${netCashflow >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {formatCurrency(netCashflow)}
                  </p>
                  <p className={`text-[11px] mt-1.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>تومان</p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>مجموع حساب‌ها</p>
                  <p className="text-lg sm:text-xl font-extrabold">{formatCurrency(totalAccountsBalance)}</p>
                  <p className={`text-[11px] mt-1.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                    {accounts.length.toLocaleString('fa-IR')} حساب فعال
                  </p>
                </div>
              </div>

              {/* Meds by Slot */}
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-base flex items-center gap-2">
                    <Pill className="w-5 h-5 text-indigo-500" />
                    داروها و مکمل‌های امروز
                  </h3>
                  <button
                    onClick={() => openAddMed('morning')}
                    className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition"
                  >
                    <Plus className="w-4 h-4" /> افزودن
                  </button>
                </div>

                {meds.length === 0 ? (
                  <EmptyState
                    icon={Pill}
                    title="هنوز دارویی ثبت نشده"
                    description="داروها یا مکمل‌های خود را با تفکیک وعده صبح، ظهر و شب اضافه کنید."
                    actionLabel="افزودن اولین دارو"
                    onAction={() => openAddMed('morning')}
                    dark={dark}
                  />
                ) : (
                  <div className="grid sm:grid-cols-3 gap-3">
                    {TIME_SLOTS.map((slot) => {
                      const SlotIcon = slot.icon;
                      const slotMeds = meds.filter((m) => m.slot === slot.id);
                      const doneCount = slotMeds.filter((m) => todayLogs.meds?.[m.id]).length;
                      return (
                        <div
                          key={slot.id}
                          className={`p-3.5 rounded-2xl border ${
                            dark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50/70 border-slate-200/60'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2.5">
                            <div className="flex items-center gap-2">
                              <span className={`p-1.5 rounded-lg ${slot.bg}`}>
                                <SlotIcon className={`w-4 h-4 ${slot.color}`} />
                              </span>
                              <span className="font-bold text-sm">{slot.label}</span>
                            </div>
                            <span className={`text-[11px] font-bold ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                              {doneCount.toLocaleString('fa-IR')}/{slotMeds.length.toLocaleString('fa-IR')}
                            </span>
                          </div>
                          {slotMeds.length === 0 ? (
                            <p className={`text-xs py-3 text-center ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                              موردی ثبت نشده
                            </p>
                          ) : (
                            <div className="space-y-2">
                              {slotMeds.map((med) => {
                                const checked = !!todayLogs.meds?.[med.id];
                                return (
                                  <button
                                    key={med.id}
                                    onClick={() => toggleMedLog(med.id)}
                                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-right transition ${
                                      checked
                                        ? dark
                                          ? 'bg-emerald-500/10 border-emerald-500/30'
                                          : 'bg-emerald-50 border-emerald-200'
                                        : dark
                                        ? 'bg-slate-900 border-slate-700'
                                        : 'bg-white border-slate-200'
                                    }`}
                                  >
                                    <div>
                                      <p className={`text-xs font-bold ${checked ? 'line-through opacity-60' : ''}`}>
                                        {med.name}
                                      </p>
                                      {med.dose && (
                                        <p className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                          {med.dose}
                                        </p>
                                      )}
                                    </div>
                                    <div
                                      className={`w-5 h-5 rounded-lg flex items-center justify-center border ${
                                        checked
                                          ? 'bg-emerald-500 border-emerald-500 text-white'
                                          : dark
                                          ? 'border-slate-600'
                                          : 'border-slate-300'
                                      }`}
                                    >
                                      {checked && <Check className="w-3.5 h-3.5" />}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Day Routines & Misc Tasks */}
              <div className="grid lg:grid-cols-2 gap-4">
                <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base flex items-center gap-2">
                      <CalendarDays className="w-5 h-5 text-emerald-500" />
                      روتین‌های {selectedDay}
                    </h3>
                    <button
                      onClick={openAddRoutine}
                      className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    >
                      <Plus className="w-4 h-4" /> افزودن
                    </button>
                  </div>
                  {dayRoutines.length === 0 ? (
                    <EmptyState
                      icon={CalendarDays}
                      title={`روتینی برای ${selectedDay} ندارید`}
                      description="کارهای ثابت روزهای هفته (مثل ورزش، کلاس یا مطالعه) را اضافه کنید."
                      actionLabel="افزودن روتین"
                      onAction={openAddRoutine}
                      dark={dark}
                    />
                  ) : (
                    <div className="space-y-2.5">
                      {dayRoutines.map((r) => {
                        const checked = !!todayLogs.routines?.[r.id];
                        return (
                          <div
                            key={r.id}
                            className={`flex items-center justify-between p-3 rounded-2xl border transition ${
                              checked
                                ? dark
                                  ? 'bg-emerald-500/10 border-emerald-500/30'
                                  : 'bg-emerald-50 border-emerald-200'
                                : dark
                                ? 'bg-slate-800/50 border-slate-700'
                                : 'bg-slate-50 border-slate-200/70'
                            }`}
                          >
                            <button
                              onClick={() => toggleRoutineLog(r.id)}
                              className="flex items-center gap-3 flex-1 text-right"
                            >
                              <div
                                className={`w-5 h-5 rounded-lg flex items-center justify-center border shrink-0 ${
                                  checked
                                    ? 'bg-emerald-500 border-emerald-500 text-white'
                                    : dark
                                    ? 'border-slate-600'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {checked && <Check className="w-3.5 h-3.5" />}
                              </div>
                              <div>
                                <p className={`text-sm font-bold ${checked ? 'line-through opacity-60' : ''}`}>
                                  {r.title}
                                </p>
                                <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                  {r.category} {r.time ? `• ${r.time}` : ''} • {r.hours} ساعت
                                </p>
                              </div>
                            </button>
                            <button
                              onClick={() => openEditRoutine(r)}
                              className={`p-1.5 rounded-lg ${dark ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-400 hover:bg-slate-200'}`}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-sky-500" />
                      کارهای متفرقه امروز
                    </h3>
                    <button
                      onClick={openAddTask}
                      className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400"
                    >
                      <Plus className="w-4 h-4" /> افزودن
                    </button>
                  </div>
                  {todayTasks.length === 0 ? (
                    <EmptyState
                      icon={CheckCircle2}
                      title="لیست کارهای امروز خالی است"
                      description="کارهای یک‌بارمصرف و فوری امروزتان را اینجا بنویسید."
                      actionLabel="افزودن کار جدید"
                      onAction={openAddTask}
                      dark={dark}
                    />
                  ) : (
                    <div className="space-y-2.5">
                      {todayTasks.map((t) => (
                        <div
                          key={t.id}
                          className={`flex items-center justify-between p-3 rounded-2xl border ${
                            t.done
                              ? dark
                                ? 'bg-sky-500/10 border-sky-500/30'
                                : 'bg-sky-50 border-sky-200'
                              : dark
                              ? 'bg-slate-800/50 border-slate-700'
                              : 'bg-slate-50 border-slate-200/70'
                          }`}
                        >
                          <button
                            onClick={() =>
                              setTasks((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))
                            }
                            className="flex items-center gap-3 flex-1 text-right"
                          >
                            <div
                              className={`w-5 h-5 rounded-lg flex items-center justify-center border shrink-0 ${
                                t.done
                                  ? 'bg-sky-500 border-sky-500 text-white'
                                  : dark
                                  ? 'border-slate-600'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {t.done && <Check className="w-3.5 h-3.5" />}
                            </div>
                            <div>
                              <p className={`text-sm font-bold ${t.done ? 'line-through opacity-60' : ''}`}>
                                {t.title}
                              </p>
                              {t.note && (
                                <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.note}</p>
                              )}
                            </div>
                          </button>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditTask(t)}
                              className={`p-1.5 rounded-lg ${dark ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-400 hover:bg-slate-200'}`}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setTasks((prev) => prev.filter((x) => x.id !== t.id))}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </>
          )}

          {/* ================= WEEKLY ================= */}
          {activeTab === 'weekly' && (
            <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-base">مدیریت روتین‌های هفتگی</h3>
                <button
                  onClick={openAddRoutine}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600"
                >
                  <Plus className="w-4 h-4" /> روتین جدید
                </button>
              </div>

              {routines.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="برنامه هفتگی هنوز خالی است"
                  description="کلاس‌ها، تمرین‌ها و کارهای ثابت هر روز هفته را ثبت کنید تا در داشبورد روزانه خودکار ظاهر شوند."
                  actionLabel="افزودن اولین روتین"
                  onAction={openAddRoutine}
                  dark={dark}
                />
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {DAYS_OF_WEEK.map((day) => {
                    const items = routines.filter((r) => r.days?.includes(day));
                    const totalHrs = items.reduce((s, r) => s + (Number(r.hours) || 0), 0);
                    return (
                      <div
                        key={day}
                        className={`p-4 rounded-2xl border ${
                          dark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200/70'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-extrabold text-sm">{day}</h4>
                          <span className={`text-[11px] font-bold ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                            {totalHrs.toLocaleString('fa-IR')} ساعت
                          </span>
                        </div>
                        {items.length === 0 ? (
                          <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>بدون برنامه ثابت</p>
                        ) : (
                          <div className="space-y-2">
                            {items.map((r) => (
                              <div
                                key={r.id}
                                className={`flex items-center justify-between p-2.5 rounded-xl border ${
                                  dark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
                                }`}
                              >
                                <div>
                                  <p className="text-xs font-bold">{r.title}</p>
                                  <p className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                    {r.time || r.category} • {r.hours} س
                                  </p>
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => openEditRoutine(r)}
                                    className="p-1 text-slate-400 hover:text-indigo-500"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setRoutines((prev) => prev.filter((x) => x.id !== r.id))}
                                    className="p-1 text-slate-400 hover:text-rose-500"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* ================= MEDS ================= */}
          {activeTab === 'meds' && (
            <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-base">مدیریت داروها و مکمل‌ها</h3>
                <button
                  onClick={() => openAddMed('morning')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600"
                >
                  <Plus className="w-4 h-4" /> افزودن دارو
                </button>
              </div>
              {meds.length === 0 ? (
                <EmptyState
                  icon={Pill}
                  title="لیست داروها خالی است"
                  description="داروها یا مکمل‌های خود را با وعده مصرف (صبح/ظهر/شب) اضافه کنید."
                  actionLabel="افزودن اولین دارو"
                  onAction={() => openAddMed('morning')}
                  dark={dark}
                />
              ) : (
                <div className="grid sm:grid-cols-3 gap-4">
                  {TIME_SLOTS.map((slot) => {
                    const Icon = slot.icon;
                    const list = meds.filter((m) => m.slot === slot.id);
                    return (
                      <div
                        key={slot.id}
                        className={`p-4 rounded-2xl border ${
                          dark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200/70'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Icon className={`w-4 h-4 ${slot.color}`} />
                            <h4 className="font-bold text-sm">{slot.label}</h4>
                          </div>
                          <button
                            onClick={() => openAddMed(slot.id)}
                            className="p-1 rounded-lg bg-slate-500/10 hover:bg-slate-500/20"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="space-y-2">
                          {list.map((m) => (
                            <div
                              key={m.id}
                              className={`flex items-center justify-between p-3 rounded-xl border ${
                                dark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
                              }`}
                            >
                              <div>
                                <p className="text-sm font-bold">{m.name}</p>
                                {m.dose && (
                                  <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                    {m.dose}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                <button onClick={() => openEditMed(m)} className="p-1.5 text-slate-400 hover:text-indigo-500">
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setMeds((prev) => prev.filter((x) => x.id !== m.id))}
                                  className="p-1.5 text-slate-400 hover:text-rose-500"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* ================= FINANCE ================= */}
          {activeTab === 'finance' && (
            <div className="space-y-5">
              {/* Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>جمع درآمد</p>
                  <p className="text-xl font-extrabold text-emerald-500 mt-1">{formatCurrency(totalIncome)} تومان</p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>جمع هزینه</p>
                  <p className="text-xl font-extrabold text-rose-500 mt-1">{formatCurrency(totalExpense)} تومان</p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>مجموع موجودی حساب‌ها</p>
                  <p className="text-xl font-extrabold mt-1">{formatCurrency(totalAccountsBalance)} تومان</p>
                </div>
              </div>

              {/* Accounts */}
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-base">حساب‌ها و دارایی‌ها</h3>
                  <button
                    onClick={openAddAccount}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold"
                  >
                    <Plus className="w-4 h-4" /> افزودن حساب
                  </button>
                </div>
                {accounts.length === 0 ? (
                  <EmptyState
                    icon={Wallet}
                    title="حسابی ثبت نشده"
                    description="کارت‌های بانکی، کیف پول یا صندوق‌های سرمایه‌گذاری خود را اضافه کنید."
                    actionLabel="افزودن حساب"
                    onAction={openAddAccount}
                    dark={dark}
                  />
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {accounts.map((a) => (
                      <div
                        key={a.id}
                        className={`p-4 rounded-2xl border flex items-center justify-between ${
                          dark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200/70'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-sm">{a.name}</p>
                          <p className={`text-[11px] mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{a.type}</p>
                          <p className="font-extrabold text-sm">{formatCurrency(a.balance)} تومان</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEditAccount(a)} className="p-1.5 text-slate-400 hover:text-indigo-500">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setAccounts((prev) => prev.filter((x) => x.id !== a.id))}
                            className="p-1.5 text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Transactions */}
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <h3 className="font-bold text-base">تراکنش‌های اخیر</h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openAddTrx('income')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold"
                    >
                      <TrendingUp className="w-4 h-4" /> درآمد
                    </button>
                    <button
                      onClick={() => openAddTrx('expense')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold"
                    >
                      <TrendingDown className="w-4 h-4" /> هزینه
                    </button>
                  </div>
                </div>
                {transactions.length === 0 ? (
                  <EmptyState
                    icon={Wallet}
                    title="تراکنشی ثبت نشده"
                    description="اولین درآمد یا هزینه خود را ثبت کنید تا گزارش مالی محاسبه شود."
                    actionLabel="ثبت تراکنش"
                    onAction={() => openAddTrx('expense')}
                    dark={dark}
                  />
                ) : (
                  <div className="space-y-2">
                    {transactions.map((t) => (
                      <div
                        key={t.id}
                        className={`flex items-center justify-between p-3 rounded-2xl border ${
                          dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200/70'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-sm">{t.category || (t.type === 'income' ? 'درآمد' : 'هزینه')}</p>
                          <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                            {t.date} {t.note ? `• ${t.note}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`font-extrabold text-sm ${t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {t.type === 'income' ? '+' : '-'}
                            {formatCurrency(t.amount)}
                          </span>
                          <button onClick={() => openEditTrx(t)} className="p-1 text-slate-400 hover:text-indigo-500">
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setTransactions((prev) => prev.filter((x) => x.id !== t.id))}
                            className="p-1 text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ================= GOALS & BACKUP ================= */}
          {activeTab === 'goals' && (
            <div className="space-y-5">
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-base">اهداف شخصی</h3>
                  <button
                    onClick={openAddGoal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600"
                  >
                    <Plus className="w-4 h-4" /> هدف جدید
                  </button>
                </div>
                {goals.length === 0 ? (
                  <EmptyState
                    icon={Target}
                    title="هنوز هدفی ثبت نشده"
                    description="اهداف کوتاه‌مدت یا بلندمدت خود را بسازید و درصد پیشرفتشان را دنبال کنید."
                    actionLabel="افزودن اولین هدف"
                    onAction={openAddGoal}
                    dark={dark}
                  />
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {goals.map((g) => (
                      <div
                        key={g.id}
                        className={`p-4 rounded-2xl border ${
                          dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200/70'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-bold text-sm">{g.title}</p>
                            <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                              {g.category} {g.deadline ? `• سررسید: ${g.deadline}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEditGoal(g)} className="p-1 text-slate-400 hover:text-indigo-500">
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setGoals((prev) => prev.filter((x) => x.id !== g.id))}
                              className="p-1 text-slate-400 hover:text-rose-500"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span>پیشرفت</span>
                          <span className="font-bold">{Number(g.progress).toLocaleString('fa-IR')}٪</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={g.progress}
                          onChange={(e) =>
                            setGoals((prev) =>
                              prev.map((x) => (x.id === g.id ? { ...x, progress: Number(e.target.value) } : x))
                            )
                          }
                          className="w-full accent-indigo-600"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Backup / Restore */}
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <h3 className="font-bold text-base mb-1">پشتیبان‌گیری و بازیابی اطلاعات</h3>
                <p className={`text-xs mb-4 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  تمامی اطلاعات شما فقط روی همین دستگاه ذخیره می‌شود. می‌توانید فایل بکاپ JSON دانلود یا بازیابی کنید.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleExport}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600"
                  >
                    <Download className="w-4 h-4" /> دانلود بکاپ (JSON)
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold ${
                      dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Upload className="w-4 h-4" /> بازیابی از فایل
                  </button>
                  <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className={`lg:hidden fixed bottom-0 inset-x-0 z-40 border-t px-2 py-2 flex items-center justify-around backdrop-blur-lg ${
          dark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'
        }`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition ${
                active ? (dark ? 'text-indigo-400' : 'text-slate-900') : dark ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'scale-110' : ''} transition-transform`} />
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ================= MODALS ================= */}
      {/* Med Modal */}
      <Modal
        open={modal.type === 'med'}
        onClose={() => setModal({ type: null, item: null })}
        title={modal.item ? 'ویرایش دارو / مکمل' : 'افزودن دارو / مکمل'}
        dark={dark}
      >
        <form onSubmit={saveMed} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">نام دارو یا مکمل</label>
            <input
              required
              value={medForm.name}
              onChange={(e) => setMedForm({ ...medForm, name: e.target.value })}
              placeholder="مثلاً ویتامین D3"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">مقدار / دوز (اختیاری)</label>
            <input
              value={medForm.dose}
              onChange={(e) => setMedForm({ ...medForm, dose: e.target.value })}
              placeholder="مثلاً ۱ قرص یا ۱۰۰۰ واحد"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">زمان مصرف</label>
            <div className="grid grid-cols-3 gap-2">
              {TIME_SLOTS.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => setMedForm({ ...medForm, slot: s.id })}
                  className={`py-2.5 rounded-xl border text-xs font-bold transition ${
                    medForm.slot === s.id
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : dark
                      ? 'border-slate-700 bg-slate-800 text-slate-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600"
          >
            ذخیره
          </button>
        </form>
      </Modal>

      {/* Routine Modal */}
      <Modal
        open={modal.type === 'routine'}
        onClose={() => setModal({ type: null, item: null })}
        title={modal.item ? 'ویرایش روتین' : 'افزودن روتین جدید'}
        dark={dark}
      >
        <form onSubmit={saveRoutine} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">عنوان</label>
            <input
              required
              value={routineForm.title}
              onChange={(e) => setRoutineForm({ ...routineForm, title: e.target.value })}
              placeholder="مثلاً کلاس زبان، ورزش..."
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1.5">ساعت (اختیاری)</label>
              <input
                value={routineForm.time}
                onChange={(e) => setRoutineForm({ ...routineForm, time: e.target.value })}
                placeholder="مثلاً ۷:۰۰"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">مدت (ساعت)</label>
              <input
                type="number"
                step="0.25"
                min="0"
                value={routineForm.hours}
                onChange={(e) => setRoutineForm({ ...routineForm, hours: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">دسته‌بندی</label>
            <input
              value={routineForm.category}
              onChange={(e) => setRoutineForm({ ...routineForm, category: e.target.value })}
              placeholder="ورزش، آموزش، کار..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">روزهای هفته</label>
            <div className="flex flex-wrap gap-1.5">
              {DAYS_OF_WEEK.map((d) => {
                const selected = routineForm.days.includes(d);
                return (
                  <button
                    type="button"
                    key={d}
                    onClick={() =>
                      setRoutineForm((prev) => ({
                        ...prev,
                        days: selected ? prev.days.filter((x) => x !== d) : [...prev.days, d],
                      }))
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                      selected
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : dark
                        ? 'border-slate-700 bg-slate-800 text-slate-400'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600"
          >
            ذخیره
          </button>
        </form>
      </Modal>

      {/* Task Modal */}
      <Modal
        open={modal.type === 'task'}
        onClose={() => setModal({ type: null, item: null })}
        title={modal.item ? 'ویرایش کار' : 'افزودن کار متفرقه'}
        dark={dark}
      >
        <form onSubmit={saveTask} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">عنوان کار</label>
            <input
              required
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              placeholder="کاری که امروز باید انجام شود..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">توضیح (اختیاری)</label>
            <input
              value={taskForm.note}
              onChange={(e) => setTaskForm({ ...taskForm, note: e.target.value })}
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600"
          >
            ذخیره
          </button>
        </form>
      </Modal>

      {/* Account Modal */}
      <Modal
        open={modal.type === 'account'}
        onClose={() => setModal({ type: null, item: null })}
        title={modal.item ? 'ویرایش حساب' : 'افزودن حساب / دارایی'}
        dark={dark}
      >
        <form onSubmit={saveAccount} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">نام حساب یا دارایی</label>
            <input
              required
              value={accountForm.name}
              onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
              placeholder="مثلاً بانک، کیف پول، صندوق..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">نوع</label>
            <select
              value={accountForm.type}
              onChange={(e) => setAccountForm({ ...accountForm, type: e.target.value })}
              className={inputCls}
            >
              <option value="بانکی">بانکی</option>
              <option value="نقدی">نقدی / کیف پول</option>
              <option value="سرمایه‌گذاری">سرمایه‌گذاری</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">موجودی فعلی (تومان)</label>
            <input
              type="number"
              value={accountForm.balance}
              onChange={(e) => setAccountForm({ ...accountForm, balance: e.target.value })}
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600"
          >
            ذخیره
          </button>
        </form>
      </Modal>

      {/* Transaction Modal */}
      <Modal
        open={modal.type === 'trx'}
        onClose={() => setModal({ type: null, item: null })}
        title={modal.item ? 'ویرایش تراکنش' : 'ثبت تراکنش جدید'}
        dark={dark}
      >
        <form onSubmit={saveTrx} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTrxForm({ ...trxForm, type: 'income' })}
              className={`py-2.5 rounded-xl border text-xs font-bold ${
                trxForm.type === 'income'
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : dark
                  ? 'border-slate-700 bg-slate-800'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              درآمد
            </button>
            <button
              type="button"
              onClick={() => setTrxForm({ ...trxForm, type: 'expense' })}
              className={`py-2.5 rounded-xl border text-xs font-bold ${
                trxForm.type === 'expense'
                  ? 'bg-rose-600 border-rose-600 text-white'
                  : dark
                  ? 'border-slate-700 bg-slate-800'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              هزینه
            </button>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">مبلغ (تومان)</label>
            <input
              type="number"
              required
              min="1"
              value={trxForm.amount}
              onChange={(e) => setTrxForm({ ...trxForm, amount: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">دسته‌بندی</label>
            <input
              value={trxForm.category}
              onChange={(e) => setTrxForm({ ...trxForm, category: e.target.value })}
              placeholder="مثلاً خوراک، پروژه، خرید..."
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">توضیح (اختیاری)</label>
            <input
              value={trxForm.note}
              onChange={(e) => setTrxForm({ ...trxForm, note: e.target.value })}
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600"
          >
            ذخیره
          </button>
        </form>
      </Modal>

      {/* Goal Modal */}
      <Modal
        open={modal.type === 'goal'}
        onClose={() => setModal({ type: null, item: null })}
        title={modal.item ? 'ویرایش هدف' : 'افزودن هدف جدید'}
        dark={dark}
      >
        <form onSubmit={saveGoal} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">عنوان هدف</label>
            <input
              required
              value={goalForm.title}
              onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1.5">دسته</label>
              <input
                value={goalForm.category}
                onChange={(e) => setGoalForm({ ...goalForm, category: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">سررسید (اختیاری)</label>
              <input
                value={goalForm.deadline}
                onChange={(e) => setGoalForm({ ...goalForm, deadline: e.target.value })}
                placeholder="مثلاً آخر ماه"
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">درصد پیشرفت ({goalForm.progress}%)</label>
            <input
              type="range"
              min="0"
              max="100"
              value={goalForm.progress}
              onChange={(e) => setGoalForm({ ...goalForm, progress: e.target.value })}
              className="w-full accent-indigo-600"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600"
          >
            ذخیره
          </button>
        </form>
      </Modal>
    </div>
  );
}