/* Homepage calendar: complete weeks at the ends of a month, the full current week across month and year boundaries, headings, and the
   two kinds of empty message. Every date here is a fixed test date: nothing depends on today's date or the computer's clock. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { siteContent } from "../src/content/site";
import { londonDateKey } from "../src/lib/class-calendar/current-month";
import { emptyState } from "../src/lib/class-calendar/empty-state";
import {
    calendarTitle,
    calendarTitleText,
    canShift,
    clampAnchor,
    earliestRecordedDate,
    historyBounds,
    isOutsideMonth,
    monthWeekDates,
    shiftAnchor,
    spansMonths,
    visibleDates,
} from "../src/lib/class-calendar/navigation";
import {
    calendarSessionsForEvents,
    closuresForDates,
    filterSessions,
    sessionsForDates,
    type ScheduleData,
} from "../src/lib/class-calendar/sessions";

const schedule: ScheduleData = JSON.parse(readFileSync("public/schedule.json", "utf8"));
const events = calendarSessionsForEvents(siteContent.pages.events.items);
const keys = (dates: Date[]) => dates.map((date) => date.toISOString().slice(0, 10));
const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay(); // 0 = Sunday
const homeMonth = (anchor: string) => visibleDates(anchor, "month", "home");
const homeWeek = (anchor: string) => visibleDates(anchor, "week", "home");
const titleOf = (anchor: string, layout: "month" | "week" | "list", mode: "home" | "timetable" = "home") =>
    calendarTitleText(calendarTitle(visibleDates(anchor, layout, mode), layout, anchor));
const sessionsOn = (dates: Date[]) => sessionsForDates(schedule, dates, events);

test("a month is shown as complete Monday to Sunday weeks, with no extra empty week", () => {
    for (const anchor of ["2026-02-10", "2026-08-10", "2026-11-15", "2026-12-15", "2027-01-20", "2027-02-17", "2028-02-17", "2027-05-05"]) {
        const days = keys(homeMonth(anchor));
        const own = keys(visibleDates(anchor, "list", "home"));
        assert.equal(days.length % 7, 0, `${anchor}: whole weeks`);
        assert.equal(weekdayOf(days[0]), 1, `${anchor}: starts on a Monday`);
        assert.equal(weekdayOf(days[days.length - 1]), 0, `${anchor}: ends on a Sunday`);
        assert.ok(days.includes(own[0]) && days.includes(own[own.length - 1]), `${anchor}: contains the whole month`);
        /* No extra week: the first row contains the 1st, the last row contains the last day. */
        assert.ok(days.slice(0, 7).includes(own[0]), `${anchor}: first row holds the 1st`);
        assert.ok(days.slice(-7).includes(own[own.length - 1]), `${anchor}: last row holds the last day`);
        assert.equal(new Set(days).size, days.length, `${anchor}: no date twice`);
    }
    /* February 2027 starts on a Monday and ends on a Sunday: exactly four rows, nothing added. */
    assert.equal(homeMonth("2027-02-17").length, 28);
});

