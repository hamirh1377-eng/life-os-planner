import React, { useState, useEffect } from 'react';
import { Cloud, CloudOff, LogOut, RefreshCw, X, CheckCircle2 } from 'lucide-react';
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
];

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

export default function CloudSync({ dark }) {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('login'); // login | signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      setSyncStatus('دریافت شد! صفحه در حال به‌روزرسانی است...');
      setTimeout(() => window.location.reload(), 700);
    } else {
      setSyncStatus('هنوز داده‌ای روی ابر ندارید. روی «ارسال به ابر» بزنید.');
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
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
  };

  const inputCls = dark
    ? 'w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'
    : 'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900';

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition ${
          user
            ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-500'
            : dark
            ? 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
        }`}
        title="همگام‌سازی ابری"
      >
        {user ? <Cloud className="w-4 h-4" /> : <CloudOff className="w-4 h-4" />}
        <span className="hidden sm:inline">{user ? 'متصل به ابر' : 'ورود / همگام‌سازی'}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" dir="rtl">
          <div className={`w-full max-w-sm rounded-3xl border shadow-2xl p-5 space-y-4 ${dark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Cloud className="w-5 h-5 text-indigo-500" /> همگام‌سازی ابری
              </h3>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-xl hover:bg-slate-500/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!user ? (
              <form onSubmit={handleAuth} className="space-y-3">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setErrorMsg(''); }}
                    className={`py-2 rounded-xl text-xs font-bold border ${mode === 'login' ? 'bg-indigo-600 border-indigo-600 text-white' : dark ? 'border-slate-700' : 'border-slate-200'}`}
                  >
                    ورود
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMode('signup'); setErrorMsg(''); }}
                    className={`py-2 rounded-xl text-xs font-bold border ${mode === 'signup' ? 'bg-indigo-600 border-indigo-600 text-white' : dark ? 'border-slate-700' : 'border-slate-200'}`}
                  >
                    ساخت حساب
                  </button>
                </div>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ایمیل" className={inputCls} dir="ltr" />
                <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="رمز عبور (حداقل ۶ کاراکتر)" className={inputCls} dir="ltr" />
                {errorMsg && <p className="text-xs text-rose-500 font-bold">{errorMsg}</p>}
                {syncStatus && <p className="text-xs text-emerald-500 font-bold">{syncStatus}</p>}
                <button disabled={loading} type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold transition disabled:opacity-50">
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
                    className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <Cloud className="w-4 h-4" /> ارسال به ابر
                  </button>
                  <button
                    disabled={loading}
                    onClick={() => downloadFromCloud()}
                    className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <RefreshCw className="w-4 h-4" /> دریافت از ابر
                  </button>
                </div>

                <p className={`text-[11px] leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  روی دستگاهی که اطلاعاتتان روی آن است بزنید <strong>«ارسال به ابر»</strong>. سپس روی دستگاه دیگر (مثلاً گوشی) وارد شوید و بزنید <strong>«دریافت از ابر»</strong>.
                </p>

                <button
                  onClick={handleLogout}
                  className={`w-full py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 text-rose-500 ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}
                >
                  <LogOut className="w-4 h-4" /> خروج از حساب
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}