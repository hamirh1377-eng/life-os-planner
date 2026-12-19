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
  ShoppingCart,
  Clock,
  PieChart,
  Gift,
  Trophy,
  Flame,
  ListChecks,
} from 'lucide-react';

const DAYS_OF_WEEK = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];

const TIME_SLOTS = [
  { id: 'morning', label: 'صبح', icon: Sunrise, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { id: 'noon', label: 'ظهر', icon: CloudSun, color: 'text-sky-500', bg: 'bg-sky-500/10' },
  { id: 'night', label: 'شب', icon: Sunset, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
];

const CHART_COLORS = [
  '#6366f1',
  '#10b981',
  '#f59e0b',
  '#0ea5e9',
  '#f43f5e',
  '#8b5cf6',
  '#14b8a6',
  '#ec4899',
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
  notes: 'lifeos_public_v1_notes',
  notifEnabled: 'lifeos_public_v1_notif',
  shopping: 'lifeos_public_v1_shopping',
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

// نمودار خطی سبک تریدینگ‌ویو
function PerformanceLineChart({ data, dark }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  if (!data || data.length === 0) return null;

  const width = 680;
  const height = 220;
  const padX = 36;
  const padTop = 18;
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
          <div className="flex items-baseline gap-2.5 flex-wrap">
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

          {[0, 25, 50, 75, 100].map((val) => {
            const y = padTop + chartH - (val / 100) * chartH;
            return (
              <g key={val}>
                <line x1={padX} x2={width - padX} y1={y} y2={y} stroke={dark ? '#1e293b' : '#e2e8f0'} strokeDasharray="4 4" />
                <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="10" fill={dark ? '#64748b' : '#94a3b8'}>
                  {val.toLocaleString('fa-IR')}
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="url(#perfGrad)" />
          <path d={linePath} fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

          {points.map((p, i) => {
            const isSelected = active.i === i;
            const showLabel = data.length <= 10 || i === 0 || i === data.length - 1 || i % Math.ceil(data.length / 7) === 0;
            return (
              <g key={p.dateKey} onMouseEnter={() => setHoveredIdx(i)} onClick={() => setHoveredIdx(i)} className="cursor-pointer">
                {isSelected && (
                  <line x1={p.x} x2={p.x} y1={padTop} y2={padTop + chartH} stroke={strokeColor} strokeOpacity="0.4" strokeDasharray="3 3" />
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
                  <text x={p.x} y={height - 10} textAnchor="middle" fontSize="10" fill={dark ? '#94a3b8' : '#64748b'}>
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

// نمودار دایره‌ای (Donut) میانگین تخصیص زمان روزانه
function TimeAllocationDonut({ items, avgDailyHours, dark }) {
  if (!items || items.length === 0) {
    return (
      <div className={`py-8 text-center text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
        در این بازه زمانی هنوز مدتی برای روتین‌ها یا کارها ثبت نشده است. وقتی کاری را تیک می‌زنید، می‌توانید زمان صرف‌شده را ثبت کنید.
      </div>
    );
  }

  const size = 180;
  const stroke = 26;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={dark ? '#1e293b' : '#f1f5f9'}
            strokeWidth={stroke}
          />
          {items.map((item) => {
            const dash = (item.percent / 100) * circumference;
            const currentOffset = offset;
            offset += dash;
            return (
              <circle
                key={item.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth={stroke}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-currentOffset}
                className="transition-all duration-300"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>میانگین روزانه</span>
          <span className="text-lg font-extrabold">{avgDailyHours.toFixed(1).replace('.', '/')}</span>
          <span className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>ساعت</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-xs font-bold truncate">{item.label}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                {item.avgHours.toFixed(1)} س/روز
              </span>
              <span className="text-xs font-extrabold w-10 text-left">{item.percent.toLocaleString('fa-IR')}٪</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [dark, setDark] = useLocalStorage(STORAGE_KEYS.dark, false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [planSubTab, setPlanSubTab] = useState('routines');
  const [financeSubTab, setFinanceSubTab] = useState('accounts');

  const todayKey = useMemo(() => getTodayKey(), []);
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
  const [notes, setNotes] = useLocalStorage(STORAGE_KEYS.notes, {});
  const [notifEnabled, setNotifEnabled] = useLocalStorage(STORAGE_KEYS.notifEnabled, false);
  const [shopping, setShopping] = useLocalStorage(STORAGE_KEYS.shopping, []);

  const [reportRange, setReportRange] = useState(14);
  const [modal, setModal] = useState({ type: null, item: null });
  // پاپ‌آپ تبریک جایزه هنگام تکمیل هدف
  const [rewardPopup, setRewardPopup] = useState(null);
  const [newSubGoalText, setNewSubGoalText] = useState('');
  const [quickSubGoalInputs, setQuickSubGoalInputs] = useState({});
  const fileInputRef = useRef(null);

  const [medForm, setMedForm] = useState({ name: '', dose: '', slot: 'morning' });
  const [routineForm, setRoutineForm] = useState({ title: '', category: 'عمومی', time: '', hours: 1, days: DAYS_OF_WEEK });
  const [taskForm, setTaskForm] = useState({ title: '', note: '', dueDate: '' });
  const [accountForm, setAccountForm] = useState({ name: '', type: 'بانکی', balance: '' });
  const [trxForm, setTrxForm] = useState({ type: 'expense', amount: '', category: '', accountId: '', note: '' });
  const [goalForm, setGoalForm] = useState({
    title: '',
    category: 'شخصی',
    progress: 0,
    deadline: '',
    deadlineDate: '',
    reward: '',
    subGoals: [],
  });
  const [shopForm, setShopForm] = useState({ title: '', note: '', estPrice: '' });

  const currentLogs = logs[selectedDateKey] || { meds: {}, routines: {}, durations: {} };

  const toggleMedLog = (id) => {
    setLogs((prev) => {
      const current = prev[selectedDateKey] || { meds: {}, routines: {}, durations: {} };
      return {
        ...prev,
        [selectedDateKey]: { ...current, meds: { ...current.meds, [id]: !current.meds?.[id] } },
      };
    });
  };

  const toggleRoutineLog = (id) => {
    setLogs((prev) => {
      const current = prev[selectedDateKey] || { meds: {}, routines: {}, durations: {} };
      return {
        ...prev,
        [selectedDateKey]: { ...current, routines: { ...current.routines, [id]: !current.routines?.[id] } },
      };
    });
  };

  const setRoutineDuration = (id, hours) => {
    const val = Math.max(0, Number(hours) || 0);
    setLogs((prev) => {
      const current = prev[selectedDateKey] || { meds: {}, routines: {}, durations: {} };
      return {
        ...prev,
        [selectedDateKey]: { ...current, durations: { ...(current.durations || {}), [id]: val } },
      };
    });
  };

  const setTaskDuration = (id, hours) => {
    const val = Math.max(0, Number(hours) || 0);
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, actualHours: val } : t)));
  };

  const updateDailyNote = (text) => {
    setNotes((prev) => ({ ...prev, [selectedDateKey]: text }));
  };

  // تکمیل/لغو تکمیل هدف + نمایش پاپ‌آپ جایزه
  const toggleGoalComplete = (goal) => {
    const nextDone = !goal.completed;
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goal.id
          ? { ...g, completed: nextDone, progress: nextDone ? 100 : g.progress }
          : g
      )
    );
    if (nextDone) {
      setRewardPopup({
        title: goal.title,
        reward: goal.reward?.trim() || '',
      });
    }
  };

  // تیک زدن زیرهدف و به‌روزرسانی خودکار درصد پیشرفت
  const toggleSubGoal = (goalId, subId) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const subs = Array.isArray(g.subGoals) ? g.subGoals : [];
        const updatedSubs = subs.map((s) => (s.id === subId ? { ...s, done: !s.done } : s));
        const doneCount = updatedSubs.filter((s) => s.done).length;
        const newProgress = updatedSubs.length > 0 ? Math.round((doneCount / updatedSubs.length) * 100) : g.progress;
        return { ...g, subGoals: updatedSubs, progress: newProgress };
      })
    );
  };

  // افزودن سریع زیرهدف مستقیم از روی کارت هدف
  const addQuickSubGoal = (goalId) => {
    const text = (quickSubGoalInputs[goalId] || '').trim();
    if (!text) return;
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const subs = Array.isArray(g.subGoals) ? g.subGoals : [];
        const updatedSubs = [...subs, { id: Date.now().toString(), title: text, done: false }];
        const doneCount = updatedSubs.filter((s) => s.done).length;
        return {
          ...g,
          subGoals: updatedSubs,
          progress: Math.round((doneCount / updatedSubs.length) * 100),
        };
      })
    );
    setQuickSubGoalInputs((prev) => ({ ...prev, [goalId]: '' }));
  };

  const removeSubGoalFromCard = (goalId, subId) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const updatedSubs = (g.subGoals || []).filter((s) => s.id !== subId);
        const doneCount = updatedSubs.filter((s) => s.done).length;
        return {
          ...g,
          subGoals: updatedSubs,
          progress: updatedSubs.length > 0 ? Math.round((doneCount / updatedSubs.length) * 100) : g.progress,
        };
      })
    );
  };

  const dayRoutines = useMemo(
    () => routines.filter((r) => Array.isArray(r.days) && r.days.includes(selectedDayName)),
    [routines, selectedDayName]
  );

  const dayTasks = useMemo(() => tasks.filter((t) => t.date === selectedDateKey), [tasks, selectedDateKey]);

  const dueAlerts = useMemo(() => {
    const alerts = [];
    const today = parseDateKey(todayKey);

    goals.forEach((g) => {
      if (!g.deadlineDate || g.completed || Number(g.progress) >= 100) return;
      const diff = Math.round((parseDateKey(g.deadlineDate) - today) / 86400000);
      if (diff <= 3) {
        alerts.push({
          id: `goal-${g.id}`,
          title: `هدف: ${g.title}`,
          diff,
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

  // محاسبات مالی کل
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

  // محاسبه بیشترین زنجیره پیوستگی (Streak) در بازه گزارش
  const currentStreak = useMemo(() => {
    let streak = 0;
    for (let i = reportData.length - 1; i >= 0; i--) {
      if (reportData[i].score > 0) streak++;
      else break;
    }
    return streak;
  }, [reportData]);

  // خلاصه مالی بازه گزارش
  const rangeFinance = useMemo(() => {
    const startKey = addDaysToKey(todayKey, -(reportRange - 1));
    let income = 0;
    let expense = 0;
    transactions.forEach((t) => {
      if (t.date && t.date >= startKey && t.date <= todayKey) {
        if (t.type === 'income') income += Number(t.amount) || 0;
        else expense += Number(t.amount) || 0;
      }
    });
    return { income, expense, net: income - expense };
  }, [transactions, todayKey, reportRange]);

  // محاسبه میانگین تخصیص زمان برای نمودار دایره‌ای
  const timeAllocation = useMemo(() => {
    const categoryHours = {};
    let totalHours = 0;

    for (let i = 0; i < reportRange; i++) {
      const key = addDaysToKey(todayKey, -i);
      const dayLog = logs[key] || { routines: {}, durations: {} };

      routines.forEach((r) => {
        if (dayLog.routines?.[r.id]) {
          const hrs =
            dayLog.durations && dayLog.durations[r.id] !== undefined
              ? Number(dayLog.durations[r.id])
              : Number(r.hours) || 0;
          if (hrs > 0) {
            const cat = (r.category || 'عمومی').trim();
            categoryHours[cat] = (categoryHours[cat] || 0) + hrs;
            totalHours += hrs;
          }
        }
      });

      tasks.forEach((t) => {
        if (t.done && t.date === key && Number(t.actualHours) > 0) {
          const cat = 'کارهای متفرقه';
          categoryHours[cat] = (categoryHours[cat] || 0) + Number(t.actualHours);
          totalHours += Number(t.actualHours);
        }
      });
    }

    if (totalHours === 0) return { items: [], avgDailyHours: 0, totalHours: 0 };

    const items = Object.entries(categoryHours)
      .sort(([, a], [, b]) => b - a)
      .map(([label, hrs], idx) => ({
        label,
        totalHours: hrs,
        avgHours: hrs / reportRange,
        percent: Math.round((hrs / totalHours) * 100),
        color: CHART_COLORS[idx % CHART_COLORS.length],
      }));

    return { items, avgDailyHours: totalHours / reportRange, totalHours };
  }, [reportRange, todayKey, logs, routines, tasks]);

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
    setGoalForm({
      title: '',
      category: 'شخصی',
      progress: 0,
      deadline: '',
      deadlineDate: '',
      reward: '',
      subGoals: [],
    });
    setNewSubGoalText('');
    setModal({ type: 'goal', item: null });
  };
  const openEditGoal = (item) => {
    setGoalForm({
      title: item.title,
      category: item.category || 'شخصی',
      progress: Number(item.progress) || 0,
      deadline: item.deadline || '',
      deadlineDate: item.deadlineDate || '',
      reward: item.reward || '',
      subGoals: Array.isArray(item.subGoals) ? item.subGoals : [],
    });
    setNewSubGoalText('');
    setModal({ type: 'goal', item });
  };

  const openAddShop = () => {
    setShopForm({ title: '', note: '', estPrice: '' });
    setModal({ type: 'shop', item: null });
  };
  const openEditShop = (item) => {
    setShopForm({ title: item.title, note: item.note || '', estPrice: item.estPrice || '' });
    setModal({ type: 'shop', item });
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
          actualHours: 0,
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
    const subs = Array.isArray(goalForm.subGoals) ? goalForm.subGoals : [];
    const computedProgress =
      subs.length > 0
        ? Math.round((subs.filter((s) => s.done).length / subs.length) * 100)
        : Math.min(100, Math.max(0, Number(goalForm.progress) || 0));

    const payload = {
      ...goalForm,
      subGoals: subs,
      progress: computedProgress,
      reward: goalForm.reward || '',
      completed: modal.item?.completed || false,
    };
    if (modal.item) setGoals((prev) => prev.map((g) => (g.id === modal.item.id ? { ...g, ...payload } : g)));
    else setGoals((prev) => [...prev, { id: Date.now().toString(), ...payload }]);
    setModal({ type: null, item: null });
  };

  const addSubGoalToForm = () => {
    const t = newSubGoalText.trim();
    if (!t) return;
    setGoalForm((prev) => ({
      ...prev,
      subGoals: [...(prev.subGoals || []), { id: Date.now().toString(), title: t, done: false }],
    }));
    setNewSubGoalText('');
  };

  const saveShop = (e) => {
    e.preventDefault();
    if (!shopForm.title.trim()) return;
    if (modal.item) {
      setShopping((prev) => prev.map((s) => (s.id === modal.item.id ? { ...s, ...shopForm } : s)));
    } else {
      setShopping((prev) => [{ id: Date.now().toString(), ...shopForm, bought: false }, ...prev]);
    }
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
      shopping,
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
        if (Array.isArray(parsed.shopping)) setShopping(parsed.shopping);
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
    { id: 'plan', label: 'برنامه', icon: CalendarDays },
    { id: 'finance', label: 'مالی', icon: Wallet },
    { id: 'reports', label: 'گزارش', icon: BarChart3 },
    { id: 'goals', label: 'اهداف', icon: Target },
  ];

  const cardCls = dark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/80 text-slate-900 shadow-sm';

  const inputCls = dark
    ? 'w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'
    : 'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900';

  const pendingShopCount = shopping.filter((s) => !s.bought).length;
  const completedGoalsCount = goals.filter((g) => g.completed).length;
  const rangeFinanceTotal = rangeFinance.income + rangeFinance.expense;
  const incomeBarPercent = rangeFinanceTotal > 0 ? Math.round((rangeFinance.income / rangeFinanceTotal) * 100) : 0;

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
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition ${
                  active
                    ? dark
                      ? 'bg-indigo-600 text-white shadow'
                      : 'bg-slate-900 text-white shadow'
                    : dark
                    ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-5 h-5" />
                  {item.label}
                </span>
                {item.id === 'finance' && pendingShopCount > 0 && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-amber-500/15 text-amber-500'}`}>
                    {pendingShopCount.toLocaleString('fa-IR')}
                  </span>
                )}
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
              <div className={`p-3 rounded-2xl border flex items-center justify-between gap-2 flex-wrap ${cardCls}`}>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setSelectedDateKey((k) => addDaysToKey(k, -1))}
                    className={`p-2 rounded-xl border transition ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'}`}
                    title="روز قبل"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedDateKey((k) => addDaysToKey(k, 1))}
                    className={`p-2 rounded-xl border transition ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'}`}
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
                      className={`pr-8 pl-2 py-1.5 rounded-xl border text-xs ${dark ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-800'}`}
                    />
                  </label>
                  {!isToday && (
                    <button onClick={() => setSelectedDateKey(todayKey)} className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                      امروز
                    </button>
                  )}
                </div>
              </div>

              {dueAlerts.length > 0 && (
                <div className={`p-4 rounded-2xl border flex items-start gap-3 ${dark ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div className="space-y-1 flex-1">
                    <p className="font-bold text-xs">هشدار سررسید ({dueAlerts.length.toLocaleString('fa-IR')} مورد)</p>
                    <div className="flex flex-wrap gap-2">
                      {dueAlerts.map((a) => (
                        <span
                          key={a.id}
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                            a.diff <= 0 ? 'bg-rose-500/20 text-rose-600 dark:text-rose-300' : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {a.title} — {a.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>روتین‌های {selectedDayName}</p>
                  <p className="text-2xl font-extrabold">{routinePercent.toLocaleString('fa-IR')}٪</p>
                  <div className={`h-1.5 rounded-full mt-2.5 overflow-hidden ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${routinePercent}%` }} />
                  </div>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>کارهای این روز</p>
                  <p className="text-2xl font-extrabold">
                    {dayTasks.filter((t) => t.done).length.toLocaleString('fa-IR')} / {dayTasks.length.toLocaleString('fa-IR')}
                  </p>
                  <p className={`text-[11px] mt-1.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>انجام‌شده / کل</p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>تراز نقدی</p>
                  <p className={`text-lg sm:text-xl font-extrabold ${netCashflow >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {formatCurrency(netCashflow)}
                  </p>
                  <p className={`text-[11px] mt-1.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>تومان</p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>لیست خرید باز</p>
                  <p className="text-2xl font-extrabold text-amber-500">{pendingShopCount.toLocaleString('fa-IR')}</p>
                  <button
                    onClick={() => {
                      setFinanceSubTab('shopping');
                      setActiveTab('finance');
                    }}
                    className="text-[11px] font-bold text-indigo-500 mt-1 hover:underline"
                  >
                    مشاهده لیست
                  </button>
                </div>
              </div>

              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                    <StickyNote className="w-5 h-5 text-amber-500" />
                    یادداشت روزانه ({isToday ? 'امروز' : formatPersianDate(selectedDateKey, { day: 'numeric', month: 'long' })})
                  </h3>
                  <span className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>ذخیره خودکار</span>
                </div>
                <textarea
                  rows={2}
                  value={notes[selectedDateKey] || ''}
                  onChange={(e) => updateDailyNote(e.target.value)}
                  placeholder="نکته مهم، دلیل انجام نشدن یک کار، یا خلاصه امروزتان..."
                  className={`${inputCls} resize-none leading-relaxed`}
                />
              </section>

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
                        <div key={slot.id} className={`p-3.5 rounded-2xl border ${dark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50/70 border-slate-200/60'}`}>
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
                            <p className={`text-xs py-2 text-center ${dark ? 'text-slate-500' : 'text-slate-400'}`}>موردی ثبت نشده</p>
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
                                        ? dark ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200'
                                        : dark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
                                    }`}
                                  >
                                    <div>
                                      <p className={`text-xs font-bold ${checked ? 'line-through opacity-60' : ''}`}>{med.name}</p>
                                      {med.dose && <p className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{med.dose}</p>}
                                    </div>
                                    <div className={`w-5 h-5 rounded-lg flex items-center justify-center border ${checked ? 'bg-emerald-500 border-emerald-500 text-white' : dark ? 'border-slate-600' : 'border-slate-300'}`}>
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
                        const loggedHours =
                          currentLogs.durations && currentLogs.durations[r.id] !== undefined
                            ? currentLogs.durations[r.id]
                            : r.hours;
                        return (
                          <div
                            key={r.id}
                            className={`p-3 rounded-2xl border transition ${
                              checked
                                ? dark ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200'
                                : dark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200/70'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <button onClick={() => toggleRoutineLog(r.id)} className="flex items-center gap-3 flex-1 text-right">
                                <div className={`w-5 h-5 rounded-lg flex items-center justify-center border shrink-0 ${checked ? 'bg-emerald-500 border-emerald-500 text-white' : dark ? 'border-slate-600' : 'border-slate-300 bg-white'}`}>
                                  {checked && <Check className="w-3.5 h-3.5" />}
                                </div>
                                <div>
                                  <p className={`text-sm font-bold ${checked ? 'line-through opacity-60' : ''}`}>{r.title}</p>
                                  <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                    {r.category} {r.time ? `• ${r.time}` : ''} • پیش‌فرض {r.hours} س
                                  </p>
                                </div>
                              </button>
                              <button onClick={() => openEditRoutine(r)} className={`p-1.5 rounded-lg ${dark ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-400 hover:bg-slate-200'}`}>
                                <Edit3 className="w-4 h-4" />
                              </button>
                            </div>

                            {checked && (
                              <div className={`mt-2.5 pt-2 border-t flex items-center justify-between gap-2 flex-wrap ${dark ? 'border-emerald-500/20' : 'border-emerald-200/70'}`}>
                                <span className={`text-[11px] flex items-center gap-1 ${dark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                                  <Clock className="w-3.5 h-3.5" /> زمان واقعی:
                                </span>
                                <div className="flex items-center gap-1">
                                  {[0.5, 1, 1.5, 2].map((h) => (
                                    <button
                                      key={h}
                                      type="button"
                                      onClick={() => setRoutineDuration(r.id, h)}
                                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition ${
                                        Number(loggedHours) === h
                                          ? 'bg-emerald-600 border-emerald-600 text-white'
                                          : dark ? 'border-slate-700 bg-slate-900/60 text-slate-300' : 'border-slate-200 bg-white text-slate-600'
                                      }`}
                                    >
                                      {h.toLocaleString('fa-IR')}س
                                    </button>
                                  ))}
                                  <input
                                    type="number"
                                    step="0.25"
                                    min="0"
                                    value={loggedHours}
                                    onChange={(e) => setRoutineDuration(r.id, e.target.value)}
                                    className={`w-14 px-1.5 py-0.5 rounded-lg border text-[11px] text-center ${dark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-800'}`}
                                    title="ساعت دلخواه"
                                  />
                                </div>
                              </div>
                            )}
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
                          className={`p-3 rounded-2xl border ${
                            t.done
                              ? dark ? 'bg-sky-500/10 border-sky-500/30' : 'bg-sky-50 border-sky-200'
                              : dark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200/70'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <button
                              onClick={() => setTasks((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                              className="flex items-center gap-3 flex-1 text-right"
                            >
                              <div className={`w-5 h-5 rounded-lg flex items-center justify-center border shrink-0 ${t.done ? 'bg-sky-500 border-sky-500 text-white' : dark ? 'border-slate-600' : 'border-slate-300 bg-white'}`}>
                                {t.done && <Check className="w-3.5 h-3.5" />}
                              </div>
                              <div>
                                <p className={`text-sm font-bold ${t.done ? 'line-through opacity-60' : ''}`}>{t.title}</p>
                                <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                  {t.note || ''} {t.dueDate ? `• سررسید: ${formatPersianDate(t.dueDate, { day: 'numeric', month: 'short' })}` : ''}
                                </p>
                              </div>
                            </button>
                            <div className="flex items-center gap-1">
                              <button onClick={() => openEditTask(t)} className={`p-1.5 rounded-lg ${dark ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-400 hover:bg-slate-200'}`}>
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button onClick={() => setTasks((prev) => prev.filter((x) => x.id !== t.id))} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {t.done && (
                            <div className={`mt-2.5 pt-2 border-t flex items-center justify-between gap-2 flex-wrap ${dark ? 'border-sky-500/20' : 'border-sky-200/70'}`}>
                              <span className={`text-[11px] flex items-center gap-1 ${dark ? 'text-sky-300' : 'text-sky-700'}`}>
                                <Clock className="w-3.5 h-3.5" /> زمان واقعی:
                              </span>
                              <div className="flex items-center gap-1">
                                {[0.5, 1, 1.5, 2].map((h) => (
                                  <button
                                    key={h}
                                    type="button"
                                    onClick={() => setTaskDuration(t.id, h)}
                                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition ${
                                      Number(t.actualHours) === h
                                        ? 'bg-sky-600 border-sky-600 text-white'
                                        : dark ? 'border-slate-700 bg-slate-900/60 text-slate-300' : 'border-slate-200 bg-white text-slate-600'
                                    }`}
                                  >
                                    {h.toLocaleString('fa-IR')}س
                                  </button>
                                ))}
                                <input
                                  type="number"
                                  step="0.25"
                                  min="0"
                                  value={t.actualHours || ''}
                                  placeholder="ساعت"
                                  onChange={(e) => setTaskDuration(t.id, e.target.value)}
                                  className={`w-14 px-1.5 py-0.5 rounded-lg border text-[11px] text-center ${dark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-800'}`}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </>
          )}

          {/* ================= PLAN (ROUTINES + MEDS) ================= */}
          {activeTab === 'plan' && (
            <div className="space-y-4">
              <div className={`p-1.5 rounded-2xl border inline-flex gap-1 ${cardCls}`}>
                <button
                  onClick={() => setPlanSubTab('routines')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                    planSubTab === 'routines'
                      ? dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white'
                      : dark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <CalendarDays className="w-4 h-4" /> روتین‌های هفتگی
                </button>
                <button
                  onClick={() => setPlanSubTab('meds')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                    planSubTab === 'meds'
                      ? dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white'
                      : dark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Pill className="w-4 h-4" /> مدیریت داروها
                </button>
              </div>

              {planSubTab === 'routines' && (
                <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base">برنامه هفتگی روتین‌ها</h3>
                    <button onClick={openAddRoutine} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600">
                      <Plus className="w-4 h-4" /> روتین جدید
                    </button>
                  </div>
                  {routines.length === 0 ? (
                    <EmptyState icon={CalendarDays} title="برنامه هفتگی هنوز خالی است" description="کلاس‌ها، تمرین‌ها و کارهای ثابت هر روز هفته را ثبت کنید." actionLabel="افزودن اولین روتین" onAction={openAddRoutine} dark={dark} />
                  ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {DAYS_OF_WEEK.map((day) => {
                        const items = routines.filter((r) => r.days?.includes(day));
                        const totalHrs = items.reduce((s, r) => s + (Number(r.hours) || 0), 0);
                        return (
                          <div key={day} className={`p-4 rounded-2xl border ${dark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200/70'}`}>
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="font-extrabold text-sm">{day}</h4>
                              <span className={`text-[11px] font-bold ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{totalHrs.toLocaleString('fa-IR')} ساعت</span>
                            </div>
                            {items.length === 0 ? (
                              <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>بدون برنامه ثابت</p>
                            ) : (
                              <div className="space-y-2">
                                {items.map((r) => (
                                  <div key={r.id} className={`flex items-center justify-between p-2.5 rounded-xl border ${dark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
                                    <div>
                                      <p className="text-xs font-bold">{r.title}</p>
                                      <p className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{r.time || r.category} • {r.hours} س</p>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <button onClick={() => openEditRoutine(r)} className="p-1 text-slate-400 hover:text-indigo-500"><Edit3 className="w-3.5 h-3.5" /></button>
                                      <button onClick={() => setRoutines((prev) => prev.filter((x) => x.id !== r.id))} className="p-1 text-slate-400 hover:text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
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

              {planSubTab === 'meds' && (
                <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base">مدیریت داروها و مکمل‌ها</h3>
                    <button onClick={() => openAddMed('morning')} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600">
                      <Plus className="w-4 h-4" /> افزودن دارو
                    </button>
                  </div>
                  {meds.length === 0 ? (
                    <EmptyState icon={Pill} title="لیست داروها خالی است" description="داروها یا مکمل‌های خود را با وعده مصرف اضافه کنید." actionLabel="افزودن اولین دارو" onAction={() => openAddMed('morning')} dark={dark} />
                  ) : (
                    <div className="grid sm:grid-cols-3 gap-4">
                      {TIME_SLOTS.map((slot) => {
                        const Icon = slot.icon;
                        const list = meds.filter((m) => m.slot === slot.id);
                        return (
                          <div key={slot.id} className={`p-4 rounded-2xl border ${dark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200/70'}`}>
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <Icon className={`w-4 h-4 ${slot.color}`} />
                                <h4 className="font-bold text-sm">{slot.label}</h4>
                              </div>
                              <button onClick={() => openAddMed(slot.id)} className="p-1 rounded-lg bg-slate-500/10"><Plus className="w-3.5 h-3.5" /></button>
                            </div>
                            <div className="space-y-2">
                              {list.map((m) => (
                                <div key={m.id} className={`flex items-center justify-between p-3 rounded-xl border ${dark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
                                  <div>
                                    <p className="text-sm font-bold">{m.name}</p>
                                    {m.dose && <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{m.dose}</p>}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button onClick={() => openEditMed(m)} className="p-1.5 text-slate-400 hover:text-indigo-500"><Edit3 className="w-4 h-4" /></button>
                                    <button onClick={() => setMeds((prev) => prev.filter((x) => x.id !== m.id))} className="p-1.5 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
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
            </div>
          )}

          {/* ================= FINANCE (ACCOUNTS + SHOPPING LIST) ================= */}
          {activeTab === 'finance' && (
            <div className="space-y-4">
              <div className={`p-1.5 rounded-2xl border inline-flex gap-1 ${cardCls}`}>
                <button
                  onClick={() => setFinanceSubTab('accounts')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                    financeSubTab === 'accounts'
                      ? dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white'
                      : dark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Wallet className="w-4 h-4" /> حساب و تراکنش
                </button>
                <button
                  onClick={() => setFinanceSubTab('shopping')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                    financeSubTab === 'shopping'
                      ? dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white'
                      : dark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" /> لیست خرید
                  {pendingShopCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-500">
                      {pendingShopCount.toLocaleString('fa-IR')}
                    </span>
                  )}
                </button>
              </div>

              {financeSubTab === 'accounts' && (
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
                      <button onClick={openAddAccount} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold">
                        <Plus className="w-4 h-4" /> افزودن حساب
                      </button>
                    </div>
                    {accounts.length === 0 ? (
                      <EmptyState icon={Wallet} title="حسابی ثبت نشده" description="کارت‌های بانکی، کیف پول یا صندوق‌های سرمایه‌گذاری خود را اضافه کنید." actionLabel="افزودن حساب" onAction={openAddAccount} dark={dark} />
                    ) : (
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {accounts.map((a) => (
                          <div key={a.id} className={`p-4 rounded-2xl border flex items-center justify-between ${dark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200/70'}`}>
                            <div>
                              <p className="font-bold text-sm">{a.name}</p>
                              <p className={`text-[11px] mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{a.type}</p>
                              <p className="font-extrabold text-sm">{formatCurrency(a.balance)} تومان</p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button onClick={() => openEditAccount(a)} className="p-1.5 text-slate-400 hover:text-indigo-500"><Edit3 className="w-4 h-4" /></button>
                              <button onClick={() => setAccounts((prev) => prev.filter((x) => x.id !== a.id))} className="p-1.5 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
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
                        <button onClick={() => openAddTrx('income')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                          <TrendingUp className="w-4 h-4" /> درآمد
                        </button>
                        <button onClick={() => openAddTrx('expense')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold">
                          <TrendingDown className="w-4 h-4" /> هزینه
                        </button>
                      </div>
                    </div>
                    {transactions.length === 0 ? (
                      <EmptyState icon={Wallet} title="تراکنشی ثبت نشده" description="اولین درآمد یا هزینه خود را ثبت کنید." actionLabel="ثبت تراکنش" onAction={() => openAddTrx('expense')} dark={dark} />
                    ) : (
                      <div className="space-y-2">
                        {transactions.map((t) => (
                          <div key={t.id} className={`flex items-center justify-between p-3 rounded-2xl border ${dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200/70'}`}>
                            <div>
                              <p className="font-bold text-sm">{t.category || (t.type === 'income' ? 'درآمد' : 'هزینه')}</p>
                              <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.date} {t.note ? `• ${t.note}` : ''}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`font-extrabold text-sm ${t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                              </span>
                              <button onClick={() => openEditTrx(t)} className="p-1 text-slate-400 hover:text-indigo-500"><Edit3 className="w-3.5 h-3.5" /></button>
                              <button onClick={() => setTransactions((prev) => prev.filter((x) => x.id !== t.id))} className="p-1 text-slate-400 hover:text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              )}

              {financeSubTab === 'shopping' && (
                <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <div>
                      <h3 className="font-bold text-base">لیست خریدهای خرد</h3>
                      <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                        چیزهایی که می‌خواهید بعداً بخرید را اینجا یادداشت کنید تا فراموش نشود.
                      </p>
                    </div>
                    <button onClick={openAddShop} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600">
                      <Plus className="w-4 h-4" /> مورد جدید
                    </button>
                  </div>

                  {shopping.length === 0 ? (
                    <EmptyState
                      icon={ShoppingCart}
                      title="لیست خرید خالی است"
                      description="هر وسیله یا خرید خردی که به ذهنتان رسید را بدون نیاز به تاریخ اینجا اضافه کنید."
                      actionLabel="افزودن اولین مورد"
                      onAction={openAddShop}
                      dark={dark}
                    />
                  ) : (
                    <div className="space-y-2.5">
                      {shopping.map((item) => (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between p-3.5 rounded-2xl border transition ${
                            item.bought
                              ? dark ? 'bg-emerald-500/10 border-emerald-500/30 opacity-75' : 'bg-emerald-50 border-emerald-200 opacity-75'
                              : dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200/70'
                          }`}
                        >
                          <button
                            onClick={() => setShopping((prev) => prev.map((x) => (x.id === item.id ? { ...x, bought: !x.bought } : x)))}
                            className="flex items-center gap-3 flex-1 text-right"
                          >
                            <div className={`w-5 h-5 rounded-lg flex items-center justify-center border shrink-0 ${item.bought ? 'bg-emerald-500 border-emerald-500 text-white' : dark ? 'border-slate-600' : 'border-slate-300 bg-white'}`}>
                              {item.bought && <Check className="w-3.5 h-3.5" />}
                            </div>
                            <div>
                              <p className={`text-sm font-bold ${item.bought ? 'line-through' : ''}`}>{item.title}</p>
                              {(item.note || item.estPrice) && (
                                <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                  {item.note || ''} {item.estPrice ? `• حدود ${formatCurrency(item.estPrice)} تومان` : ''}
                                </p>
                              )}
                            </div>
                          </button>
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEditShop(item)} className="p-1.5 text-slate-400 hover:text-indigo-500"><Edit3 className="w-4 h-4" /></button>
                            <button onClick={() => setShopping((prev) => prev.filter((x) => x.id !== item.id))} className="p-1.5 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}

          {/* ================= REPORTS ================= */}
          {activeTab === 'reports' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-bold text-sm sm:text-base">تحلیل جامع عملکرد و زمان</h3>
                <div className="flex items-center gap-1.5">
                  {[7, 14, 30].map((r) => (
                    <button
                      key={r}
                      onClick={() => setReportRange(r)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                        reportRange === r
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : dark ? 'border-slate-700 bg-slate-800 text-slate-300' : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {r.toLocaleString('fa-IR')} روز
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>میانگین عملکرد</p>
                  <p className="text-2xl font-extrabold text-indigo-500 mt-1">{avgScore.toLocaleString('fa-IR')}٪</p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs flex items-center gap-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                    <Flame className="w-3.5 h-3.5 text-amber-500" /> پیوستگی فعلی
                  </p>
                  <p className="text-2xl font-extrabold text-amber-500 mt-1">{currentStreak.toLocaleString('fa-IR')} روز</p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>بهترین روز</p>
                  <p className="text-2xl font-extrabold text-emerald-500 mt-1">{bestDay ? `${bestDay.score.toLocaleString('fa-IR')}٪` : '۰٪'}</p>
                  <p className={`text-[10px] mt-0.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{bestDay ? bestDay.shortLabel : ''}</p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>اهداف تکمیل‌شده</p>
                  <p className="text-2xl font-extrabold mt-1">
                    {completedGoalsCount.toLocaleString('fa-IR')} / {goals.length.toLocaleString('fa-IR')}
                  </p>
                </div>
              </div>

              {/* نمودار دایره‌ای میانگین تخصیص زمان */}
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="mb-4 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="font-bold text-base flex items-center gap-2">
                      <PieChart className="w-5 h-5 text-indigo-500" />
                      میانگین تخصیص زمان روزانه ({reportRange.toLocaleString('fa-IR')} روز گذشته)
                    </h3>
                    <p className={`text-xs mt-0.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                      مجموع زمان ثبت‌شده: {timeAllocation.totalHours.toFixed(1)} ساعت
                    </p>
                  </div>
                </div>
                <TimeAllocationDonut items={timeAllocation.items} avgDailyHours={timeAllocation.avgDailyHours} dark={dark} />
              </section>

              {/* نمودار خطی روند عملکرد */}
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="mb-4">
                  <h3 className="font-bold text-base">نمودار روند عملکرد روزانه</h3>
                  <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                    ترکیب درصد انجام روتین‌ها و داروها در روزهای مختلف
                  </p>
                </div>
                <PerformanceLineChart data={reportData} dark={dark} />
              </section>

              {/* خلاصه مالی بازه انتخاب‌شده */}
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <h3 className="font-bold text-base mb-3 flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-emerald-500" />
                  خلاصه مالی ({reportRange.toLocaleString('fa-IR')} روز گذشته)
                </h3>
                <div className="grid grid-cols-3 gap-3 mb-3">
                  <div>
                    <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>درآمد</p>
                    <p className="text-sm sm:text-base font-extrabold text-emerald-500">{formatCurrency(rangeFinance.income)}</p>
                  </div>
                  <div>
                    <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>هزینه</p>
                    <p className="text-sm sm:text-base font-extrabold text-rose-500">{formatCurrency(rangeFinance.expense)}</p>
                  </div>
                  <div>
                    <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>تراز بازه</p>
                    <p className={`text-sm sm:text-base font-extrabold ${rangeFinance.net >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {formatCurrency(rangeFinance.net)}
                    </p>
                  </div>
                </div>
                {rangeFinanceTotal > 0 ? (
                  <div className="h-3 w-full rounded-full overflow-hidden flex bg-rose-500/80">
                    <div className="h-full bg-emerald-500 transition-all" style={{ width: `${incomeBarPercent}%` }} />
                  </div>
                ) : (
                  <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>در این بازه تراکنش مالی ثبت نشده است.</p>
                )}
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
                          className={`w-full text-right p-3.5 rounded-2xl border transition hover:border-indigo-500/50 ${dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200/70'}`}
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

          {/* ================= GOALS & BACKUP ================= */}
          {activeTab === 'goals' && (
            <div className="space-y-5">
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-base">اهداف شخصی و جوایز</h3>
                    <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                      برای هر هدف می‌توانید جایزه و زیرهدف‌های دلخواه تعریف کنید.
                    </p>
                  </div>
                  <button onClick={openAddGoal} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600">
                    <Plus className="w-4 h-4" /> هدف جدید
                  </button>
                </div>

                {goals.length === 0 ? (
                  <EmptyState
                    icon={Target}
                    title="هنوز هدفی ثبت نشده"
                    description="اهداف خود را همراه با جایزه، تاریخ سررسید و زیرهدف‌های اختیاری اضافه کنید."
                    actionLabel="افزودن اولین هدف"
                    onAction={openAddGoal}
                    dark={dark}
                  />
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {goals.map((g) => {
                      const subs = Array.isArray(g.subGoals) ? g.subGoals : [];
                      const isDone = !!g.completed;
                      return (
                        <div
                          key={g.id}
                          className={`p-4 rounded-2xl border transition flex flex-col justify-between ${
                            isDone
                              ? dark
                                ? 'bg-emerald-500/10 border-emerald-500/40'
                                : 'bg-emerald-50/70 border-emerald-300'
                              : dark
                              ? 'bg-slate-800/40 border-slate-700'
                              : 'bg-slate-50 border-slate-200/70'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-2.5">
                              <div className="flex items-start gap-2.5">
                                <button
                                  onClick={() => toggleGoalComplete(g)}
                                  title={isDone ? 'بازگرداندن به حالت در حال انجام' : 'تکمیل هدف و دریافت جایزه'}
                                  className={`w-6 h-6 mt-0.5 rounded-lg border flex items-center justify-center shrink-0 transition ${
                                    isDone
                                      ? 'bg-emerald-500 border-emerald-500 text-white'
                                      : dark
                                      ? 'border-slate-500 hover:border-emerald-400'
                                      : 'border-slate-300 bg-white hover:border-emerald-500'
                                  }`}
                                >
                                  {isDone && <Check className="w-4 h-4" />}
                                </button>
                                <div>
                                  <p className={`font-bold text-sm leading-snug ${isDone ? 'line-through opacity-75' : ''}`}>
                                    {g.title}
                                  </p>
                                  <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                    {g.category}
                                    {g.deadlineDate ? ` • سررسید: ${formatPersianDate(g.deadlineDate, { day: 'numeric', month: 'short' })}` : g.deadline ? ` • ${g.deadline}` : ''}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button onClick={() => openEditGoal(g)} className="p-1 text-slate-400 hover:text-indigo-500"><Edit3 className="w-4 h-4" /></button>
                                <button onClick={() => setGoals((prev) => prev.filter((x) => x.id !== g.id))} className="p-1 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                              </div>
                            </div>

                            {/* نمایش جایزه هدف */}
                            {g.reward && g.reward.trim() && (
                              <div
                                className={`mb-3 px-3 py-2 rounded-xl border flex items-center gap-2 text-xs font-bold ${
                                  isDone
                                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-300'
                                    : dark
                                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                                    : 'bg-amber-50 border-amber-200 text-amber-800'
                                }`}
                              >
                                <Gift className="w-4 h-4 shrink-0" />
                                <span className="truncate">جایزه: {g.reward}</span>
                              </div>
                            )}

                            {/* نوار پیشرفت (خودکار با زیرهدف‌ها یا دستی با اسلایدر) */}
                            <div className="mb-3">
                              <div className="flex items-center justify-between text-xs mb-1">
                                <span className="flex items-center gap-1">
                                  پیشرفت
                                  {subs.length > 0 && (
                                    <span className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                      (خودکار از زیرهدف‌ها)
                                    </span>
                                  )}
                                </span>
                                <span className="font-bold">{Number(g.progress).toLocaleString('fa-IR')}٪</span>
                              </div>
                              {subs.length > 0 ? (
                                <div className={`h-2 rounded-full overflow-hidden ${dark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                                  <div
                                    className={`h-full rounded-full transition-all duration-300 ${isDone ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                                    style={{ width: `${Math.min(100, Math.max(0, Number(g.progress) || 0))}%` }}
                                  />
                                </div>
                              ) : (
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
                              )}
                            </div>

                            {/* زیرهدف‌های اختیاری */}
                            <div className={`pt-2.5 border-t space-y-1.5 ${dark ? 'border-slate-700/70' : 'border-slate-200/80'}`}>
                              {subs.length > 0 && (
                                <div className="space-y-1.5 mb-2">
                                  {subs.map((s) => (
                                    <div key={s.id} className="flex items-center justify-between gap-2 text-xs">
                                      <button
                                        onClick={() => toggleSubGoal(g.id, s.id)}
                                        className="flex items-center gap-2 flex-1 text-right"
                                      >
                                        <span
                                          className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                            s.done
                                              ? 'bg-indigo-600 border-indigo-600 text-white'
                                              : dark
                                              ? 'border-slate-600'
                                              : 'border-slate-300 bg-white'
                                          }`}
                                        >
                                          {s.done && <Check className="w-3 h-3" />}
                                        </span>
                                        <span className={s.done ? 'line-through opacity-60' : ''}>{s.title}</span>
                                      </button>
                                      <button
                                        onClick={() => removeSubGoalFromCard(g.id, s.id)}
                                        className="text-slate-400 hover:text-rose-500 p-0.5"
                                        title="حذف زیرهدف"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="flex items-center gap-1.5">
                                <input
                                  value={quickSubGoalInputs[g.id] || ''}
                                  onChange={(e) =>
                                    setQuickSubGoalInputs((prev) => ({ ...prev, [g.id]: e.target.value }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      addQuickSubGoal(g.id);
                                    }
                                  }}
                                  placeholder="افزودن زیرهدف اختیاری..."
                                  className={`flex-1 px-2.5 py-1.5 rounded-lg border text-[11px] focus:outline-none ${
                                    dark ? 'bg-slate-900/70 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
                                  }`}
                                />
                                <button
                                  type="button"
                                  onClick={() => addQuickSubGoal(g.id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <h3 className="font-bold text-base mb-1">پشتیبان‌گیری و بازیابی اطلاعات</h3>
                <p className={`text-xs mb-4 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  فایل‌های بکاپ نسخه‌های قبلی بدون هیچ مشکلی در این نسخه هم بازیابی می‌شوند.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button onClick={handleExport} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600">
                    <Download className="w-4 h-4" /> دانلود بکاپ (JSON)
                  </button>
                  <button onClick={() => fileInputRef.current?.click()} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}>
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
              className={`relative flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition ${
                active ? (dark ? 'text-indigo-400' : 'text-slate-900') : dark ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'scale-110' : ''} transition-transform`} />
              <span className="text-[10px] font-bold">{item.label}</span>
              {item.id === 'finance' && pendingShopCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-500 absolute top-1 left-2" />
              )}
            </button>
          );
        })}
      </nav>

      {/* پاپ‌آپ جشن جایزه هنگام تکمیل هدف */}
      {rewardPopup && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div
            className={`w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl border ${
              dark ? 'bg-slate-900 border-emerald-500/40 text-slate-100' : 'bg-white border-emerald-200 text-slate-900'
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Trophy className="w-9 h-9" />
            </div>
            <h3 className="font-extrabold text-xl mb-1">آفرین! هدف تکمیل شد 🎉</h3>
            <p className={`text-sm mb-4 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
              «{rewardPopup.title}» با موفقیت تیک خورد.
            </p>
            <div
              className={`p-4 rounded-2xl border mb-5 ${
                dark ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <p className="text-xs font-bold mb-1 flex items-center justify-center gap-1.5">
                <Gift className="w-4 h-4 text-amber-500" />
                جایزه شما:
              </p>
              <p className="text-base font-extrabold">
                {rewardPopup.reward || 'یک استراحت یا هدیه کوچک برای خودتان!'}
              </p>
            </div>
            <button
              onClick={() => setRewardPopup(null)}
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition"
            >
              عالی، گرفتم!
            </button>
          </div>
        </div>
      )}

      {/* ================= MODALS ================= */}
      <Modal open={modal.type === 'med'} onClose={() => setModal({ type: null, item: null })} title={modal.item ? 'ویرایش دارو / مکمل' : 'افزودن دارو / مکمل'} dark={dark}>
        <form onSubmit={saveMed} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">نام دارو یا مکمل</label>
            <input required value={medForm.name} onChange={(e) => setMedForm({ ...medForm, name: e.target.value })} placeholder="مثلاً ویتامین D3" className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">مقدار / دوز (اختیاری)</label>
            <input value={medForm.dose} onChange={(e) => setMedForm({ ...medForm, dose: e.target.value })} placeholder="مثلاً ۱ قرص" className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">زمان مصرف</label>
            <div className="grid grid-cols-3 gap-2">
              {TIME_SLOTS.map((s) => (
                <button type="button" key={s.id} onClick={() => setMedForm({ ...medForm, slot: s.id })} className={`py-2.5 rounded-xl border text-xs font-bold transition ${medForm.slot === s.id ? 'bg-indigo-600 border-indigo-600 text-white' : dark ? 'border-slate-700 bg-slate-800 text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'routine'} onClose={() => setModal({ type: null, item: null })} title={modal.item ? 'ویرایش روتین' : 'افزودن روتین جدید'} dark={dark}>
        <form onSubmit={saveRoutine} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">عنوان</label>
            <input required value={routineForm.title} onChange={(e) => setRoutineForm({ ...routineForm, title: e.target.value })} placeholder="مثلاً کلاس زبان، ورزش..." className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1.5">ساعت (اختیاری)</label>
              <input value={routineForm.time} onChange={(e) => setRoutineForm({ ...routineForm, time: e.target.value })} placeholder="مثلاً ۷:۰۰" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">مدت پیش‌فرض (ساعت)</label>
              <input type="number" step="0.25" min="0" value={routineForm.hours} onChange={(e) => setRoutineForm({ ...routineForm, hours: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">دسته‌بندی (برای نمودار دایره‌ای)</label>
            <input value={routineForm.category} onChange={(e) => setRoutineForm({ ...routineForm, category: e.target.value })} className={inputCls} />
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
                    onClick={() => setRoutineForm((prev) => ({ ...prev, days: selected ? prev.days.filter((x) => x !== d) : [...prev.days, d] }))}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${selected ? 'bg-emerald-600 border-emerald-600 text-white' : dark ? 'border-slate-700 bg-slate-800 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-600'}`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'task'} onClose={() => setModal({ type: null, item: null })} title={modal.item ? 'ویرایش کار' : 'افزودن کار متفرقه'} dark={dark}>
        <form onSubmit={saveTask} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">عنوان کار</label>
            <input required value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">توضیح (اختیاری)</label>
            <input value={taskForm.note} onChange={(e) => setTaskForm({ ...taskForm, note: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">تاریخ سررسید (اختیاری)</label>
            <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'account'} onClose={() => setModal({ type: null, item: null })} title={modal.item ? 'ویرایش حساب' : 'افزودن حساب / دارایی'} dark={dark}>
        <form onSubmit={saveAccount} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">نام حساب یا دارایی</label>
            <input required value={accountForm.name} onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">نوع</label>
            <select value={accountForm.type} onChange={(e) => setAccountForm({ ...accountForm, type: e.target.value })} className={inputCls}>
              <option value="بانکی">بانکی</option>
              <option value="نقدی">نقدی / کیف پول</option>
              <option value="سرمایه‌گذاری">سرمایه‌گذاری</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">موجودی فعلی (تومان)</label>
            <input type="number" value={accountForm.balance} onChange={(e) => setAccountForm({ ...accountForm, balance: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'trx'} onClose={() => setModal({ type: null, item: null })} title={modal.item ? 'ویرایش تراکنش' : 'ثبت تراکنش جدید'} dark={dark}>
        <form onSubmit={saveTrx} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setTrxForm({ ...trxForm, type: 'income' })} className={`py-2.5 rounded-xl border text-xs font-bold ${trxForm.type === 'income' ? 'bg-emerald-600 border-emerald-600 text-white' : dark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}>
              درآمد
            </button>
            <button type="button" onClick={() => setTrxForm({ ...trxForm, type: 'expense' })} className={`py-2.5 rounded-xl border text-xs font-bold ${trxForm.type === 'expense' ? 'bg-rose-600 border-rose-600 text-white' : dark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}>
              هزینه
            </button>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">مبلغ (تومان)</label>
            <input type="number" required min="1" value={trxForm.amount} onChange={(e) => setTrxForm({ ...trxForm, amount: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">دسته‌بندی</label>
            <input value={trxForm.category} onChange={(e) => setTrxForm({ ...trxForm, category: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">توضیح (اختیاری)</label>
            <input value={trxForm.note} onChange={(e) => setTrxForm({ ...trxForm, note: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'shop'} onClose={() => setModal({ type: null, item: null })} title={modal.item ? 'ویرایش مورد خرید' : 'افزودن به لیست خرید'} dark={dark}>
        <form onSubmit={saveShop} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">نام کالا یا وسیله</label>
            <input required value={shopForm.title} onChange={(e) => setShopForm({ ...shopForm, title: e.target.value })} placeholder="مثلاً کابل شارژ، دفترچه..." className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">توضیح (اختیاری)</label>
            <input value={shopForm.note} onChange={(e) => setShopForm({ ...shopForm, note: e.target.value })} placeholder="مثلاً برند یا مدل خاص" className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">قیمت تقریبی (اختیاری - تومان)</label>
            <input type="number" value={shopForm.estPrice} onChange={(e) => setShopForm({ ...shopForm, estPrice: e.target.value })} className={inputCls} />
          </div>
          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'goal'} onClose={() => setModal({ type: null, item: null })} title={modal.item ? 'ویرایش هدف' : 'افزودن هدف جدید'} dark={dark}>
        <form onSubmit={saveGoal} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">عنوان هدف</label>
            <input required value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} placeholder="مثلاً تمام کردن کتاب..." className={inputCls} />
          </div>
          <div>
            <label className="text-xs font-bold mb-1.5 flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-amber-500" />
              جایزه پس از تکمیل (اختیاری)
            </label>
            <input
              value={goalForm.reward}
              onChange={(e) => setGoalForm({ ...goalForm, reward: e.target.value })}
              placeholder="مثلاً خرید یک قهوه، یک روز استراحت..."
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1.5">دسته</label>
              <input value={goalForm.category} onChange={(e) => setGoalForm({ ...goalForm, category: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">تاریخ سررسید (اختیاری)</label>
              <input type="date" value={goalForm.deadlineDate} onChange={(e) => setGoalForm({ ...goalForm, deadlineDate: e.target.value })} className={inputCls} />
            </div>
          </div>

          {/* زیرهدف‌های اختیاری داخل فرم */}
          <div>
            <label className="text-xs font-bold mb-1.5 flex items-center gap-1.5">
              <ListChecks className="w-4 h-4 text-indigo-500" />
              زیرهدف‌ها / چک‌لیست (اختیاری)
            </label>
            <div className="flex gap-2 mb-2">
              <input
                value={newSubGoalText}
                onChange={(e) => setNewSubGoalText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSubGoalToForm();
                  }
                }}
                placeholder="یک مرحله کوچک اضافه کنید..."
                className={inputCls}
              />
              <button
                type="button"
                onClick={addSubGoalToForm}
                className="px-3.5 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold text-sm"
              >
                +
              </button>
            </div>
            {(goalForm.subGoals || []).length > 0 && (
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {goalForm.subGoals.map((s) => (
                  <div key={s.id} className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    <span>{s.title}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setGoalForm((prev) => ({
                          ...prev,
                          subGoals: prev.subGoals.filter((x) => x.id !== s.id),
                        }))
                      }
                      className="text-rose-500"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {(goalForm.subGoals || []).length === 0 && (
            <div>
              <label className="block text-xs font-bold mb-1.5">درصد پیشرفت دستی ({goalForm.progress}%)</label>
              <input type="range" min="0" max="100" value={goalForm.progress} onChange={(e) => setGoalForm({ ...goalForm, progress: e.target.value })} className="w-full accent-indigo-600" />
            </div>
          )}

          <button type="submit" className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-bold dark:bg-indigo-600">ذخیره</button>
        </form>
      </Modal>
    </div>
  );
}
