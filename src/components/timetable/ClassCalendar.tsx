"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
    CLASS_CALENDAR_DAYS,
    CLASS_CALENDAR_MONTHS,
    CLASS_CALENDAR_STYLE_COLOUR,
} from "@/lib/class-calendar/utils";
import { SCHOOL_VENUE_ID, venueName } from "@/content/venues";
import { BookingOptionsDialog } from "@/components/timetable/BookingOptionsDialog";
import Link from "next/link";
import {
    canBookSession,
    sessionStatus,
} from "@/lib/class-calendar/booking-status";
import { londonDateKey } from "@/lib/class-calendar/current-month";
import {
    calendarTitle,
    canShift,
    clampAnchor,
    earliestRecordedDate,
    historyBounds,
    isOutsideMonth,
    shiftAnchor,
    spansMonths,
    visibleDates,
    type CalendarLayout,
    type CalendarMode,
} from "@/lib/class-calendar/navigation";
import { emptyState } from "@/lib/class-calendar/empty-state";
import { useNow } from "@/lib/class-calendar/use-now";
import {
    closureOn,
    closuresForDates,
    filterSessions,
    sessionsForDates,
    type ActivityFilter,
    type CalendarSession,
    type ScheduleData,
} from "@/lib/class-calendar/sessions";

import { Container } from "@/components/ui/Container";
import "./class-calendar.css";

const STYLE_FILTER_OPTIONS = [
    "Contemporary",
    "Chinese Dance",
    "Tango",
    "Yoga",
    "Tai Chi",
    "Broadway Jazz",
    "Performance",
    "Acting",
    "Art & Performance",
] as const;
const LOAD_ERROR_MESSAGE =
    "Regular classes could not be loaded. Published events are shown below where available. Please contact us for the full timetable.";

function dateKey(date: Date): string {
    return date.toISOString().slice(0, 10);
}

/**
 * One calendar for both pages. `mode="home"` shows only the current London month and has no navigation;
 * `mode="timetable"` opens on the current month and can be browsed to any other month or week.
 */
