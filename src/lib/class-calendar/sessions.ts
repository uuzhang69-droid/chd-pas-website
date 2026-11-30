import type {
    ActivityType,
    EventCard,
    EventSession,
} from "../../content/types";
import {
    SCHOOL_VENUE_ID,
    resolveVenueId,
    spaceName,
    venueName,
} from "../../content/venues";
import { isPublicEvent } from "../../content/event-visibility";
import { eventWindow } from "../events/event-dates";
import type { ScheduleEntry } from "./utils";

export type WeeklyClass = {
    id?: string;
    day: number;
    start: string;
    end: string;
    name: string;
    style: string;
    /** First date the record applies (inclusive). Leave out for a record that always applied. */
    startDate?: string;
    /** Last date the record applies (inclusive). Leave out for an ongoing class: it simply keeps recurring. */
    endDate?: string;
    /** A note for whoever maintains the timetable, for example why a record was corrected. It is never shown to visitors. */
    note?: string;
    /** One-day cancellations. */
    cancelledDates?: string[];
    /** One-day time changes: the class still runs that day, at these times instead. */
    timeChanges?: { date: string; start?: string; end?: string }[];
    type?: ActivityType;
    venueId?: string;
    spaceId?: string;
    /** Optional link to a detail page, e.g. a one-off workshop event. */
    href?: string;
    /** Full event title when `name` is a short calendar label. */
    title?: string;
    teacher?: string;
    /** Admission note for one-off events, e.g. "Free admission". */
    admission?: string;
    /** External booking page for one-off workshops that are booked off-site. */
    bookingUrl?: string;
    /** Booking link not available yet: show no booking action (not the ClassManager dialog). */
    bookingPending?: boolean;
};
export type DatedClass = Omit<
    WeeklyClass,
    "day" | "startDate" | "endDate" | "cancelledDates"
> & {
    date: string;
    cancelled?: boolean;
};
/**
 * A period when the school is closed, both dates included (London dates, YYYY-MM-DD).
 * Regular weekly classes do not run on these dates and their records stay untouched.
 * Dated one-off classes and events are not hidden: a special event stays unless it is cancelled itself.
 */
export type ClosurePeriod = {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    /** Public wording shown above the calendar while the period is on screen. */
    message: string;
};
export type ScheduleData = {
    classes: (ScheduleEntry | WeeklyClass)[];
    datedClasses?: DatedClass[];
    closures?: ClosurePeriod[];
};

/** The closure covering a date, if any. */
export function closureOn(
    closures: readonly ClosurePeriod[] | undefined,
    date: string,
): ClosurePeriod | undefined {
    return closures?.find(
        (closure) => date >= closure.startDate && date <= closure.endDate,
    );
}

/** Closures that touch any of the given dates, in start order. */
export function closuresForDates(
    closures: readonly ClosurePeriod[] | undefined,
    dates: readonly Date[],
): ClosurePeriod[] {
    const keys = dates.map((date) => date.toISOString().slice(0, 10));
    return (closures ?? [])
        .filter((closure) => keys.some((key) => closureOn([closure], key)))
        .toSorted((a, b) => a.startDate.localeCompare(b.startDate));
}
export type CalendarSession = {
    id: string;
    date: string;
    day: number;
    start: string;
    end: string;
    name: string;
    style: string;
    type: ActivityType;
    venueBooking: boolean;
    room?: string;
    href?: string;
    title?: string;
    teacher?: string;
    admission?: string;
    /** Opens in a new tab; used by one-off workshops booked on another site. */
    bookingUrl?: string;
    bookingPending?: boolean;
    /** Type or series line for event cards, e.g. "Lunchtime Concert Series". */
    label?: string;
    private?: boolean;
    location?: string;
    occupancyStart?: string;
    occupancyEnd?: string;
    allDay?: boolean;
    /** Start is confirmed, duration is not: show the start only. */
    endUnconfirmed?: boolean;
};
export type ActivityFilter = "all" | ActivityType | "venue-booking";

function validDate(value: string | undefined): value is string {
    return (
        !!value &&
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        !Number.isNaN(Date.parse(value)) &&
        new Date(value).toISOString().slice(0, 10) === value
    );
}
function validTime(value: string | undefined): value is string {
    return !!value && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}
function dayIndex(date: string): number {
    return (new Date(date).getUTCDay() + 6) % 7;
}

/** Only this safe projection is passed to the browser. No private titles or customer metadata. */
export function schoolEventSessions(
    events: readonly EventCard[],
    privateBookings: readonly EventSession[] = [],
): CalendarSession[] {
    const records = events.flatMap((event) =>
        (event.sessions ?? []).filter(
            (session) => session.eventSlug === event.slug,
        ),
    );
    const unique = new Map<string, CalendarSession>();
    const titleBySlug = new Map(
        events.map((event) => [event.slug, event.title]),
    );
    for (const session of [
        ...records,
        ...privateBookings.filter((session) => session.private),
    ]) {
        const atSchool = resolveVenueId(session.venueId) === SCHOOL_VENUE_ID;
        const completeTime =
            validTime(session.start) &&
            validTime(session.end) &&
            session.end > session.start;
        /* An explicit opt-in: a confirmed start with no confirmed end is listed by its start time only. */
        const startOnly =
            session.endUnconfirmed === true &&
            validTime(session.start) &&
            !session.end &&
            !session.private;
        if (
            !isPublicEvent(session.eventSlug) ||
            session.published !== true ||
            session.cancelled ||
            session.calendarVisible === false ||
            !validDate(session.date) ||
            (!atSchool &&
                (session.private ||
                    session.calendarVisible !== true ||
                    !resolveVenueId(session.venueId))) ||
            (!completeTime && !startOnly && session.allDay !== true)
        )
            continue;
        unique.set(session.id, {
            id: session.id,
            date: session.date,
            day: dayIndex(session.date),
            start: session.start ?? "",
            end: session.end ?? "",
            allDay: session.allDay === true,
            endUnconfirmed: startOnly || undefined,
            location: venueName(session.venueId) ?? "Venue to be confirmed",
            name: session.private ? "Private booking" : session.title,
            style: session.private ? "" : (session.style ?? ""),
            type: session.type,
            venueBooking:
                atSchool && completeTime && session.venueBooking === true,
            private: session.private,
            label: session.private
                ? undefined
                : titleBySlug.get(session.eventSlug),
            room: spaceName(session.spaceId, session.venueId),
            href: session.private
                ? undefined
                : `/events/${session.eventSlug}#session-${session.id}`,
            occupancyStart:
                atSchool &&
                completeTime &&
                validTime(session.setupStart) &&
                session.setupStart < session.start!
                    ? session.setupStart
                    : undefined,
            occupancyEnd:
                atSchool &&
                completeTime &&
                validTime(session.teardownEnd) &&
                session.teardownEnd > session.end!
                    ? session.teardownEnd
                    : undefined,
        });
    }
    return [...unique.values()];
}

