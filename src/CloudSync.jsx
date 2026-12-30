import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Cloud,
  CloudOff,
  LogOut,
  RefreshCw,
  X,
  CheckCircle2,
  ShieldCheck,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { supabase } from './supabaseClient';

const DATA_KEYS = [
  'lifeos_public_v1_meds',
  'lifeos_public_v1_routines',
  'lifeos_public_v1_tasks',
  'lifeos_public_v1_accounts',
  'lifeos_public_v1_transactions',
  'lifeos_public_v1_goals',
  'lifeos_public_v1_logs',
  'lifeos_public_v1_notes',
  'lifeos_public_v1_shopping',
  'lifeos_public_v1_challenges',
  'lifeos_public_v1_fixed_bills',
  'lifeos_public_v1_budgets',
  'lifeos_public_v1_reminders',
  'lifeos_public_v1_note_images',
  'zurvan_routine_categories',
  'zurvan_finance_categories',
  'zurvan_water_logs',
  'zurvan_water_target',
  'zurvan_weighted_mode',
];

const LAST_SYNC_KEY = 'zurvan_last_cloud_sync';

function collectLocalData() {
  const payload = {};
  DATA_KEYS.forEach((key) => {
    try {
      const val = localStorage.getItem(key);
      if (val !== null) payload[key] = JSON.parse(val);
    } catch {
      // ignore
    }
  });
  return payload;
}

function applyRemoteData(data) {
  if (!data || typeof data !== 'object') return;
  DATA_KEYS.forEach((key) => {
    if (data[key] !== undefined) {
      try {
        localStorage.setItem(key, JSON.stringify(data[key]));
      } catch {
        // ignore
      }
    }
  });
}

function clearLocalData() {
  DATA_KEYS.forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  });
  try {
    localStorage.removeItem(LAST_SYNC_KEY);
  } catch {
    // ignore
  }
}

