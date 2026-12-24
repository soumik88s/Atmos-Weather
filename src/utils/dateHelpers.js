/**
 * Timezone-aware date and time formatters for real-time local city display.
 */

export function formatLocalDateTime(timezone = 'UTC', now = new Date()) {
  try {
    const dateFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
    const timeFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    return {
      date: dateFormatter.format(now),
      time: timeFormatter.format(now),
    };
  } catch {
    return {
      date: now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
      time: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    };
  }
}

/**
 * Formats an Open-Meteo local ISO timestamp (e.g. "2026-04-20T14:00") cleanly without timezone shifting.
 */
export function formatHourLabel(isoString, isNow = false) {
  if (isNow) return 'Now';
  if (!isoString || typeof isoString !== 'string') return '—';
  const parts = isoString.split('T');
  if (parts.length < 2) return '—';
  const [hourStr] = parts[1].split(':');
  const hour = Number(hourStr);
  if (!Number.isFinite(hour)) return '—';
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12} ${period}`;
}

export function formatClockFromIso(isoString) {
  if (!isoString || typeof isoString !== 'string') return '—';
  const parts = isoString.split('T');
  if (parts.length < 2) return '—';
  const [hourStr, minuteStr] = parts[1].split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return '—';
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

export function formatDayLabel(isoDate, index = 0) {
  if (index === 0) return 'Today';
  if (!isoDate || typeof isoDate !== 'string') return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return '—';
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(date);
}

/**
 * Formats seconds/milliseconds elapsed since last weather fetch.
 */
export function formatUpdatedAgo(timestampMs) {
  if (!timestampMs || !Number.isFinite(timestampMs)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - timestampMs) / 1000));
  if (diffSec < 60) return 'Updated just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin === 1) return 'Updated 1 min ago';
  if (diffMin < 60) return `Updated ${diffMin} mins ago`;
  const diffHr = Math.floor(diffMin / 60);
  return diffHr === 1 ? 'Updated 1 hr ago' : `Updated ${diffHr} hrs ago`;
}

/**
 * Computes sun progression ratio (0..1) from current local ISO string and sunrise/sunset ISO strings.
 */
export function getDaylightProgress(currentIso, sunriseIso, sunsetIso) {
  const toMinutes = (iso) => {
    if (!iso || typeof iso !== 'string' || !iso.includes('T')) return null;
    const [h, m] = iso.split('T')[1].split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
    return h * 60 + m;
  };
  const nowMin = toMinutes(currentIso);
  const riseMin = toMinutes(sunriseIso);
  const setMin = toMinutes(sunsetIso);
  if (nowMin === null || riseMin === null || setMin === null || setMin <= riseMin) {
    return null;
  }
  const ratio = (nowMin - riseMin) / (setMin - riseMin);
  return Math.min(1, Math.max(0, ratio));
}
