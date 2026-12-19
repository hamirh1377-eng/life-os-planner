import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Pill,
  Wallet,
  Target,
  BarChart3,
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
  TrendingUp,
  TrendingDown,
  ChevronRight,
  ChevronLeft,
  Sunrise,
  CloudSun,
  Sunset,
  Bell,
  BellOff,
  AlertTriangle,
  StickyNote,
  Calendar,
} from 'lucide-react';

const DAYS_OF_WEEK = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];

const TIME_SLOTS = [
  { id: 'morning', label: 'صبح', icon: Sunrise, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { id: 'noon', label: 'ظهر', icon: CloudSun, color: 'text-sky-500', bg: 'bg-sky-500/10' },
  { id: 'night', label: 'شب', icon: Sunset, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
];

// کلیدهای قبلی بدون تغییر باقی مانده‌اند تا اطلاعات قبلی نپرد
const STORAGE_KEYS = {
  meds: 'lifeos_public_v1_meds',
  routines: 'lifeos_public_v1_routines',
  tasks: 'lifeos_public_v1_tasks',
  accounts: 'lifeos_public_v1_accounts',
  transactions: 'lifeos_public_v1_transactions',
  goals: 'lifeos_public_v1_goals',
  logs: 'lifeos_public_v1_logs',
  dark: 'lifeos_public_v1_dark',
  // کلیدهای جدید
  notes: 'lifeos_public_v1_notes',
  notifEnabled: 'lifeos_public_v1_notif',
};

const toDateKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const getTodayKey = () => toDateKey(new Date());

const parseDateKey = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const addDaysToKey = (key, delta) => {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + delta);
  return toDateKey(d);
};

const getPersianDayName = (date = new Date()) => {
  const map = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
  return map[date.getDay()];
};

const formatPersianDate = (dateKey, opts = { dateStyle: 'full' }) => {
  try {
    return new Intl.DateTimeFormat('fa-IR', opts).format(parseDateKey(dateKey));
  } catch {
    return dateKey;
  }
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
      className={`flex flex-col items-center justify-center text-center py-8 px-4 rounded-2xl border border-dashed ${
        dark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-slate-50/70'
      }`}
    >
      <div
        className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-3 ${
          dark ? 'bg-slate-800 text-slate-400' : 'bg-white text-slate-400 shadow-sm'
        }`}
      >
        <Icon className="w-5 h-5" />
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

// نمودار خطی سبک تریدینگ‌ویو برای نمایش روند عملکرد روزانه
function PerformanceLineChart({ data, dark }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  if (!data || data.length === 0) return null;

  const width = 680;
  const height = 230;
  const padX = 36;
  const padTop = 20;
  const padBottom = 34;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;

  const points = data.map((d, i) => {
    const x = padX + (data.length === 1 ? chartW / 2 : (i / (data.length - 1)) * chartW);
    const y = padTop + chartH - (Math.min(100, Math.max(0, d.score)) / 100) * chartH;
    return { ...d, x, y, i };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`;

  const lastPoint = points[points.length - 1];
  const prevPoint = points.length > 1 ? points[points.length - 2] : lastPoint;
  const isUp = lastPoint.score >= prevPoint.score;
  const strokeColor = isUp ? '#10b981' : '#f43f5e';

  const active = hoveredIdx !== null ? points[hoveredIdx] : lastPoint;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div>
          <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            {formatPersianDate(active.dateKey, { weekday: 'short', day: 'numeric', month: 'short' })}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold">{active.score.toLocaleString('fa-IR')}٪</span>
            <span className={`text-xs font-bold ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
              روتین: {active.routineDone}/{active.routineTotal} • دارو: {active.medDone}/{active.medTotal}
            </span>
          </div>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[320px] h-auto select-none">
          <defs>
            <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.32" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* خطوط شبکه افقی */}
          {[0, 25, 50, 75, 100].map((val) => {
            const y = padTop + chartH - (val / 100) * chartH;
            return (
              <g key={val}>
                <line
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke={dark ? '#1e293b' : '#e2e8f0'}
                  strokeDasharray="4 4"
                />
                <text
                  x={padX - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill={dark ? '#64748b' : '#94a3b8'}
                >
                  {val.toLocaleString('fa-IR')}
                </text>
              </g>
            );
          })}

          {/* سطح زیر نمودار */}
          <path d={areaPath} fill="url(#perfGrad)" />

          {/* خط اصلی */}
          <path
            d={linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* نقاط تعاملی */}
          {points.map((p, i) => {
            const isSelected = active.i === i;
            const showLabel =
              data.length <= 10 || i === 0 || i === data.length - 1 || i % Math.ceil(data.length / 7) === 0;
            return (
              <g key={p.dateKey} onMouseEnter={() => setHoveredIdx(i)} onClick={() => setHoveredIdx(i)} className="cursor-pointer">
                {isSelected && (
                  <line
                    x1={p.x}
                    x2={p.x}
                    y1={padTop}
                    y2={padTop + chartH}
                    stroke={strokeColor}
                    strokeOpacity="0.4"
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isSelected ? 5.5 : 3.2}
                  fill={isSelected ? strokeColor : dark ? '#0f172a' : '#ffffff'}
                  stroke={strokeColor}
                  strokeWidth="2"
                />
                <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                {showLabel && (
                  <text
                    x={p.x}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize="10"
                    fill={dark ? '#94a3b8' : '#64748b'}
                  >
                    {p.shortLabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export default function App() {
  const [dark, setDark] = useLocalStorage(STORAGE_KEYS.dark, false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const todayKey = useMemo(() => getTodayKey(), []);

  // تاریخ فعال برای مشاهده امروز یا تاریخچه روزهای قبل
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const selectedDayName = useMemo(() => getPersianDayName(parseDateKey(selectedDateKey)), [selectedDateKey]);
  const isToday = selectedDateKey === todayKey;

  // داده‌های اصلی (سازگار با نسخه قبلی)
  const [meds, setMeds] = useLocalStorage(STORAGE_KEYS.meds, []);
  const [routines, setRoutines] = useLocalStorage(STORAGE_KEYS.routines, []);
  const [tasks, setTasks] = useLocalStorage(STORAGE_KEYS.tasks, []);
  const [accounts, setAccounts] = useLocalStorage(STORAGE_KEYS.accounts, []);
  const [transactions, setTransactions] = useLocalStorage(STORAGE_KEYS.transactions, []);
  const [goals, setGoals] = useLocalStorage(STORAGE_KEYS.goals, []);
  const [logs, setLogs] = useLocalStorage(STORAGE_KEYS.logs, {});
  // داده‌های جدید
  const [notes, setNotes] = useLocalStorage(STORAGE_KEYS.notes, {}); // { [dateKey]: string }
  const [notifEnabled, setNotifEnabled] = useLocalStorage(STORAGE_KEYS.notifEnabled, false);
  const [reportRange, setReportRange] = useState(14);

  const [modal, setModal] = useState({ type: null, item: null });
  const fileInputRef = useRef(null);

  const [medForm, setMedForm] = useState({ name: '', dose: '', slot: 'morning' });
  const [routineForm, setRoutineForm] = useState({ title: '', category: 'عمومی', time: '', hours: 1, days: DAYS_OF_WEEK });
  const [taskForm, setTaskForm] = useState({ title: '', note: '', dueDate: '' });
  const [accountForm, setAccountForm] = useState({ name: '', type: 'بانکی', balance: '' });
  const [trxForm, setTrxForm] = useState({ type: 'expense', amount: '', category: '', accountId: '', note: '' });
  const [goalForm, setGoalForm] = useState({ title: '', category: 'شخصی', progress: 0, deadline: '', deadlineDate: '' });

  // لاگ روز انتخاب‌شده
  const currentLogs = logs[selectedDateKey] || { meds: {}, routines: {} };

  const toggleMedLog = (id) => {
    setLogs((prev) => {
      const current = prev[selectedDateKey] || { meds: {}, routines: {} };
      return {
        ...prev,
        [selectedDateKey]: {
          ...current,
          meds: { ...current.meds, [id]: !current.meds?.[id] },
        },
      };
    });
  };

  const toggleRoutineLog = (id) => {
    setLogs((prev) => {
      const current = prev[selectedDateKey] || { meds: {}, routines: {} };
      return {
        ...prev,
        [selectedDateKey]: {
          ...current,
          routines: { ...current.routines, [id]: !current.routines?.[id] },
        },
      };
    });
  };

  const updateDailyNote = (text) => {
    setNotes((prev) => ({ ...prev, [selectedDateKey]: text }));
  };

  // آیتم‌های روز انتخاب‌شده
  const dayRoutines = useMemo(
    () => routines.filter((r) => Array.isArray(r.days) && r.days.includes(selectedDayName)),
    [routines, selectedDayName]
  );

  const dayTasks = useMemo(() => tasks.filter((t) => t.date === selectedDateKey), [tasks, selectedDateKey]);

  // محاسبه سررسیدهای نزدیک یا گذشته (برای هشدار و نوتیفیکیشن)
  const dueAlerts = useMemo(() => {
    const alerts = [];
    const today = parseDateKey(todayKey);

    goals.forEach((g) => {
      if (!g.deadlineDate || Number(g.progress) >= 100) return;
      const diff = Math.round((parseDateKey(g.deadlineDate) - today) / 86400000);
      if (diff <= 3) {
        alerts.push({
          id: `goal-${g.id}`,
          title: `هدف: ${g.title}`,
          diff,
          type: 'goal',
          label:
            diff < 0
              ? `${Math.abs(diff).toLocaleString('fa-IR')} روز گذشته`
              : diff === 0
              ? 'سررسید امروز!'
              : `${diff.toLocaleString('fa-IR')} روز مانده`,
        });
      }
    });

    tasks.forEach((t) => {
      if (t.done || !t.dueDate) return;
      const diff = Math.round((parseDateKey(t.dueDate) - today) / 86400000);
      if (diff <= 2) {
        alerts.push({
          id: `task-${t.id}`,
          title: `کار: ${t.title}`,
          diff,
          type: 'task',
          label:
            diff < 0
              ? `${Math.abs(diff).toLocaleString('fa-IR')} روز گذشته`
              : diff === 0
              ? 'سررسید امروز!'
              : `${diff.toLocaleString('fa-IR')} روز مانده`,
        });
      }
    });

    return alerts.sort((a, b) => a.diff - b.diff);
  }, [goals, tasks, todayKey]);

  const toggleNotifications = async () => {
    if (!('Notification' in window)) {
      alert('مرورگر شما از نوتیفیکیشن پشتیبانی نمی‌کند.');
      return;
    }
    if (notifEnabled) {
      setNotifEnabled(false);
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      setNotifEnabled(true);
      new Notification('Life OS', {
        body: dueAlerts.length > 0 ? `${dueAlerts.length} مورد نزدیک به سررسید دارید.` : 'اعلان سررسیدها فعال شد.',
      });
    } else {
      alert('اجازه ارسال اعلان داده نشد. از تنظیمات مرورگر آن را فعال کنید.');
    }
  };

  // ارسال نوتیفیکیشن مرورگر هنگام باز کردن اپ در صورت وجود سررسید نزدیک
  useEffect(() => {
    if (!notifEnabled || dueAlerts.length === 0 || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;
    const sentKey = `lifeos_notif_sent_${todayKey}`;
    if (sessionStorage.getItem(sentKey)) return;
    sessionStorage.setItem(sentKey, '1');
    new Notification('یادآوری سررسید در Life OS', {
      body: dueAlerts.slice(0, 2).map((a) => `${a.title} (${a.label})`).join(' | '),
    });
  }, [notifEnabled, dueAlerts, todayKey]);

  // محاسبات مالی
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

  // درصد پیشرفت روز انتخاب‌شده
  const routineDoneCount = dayRoutines.filter((r) => currentLogs.routines?.[r.id]).length;
  const routinePercent = dayRoutines.length > 0 ? Math.round((routineDoneCount / dayRoutines.length) * 100) : 0;

  // داده‌های گزارش و نمودار خطی
  const reportData = useMemo(() => {
    const arr = [];
    for (let i = reportRange - 1; i >= 0; i--) {
      const key = addDaysToKey(todayKey, -i);
      const dayName = getPersianDayName(parseDateKey(key));
      const dayR = routines.filter((r) => Array.isArray(r.days) && r.days.includes(dayName));
      const dayLog = logs[key] || { meds: {}, routines: {} };

      const rDone = dayR.filter((r) => dayLog.routines?.[r.id]).length;
      const mDone = meds.filter((m) => dayLog.meds?.[m.id]).length;
      const totalItems = dayR.length + meds.length;
      const score = totalItems > 0 ? Math.round(((rDone + mDone) / totalItems) * 100) : 0;

      arr.push({
        dateKey: key,
        shortLabel: formatPersianDate(key, { day: 'numeric', month: 'numeric' }),
        routineDone: rDone,
        routineTotal: dayR.length,
        medDone: mDone,
        medTotal: meds.length,
        score,
      });
    }
    return arr;
  }, [reportRange, todayKey, routines, meds, logs]);

  const avgScore = useMemo(() => {
    if (reportData.length === 0) return 0;
    return Math.round(reportData.reduce((s, d) => s + d.score, 0) / reportData.length);
  }, [reportData]);

  const bestDay = useMemo(() => {
    if (reportData.length === 0) return null;
    return reportData.reduce((best, cur) => (cur.score > best.score ? cur : best), reportData[0]);
  }, [reportData]);

  // Modal Helpers
  const openAddMed = (slot = 'morning') => {
    setMedForm({ name: '', dose: '', slot });
    setModal({ type: 'med', item: null });
  };
  const openEditMed = (item) => {
    setMedForm({ name: item.name, dose: item.dose || '', slot: item.slot || 'morning' });
    setModal({ type: 'med', item });
  };

  const openAddRoutine = () => {
    setRoutineForm({ title: '', category: 'عمومی', time: '', hours: 1, days: [selectedDayName] });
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
    setTaskForm({ title: '', note: '', dueDate: '' });
    setModal({ type: 'task', item: null });
  };
  const openEditTask = (item) => {
    setTaskForm({ title: item.title, note: item.note || '', dueDate: item.dueDate || '' });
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
    setGoalForm({ title: '', category: 'شخصی', progress: 0, deadline: '', deadlineDate: '' });
    setModal({ type: 'goal', item: null });
  };
  const openEditGoal = (item) => {
    setGoalForm({
      title: item.title,
      category: item.category || 'شخصی',
      progress: Number(item.progress) || 0,
      deadline: item.deadline || '',
      deadlineDate: item.deadlineDate || '',
    });
    setModal({ type: 'goal', item });
  };

  // Save Handlers
  const saveMed = (e) => {
    e.preventDefault();
    if (!medForm.name.trim()) return;
    if (modal.item) setMeds((prev) => prev.map((m) => (m.id === modal.item.id ? { ...m, ...medForm } : m)));
    else setMeds((prev) => [...prev, { id: Date.now().toString(), ...medForm }]);
    setModal({ type: null, item: null });
  };

  const saveRoutine = (e) => {
    e.preventDefault();
    if (!routineForm.title.trim() || routineForm.days.length === 0) return;
    if (modal.item) setRoutines((prev) => prev.map((r) => (r.id === modal.item.id ? { ...r, ...routineForm } : r)));
    else setRoutines((prev) => [...prev, { id: Date.now().toString(), ...routineForm }]);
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
        {
          id: Date.now().toString(),
          title: taskForm.title,
          note: taskForm.note,
          dueDate: taskForm.dueDate || '',
          done: false,
          date: selectedDateKey,
        },
      ]);
    }
    setModal({ type: null, item: null });
  };

  const saveAccount = (e) => {
    e.preventDefault();
    if (!accountForm.name.trim()) return;
    const payload = { ...accountForm, balance: Number(accountForm.balance) || 0 };
    if (modal.item) setAccounts((prev) => prev.map((a) => (a.id === modal.item.id ? { ...a, ...payload } : a)));
    else setAccounts((prev) => [...prev, { id: Date.now().toString(), ...payload }]);
    setModal({ type: null, item: null });
  };

  const saveTrx = (e) => {
    e.preventDefault();
    const amountNum = Number(trxForm.amount);
    if (!amountNum || amountNum <= 0) return;
    const payload = { ...trxForm, amount: amountNum, date: modal.item?.date || selectedDateKey };
    if (modal.item) setTransactions((prev) => prev.map((t) => (t.id === modal.item.id ? { ...t, ...payload } : t)));
    else setTransactions((prev) => [{ id: Date.now().toString(), ...payload }, ...prev]);
    setModal({ type: null, item: null });
  };

  const saveGoal = (e) => {
    e.preventDefault();
    if (!goalForm.title.trim()) return;
    const payload = { ...goalForm, progress: Math.min(100, Math.max(0, Number(goalForm.progress) || 0)) };
    if (modal.item) setGoals((prev) => prev.map((g) => (g.id === modal.item.id ? { ...g, ...payload } : g)));
    else setGoals((prev) => [...prev, { id: Date.now().toString(), ...payload }]);
    setModal({ type: null, item: null });
  };

  // پشتیبان‌گیری و بازیابی کاملاً سازگار با فایل‌های قدیمی
  const handleExport = () => {
    const data = {
      meds,
      routines,
      tasks,
      accounts,
      transactions,
      goals,
      logs,
      notes,
      exportedAt: new Date().toISOString(),
    };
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
        if (parsed.notes && typeof parsed.notes === 'object') setNotes(parsed.notes);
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
    { id: 'reports', label: 'گزارش‌ها', icon: BarChart3 },
  ];

  const cardCls = dark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/80 text-slate-900 shadow-sm';

  const inputCls = dark
    ? 'w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'
    : 'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900';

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
            <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>نسخه پیشرفته</p>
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

        <div className="space-y-2">
          <button
            onClick={toggleNotifications}
            className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl border text-xs font-medium transition ${
              notifEnabled
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                : dark
                ? 'border-slate-700 hover:bg-slate-800 text-slate-300'
                : 'border-slate-200 hover:bg-slate-50 text-slate-600'
            }`}
          >
            {notifEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            {notifEnabled ? 'اعلان سررسید فعال' : 'فعال‌سازی اعلان'}
          </button>

          <button
            onClick={() => setDark(!dark)}
            className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl border text-xs font-medium transition ${
              dark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-600'
            }`}
          >
            {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            {dark ? 'حالت روشن' : 'حالت تاریک'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pb-24 lg:pb-10">
        <header
          className={`sticky top-0 z-30 border-b px-4 sm:px-6 py-3.5 flex items-center justify-between backdrop-blur-md ${
            dark ? 'bg-slate-950/85 border-slate-800' : 'bg-slate-50/85 border-slate-200/80'
          }`}
        >
          <div>
            <h2 className="font-extrabold text-lg sm:text-xl">{navItems.find((n) => n.id === activeTab)?.label}</h2>
            <p className={`text-xs mt-0.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              {formatPersianDate(selectedDateKey)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleNotifications}
              className={`lg:hidden p-2.5 rounded-xl border ${
                notifEnabled
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                  : dark
                  ? 'border-slate-700 bg-slate-900 text-slate-400'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
              title="اعلان سررسید"
            >
              {notifEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            </button>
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

        <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5">
          {/* ================= DASHBOARD ================= */}
          {activeTab === 'dashboard' && (
            <>
              {/* نوار جابه‌جایی در تاریخچه روزهای قبل و بعد */}
              <div className={`p-3 rounded-2xl border flex items-center justify-between gap-2 flex-wrap ${cardCls}`}>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setSelectedDateKey((k) => addDaysToKey(k, -1))}
                    className={`p-2 rounded-xl border transition ${
                      dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'
                    }`}
                    title="روز قبل"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedDateKey((k) => addDaysToKey(k, 1))}
                    className={`p-2 rounded-xl border transition ${
                      dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'
                    }`}
                    title="روز بعد"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs sm:text-sm font-bold px-2">
                    {isToday ? 'امروز' : formatPersianDate(selectedDateKey, { weekday: 'long', day: 'numeric', month: 'long' })}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <label className="relative flex items-center">
                    <Calendar className={`w-4 h-4 absolute right-2.5 pointer-events-none ${dark ? 'text-slate-400' : 'text-slate-500'}`} />
                    <input
                      type="date"
                      value={selectedDateKey}
                      onChange={(e) => e.target.value && setSelectedDateKey(e.target.value)}
                      className={`pr-8 pl-2 py-1.5 rounded-xl border text-xs ${
                        dark ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    />
                  </label>
                  {!isToday && (
                    <button
                      onClick={() => setSelectedDateKey(todayKey)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                    >
                      امروز
                    </button>
                  )}
                </div>
              </div>

              {/* هشدار سررسیدهای نزدیک یا گذشته */}
              {dueAlerts.length > 0 && (
                <div
                  className={`p-4 rounded-2xl border flex items-start gap-3 ${
                    dark ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div className="space-y-1 flex-1">
                    <p className="font-bold text-xs">هشدار سررسید ({dueAlerts.length.toLocaleString('fa-IR')} مورد)</p>
                    <div className="flex flex-wrap gap-2">
                      {dueAlerts.map((a) => (
                        <span
                          key={a.id}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                            a.diff <= 0
                              ? 'bg-rose-500/20 text-rose-600 dark:text-rose-300'
                              : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {a.title} — {a.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>روتین‌های {selectedDayName}</p>
                  <p className="text-2xl font-extrabold">{routinePercent.toLocaleString('fa-IR')}٪</p>
                  <div className={`h-1.5 rounded-full mt-2.5 overflow-hidden ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${routinePercent}%` }} />
                  </div>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>کارهای ثبت‌شده این روز</p>
                  <p className="text-2xl font-extrabold">
                    {dayTasks.filter((t) => t.done).length.toLocaleString('fa-IR')} / {dayTasks.length.toLocaleString('fa-IR')}
                  </p>
                  <p className={`text-[11px] mt-1.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>انجام‌شده / کل</p>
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

              {/* باکس یادداشت روزانه */}
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                    <StickyNote className="w-5 h-5 text-amber-500" />
                    یادداشت روزانه ({isToday ? 'امروز' : formatPersianDate(selectedDateKey, { day: 'numeric', month: 'long' })})
                  </h3>
                  <span className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>ذخیره خودکار</span>
                </div>
                <textarea
                  rows={3}
                  value={notes[selectedDateKey] || ''}
                  onChange={(e) => updateDailyNote(e.target.value)}
                  placeholder="نکته مهم، دلیل انجام نشدن یک کار، یا خلاصه امروزتان را اینجا بنویسید..."
                  className={`${inputCls} resize-none leading-relaxed`}
                />
              </section>

              {/* داروها */}
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-base flex items-center gap-2">
                    <Pill className="w-5 h-5 text-indigo-500" />
                    داروها و مکمل‌ها
                  </h3>
                  <button
                    onClick={() => openAddMed('morning')}
                    className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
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
                      const doneCount = slotMeds.filter((m) => currentLogs.meds?.[m.id]).length;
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
                                const checked = !!currentLogs.meds?.[med.id];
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

              {/* روتین‌ها و کارهای متفرقه */}
              <div className="grid lg:grid-cols-2 gap-4">
                <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base flex items-center gap-2">
                      <CalendarDays className="w-5 h-5 text-emerald-500" />
                      روتین‌های {selectedDayName}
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
                      title={`روتینی برای ${selectedDayName} ندارید`}
                      description="کارهای ثابت روزهای هفته را اضافه کنید."
                      actionLabel="افزودن روتین"
                      onAction={openAddRoutine}
                      dark={dark}
                    />
                  ) : (
                    <div className="space-y-2.5">
                      {dayRoutines.map((r) => {
                        const checked = !!currentLogs.routines?.[r.id];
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
                      کارهای متفرقه
                    </h3>
                    <button
                      onClick={openAddTask}
                      className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400"
                    >
                      <Plus className="w-4 h-4" /> افزودن
                    </button>
                  </div>
                  {dayTasks.length === 0 ? (
                    <EmptyState
                      icon={CheckCircle2}
                      title="کاری برای این تاریخ ثبت نشده"
                      description="کارهای یک‌بارمصرف یا دارای سررسید را اضافه کنید."
                      actionLabel="افزودن کار جدید"
                      onAction={openAddTask}
                      dark={dark}
                    />
                  ) : (
                    <div className="space-y-2.5">
                      {dayTasks.map((t) => (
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
                              <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                {t.note || ''} {t.dueDate ? `• سررسید: ${formatPersianDate(t.dueDate, { day: 'numeric', month: 'short' })}` : ''}
                              </p>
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
                  description="کلاس‌ها، تمرین‌ها و کارهای ثابت هر روز هفته را ثبت کنید."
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
                                  <button onClick={() => openEditRoutine(r)} className="p-1 text-slate-400 hover:text-indigo-500">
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
                          <button onClick={() => openAddMed(slot.id)} className="p-1 rounded-lg bg-slate-500/10">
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
                                  <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{m.dose}</p>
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
                    description="اولین درآمد یا هزینه خود را ثبت کنید."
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
                    description="اهداف خود را با تاریخ سررسید ثبت کنید تا هشدار آن در داشبورد نمایش داده شود."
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
                              {g.category}
                              {g.deadlineDate ? ` • سررسید: ${formatPersianDate(g.deadlineDate, { day: 'numeric', month: 'short' })}` : g.deadline ? ` • ${g.deadline}` : ''}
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

              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <h3 className="font-bold text-base mb-1">پشتیبان‌گیری و بازیابی اطلاعات</h3>
                <p className={`text-xs mb-4 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  فایل‌های بکاپ نسخه‌های قبلی بدون هیچ مشکلی در این نسخه هم بازیابی می‌شوند.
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

          {/* ================= REPORTS ================= */}
          {activeTab === 'reports' && (
            <div className="space-y-5">
              {/* کارت‌های خلاصه عملکرد */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>میانگین عملکرد ({reportRange.toLocaleString('fa-IR')} روز)</p>
                  <p className="text-2xl font-extrabold text-indigo-500 mt-1">{avgScore.toLocaleString('fa-IR')}٪</p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>بهترین روز</p>
                  <p className="text-2xl font-extrabold text-emerald-500 mt-1">
                    {bestDay ? `${bestDay.score.toLocaleString('fa-IR')}٪` : '۰٪'}
                  </p>
                  <p className={`text-[10px] mt-0.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                    {bestDay ? bestDay.shortLabel : ''}
                  </p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>کارهای انجام‌شده</p>
                  <p className="text-2xl font-extrabold mt-1">
                    {tasks.filter((t) => t.done).length.toLocaleString('fa-IR')} / {tasks.length.toLocaleString('fa-IR')}
                  </p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>یادداشت‌های روزانه</p>
                  <p className="text-2xl font-extrabold mt-1">
                    {Object.values(notes).filter((n) => n && n.trim()).length.toLocaleString('fa-IR')}
                  </p>
                </div>
              </div>

              {/* نمودار خطی عملکرد */}
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <div>
                    <h3 className="font-bold text-base">نمودار روند عملکرد روزانه</h3>
                    <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                      ترکیب درصد انجام روتین‌ها و داروها در روزهای مختلف
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[7, 14, 30].map((r) => (
                      <button
                        key={r}
                        onClick={() => setReportRange(r)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                          reportRange === r
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : dark
                            ? 'border-slate-700 bg-slate-800 text-slate-300'
                            : 'border-slate-200 bg-slate-50 text-slate-600'
                        }`}
                      >
                        {r.toLocaleString('fa-IR')} روز
                      </button>
                    ))}
                  </div>
                </div>
                <PerformanceLineChart data={reportData} dark={dark} />
              </section>

              {/* تاریخچه یادداشت‌ها */}
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <h3 className="font-bold text-base mb-3">آرشیو یادداشت‌های روزانه</h3>
                {Object.entries(notes).filter(([, v]) => v && v.trim()).length === 0 ? (
                  <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>هنوز یادداشتی ثبت نشده است.</p>
                ) : (
                  <div className="space-y-2.5">
                    {Object.entries(notes)
                      .filter(([, v]) => v && v.trim())
                      .sort(([a], [b]) => (a < b ? 1 : -1))
                      .map(([dateKey, text]) => (
                        <button
                          key={dateKey}
                          onClick={() => {
                            setSelectedDateKey(dateKey);
                            setActiveTab('dashboard');
                          }}
                          className={`w-full text-right p-3.5 rounded-2xl border transition hover:border-indigo-500/50 ${
                            dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200/70'
                          }`}
                        >
                          <p className="text-[11px] font-bold text-indigo-500 mb-1">
                            {formatPersianDate(dateKey, { weekday: 'long', day: 'numeric', month: 'long' })}
                          </p>
                          <p className="text-xs leading-relaxed line-clamp-2">{text}</p>
                        </button>
                      ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className={`lg:hidden fixed bottom-0 inset-x-0 z-40 border-t px-1 py-2 flex items-center justify-around backdrop-blur-lg ${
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
              className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl transition ${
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
              placeholder="مثلاً ۱ قرص"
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
          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">
            ذخیره
          </button>
        </form>
      </Modal>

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
          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">
            ذخیره
          </button>
        </form>
      </Modal>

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
          <div>
            <label className="block text-xs font-bold mb-1.5">تاریخ سررسید برای یادآوری (اختیاری)</label>
            <input
              type="date"
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              className={inputCls}
            />
          </div>
          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">
            ذخیره
          </button>
        </form>
      </Modal>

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
          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">
            ذخیره
          </button>
        </form>
      </Modal>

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
                trxForm.type === 'income' ? 'bg-emerald-600 border-emerald-600 text-white' : dark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'
              }`}
            >
              درآمد
            </button>
            <button
              type="button"
              onClick={() => setTrxForm({ ...trxForm, type: 'expense' })}
              className={`py-2.5 rounded-xl border text-xs font-bold ${
                trxForm.type === 'expense' ? 'bg-rose-600 border-rose-600 text-white' : dark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'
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
          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">
            ذخیره
          </button>
        </form>
      </Modal>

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
              <label className="block text-xs font-bold mb-1.5">تاریخ سررسید (برای هشدار)</label>
              <input
                type="date"
                value={goalForm.deadlineDate}
                onChange={(e) => setGoalForm({ ...goalForm, deadlineDate: e.target.value })}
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
          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">
            ذخیره
          </button>
        </form>
      </Modal>
    </div>
  );
}