/**
 * Single-day events that opt in with `calendar` and have a confirmed start and end time.
 * Events with EventSession records are handled by `schoolEventSessions`, so nothing appears twice.
 */
export function eventCalendarSessions(
    events: readonly EventCard[],
): CalendarSession[] {
    const sessions: CalendarSession[] = [];
    for (const event of events) {
        if (
            !event.calendar ||
            event.isSeries ||
            (event.sessions?.length ?? 0) > 0 ||
            !isPublicEvent(event.slug)
        )
            continue;
        const window = eventWindow(event);
        if (
            !window ||
            !window.startTime ||
            !window.endTime ||
            window.startDate !== window.endDate ||
            window.endTime <= window.startTime
        )
            continue;
        sessions.push({
            id: `event-${event.id}`,
            date: window.startDate,
            day: dayIndex(window.startDate),
            start: window.startTime,
            end: window.endTime,
            name: event.calendar.name,
            title: event.title,
            teacher: event.teacher,
            style: event.calendar.style,
            type: event.calendar.type ?? "event",
            venueBooking: false,
            href: `/events/${event.slug}`,
            admission: event.calendar.admission,
            label: event.calendar.label ?? event.calendar.name,
        });
    }
    return sessions;
}

/** Everything the Timetable shows from Events data: session records plus opted-in single events. */
export function calendarSessionsForEvents(
    events: readonly EventCard[],
    privateBookings: readonly EventSession[] = [],
): CalendarSession[] {
    const unique = new Map(
        [
            ...schoolEventSessions(events, privateBookings),
            ...eventCalendarSessions(events),
        ].map((session) => [session.id, session]),
    );
    return [...unique.values()];
}

export function sessionsForDates(
    data: ScheduleData,
    dates: Date[],
    events: readonly CalendarSession[] = [],
): CalendarSession[] {
    const sessions: CalendarSession[] = [];
    const keys = new Set(dates.map((date) => date.toISOString().slice(0, 10)));
    for (const date of keys) {
        const day = dayIndex(date);
        /* Regular weekly classes do not run while the school is closed. */
        const closed = closureOn(data.closures, date) !== undefined;
        const add = (item: WeeklyClass | DatedClass, id: string) => {
            if (
                item.venueId &&
                resolveVenueId(item.venueId) !== SCHOOL_VENUE_ID
            )
                return;
            sessions.push({
                id,
                date,
                day,
                start: item.start,
                end: item.end,
                name: item.name,
                style: item.style,
                type: item.type ?? "class",
                venueBooking: false,
                room: spaceName(item.spaceId, item.venueId ?? SCHOOL_VENUE_ID),
                href: item.href,
                title: item.title,
                teacher: item.teacher,
                admission: item.admission,
                bookingUrl: item.bookingUrl,
                bookingPending: item.bookingPending,
            });
        };
        data.classes.forEach((original, index) => {
            const item: WeeklyClass = Array.isArray(original)
                ? {
                      day: original[0],
                      start: original[1],
                      end: original[2],
                      name: original[3],
                      style: original[4],
                  }
                : original;
            if (
                item.day !== day ||
                (item.startDate && date < item.startDate) ||
                (item.endDate && date > item.endDate) ||
                item.cancelledDates?.includes(date) ||
                closed
            )
                return;
            const change = item.timeChanges?.find(
                (entry) => entry.date === date,
            );
            add(
                change
                    ? {
                          ...item,
                          start: change.start ?? item.start,
                          end: change.end ?? item.end,
                      }
                    : item,
                `weekly-${item.id ?? index}-${date}`,
            );
        });
        (data.datedClasses ?? []).forEach((item, index) => {
            if (item.date === date && !item.cancelled)
                add(item, `dated-${item.id ?? index}-${date}`);
        });
    }
    sessions.push(...events.filter((item) => keys.has(item.date)));
    return [...new Map(sessions.map((item) => [item.id, item])).values()].sort(
        (a, b) =>
            a.date.localeCompare(b.date) ||
            a.start.localeCompare(b.start) ||
            a.name.localeCompare(b.name),
    );
}

export function filterSessions(
    sessions: CalendarSession[],
    type: ActivityFilter,
    day: string,
    style: string,
): CalendarSession[] {
    return sessions.filter(
        (item) =>
            (type === "all" ||
                (type === "venue-booking"
                    ? item.venueBooking
                    : item.type === type)) &&
            (day === "all" || item.day === Number(day)) &&
            (style === "all" || item.style === style),
    );
}
