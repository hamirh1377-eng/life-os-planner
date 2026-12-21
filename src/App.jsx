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
  Gift,
  Trophy,
  Flame,
  ListChecks,
  GripVertical,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  Receipt,
  Layers,
  Image as ImageIcon,
  Share2,
} from 'lucide-react';
import CloudSync from './CloudSync';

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
  // کلیدهای جدید فاز ۱
  reminders: 'lifeos_public_v1_reminders',
  noteImages: 'lifeos_public_v1_note_images',
};

const div = (a, b) => Math.floor(a / b);

function gregorianToJalali(gy, gm, gd) {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + div(gy2 + 3, 4) - div(gy2 + 99, 100) + div(gy2 + 399, 400) + gd + g_d_m[gm - 1];
  let jy = -1595 + 33