export function ClassCalendar({
    eventSessions = [],
    mode,
}: {
    eventSessions?: CalendarSession[];
    mode: CalendarMode;
}) {
    const now = useNow();
    const sectionRef = useRef<HTMLElement>(null);
    const [schedule, setSchedule] = useState<ScheduleData>({
        classes: [],
        datedClasses: [],
    });
    const [layout, setLayout] = useState<CalendarLayout>("month");
    const [typeFilter, setTypeFilter] = useState<ActivityFilter>("all");
    const [dayFilter, setDayFilter] = useState("all");
    const [styleFilter, setStyleFilter] = useState("all");
    const todayKey = now ? londonDateKey(now) : null;
    /* null follows today, so the calendar moves to a new month by itself; browsing sets a date, and Today clears it. */
    const [browsedKey, setBrowsedKey] = useState<string | null>(null);
    const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
        "loading",
    );
    /* The Timetable page can go back as far as the earliest confirmed record (the August 2026 pre-opening event), no further. */
    const bounds = useMemo(
        () =>
            mode === "timetable"
                ? historyBounds(earliestRecordedDate(schedule, eventSessions))
                : undefined,
        [mode, schedule, eventSessions],
    );
    const rawAnchorKey = mode === "home" ? todayKey : (browsedKey ?? todayKey);
    /* Clamped here, so switching between Month, Week and List can never show an earlier period. */
    const anchorKey = rawAnchorKey
        ? clampAnchor(rawAnchorKey, layout, bounds)
        : null;

    /* Only the dates on screen are generated (one month or one week), never the whole year. */
    const displayDates = useMemo(
        () => (anchorKey ? visibleDates(anchorKey, layout, mode) : []),
        [anchorKey, layout, mode],
    );
    const title = useMemo(
        () => calendarTitle(displayDates, layout, anchorKey ?? ""),
        [displayDates, layout, anchorKey],
    );

    useEffect(() => {
        fetch("/schedule.json", { cache: "no-store" })
            .then((r) => {
                if (!r.ok) throw new Error("Schedule request failed");
                return r.json();
            })
            .then((d: ScheduleData) => {
                if (
                    !Array.isArray(d.classes) ||
                    (d.datedClasses !== undefined &&
                        !Array.isArray(d.datedClasses)) ||
                    (d.closures !== undefined && !Array.isArray(d.closures))
                )
                    throw new Error("Invalid schedule format");
                setSchedule(d);
                setLoadState("ready");
            })
            .catch(() => setLoadState("error"));
    }, []);

    /* Everything scheduled in the dates on screen, before the filters: it tells "nothing is scheduled" from "the filters hide it". */
    const scheduled = useMemo(
        () => sessionsForDates(schedule, displayDates, eventSessions),
        [schedule, displayDates, eventSessions],
    );
    const visible = useMemo(
        () => filterSessions(scheduled, typeFilter, dayFilter, styleFilter),
        [scheduled, typeFilter, dayFilter, styleFilter],
    );

    /* Closures that touch the dates on screen: shown once above the calendar and marked on each closed day. */
    const activeClosures = useMemo(
        () => closuresForDates(schedule.closures, displayDates),
        [schedule.closures, displayDates],
    );

    const resultCountText =
        loadState === "error"
            ? `${visible.length} activities shown · class data unavailable`
            : loadState === "loading"
              ? "Loading timetable…"
              : `${visible.length} published sessions`;

    const gridClassName = useMemo(() => {
        const parts = ["calendar-grid"];
        if (layout === "list") parts.push("list-layout");
        if (layout === "month") parts.push("month-layout");
        if (layout === "week") parts.push("week-layout");
        if (dayFilter !== "all") parts.push("one-day");
        return parts.join(" ");
    }, [layout, dayFilter]);

    const dayColumns = useMemo(() => {
        if (loadState === "loading" || !anchorKey)
            return <p className="calendar-empty">Loading timetable…</p>;
        const empty = emptyState({
            mode,
            layout,
            scheduled: scheduled.length,
            shown: visible.length,
            closed: activeClosures.length > 0,
        });
        if (empty && !activeClosures.length)
            return (
                <div className="calendar-empty" data-empty-kind={empty.kind}>
                    <h3 className="calendar-empty-heading">{empty.heading}</h3>
                    <p>{empty.message}</p>
                </div>
            );
        const columns: ReactNode[] = [];
        /* Filters hid everything but the school is closed on some of these days: say so, and still show the closed days. */
        if (empty)
            columns.push(
                <div
                    className="calendar-empty"
                    data-empty-kind={empty.kind}
                    key="empty-state"
                >
                    <h3 className="calendar-empty-heading">{empty.heading}</h3>
                    <p>{empty.message}</p>
                </div>,
            );
        const crossMonth = spansMonths(displayDates);
        if (layout === "month" && dayFilter === "all") {
            const padding = (displayDates[0].getUTCDay() + 6) % 7;
            for (let i = 0; i < padding; i++) {
                columns.push(
                    <div
                        className="calendar-padding"
                        aria-hidden="true"
                        key={`padding-${i}`}
                    />,
                );
            }
        }
        displayDates.forEach((date) => {
            const i = (date.getUTCDay() + 6) % 7;
            const name = CLASS_CALENDAR_DAYS[i];
            if (dayFilter !== "all" && Number(dayFilter) !== i) return;
            const items = visible.filter((e) => e.date === dateKey(date));
            const closure = closureOn(schedule.closures, dateKey(date));
            /* The list view skips quiet days; a closed day is covered by the notice above the list. */
            if (layout === "list" && !items.length) return;
            const dayNum = date.getUTCDate();
            const month = CLASS_CALENDAR_MONTHS[date.getUTCMonth()];
            const year = date.getUTCFullYear();
            /* A day of a neighbouring month is real and fully shown; only its date label is quieter. */
            const outside =
                layout === "month" && isOutsideMonth(date, anchorKey);
            /* When the view crosses a month, the first day and every 1st say their month, so "Tue 1" is never ambiguous. */
            const showMonth =
                crossMonth &&
                (date === displayDates[0] || dayNum === 1) &&
                layout !== "list";
            columns.push(
                <section
                    className={
                        outside
                            ? "calendar-day calendar-day-outside"
                            : "calendar-day"
                    }
                    data-outside-month={outside ? "true" : undefined}
                    key={dateKey(date)}
                >
                    <h3>
                        <time
                            dateTime={dateKey(date)}
                            aria-current={
                                dateKey(date) === todayKey ? "date" : undefined
                            }
                        >
                            {name.slice(0, 3)} {dayNum}
                            {showMonth ? ` ${month.slice(0, 3)}` : ""}
                        </time>
                    </h3>
                    {closure && (
                        <p
                            className="closure-day"
                            data-closure-date={dateKey(date)}
                        >
                            <strong>Closed</strong>
                            <span>{closure.name}</span>
                        </p>
                    )}
                    {items.map((e) => {
                        const bookable = now !== null && canBookSession(e, now);
                        const status = now ? sessionStatus(e, now) : "unknown";
                        const colourClass =
                            CLASS_CALENDAR_STYLE_COLOUR[e.style] ?? "";
                        const bookLabel = `${e.name} · published ${name} ${dayNum} ${month} ${year}, ${e.start}–${e.end}`;
                        const contents = (
                            <>
                                <span className="session-time">
                                    {e.allDay
                                        ? "All day"
                                        : e.start
                                          ? `${e.start}${e.end ? `–${e.end}` : e.endUnconfirmed ? "" : " · End time to be confirmed"}`
                                          : "Time to be confirmed"}
                                </span>
                                <strong>{e.name}</strong>
                                {e.title && (
                                    <span className="session-kind">
                                        {e.title}
                                    </span>
                                )}
                                {e.teacher && (
                                    <span className="session-kind">
                                        with {e.teacher}
                                    </span>
                                )}
                                <span className="session-kind">
                                    {e.private
                                        ? "Reserved"
                                        : e.type === "class"
                                          ? "Class"
                                          : e.type === "workshop"
                                            ? "Workshop"
                                            : "Event"}
                                    {e.venueBooking ? " · Venue Booking" : ""}
                                </span>
                                {e.admission && (
                                    <span className="session-kind">
                                        {e.admission}
                                    </span>
                                )}
                                {e.location && (
                                    <span className="session-kind">
                                        {e.location}
                                    </span>
                                )}
                                {e.room && (
                                    <span className="session-kind">
                                        {e.room}
                                    </span>
                                )}
                                {(e.occupancyStart || e.occupancyEnd) && (
                                    <span className="session-kind">
                                        Including setup / teardown:{" "}
                                        {e.occupancyStart ?? e.start}–
                                        {e.occupancyEnd ?? e.end}
                                    </span>
                                )}
                                {!e.private &&
                                    !e.bookingPending &&
                                    (e.href ||
                                        (e.bookingUrl && bookable) ||
                                        bookable) && (
                                        <span className="session-action">
                                            {e.href
                                                ? "Event details →"
                                                : e.bookingUrl
                                                  ? "Book Now ↗"
                                                  : "Booking options ↗"}
                                        </span>
                                    )}
                                {!e.private && e.bookingPending && (
                                    <span className="session-kind">
                                        Booking details coming soon
                                    </span>
                                )}
                                {!e.private &&
                                    !e.href &&
                                    status === "ended" && (
                                        <span className="session-kind">
                                            Ended
                                        </span>
                                    )}
                                {!e.private &&
                                    !e.href &&
                                    status === "ongoing" && (
                                        <span className="session-kind">
                                            In progress · Booking closed
                                        </span>
                                    )}
                            </>
                        );
                        /* Event cards: time, official title, "type · extra", Event details. */
                        const officialTitle = e.title ?? e.name;
                        const extra = [
                            e.teacher ? `With ${e.teacher}` : undefined,
                            e.admission,
                            e.location &&
                            e.location !== venueName(SCHOOL_VENUE_ID)
                                ? e.location
                                : undefined,
                            e.room,
                        ];
                        const typeLine = [
                            e.label && e.label !== officialTitle
                                ? e.label
                                : undefined,
                            ...extra,
                        ]
                            .filter(Boolean)
                            .join(" · ");
                        const eventContents = (
                            <>
                                <span className="session-time">
                                    {e.allDay
                                        ? "All day"
                                        : e.start
                                          ? `${e.start}${e.end ? `–${e.end}` : e.endUnconfirmed ? "" : " · End time to be confirmed"}`
                                          : "Time to be confirmed"}
                                </span>
                                <strong>{officialTitle}</strong>
                                {typeLine && (
                                    <span className="session-kind">
                                        {typeLine}
                                    </span>
                                )}
                                {(e.occupancyStart || e.occupancyEnd) && (
                                    <span className="session-kind">
                                        Including setup / teardown:{" "}
                                        {e.occupancyStart ?? e.start}–
                                        {e.occupancyEnd ?? e.end}
                                    </span>
                                )}
                                {status === "ended" && (
                                    <span className="session-kind">
                                        Past event
                                    </span>
                                )}
                                <span className="session-action">
                                    Event details →
                                </span>
                            </>
                        );
                        const className =
                            `session-card ${e.href && !e.private ? "event-card" : colourClass}`.trim();
                        if (e.private)
                            return (
                                <div key={e.id} className={className}>
                                    {contents}
                                </div>
                            );
                        if (e.href)
                            return (
                                <Link
                                    key={e.id}
                                    href={e.href}
                                    className={className}
                                >
                                    {eventContents}
                                </Link>
                            );
                        /* One-off workshop booked on another site: open that page in a new tab. */
                        if (e.bookingUrl && bookable)
                            return (
                                <a
                                    key={e.id}
                                    href={e.bookingUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={className}
                                >
                                    {contents}
                                </a>
                            );
                        if (e.bookingPending || !bookable)
                            return (
                                <div key={e.id} className={className}>
                                    {contents}
                                </div>
                            );
                        return (
                            <button
                                key={e.id}
                                type="button"
                                className={className}
                                data-book={bookLabel}
                                data-session-date={e.date}
                                data-session-start={e.start}
                                data-session-end={e.end}
                                aria-label={`${e.name}, ${name} ${dayNum} ${month}, ${e.start}${e.end ? ` to ${e.end}` : ""}. View upcoming booking options.`}
                            >
                                {contents}
                            </button>
                        );
                    })}
                </section>,
            );
        });
        return columns;
    }, [
        activeClosures,
        schedule.closures,
        dayFilter,
        layout,
        loadState,
        mode,
        scheduled,
        visible,
        displayDates,
        anchorKey,
        todayKey,
        now,
    ]);

    return (
        <section className="class-calendar-section" ref={sectionRef}>
            <Container wide>
            <div className="calendar-panel">
                <div className="calendar-toolbar">
                    <div>
                        <h2
                            className="calendar-month-title"
                            aria-live="polite"
                        >
                            <span>
                                {title.main}
                                {title.year ? " " : ""}
                            </span>
                            {title.year && (
                                <span className="calendar-month-year">
                                    {title.year}
                                </span>
                            )}
                        </h2>
                    </div>
                    {mode === "timetable" && anchorKey && (
                        <div
                            className="calendar-nav"
                            role="group"
                            aria-label="Browse the timetable"
                        >
                            <button
                                type="button"
                                id="previous-period"
                                disabled={!canShift(anchorKey, layout, -1, bounds)}
                                onClick={() =>
                                    setBrowsedKey(
                                        shiftAnchor(anchorKey, layout, -1),
                                    )
                                }
                            >
                                <span aria-hidden="true">←</span>{" "}
                                {layout === "week" ? "Previous week" : "Previous month"}
                            </button>
                            <button
                                type="button"
                                id="today-button"
                                disabled={browsedKey === null}
                                onClick={() => setBrowsedKey(null)}
                            >
                                Today
                            </button>
                            <button
                                type="button"
                                id="next-period"
                                onClick={() =>
                                    setBrowsedKey(
                                        shiftAnchor(anchorKey, layout, 1),
                                    )
                                }
                            >
                                {layout === "week" ? "Next week" : "Next month"}{" "}
                                <span aria-hidden="true">→</span>
                            </button>
                        </div>
                    )}
                    <div
                        className="view-buttons"
                        role="group"
                        aria-label="Timetable layout"
                    >
                        <button
                            type="button"
                            id="week-view"
                            aria-pressed={layout === "week"}
                            onClick={() => setLayout("week")}
                        >
                            Week
                        </button>
                        <button
                            type="button"
                            id="month-view"
                            aria-pressed={layout === "month"}
                            onClick={() => setLayout("month")}
                        >
                            Month
                        </button>
                        <button
                            type="button"
                            id="list-view"
                            aria-pressed={layout === "list"}
                            onClick={() => setLayout("list")}
                        >
                            List
                        </button>
                    </div>
                </div>

                <div className="filter-bar">
                    <label>
                        Type
                        <select
                            value={typeFilter}
                            onChange={(e) =>
                                setTypeFilter(e.target.value as ActivityFilter)
                            }
                        >
                            <option value="all">All activities</option>
                            <option value="class">Classes</option>
                            <option value="workshop">Workshops</option>
                            <option value="event">Events</option>
                            <option value="venue-booking">
                                Venue Bookings
                            </option>
                        </select>
                    </label>
                    <label>
                        Day
                        <select
                            id="day-filter"
                            value={dayFilter}
                            onChange={(e) => setDayFilter(e.target.value)}
                        >
                            <option value="all">All days</option>
                            {CLASS_CALENDAR_DAYS.map((name, i) => (
                                <option key={name} value={String(i)}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Style
                        <select
                            id="style-filter"
                            value={styleFilter}
                            onChange={(e) => setStyleFilter(e.target.value)}
                        >
                            <option value="all">All styles</option>
                            {STYLE_FILTER_OPTIONS.map((style) => (
                                <option key={style} value={style}>
                                    {style}
                                </option>
                            ))}
                        </select>
                    </label>
                    <p id="result-count" aria-live="polite">
                        {resultCountText}
                    </p>
                </div>

                {loadState === "error" && (
                    <p className="calendar-empty" role="alert">
                        {LOAD_ERROR_MESSAGE}
                    </p>
                )}
                {activeClosures.map((closure) => (
                    <div
                        key={closure.id}
                        className="calendar-closure"
                        role="note"
                        aria-label={closure.name}
                    >
                        <strong>{closure.name}</strong>
                        <p>{closure.message}</p>
                    </div>
                ))}
                <div id="calendar" className={gridClassName}>
                    {dayColumns}
                </div>
                <noscript>
                    Enable JavaScript to explore the timetable and membership
                    choices. For help booking, email
                    info@countyhalldancecentre.com.
                </noscript>
                {mode === "timetable" && (
                    <p className="calendar-disclaimer">
                        Class times are subject to change. Please check the
                        timetable before your visit.
                    </p>
                )}
                <div className="calendar-footer">
                    <span>All times are London time.</span>
                    <div className="calendar-footer-actions">
                        {mode === "home" && (
                            <Link
                                href="/timetable"
                                className="calendar-footer-link"
                            >
                                View Full Timetable <span aria-hidden="true">→</span>
                            </Link>
                        )}
                        <button
                            className="button"
                            type="button"
                            data-book="Current classes"
                        >
                            Upcoming dates &amp; booking ↗
                        </button>
                    </div>
                </div>
            </div>
            </Container>
            <BookingOptionsDialog sectionRef={sectionRef} />
        </section>
    );
}
