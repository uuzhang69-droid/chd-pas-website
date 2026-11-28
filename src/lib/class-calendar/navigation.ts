import { currentMonthDates } from "./current-month";
import type { ScheduleData } from "./sessions";
import { CLASS_CALENDAR_MONTHS, computeWeekDates } from "./utils";

export type CalendarLayout = "week" | "month" | "list";

/**
 * "home": the homepage calendar, always the current London month and no navigation.
 * "timetable": the Timetable page, which can be browsed month by month.
 */
export type CalendarMode = "home" | "timetable";

const keyOf = (date: Date) => date.toISOString().slice(0, 10);
const parse = (key: string) => new Date(`${key}T00:00:00Z`);

/**
 * The dates on screen. Only these dates are generated: a month, or a week, never a longer run.
 * All arithmetic is on UTC calendar dates (YYYY-MM-DD), so the clocks changing in March and October cannot move a day.
 * The homepage keeps its current-month rule (a week is clipped to the month); the Timetable page shows whole weeks.
 */
export function visibleDates(
    anchor: string,
    layout: CalendarLayout,
    mode: CalendarMode,
): Date[] {
    if (mode === "home") return currentMonthDates(anchor, layout);
    if (layout === "week") return computeWeekDates(parse(anchor));
    return currentMonthDates(anchor, "month");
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

/** Heading for the dates on screen. The Timetable page names the whole week; elsewhere it is the month. */
export function calendarTitle(
    dates: readonly Date[],
    layout: CalendarLayout,
    mode: CalendarMode,
): { main: string; year?: string } {
    const first = dates[0];
    const last = dates[dates.length - 1];
    if (!first || !last) return { main: "Timetable" };
    if (mode === "timetable" && layout === "week") {
        const month = (date: Date) => CLASS_CALENDAR_MONTHS[date.getUTCMonth()];
        const sameMonth =
            first.getUTCMonth() === last.getUTCMonth() &&
            first.getUTCFullYear() === last.getUTCFullYear();
        const sameYear = first.getUTCFullYear() === last.getUTCFullYear();
        const start = sameMonth
            ? String(first.getUTCDate())
            : `${first.getUTCDate()} ${month(first)}${sameYear ? "" : ` ${first.getUTCFullYear()}`}`;
        return {
            main: `${start} to ${last.getUTCDate()} ${month(last)}`,
            year: String(last.getUTCFullYear()),
        };
    }
    return {
        main: CLASS_CALENDAR_MONTHS[first.getUTCMonth()],
        year: String(first.getUTCFullYear()),
    };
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
