import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initNotifications, syncAllNotifications } from './notifications';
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
  ChevronDown,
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
  Trophy,
  Flame,
  GripVertical,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  Receipt,
  Layers,
  Image as ImageIcon,
  Share2,
  Users,
  Menu,
} from 'lucide-react';
import CloudSync from './CloudSync';
import Together from './Together';

const DAYS_OF_WEEK = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

const TIME_SLOTS = [
  { id: 'morning', label: 'صبح', icon: Sunrise, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { id: 'noon', label: 'ظهر', icon: CloudSun, color: 'text-sky-500', bg: 'bg-sky-500/10' },
  { id: 'night', label: 'شب', icon: Sunset, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
];

const DURATION_OPTIONS = [
  { value: 0, label: 'ثبت‌نشده' },
  { value: 0.25, label: '۱۵ دقیقه' },
  { value: 0.5, label: '۳۰ دقیقه' },
  { value: 0.75, label: '۴۵ دقیقه' },
  { value: 1, label: '۱ ساعت' },
  { value: 1.5, label: '۱.۵ ساعت' },
  { value: 2, label: '۲ ساعت' },
  { value: 2.5, label: '۲.۵ ساعت' },
  { value: 3, label: '۳ ساعت' },
  { value: 4, label: '۴ ساعت' },
  { value: 5, label: '۵ ساعت' },
  { value: 6, label: '۶ ساعت' },
  { value: 8, label: '۸ ساعت' },
  { value: 10, label: '۱۰ ساعت' },
  { value: 12, label: '۱۲ ساعت' },
];

const CHART_COLORS = [
  '#6366f1', '#10b981', '#f59e0b', '#0ea5e9',
  '#f43f5e', '#8b5cf6', '#14b8a6', '#ec4899',
];

const DEFAULT_ROUTINE_CATEGORIES = [
  { name: 'عمومی', color: '#6366f1' },
  { name: 'آموزش', color: '#0ea5e9' },
  { name: 'ورزش', color: '#10b981' },
  { name: 'کار', color: '#f59e0b' },
];

const DEFAULT_FINANCE_CATEGORIES = [
  { name: 'خوراک', color: '#f59e0b' },
  { name: 'حمل‌ونقل', color: '#0ea5e9' },
  { name: 'آموزش', color: '#8b5cf6' },
  { name: 'حقوق', color: '#10b981' },
  { name: 'متفرقه', color: '#6366f1' },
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
  notes: 'lifeos_public_v1_notes',
  notifEnabled: 'lifeos_public_v1_notif',
  shopping: 'lifeos_public_v1_shopping',
  challenges: 'lifeos_public_v1_challenges',
  fixedBills: 'lifeos_public_v1_fixed_bills',
  budgets: 'lifeos_public_v1_budgets',
  reminders: 'lifeos_public_v1_reminders',
  noteImages: 'lifeos_public_v1_note_images',
  routineCategories: 'zurvan_routine_categories',
  financeCategories: 'zurvan_finance_categories',
};

const div = (a, b) => Math.floor(a / b);

function gregorianToJalali(gy, gm, gd) {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + div(gy2 + 3, 4) - div(gy2 + 99, 100) + div(gy2 + 399, 400) + gd + g_d_m[gm - 1];
  let jy = -1595 + 33 * div(days, 12053);
  days %= 12053;
  jy += 4 * div(days, 1461);
  days %= 1461;
  if (days > 365) { jy += div(days - 1, 365); days = (days - 1) % 365; }
  const jm = days < 186 ? 1 + div(days, 31) : 7 + div(days - 186, 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return { jy, jm, jd };
}

function jalaliToGregorian(jy, jm, jd) {
  jy += 1595;
  let days = -355668 + 365 * jy + div(jy, 33) * 8 + div((jy % 33) + 3, 4) + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * div(days, 146097);
  days %= 146097;
  if (days > 36524) { gy += 100 * div(--days, 36524); days %= 36524; if (days >= 365) days++; }
  gy += 4 * div(days, 1461);
  days %= 1461;
  if (days > 365) { gy += div(days - 1, 365); days = (days - 1) % 365; }
  let gd = days + 1;
  const sal_a = [0, 31, (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  for (gm = 0; gm < 13 && gd > sal_a[gm]; gm++) gd -= sal_a[gm];
  return { gy, gm, gd };
}

const isJalaliLeap = (jy) => {
  const { gy, gm, gd } = jalaliToGregorian(jy, 12, 30);
  const { jm, jd } = gregorianToJalali(gy, gm, gd);
  return jm === 12 && jd === 30;
};

const getJalaliMonthDays = (jy, jm) => (jm <= 6 ? 31 : jm <= 11 ? 30 : isJalaliLeap(jy) ? 30 : 29);
const toDateKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const getTodayKey = () => toDateKey(new Date());
const parseDateKey = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
const addDaysToKey = (key, delta) => { const d = parseDateKey(key); d.setDate(d.getDate() + delta); return toDateKey(d); };
const keyToJalali = (key) => { if (!key) return null; const [gy, gm, gd] = key.split('-').map(Number); return gregorianToJalali(gy, gm, gd); };
const jalaliToKey = (jy, jm, jd) => { const { gy, gm, gd } = jalaliToGregorian(jy, jm, jd); return `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`; };
const getPersianDayName = (date = new Date()) => ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'][date.getDay()];
const formatPersianDate = (dateKey, opts = { dateStyle: 'full' }) => { try { return new Intl.DateTimeFormat('fa-IR', opts).format(parseDateKey(dateKey)); } catch { return dateKey; } };
const formatCurrency = (val) => (Number(val) || 0).toLocaleString('fa-IR');

function useLocalStorage(key, initialValue) {
  const [state, setState] = useState(() => {
    try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) : initialValue; } catch { return initialValue; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* ignore */ }
  }, [key, state]);
  return [state, setState];
}

function PersianDatePicker({ value, onChange, dark, allowClear = false, compact = false }) {
  const fallback = keyToJalali(value || getTodayKey());
  const { jy, jm, jd } = fallback;
  const maxDays = getJalaliMonthDays(jy, jm);
  const years = Array.from({ length: 11 }, (_, i) => jy - 5 + i);

  const handleChange = (newJy, newJm, newJd) => {
    const safeDay = Math.min(newJd, getJalaliMonthDays(newJy, newJm));
    onChange(jalaliToKey(newJy, newJm, safeDay));
  };

  const selectCls = dark
    ? 'rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500'
    : 'rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900';

  if (allowClear && !value) {
    return (
      <button type="button" onClick={() => onChange(getTodayKey())} className={`w-full px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${dark ? 'border-slate-700 bg-slate-800 text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
        <Calendar className="w-4 h-4" /> انتخاب تاریخ شمسی
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <select value={jd} onChange={(e) => handleChange(jy, jm, Number(e.target.value))} className={`${selectCls} ${compact ? 'px-2 py-1.5' : 'px-2.5 py-2.5 flex-1'}`}>
        {Array.from({ length: maxDays }, (_, i) => i + 1).map((d) => (<option key={d} value={d}>{d.toLocaleString('fa-IR')}</option>))}
      </select>
      <select value={jm} onChange={(e) => handleChange(jy, Number(e.target.value), jd)} className={`${selectCls} ${compact ? 'px-2 py-1.5' : 'px-2.5 py-2.5 flex-1'}`}>
        {JALALI_MONTHS.map((m, idx) => (<option key={m} value={idx + 1}>{m}</option>))}
      </select>
      <select value={jy} onChange={(e) => handleChange(Number(e.target.value), jm, jd)} className={`${selectCls} ${compact ? 'px-2 py-1.5' : 'px-2.5 py-2.5'}`}>
        {years.map((y) => (<option key={y} value={y}>{y.toLocaleString('fa-IR').replace(/٬/g, '')}</option>))}
      </select>
      {allowClear && value && (
        <button type="button" onClick={() => onChange('')} className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10" title="حذف تاریخ">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

function Modal({ open, onClose, title, children, dark }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4">
      <div className={`w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl border max-h-[90vh] overflow-y-auto transition-all ${dark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
        <div className={`flex items-center justify-between px-5 py-4 border-b sticky top-0 z-10 ${dark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <h3 className="font-bold text-base">{title}</h3>
          <button onClick={onClose} className={`p-1.5 rounded-xl transition ${dark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, description, actionLabel, onAction, dark }) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-8 px-4 rounded-2xl border border-dashed ${dark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-slate-50/70'}`}>
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-3 ${dark ? 'bg-slate-800 text-slate-400' : 'bg-white text-slate-400 shadow-sm'}`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="font-semibold text-sm mb-1">{title}</p>
      <p className={`text-xs max-w-xs mb-4 leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{description}</p>
      {actionLabel && onAction && (
        <button onClick={onAction} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 active:scale-95 transition dark:bg-indigo-600 dark:hover:bg-indigo-500">
          <Plus className="w-4 h-4" />{actionLabel}
        </button>
      )}
    </div>
  );
}

function PerformanceLineChart({ data, dark }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  if (!data || data.length === 0) return null;

  const width = 680, height = 220, padX = 36, padTop = 18, padBottom = 34;
  const chartW = width - padX * 2, chartH = height - padTop - padBottom;

  const points = data.map((d, i) => ({
    ...d,
    x: padX + (data.length === 1 ? chartW / 2 : (i / (data.length - 1)) * chartW),
    y: padTop + chartH - (Math.min(100, Math.max(0, d.score)) / 100) * chartH,
    i,
  }));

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
          <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{formatPersianDate(active.dateKey, { weekday: 'short', day: 'numeric', month: 'short' })}</p>
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <span className="text-2xl font-extrabold">{active.score.toLocaleString('fa-IR')}٪</span>
            <span className={`text-xs font-bold ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
              روتین‌های اصلی: {active.routineDone}/{active.routineTotal}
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
                <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="10" fill={dark ? '#64748b' : '#94a3b8'}>{val.toLocaleString('fa-IR')}</text>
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
                {isSelected && <line x1={p.x} x2={p.x} y1={padTop} y2={padTop + chartH} stroke={strokeColor} strokeOpacity="0.4" strokeDasharray="3 3" />}
                <circle cx={p.x} cy={p.y} r={isSelected ? 5.5 : 3.2} fill={isSelected ? strokeColor : dark ? '#0f172a' : '#ffffff'} stroke={strokeColor} strokeWidth="2" />
                <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                {showLabel && <text x={p.x} y={height - 10} textAnchor="middle" fontSize="10" fill={dark ? '#94a3b8' : '#64748b'}>{p.shortLabel}</text>}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function TimeAllocationDonut({ items, avgDailyHours, dark }) {
  const [expandedCat, setExpandedCat] = useState(null);
  if (!items || items.length === 0) {
    return <div className={`py-8 text-center text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>در این بازه زمانی هنوز مدتی برای روتین‌ها یا کارها ثبت نشده است.</div>;
  }
  const size = 180, stroke = 26, radius = (size - stroke) / 2, circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
      <div className="relative shrink-0">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="transparent" stroke={dark ? '#1e293b' : '#f1f5f9'} strokeWidth={stroke} />
          {items.map((item) => {
            const dash = (item.percent / 100) * circumference;
            const currentOffset = offset;
            offset += dash;
            return (
              <circle key={item.label} cx={size / 2} cy={size / 2} r={radius} fill="transparent" stroke={item.color} strokeWidth={stroke} strokeDasharray={`${dash} ${circumference - dash}`} strokeDashoffset={-currentOffset} className="transition-all duration-300 cursor-pointer" onClick={() => setExpandedCat((prev) => (prev === item.label ? null : item.label))} />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>میانگین روزانه</span>
          <span className="text-lg font-extrabold">{avgDailyHours.toFixed(1)}</span>
          <span className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>ساعت</span>
        </div>
      </div>
      <div className="flex-1 w-full space-y-2">
        {items.map((item) => {
          const isOpen = expandedCat === item.label;
          return (
            <div key={item.label} className={`rounded-2xl border overflow-hidden transition ${dark ? 'border-slate-800 bg-slate-800/40' : 'border-slate-200/80 bg-slate-50/80'}`}>
              <button type="button" onClick={() => setExpandedCat(isOpen ? null : item.label)} className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-right hover:opacity-90">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-xs font-bold truncate">{item.label}</span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{item.avgHours.toFixed(1)} س/روز</span>
                  <span className="text-xs font-extrabold">{item.percent.toLocaleString('fa-IR')}٪</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </div>
              </button>
              {isOpen && item.children?.length > 0 && (
                <div className={`px-3.5 pb-3 pt-1.5 border-t space-y-1.5 ${dark ? 'border-slate-700/60 bg-slate-900/50' : 'border-slate-200/60 bg-white'}`}>
                  {item.children.map((ch) => (
                    <div key={ch.title} className="flex items-center justify-between text-[11px] gap-2">
                      <span className={`truncate ${dark ? 'text-slate-300' : 'text-slate-700'}`}>• {ch.title}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={dark ? 'text-slate-400' : 'text-slate-500'}>{ch.hours.toFixed(1)} ساعت</span>
                        <span className="font-bold text-indigo-500">{ch.subPercent.toLocaleString('fa-IR')}٪</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ===== تقویم ماهانه تعاملی (یک کشوی واحد: انجام‌شده‌ها، انجام‌نشده‌ها، یادداشت و عکس) =====
function MonthlyJalaliCalendar({ routines, tasks, logs, notes, noteImages, reminders, transactions = [], onQuickAdd, dark }) {
  const todayJ = useMemo(() => keyToJalali(getTodayKey()), []);
  const [viewJy, setViewJy] = useState(todayJ.jy);
  const [viewJm, setViewJm] = useState(todayJ.jm);
  const [activeDayKey, setActiveDayKey] = useState(getTodayKey());
  const [dayDetailsOpen, setDayDetailsOpen] = useState(true);

  const monthDays = getJalaliMonthDays(viewJy, viewJm);
  const firstDayKey = jalaliToKey(viewJy, viewJm, 1);
  const firstDayWeekIdx = (parseDateKey(firstDayKey).getDay() + 1) % 7;

  const changeMonth = (delta) => {
    let m = viewJm + delta, y = viewJy;
    if (m > 12) { m = 1; y++; } else if (m < 1) { m = 12; y--; }
    setViewJm(m); setViewJy(y);
  };

  const detail = useMemo(() => {
    const dayName = getPersianDayName(parseDateKey(activeDayKey));
    const dayR = routines.filter((r) => Array.isArray(r.days) && r.days.includes(dayName));
    const dayT = tasks.filter((t) => t.date === activeDayKey);
    const dayLog = logs[activeDayKey] || { meds: {}, routines: {} };

    const doneItems = [];
    const missedItems = [];
    dayR.forEach((r) => (dayLog.routines?.[r.id] ? doneItems.push(`روتین: ${r.title}`) : missedItems.push(`روتین: ${r.title}`)));
    dayT.forEach((t) => (t.done ? doneItems.push(`کار: ${t.title}`) : missedItems.push(`کار: ${t.title}`)));

    const totalMain = dayR.length + dayT.length;
    const score = totalMain > 0 ? Math.round((doneItems.length / totalMain) * 100) : 0;

    const dayTrx = transactions.filter((t) => t.date === activeDayKey);
    const dayExpense = dayTrx.filter((t) => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    const dayIncome = dayTrx.filter((t) => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0);

    const activeJ = keyToJalali(activeDayKey);
    const dayReminders = reminders.filter((rem) => {
      if (!rem.date) return false;
      if (rem.date === activeDayKey) return true;
      if (rem.repeatYearly && activeJ) {
        const rj = keyToJalali(rem.date);
        return rj && rj.jm === activeJ.jm && rj.jd === activeJ.jd;
      }
      return false;
    });

    return {
      doneItems,
      missedItems,
      score,
      note: notes[activeDayKey] || '',
      noteImg: noteImages?.[activeDayKey] || '',
      dayTrx,
      dayExpense,
      dayIncome,
      dayReminders,
    };
  }, [activeDayKey, routines, tasks, logs, notes, noteImages, reminders, transactions]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={() => changeMonth(-1)} className={`p-2 rounded-xl border ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'}`}><ChevronRight className="w-4 h-4" /></button>
        <span className="font-extrabold text-sm">{JALALI_MONTHS[viewJm - 1]} {viewJy.toLocaleString('fa-IR').replace(/٬/g, '')}</span>
        <button onClick={() => changeMonth(1)} className={`p-2 rounded-xl border ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'}`}><ChevronLeft className="w-4 h-4" /></button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold opacity-60">
        {['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'].map((w) => (<div key={w}>{w}</div>))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: firstDayWeekIdx }).map((_, idx) => (<div key={`empty-${idx}`} />))}
        {Array.from({ length: monthDays }, (_, i) => i + 1).map((jd) => {
          const dKey = jalaliToKey(viewJy, viewJm, jd);
          const dayName = getPersianDayName(parseDateKey(dKey));
          const dayR = routines.filter((r) => Array.isArray(r.days) && r.days.includes(dayName));
          const dayLog = logs[dKey] || { routines: {} };
          const rDone = dayR.filter((r) => dayLog.routines?.[r.id]).length;
          const pct = dayR.length > 0 ? Math.round((rDone / dayR.length) * 100) : 0;
          const isSelected = activeDayKey === dKey;

          let tone = dark ? 'bg-slate-800/50 border-slate-800' : 'bg-slate-50 border-slate-200';
          if (pct >= 80) tone = 'bg-emerald-500/20 border-emerald-500/40 text-emerald-600 dark:text-emerald-300';
          else if (pct >= 40) tone = 'bg-amber-500/20 border-amber-500/40 text-amber-600 dark:text-amber-300';
          else if (pct > 0) tone = 'bg-rose-500/15 border-rose-500/30 text-rose-600 dark:text-rose-300';

          return (
            <button key={dKey} onClick={() => { setActiveDayKey(dKey); setDayDetailsOpen(true); }} className={`h-11 rounded-xl border flex flex-col items-center justify-center transition ${tone} ${isSelected ? 'ring-2 ring-indigo-500 scale-105' : ''}`}>
              <span className="text-xs font-bold">{jd.toLocaleString('fa-IR')}</span>
              {pct > 0 && <span className="text-[9px] opacity-80">{pct.toLocaleString('fa-IR')}٪</span>}
            </button>
          );
        })}
      </div>

      {/* یک کشوی واحد برای هر تاریخ */}
      <div className={`rounded-2xl border overflow-hidden ${dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200/80'}`}>
        <div className="p-4 flex items-center justify-between gap-2">
          <button type="button" onClick={() => setDayDetailsOpen((v) => !v)} className="flex-1 text-right flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-indigo-500">{formatPersianDate(activeDayKey)}</p>
              <p className={`text-[11px] mt-0.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>عملکرد اصلی روز: <strong className="text-emerald-500">{detail.score.toLocaleString('fa-IR')}٪</strong></p>
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform ${dayDetailsOpen ? 'rotate-180' : ''}`} />
          </button>
          <button onClick={() => onQuickAdd(activeDayKey)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition shrink-0">
            <Plus className="w-4 h-4" /> افزودن
          </button>
        </div>

        {dayDetailsOpen && (
          <div className={`px-4 pb-4 pt-3 border-t space-y-3 ${dark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-white'}`}>
            {detail.dayReminders.length > 0 && (
              <div className={`p-2.5 rounded-xl border text-xs flex flex-wrap gap-2 ${dark ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
                {detail.dayReminders.map((rem) => (
                  <span key={rem.id} className="inline-flex items-center gap-1 font-bold">
                    <Bell className="w-3.5 h-3.5" /> {rem.title} {rem.time ? `(${rem.time})` : ''}
                  </span>
                ))}
              </div>
            )}

            {/* بخش یکدست: اول انجام‌شده‌ها، پایینش انجام‌نشده‌ها */}
            <div className="space-y-2.5 text-xs">
              <div>
                <p className="font-bold text-emerald-500 mb-1">انجام‌شده‌ها ({detail.doneItems.length.toLocaleString('fa-IR')})</p>
                {detail.doneItems.length === 0 ? (
                  <p className="opacity-50 pr-2">موردی انجام نشده</p>
                ) : (
                  <div className="space-y-1 pr-2">
                    {detail.doneItems.map((it, idx) => (<p key={`d-${idx}`} className="text-emerald-600 dark:text-emerald-400">✓ {it}</p>))}
                  </div>
                )}
              </div>

              <div className={`pt-2 border-t ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
                <p className="font-bold text-rose-500 mb-1">انجام‌نشده‌ها ({detail.missedItems.length.toLocaleString('fa-IR')})</p>
                {detail.missedItems.length === 0 ? (
                  <p className="opacity-50 pr-2">همه کارهای اصلی انجام شده‌اند!</p>
                ) : (
                  <div className="space-y-1 pr-2">
                    {detail.missedItems.map((it, idx) => (<p key={`m-${idx}`} className="opacity-80">• {it}</p>))}
                  </div>
                )}
              </div>
            </div>

            {detail.dayTrx.length > 0 && (
              <div className={`pt-2 border-t text-xs space-y-1 ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
                <span className="font-bold opacity-75">مالی این روز: </span>
                {detail.dayExpense > 0 && <span className="text-rose-500 font-bold">-{formatCurrency(detail.dayExpense)} ت </span>}
                {detail.dayIncome > 0 && <span className="text-emerald-500 font-bold">+{formatCurrency(detail.dayIncome)} ت</span>}
              </div>
            )}

            {/* یادداشت و عکس همان روز */}
            {(detail.note || detail.noteImg) && (
              <div className={`pt-2.5 border-t space-y-2 ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
                <p className="text-xs font-bold text-amber-500 flex items-center gap-1"><StickyNote className="w-3.5 h-3.5" /> یادداشت این روز</p>
                {detail.note && <p className="text-xs leading-relaxed whitespace-pre-wrap">{detail.note}</p>}
                {detail.noteImg && <img src={detail.noteImg} alt="پیوست یادداشت" className="w-full max-h-48 object-cover rounded-xl border border-slate-200 dark:border-slate-700" />}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [dark, setDark] = useLocalStorage(STORAGE_KEYS.dark, false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [planSubTab, setPlanSubTab] = useState('routines');
  const [financeSubTab, setFinanceSubTab] = useState('accounts');
  const [goalsSubTab, setGoalsSubTab] = useState('goals');
  const [drawerOpen, setDrawerOpen] = useState(false);

  // وضعیت کشوها
  const [medsOpen, setMedsOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [openWeekDays, setOpenWeekDays] = useState({});
  const [openGoalSubs, setOpenGoalSubs] = useState({});

  const todayKey = useMemo(() => getTodayKey(), []);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const selectedDayName = useMemo(() => getPersianDayName(parseDateKey(selectedDateKey)), [selectedDateKey]);
  const isToday = selectedDateKey === todayKey;

  const [meds, setMeds] = useLocalStorage(STORAGE_KEYS.meds, []);
  const [routines, setRoutines] = useLocalStorage(STORAGE_KEYS.routines, []);
  const [tasks, setTasks] = useLocalStorage(STORAGE_KEYS.tasks, []);
  const [accounts, setAccounts] = useLocalStorage(STORAGE_KEYS.accounts, []);
  const [transactions, setTransactions] = useLocalStorage(STORAGE_KEYS.transactions, []);
  const [goals, setGoals] = useLocalStorage(STORAGE_KEYS.goals, []);
  const [logs, setLogs] = useLocalStorage(STORAGE_KEYS.logs, {});
  const [notes, setNotes] = useLocalStorage(STORAGE_KEYS.notes, {});
  const [noteImages, setNoteImages] = useLocalStorage(STORAGE_KEYS.noteImages, {});
  const [reminders, setReminders] = useLocalStorage(STORAGE_KEYS.reminders, []);
  const [notifEnabled, setNotifEnabled] = useLocalStorage(STORAGE_KEYS.notifEnabled, false);
  const [shopping, setShopping] = useLocalStorage(STORAGE_KEYS.shopping, []);
  const [challenges, setChallenges] = useLocalStorage(STORAGE_KEYS.challenges, []);
  const [fixedBills, setFixedBills] = useLocalStorage(STORAGE_KEYS.fixedBills, []);
  const [budgets, setBudgets] = useLocalStorage(STORAGE_KEYS.budgets, []);

  // دسته‌بندی‌های ماندگار و رنگی
  const [routineCategories, setRoutineCategories] = useLocalStorage(STORAGE_KEYS.routineCategories, DEFAULT_ROUTINE_CATEGORIES);
  const [financeCategories, setFinanceCategories] = useLocalStorage(STORAGE_KEYS.financeCategories, DEFAULT_FINANCE_CATEGORIES);
  const [newRoutineCatName, setNewRoutineCatName] = useState('');
  const [newRoutineCatColor, setNewRoutineCatColor] = useState(CHART_COLORS[0]);
  const [newFinanceCatName, setNewFinanceCatName] = useState('');
  const [newFinanceCatColor, setNewFinanceCatColor] = useState(CHART_COLORS[1]);

  // ورودی موقت برای چالش‌های محدودیتی
  const [challengeMinuteInputs, setChallengeMinuteInputs] = useState({});

  // افزودن یادداشت جدید در صفحه یادداشت‌ها
  const [newArchiveNoteDate, setNewArchiveNoteDate] = useState(todayKey);
  const [newArchiveNoteText, setNewArchiveNoteText] = useState('');

  useEffect(() => { initNotifications(); }, []);
  useEffect(() => { syncAllNotifications(meds, reminders); }, [meds, reminders]);

  const [reportRange, setReportRange] = useState(14);
  const [modal, setModal] = useState({ type: null, item: null });
  const [rewardPopup, setRewardPopup] = useState(null);
  const [shareCard, setShareCard] = useState(null);
  const [quickSubGoalInputs, setQuickSubGoalInputs] = useState({});
  const [dragRoutineIdx, setDragRoutineIdx] = useState(null);
  const [dragTaskIdx, setDragTaskIdx] = useState(null);
  const fileInputRef = useRef(null);
  const noteImgInputRef = useRef(null);

  const [medForm, setMedForm] = useState({ name: '', dose: '', slot: 'morning', time: '' });
  const [routineForm, setRoutineForm] = useState({ title: '', category: 'عمومی', time: '', hours: 1, days: DAYS_OF_WEEK });
  const [taskForm, setTaskForm] = useState({ title: '', note: '', dueDate: '' });
  const [reminderForm, setReminderForm] = useState({ title: '', date: todayKey, time: '09:00', repeatYearly: false, daily: false, enabled: true });
  const [accountForm, setAccountForm] = useState({ name: '', type: 'بانکی', balance: '' });
  const [trxForm, setTrxForm] = useState({ type: 'expense', amount: '', category: 'خوراک', accountId: '', note: '', updateBalance: true });
  const [goalForm, setGoalForm] = useState({ title: '', category: 'شخصی', progress: 0, deadline: '', deadlineDate: '', reward: '', subGoals: [] });
  const [shopForm, setShopForm] = useState({ title: '', note: '', estPrice: '' });
  const [challengeForm, setChallengeForm] = useState({ title: '', mode: 'avoid', targetDays: 30, dailyLimitMin: 120, reward: '' });
  const [billForm, setBillForm] = useState({ title: '', amount: '', dueDate: '', accountId: '' });
  const [budgetForm, setBudgetForm] = useState({ category: '', limit: '' });

  const getRoutineCatColor = (catName) => routineCategories.find((c) => c.name === catName)?.color || '#6366f1';
  const getFinanceCatColor = (catName) => financeCategories.find((c) => c.name === catName)?.color || '#6366f1';

  const currentLogs = logs[selectedDateKey] || { meds: {}, routines: {}, durations: {} };

  const toggleMedLog = (id) => {
    setLogs((prev) => {
      const current = prev[selectedDateKey] || { meds: {}, routines: {}, durations: {} };
      return { ...prev, [selectedDateKey]: { ...current, meds: { ...current.meds, [id]: !current.meds?.[id] } } };
    });
  };

  const toggleRoutineLog = (id) => {
    setLogs((prev) => {
      const current = prev[selectedDateKey] || { meds: {}, routines: {}, durations: {} };
      return { ...prev, [selectedDateKey]: { ...current, routines: { ...current.routines, [id]: !current.routines?.[id] } } };
    });
  };

  const setRoutineDuration = (id, hours) => {
    const val = Math.max(0, Number(hours) || 0);
    setLogs((prev) => {
      const current = prev[selectedDateKey] || { meds: {}, routines: {}, durations: {} };
      return { ...prev, [selectedDateKey]: { ...current, durations: { ...(current.durations || {}), [id]: val } } };
    });
  };

  const setTaskDuration = (id, hours) => {
    const val = Math.max(0, Number(hours) || 0);
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, actualHours: val } : t)));
  };

  const updateDailyNote = (text) => setNotes((prev) => ({ ...prev, [selectedDateKey]: text }));

  const handleNoteImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNoteImages((prev) => ({ ...prev, [selectedDateKey]: reader.result }));
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const moveRoutineOrder = (fromId, toId) => {
    if (fromId === toId) return;
    setRoutines((prev) => {
      const next = [...prev];
      const fromIdx = next.findIndex((r) => r.id === fromId);
      const toIdx = next.findIndex((r) => r.id === toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const moveTaskOrder = (fromId, toId) => {
    if (fromId === toId) return;
    setTasks((prev) => {
      const next = [...prev];
      const fromIdx = next.findIndex((t) => t.id === fromId);
      const toIdx = next.findIndex((t) => t.id === toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const dayRoutines = useMemo(() => routines.filter((r) => Array.isArray(r.days) && r.days.includes(selectedDayName)), [routines, selectedDayName]);
  const dayTasks = useMemo(() => tasks.filter((t) => t.date === selectedDateKey), [tasks, selectedDateKey]);
  const dayDueBills = useMemo(() => fixedBills.filter((b) => !b.paid && b.dueDate === selectedDateKey), [fixedBills, selectedDateKey]);

  const dayReminders = useMemo(() => {
    const sj = keyToJalali(selectedDateKey);
    return reminders.filter((rem) => {
      if (!rem.date) return false;
      if (rem.date === selectedDateKey) return true;
      if (rem.repeatYearly && sj) {
        const rj = keyToJalali(rem.date);
        return rj && rj.jm === sj.jm && rj.jd === sj.jd;
      }
      return false;
    });
  }, [reminders, selectedDateKey]);

  const moveDayRoutineStep = (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= dayRoutines.length) return;
    moveRoutineOrder(dayRoutines[idx].id, dayRoutines[target].id);
  };

  const moveDayTaskStep = (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= dayTasks.length) return;
    moveTaskOrder(dayTasks[idx].id, dayTasks[target].id);
  };

  const markBillAsPaid = (bill) => {
    const amountNum = Number(bill.amount) || 0;
    const newTrx = { id: Date.now().toString(), type: 'expense', amount: amountNum, category: `هزینه ثابت: ${bill.title}`, accountId: bill.accountId || '', note: 'پرداخت هزینه ثابت', date: todayKey };
    setTransactions((prev) => [newTrx, ...prev]);
    if (bill.accountId) setAccounts((prev) => prev.map((a) => (a.id === bill.accountId ? { ...a, balance: (Number(a.balance) || 0) - amountNum } : a)));
    setFixedBills((prev) => prev.map((b) => (b.id === bill.id ? { ...b, paid: true, paidDate: todayKey } : b)));
  };

  const toggleBillUnpaid = (billId) => setFixedBills((prev) => prev.map((b) => (b.id === billId ? { ...b, paid: false, paidDate: '' } : b)));

  const toggleGoalComplete = (goal) => {
    const nextDone = !goal.completed;
    setGoals((prev) => prev.map((g) => (g.id === goal.id ? { ...g, completed: nextDone, progress: nextDone ? 100 : g.progress } : g)));
    if (nextDone) setRewardPopup({ title: goal.title, reward: goal.reward?.trim() || '' });
  };

  const toggleSubGoal = (goalId, subId) => {
    setGoals((prev) => prev.map((g) => {
      if (g.id !== goalId) return g;
      const updatedSubs = (g.subGoals || []).map((s) => (s.id === subId ? { ...s, done: !s.done } : s));
      return { ...g, subGoals: updatedSubs, progress: updatedSubs.length > 0 ? Math.round((updatedSubs.filter((s) => s.done).length / updatedSubs.length) * 100) : g.progress };
    }));
  };

  const addQuickSubGoal = (goalId) => {
    const text = (quickSubGoalInputs[goalId] || '').trim();
    if (!text) return;
    setGoals((prev) => prev.map((g) => {
      if (g.id !== goalId) return g;
      const updatedSubs = [...(g.subGoals || []), { id: Date.now().toString(), title: text, done: false }];
      return { ...g, subGoals: updatedSubs, progress: Math.round((updatedSubs.filter((s) => s.done).length / updatedSubs.length) * 100) };
    }));
    setQuickSubGoalInputs((prev) => ({ ...prev, [goalId]: '' }));
    setOpenGoalSubs((prev) => ({ ...prev, [goalId]: true }));
  };

  const removeSubGoalFromCard = (goalId, subId) => {
    setGoals((prev) => prev.map((g) => {
      if (g.id !== goalId) return g;
      const updatedSubs = (g.subGoals || []).filter((s) => s.id !== subId);
      return { ...g, subGoals: updatedSubs, progress: updatedSubs.length > 0 ? Math.round((updatedSubs.filter((s) => s.done).length / updatedSubs.length) * 100) : 0 };
    }));
  };

  const logChallengeDay = (id, statusOrMin) => {
    setChallenges((prev) => prev.map((c) => {
      if (c.id !== id) return c;
      const logsMap = { ...(c.logs || {}), [todayKey]: statusOrMin };
      const successCount = Object.values(logsMap).filter((v) => (c.mode === 'avoid' ? v === 'pass' : typeof v === 'number' && v <= Number(c.dailyLimitMin))).length;
      if (successCount >= Number(c.targetDays) && !c.rewarded) {
        setRewardPopup({ title: `چالش: ${c.title}`, reward: c.reward || 'تبریک بابت پایبندی به چالش!' });
        return { ...c, logs: logsMap, rewarded: true };
      }
      return { ...c, logs: logsMap };
    }));
  };

  const addRoutineCategory = () => {
    const name = newRoutineCatName.trim();
    if (!name) return;
    if (!routineCategories.some((c) => c.name === name)) {
      setRoutineCategories((prev) => [...prev, { name, color: newRoutineCatColor }]);
    }
    setRoutineForm((prev) => ({ ...prev, category: name }));
    setNewRoutineCatName('');
  };

  const addFinanceCategory = () => {
    const name = newFinanceCatName.trim();
    if (!name) return;
    if (!financeCategories.some((c) => c.name === name)) {
      setFinanceCategories((prev) => [...prev, { name, color: newFinanceCatColor }]);
    }
    setTrxForm((prev) => ({ ...prev, category: name }));
    setNewFinanceCatName('');
  };

  const allNoteDates = useMemo(() => {
    const keys = new Set([...Object.keys(notes).filter((k) => notes[k]?.trim()), ...Object.keys(noteImages).filter((k) => noteImages[k])]);
    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [notes, noteImages]);

  const dueAlerts = useMemo(() => {
    const alerts = [];
    const today = parseDateKey(todayKey);
    fixedBills.forEach((b) => {
      if (b.paid || !b.dueDate) return;
      const diff = Math.round((parseDateKey(b.dueDate) - today) / 86400000);
      if (diff <= 3) alerts.push({ id: `bill-${b.id}`, title: `پرداخت: ${b.title}`, diff, label: diff < 0 ? `${Math.abs(diff)} روز گذشته` : diff === 0 ? 'امروز!' : `${diff} روز مانده` });
    });
    goals.forEach((g) => {
      if (!g.deadlineDate || g.completed || Number(g.progress) >= 100) return;
      const diff = Math.round((parseDateKey(g.deadlineDate) - today) / 86400000);
      if (diff <= 3) alerts.push({ id: `goal-${g.id}`, title: `هدف: ${g.title}`, diff, label: diff < 0 ? `${Math.abs(diff)} روز گذشته` : diff === 0 ? 'امروز!' : `${diff} روز مانده` });
    });
    return alerts.sort((a, b) => a.diff - b.diff);
  }, [fixedBills, goals, todayKey]);

  const toggleNotifications = async () => {
    if (!('Notification' in window)) return alert('مرورگر شما از نوتیفیکیشن پشتیبانی نمی‌کند.');
    if (notifEnabled) return setNotifEnabled(false);
    const perm = await Notification.requestPermission();
    if (perm === 'granted') { setNotifEnabled(true); new Notification('زروان', { body: 'اعلان یادآورها و سررسیدها فعال شد.' }); }
  };

  const totalAccountsBalance = useMemo(() => accounts.reduce((sum, a) => sum + (Number(a.balance) || 0), 0), [accounts]);
  const unpaidFixedBillsTotal = useMemo(() => fixedBills.filter((b) => !b.paid).reduce((s, b) => s + (Number(b.amount) || 0), 0), [fixedBills]);
  const freeToSpendBalance = totalAccountsBalance - unpaidFixedBillsTotal;
  const totalIncome = useMemo(() => transactions.filter((t) => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0), [transactions]);
  const totalExpense = useMemo(() => transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0), [transactions]);

  const currentJalali = useMemo(() => keyToJalali(todayKey), [todayKey]);
  const budgetStatuses = useMemo(() => budgets.map((b) => {
    const cat = (b.category || '').trim().toLowerCase();
    const spent = transactions.filter((t) => {
      if (t.type !== 'expense' || !t.date) return false;
      const tj = keyToJalali(t.date);
      return tj && tj.jy === currentJalali.jy && tj.jm === currentJalali.jm && (t.category || '').trim().toLowerCase() === cat;
    }).reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const limit = Number(b.limit) || 0;
    return { ...b, spent, limit, remaining: limit - spent, pct: limit > 0 ? Math.round((spent / limit) * 100) : 0 };
  }), [budgets, transactions, currentJalali]);

  const routineDoneCount = dayRoutines.filter((r) => currentLogs.routines?.[r.id]).length;
  const routinePercent = dayRoutines.length > 0 ? Math.round((routineDoneCount / dayRoutines.length) * 100) : 0;

  const reportData = useMemo(() => {
    const arr = [];
    for (let i = reportRange - 1; i >= 0; i--) {
      const key = addDaysToKey(todayKey, -i);
      const dayName = getPersianDayName(parseDateKey(key));
      const dayR = routines.filter((r) => Array.isArray(r.days) && r.days.includes(dayName));
      const dayLog = logs[key] || { routines: {} };
      const rDone = dayR.filter((r) => dayLog.routines?.[r.id]).length;
      const score = dayR.length > 0 ? Math.round((rDone / dayR.length) * 100) : 0;
      arr.push({ dateKey: key, shortLabel: formatPersianDate(key, { day: 'numeric', month: 'numeric' }), routineDone: rDone, routineTotal: dayR.length, score });
    }
    return arr;
  }, [reportRange, todayKey, routines, logs]);

  const avgScore = useMemo(() => (reportData.length ? Math.round(reportData.reduce((s, d) => s + d.score, 0) / reportData.length) : 0), [reportData]);
  const bestDay = useMemo(() => (reportData.length ? reportData.reduce((b, c) => (c.score > b.score ? c : b), reportData[0]) : null), [reportData]);
  const currentStreak = useMemo(() => { let s = 0; for (let i = reportData.length - 1; i >= 0; i--) { if (reportData[i].score > 0) s++; else break; } return s; }, [reportData]);

  const timeAllocation = useMemo(() => {
    const catMap = {};
    let totalHours = 0;
    for (let i = 0; i < reportRange; i++) {
      const key = addDaysToKey(todayKey, -i);
      const dayLog = logs[key] || { routines: {}, durations: {} };
      routines.forEach((r) => {
        if (dayLog.routines?.[r.id]) {
          const hrs = dayLog.durations && dayLog.durations[r.id] !== undefined ? Number(dayLog.durations[r.id]) : Number(r.hours) || 0;
          if (hrs > 0) {
            const cat = (r.category || 'عمومی').trim();
            if (!catMap[cat]) catMap[cat] = { total: 0, items: {} };
            catMap[cat].total += hrs;
            catMap[cat].items[r.title] = (catMap[cat].items[r.title] || 0) + hrs;
            totalHours += hrs;
          }
        }
      });
      tasks.forEach((t) => {
        if (t.done && t.date === key && Number(t.actualHours) > 0) {
          const cat = 'کارهای متفرقه';
          if (!catMap[cat]) catMap[cat] = { total: 0, items: {} };
          catMap[cat].total += Number(t.actualHours);
          catMap[cat].items[t.title] = (catMap[cat].items[t.title] || 0) + Number(t.actualHours);
          totalHours += Number(t.actualHours);
        }
      });
    }
    if (totalHours === 0) return { items: [], avgDailyHours: 0 };
    const items = Object.entries(catMap).sort(([, a], [, b]) => b.total - a.total).map(([label, obj], idx) => ({
      label, totalHours: obj.total, avgHours: obj.total / reportRange, percent: Math.round((obj.total / totalHours) * 100), color: getRoutineCatColor(label) || CHART_COLORS[idx % CHART_COLORS.length],
      children: Object.entries(obj.items).sort(([, a], [, b]) => b - a).map(([title, hrs]) => ({ title, hours: hrs, subPercent: Math.round((hrs / obj.total) * 100) })),
    }));
    return { items, avgDailyHours: totalHours / reportRange };
  }, [reportRange, todayKey, logs, routines, tasks, routineCategories]);

  // Modal Openers
  const openAddMed = (slot = 'morning') => { setMedForm({ name: '', dose: '', slot, time: '' }); setModal({ type: 'med', item: null }); };
  const openEditMed = (item) => { setMedForm({ name: item.name, dose: item.dose || '', slot: item.slot || 'morning', time: item.time || '' }); setModal({ type: 'med', item }); };
  const openAddRoutine = () => { setRoutineForm({ title: '', category: routineCategories[0]?.name || 'عمومی', time: '', hours: 1, days: [selectedDayName] }); setModal({ type: 'routine', item: null }); };
  const openEditRoutine = (item) => { setRoutineForm({ title: item.title, category: item.category || 'عمومی', time: item.time || '', hours: item.hours || 1, days: item.days || [] }); setModal({ type: 'routine', item }); };
  const openAddTask = (dateOverride) => { if (dateOverride) setSelectedDateKey(dateOverride); setTaskForm({ title: '', note: '', dueDate: '' }); setModal({ type: 'task', item: null }); };
  const openEditTask = (item) => { setTaskForm({ title: item.title, note: item.note || '', dueDate: item.dueDate || '' }); setModal({ type: 'task', item }); };
  const openAddReminder = () => { setReminderForm({ title: '', date: selectedDateKey, time: '09:00', repeatYearly: false, daily: false, enabled: true }); setModal({ type: 'reminder', item: null }); };
  const openAddAccount = () => { setAccountForm({ name: '', type: 'بانکی', balance: '' }); setModal({ type: 'account', item: null }); };
  const openEditAccount = (item) => { setAccountForm({ name: item.name, type: item.type || 'بانکی', balance: String(item.balance ?? '') }); setModal({ type: 'account', item }); };
  const openAddTrx = (type = 'expense') => { setTrxForm({ type, amount: '', category: financeCategories[0]?.name || 'متفرقه', accountId: accounts[0]?.id || '', note: '', updateBalance: true }); setModal({ type: 'trx', item: null }); };
  const openEditTrx = (item) => { setTrxForm({ type: item.type, amount: String(item.amount ?? ''), category: item.category || 'متفرقه', accountId: item.accountId || '', note: item.note || '', updateBalance: false }); setModal({ type: 'trx', item }); };
  const openAddGoal = () => { setGoalForm({ title: '', category: 'شخصی', progress: 0, deadline: '', deadlineDate: '', reward: '', subGoals: [] }); setModal({ type: 'goal', item: null }); };
  const openEditGoal = (item) => { setGoalForm({ title: item.title, category: item.category || 'شخصی', progress: Number(item.progress) || 0, deadline: item.deadline || '', deadlineDate: item.deadlineDate || '', reward: item.reward || '', subGoals: Array.isArray(item.subGoals) ? item.subGoals : [] }); setModal({ type: 'goal', item }); };
  const openAddShop = () => { setShopForm({ title: '', note: '', estPrice: '' }); setModal({ type: 'shop', item: null }); };
  const openEditShop = (item) => { setShopForm({ title: item.title, note: item.note || '', estPrice: item.estPrice || '' }); setModal({ type: 'shop', item }); };
  const openAddChallenge = () => { setChallengeForm({ title: '', mode: 'avoid', targetDays: 30, dailyLimitMin: 120, reward: '' }); setModal({ type: 'challenge', item: null }); };
  const openAddBill = () => { setBillForm({ title: '', amount: '', dueDate: '', accountId: accounts[0]?.id || '' }); setModal({ type: 'bill', item: null }); };
  const openEditBill = (item) => { setBillForm({ title: item.title, amount: String(item.amount ?? ''), dueDate: item.dueDate || '', accountId: item.accountId || '' }); setModal({ type: 'bill', item }); };
  const openAddBudget = () => { setBudgetForm({ category: financeCategories[0]?.name || '', limit: '' }); setModal({ type: 'budget', item: null }); };
  const openEditBudget = (item) => { setBudgetForm({ category: item.category, limit: String(item.limit ?? '') }); setModal({ type: 'budget', item }); };

  // Save Handlers
  const saveMed = (e) => { e.preventDefault(); if (!medForm.name.trim()) return; if (modal.item) setMeds((p) => p.map((m) => (m.id === modal.item.id ? { ...m, ...medForm } : m))); else setMeds((p) => [...p, { id: Date.now().toString(), ...medForm, enabled: true }]); setModal({ type: null, item: null }); };
  const saveRoutine = (e) => { e.preventDefault(); if (!routineForm.title.trim() || routineForm.days.length === 0) return; if (modal.item) setRoutines((p) => p.map((r) => (r.id === modal.item.id ? { ...r, ...routineForm } : r))); else setRoutines((p) => [...p, { id: Date.now().toString(), ...routineForm }]); setModal({ type: null, item: null }); };
  const saveTask = (e) => { e.preventDefault(); if (!taskForm.title.trim()) return; if (modal.item) setTasks((p) => p.map((t) => (t.id === modal.item.id ? { ...t, ...taskForm } : t))); else setTasks((p) => [...p, { id: Date.now().toString(), title: taskForm.title, note: taskForm.note, dueDate: taskForm.dueDate || '', done: false, actualHours: 0, date: selectedDateKey }]); setModal({ type: null, item: null }); };
  const saveReminder = (e) => { e.preventDefault(); if (!reminderForm.title.trim()) return; setReminders((p) => [...p, { id: Date.now().toString(), ...reminderForm }]); setModal({ type: null, item: null }); };
  const saveAccount = (e) => { e.preventDefault(); if (!accountForm.name.trim()) return; const payload = { ...accountForm, balance: Number(accountForm.balance) || 0 }; if (modal.item) setAccounts((p) => p.map((a) => (a.id === modal.item.id ? { ...a, ...payload } : a))); else setAccounts((p) => [...p, { id: Date.now().toString(), ...payload }]); setModal({ type: null, item: null }); };
  const saveTrx = (e) => {
    e.preventDefault(); const amountNum = Number(trxForm.amount); if (!amountNum || amountNum <= 0) return;
    const payload = { type: trxForm.type, amount: amountNum, category: trxForm.category, accountId: trxForm.accountId, note: trxForm.note, date: modal.item?.date || selectedDateKey };
    if (modal.item) setTransactions((p) => p.map((t) => (t.id === modal.item.id ? { ...t, ...payload } : t)));
    else { setTransactions((p) => [{ id: Date.now().toString(), ...payload }, ...p]); if (trxForm.updateBalance && trxForm.accountId) setAccounts((p) => p.map((a) => (a.id === trxForm.accountId ? { ...a, balance: (Number(a.balance) || 0) + (trxForm.type === 'income' ? amountNum : -amountNum) } : a))); }
    setModal({ type: null, item: null });
  };
  const saveBill = (e) => { e.preventDefault(); const amountNum = Number(billForm.amount); if (!billForm.title.trim() || !amountNum) return; const payload = { title: billForm.title, amount: amountNum, dueDate: billForm.dueDate || '', accountId: billForm.accountId || '' }; if (modal.item) setFixedBills((p) => p.map((b) => (b.id === modal.item.id ? { ...b, ...payload } : b))); else setFixedBills((p) => [{ id: Date.now().toString(), ...payload, paid: false, paidDate: '' }, ...p]); setModal({ type: null, item: null }); };
  const saveBudget = (e) => { e.preventDefault(); const limitNum = Number(budgetForm.limit); if (!budgetForm.category.trim() || !limitNum) return; const payload = { category: budgetForm.category.trim(), limit: limitNum }; if (modal.item) setBudgets((p) => p.map((b) => (b.id === modal.item.id ? { ...b, ...payload } : b))); else setBudgets((p) => [...p, { id: Date.now().toString(), ...payload }]); setModal({ type: null, item: null }); };
  const saveGoal = (e) => {
    e.preventDefault(); if (!goalForm.title.trim()) return;
    const subs = Array.isArray(goalForm.subGoals) ? goalForm.subGoals : [];
    const computedProgress = subs.length > 0 ? Math.round((subs.filter((s) => s.done).length / subs.length) * 100) : Math.min(100, Math.max(0, Number(goalForm.progress) || 0));
    const payload = { ...goalForm, subGoals: subs, progress: computedProgress, reward: goalForm.reward || '', completed: modal.item?.completed || false };
    if (modal.item) setGoals((p) => p.map((g) => (g.id === modal.item.id ? { ...g, ...payload } : g))); else setGoals((p) => [...p, { id: Date.now().toString(), ...payload }]);
    setModal({ type: null, item: null });
  };
  const saveShop = (e) => { e.preventDefault(); if (!shopForm.title.trim()) return; if (modal.item) setShopping((p) => p.map((s) => (s.id === modal.item.id ? { ...s, ...shopForm } : s))); else setShopping((p) => [{ id: Date.now().toString(), ...shopForm, bought: false }, ...p]); setModal({ type: null, item: null }); };
  const saveChallenge = (e) => { e.preventDefault(); if (!challengeForm.title.trim()) return; setChallenges((p) => [{ id: Date.now().toString(), ...challengeForm, targetDays: Number(challengeForm.targetDays) || 30, dailyLimitMin: Number(challengeForm.dailyLimitMin) || 120, startDate: todayKey, logs: {}, rewarded: false }, ...p]); setModal({ type: null, item: null }); };

  const handleExport = () => {
    const data = { meds, routines, tasks, accounts, transactions, goals, logs, notes, noteImages, reminders, shopping, challenges, fixedBills, budgets, routineCategories, financeCategories, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `zurvan-backup-${todayKey}.json`; a.click(); URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0]; if (!file) return;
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
        if (parsed.logs) setLogs(parsed.logs);
        if (parsed.notes) setNotes(parsed.notes);
        if (parsed.noteImages) setNoteImages(parsed.noteImages);
        if (Array.isArray(parsed.reminders)) setReminders(parsed.reminders);
        if (Array.isArray(parsed.shopping)) setShopping(parsed.shopping);
        if (Array.isArray(parsed.challenges)) setChallenges(parsed.challenges);
        if (Array.isArray(parsed.fixedBills)) setFixedBills(parsed.fixedBills);
        if (Array.isArray(parsed.budgets)) setBudgets(parsed.budgets);
        if (Array.isArray(parsed.routineCategories)) setRoutineCategories(parsed.routineCategories);
        if (Array.isArray(parsed.financeCategories)) setFinanceCategories(parsed.financeCategories);
        alert('اطلاعات با موفقیت بازیابی شد.');
      } catch { alert('فایل پشتیبان نامعتبر است.'); }
    };
    reader.readAsText(file); e.target.value = '';
  };

  // منوی پایین خلوت (۵ آیکون اصلی)
  const bottomNavItems = [
    { id: 'dashboard', label: 'امروز', icon: LayoutDashboard },
    { id: 'plan', label: 'برنامه', icon: CalendarDays },
    { id: 'finance', label: 'مالی', icon: Wallet },
    { id: 'goals', label: 'اهداف', icon: Target },
    { id: 'reports', label: 'گزارش', icon: BarChart3 },
  ];

  // لیست کامل تب‌ها برای سایدبار دسکتاپ و منوی همبرگری موبایل
  const allNavItems = [
    ...bottomNavItems,
    { id: 'notes', label: 'یادداشت‌ها', icon: StickyNote },
    { id: 'together', label: 'با هم', icon: Users },
  ];

  const cardCls = dark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200/80 text-slate-900 shadow-sm';
  const inputCls = dark ? 'w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500' : 'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900';

  const pendingShopCount = shopping.filter((s) => !s.bought).length;
  const completedGoalsCount = goals.filter((g) => g.completed).length;

  return (
    <div dir="rtl" className={`min-h-screen flex flex-col lg:flex-row transition-colors duration-200 ${dark ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <aside className={`hidden lg:flex lg:w-64 lg:flex-col border-l p-5 sticky top-0 h-screen ${dark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex items-center gap-3 mb-8 px-1">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-emerald-500 text-white flex items-center justify-center font-extrabold text-sm shadow"><Check className="w-5 h-5" /></div>
          <div>
            <h1 className={`font-extrabold text-base leading-tight ${dark ? 'text-white' : 'text-slate-900'}`}>زروان</h1>
            <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>پلنر شخصی مینیمال</p>
          </div>
        </div>
        <nav className="space-y-1.5 flex-1">
          {allNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition ${active ? (dark ? 'bg-indigo-600 text-white shadow' : 'bg-slate-900 text-white shadow') : dark ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-100' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
                <span className="flex items-center gap-3"><Icon className="w-5 h-5" />{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="space-y-2">
          <button onClick={toggleNotifications} className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl border text-xs font-medium transition ${notifEnabled ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500' : dark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-600'}`}>
            {notifEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            {notifEnabled ? 'اعلان فعال است' : 'فعال‌سازی اعلان'}
          </button>
          <button onClick={() => setDark(!dark)} className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl border text-xs font-medium transition ${dark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-600'}`}>
            {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            {dark ? 'حالت روشن' : 'حالت تاریک'}
          </button>
        </div>
      </aside>

      {/* منوی همبرگری موبایل (برای یادداشت‌ها، با هم و تنظیمات) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div className={`relative w-72 max-w-[80vw] h-full p-5 flex flex-col justify-between shadow-2xl ${dark ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'}`}>
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-extrabold text-lg">زروان</h2>
                <button onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-xl hover:bg-slate-500/10"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-1.5">
                {allNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button key={item.id} onClick={() => { setActiveTab(item.id); setDrawerOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition ${active ? (dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white') : dark ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-100'}`}>
                      <Icon className="w-5 h-5" /> {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-2 border-t pt-4 border-slate-200 dark:border-slate-800">
              <button onClick={() => { toggleNotifications(); setDrawerOpen(false); }} className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-2">
                {notifEnabled ? <Bell className="w-4 h-4 text-emerald-500" /> : <BellOff className="w-4 h-4" />}
                {notifEnabled ? 'اعلان فعال است' : 'فعال‌سازی اعلان'}
              </button>
              <button onClick={() => { setDark(!dark); setDrawerOpen(false); }} className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-2">
                {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                {dark ? 'حالت روشن' : 'حالت تاریک'}
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 pb-24 lg:pb-10">
        <header className={`sticky top-0 z-30 border-b px-4 sm:px-6 py-3.5 flex items-center justify-between backdrop-blur-md ${dark ? 'bg-slate-950/85 border-slate-800' : 'bg-slate-50/85 border-slate-200/80'}`}>
          <div className="flex items-center gap-2.5">
            <button onClick={() => setDrawerOpen(true)} className={`lg:hidden p-2 rounded-xl border ${dark ? 'border-slate-700 bg-slate-900 text-slate-200' : 'border-slate-200 bg-white text-slate-800'}`} title="منو">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              {/* اصلاح کنتراست رنگ عنوان بالا در حالت روز و شب */}
              <h2 className={`font-extrabold text-lg sm:text-xl ${dark ? 'text-white' : 'text-slate-900'}`}>
                {allNavItems.find((n) => n.id === activeTab)?.label}
              </h2>
              <p className={`text-xs mt-0.5 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>{formatPersianDate(selectedDateKey)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setActiveTab('notes')} className={`p-2.5 rounded-xl border ${dark ? 'border-slate-700 bg-slate-900 text-amber-400 hover:bg-slate-800' : 'border-slate-200 bg-white text-amber-600 hover:bg-slate-50'}`} title="آرشیو یادداشت‌ها">
              <StickyNote className="w-4 h-4" />
            </button>
            <button onClick={openAddReminder} className={`p-2.5 rounded-xl border ${dark ? 'border-slate-700 bg-slate-900 text-amber-400 hover:bg-slate-800' : 'border-slate-200 bg-white text-amber-600 hover:bg-slate-50'}`} title="افزودن یادآور دقیق">
              <Bell className="w-4 h-4" />
            </button>
            <CloudSync dark={dark} />
            <button onClick={() => setDark(!dark)} className={`lg:hidden p-2.5 rounded-xl border ${dark ? 'border-slate-700 bg-slate-900 text-amber-400' : 'border-slate-200 bg-white text-slate-800'}`}>
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5">
          {activeTab === 'dashboard' && (
            <>
              {dayReminders.length > 0 && (
                <div className={`p-3 rounded-2xl border flex items-center justify-between gap-2 flex-wrap ${dark ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Bell className="w-4 h-4 text-amber-500 shrink-0" />
                    {dayReminders.map((rem) => (
                      <span key={rem.id} className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-xl bg-amber-500/20">
                        {rem.title} {rem.time ? `• ${rem.time}` : ''}
                        <button onClick={() => setReminders((prev) => prev.filter((x) => x.id !== rem.id))} className="hover:text-rose-500"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className={`p-3 rounded-2xl border flex items-center justify-between gap-2 flex-wrap ${cardCls}`}>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => setSelectedDateKey((k) => addDaysToKey(k, -1))} className={`p-2 rounded-xl border ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'}`}><ChevronRight className="w-4 h-4" /></button>
                  <button onClick={() => setSelectedDateKey((k) => addDaysToKey(k, 1))} className={`p-2 rounded-xl border ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'}`}><ChevronLeft className="w-4 h-4" /></button>
                  <span className="text-xs sm:text-sm font-bold px-1.5">{isToday ? 'امروز' : selectedDayName}</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <PersianDatePicker value={selectedDateKey} onChange={setSelectedDateKey} dark={dark} compact />
                  {!isToday && <button onClick={() => setSelectedDateKey(todayKey)} className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">امروز</button>}
                </div>
              </div>

              {dueAlerts.length > 0 && (
                <div className={`p-4 rounded-2xl border flex items-start gap-3 ${dark ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div className="space-y-1 flex-1">
                    <p className="font-bold text-xs">هشدار سررسید ({dueAlerts.length.toLocaleString('fa-IR')} مورد)</p>
                    <div className="flex flex-wrap gap-2">
                      {dueAlerts.map((a) => (<span key={a.id} className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${a.diff <= 0 ? 'bg-rose-500/20 text-rose-600 dark:text-rose-300' : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'}`}>{a.title} — {a.label}</span>))}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>روتین‌های {selectedDayName}</p>
                  <p className="text-2xl font-extrabold">{routinePercent.toLocaleString('fa-IR')}٪</p>
                  <div className={`h-1.5 rounded-full mt-2.5 overflow-hidden ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}><div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${routinePercent}%` }} /></div>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>کارهای این روز</p>
                  <p className="text-2xl font-extrabold">{dayTasks.filter((t) => t.done).length.toLocaleString('fa-IR')} / {dayTasks.length.toLocaleString('fa-IR')}</p>
                  <p className={`text-[11px] mt-1.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>انجام‌شده / کل</p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>موجودی آزاد</p>
                  <p className={`text-base sm:text-lg font-extrabold ${freeToSpendBalance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{formatCurrency(freeToSpendBalance)}</p>
                  <p className={`text-[11px] mt-1.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>تومان</p>
                </div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}>
                  <p className={`text-xs mb-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>لیست خرید باز</p>
                  <p className="text-2xl font-extrabold text-amber-500">{pendingShopCount.toLocaleString('fa-IR')}</p>
                  <button onClick={() => { setFinanceSubTab('shopping'); setActiveTab('finance'); }} className="text-[11px] font-bold text-indigo-500 mt-1 hover:underline">مشاهده لیست</button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <section className={`rounded-3xl border overflow-hidden ${cardCls}`}>
                  <button type="button" onClick={() => setNoteOpen((v) => !v)} className="w-full px-4 py-3.5 flex items-center justify-between text-right">
                    <span className="font-bold text-sm flex items-center gap-2">
                      <StickyNote className="w-5 h-5 text-amber-500" /> یادداشت روزانه و عکس
                      {(notes[selectedDateKey] || noteImages[selectedDateKey]) && <span className="w-2 h-2 rounded-full bg-amber-500" />}
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${noteOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {noteOpen && (
                    <div className={`px-4 pb-4 pt-2 border-t space-y-3 ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
                      <textarea rows={3} value={notes[selectedDateKey] || ''} onChange={(e) => updateDailyNote(e.target.value)} placeholder="خلاصه امروز یا نکته مهم..." className={`${inputCls} resize-none`} />
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => noteImgInputRef.current?.click()} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}>
                            <ImageIcon className="w-4 h-4 text-indigo-500" /> افزودن عکس
                          </button>
                          <input ref={noteImgInputRef} type="file" accept="image/*" onChange={handleNoteImageUpload} className="hidden" />
                          {noteImages[selectedDateKey] && (
                            <button type="button" onClick={() => setNoteImages((p) => { const n = { ...p }; delete n[selectedDateKey]; return n; })} className="text-xs text-rose-500 font-bold">حذف عکس</button>
                          )}
                        </div>
                        <button type="button" onClick={() => setActiveTab('notes')} className="text-xs font-bold text-indigo-500 hover:underline">آرشیو همه یادداشت‌ها</button>
                      </div>
                      {noteImages[selectedDateKey] && (
                        <img src={noteImages[selectedDateKey]} alt="پیوست یادداشت" className="w-full max-h-48 object-cover rounded-2xl border border-slate-200 dark:border-slate-700" />
                      )}
                    </div>
                  )}
                </section>

                <section className={`rounded-3xl border overflow-hidden ${cardCls}`}>
                  <button type="button" onClick={() => setMedsOpen((v) => !v)} className="w-full px-4 py-3.5 flex items-center justify-between text-right">
                    <span className="font-bold text-sm flex items-center gap-2">
                      <Pill className="w-5 h-5 text-indigo-500" /> داروها و مکمل‌ها
                      <span className={`text-[11px] font-normal ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                        ({meds.filter((m) => currentLogs.meds?.[m.id]).length.toLocaleString('fa-IR')}/{meds.length.toLocaleString('fa-IR')})
                      </span>
                    </span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${medsOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {medsOpen && (
                    <div className={`px-4 pb-4 pt-2 border-t space-y-3 ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
                      <div className="flex justify-end">
                        <button onClick={() => openAddMed('morning')} className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-xl bg-indigo-500/10 text-indigo-500"><Plus className="w-3.5 h-3.5" /> افزودن دارو</button>
                      </div>
                      {meds.length === 0 ? (
                        <p className={`text-xs text-center py-3 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>هنوز دارویی ثبت نشده است.</p>
                      ) : (
                        <div className="space-y-2">
                          {meds.map((med) => {
                            const checked = !!currentLogs.meds?.[med.id];
                            return (
                              <button key={med.id} onClick={() => toggleMedLog(med.id)} className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-right transition ${checked ? (dark ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200') : dark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                                <div>
                                  <p className={`text-xs font-bold ${checked ? 'line-through opacity-60' : ''}`}>{med.name}</p>
                                  <p className="text-[10px] opacity-60">{TIME_SLOTS.find((s) => s.id === med.slot)?.label}{med.time ? ` • ${med.time}` : ''}{med.dose ? ` • ${med.dose}` : ''}</p>
                                </div>
                                <div className={`w-5 h-5 rounded-lg flex items-center justify-center border ${checked ? 'bg-emerald-500 border-emerald-500 text-white' : dark ? 'border-slate-600' : 'border-slate-300'}`}>{checked && <Check className="w-3.5 h-3.5" />}</div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </section>
              </div>

              <div className="grid lg:grid-cols-2 gap-4">
                <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base flex items-center gap-2"><CalendarDays className="w-5 h-5 text-emerald-500" /> روتین‌های {selectedDayName}</h3>
                    <button onClick={openAddRoutine} className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"><Plus className="w-4 h-4" /> افزودن</button>
                  </div>
                  {dayRoutines.length === 0 ? (
                    <EmptyState icon={CalendarDays} title={`روتینی برای ${selectedDayName} ندارید`} description="کارهای ثابت روزهای هفته را اضافه کنید." actionLabel="افزودن روتین" onAction={openAddRoutine} dark={dark} />
                  ) : (
                    <div className="space-y-2.5">
                      {dayRoutines.map((r, idx) => {
                        const checked = !!currentLogs.routines?.[r.id];
                        const loggedHours = currentLogs.durations && currentLogs.durations[r.id] !== undefined ? Number(currentLogs.durations[r.id]) : Number(r.hours) || 0;
                        const catColor = getRoutineCatColor(r.category);
                        return (
                          <div key={r.id} draggable onDragStart={() => setDragRoutineIdx(idx)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (dragRoutineIdx !== null && dragRoutineIdx !== idx) moveRoutineOrder(dayRoutines[dragRoutineIdx].id, r.id); setDragRoutineIdx(null); }} style={{ borderRightWidth: '4px', borderRightColor: catColor }} className={`p-3 rounded-2xl border transition ${checked ? (dark ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200') : dark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200/70'}`}>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <span className="cursor-grab text-slate-400 shrink-0 hidden sm:inline"><GripVertical className="w-4 h-4" /></span>
                                <button onClick={() => toggleRoutineLog(r.id)} className="flex items-center gap-2.5 flex-1 text-right min-w-0">
                                  <div className={`w-5 h-5 rounded-lg flex items-center justify-center border shrink-0 ${checked ? 'bg-emerald-500 border-emerald-500 text-white' : dark ? 'border-slate-600' : 'border-slate-300 bg-white'}`}>{checked && <Check className="w-3.5 h-3.5" />}</div>
                                  <div className="min-w-0">
                                    <p className={`text-sm font-bold truncate ${checked ? 'line-through opacity-60' : ''}`}>{r.title}</p>
                                    <p className={`text-[11px] truncate flex items-center gap-1.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                      <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: catColor }} />
                                      {r.category}{r.time ? ` • ${r.time}` : ''}
                                    </p>
                                  </div>
                                </button>
                              </div>
                              <div className="flex items-center gap-0.5 shrink-0">
                                <button onClick={() => moveDayRoutineStep(idx, -1)} disabled={idx === 0} className="p-1 text-slate-400 hover:text-indigo-500 disabled:opacity-20"><ArrowUp className="w-3.5 h-3.5" /></button>
                                <button onClick={() => moveDayRoutineStep(idx, 1)} disabled={idx === dayRoutines.length - 1} className="p-1 text-slate-400 hover:text-indigo-500 disabled:opacity-20"><ArrowDown className="w-3.5 h-3.5" /></button>
                                <button onClick={() => openEditRoutine(r)} className="p-1 text-slate-400 hover:text-indigo-500"><Edit3 className="w-3.5 h-3.5" /></button>
                              </div>
                            </div>
                            {checked && (
                              <div className={`mt-2 pt-2 border-t flex items-center justify-between gap-2 ${dark ? 'border-emerald-500/20' : 'border-emerald-200/70'}`}>
                                <span className={`text-[11px] flex items-center gap-1 ${dark ? 'text-emerald-300' : 'text-emerald-700'}`}><Clock className="w-3.5 h-3.5" /> مدت واقعی:</span>
                                <select value={loggedHours} onChange={(e) => setRoutineDuration(r.id, e.target.value)} className={`px-2.5 py-1 rounded-xl border text-xs font-bold ${dark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-800'}`}>
                                  {DURATION_OPTIONS.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                                </select>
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
                    <h3 className="font-bold text-base flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-sky-500" /> کارهای متفرقه</h3>
                    <button onClick={() => openAddTask()} className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400"><Plus className="w-4 h-4" /> افزودن</button>
                  </div>
                  {dayDueBills.length > 0 && (
                    <div className="space-y-2 mb-3">
                      {dayDueBills.map((b) => (
                        <div key={`due-${b.id}`} className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${dark ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}>
                          <div>
                            <p className="text-xs font-extrabold text-amber-600 dark:text-amber-300 flex items-center gap-1.5"><Receipt className="w-3.5 h-3.5" /> پرداخت: {b.title}</p>
                            <p className="text-[11px]">{formatCurrency(b.amount)} تومان</p>
                          </div>
                          <button onClick={() => markBillAsPaid(b)} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold">پرداخت شد</button>
                        </div>
                      ))}
                    </div>
                  )}
                  {dayTasks.length === 0 && dayDueBills.length === 0 ? (
                    <EmptyState icon={CheckCircle2} title="کاری برای این تاریخ ثبت نشده" description="کارهای یک‌بارمصرف را اضافه کنید." actionLabel="افزودن کار جدید" onAction={() => openAddTask()} dark={dark} />
                  ) : (
                    <div className="space-y-2.5">
                      {dayTasks.map((t, idx) => (
                        <div key={t.id} draggable onDragStart={() => setDragTaskIdx(idx)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (dragTaskIdx !== null && dragTaskIdx !== idx) moveTaskOrder(dayTasks[dragTaskIdx].id, t.id); setDragTaskIdx(null); }} className={`p-3 rounded-2xl border ${t.done ? (dark ? 'bg-sky-500/10 border-sky-500/30' : 'bg-sky-50 border-sky-200') : dark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200/70'}`}>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <span className="cursor-grab text-slate-400 shrink-0 hidden sm:inline"><GripVertical className="w-4 h-4" /></span>
                              <button onClick={() => setTasks((prev) => prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} className="flex items-center gap-2.5 flex-1 text-right min-w-0">
                                <div className={`w-5 h-5 rounded-lg flex items-center justify-center border shrink-0 ${t.done ? 'bg-sky-500 border-sky-500 text-white' : dark ? 'border-slate-600' : 'border-slate-300 bg-white'}`}>{t.done && <Check className="w-3.5 h-3.5" />}</div>
                                <div className="min-w-0">
                                  <p className={`text-sm font-bold truncate ${t.done ? 'line-through opacity-60' : ''}`}>{t.title}</p>
                                  <p className={`text-[11px] truncate ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{t.note || ''}</p>
                                </div>
                              </button>
                            </div>
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button onClick={() => moveDayTaskStep(idx, -1)} disabled={idx === 0} className="p-1 text-slate-400 hover:text-indigo-500 disabled:opacity-20"><ArrowUp className="w-3.5 h-3.5" /></button>
                              <button onClick={() => moveDayTaskStep(idx, 1)} disabled={idx === dayTasks.length - 1} className="p-1 text-slate-400 hover:text-indigo-500 disabled:opacity-20"><ArrowDown className="w-3.5 h-3.5" /></button>
                              <button onClick={() => openEditTask(t)} className="p-1 text-slate-400 hover:text-indigo-500"><Edit3 className="w-3.5 h-3.5" /></button>
                              <button onClick={() => setTasks((prev) => prev.filter((x) => x.id !== t.id))} className="p-1 text-rose-500 hover:bg-rose-500/10 rounded"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                          {t.done && (
                            <div className={`mt-2 pt-2 border-t flex items-center justify-between gap-2 ${dark ? 'border-sky-500/20' : 'border-sky-200/70'}`}>
                              <span className="text-[11px] flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> مدت واقعی:</span>
                              <select value={Number(t.actualHours) || 0} onChange={(e) => setTaskDuration(t.id, e.target.value)} className={`px-2.5 py-1 rounded-xl border text-xs font-bold ${dark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-800'}`}>
                                {DURATION_OPTIONS.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                              </select>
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

          {/* بخش جدید: آرشیو مستقل یادداشت‌ها */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              <section className={`p-4 sm:p-5 rounded-3xl border space-y-3 ${cardCls}`}>
                <h3 className="font-bold text-base flex items-center gap-2"><StickyNote className="w-5 h-5 text-amber-500" /> ثبت یادداشت جدید</h3>
                <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                  <PersianDatePicker value={newArchiveNoteDate} onChange={setNewArchiveNoteDate} dark={dark} compact />
                </div>
                <textarea rows={3} value={newArchiveNoteText} onChange={(e) => setNewArchiveNoteText(e.target.value)} placeholder="متن یادداشت را اینجا بنویسید..." className={`${inputCls} resize-none`} />
                <button
                  type="button"
                  onClick={() => {
                    if (!newArchiveNoteText.trim()) return;
                    setNotes((prev) => ({
                      ...prev,
                      [newArchiveNoteDate]: prev[newArchiveNoteDate] ? `${prev[newArchiveNoteDate]}\n${newArchiveNoteText.trim()}` : newArchiveNoteText.trim(),
                    }));
                    setNewArchiveNoteText('');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 transition"
                >
                  <Plus className="w-4 h-4" /> ذخیره یادداشت
                </button>
              </section>

              <section className={`p-4 sm:p-5 rounded-3xl border space-y-3 ${cardCls}`}>
                <h3 className="font-bold text-base">آرشیو کل یادداشت‌ها ({allNoteDates.length.toLocaleString('fa-IR')})</h3>
                {allNoteDates.length === 0 ? (
                  <EmptyState icon={StickyNote} title="هنوز یادداشتی ثبت نشده" description="یادداشت‌هایی که در صفحه امروز یا اینجا بنویسید با تاریخ نمایش داده می‌شوند." dark={dark} />
                ) : (
                  <div className="space-y-3">
                    {allNoteDates.map((dKey) => (
                      <div key={dKey} className={`p-4 rounded-2xl border space-y-2 ${dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-amber-500">{formatPersianDate(dKey)}</span>
                          <button
                            onClick={() => {
                              setNotes((p) => { const n = { ...p }; delete n[dKey]; return n; });
                              setNoteImages((p) => { const n = { ...p }; delete n[dKey]; return n; });
                            }}
                            className="p-1 text-rose-500 hover:bg-rose-500/10 rounded"
                            title="حذف یادداشت"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        {notes[dKey] && <p className="text-xs leading-relaxed whitespace-pre-wrap">{notes[dKey]}</p>}
                        {noteImages[dKey] && <img src={noteImages[dKey]} alt="تصویر یادداشت" className="w-full max-h-56 object-cover rounded-xl border border-slate-200 dark:border-slate-700" />}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === 'plan' && (
            <div className="space-y-4">
              <div className={`p-1.5 rounded-2xl border inline-flex gap-1 ${cardCls}`}>
                <button onClick={() => setPlanSubTab('routines')} className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${planSubTab === 'routines' ? (dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white') : dark ? 'text-slate-400' : 'text-slate-600'}`}><CalendarDays className="w-4 h-4" /> روتین‌های هفتگی</button>
                <button onClick={() => setPlanSubTab('meds')} className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${planSubTab === 'meds' ? (dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white') : dark ? 'text-slate-400' : 'text-slate-600'}`}><Pill className="w-4 h-4" /> مدیریت داروها</button>
              </div>
              {planSubTab === 'routines' ? (
                <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base">برنامه هفتگی روتین‌ها (کشویی)</h3>
                    <button onClick={openAddRoutine} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600"><Plus className="w-4 h-4" /> روتین جدید</button>
                  </div>
                  <div className="space-y-2.5">
                    {DAYS_OF_WEEK.map((day) => {
                      const items = routines.filter((r) => r.days?.includes(day));
                      const isOpen = !!openWeekDays[day];
                      return (
                        <div key={day} className={`rounded-2xl border overflow-hidden ${dark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200/70'}`}>
                          <button type="button" onClick={() => setOpenWeekDays((p) => ({ ...p, [day]: !p[day] }))} className="w-full px-4 py-3 flex items-center justify-between text-right">
                            <span className="font-extrabold text-sm">{day} <span className="text-[11px] font-normal opacity-60">({items.length.toLocaleString('fa-IR')} مورد)</span></span>
                            <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                          </button>
                          {isOpen && (
                            <div className="px-4 pb-4 space-y-2 border-t border-slate-200/50 dark:border-slate-700/50 pt-3">
                              {items.length === 0 ? <p className="text-xs opacity-50">موردی ثبت نشده</p> : items.map((r) => {
                                const catColor = getRoutineCatColor(r.category);
                                return (
                                  <div key={r.id} style={{ borderRightWidth: '4px', borderRightColor: catColor }} className={`flex items-center justify-between p-2.5 rounded-xl border ${dark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
                                    <div>
                                      <p className="text-xs font-bold">{r.title}</p>
                                      <p className={`text-[10px] flex items-center gap-1.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                                        <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: catColor }} />
                                        {r.category} • {r.hours} س
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <button onClick={() => openEditRoutine(r)} className="p-1 text-slate-400 hover:text-indigo-500"><Edit3 className="w-3.5 h-3.5" /></button>
                                      <button onClick={() => setRoutines((prev) => prev.filter((x) => x.id !== r.id))} className="p-1 text-slate-400 hover:text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : (
                <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base">مدیریت داروها و مکمل‌ها</h3>
                    <button onClick={() => openAddMed('morning')} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600"><Plus className="w-4 h-4" /> افزودن دارو</button>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    {TIME_SLOTS.map((slot) => {
                      const Icon = slot.icon;
                      const list = meds.filter((m) => m.slot === slot.id);
                      return (
                        <div key={slot.id} className={`p-4 rounded-2xl border ${dark ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200/70'}`}>
                          <div className="flex items-center justify-between mb-3">
                            <span className="flex items-center gap-2 font-bold text-sm"><Icon className={`w-4 h-4 ${slot.color}`} />{slot.label}</span>
                            <button onClick={() => openAddMed(slot.id)} className="p-1 rounded-lg bg-slate-500/10"><Plus className="w-3.5 h-3.5" /></button>
                          </div>
                          <div className="space-y-2">
                            {list.map((m) => (
                              <div key={m.id} className={`flex items-center justify-between p-3 rounded-xl border ${dark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
                                <div>
                                  <p className="text-sm font-bold">{m.name}</p>
                                  <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{m.time ? `ساعت ${m.time}` : 'بدون ساعت'}{m.dose ? ` • ${m.dose}` : ''}</p>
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
                </section>
              )}
            </div>
          )}

          {activeTab === 'finance' && (
            <div className="space-y-4">
              <div className={`p-1.5 rounded-2xl border inline-flex gap-1 flex-wrap ${cardCls}`}>
                <button onClick={() => setFinanceSubTab('accounts')} className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${financeSubTab === 'accounts' ? (dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white') : dark ? 'text-slate-400' : 'text-slate-600'}`}><Wallet className="w-4 h-4" /> حساب و تراکنش</button>
                <button onClick={() => setFinanceSubTab('planning')} className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${financeSubTab === 'planning' ? (dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white') : dark ? 'text-slate-400' : 'text-slate-600'}`}><Layers className="w-4 h-4" /> هزینه‌های ثابت و بودجه</button>
                <button onClick={() => setFinanceSubTab('shopping')} className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${financeSubTab === 'shopping' ? (dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white') : dark ? 'text-slate-400' : 'text-slate-600'}`}><ShoppingCart className="w-4 h-4" /> لیست خرید</button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className={`p-4 rounded-2xl border ${cardCls}`}><p className="text-xs opacity-60">موجودی واقعی حساب‌ها</p><p className="text-xl font-extrabold mt-1">{formatCurrency(totalAccountsBalance)} ت</p></div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}><p className="text-xs opacity-60">تعهدات ثابت پرداخت‌نشده</p><p className="text-xl font-extrabold text-amber-500 mt-1">-{formatCurrency(unpaidFixedBillsTotal)} ت</p></div>
                <div className={`p-4 rounded-2xl border ${freeToSpendBalance >= 0 ? (dark ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200') : dark ? 'bg-rose-500/10 border-rose-500/30' : 'bg-rose-50 border-rose-200'}`}><p className="text-xs font-bold opacity-80">موجودی آزاد</p><p className={`text-xl font-extrabold mt-1 ${freeToSpendBalance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>{formatCurrency(freeToSpendBalance)} ت</p></div>
              </div>
              {financeSubTab === 'accounts' && (
                <div className="space-y-5">
                  <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                    <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-base">حساب‌ها و بانک‌ها</h3><button onClick={openAddAccount} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-500 text-xs font-bold"><Plus className="w-4 h-4" /> افزودن</button></div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {accounts.map((a) => (
                        <div key={a.id} className={`p-4 rounded-2xl border flex items-center justify-between ${dark ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200/70'}`}>
                          <div><p className="font-bold text-sm">{a.name}</p><p className="text-[11px] opacity-60">{a.type}</p><p className="font-extrabold text-sm">{formatCurrency(a.balance)} ت</p></div>
                          <div className="flex gap-1"><button onClick={() => openEditAccount(a)} className="p-1.5 text-slate-400 hover:text-indigo-500"><Edit3 className="w-4 h-4" /></button><button onClick={() => setAccounts((p) => p.filter((x) => x.id !== a.id))} className="p-1.5 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button></div>
                        </div>
                      ))}
                    </div>
                  </section>
                  <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                    <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                      <div><h3 className="font-bold text-base">تراکنش‌های واقعی</h3><p className="text-[11px] opacity-60">درآمد: {formatCurrency(totalIncome)} • هزینه: {formatCurrency(totalExpense)}</p></div>
                      <div className="flex gap-2">
                        <button onClick={() => openAddTrx('income')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-500 text-xs font-bold"><TrendingUp className="w-4 h-4" /> درآمد</button>
                        <button onClick={() => openAddTrx('expense')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-500 text-xs font-bold"><TrendingDown className="w-4 h-4" /> هزینه</button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {transactions.map((t) => {
                        const catColor = getFinanceCatColor(t.category);
                        return (
                          <div key={t.id} style={{ borderRightWidth: '4px', borderRightColor: catColor }} className={`flex items-center justify-between p-3 rounded-2xl border ${dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200/70'}`}>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: catColor }}>
                                  {t.category || (t.type === 'income' ? 'درآمد' : 'هزینه')}
                                </span>
                              </div>
                              <p className="text-[11px] opacity-60 mt-1">{formatPersianDate(t.date, { day: 'numeric', month: 'short' })} {t.note ? `• ${t.note}` : ''}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`font-extrabold text-sm ${t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>{t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}</span>
                              <button onClick={() => openEditTrx(t)} className="p-1 text-slate-400"><Edit3 className="w-3.5 h-3.5" /></button>
                              <button onClick={() => setTransactions((p) => p.filter((x) => x.id !== t.id))} className="p-1 text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>
              )}
              {financeSubTab === 'planning' && (
                <div className="space-y-5">
                  <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                    <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-base">هزینه‌های ثابت ماهانه</h3><button onClick={openAddBill} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"><Plus className="w-4 h-4" /> افزودن</button></div>
                    <div className="space-y-2.5">
                      {fixedBills.map((b) => (
                        <div key={b.id} className={`p-3.5 rounded-2xl border flex items-center justify-between gap-2 ${b.paid ? 'opacity-60' : ''} ${dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                          <div><p className={`text-sm font-bold ${b.paid ? 'line-through' : ''}`}>{b.title}</p><p className="text-[11px] opacity-60">{formatCurrency(b.amount)} تومان</p></div>
                          <div className="flex items-center gap-2">
                            {b.paid ? <button onClick={() => toggleBillUnpaid(b.id)} className="px-3 py-1 rounded-xl bg-slate-500/15 text-xs font-bold">لغو</button> : <button onClick={() => markBillAsPaid(b)} className="px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-bold">پرداخت شد</button>}
                            <button onClick={() => openEditBill(b)} className="p-1 text-slate-400"><Edit3 className="w-4 h-4" /></button>
                            <button onClick={() => setFixedBills((p) => p.filter((x) => x.id !== b.id))} className="p-1 text-rose-500"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                  <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                    <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-base">بودجه‌بندی پاکتی</h3><button onClick={openAddBudget} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"><Plus className="w-4 h-4" /> افزودن</button></div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {budgetStatuses.map((b) => {
                        const catColor = getFinanceCatColor(b.category);
                        return (
                          <div key={b.id} className={`p-4 rounded-2xl border ${dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                            <div className="flex justify-between mb-2">
                              <p className="font-bold text-sm flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: catColor }} />{b.category}</p>
                              <div className="flex gap-1"><button onClick={() => openEditBudget(b)} className="p-1 text-slate-400"><Edit3 className="w-3.5 h-3.5" /></button><button onClick={() => setBudgets((p) => p.filter((x) => x.id !== b.id))} className="p-1 text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button></div>
                            </div>
                            <div className={`h-2 rounded-full overflow-hidden mb-1.5 ${dark ? 'bg-slate-700' : 'bg-slate-200'}`}><div className="h-full rounded-full" style={{ width: `${Math.min(100, b.pct)}%`, backgroundColor: b.remaining < 0 ? '#f43f5e' : catColor }} /></div>
                            <p className="text-[11px] font-bold">{formatCurrency(b.spent)} از {formatCurrency(b.limit)} ت ({b.pct}٪)</p>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>
              )}
              {financeSubTab === 'shopping' && (
                <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                  <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-base">لیست خریدهای خرد</h3><button onClick={openAddShop} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"><Plus className="w-4 h-4" /> افزودن</button></div>
                  <div className="space-y-2.5">
                    {shopping.map((item) => (
                      <div key={item.id} className={`flex items-center justify-between p-3.5 rounded-2xl border ${item.bought ? 'opacity-60' : ''} ${dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                        <button onClick={() => setShopping((p) => p.map((x) => (x.id === item.id ? { ...x, bought: !x.bought } : x)))} className="flex items-center gap-3 flex-1 text-right">
                          <div className={`w-5 h-5 rounded-lg flex items-center justify-center border ${item.bought ? 'bg-emerald-500 border-emerald-500 text-white' : dark ? 'border-slate-600' : 'border-slate-300 bg-white'}`}>{item.bought && <Check className="w-3.5 h-3.5" />}</div>
                          <div><p className={`text-sm font-bold ${item.bought ? 'line-through' : ''}`}>{item.title}</p></div>
                        </button>
                        <div className="flex gap-1"><button onClick={() => openEditShop(item)} className="p-1 text-slate-400"><Edit3 className="w-4 h-4" /></button><button onClick={() => setShopping((p) => p.filter((x) => x.id !== item.id))} className="p-1 text-rose-500"><Trash2 className="w-4 h-4" /></button></div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-bold text-sm sm:text-base">تحلیل جامع عملکرد و زمان</h3>
                <div className="flex items-center gap-1.5">
                  {[7, 14, 30].map((r) => (
                    <button key={r} onClick={() => setReportRange(r)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${reportRange === r ? 'bg-indigo-600 border-indigo-600 text-white' : dark ? 'border-slate-700 bg-slate-800 text-slate-300' : 'border-slate-200 bg-white text-slate-600'}`}>{r.toLocaleString('fa-IR')} روز</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className={`p-4 rounded-2xl border ${cardCls}`}><p className="text-xs opacity-60">میانگین عملکرد اصلی</p><p className="text-2xl font-extrabold text-indigo-500 mt-1">{avgScore.toLocaleString('fa-IR')}٪</p></div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}><p className="text-xs opacity-60 flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-amber-500" /> پیوستگی</p><p className="text-2xl font-extrabold text-amber-500 mt-1">{currentStreak.toLocaleString('fa-IR')} روز</p></div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}><p className="text-xs opacity-60">بهترین روز</p><p className="text-2xl font-extrabold text-emerald-500 mt-1">{bestDay ? `${bestDay.score.toLocaleString('fa-IR')}٪` : '۰٪'}</p></div>
                <div className={`p-4 rounded-2xl border ${cardCls}`}><p className="text-xs opacity-60">اهداف تکمیل‌شده</p><p className="text-2xl font-extrabold mt-1">{completedGoalsCount.toLocaleString('fa-IR')} / {goals.length.toLocaleString('fa-IR')}</p></div>
              </div>
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="mb-4"><h3 className="font-bold text-base">نمودار روند عملکرد روزانه (بدون اثر داروها)</h3></div>
                <PerformanceLineChart data={reportData} dark={dark} />
              </section>
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <div className="mb-4"><h3 className="font-bold text-base flex items-center gap-2"><PieChart className="w-5 h-5 text-indigo-500" /> میانگین تخصیص زمان روزانه</h3></div>
                <TimeAllocationDonut items={timeAllocation.items} avgDailyHours={timeAllocation.avgDailyHours} dark={dark} />
              </section>
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <h3 className="font-bold text-base mb-1 flex items-center gap-2"><Calendar className="w-5 h-5 text-indigo-500" /> تقویم ماهانه عملکرد</h3>
                <p className="text-xs opacity-60 mb-4">یک کشوی واحد برای هر روز شامل انجام‌شده‌ها، انجام‌نشده‌ها و یادداشت/عکس.</p>
                <MonthlyJalaliCalendar routines={routines} tasks={tasks} logs={logs} notes={notes} noteImages={noteImages} reminders={reminders} transactions={transactions} onQuickAdd={(dKey) => openAddTask(dKey)} dark={dark} />
              </section>
            </div>
          )}

          {activeTab === 'goals' && (
            <div className="space-y-4">
              <div className={`p-1.5 rounded-2xl border inline-flex gap-1 ${cardCls}`}>
                <button onClick={() => setGoalsSubTab('goals')} className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${goalsSubTab === 'goals' ? (dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white') : dark ? 'text-slate-400' : 'text-slate-600'}`}><Target className="w-4 h-4" /> اهداف و جوایز</button>
                <button onClick={() => setGoalsSubTab('challenges')} className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${goalsSubTab === 'challenges' ? (dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white') : dark ? 'text-slate-400' : 'text-slate-600'}`}><ShieldCheck className="w-4 h-4" /> چالش‌ها و ترک عادت</button>
              </div>
              {goalsSubTab === 'goals' ? (
                <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                  <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-base">اهداف شخصی و جوایز</h3><button onClick={openAddGoal} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600"><Plus className="w-4 h-4" /> هدف جدید</button></div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {goals.map((g) => {
                      const subs = Array.isArray(g.subGoals) ? g.subGoals : [];
                      const isOpen = !!openGoalSubs[g.id];
                      const doneSubs = subs.filter((s) => s.done).length;
                      return (
                        <div key={g.id} className={`p-4 rounded-2xl border space-y-2.5 ${dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5">
                              <button onClick={() => toggleGoalComplete(g)} className={`w-6 h-6 mt-0.5 rounded-lg border flex items-center justify-center shrink-0 ${g.completed ? 'bg-emerald-500 border-emerald-500 text-white' : dark ? 'border-slate-500' : 'border-slate-300 bg-white'}`}>{g.completed && <Check className="w-4 h-4" />}</button>
                              <div>
                                <p className={`font-bold text-sm ${g.completed ? 'line-through opacity-75' : ''}`}>{g.title}</p>
                                <p className="text-[11px] opacity-60">{g.category} • {Number(g.progress) || 0}٪</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <button onClick={() => setShareCard({ title: g.title, badge: `${g.progress}٪ پیشرفت هدف`, subtitle: g.category })} className="p-1 text-indigo-500 hover:bg-indigo-500/10 rounded" title="اشتراک‌گذاری در استوری"><Share2 className="w-4 h-4" /></button>
                              <button onClick={() => openEditGoal(g)} className="p-1 text-slate-400"><Edit3 className="w-4 h-4" /></button>
                              <button onClick={() => setGoals((p) => p.filter((x) => x.id !== g.id))} className="p-1 text-rose-500"><Trash2 className="w-4 h-4" /></button>
                            </div>
                          </div>

                          <div className={`h-2 rounded-full overflow-hidden ${dark ? 'bg-slate-700' : 'bg-slate-200'}`}><div className="h-full bg-indigo-600 rounded-full transition-all" style={{ width: `${Math.min(100, Number(g.progress) || 0)}%` }} /></div>

                          {/* بخش کشویی زیرهدف‌های چندتایی */}
                          <div className={`rounded-xl border overflow-hidden ${dark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-white'}`}>
                            <button type="button" onClick={() => setOpenGoalSubs((p) => ({ ...p, [g.id]: !p[g.id] }))} className="w-full px-3 py-2 flex items-center justify-between text-xs font-bold">
                              <span>زیرهدف‌ها ({doneSubs.toLocaleString('fa-IR')}/{subs.length.toLocaleString('fa-IR')})</span>
                              <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {isOpen && (
                              <div className={`px-3 pb-3 pt-2 border-t space-y-2 ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
                                {subs.length === 0 ? (
                                  <p className="text-[11px] opacity-50">هنوز زیرهدفی اضافه نشده است.</p>
                                ) : (
                                  <div className="space-y-1.5">
                                    {subs.map((sub) => (
                                      <div key={sub.id} className="flex items-center justify-between gap-2 text-xs">
                                        <button type="button" onClick={() => toggleSubGoal(g.id, sub.id)} className="flex items-center gap-2 flex-1 text-right">
                                          <div className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${sub.done ? 'bg-emerald-500 border-emerald-500 text-white' : dark ? 'border-slate-600' : 'border-slate-300'}`}>
                                            {sub.done && <Check className="w-3 h-3" />}
                                          </div>
                                          <span className={sub.done ? 'line-through opacity-50' : ''}>{sub.title}</span>
                                        </button>
                                        <button type="button" onClick={() => removeSubGoalFromCard(g.id, sub.id)} className="p-0.5 text-rose-500 hover:bg-rose-500/10 rounded"><X className="w-3.5 h-3.5" /></button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <input
                              value={quickSubGoalInputs[g.id] || ''}
                              onChange={(e) => setQuickSubGoalInputs((p) => ({ ...p, [g.id]: e.target.value }))}
                              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addQuickSubGoal(g.id); } }}
                              placeholder="افزودن زیرهدف جدید..."
                              className={`flex-1 px-2.5 py-1.5 rounded-lg border text-[11px] ${dark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}
                            />
                            <button type="button" onClick={() => addQuickSubGoal(g.id)} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-[11px] font-bold">تأیید</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : (
                <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                  <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-base">چالش‌ها و ترک عادت</h3><button onClick={openAddChallenge} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600"><Plus className="w-4 h-4" /> چالش جدید</button></div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {challenges.map((c) => {
                      const logsMap = c.logs || {};
                      const todayVal = logsMap[todayKey];
                      const targetDays = Number(c.targetDays) || 30;
                      const startKey = c.startDate || todayKey;
                      const blocks = Array.from({ length: targetDays }, (_, idx) => {
                        const dKey = addDaysToKey(startKey, idx);
                        const val = logsMap[dKey];
                        let status = 'empty';
                        if (val !== undefined) {
                          const ok = c.mode === 'avoid' ? val === 'pass' : typeof val === 'number' && val <= Number(c.dailyLimitMin);
                          status = ok ? 'pass' : 'fail';
                        } else if (dKey < todayKey) {
                          status = 'missed';
                        }
                        return { dKey, dayNum: idx + 1, status, val };
                      });
                      const successDays = blocks.filter((b) => b.status === 'pass').length;
                      return (
                        <div key={c.id} className={`p-4 rounded-2xl border space-y-3 ${dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-bold text-sm">{c.title}</p>
                              <p className="text-[11px] opacity-60">
                                {successDays.toLocaleString('fa-IR')} از {targetDays.toLocaleString('fa-IR')} روز موفق
                                {c.mode === 'limit' ? ` • سقف: ${c.dailyLimitMin} دقیقه` : ''}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button onClick={() => setShareCard({ title: c.title, badge: `${successDays} روز استمرار 🔥`, subtitle: `چالش ${targetDays} روزه` })} className="p-1 text-indigo-500 hover:bg-indigo-500/10 rounded" title="کارت استوری اینستاگرام"><Share2 className="w-4 h-4" /></button>
                              <button onClick={() => setChallenges((p) => p.filter((x) => x.id !== c.id))} className="p-1 text-rose-500"><Trash2 className="w-4 h-4" /></button>
                            </div>
                          </div>

                          {/* نمایش بلوکی ۳۰ روزه (سبز = موفق، قرمز = لغزش/بیشتر از سقف) */}
                          <div className="grid grid-cols-10 gap-1">
                            {blocks.map((b) => {
                              const cls =
                                b.status === 'pass'
                                  ? 'bg-emerald-500 border-emerald-500 text-white'
                                  : b.status === 'fail'
                                  ? 'bg-rose-500 border-rose-500 text-white'
                                  : b.status === 'missed'
                                  ? 'bg-rose-500/25 border-rose-500/40'
                                  : dark
                                  ? 'bg-slate-700/60 border-slate-600'
                                  : 'bg-white border-slate-200';
                              return (
                                <div key={b.dKey} title={`روز ${b.dayNum} (${formatPersianDate(b.dKey, { day: 'numeric', month: 'short' })})`} className={`h-6 rounded-md border flex items-center justify-center text-[9px] font-bold ${cls}`}>
                                  {b.dayNum}
                                </div>
                              );
                            })}
                          </div>

                          {c.mode === 'avoid' ? (
                            <div className="grid grid-cols-2 gap-2">
                              <button onClick={() => logChallengeDay(c.id, 'pass')} className={`py-2 rounded-xl text-xs font-bold border ${todayVal === 'pass' ? 'bg-emerald-600 border-emerald-600 text-white' : dark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white'}`}>امروز موفق بودم</button>
                              <button onClick={() => logChallengeDay(c.id, 'fail')} className={`py-2 rounded-xl text-xs font-bold border ${todayVal === 'fail' ? 'bg-rose-600 border-rose-600 text-white' : dark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white'}`}>لغزش داشتم</button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min="0"
                                placeholder={`مصرف امروز (دقیقه، سقف ${c.dailyLimitMin})`}
                                value={challengeMinuteInputs[c.id] ?? (typeof todayVal === 'number' ? todayVal : '')}
                                onChange={(e) => setChallengeMinuteInputs((p) => ({ ...p, [c.id]: e.target.value }))}
                                className={inputCls}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const min = Number(challengeMinuteInputs[c.id] ?? 0);
                                  logChallengeDay(c.id, min);
                                }}
                                className="px-3.5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shrink-0"
                              >
                                ثبت امروز
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
              <section className={`p-4 sm:p-5 rounded-3xl border ${cardCls}`}>
                <h3 className="font-bold text-base mb-1">پشتیبان‌گیری و بازیابی اطلاعات</h3>
                <div className="flex flex-wrap gap-3 mt-3">
                  <button onClick={handleExport} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold dark:bg-indigo-600"><Download className="w-4 h-4" /> دانلود بکاپ</button>
                  <button onClick={() => fileInputRef.current?.click()} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold ${dark ? 'border-slate-700' : 'border-slate-200'}`}><Upload className="w-4 h-4" /> بازیابی از فایل</button>
                  <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
                </div>
              </section>
            </div>
          )}

          {activeTab === 'together' && <Together dark={dark} />}
        </div>
      </main>

      {/* منوی پایین خلوت (۵ آیکون اصلی) */}
      <nav className={`lg:hidden fixed bottom-0 inset-x-0 z-40 border-t px-2 py-2 flex items-center justify-around backdrop-blur-lg ${dark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'}`}>
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`relative flex flex-col items-center gap-1 px-2 py-1 rounded-xl transition ${active ? (dark ? 'text-indigo-400' : 'text-slate-900') : dark ? 'text-slate-500' : 'text-slate-400'}`}>
              <Icon className={`w-5 h-5 ${active ? 'scale-110' : ''} transition-transform`} />
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* کارت استوری اینستاگرام */}
      {shareCard && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" dir="rtl">
          <div className="w-full max-w-xs space-y-3">
            <div className="aspect-[9/16] rounded-3xl p-6 flex flex-col justify-between bg-gradient-to-br from-indigo-600 via-purple-600 to-emerald-500 text-white shadow-2xl border border-white/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold tracking-wide bg-white/20 px-3 py-1 rounded-full">زروان</span>
                <span className="text-[11px] opacity-85">{formatPersianDate(todayKey, { day: 'numeric', month: 'long' })}</span>
              </div>
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mx-auto"><Trophy className="w-9 h-9" /></div>
                <p className="text-xs font-bold opacity-90">{shareCard.subtitle}</p>
                <h3 className="text-2xl font-extrabold leading-snug">{shareCard.title}</h3>
                <span className="inline-block px-4 py-2 rounded-2xl bg-white text-indigo-700 font-extrabold text-sm shadow">{shareCard.badge}</span>
              </div>
              <p className="text-center text-[11px] opacity-80">ساخته‌شده با پلنر زروان ✨</p>
            </div>
            <button onClick={() => setShareCard(null)} className="w-full py-2.5 rounded-2xl bg-white text-slate-900 font-bold text-xs">بستن (از کارت اسکرین‌شات بگیرید)</button>
          </div>
        </div>
      )}

      {rewardPopup && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className={`w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl border ${dark ? 'bg-slate-900 border-emerald-500/40 text-slate-100' : 'bg-white border-emerald-200 text-slate-900'}`}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center mx-auto mb-4 shadow-lg"><Trophy className="w-9 h-9" /></div>
            <h3 className="font-extrabold text-xl mb-1">آفرین! تکمیل شد 🎉</h3>
            <p className="text-sm mb-4">«{rewardPopup.title}» با موفقیت انجام شد.</p>
            <button onClick={() => setRewardPopup(null)} className="w-full py-3 rounded-2xl bg-emerald-600 text-white font-bold text-sm">عالی، گرفتم!</button>
          </div>
        </div>
      )}

      {/* مودال یادآور دقیق سر ساعت */}
      <Modal open={modal.type === 'reminder'} onClose={() => setModal({ type: null, item: null })} title="افزودن یادآور دقیق" dark={dark}>
        <form onSubmit={saveReminder} className="space-y-4">
          <input required value={reminderForm.title} onChange={(e) => setReminderForm({ ...reminderForm, title: e.target.value })} placeholder="مثلاً تولد علی، تماس با فلانی..." className={inputCls} />
          <div>
            <label className="block text-xs font-bold mb-1.5">تاریخ شمسی</label>
            <PersianDatePicker value={reminderForm.date} onChange={(v) => setReminderForm({ ...reminderForm, date: v })} dark={dark} />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">ساعت دقیق نوتیفیکیشن</label>
            <input type="time" required value={reminderForm.time} onChange={(e) => setReminderForm({ ...reminderForm, time: e.target.value })} className={inputCls} />
          </div>
          <label className="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={reminderForm.daily} onChange={(e) => setReminderForm({ ...reminderForm, daily: e.target.checked })} />
            تکرار روزانه در همین ساعت
          </label>
          <label className="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={reminderForm.repeatYearly} onChange={(e) => setReminderForm({ ...reminderForm, repeatYearly: e.target.checked })} />
            تکرار سالانه (مناسب برای تولدها)
          </label>
          <button type="submit" className="w-full py-3 rounded-xl bg-amber-500 text-white text-sm font-bold">ثبت و زمان‌بندی یادآور</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'med'} onClose={() => setModal({ type: null, item: null })} title="دارو / مکمل" dark={dark}>
        <form onSubmit={saveMed} className="space-y-4">
          <input required value={medForm.name} onChange={(e) => setMedForm({ ...medForm, name: e.target.value })} placeholder="نام دارو یا مکمل" className={inputCls} />
          <input value={medForm.dose} onChange={(e) => setMedForm({ ...medForm, dose: e.target.value })} placeholder="مقدار / دوز (اختیاری)" className={inputCls} />
          <div>
            <label className="block text-xs font-bold mb-1.5">ساعت یادآور مصرف (اختیاری)</label>
            <input type="time" value={medForm.time} onChange={(e) => setMedForm({ ...medForm, time: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {TIME_SLOTS.map((s) => (<button type="button" key={s.id} onClick={() => setMedForm({ ...medForm, slot: s.id })} className={`py-2.5 rounded-xl border text-xs font-bold ${medForm.slot === s.id ? 'bg-indigo-600 border-indigo-600 text-white' : dark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}>{s.label}</button>))}
          </div>
          <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">ذخیره</button>
        </form>
      </Modal>

      {/* مودال روتین با دسته‌بندی‌های ماندگار و رنگی */}
      <Modal open={modal.type === 'routine'} onClose={() => setModal({ type: null, item: null })} title="روتین" dark={dark}>
        <form onSubmit={saveRoutine} className="space-y-4">
          <input required value={routineForm.title} onChange={(e) => setRoutineForm({ ...routineForm, title: e.target.value })} placeholder="عنوان روتین" className={inputCls} />
          <div className="grid grid-cols-2 gap-3">
            <input type="time" value={routineForm.time} onChange={(e) => setRoutineForm({ ...routineForm, time: e.target.value })} className={inputCls} />
            <select value={Number(routineForm.hours) || 1} onChange={(e) => setRoutineForm({ ...routineForm, hours: Number(e.target.value) })} className={inputCls}>{DURATION_OPTIONS.filter((o) => o.value > 0).map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}</select>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-bold">دسته‌بندی (انتخاب یا ساخت جدید)</label>
            <div className="flex flex-wrap gap-1.5">
              {routineCategories.map((cat) => {
                const selected = routineForm.category === cat.name;
                return (
                  <button type="button" key={cat.name} onClick={() => setRoutineForm({ ...routineForm, category: cat.name })} style={selected ? { backgroundColor: cat.color, borderColor: cat.color, color: '#fff' } : { borderColor: cat.color }} className="px-3 py-1.5 rounded-xl text-xs font-bold border transition">
                    {cat.name}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              <input value={newRoutineCatName} onChange={(e) => setNewRoutineCatName(e.target.value)} placeholder="دسته جدید..." className="flex-1 px-2.5 py-1.5 rounded-xl border text-xs bg-transparent border-slate-300 dark:border-slate-700" />
              <input type="color" value={newRoutineCatColor} onChange={(e) => setNewRoutineCatColor(e.target.value)} className="w-8 h-8 rounded-lg border-0 cursor-pointer" />
              <button type="button" onClick={addRoutineCategory} className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">+ افزودن</button>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">{DAYS_OF_WEEK.map((d) => { const selected = routineForm.days.includes(d); return (<button type="button" key={d} onClick={() => setRoutineForm((prev) => ({ ...prev, days: selected ? prev.days.filter((x) => x !== d) : [...prev.days, d] }))} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${selected ? 'bg-emerald-600 border-emerald-600 text-white' : dark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}>{d}</button>); })}</div>
          <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'task'} onClose={() => setModal({ type: null, item: null })} title="کار متفرقه" dark={dark}>
        <form onSubmit={saveTask} className="space-y-4">
          <input required value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} placeholder="عنوان کار" className={inputCls} />
          <input value={taskForm.note} onChange={(e) => setTaskForm({ ...taskForm, note: e.target.value })} placeholder="توضیح (اختیاری)" className={inputCls} />
          <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'account'} onClose={() => setModal({ type: null, item: null })} title="حساب" dark={dark}>
        <form onSubmit={saveAccount} className="space-y-4">
          <input required value={accountForm.name} onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })} placeholder="نام حساب" className={inputCls} />
          <select value={accountForm.type} onChange={(e) => setAccountForm({ ...accountForm, type: e.target.value })} className={inputCls}><option value="بانکی">بانکی</option><option value="نقدی">نقدی</option><option value="سرمایه‌گذاری">سرمایه‌گذاری</option></select>
          <input type="number" value={accountForm.balance} onChange={(e) => setAccountForm({ ...accountForm, balance: e.target.value })} placeholder="موجودی (تومان)" className={inputCls} />
          <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">ذخیره</button>
        </form>
      </Modal>

      {/* مودال تراکنش با دسته‌بندی‌های ماندگار و رنگی */}
      <Modal open={modal.type === 'trx'} onClose={() => setModal({ type: null, item: null })} title="تراکنش" dark={dark}>
        <form onSubmit={saveTrx} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setTrxForm({ ...trxForm, type: 'income' })} className={`py-2.5 rounded-xl border text-xs font-bold ${trxForm.type === 'income' ? 'bg-emerald-600 border-emerald-600 text-white' : dark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}>درآمد</button>
            <button type="button" onClick={() => setTrxForm({ ...trxForm, type: 'expense' })} className={`py-2.5 rounded-xl border text-xs font-bold ${trxForm.type === 'expense' ? 'bg-rose-600 border-rose-600 text-white' : dark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}>هزینه</button>
          </div>
          <input type="number" required min="1" value={trxForm.amount} onChange={(e) => setTrxForm({ ...trxForm, amount: e.target.value })} placeholder="مبلغ (تومان)" className={inputCls} />
          <div className="space-y-2">
            <label className="block text-xs font-bold">دسته‌بندی مالی</label>
            <div className="flex flex-wrap gap-1.5">
              {financeCategories.map((cat) => {
                const selected = trxForm.category === cat.name;
                return (
                  <button type="button" key={cat.name} onClick={() => setTrxForm({ ...trxForm, category: cat.name })} style={selected ? { backgroundColor: cat.color, borderColor: cat.color, color: '#fff' } : { borderColor: cat.color }} className="px-3 py-1.5 rounded-xl text-xs font-bold border transition">
                    {cat.name}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              <input value={newFinanceCatName} onChange={(e) => setNewFinanceCatName(e.target.value)} placeholder="دسته مالی جدید..." className="flex-1 px-2.5 py-1.5 rounded-xl border text-xs bg-transparent border-slate-300 dark:border-slate-700" />
              <input type="color" value={newFinanceCatColor} onChange={(e) => setNewFinanceCatColor(e.target.value)} className="w-8 h-8 rounded-lg border-0 cursor-pointer" />
              <button type="button" onClick={addFinanceCategory} className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">+ افزودن</button>
            </div>
          </div>
          <input value={trxForm.note} onChange={(e) => setTrxForm({ ...trxForm, note: e.target.value })} placeholder="توضیح" className={inputCls} />
          <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'bill'} onClose={() => setModal({ type: null, item: null })} title="هزینه ثابت" dark={dark}>
        <form onSubmit={saveBill} className="space-y-4">
          <input required value={billForm.title} onChange={(e) => setBillForm({ ...billForm, title: e.target.value })} placeholder="عنوان" className={inputCls} />
          <input type="number" required min="1" value={billForm.amount} onChange={(e) => setBillForm({ ...billForm, amount: e.target.value })} placeholder="مبلغ (تومان)" className={inputCls} />
          <PersianDatePicker value={billForm.dueDate} onChange={(v) => setBillForm({ ...billForm, dueDate: v })} dark={dark} allowClear />
          <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'budget'} onClose={() => setModal({ type: null, item: null })} title="بودجه پاکتی" dark={dark}>
        <form onSubmit={saveBudget} className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {financeCategories.map((cat) => (
              <button type="button" key={cat.name} onClick={() => setBudgetForm({ ...budgetForm, category: cat.name })} style={budgetForm.category === cat.name ? { backgroundColor: cat.color, borderColor: cat.color, color: '#fff' } : { borderColor: cat.color }} className="px-3 py-1.5 rounded-xl text-xs font-bold border">
                {cat.name}
              </button>
            ))}
          </div>
          <input type="number" required min="1" value={budgetForm.limit} onChange={(e) => setBudgetForm({ ...budgetForm, limit: e.target.value })} placeholder="سقف ماهانه (تومان)" className={inputCls} />
          <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'shop'} onClose={() => setModal({ type: null, item: null })} title="مورد خرید" dark={dark}>
        <form onSubmit={saveShop} className="space-y-4">
          <input required value={shopForm.title} onChange={(e) => setShopForm({ ...shopForm, title: e.target.value })} placeholder="نام کالا" className={inputCls} />
          <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'goal'} onClose={() => setModal({ type: null, item: null })} title="هدف" dark={dark}>
        <form onSubmit={saveGoal} className="space-y-4">
          <input required value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} placeholder="عنوان هدف" className={inputCls} />
          <input value={goalForm.reward} onChange={(e) => setGoalForm({ ...goalForm, reward: e.target.value })} placeholder="جایزه پس از تکمیل" className={inputCls} />
          <input value={goalForm.category} onChange={(e) => setGoalForm({ ...goalForm, category: e.target.value })} placeholder="دسته‌بندی" className={inputCls} />
          <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">ذخیره</button>
        </form>
      </Modal>

      <Modal open={modal.type === 'challenge'} onClose={() => setModal({ type: null, item: null })} title="چالش جدید" dark={dark}>
        <form onSubmit={saveChallenge} className="space-y-4">
          <input required value={challengeForm.title} onChange={(e) => setChallengeForm({ ...challengeForm, title: e.target.value })} placeholder="عنوان چالش" className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setChallengeForm({ ...challengeForm, mode: 'avoid' })} className={`py-2.5 rounded-xl border text-xs font-bold ${challengeForm.mode === 'avoid' ? 'bg-indigo-600 border-indigo-600 text-white' : dark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}>دوری کامل</button>
            <button type="button" onClick={() => setChallengeForm({ ...challengeForm, mode: 'limit' })} className={`py-2.5 rounded-xl border text-xs font-bold ${challengeForm.mode === 'limit' ? 'bg-indigo-600 border-indigo-600 text-white' : dark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}>سقف مصرف</button>
          </div>
          <input type="number" min="1" value={challengeForm.targetDays} onChange={(e) => setChallengeForm({ ...challengeForm, targetDays: e.target.value })} placeholder="تعداد روز" className={inputCls} />
          {challengeForm.mode === 'limit' && (
            <input type="number" min="1" value={challengeForm.dailyLimitMin} onChange={(e) => setChallengeForm({ ...challengeForm, dailyLimitMin: e.target.value })} placeholder="سقف مجاز روزانه (دقیقه)" className={inputCls} />
          )}
          <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">ذخیره</button>
        </form>
      </Modal>
    </div>
  );
}