test("November 2026: the last row is Monday 30 November to Sunday 6 December and shows the real activities of 1 to 6 December", () => {
    const november = keys(homeMonth("2026-11-30"));
    assert.deepEqual(november.slice(-7), ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    assert.equal(november[0], "2026-10-26", "the first row starts on the Monday before 1 November");
    const lastRow = homeMonth("2026-11-30").slice(-7);
    const shown = sessionsOn(lastRow);
    /* The weekly classes of 1 to 4 December are there. */
    for (const date of ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"])
        assert.ok(shown.some((session) => session.date === date && session.type === "class"), `${date} has its weekly classes`);
    /* The Maggie's Cats performances of 5 and 6 December (three each) are there, as events with a link. */
    const performances = shown.filter((session) => session.href?.startsWith("/events/") && /maggie/i.test(`${session.name} ${session.title ?? ""} ${session.href}`));
    assert.deepEqual(performances.map((session) => `${session.date} ${session.start}`).toSorted(), [
        "2026-12-05 11:00", "2026-12-05 13:00", "2026-12-05 15:00", "2026-12-06 11:00", "2026-12-06 13:00", "2026-12-06 15:00",
    ]);
    /* Exactly what the engine gives for those dates on their own: nothing hard-coded, nothing missing, nothing added. */
    const separately = sessionsForDates(schedule, ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"].map((d) => new Date(`${d}T00:00:00Z`)), events);
    assert.deepEqual(shown.map((s) => s.id).toSorted(), separately.map((s) => s.id).toSorted());
});

test("the neighbouring days are marked as outside the month, and only in the Month view", () => {
    const month = homeMonth("2026-11-30");
    const outside = keys(month).filter((date) => isOutsideMonth(new Date(`${date}T00:00:00Z`), "2026-11-30"));
    assert.deepEqual(outside, ["2026-10-26", "2026-10-27", "2026-10-28", "2026-10-29", "2026-10-30", "2026-10-31", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    assert.equal(spansMonths(month), true);
    assert.equal(spansMonths(visibleDates("2026-11-30", "list", "home")), false);
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.match(calendar, /layout === "month" && isOutsideMonth\(date, anchorKey\)/);
    assert.match(calendar, /data-outside-month=/);
    const css = readFileSync("src/components/timetable/class-calendar.css", "utf8");
    /* Only the date label and the cell are quieter: no rule dims, fades or disables the activity cards of those days. */
    assert.match(css, /\.calendar-day-outside h3 time:not\(\[aria-current="date"\]\)/);
    assert.doesNotMatch(css.slice(css.indexOf("calendar-day-outside")), /calendar-day-outside[^{]*(session-card|\.event-card)[^{]*\{[^}]*opacity/);
    assert.doesNotMatch(css.slice(css.indexOf(".calendar-day-outside")), /calendar-day-outside\s*\{[^}]*opacity/);
});

test("no activity appears twice, and none is invented, in any boundary week", () => {
    for (const anchor of ["2026-08-10", "2026-09-15", "2026-10-15", "2026-11-30", "2026-12-15", "2027-01-20", "2027-03-31"]) {
        const dates = homeMonth(anchor);
        const found = sessionsOn(dates);
        const ids = found.map((session) => session.id);
        assert.equal(new Set(ids).size, ids.length, `${anchor}: unique ids`);
        const slots = found.map((session) => `${session.date}|${session.start}|${session.name}`);
        assert.equal(new Set(slots).size, slots.length, `${anchor}: no duplicated date, time and name`);
        const days = new Set(keys(dates));
        assert.ok(found.every((session) => days.has(session.date)), `${anchor}: only dates on screen`);
    }
});

test("adjacent days never expose activity before the earliest record", () => {
    const earliest = earliestRecordedDate(schedule, events);
    assert.equal(earliest, "2026-08-08");
    /* August 2026 begins on a Saturday, so its first row is Monday 27 July to Sunday 2 August: real dates with nothing recorded. */
    const august = homeMonth("2026-08-10");
    assert.equal(keys(august)[0], "2026-07-27");
    const before = sessionsOn(august).filter((session) => session.date < earliest!);
    assert.deepEqual(before, []);
    /* The week of Monday 3 August holds only the one confirmed record: Dance Meets Arts on Saturday 8 August. */
    assert.deepEqual(sessionsOn(homeWeek("2026-08-03")).map((session) => session.date), ["2026-08-08"]);
    /* And the supported history is not widened: the homepage has no way to reach another month. */
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.match(calendar, /const rawAnchorKey = mode === "home" \? todayKey : \(browsedKey \?\? todayKey\)/);
    assert.equal(calendar.split('className="calendar-nav"').length - 1, 1);
    assert.match(calendar, /\{mode === "timetable" && anchorKey && \(\s*<div\s+className="calendar-nav"/);
});

test("the Week view is the complete current week, across a month boundary and across a year boundary", () => {
    assert.deepEqual(keys(homeWeek("2026-11-30")), ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    assert.deepEqual(keys(homeWeek("2026-12-28")), ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
    assert.deepEqual(keys(homeWeek("2027-01-03")), keys(homeWeek("2026-12-28")), "Sunday 3 January is still the week of 28 December");
    /* On 30 November the week is not an empty single day: Maggie's Cats and the classes of 1 to 6 December are in it. */
    const week = sessionsOn(homeWeek("2026-11-30"));
    assert.ok(week.length >= 10);
    assert.ok(week.some((session) => session.date === "2026-12-05" && session.href));
    /* Week and Month agree about every activity on the same date. */
    const month = sessionsOn(homeMonth("2026-11-30"));
    for (const date of keys(homeWeek("2026-11-30")))
        assert.deepEqual(week.filter((s) => s.date === date).map((s) => s.id).toSorted(), month.filter((s) => s.date === date).map((s) => s.id).toSorted(), date);
    /* The List view keeps its current-month scope. */
    assert.ok(keys(visibleDates("2026-11-30", "list", "home")).every((date) => date.startsWith("2026-11")));
});

test("automatic rollover follows the London date: the month changes on 1 December, the week only when the week changes", () => {
    const at = (iso: string) => londonDateKey(new Date(iso));
    const before = at("2026-11-30T23:59:59Z");
    const after = at("2026-12-01T00:00:00Z");
    assert.equal(before, "2026-11-30");
    assert.equal(after, "2026-12-01");
    assert.equal(titleOf(before, "month"), "November 2026");
    assert.equal(titleOf(after, "month"), "December 2026");
    /* The Week view does not move at midnight between 30 November and 1 December. */
    assert.deepEqual(keys(homeWeek(before)), keys(homeWeek(after)));
    assert.equal(titleOf(before, "week"), "30 November – 6 December 2026");
    assert.equal(titleOf(after, "week"), "30 November – 6 December 2026");
    /* It moves when the week changes: Sunday night to Monday. */
    assert.deepEqual(keys(homeWeek(at("2026-12-06T23:59:59Z"))), keys(homeWeek(before)));
    assert.deepEqual(keys(homeWeek(at("2026-12-07T00:00:00Z"))).slice(0, 2), ["2026-12-07", "2026-12-08"]);
    assert.equal(titleOf(at("2026-12-07T00:00:00Z"), "week"), "7–13 December 2026");
    /* The December Month view then ends on Sunday 3 January and includes the first three days of 2027. */
    assert.deepEqual(keys(homeMonth(after)).slice(-3), ["2027-01-01", "2027-01-02", "2027-01-03"]);
    assert.equal(keys(homeMonth(after))[0], "2026-11-30");
});

test("London time and daylight saving decide the date, not UTC", () => {
    const at = (iso: string) => londonDateKey(new Date(iso));
    /* Clocks go forward on 28 March 2027 (01:00 UTC): 23:30 UTC on Saturday 27th is still Saturday, 23:30 UTC on Sunday 28th is Monday 29th. */
    assert.equal(at("2027-03-27T23:30:00Z"), "2027-03-27");
    assert.equal(at("2027-03-28T23:30:00Z"), "2027-03-29");
    assert.deepEqual(keys(homeWeek(at("2027-03-28T23:30:00Z"))).slice(0, 1), ["2027-03-29"], "the new week starts at London midnight");
    assert.deepEqual(keys(homeWeek(at("2027-03-28T22:30:00Z"))).slice(0, 1), ["2027-03-22"]);
    /* 23:30 UTC on 30 June is already 1 July in London (summer time), so the month has changed. */
    assert.equal(at("2027-06-30T23:30:00Z"), "2027-07-01");
    assert.equal(titleOf(at("2027-06-30T23:30:00Z"), "month"), "July 2027");
    assert.equal(titleOf(at("2027-06-30T22:30:00Z"), "month"), "June 2027");
    /* In winter London is UTC: no shift. */
    assert.equal(at("2026-12-31T23:30:00Z"), "2026-12-31");
    assert.equal(at("2027-01-01T00:00:00Z"), "2027-01-01");
    /* Clocks go back on 25 October 2026: every date in the week of the change is present once. */
    const week = keys(homeWeek("2026-10-25"));
    assert.equal(week.length, 7);
    assert.equal(new Set(week).size, 7);
    /* The week and month builders are plain calendar arithmetic, so a change of clocks never loses or repeats a day. */
    assert.equal(keys(monthWeekDates("2027-03-15")).length % 7, 0);
    assert.equal(new Set(keys(monthWeekDates("2027-03-15"))).size, keys(monthWeekDates("2027-03-15")).length);
    assert.equal(new Set(keys(monthWeekDates("2026-10-15"))).size, keys(monthWeekDates("2026-10-15")).length);
});

test("headings use British date style and always have a space between month and year", () => {
    assert.equal(titleOf("2026-11-15", "month"), "November 2026");
    assert.equal(titleOf("2026-11-30", "month"), "November 2026", "neighbouring days do not rename the month");
    assert.equal(titleOf("2026-12-01", "month"), "December 2026");
    assert.equal(titleOf("2026-11-25", "week"), "23–29 November 2026");
    assert.equal(titleOf("2026-11-30", "week"), "30 November – 6 December 2026");
    assert.equal(titleOf("2026-12-30", "week"), "28 December 2026 – 3 January 2027");
    assert.equal(titleOf("2027-01-01", "week"), "28 December 2026 – 3 January 2027");
    assert.equal(titleOf("2026-11-30", "list"), "November 2026");
    /* The Timetable page uses the same rules. */
    assert.equal(titleOf("2026-11-30", "week", "timetable"), "30 November – 6 December 2026");
    assert.equal(titleOf("2026-11-25", "week", "timetable"), "23–29 November 2026");
    assert.equal(titleOf("2026-11-30", "month", "timetable"), "November 2026");
    for (const anchor of ["2026-11-30", "2026-12-30", "2027-02-17"])
        for (const layout of ["month", "week", "list"] as const)
            assert.doesNotMatch(titleOf(anchor, layout), /[A-Za-z]\d|\d[A-Za-z]{3,}\d|,\s*$/, `${anchor} ${layout}: no run-together text`);
    assert.match(titleOf("2026-11-15", "month"), /^[A-Z][a-z]+ \d{4}$/);
    /* The heading text keeps a real space even though the year is styled separately. */
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.match(calendar, /\{title\.main\}\s*\{title\.year \? " " : ""\}/);
});

test("school closures are shown on neighbouring days across a month and a year boundary", () => {
    /* The December view runs to Sunday 3 January: the closure is on screen with its closed days, and no weekly class is on them. */
    const december = homeMonth("2026-12-15");
    assert.deepEqual(closuresForDates(schedule.closures, december).map((closure) => closure.id), ["christmas-new-year-2026"]);
    const closedDays = keys(december).filter((date) => date >= "2026-12-22");
    assert.ok(closedDays.includes("2027-01-03"));
    assert.deepEqual(sessionsOn(december).filter((session) => session.date >= "2026-12-22" && session.type === "class"), []);
    /* The January view starts on Monday 28 December, so it shows the closure and the first classes after it (from Monday 11 January). */
    const january = homeMonth("2027-01-20");
    assert.equal(keys(january)[0], "2026-12-28");
    assert.deepEqual(closuresForDates(schedule.closures, january).map((closure) => closure.id), ["christmas-new-year-2026"]);
    const classes = sessionsOn(january).filter((session) => session.type === "class");
    assert.equal(classes.filter((session) => session.date <= "2027-01-10").length, 0);
    assert.ok(classes.some((session) => session.date === "2027-01-12"));
    assert.ok(classes.some((session) => session.date === "2027-01-16" && session.name.includes("Inside Flow")), "Saturday Yoga resumes on 16 January");
    /* A week that spans the closing date shows both sides. */
    const week = sessionsOn(homeWeek("2027-01-10"));
    assert.equal(week.filter((session) => session.date <= "2027-01-10").length, 0);
});

test("a one-off class or event on a closed day is independent of the recurring classes' closure", () => {
    const withOneOff: ScheduleData = {
        ...schedule,
        datedClasses: [...(schedule.datedClasses ?? []), { date: "2026-12-29", start: "11:00", end: "12:00", name: "Test one-off", style: "Performance", type: "workshop" } as never],
    };
    const found = sessionsForDates(withOneOff, homeMonth("2026-12-15"), events).filter((session) => session.date === "2026-12-29");
    assert.deepEqual(found.map((session) => session.name), ["Test one-off"], "only the one-off appears; the weekly classes stay closed");
});

test("every Maggie's Cats performance, ticket link and the earlier schedule requirements are still in the calendar data", () => {
    const performances = events.filter((session) => /maggie/i.test(`${session.name} ${session.title ?? ""} ${session.href ?? ""}`));
    assert.equal(performances.length, 18);
    assert.ok(performances.every((session) => session.href?.startsWith("/events/")));
    const december = sessionsOn(homeMonth("2026-12-15"));
    assert.equal(december.filter((session) => performances.some((p) => p.id === session.id)).length, 18);
    assert.equal(sessionsOn(homeMonth("2026-11-15")).filter((session) => performances.some((p) => p.id === session.id)).length, 6, "the November view shows 5 and 6 December");
    const ongoing = (schedule.classes as { id?: string }[]).filter((item) => item.id?.startsWith("weekly-"));
    assert.equal(ongoing.length, 9);
    const chinese = (schedule.classes as { id?: string; name: string; start: string; end: string; startDate?: string }[]).filter((item) => item.name === "Chinese Dance (Class 1)" && (item.startDate ?? "") >= "2026-11-01");
    assert.ok(chinese.length >= 2 && chinese.every((item) => item.start === "18:30" && item.end === "20:00"));
});

test("the empty message tells an empty period from an empty filter result, and never suggests filters during a closure", () => {
    const home = (layout: "week" | "month" | "list", scheduled: number, shown: number, closed = false) => emptyState({ mode: "home", layout, scheduled, shown, closed });
    assert.equal(home("month", 5, 5), null);
    assert.deepEqual(home("week", 0, 0), {
        kind: "range",
        heading: "No scheduled activities this week",
        message: "There are no scheduled activities this week. Visit our full timetable to see upcoming classes, workshops and events.",
    });
    assert.deepEqual(home("month", 0, 0), {
        kind: "range",
        heading: "No scheduled activities this month",
        message: "There are no scheduled activities this month. Visit our full timetable to see upcoming classes, workshops and events.",
    });
    assert.equal(home("list", 0, 0)?.heading, "No scheduled activities this month");
    assert.deepEqual(home("week", 12, 0), {
        kind: "filters",
        heading: "No activities matching selected filters",
        message: "No activities match your selected filters. Try changing your filters or explore our full timetable.",
    });
    assert.equal(home("month", 3, 0)?.kind, "filters");
    /* A closure on screen: nothing is scheduled, and the closure notice speaks, so no empty message and no filter advice. */
    assert.equal(home("week", 0, 0, true), null);
    assert.equal(home("month", 0, 0, true), null);
    /* The Timetable page is already the timetable: it never sends the visitor to itself. */
    const timetable = (layout: "week" | "month" | "list", scheduled: number, shown: number) => emptyState({ mode: "timetable", layout, scheduled, shown, closed: false });
    for (const state of [timetable("week", 0, 0), timetable("month", 0, 0), timetable("week", 4, 0), timetable("month", 4, 0)])
        assert.doesNotMatch(`${state?.heading} ${state?.message}`, /full timetable|View Full Timetable|\/timetable/i);
    assert.equal(timetable("week", 0, 0)?.message, "There are no scheduled activities this week. Use the Previous and Next buttons to browse other weeks.");
    assert.equal(timetable("month", 0, 0)?.message, "There are no scheduled activities this month. Use the Previous and Next buttons to browse other months.");
    assert.equal(timetable("week", 4, 0)?.message, "No activities match your selected filters. Try changing or clearing your filters.");
});

test("empty states are decided from the unfiltered activities, and filters really can empty a week that has activities", () => {
    const week = homeWeek("2026-11-30");
    const scheduled = sessionsOn(week);
    assert.ok(scheduled.length > 0);
    const hidden = filterSessions(scheduled, "venue-booking", "all", "all");
    assert.equal(hidden.length, 0);
    assert.equal(emptyState({ mode: "home", layout: "week", scheduled: scheduled.length, shown: hidden.length, closed: false })?.kind, "filters");
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.match(calendar, /scheduled: scheduled\.length,\s*shown: visible\.length,/);
    assert.match(calendar, /if \(empty && !activeClosures\.length\)/);
    /* The old catch-all message is gone. */
    assert.doesNotMatch(calendar, /No scheduled activities match this period and filters/);
    assert.doesNotMatch(calendar, /Change your filters to see other activities/);
});

test("the homepage keeps exactly one link to the full timetable, and the Timetable page has none to itself", () => {
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.equal(calendar.split('href="/timetable"').length - 1, 1);
    assert.match(calendar, /\{mode === "home" && \(\s*<Link\s+href="\/timetable"/);
    assert.match(calendar, /View Full Timetable <span aria-hidden="true">→<\/span>/);
});

test("the Timetable page CTA is Browse Classes pointing at /classes-info, in the source, the structure, the copy and the CSV", () => {
    const links = siteContent.pages.timetable.helpLinks;
    assert.deepEqual(links.map((link) => [link.label, link.href]), [["Browse Classes", "/classes-info"], ["Contact us", "/contact"]]);
    assert.ok(!links.some((link) => link.href === "/courses"));
    const copy = readFileSync("src/content/copy.ts", "utf8");
    assert.match(copy, /"pages\.timetable\.helplinks\.browse_classes\.label": "Browse Classes"/);
    assert.doesNotMatch(copy, /browse_courses/);
    const csv = readFileSync("content/website-copy.csv", "utf8");
    assert.match(csv, /^pages\.timetable\.helplinks\.browse_classes\.label,Timetable page › helplinks › browse classes › label,Browse Classes\r?$/m);
    assert.doesNotMatch(csv, /browse_courses|Browse courses/);
    const source = readFileSync("src/content/site.source.ts", "utf8");
    assert.match(source, /\{ label: "Browse Classes", href: "\/classes-info" \}/);
    assert.match(readFileSync("src/content/site.structure.ts", "utf8"), /browse_classes\.label",\s*href: "\/classes-info"/);
});

test("the Courses page and its other links are unchanged", () => {
    const source = readFileSync("src/content/site.source.ts", "utf8");
    /* The footer's "Courses" link and the four course pages are deliberately left alone. */
    assert.match(source, /\{ label: "Courses", href: "\/courses" \}/);
    for (const slug of ["junior-ballet-foundation", "teen-contemporary-intensive", "adult-ballet-open", "musical-theatre-performance"])
        assert.match(source, new RegExp(`href: "/courses/${slug}"`));
});

test("the Timetable page Month view shows the same complete weeks as the homepage, from one implementation", () => {
    for (const anchor of ["2026-08-10", "2026-10-15", "2026-11-15", "2026-12-15", "2027-01-20", "2027-02-17", "2027-05-05", "2028-02-17"]) {
        assert.deepEqual(keys(visibleDates(anchor, "month", "timetable")), keys(visibleDates(anchor, "month", "home")), anchor);
        assert.deepEqual(keys(visibleDates(anchor, "month", "timetable")), keys(monthWeekDates(anchor)), anchor);
        assert.deepEqual(keys(visibleDates(anchor, "week", "timetable")), keys(visibleDates(anchor, "week", "home")), anchor);
        assert.deepEqual(keys(visibleDates(anchor, "list", "timetable")), keys(visibleDates(anchor, "list", "home")), anchor);
    }
    const days = keys(visibleDates("2026-11-15", "month", "timetable"));
    assert.equal(days[0], "2026-10-26");
    assert.deepEqual(days.slice(-7), ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    assert.equal(days.length % 7, 0);
    assert.equal(new Set(days).size, days.length);
    /* The heading is the selected month's, wherever the browsing anchor sits (the first of the month, as Previous and Next set it). */
    assert.equal(titleOf("2026-11-01", "month", "timetable"), "November 2026");
    assert.equal(titleOf("2026-12-01", "month", "timetable"), "December 2026");
    /* No second implementation: the component and the module have exactly one place that builds a month of weeks. */
    const source = readFileSync("src/lib/class-calendar/navigation.ts", "utf8");
    assert.equal(source.split("export function monthWeekDates").length - 1, 1);
    assert.doesNotMatch(source, /mode === "home"/);
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.doesNotMatch(calendar, /monthWeekDates|computeWeekDates/);
    assert.match(calendar, /layout === "month" && isOutsideMonth\(date, anchorKey\)/, "the same muted marking serves both pages");
});

test("the Timetable page keeps its history boundary and its browsing even though the August view shows 27 July to 2 August", () => {
    const bounds = historyBounds(earliestRecordedDate(schedule, events));
    assert.deepEqual(bounds, { monthStart: "2026-08-01", weekStart: "2026-08-03" });
    /* Neighbouring days are only drawn: they never move the anchor, so Previous stays off at August and cannot reach July. */
    assert.equal(canShift("2026-08-01", "month", -1, bounds), false);
    assert.equal(canShift("2026-08-15", "month", -1, bounds), false);
    assert.equal(canShift("2026-09-01", "month", -1, bounds), true);
    assert.equal(shiftAnchor("2026-09-01", "month", -1), "2026-08-01");
    assert.equal(clampAnchor("2026-07-20", "month", bounds), "2026-08-01");
    assert.equal(canShift("2026-08-03", "week", -1, bounds), false);
    /* The August view starts on Monday 27 July, with nothing recorded there and nothing invented. */
    const august = visibleDates("2026-08-01", "month", "timetable");
    assert.equal(keys(august)[0], "2026-07-27");
    assert.deepEqual(sessionsOn(august).filter((session) => session.date < "2026-08-08"), []);
    /* Forward navigation is not limited, and passes through every month with whole weeks. */
    let anchor = "2026-08-01";
    for (let step = 0; step < 24; step++) {
        anchor = shiftAnchor(anchor, "month", 1);
        const days = keys(visibleDates(anchor, "month", "timetable"));
        assert.equal(days.length % 7, 0, anchor);
        assert.equal(new Set(days).size, days.length, anchor);
    }
    assert.equal(anchor, "2028-08-01");
    /* The homepage still has no browsing at all. */
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.equal(calendar.split('className="calendar-nav"').length - 1, 1);
    assert.match(calendar, /\{mode === "timetable" && anchorKey && \(\s*<div\s+className="calendar-nav"/);
});

test("adjacent-month cards on the Timetable page are real, unique and fully shown, across a month and a year boundary", () => {
    for (const anchor of ["2026-11-01", "2026-12-01", "2027-01-01"]) {
        const dates = visibleDates(anchor, "month", "timetable");
        const found = sessionsOn(dates);
        const ids = found.map((session) => session.id);
        assert.equal(new Set(ids).size, ids.length, anchor);
        const homeIds = sessionsOn(visibleDates(anchor, "month", "home")).map((session) => session.id);
        assert.deepEqual(ids.toSorted(), homeIds.toSorted(), `${anchor}: same cards on both pages`);
    }
    /* November on the Timetable page now shows the six Maggie's Cats performances of 5 and 6 December in its last row. */
    const november = sessionsOn(visibleDates("2026-11-01", "month", "timetable"));
    assert.equal(november.filter((session) => /maggie/i.test(`${session.name} ${session.title ?? ""} ${session.href ?? ""}`)).length, 6);
    /* December shows the closure on 28 December to 3 January, which is the last row of the view. */
    const december = visibleDates("2026-12-01", "month", "timetable");
    assert.deepEqual(closuresForDates(schedule.closures, december).map((closure) => closure.id), ["christmas-new-year-2026"]);
    assert.equal(keys(december).at(-1), "2027-01-03");
});

test("the Timetable introduction ends with the approved sentence, in the source, the generated copy and the CSV", () => {
    const sentence = "Browse weekly and monthly classes below. Explore our classes to find out more about each dance style and how to join.";
    assert.equal(siteContent.pages.timetable.booking.description, sentence);
    assert.match(readFileSync("src/content/copy.ts", "utf8"), new RegExp(`"${sentence.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    assert.ok(readFileSync("src/content/site.source.ts", "utf8").includes(sentence));
    assert.ok(readFileSync("content/website-copy.csv", "utf8").includes(`"${sentence}"`));
    for (const file of ["src/content/copy.ts", "src/content/site.source.ts", "content/website-copy.csv"])
        assert.doesNotMatch(readFileSync(file, "utf8"), /For course enrolment, visit our courses page/, file);
    /* The CTA, the Courses page and the other course links are untouched. */
    assert.deepEqual(siteContent.pages.timetable.helpLinks.map((link) => [link.label, link.href]), [["Browse Classes", "/classes-info"], ["Contact us", "/contact"]]);
    const source = readFileSync("src/content/site.source.ts", "utf8");
    assert.match(source, /\{ label: "Courses", href: "\/courses" \}/);
    for (const slug of ["junior-ballet-foundation", "teen-contemporary-intensive", "adult-ballet-open", "musical-theatre-performance"])
        assert.match(source, new RegExp(`href: "/courses/${slug}"`));
});
