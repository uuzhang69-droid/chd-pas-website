import { currentMonthDates } from "./current-month";
import type { ScheduleData } from "./sessions";
import { CLASS_CALENDAR_MONTHS, computeWeekDates, weekRangeLabel } from "./utils";

export type CalendarLayout = "week" | "month" | "list";

/**
 * "home": the homepage calendar, always the current London month and no navigation.
 * "timetable": the Timetable page, which can be browsed month by month.
 */
export type CalendarMode = "home" | "timetable";

const keyOf = (date: Date) => date.toISOString().slice(0, 10);
const parse = (key: string) => new Date(`${key}T00:00:00Z`);

/**
 * Whole Monday-to-Sunday weeks that cover the month of `anchor`: the first week starts on the Monday on or before the 1st, the last
 * week ends on the Sunday on or after the final day, so no week is cut short and no extra empty week is added. The days that belong
 * to the neighbouring months are real dates, and real activities on them are shown.
 */
export function monthWeekDates(anchor: string): Date[] {
    const month = currentMonthDates(anchor, "month");
    const first = computeWeekDates(month[0])[0];
    const last = computeWeekDates(month[month.length - 1])[6];
    const days = Math.round((last.getTime() - first.getTime()) / 86_400_000) + 1;
    return Array.from({ length: days }, (_, index) => {
        const date = new Date(first);
        date.setUTCDate(first.getUTCDate() + index);
        return date;
    });
}

/**
 * The dates on screen. Only these dates are generated: a month, or a week, never a longer run.
 * All arithmetic is on UTC calendar dates (YYYY-MM-DD), so the clocks changing in March and October cannot move a day.
 * - Month (homepage and Timetable page alike): the month as complete Monday-to-Sunday weeks, including the neighbouring months' days
 *   in the first and last week.
 * - Week: the complete week, whatever months or years it spans.
 * - List: the month's own days only.
 * One implementation serves both pages; `mode` decides only what can be browsed, never which dates a layout shows.
 */
export function visibleDates(
    anchor: string,
    layout: CalendarLayout,
    mode: CalendarMode,
): Date[] {
    void mode;
    if (layout === "week") return computeWeekDates(parse(anchor));
    if (layout === "month") return monthWeekDates(anchor);
    return currentMonthDates(anchor, "month");
}

/** True for a day that belongs to a neighbouring month of the month being shown (only possible in the Month view). */
export function isOutsideMonth(date: Date, anchor: string): boolean {
    return keyOf(date).slice(0, 7) !== anchor.slice(0, 7);
}

/** True when the dates on screen cover more than one calendar month. */
export function spansMonths(dates: readonly Date[]): boolean {
    return dates.some(
        (date) => keyOf(date).slice(0, 7) !== keyOf(dates[0]).slice(0, 7),
    );
}

/** Moves the anchor by whole months (Month and List) or whole weeks (Week), across month and year boundaries. */
export function shiftAnchor(
    anchor: string,
    layout: CalendarLayout,
    delta: number,
): string {
    const date = parse(anchor);
    if (layout === "week") {
        date.setUTCDate(date.getUTCDate() + 7 * delta);
        return keyOf(date);
    }
    return keyOf(
        new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + delta, 1)),
    );
}

/**
 * Heading for the dates on screen, in British date style, the same on both pages.
 * - Week: the real range, "23–29 November 2026", "30 November – 6 December 2026", "28 December 2026 – 3 January 2027".
 * - Month and List: the month being shown ("November 2026"), taken from `anchor`, never from the first or last day on screen, so a
 *   month view that includes neighbouring days is still named after its own month.
 * The year is returned separately so it can be styled; the page puts a real space between the two.
 */
export function calendarTitle(
    dates: readonly Date[],
    layout: CalendarLayout,
    anchor: string,
): { main: string; year?: string } {
    const first = dates[0];
    const last = dates[dates.length - 1];
    if (!first || !last) return { main: "Timetable" };
    if (layout === "week") return { main: weekRangeLabel(first, last) };
    const month = parse(anchor);
    return {
        main: CLASS_CALENDAR_MONTHS[month.getUTCMonth()],
        year: String(month.getUTCFullYear()),
    };
}

/** Plain text of the heading, with a real space between month and year. */
export function calendarTitleText(title: { main: string; year?: string }): string {
    return title.year ? `${title.main} ${title.year}` : title.main;
}

/** The earliest confirmed activity on the calendar: a dated class, an event session or the start of a recurring record. */
export function earliestRecordedDate(
    data: ScheduleData | undefined,
    events: readonly { date: string }[] = [],
): string | undefined {
    const dates = [
        ...(data?.datedClasses ?? []).map((item) => item.date),
        ...(data?.classes ?? []).flatMap((item) =>
            !Array.isArray(item) && item.startDate ? [item.startDate] : [],
        ),
        ...events.map((item) => item.date),
    ].filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date));
    return dates.toSorted()[0];
}

/** How far back the Timetable page may be browsed: the month and the calendar week that contain the earliest record. */
export type HistoryBounds = { monthStart: string; weekStart: string };

export function historyBounds(earliest: string | undefined): HistoryBounds | undefined {
    if (!earliest) return undefined;
    const date = parse(earliest);
    return {
        monthStart: keyOf(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))),
        weekStart: keyOf(computeWeekDates(date)[0]),
    };
}

/** Keeps an anchor inside the supported history, whichever layout is chosen, so switching layouts cannot go earlier. */
export function clampAnchor(
    anchor: string,
    layout: CalendarLayout,
    bounds: HistoryBounds | undefined,
): string {
    if (!bounds) return anchor;
    const lower = layout === "week" ? bounds.weekStart : bounds.monthStart;
    return anchor < lower ? lower : anchor;
}

/** False when a step back would leave the supported history. Steps forward are never limited. */
export function canShift(
    anchor: string,
    layout: CalendarLayout,
    delta: number,
    bounds: HistoryBounds | undefined,
): boolean {
    if (!bounds || delta >= 0) return true;
    const target = shiftAnchor(anchor, layout, delta);
    return layout === "week"
        ? keyOf(computeWeekDates(parse(target))[0]) >= bounds.weekStart
        : target >= bounds.monthStart;
}
