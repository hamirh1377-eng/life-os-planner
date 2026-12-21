import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Copy,
  Check,
  ShoppingCart,
  Flame,
  CalendarDays,
  Trash2,
  LogOut,
} from 'lucide-react';

const STORAGE_KEY = 'lifeos_public_v1_together';

function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default function Together({ dark }) {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : { room: null, items: [], shopping: [] };
    } catch {
      return { room: null, items: [], shopping: [] };
    }
  });

  const [roomName, setRoomName] = useState('');
  const [inviteInput, setInviteInput] = useState('');
  const [copied, setCopied] = useState(false);

  const [subTab, setSubTab] = useState('shared'); // 'shared' | 'shopping'
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemType, setNewItemType] = useState('routine'); // 'routine' | 'challenge'
  const [newShopTitle, setNewShopTitle] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }, [data]);

  const cardCls = dark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/80 text-slate-900 shadow-sm';
  const inputCls = dark
    ? 'w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'
    : 'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900';

  const createRoom = (e) => {
    e.preventDefault();
    if (!roomName.trim()) return;
    setData({
      room: {
        name: roomName.trim(),
        code: generateInviteCode(),
        members: ['شما'],
        createdAt: new Date().toISOString(),
      },
      items: [],
      shopping: [],
    });
    setRoomName('');
  };

  const joinRoom = (e) => {
    e.preventDefault();
    const code = inviteInput.trim().toUpperCase();
    if (code.length < 4) return;
    setData({
      room: {
        name: `اتاق مشترک (${code})`,
        code,
        members: ['شما', 'همراه'],
        createdAt: new Date().toISOString(),
      },
      items: [],
      shopping: [],
    });
    setInviteInput('');
  };

  const copyCode = () => {
    if (!data.room?.code) return;
    navigator.clipboard?.writeText(data.room.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const leaveRoom = () => {
    if (!window.confirm('از این اتاق مشترک خارج شوید؟')) return;
    setData({ room: null, items: [], shopping: [] });
  };

  const addSharedItem = (e) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;
    const item = {
      id: Date.now().toString(),
      title: newItemTitle.trim(),
      type: newItemType,
      doneToday: false,
      streak: 0,
    };
    setData((prev) => ({ ...prev, items: [item, ...prev.items] }));
    setNewItemTitle('');
  };

  const toggleSharedItem = (id) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((it) => {
        if (it.id !== id) return it;
        const nextDone = !it.doneToday;
        return {
          ...it,
          doneToday: nextDone,
          streak: nextDone ? it.streak + 1 : Math.max(0, it.streak - 1),
        };
      }),
    }));
  };

  const removeSharedItem = (id) => {
    setData((prev) => ({ ...prev, items: prev.items.filter((it) => it.id !== id) }));
  };

  const addShopItem = (e) => {
    e.preventDefault();
    if (!newShopTitle.trim()) return;
    const item = { id: Date.now().toString(), title: newShopTitle.trim(), bought: false };
    setData((prev) => ({ ...prev, shopping: [item, ...prev.shopping] }));
    setNewShopTitle('');
  };

  const toggleShopItem = (id) => {
    setData((prev) => ({
      ...prev,
      shopping: prev.shopping.map((s) => (s.id === id ? { ...s, bought: !s.bought } : s)),
    }));
  };

  const removeShopItem = (id) => {
    setData((prev) => ({ ...prev, shopping: prev.shopping.filter((s) => s.id !== id) }));
  };

  if (!data.room) {
    return (
      <div className="space-y-4">
        <section className={`p-5 rounded-3xl border text-center space-y-2 ${cardCls}`}>
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-base">بخش مشترک («با هم»)</h3>
          <p className={`text-xs leading-relaxed max-w-md mx-auto ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            برای داشتن روتین، چالش و لیست خرید مشترک با دوست، پارتنر یا هم‌اتاقی، یک اتاق بسازید یا با کد دعوت وارد شوید.
          </p>
        </section>

        <div className="grid sm:grid-cols-2 gap-4">
          <form onSubmit={createRoom} className={`p-5 rounded-3xl border space-y-3 ${cardCls}`}>
            <h4 className="font-bold text-sm">ساخت اتاق جدید</h4>
            <input
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              placeholder="مثلاً: خانه، باشگاه، مطالعه..."
              className={inputCls}
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition"
            >
              ساخت اتاق و دریافت کد دعوت
            </button>
          </form>

          <form onSubmit={joinRoom} className={`p-5 rounded-3xl border space-y-3 ${cardCls}`}>
            <h4 className="font-bold text-sm">ورود با کد دعوت</h4>
            <input
              value={inviteInput}
              onChange={(e) => setInviteInput(e.target.value.toUpperCase())}
              placeholder="مثلاً: AB3X9K"
              className={`${inputCls} uppercase tracking-widest text-center font-bold`}
            />
            <button
              type="submit"
              className={`w-full py-2.5 rounded-xl border text-xs font-bold transition ${dark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-100'}`}
            >
              پیوستن به اتاق
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className={`p-4 sm:p-5 rounded-3xl border flex items-center justify-between flex-wrap gap-3 ${cardCls}`}>
        <div>
          <h3 className="font-extrabold text-base flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-500" />
            {data.room.name}
          </h3>
          <p className={`text-xs mt-0.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            اعضا: {data.room.members.join('، ')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyCode}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-extrabold tracking-widest ${dark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}
            title="کپی کد دعوت"
          >
            {data.room.code}
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 opacity-60" />}
          </button>
          <button
            onClick={leaveRoom}
            className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10"
            title="خروج از اتاق"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </section>

      <div className={`p-1.5 rounded-2xl border inline-flex gap-1 ${cardCls}`}>
        <button
          onClick={() => setSubTab('shared')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${subTab === 'shared' ? (dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white') : dark ? 'text-slate-400' : 'text-slate-600'}`}
        >
          <CalendarDays className="w-4 h-4" /> روتین و چالش مشترک
        </button>
        <button
          onClick={() => setSubTab('shopping')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${subTab === 'shopping' ? (dark ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white') : dark ? 'text-slate-400' : 'text-slate-600'}`}
        >
          <ShoppingCart className="w-4 h-4" /> خرید مشترک
        </button>
      </div>

      {subTab === 'shared' ? (
        <section className={`p-4 sm:p-5 rounded-3xl border space-y-4 ${cardCls}`}>
          <form onSubmit={addSharedItem} className="flex flex-col sm:flex-row gap-2">
            <input
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              placeholder="مثلاً: پیاده‌روی عصر یا کتاب خواندن..."
              className={inputCls}
            />
            <select
              value={newItemType}
              onChange={(e) => setNewItemType(e.target.value)}
              className={`sm:w-36 px-3 py-2.5 rounded-xl border text-xs font-bold ${dark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
            >
              <option value="routine">روتین</option>
              <option value="challenge">چالش</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1 shrink-0"
            >
              <Plus className="w-4 h-4" /> افزودن
            </button>
          </form>

          {data.items.length === 0 ? (
            <p className={`text-xs text-center py-6 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              هنوز روتین یا چالش مشترکی اضافه نشده است.
            </p>
          ) : (
            <div className="space-y-2.5">
              {data.items.map((it) => (
                <div
                  key={it.id}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${it.doneToday ? (dark ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200') : dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                >
                  <button onClick={() => toggleSharedItem(it.id)} className="flex items-center gap-3 flex-1 text-right">
                    <div className={`w-5 h-5 rounded-lg flex items-center justify-center border shrink-0 ${it.doneToday ? 'bg-emerald-500 border-emerald-500 text-white' : dark ? 'border-slate-600' : 'border-slate-300 bg-white'}`}>
                      {it.doneToday && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${it.doneToday ? 'line-through opacity-60' : ''}`}>{it.title}</p>
                      <p className="text-[11px] opacity-60 flex items-center gap-1.5">
                        {it.type === 'challenge' ? 'چالش' : 'روتین'}
                        <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                          <Flame className="w-3 h-3" /> {it.streak.toLocaleString('fa-IR')} روز
                        </span>
                      </p>
                    </div>
                  </button>
                  <button onClick={() => removeSharedItem(it.id)} className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className={`p-4 sm:p-5 rounded-3xl border space-y-4 ${cardCls}`}>
          <form onSubmit={addShopItem} className="flex gap-2">
            <input
              value={newShopTitle}
              onChange={(e) => setNewShopTitle(e.target.value)}
              placeholder="نام کالای مورد نیاز..."
              className={inputCls}
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-1 shrink-0"
            >
              <Plus className="w-4 h-4" /> افزودن
            </button>
          </form>

          {data.shopping.length === 0 ? (
            <p className={`text-xs text-center py-6 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              لیست خرید مشترک خالی است.
            </p>
          ) : (
            <div className="space-y-2">
              {data.shopping.map((s) => (
                <div
                  key={s.id}
                  className={`p-3 rounded-2xl border flex items-center justify-between ${s.bought ? 'opacity-60' : ''} ${dark ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
                >
                  <button onClick={() => toggleShopItem(s.id)} className="flex items-center gap-3 flex-1 text-right">
                    <div className={`w-5 h-5 rounded-lg flex items-center justify-center border shrink-0 ${s.bought ? 'bg-emerald-500 border-emerald-500 text-white' : dark ? 'border-slate-600' : 'border-slate-300 bg-white'}`}>
                      {s.bought && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <span className={`text-sm font-bold ${s.bought ? 'line-through' : ''}`}>{s.title}</span>
                  </button>
                  <button onClick={() => removeShopItem(s.id)} className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
