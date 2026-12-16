const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
export const MAX_ADVANCE_DAYS = 14;

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseIsoDate(isoDate) {
  if (typeof isoDate !== 'string') return null;
  const match = ISO_DATE_RE.exec(isoDate);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayIsoDate(now = new Date()) {
  return toIsoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
}

export function addDaysIsoDate(isoDate, days) {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) return null;
  parsed.setDate(parsed.getDate() + days);
  return toIsoDate(parsed);
}

export function formatVietnameseDate(isoDate) {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) return isoDate;
  const weekday = WEEKDAYS[parsed.getDay()];
  const dd = String(parsed.getDate()).padStart(2, '0');
  const mm = String(parsed.getMonth() + 1).padStart(2, '0');
  return `${weekday}, ${dd}/${mm}`;
}

/**
 * Validate a booking date against today and the 14-day advance limit.
 * Returns null if valid, or a Vietnamese error string if invalid.
 */
export function validateBookingDate(isoDate, {now = new Date(), enforceMaxAdvance = true} = {}) {
  if (!parseIsoDate(isoDate)) {
    return 'Ngày đặt phòng không hợp lệ';
  }
  const today = getTodayIsoDate(now);
  if (isoDate < today) {
    return 'Không thể đặt ngày trong quá khứ';
  }
  if (enforceMaxAdvance) {
    const maxDate = addDaysIsoDate(today, MAX_ADVANCE_DAYS);
    if (isoDate > maxDate) {
      return `Chỉ được đặt trước tối đa ${MAX_ADVANCE_DAYS} ngày (ngày xa nhất còn đặt được: ${formatVietnameseDate(maxDate)})`;
    }
  }
  return null;
}