export default function CloudSync({ dark }) {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('main'); // main | privacy | deleteConfirm
  const [mode, setMode] = useState('login'); // login | signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const uploadToCloud = async (activeUser = user) => {
    if (!activeUser) return;
    setLoading(true);
    setErrorMsg('');
    setSyncStatus('در حال ذخیره روی سرور...');
    const payload = collectLocalData();
    const { error } = await supabase.from('user_data').upsert({
      user_id: activeUser.id,
      data: payload,
      updated_at: new Date().toISOString(),
    });
    setLoading(false);
    if (error) {
      setErrorMsg('خطا در ذخیره اطلاعات: ' + error.message);
      setSyncStatus('');
    } else {
      try {
        localStorage.setItem(LAST_SYNC_KEY, JSON.stringify(Date.now()));
      } catch {
        // ignore
      }
      setSyncStatus('اطلاعات با موفقیت روی ابر ذخیره شد ✓');
    }
  };

  const downloadFromCloud = async (activeUser = user) => {
    if (!activeUser) return;
    setLoading(true);
    setErrorMsg('');
    setSyncStatus('در حال دریافت اطلاعات...');
    const { data, error } = await supabase
      .from('user_data')
      .select('data')
      .eq('user_id', activeUser.id)
      .maybeSingle();
    setLoading(false);
    if (error) {
      setErrorMsg('خطا در دریافت اطلاعات: ' + error.message);
      setSyncStatus('');
      return;
    }
    if (data?.data && Object.keys(data.data).length > 0) {
      applyRemoteData(data.data);
      try {
        localStorage.setItem(LAST_SYNC_KEY, JSON.stringify(Date.now()));
      } catch {
        // ignore
      }
      setSyncStatus('دریافت شد! صفحه در حال به‌روزرسانی است...');
      setTimeout(() => window.location.reload(), 700);
    } else {
      setSyncStatus('هنوز داده‌ای روی ابر ندارید. روی «ارسال به ابر» بزنید.');
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    if (mode === 'signup' && !acceptedTerms) {
      setErrorMsg('لطفاً ابتدا شرایط استفاده و حریم خصوصی را بپذیرید.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    setSyncStatus('');
    const action =
      mode === 'login'
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({ email, password });

    const { data, error } = await action;
    setLoading(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    if (mode === 'signup' && !data.session) {
      setSyncStatus('ثبت‌نام انجام شد! ایمیل خود را تایید کنید و سپس وارد شوید.');
      return;
    }
    setUser(data.user);
    setSyncStatus('ورود موفق بود! حالا می‌توانید همگام‌سازی کنید.');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSyncStatus('');
    setView('main');
  };

  const handleDeleteAccountData = async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    setSyncStatus('در حال پاک‌سازی کامل داده‌ها...');

    const { error } = await supabase.from('user_data').delete().eq('user_id', user.id);

    if (error) {
      setLoading(false);
      setErrorMsg('خطا در حذف داده‌ها: ' + error.message);
      setSyncStatus('');
      return;
    }

    clearLocalData();
    await supabase.auth.signOut();
    setUser(null);
    setLoading(false);
    setView('main');
    setOpen(false);
    window.location.reload();
  };

  const inputCls = dark
    ? 'w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'
    : 'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900';

  const modalContent = open ? (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" dir="rtl">
      <div className={`w-full max-w-sm rounded-3xl border shadow-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto ${dark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base flex items-center gap-2">
            {view === 'privacy' ? (
              <>
                <ShieldCheck className="w-5 h-5 text-emerald-500" /> حریم خصوصی و قوانین
              </>
            ) : view === 'deleteConfirm' ? (
              <>
                <AlertTriangle className="w-5 h-5 text-rose-500" /> حذف کامل حساب و داده‌ها
              </>
            ) : (
              <>
                <Cloud className="w-5 h-5 text-indigo-500" /> همگام‌سازی ابری
              </>
            )}
          </h3>
          <button onClick={() => { setOpen(false); setView('main'); }} className="p-1.5 rounded-xl hover:bg-slate-500/10 active:scale-95 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ===== صفحه حریم خصوصی و قوانین ===== */}
        {view === 'privacy' && (
          <div className="space-y-3 text-xs leading-relaxed">
            <div className={`p-3.5 rounded-2xl border space-y-2 ${dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
              <p className="font-bold text-emerald-500">۱. چه اطلاعاتی ذخیره می‌شود؟</p>
              <p>ایمیل حساب کاربری، روتین‌ها، کارها، یادداشت‌ها، عکس‌های پیوست‌شده و اطلاعات مالی که خودتان ثبت می‌کنید، صرفاً برای همگام‌سازی شخصی بین دستگاه‌های شما ذخیره می‌شوند.</p>

              <p className="font-bold text-emerald-500 pt-1">۲. عدم اشتراک‌گذاری با شخص ثالث</p>
              <p>هیچ‌یک از اطلاعات شما به شرکت‌های تبلیغاتی یا شخص ثالث فروخته یا ارسال نمی‌شود.</p>

              <p className="font-bold text-amber-500 pt-1">۳. سلب مسئولیت بخش داروها و مکمل‌ها</p>
              <p>بخش «داروها و مکمل‌ها» صرفاً یک ابزار یادآوری و برنامه‌ریزی شخصی است و به هیچ وجه جایگزین مشاوره، تشخیص یا تجویز پزشک نیست.</p>

              <p className="font-bold text-rose-500 pt-1">۴. حق حذف حساب و داده‌ها</p>
              <p>شما در هر زمان می‌توانید از همین پنجره، کل داده‌های ذخیره‌شده روی سرور و دستگاه خود را به‌صورت دائمی حذف کنید.</p>
            </div>
            <button
              onClick={() => setView('main')}
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold active:scale-95 transition"
            >
              متوجه شدم / بازگشت
            </button>
          </div>
        )}

        {/* ===== تأیید دومرحله‌ای حذف حساب ===== */}
        {view === 'deleteConfirm' && (
          <div className="space-y-3 text-xs leading-relaxed">
            <div className={`p-3.5 rounded-2xl border ${dark ? 'bg-rose-500/10 border-rose-500/30 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
              آیا مطمئن هستید؟ با تأیید این گزینه، تمام اطلاعات شما روی سرور ابری و حافظه این دستگاه برای همیشه پاک می‌شود و قابل بازیابی نیست.
            </div>
            {errorMsg && <p className="text-xs text-rose-500 font-bold">{errorMsg}</p>}
            <div className="grid grid-cols-2 gap-2">
              <button
                disabled={loading}
                onClick={() => setView('main')}
                className={`py-2.5 rounded-xl border text-xs font-bold active:scale-95 transition ${dark ? 'border-slate-700' : 'border-slate-200'}`}
              >
                انصراف
              </button>
              <button
                disabled={loading}
                onClick={handleDeleteAccountData}
                className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold active:scale-95 transition disabled:opacity-50"
              >
                {loading ? 'در حال حذف...' : 'بله، همه را حذف کن'}
              </button>
            </div>
          </div>
        )}

        {/* ===== صفحه اصلی ورود / همگام‌سازی ===== */}
        {view === 'main' && (
          <>
            {!user ? (
              <form onSubmit={handleAuth} className="space-y-3">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setErrorMsg(''); setSyncStatus(''); }}
                    className={`py-2 rounded-xl text-xs font-bold border active:scale-95 transition ${mode === 'login' ? 'bg-indigo-600 border-indigo-600 text-white' : dark ? 'border-slate-700 text-slate-300' : 'border-slate-200 text-slate-600'}`}
                  >
                    ورود
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMode('signup'); setErrorMsg(''); setSyncStatus(''); }}
                    className={`py-2 rounded-xl text-xs font-bold border active:scale-95 transition ${mode === 'signup' ? 'bg-indigo-600 border-indigo-600 text-white' : dark ? 'border-slate-700 text-slate-300' : 'border-slate-200 text-slate-600'}`}
                  >
                    ساخت حساب
                  </button>
                </div>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ایمیل" className={inputCls} dir="ltr" />
                <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="رمز عبور (حداقل ۶ کاراکتر)" className={inputCls} dir="ltr" />

                {/* پیام هشدار عدم امکان بازیابی رمز عبور */}
                <div className={`p-2.5 rounded-xl border text-[11px] flex items-start gap-2 leading-relaxed ${dark ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>لطفاً در انتخاب و نگهداری رمز عبور دقت کنید؛ در حال حاضر امکان بازیابی رمز فراموش‌شده وجود ندارد.</span>
                </div>

                {mode === 'signup' && (
                  <label className="flex items-start gap-2 text-[11px] leading-relaxed cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-1"
                    />
                    <span>
                      <button
                        type="button"
                        onClick={() => setView('privacy')}
                        className="text-indigo-500 font-bold underline"
                      >
                        شرایط استفاده و حریم خصوصی
                      </button>{' '}
                      را مطالعه کرده و می‌پذیرم.
                    </span>
                  </label>
                )}

                {errorMsg && <p className="text-xs text-rose-500 font-bold">{errorMsg}</p>}
                {syncStatus && <p className="text-xs text-emerald-500 font-bold">{syncStatus}</p>}
                <button disabled={loading} type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold active:scale-95 transition disabled:opacity-50">
                  {loading ? 'لطفاً صبر کنید...' : mode === 'login' ? 'ورود به حساب' : 'ثبت‌نام'}
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <div className={`p-3 rounded-2xl border text-xs flex items-center gap-2 ${dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="truncate font-bold" dir="ltr">{user.email}</span>
                </div>

                {errorMsg && <p className="text-xs text-rose-500 font-bold">{errorMsg}</p>}
                {syncStatus && <p className="text-xs text-emerald-500 font-bold">{syncStatus}</p>}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    disabled={loading}
                    onClick={() => uploadToCloud()}
                    className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition disabled:opacity-50"
                  >
                    <Cloud className="w-4 h-4" /> ارسال به ابر
                  </button>
                  <button
                    disabled={loading}
                    onClick={() => downloadFromCloud()}
                    className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition disabled:opacity-50"
                  >
                    <RefreshCw className="w-4 h-4" /> دریافت از ابر
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => setView('privacy')}
                    className={`py-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 active:scale-95 transition ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> حریم خصوصی
                  </button>
                  <button
                    onClick={handleLogout}
                    className={`py-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 text-amber-500 active:scale-95 transition ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}
                  >
                    <LogOut className="w-3.5 h-3.5" /> خروج از حساب
                  </button>
                </div>

                <button
                  onClick={() => setView('deleteConfirm')}
                  className={`w-full py-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 text-rose-500 active:scale-95 transition ${dark ? 'border-rose-500/30 hover:bg-rose-500/10' : 'border-rose-200 hover:bg-rose-50'}`}
                >
                  <Trash2 className="w-3.5 h-3.5" /> حذف حساب کاربری و پاک‌سازی داده‌ها
                </button>
              </div>
            )}

            {!user && (
              <button
                type="button"
                onClick={() => setView('privacy')}
                className={`w-full py-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 active:scale-95 transition ${dark ? 'border-slate-700 text-slate-400 hover:bg-slate-800' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> مطالعه حریم خصوصی و قوانین استفاده
              </button>
            )}
          </>
        )}
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        onClick={() => { setOpen(true); setView('main'); }}
        className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold active:scale-95 transition ${
          user
            ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-500'
            : dark
            ? 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
        }`}
        title="همگام‌سازی ابری و حریم خصوصی"
      >
        {user ? <Cloud className="w-4 h-4" /> : <CloudOff className="w-4 h-4" />}
        <span className="hidden sm:inline">{user ? 'متصل به ابر' : 'ورود / همگام‌سازی'}</span>
      </button>

      {typeof document !== 'undefined' && modalContent && createPortal(modalContent, document.body)}
    </>
  );
}
