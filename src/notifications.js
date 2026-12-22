import { LocalNotifications } from '@capacitor/local-notifications';

const CHANNEL_ID = 'zurvan_reminders';

// بررسی و ایجاد کانال نوتیفیکیشن صوتی با اولویت بالا در اندروید
export async function initNotifications() {
  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      await LocalNotifications.requestPermissions();
    }

    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: 'یادآورهای زروان',
      description: 'اعلان‌های دقیق و صوتی برای داروها، روتین‌ها و یادآورهای روزانه',
      importance: 5, // بیشترین اولویت (نمایش بالای صفحه + صدا)
      visibility: 1, // نمایش در صفحه قفل
      sound: 'default',
      vibration: true,
    });
  } catch {
    // در مرورگر وب (خارج از APK) بدون خطا نادیده گرفته می‌شود
  }
}

// تبدیل یک رشته متنی یا عدد به شناسه عددی یکتا برای اندروید
function toNotificationId(rawId) {
  const str = String(rawId);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % 2147483647;
  }
  return Math.abs(hash) || 1;
}

// زمان‌بندی دقیق یک یادآور تکی یا روزانه
// timeStr به فرمت "HH:MM" مثلاً "08:30"
export async function scheduleReminderNotification({
  id,
  title,
  body,
  timeStr,
  daily = true,
  enabled = true,
}) {
  try {
    const numericId = toNotificationId(id);

    // ابتدا اعلان قبلی با همین شناسه را پاک می‌کنیم تا تکراری نشود
    await LocalNotifications.cancel({ notifications: [{ id: numericId }] });

    // اگر خاموش بود یا ساعت معتبر نداشت، فقط لغو شود
    if (!enabled || !timeStr || !timeStr.includes(':')) return;

    const [hourStr, minuteStr] = timeStr.split(':');
    const hour = parseInt(hourStr, 10);
    const minute = parseInt(minuteStr, 10);
    if (Number.isNaN(hour) || Number.isNaN(minute)) return;

    const schedule = daily
      ? {
          on: { hour, minute, second: 0 },
          repeats: true,
          allowWhileIdle: true,
        }
      : {
          at: (() => {
            const d = new Date();
            d.setHours(hour, minute, 0, 0);
            if (d.getTime() <= Date.now()) {
              d.setDate(d.getDate() + 1);
            }
            return d;
          })(),
          allowWhileIdle: true,
        };

    await LocalNotifications.schedule({
      notifications: [
        {
          id: numericId,
          title: title || 'یادآور زروان',
          body: body || 'زمان انجام برنامه یا مصرف دارو رسیده است.',
          channelId: CHANNEL_ID,
          sound: 'default',
          schedule,
        },
      ],
    });
  } catch {
    // نادیده گرفتن در محیط وب
  }
}

// لغو یک یادآور
export async function cancelReminderNotification(id) {
  try {
    const numericId = toNotificationId(id);
    await LocalNotifications.cancel({ notifications: [{ id: numericId }] });
  } catch {
    // نادیده گرفتن در محیط وب
  }
}

// همگام‌سازی خودکار همه‌ی داروها و یادآورهای دارای ساعت
export async function syncAllNotifications(meds = [], reminders = []) {
  try {
    await initNotifications();

    for (const med of meds) {
      if (med?.time) {
        await scheduleReminderNotification({
          id: `med_${med.id}`,
          title: `یادآور دارو: ${med.name || ''}`,
          body: med.dosage ? `مقدار: ${med.dosage}` : 'زمان مصرف دارو رسیده است.',
          timeStr: med.time,
          daily: true,
          enabled: med.enabled !== false,
        });
      }
    }

    for (const rem of reminders) {
      if (rem?.time) {
        await scheduleReminderNotification({
          id: `rem_${rem.id}`,
          title: rem.title || 'یادآور شخصی',
          body: rem.note || 'زمان یادآور رسیده است.',
          timeStr: rem.time,
          daily: Boolean(rem.daily),
          enabled: rem.enabled !== false,
        });
      }
    }
  } catch {
    // نادیده گرفتن در محیط وب
  }
}
