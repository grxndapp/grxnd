export function convertToMilliseconds(
  date: string,
  hour: number,
  minutes: number,
  timePeriod: 'am' | 'pm'
): number {
  // Parse date string (YYYY-MM-DD)
  const [yearStr, monthStr, dayStr] = date.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10) - 1; // JS months are 0-based
  const day = parseInt(dayStr, 10);

  // Convert hour to 24-hour format
  let adjustedHour = hour;
  if (timePeriod === 'pm' && hour < 12) adjustedHour += 12;
  if (timePeriod === 'am' && hour === 12) adjustedHour = 0;

  // Create the Date object
  const dateObj = new Date(year, month, day, adjustedHour, minutes);

  // Return time in milliseconds
  return dateObj.getTime();
}

export function formatMilliseconds(milliseconds: number | string, withoutTime?: boolean, showDay?: boolean, shortHandMonth?: boolean): string {
  const ms = (typeof milliseconds == "string") ? parseInt(milliseconds) : milliseconds;
  const date = new Date(ms);

  const day = date.getDate();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = date.getMinutes();
  const timePeriod = hours >= 12 ? 'pm' : 'am';

  hours = hours % 12;
  if (hours === 0) hours = 12;

  const formattedMinutes = minutes.toString().padStart(2, '0');

  const dayNames = [
    "Sunday", "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday"
  ];

  const dayName = showDay ? `${dayNames[date.getDay()]} ` : "";

  return withoutTime
    ? `${dayName}${day} ${shortHandMonth ? month.substring(0,3) : month} ${year}`
    : `${dayName}${day} ${shortHandMonth ? month.substring(0,3) : month} ${year}, ${hours}:${formattedMinutes} ${timePeriod}`
}

export function getWeekRange(date?: Date) {
  const start = new Date(date ?? new Date());
  const day = start.getDay();

  // Monday as the first day of the week
  const diff = (day + 6) % 7;

  start.setDate(start.getDate() - diff);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

export function timeAgo(date: number): string {
  const now = Date.now();
  const past = new Date(date).getTime();

  if (Number.isNaN(past)) return "Invalid date";

  const seconds = Math.max(0, Math.floor((now - past) / 1000));

  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);
  if (days < 30) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  const months = Math.floor(days / 30);
  if (months < 12) {
    return `${months} month${months === 1 ? "" : "s"} ago`;
  }

  const years = Math.floor(days / 365);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

export function getToday (timezone?: string) {
  const format = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  return format.format(new Date(Date.now()));
}

export function formatDuration (minutes: number): string {
  if (minutes >= 300) return "5+ hours";

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return [
    hours > 0 && `${hours} hour${hours !== 1 ? "s" : ""}`,
    remainingMinutes > 0 &&
      `${remainingMinutes} min${remainingMinutes !== 1 ? "s" : ""}`,
  ]
    .filter(Boolean)
    .join(" ") || "0 mins";
}

export function compareDates (date1: Date | string, date2: Date | string, type: "date-eq" | "earlier" | "later") {
  try {
    const cleanedDate1 = new Date(date1); 
    const cleanedDate2 = new Date(date2); 
    if (type == "date-eq") {
      return (cleanedDate1.toDateString() == cleanedDate2.toDateString());
    } else if (type == "earlier") {
      return (cleanedDate1.toDateString() < cleanedDate2.toDateString());
    } else if (type == "later") {
      return (cleanedDate1.toDateString() > cleanedDate2.toDateString());
    }
  } catch (err) {
    console.log(err);
    return false;
  }
}