import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  parse,
  format,
  isWithinInterval,
  isSameDay,
  parseISO,
  differenceInMonths,
} from 'date-fns';
import type { CalendarEvent } from '../types';

/**
 * Generate all days to display for a given month (including padding days from prev/next month)
 */
export function getMonthDays(monthStr: string): Date[] {
  const monthDate = parse(monthStr, 'yyyy-MM', new Date());
  const monthStart = startOfMonth(monthDate);
  const monthEnd = endOfMonth(monthDate);
  
  // Get the full weeks that contain this month (Sunday to Saturday)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  
  return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
}

/**
 * Get the month string for display
 */
export function getMonthLabel(monthStr: string): string {
  const date = parse(monthStr, 'yyyy-MM', new Date());
  return format(date, 'yyyy년 M월');
}

/**
 * Get months between startMonth and endMonth (inclusive)
 */
export function getMonthsInRange(startMonth: string, endMonth: string): string[] {
  const months: string[] = [];
  const startDate = parse(startMonth, 'yyyy-MM', new Date());
  const endDate = parse(endMonth, 'yyyy-MM', new Date());
  
  const monthCount = differenceInMonths(endDate, startDate) + 1;
  
  for (let i = 0; i < Math.max(1, monthCount); i++) {
    months.push(format(addMonths(startDate, i), 'yyyy-MM'));
  }
  
  return months;
}

/**
 * Get consecutive months starting from the given month (legacy support)
 */
export function getConsecutiveMonths(startMonth: string, count: number): string[] {
  const months: string[] = [];
  const startDate = parse(startMonth, 'yyyy-MM', new Date());
  
  for (let i = 0; i < count; i++) {
    months.push(format(addMonths(startDate, i), 'yyyy-MM'));
  }
  
  return months;
}

/**
 * Check if a date is within an event's range
 */
export function isDateInEventRange(date: Date, event: CalendarEvent): boolean {
  const eventStart = parseISO(event.startDate);
  const eventEnd = event.endDate ? parseISO(event.endDate) : eventStart;
  
  return isWithinInterval(date, { start: eventStart, end: eventEnd });
}

/**
 * Check if a date is the start of an event
 */
export function isEventStart(date: Date, event: CalendarEvent): boolean {
  return isSameDay(date, parseISO(event.startDate));
}

/**
 * Check if a date is the end of an event
 */
export function isEventEnd(date: Date, event: CalendarEvent): boolean {
  const eventEnd = event.endDate ? parseISO(event.endDate) : parseISO(event.startDate);
  return isSameDay(date, eventEnd);
}

/**
 * Get all events that include a specific date
 */
export function getEventsForDate(date: Date, events: CalendarEvent[]): CalendarEvent[] {
  return events.filter(event => isDateInEventRange(date, event));
}

/**
 * Check if date belongs to the specified month
 */
export function isInMonth(date: Date, monthStr: string): boolean {
  return format(date, 'yyyy-MM') === monthStr;
}

/**
 * Format date for display
 */
export function formatDateForInput(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Check if the event spans multiple days
 */
export function isMultiDayEvent(event: CalendarEvent): boolean {
  if (!event.endDate) return false;
  return event.startDate !== event.endDate;
}

/**
 * Sort events by start date (descending for display)
 */
export function sortEventsByDate(events: CalendarEvent[], ascending = false): CalendarEvent[] {
  return [...events].sort((a, b) => {
    const dateA = new Date(a.startDate).getTime();
    const dateB = new Date(b.startDate).getTime();
    return ascending ? dateA - dateB : dateB - dateA;
  });
}

/**
 * Get remaining days in event from the given date (for span width calculation)
 * Returns the number of days until end of event or end of week, whichever comes first
 */
export function getEventSpanDays(date: Date, event: CalendarEvent): number {
  const eventEnd = event.endDate ? parseISO(event.endDate) : parseISO(event.startDate);
  const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
  const daysUntilEndOfWeek = 6 - dayOfWeek; // Days until Saturday

  // Calculate days until event ends
  const timeDiff = eventEnd.getTime() - date.getTime();
  const daysUntilEventEnd = Math.floor(timeDiff / (1000 * 60 * 60 * 24));

  // Return the minimum of days until end of week or end of event + 1 (inclusive)
  return Math.min(daysUntilEndOfWeek, daysUntilEventEnd) + 1;
}
