import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { siteContent } from "../src/content/site";
import { canBookSession, sessionStatus } from "../src/lib/class-calendar/booking-status";
import { getAllEventRouteSlugs } from "../src/content/helpers";
import { eventSessions } from "../src/content/event-sessions";
import { isPublicEvent, retiredEventSlugs } from "../src/content/event-visibility";
import { isEventEnded } from "../src/lib/events/event-dates";
import { londonDateKey } from "../src/lib/class-calendar/current-month";
import {
    calendarTitle,
    canShift,
    clampAnchor,
    earliestRecordedDate,
    historyBounds,
    shiftAnchor,
    visibleDates,
} from "../src/lib/class-calendar/navigation";
import {
    calendarSessionsForEvents,
    closureOn,
    closuresForDates,
    filterSessions,
    sessionsForDates,
    type ScheduleData,
    type WeeklyClass,
} from "../src/lib/class-calendar/sessions";

const schedule: ScheduleData = JSON.parse(readFileSync("public/schedule.json", "utf8"));
const projected = calendarSessionsForEvents(siteContent.pages.events.items);
const records = schedule.classes as WeeklyClass[];
const isOngoing = (x: { id: string }) => x.id.startsWith("weekly-weekly-");
const ongoing = records.filter((x) => x.id?.startsWith("weekly-"));
const november = records.filter((x) => x.startDate === "2026-11-01");

const monthDates = (year: number, month: number) =>
    Array.from(
        { length: new Date(Date.UTC(year, month, 0)).getUTCDate() },
        (_, i) => new Date(Date.UTC(year, month - 1, i + 1)),
    );
const key = (date: Date) => date.toISOString().slice(0, 10);
const keys = (dates: Date[]) => dates.map(key);
const weekday = (date: string) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
const closed = (date: string) => closureOn(schedule.closures, date) !== undefined;
const allDays = (from: string, to: string) => {
    const out: string[] = [];
    for (let d = new Date(`${from}T00:00:00Z`); key(d) <= to; d.setUTCDate(d.getUTCDate() + 1)) out.push(key(d));
    return out;
};
/** What the ongoing records should produce between two dates, worked out without the calendar code. */
function expected(from: string, to: string) {
    return allDays(from, to).flatMap((date) =>
        closed(date)
            ? []
            : ongoing
                  .filter((x) => x.day === weekday(date) && date >= (x.startDate ?? "0000"))
                  .map((x) => `${date}|${x.start}|${x.end}|${x.name}`),
    );
}
/** Weekly sessions between two dates. For the published schedule only the ongoing records are counted; a test schedule counts everything. */
const actual = (from: string, to: string, data: ScheduleData = schedule) =>
    sessionsForDates(data, allDays(from, to).map((d) => new Date(`${d}T00:00:00Z`)))
        .filter((x) => data !== schedule || isOngoing(x))
        .map((x) => `${x.date}|${x.start}|${x.end}|${x.name}`);

test("the ongoing weekly timetable is the nine confirmed regular classes, with no end date", () => {
    assert.equal(ongoing.length, 9);
    assert.equal(new Set(ongoing.map((x) => x.id)).size, 9);
    assert(ongoing.every((x) => x.endDate === undefined));
    /* Eight start on 1 December. Saturday Yoga resumes after the Christmas and New Year break, on Saturday 16 January 2027. */
    assert.deepEqual(
        ongoing.filter((x) => x.startDate !== "2026-12-01").map((x) => [x.name, x.startDate]),
        [["Yoga (Inside Flow)", "2027-01-16"]],
    );
    assert.equal(weekday("2027-01-16"), 5);
    /* Each ongoing class has the same day, times, name and style as its November record. */
    assert.equal(november.length, 9);
    for (const record of ongoing) {
        const before = november.find((x) => x.name === record.name && x.day === record.day);
        assert(before, `${record.name} has a November record`);
        assert.deepEqual([record.start, record.end, record.style], [before.start, before.end, before.style], record.name);
    }
    /* Not carried forward: every October-only version. */
    const names = new Set(ongoing.map((x) => x.name));
    for (const name of ["Yoga (Therapeutic Yoga)", "Tango Milonga", "Tango Intermediate", "Tango Advanced", "Chinese Dance Class 1", "Chinese Dance Class 2"])
        assert(!names.has(name), name);
    /* The complete weekly programme after the Christmas and New Year break. */
    const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    assert.deepEqual(
        ongoing.toSorted((x, y) => x.day - y.day || x.start.localeCompare(y.start)).map((x) => `${dayNames[x.day]} ${x.start} to ${x.end} ${x.name}`),
        [
            "Tuesday 18:30 to 19:30 Tai Chi",
            "Tuesday 19:40 to 20:40 Contemporary Dance",
            "Wednesday 18:30 to 19:30 Yoga (Gentle Flow)",
            "Wednesday 19:30 to 20:30 Argentine Tango (Beginner)",
            "Wednesday 20:30 to 21:30 Argentine Tango (Advanced)",
            "Thursday 18:30 to 20:00 Chinese Dance (Class 1)",
            "Thursday 20:00 to 21:30 Chinese Dance (Soft Training)",
            "Friday 18:30 to 19:20 Yoga (Vinyasa Flow)",
            "Saturday 13:00 to 14:30 Yoga (Inside Flow)",
        ],
    );
});

test("historical October and November schedules are not rewritten", () => {
    assert.equal(sessionsForDates(schedule, monthDates(2026, 10)).length, 54);
    assert.equal(sessionsForDates(schedule, monthDates(2026, 11)).length, 38);
    assert(november.every((x) => x.endDate === "2026-11-30" && x.startDate === "2026-11-01"));
    const class1 = sessionsForDates(schedule, monthDates(2026, 11)).filter((x) => x.name === "Chinese Dance (Class 1)");
    assert.deepEqual(class1.map((x) => [x.date, x.start, x.end]), [
        ["2026-11-05", "18:30", "20:00"],
        ["2026-11-12", "18:30", "20:00"],
        ["2026-11-19", "18:30", "20:00"],
        ["2026-11-26", "18:30", "20:00"],
    ]);
    /* The correction is a fix to the November record itself, with a note saying why, not a new change in December. */
    assert.match(records.find((x) => x.id === "nov-6")?.note ?? "", /Corrected.*18:30 since November 2026/);
    const soft = sessionsForDates(schedule, monthDates(2026, 11)).filter((x) => x.name === "Chinese Dance (Soft Training)");
    assert(soft.length === 4 && soft.every((x) => x.start === "20:00" && x.end === "21:30"));
    const october = sessionsForDates(schedule, monthDates(2026, 10)).filter((x) => x.name === "Chinese Dance Class 1");
    assert(october.length > 0 && october.every((x) => x.start === "18:30" && x.end === "20:00"));
    /* Nothing from the ongoing records reaches back before 1 December. */
    assert.equal(actual("2026-09-01", "2026-11-30").length, 0);
});

test("regular classes run 1 to 21 December, stop for the closure and resume after it", () => {
    assert.deepEqual(actual("2026-12-01", "2026-12-21"), expected("2026-12-01", "2026-12-21"));
    assert.equal(actual("2026-12-01", "2026-12-21").length, 24);
    assert(actual("2026-12-21", "2026-12-21").length === 0 && weekday("2026-12-21") === 0, "21 December is a Monday with no class");
    assert(actual("2026-12-17", "2026-12-18").length > 0, "last classes before the closure");
    assert.equal(actual("2026-12-22", "2027-01-10").length, 0);
    for (const date of ["2026-12-22", "2026-12-31", "2027-01-01", "2027-01-10"]) assert(closed(date), date);
    assert(!closed("2026-12-21") && !closed("2027-01-11"));
    /* 11 January is a Monday with no regular class; the first classes back are Tuesday 12 January. */
    assert.equal(weekday("2027-01-11"), 0);
    const back = actual("2027-01-11", "2027-01-17");
    assert.deepEqual(back, expected("2027-01-11", "2027-01-17"));
    assert(back[0].startsWith("2027-01-12|18:30"));
});

test("regular classes keep recurring through February, March and every later month with no monthly copy", () => {
    for (let month = 1; month <= 12; month++) {
        const first = `2027-${String(month).padStart(2, "0")}-01`;
        const last = key(new Date(Date.UTC(2027, month, 0)));
        const got = actual(first, last);
        assert.deepEqual(got, expected(first, last), first);
        assert(got.length > 20 || month === 1, first);
    }
    /* Still going years later, with the same times. */
    assert(actual("2029-05-01", "2029-05-31").length > 20);
    assert.equal(ongoing.length, 9, "one record per class, not one per month");
});

test("no duplicate recurring sessions and no overlapping school classes or events", () => {
    const all = sessionsForDates(
        schedule,
        allDays("2026-08-01", "2027-12-31").map((d) => new Date(`${d}T00:00:00Z`)),
        projected,
    );
    assert.equal(new Set(all.map((x) => x.id)).size, all.length);
    const regular = all.filter((x) => isOngoing(x));
    assert.equal(new Set(regular.map((x) => `${x.date}|${x.name}`)).size, regular.length);
    const school = all.filter((x) => !x.allDay && x.start && x.end && (!x.location || x.location === "County Hall Dance & Performing Arts School"));
    for (let i = 0; i < school.length; i++)
        for (let j = i + 1; j < school.length; j++) {
            const a = school[i];
            const b = school[j];
            if (a.date === b.date) assert(!(a.start < b.end && b.start < a.end), `${a.date}: ${a.name} overlaps ${b.name}`);
        }
});

test("Chinese Dance Class 1 is 18:30 to 20:00 and Soft Training 20:00 to 21:30 from December onwards", () => {
    const sessions = sessionsForDates(schedule, allDays("2026-12-01", "2027-12-31").map((d) => new Date(`${d}T00:00:00Z`)));
    const class1 = sessions.filter((x) => x.name === "Chinese Dance (Class 1)");
    const soft = sessions.filter((x) => x.name === "Chinese Dance (Soft Training)");
    assert(class1.length > 40 && class1.length === soft.length);
    assert(class1.every((x) => x.start === "18:30" && x.end === "20:00" && x.day === 3));
    assert(soft.every((x) => x.start === "20:00" && x.end === "21:30" && x.day === 3));
    assert.deepEqual(class1.map((x) => x.date), soft.map((x) => x.date));
    assert(class1.every((x, i) => x.end === soft[i].start), "Class 1 ends when Soft Training starts");
    assert.equal(new Set(class1.map((x) => x.date)).size, class1.length);
    assert.equal(sessions.filter((x) => x.date === "2026-12-03" && x.style === "Chinese Dance").length, 2);
    /* The December timetable begins on the first Thursday, 3 December. */
    assert.equal(class1[0].date, "2026-12-03");
    /* One Class 1 record per period: the November one is kept as it was, the ongoing one starts on 1 December. */
    assert.deepEqual(
        records.filter((x) => x.name === "Chinese Dance (Class 1)").map((x) => [x.id, x.start, x.startDate, x.endDate]),
        [
            ["nov-6", "18:30", "2026-11-01", "2026-11-30"],
            ["weekly-chinese-class-1-thu", "18:30", "2026-12-01", undefined],
        ],
    );
});

test("historical, temporary, one-off and discontinued records do not recur", () => {
    const later = sessionsForDates(schedule, allDays("2026-12-01", "2027-12-31").map((d) => new Date(`${d}T00:00:00Z`)), projected);
    const names = new Set(later.map((x) => x.name));
    for (const name of [
        "Yoga (Therapeutic Yoga)",
        "Tango Milonga",
        "Tango Intermediate",
        "Tango Advanced",
        "Chinese Dance Class 1",
        "Chinese Dance Class 2",
        "Sound Healing with Yoga",
        "¡Ojito! Workshops & Practilonga",
    ])
        assert(!names.has(name), name);
    /* Dated one-off classes stay on their own dates. */
    assert(later.every((x) => !x.id.startsWith("dated-")));
    for (const item of schedule.datedClasses ?? []) assert(item.date <= "2026-11-30", item.date);
});

test("a future permanent change applies from its start date and does not alter earlier weeks", () => {
    const tuesday = { day: 1, name: "Example", style: "Yoga" };
    const data: ScheduleData = {
        classes: [
            { ...tuesday, id: "a", start: "18:30", end: "19:30", startDate: "2026-12-01", endDate: "2027-01-31" },
            { ...tuesday, id: "b", start: "19:00", end: "20:00", startDate: "2027-02-01" },
        ],
        closures: schedule.closures,
    };
    const got = (from: string, to: string) => actual(from, to, data);
    assert(got("2026-12-01", "2027-01-31").every((x) => x.includes("|18:30|19:30|")));
    assert(got("2027-02-01", "2027-06-30").every((x) => x.includes("|19:00|20:00|")));
    assert.equal(got("2027-01-26", "2027-02-02").length, 2, "the last old Tuesday and the first new one, never both on one day");
    assert.deepEqual(got("2027-01-26", "2027-01-26"), ["2027-01-26|18:30|19:30|Example"]);
    assert.deepEqual(got("2027-02-02", "2027-02-02"), ["2027-02-02|19:00|20:00|Example"]);
    /* The same rule keeps the closure: a new schedule does not reopen the school. */
    assert.equal(got("2026-12-22", "2027-01-10").length, 0);
});

test("individual cancellations, one-day time changes and closures all work on an ongoing class", () => {
    const data: ScheduleData = {
        classes: [
            {
                id: "x",
                day: 1,
                start: "18:30",
                end: "19:30",
                name: "Example",
                style: "Yoga",
                startDate: "2026-12-01",
                cancelledDates: ["2027-02-09"],
                timeChanges: [
                    { date: "2027-02-16", start: "19:00", end: "20:00" },
                    { date: "2027-02-23", start: "17:30" },
                ],
            },
        ],
        closures: schedule.closures,
    };
    const feb = actual("2027-02-01", "2027-02-28", data);
    assert.deepEqual(feb, [
        "2027-02-02|18:30|19:30|Example",
        "2027-02-16|19:00|20:00|Example",
        "2027-02-23|17:30|19:30|Example",
    ]);
    assert.equal(actual("2026-12-22", "2027-01-10", data).length, 0);
    /* The records themselves are unchanged and the other Tuesdays are untouched. */
    assert(actual("2027-03-01", "2027-03-31", data).every((x) => x.includes("|18:30|19:30|")));
});

test("special events and dated classes stay independent of the recurring timetable", () => {
    const withEvents = sessionsForDates(schedule, monthDates(2026, 12), projected);
    const maggies = withEvents.filter((x) => x.href?.includes("maggies-cats"));
    assert.equal(maggies.length, 18);
    /* With no recurring classes at all, the events are exactly the same. */
    const eventsOnly = sessionsForDates({ classes: [] }, monthDates(2026, 12), projected).filter((x) => x.href?.includes("maggies-cats"));
    assert.deepEqual(eventsOnly.map((x) => x.id), maggies.map((x) => x.id));
    /* A dated class inside the closure is kept. */
    const data: ScheduleData = {
        classes: [],
        datedClasses: [{ id: "special", date: "2026-12-29", start: "11:00", end: "12:00", name: "Holiday workshop", style: "Yoga", type: "workshop" }],
        closures: schedule.closures,
    };
    assert.deepEqual(actual("2026-12-29", "2026-12-29", data), ["2026-12-29|11:00|12:00|Holiday workshop"]);
    assert.equal(sessionsForDates(data, [new Date("2026-12-29T00:00:00Z")]).length, 1);
});

test("recurring times are London wall-clock times across the March and October clock changes", () => {
    /* Clocks go forward on Sunday 28 March 2027 and back on Sunday 31 October 2027. */
    const tuesdays = (from: string, to: string) =>
        sessionsForDates(schedule, allDays(from, to).map((d) => new Date(`${d}T00:00:00Z`))).filter((x) => x.name === "Tai Chi");
    const march = tuesdays("2027-03-01", "2027-03-31");
    assert.deepEqual(march.map((x) => x.date), ["2027-03-02", "2027-03-09", "2027-03-16", "2027-03-23", "2027-03-30"]);
    assert(march.every((x) => x.start === "18:30" && x.end === "19:30"));
    const october = tuesdays("2027-10-01", "2027-11-09");
    assert(october.every((x) => x.start === "18:30" && x.day === 1));
    assert.deepEqual(october.map((x) => x.date).slice(3, 6), ["2027-10-26", "2027-11-02", "2027-11-09"]);
    /* Every generated date keeps its weekday, so no day shifts when the clocks change. */
    for (const session of sessionsForDates(schedule, allDays("2026-12-01", "2027-12-31").map((d) => new Date(`${d}T00:00:00Z`))))
        assert.equal(session.day, weekday(session.date), session.date);
    /* Booking status is also London time: 18:30 BST on 30 March is 17:30 UTC, 18:30 GMT on 23 March is 18:30 UTC. */
    const bst = { date: "2027-03-30", start: "18:30", end: "19:30" };
    assert.equal(sessionStatus(bst, new Date("2027-03-30T17:29:59Z")), "upcoming");
    assert(canBookSession(bst, new Date("2027-03-30T17:29:59Z")));
    assert.equal(sessionStatus(bst, new Date("2027-03-30T17:30:00Z")), "ongoing");
    const gmt = { date: "2027-03-23", start: "18:30", end: "19:30" };
    assert.equal(sessionStatus(gmt, new Date("2027-03-23T18:29:59Z")), "upcoming");
    assert.equal(sessionStatus(gmt, new Date("2027-03-23T18:30:00Z")), "ongoing");
    const back = { date: "2027-11-02", start: "18:30", end: "19:30" };
    assert.equal(sessionStatus(back, new Date("2027-11-02T18:29:59Z")), "upcoming");
    assert.equal(sessionStatus({ date: "2027-10-26", start: "18:30", end: "19:30" }, new Date("2027-10-26T17:30:00Z")), "ongoing");
});

test("the current month is the London month, not the UTC or browser month", () => {
    /* The days of the month itself (the homepage Month view also shows the neighbouring days of its first and last week). */
    const month = (iso: string) => {
        const anchor = londonDateKey(new Date(iso));
        return keys(visibleDates(anchor, "month", "home")).filter((date) => date.slice(0, 7) === anchor.slice(0, 7));
    };
    /* 23:30 UTC on the last day of a BST month is already the next month in London. */
    assert.equal(month("2027-06-30T23:30:00Z")[0], "2027-07-01");
    assert.equal(month("2027-03-31T23:30:00Z")[0], "2027-04-01");
    assert.equal(month("2027-10-30T23:30:00Z").length, 31);
    /* In winter London is UTC, so the month turns at midnight UTC. */
    assert.equal(month("2026-12-31T23:30:00Z")[0], "2026-12-01");
    assert.equal(month("2027-01-01T00:00:00Z")[0], "2027-01-01");
    assert.equal(month("2026-10-31T23:30:00Z")[0], "2026-10-01");
    assert.equal(londonDateKey(new Date("2027-03-27T23:30:00Z")), "2027-03-27");
    assert.equal(londonDateKey(new Date("2027-03-28T00:59:00Z")), "2027-03-28");
});

test("the homepage calendar is always the current month (as complete weeks) or the current week, and has no browsing", () => {
    for (const anchor of ["2026-12-30", "2027-01-02", "2027-03-28", "2027-02-14"]) {
        /* List: the current month only. */
        const list = keys(visibleDates(anchor, "list", "home"));
        assert(list.every((date) => date.slice(0, 7) === anchor.slice(0, 7)), `${anchor} list`);
        /* Month: the whole month, in complete Monday to Sunday weeks. */
        const month = visibleDates(anchor, "month", "home");
        assert.equal(month.length % 7, 0, `${anchor} month is whole weeks`);
        assert.equal(month[0].getUTCDay(), 1, `${anchor} month starts on a Monday`);
        assert.equal(month[month.length - 1].getUTCDay(), 0, `${anchor} month ends on a Sunday`);
        assert(list.every((date) => keys(month).includes(date)), `${anchor} month contains every day of its month`);
        /* Week: the complete current week, whatever months it spans. */
        const week = visibleDates(anchor, "week", "home");
        assert.equal(week.length, 7);
        assert(keys(week).includes(anchor));
    }
    /* A week that crosses into another month or year is shown complete, not clipped. */
    assert.deepEqual(keys(visibleDates("2026-12-30", "week", "home")), ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
    assert.deepEqual(keys(visibleDates("2027-01-02", "week", "home")), ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.match(calendar, /const rawAnchorKey = mode === "home" \? todayKey : \(browsedKey \?\? todayKey\)/);
    assert.match(calendar, /\{mode === "timetable" && anchorKey && \(\s*<div\s+className="calendar-nav"/);
    assert.equal(calendar.split('className="calendar-nav"').length - 1, 1);
    /* The full Timetable page is one click away, with the link shown only on the homepage. */
    assert.match(calendar, /\{mode === "home" && \(\s*<Link\s+href="\/timetable"/);
    assert.equal(calendar.split("View Full Timetable").length - 1, 1);
    assert.match(readFileSync("src/components/home/HomeTimetable.tsx", "utf8"), /<Timetable variant="home" \/>/);
    assert.match(readFileSync("src/app/timetable/page.tsx", "utf8"), /<Timetable variant="timetable" \/>/);
});

test("the homepage shows the regular classes, events and closure notice of its month", () => {
    const december = sessionsForDates(schedule, visibleDates("2026-12-10", "month", "home"), projected);
    assert(december.some((x) => isOngoing(x)));
    assert.equal(december.filter((x) => x.href?.includes("maggies-cats")).length, 18);
    assert.deepEqual(closuresForDates(schedule.closures, visibleDates("2026-12-10", "month", "home")).map((x) => x.id), ["christmas-new-year-2026"]);
    assert.equal(closuresForDates(schedule.closures, visibleDates("2027-02-10", "month", "home")).length, 0);
});

test("the Timetable page opens on the current month and browses by month and by week across year ends", () => {
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.match(calendar, /useState<string \| null>\(null\)/);
    assert.match(calendar, /id="today-button"/);
    /* Month by month, across the end of 2026 and back. */
    assert.equal(shiftAnchor("2026-11-27", "month", 1), "2026-12-01");
    assert.equal(shiftAnchor("2026-12-01", "month", 1), "2027-01-01");
    assert.equal(shiftAnchor("2027-01-01", "month", 1), "2027-02-01");
    assert.equal(shiftAnchor("2027-01-01", "month", -1), "2026-12-01");
    assert.equal(shiftAnchor("2026-12-15", "month", 2), "2027-02-01");
    assert.equal(shiftAnchor("2027-02-01", "list", -3), "2026-11-01");
    assert.equal(shiftAnchor("2026-01-31", "month", 1), "2026-02-01");
    /* Week by week, across the year end and the March clock change. */
    assert.equal(shiftAnchor("2026-12-28", "week", 1), "2027-01-04");
    assert.equal(shiftAnchor("2027-01-04", "week", -1), "2026-12-28");
    assert.equal(shiftAnchor("2027-03-22", "week", 1), "2027-03-29");
    assert.equal(shiftAnchor("2027-03-29", "week", -1), "2027-03-22");
    assert.equal(shiftAnchor("2027-03-28", "week", 1), "2027-04-04");
    assert.equal(shiftAnchor("2027-10-25", "week", 1), "2027-11-01");
    /* Whole weeks across a month and year boundary. */
    assert.deepEqual(keys(visibleDates("2026-12-30", "week", "timetable")), [
        "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03",
    ]);
    assert.equal(keys(visibleDates("2027-02-17", "month", "timetable")).length, 28);
    assert.equal(keys(visibleDates("2028-02-17", "list", "timetable")).length, 29);
    assert.deepEqual(calendarTitle(visibleDates("2026-12-15", "month", "timetable"), "month", "2026-12-15"), { main: "December", year: "2026" });
    assert.deepEqual(calendarTitle(visibleDates("2026-12-30", "week", "timetable"), "week", "2026-12-30"), { main: "28 December 2026 – 3 January 2027" });
    assert.deepEqual(calendarTitle(visibleDates("2027-02-17", "week", "timetable"), "week", "2027-02-17"), { main: "15–21 February 2027" });
});

test("browsing shows the right schedule, closures and filters in each month, generating only the dates on screen", () => {
    const view = (anchor: string) => visibleDates(anchor, "month", "timetable");
    const sessions = (anchor: string) => sessionsForDates(schedule, view(anchor), projected);
    /* The month's own days only: the Month view also shows the neighbouring days of its first and last week. */
    const own = (anchor: string) => sessions(anchor).filter((x) => x.date.slice(0, 7) === anchor.slice(0, 7));
    /* Past, present and future months. */
    assert.equal(own("2026-10-10").filter((x) => !isOngoing(x) && x.type === "class").length, 54);
    assert.equal(own("2026-11-10").filter((x) => isOngoing(x)).length, 0);
    assert.equal(own("2026-12-10").filter((x) => isOngoing(x)).length, 24);
    assert.equal(own("2027-01-10").filter((x) => isOngoing(x)).length, 27);
    assert.equal(own("2027-02-10").filter((x) => isOngoing(x)).length, expected("2027-02-01", "2027-02-28").length);
    /* The November view also shows the first week of December: the real ongoing classes of 1 to 6 December. */
    assert.equal(sessions("2026-11-10").filter((x) => isOngoing(x)).length, expected("2026-12-01", "2026-12-06").length);
    /* Only the dates on screen are generated. */
    for (const anchor of ["2026-12-10", "2027-01-10", "2027-02-10", "2027-07-10"]) {
        const dates = new Set(keys(view(anchor)));
        const got = sessions(anchor);
        assert(got.every((x) => dates.has(x.date)), anchor);
        assert(got.length < 60, `${anchor} generated ${got.length}`);
    }
    /* Closures appear on the right dates, and only in the months they touch. */
    assert.equal(closuresForDates(schedule.closures, view("2026-11-10")).length, 0);
    assert.equal(closuresForDates(schedule.closures, view("2026-12-10")).length, 1);
    assert.equal(closuresForDates(schedule.closures, view("2027-01-10")).length, 1);
    assert.equal(closuresForDates(schedule.closures, view("2027-02-10")).length, 0);
    /* The January view starts on Monday 28 December and the December view ends on Sunday 3 January, so both show closed days of the other month. */
    assert.equal(keys(view("2027-01-10")).filter((date) => closed(date)).length, 14);
    assert.equal(keys(view("2026-12-10")).filter((date) => closed(date)).length, 13);
    assert.equal(keys(view("2027-01-10")).filter((date) => closed(date) && date.startsWith("2027-01")).length, 10);
    assert.equal(keys(view("2026-12-10")).filter((date) => closed(date) && date.startsWith("2026-12")).length, 10);
    /* Filters work in any month. */
    const chinese = filterSessions(sessions("2027-01-10"), "all", "all", "Chinese Dance");
    assert.deepEqual(chinese.map((x) => x.date), ["2027-01-14", "2027-01-14", "2027-01-21", "2027-01-21", "2027-01-28", "2027-01-28"]);
    assert(filterSessions(sessions("2027-02-10"), "all", "2", "all").every((x) => x.day === 2));
    assert.equal(filterSessions(sessions("2026-12-10"), "event", "all", "all").length, 18);
    assert.equal(filterSessions(sessions("2027-02-10"), "event", "all", "all").length, 0);
    assert.equal(filterSessions(sessions("2027-02-10"), "class", "all", "Yoga").length, 12);
    /* The schedule file is fetched once, not on every click on Previous or Next. */
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.equal(calendar.split('fetch("/schedule.json"').length - 1, 1);
    assert.match(calendar, /\.catch\(\(\) => setLoadState\("error"\)\);\s*\}, \[\]\);/);
});

test("the Timetable page has one short notice about changing times and no month-only wording", () => {
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8").replace(/\s+/g, " ");
    assert.equal(calendar.split("Class times are subject to change. Please check the timetable before your visit.").length - 1, 1);
    assert.match(calendar, /\{mode === "timetable" && \( <p className="calendar-disclaimer">/);
    assert.doesNotMatch(calendar, /activities this month/);
    const hero = siteContent.pages.timetable.hero.subtitle;
    assert.equal(hero, "Browse classes, workshops and events by month. Dates follow London time. Check each event’s location and filter by type, day and style.");
    assert.doesNotMatch(hero, /this month/);
    assert.doesNotMatch(readFileSync("src/app/timetable/page.tsx", "utf8"), /subject to change/);
});

/* ---------- History: the calendar is a record from the August 2026 pre-opening event onwards ---------- */

const sessionsBetween = (from: string, to: string, events = projected) =>
    sessionsForDates(schedule, allDays(from, to).map((d) => new Date(`${d}T00:00:00Z`)), events);

test("the earliest confirmed record is the 8 August 2026 pre-opening event, and the lower boundary comes from the data", () => {
    assert.equal(earliestRecordedDate(schedule, projected), "2026-08-08");
    assert.deepEqual(historyBounds("2026-08-08"), { monthStart: "2026-08-01", weekStart: "2026-08-03" });
    /* The boundary follows the data: without the August event the earliest record is Opening Day on 10 September. */
    assert.equal(earliestRecordedDate(schedule, projected.filter((x) => !x.date.startsWith("2026-08"))), "2026-09-10");
    /* A genuinely earlier record would move it; nothing earlier than 8 August exists anywhere today. */
    assert.equal(earliestRecordedDate(schedule, [...projected, { date: "2026-07-20" }]), "2026-07-20");
    const everyDate = [
        ...(schedule.datedClasses ?? []).map((x) => x.date),
        ...records.flatMap((x) => (x.startDate ? [x.startDate] : [])),
        ...projected.map((x) => x.date),
        ...eventSessions.filter((x) => x.date).map((x) => x.date!),
        ...siteContent.pages.events.items.flatMap((x) => (x.dateIso ? [x.dateIso] : [])),
    ].toSorted();
    assert.equal(everyDate[0], "2026-08-08");
    assert.equal(historyBounds(undefined), undefined);
});

test("August 2026 is the earliest month that can be browsed, in every layout", () => {
    const bounds = historyBounds(earliestRecordedDate(schedule, projected));
    assert(bounds);
    /* Previous is unavailable at the boundary and available one step later. */
    assert.equal(canShift("2026-08-01", "month", -1, bounds), false);
    assert.equal(canShift("2026-08-01", "list", -1, bounds), false);
    assert.equal(canShift("2026-09-01", "month", -1, bounds), true);
    assert.equal(canShift("2026-09-01", "list", -1, bounds), true);
    assert.equal(canShift("2026-09-01", "month", -2, bounds), false, "two months back from September is July");
    assert.equal(canShift("2026-08-03", "week", -1, bounds), false, "the earliest week is Monday 3 to Sunday 9 August");
    assert.equal(canShift("2026-08-10", "week", -1, bounds), true);
    assert.equal(canShift("2026-08-10", "week", -2, bounds), false);
    /* Forward is never limited: there is no last month for recurring classes. */
    assert.equal(canShift("2026-08-01", "month", 1, bounds), true);
    assert.equal(canShift("2040-01-01", "month", 1, bounds), true);
    assert.equal(canShift("2040-01-01", "week", 1, bounds), true);
    assert.equal(canShift("2026-08-01", "month", -1, undefined), true);
    /* Stepping back from today lands on August and stops. */
    let anchor = "2026-11-27";
    let steps = 0;
    while (canShift(anchor, "month", -1, bounds)) {
        anchor = shiftAnchor(anchor, "month", -1);
        steps++;
    }
    assert.deepEqual([anchor, steps], ["2026-08-01", 3]);
    /* By week the earliest stop is the week of the August event. */
    anchor = "2026-08-31";
    while (canShift(anchor, "week", -1, bounds)) anchor = shiftAnchor(anchor, "week", -1);
    assert.equal(anchor, "2026-08-03");
});

test("switching between Month, Week and List can never show anything before the supported start", () => {
    const bounds = historyBounds("2026-08-08");
    const layouts = ["month", "week", "list"] as const;
    for (const anchor of allDays("2026-06-01", "2026-09-30")) {
        for (const layout of layouts) {
            const clamped = clampAnchor(anchor, layout, bounds);
            const shown = keys(visibleDates(clamped, layout, "timetable"));
            const lower = layout === "week" ? "2026-08-03" : "2026-08-01";
            /* The Month view also shows the empty days of the first week (27 to 31 July); the month and the history still start in August. */
            const dates = layout === "month" ? shown.filter((date) => date.slice(0, 7) === clamped.slice(0, 7)) : shown;
            assert(dates.every((date) => date >= "2026-08-01"), `${anchor} ${layout} shows only August onwards`);
            assert(dates[0] >= lower, `${anchor} ${layout}`);
            assert.deepEqual(sessionsForDates(schedule, shown.map((date) => new Date(`${date}T00:00:00Z`)), projected).filter((item) => item.date < "2026-08-08"), [], `${anchor} ${layout}: nothing before the first record`);
        }
    }
    assert.equal(clampAnchor("2026-07-15", "month", bounds), "2026-08-01");
    assert.equal(clampAnchor("2026-07-15", "list", bounds), "2026-08-01");
    assert.equal(clampAnchor("2026-07-15", "week", bounds), "2026-08-03");
    assert.equal(clampAnchor("2026-08-01", "week", bounds), "2026-08-03", "Month at August, then Week, starts on the earliest week");
    assert.deepEqual(keys(visibleDates("2026-08-03", "week", "timetable")), allDays("2026-08-03", "2026-08-09"));
    assert.equal(clampAnchor("2026-10-12", "month", bounds), "2026-10-12", "later dates are untouched");
    /* The component applies the clamp and the boundary, and the homepage has neither. */
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.match(calendar, /clampAnchor\(rawAnchorKey, layout, bounds\)/);
    assert.match(calendar, /disabled=\{!canShift\(anchorKey, layout, -1, bounds\)\}/);
    assert.match(calendar, /mode === "timetable"\s*\? historyBounds\(earliestRecordedDate\(schedule, eventSessions\)\)\s*: undefined/);
});

test("the August pre-opening event is visible, and the September opening activities and trial classes are kept", () => {
    const august = sessionsBetween("2026-08-01", "2026-08-31");
    assert.deepEqual(august.map((x) => [x.date, x.start, x.end, x.name]), [["2026-08-08", "19:00", "20:30", "Dance Meets Arts"]]);
    assert.equal(august[0].href, "/events/dance-meets-arts#session-dance-meets-arts-2026");
    assert.equal(august[0].type, "event");
    const september = sessionsBetween("2026-09-01", "2026-09-30");
    assert.equal(september.length, 14);
    const opening = september.filter((x) => x.name === "Opening Day");
    assert.deepEqual(opening.map((x) => [x.date, x.allDay]), [["2026-09-10", true]]);
    const trial = september.filter((x) => x.id.startsWith("dated-trial-"));
    assert.equal(trial.length, 13);
    assert.deepEqual([...new Set(trial.map((x) => x.date))], ["2026-09-15", "2026-09-16", "2026-09-17", "2026-09-18", "2026-09-20"]);
    /* 21 to 30 September holds no record: nothing was confirmed there, so the dates stay empty. */
    assert.equal(september.filter((x) => x.date >= "2026-09-21").length, 0);
    assert.equal(september.filter((x) => x.date === "2026-09-24").length, 0);
    /* Two trial classes with the same name on different dates stay separate records. */
    assert.equal(trial.filter((x) => x.name === "Tango Beginner").length, 2);
    assert.equal(new Set(trial.filter((x) => x.name === "Tango Beginner").map((x) => x.id)).size, 2);
});

test("trial classes, one-off classes and events keep their own dates and never recur", () => {
    const later = sessionsBetween("2026-12-01", "2027-12-31");
    assert(later.every((x) => !x.id.startsWith("dated-")));
    const trialIds = (schedule.datedClasses ?? []).filter((x) => x.id?.startsWith("trial-") || x.id?.startsWith("sep-")).map((x) => x.id);
    assert.equal(trialIds.length, 13);
    const all = sessionsBetween("2026-08-01", "2027-12-31");
    for (const id of trialIds) assert.equal(all.filter((x) => x.id.startsWith(`dated-${id}-`)).length, 1, id);
    for (const item of schedule.datedClasses ?? []) assert.equal(all.filter((x) => x.id === `dated-${item.id ?? ""}-${item.date}` || (!item.id && x.date === item.date && x.name === item.name)).length >= 1, true);
    /* Each event appears only on its own recorded dates. */
    const bySlug = new Map<string, Set<string>>();
    for (const x of projected) {
        const slug = x.href?.split("/events/")[1]?.split("#")[0] ?? x.id;
        bySlug.set(slug, new Set([...(bySlug.get(slug) ?? []), x.date]));
    }
    const dates = (slug: string) => [...(bySlug.get(slug) ?? [])].toSorted();
    assert.deepEqual(dates("dance-meets-arts"), ["2026-08-08"]);
    assert.deepEqual(dates("county-hall-dance-centre-opening-day"), ["2026-09-10"]);
    assert.deepEqual(dates("memory-of-china"), ["2026-10-03", "2026-10-04"]);
    assert.deepEqual(dates("halloween-pumpkin-carving-workshop"), ["2026-10-31"]);
    assert.deepEqual(dates("random-dance-party"), ["2026-11-29"]);
    assert.deepEqual(dates("maggies-cats-christmas-family-show"), ["2026-12-05", "2026-12-06", "2026-12-12", "2026-12-13", "2026-12-19", "2026-12-20"]);
    assert(projected.every((x) => x.date <= "2026-12-20"), "no event session is repeated into 2027");
    assert.equal(sessionsBetween("2027-01-01", "2027-12-31").filter((x) => x.type !== "class").length, 0);
});

test("historical monthly schedules show what applied at the time, with no gap filled from the current timetable", () => {
    const classes = (from: string, to: string) => sessionsBetween(from, to).filter((x) => x.type === "class");
    assert.equal(classes("2026-08-01", "2026-08-31").length, 0, "no regular class is shown in August");
    assert.equal(classes("2026-09-01", "2026-09-30").length, 13, "September has only the trial week classes");
    assert.equal(classes("2026-09-01", "2026-09-14").length, 0, "nothing before the trial week");
    assert.equal(classes("2026-09-21", "2026-09-23").length, 0, "an empty historical date stays empty");
    assert.equal(classes("2026-10-01", "2026-10-31").length, 54);
    assert.equal(classes("2026-11-01", "2026-11-30").length, 36);
    assert.equal(sessionsBetween("2026-11-01", "2026-11-30").length, 42);
    assert.equal(classes("2026-12-01", "2026-12-31").length, 24);
    /* A class that changed over time keeps the time it had in each period. */
    const class1 = sessionsBetween("2026-09-01", "2027-01-31")
        .filter((x) => /Class 1/.test(x.name) && x.style === "Chinese Dance")
        .map((x) => [x.date, x.start, x.end]);
    assert.deepEqual(class1.slice(0, 3), [["2026-09-17", "18:30", "20:00"], ["2026-10-01", "18:30", "20:00"], ["2026-10-08", "18:30", "20:00"]]);
    assert(class1.every(([, start, end]) => start === "18:30" && end === "20:00"), "Class 1 is 18:30 to 20:00 in every period");
    assert.deepEqual(class1.filter(([d]) => d >= "2026-11-01" && d <= "2026-11-30").map(([, s, e]) => `${s}-${e}`), ["18:30-20:00", "18:30-20:00", "18:30-20:00", "18:30-20:00"]);
    assert.deepEqual(class1.filter(([d]) => d >= "2026-12-01").map(([, s, e]) => `${s}-${e}`), ["18:30-20:00", "18:30-20:00", "18:30-20:00", "18:30-20:00", "18:30-20:00", "18:30-20:00"]);
});

test("discontinued classes stay visible in their own period and do not reach later months", () => {
    const count = (name: string, from: string, to: string) => sessionsBetween(from, to).filter((x) => x.name === name).length;
    assert.equal(count("Yoga (Therapeutic Yoga)", "2026-10-01", "2026-10-31"), 5);
    assert.equal(count("Yoga (Therapeutic Yoga)", "2026-11-01", "2027-12-31"), 0);
    assert.equal(count("Tango Milonga", "2026-10-01", "2026-10-31"), 5);
    assert.equal(count("Tango Milonga", "2026-11-01", "2027-12-31"), 0);
    assert.equal(count("Chinese Dance Class 2", "2026-10-01", "2026-10-31"), 5);
    assert.equal(count("Chinese Dance Class 2", "2026-11-01", "2027-12-31"), 0);
    /* The Sunday morning Yoga (Inside Flow) of October is a different, finished class. */
    assert.equal(sessionsBetween("2026-10-01", "2026-10-31").filter((x) => x.name === "Yoga (Inside Flow)" && x.day === 6).length, 4);
    assert.equal(sessionsBetween("2026-11-01", "2027-12-31").filter((x) => x.name === "Yoga (Inside Flow)" && x.day === 6).length, 0);
});

test("Saturday Yoga (Inside Flow): November history unchanged, nothing in December, resumes on 16 January 2027 and keeps going", () => {
    const inside = (from: string, to: string) => sessionsBetween(from, to).filter((x) => x.name === "Yoga (Inside Flow)" && x.day === 5);
    /* November: the four historical Saturdays, exactly as before. */
    assert.deepEqual(inside("2026-11-01", "2026-11-30").map((x) => [x.date, x.start, x.end]), [
        ["2026-11-07", "13:00", "14:30"],
        ["2026-11-14", "13:00", "14:30"],
        ["2026-11-21", "13:00", "14:30"],
        ["2026-11-28", "13:00", "14:30"],
    ]);
    /* December and the closure: none, because the class was deliberately not scheduled then. */
    assert.equal(inside("2026-12-01", "2026-12-31").length, 0);
    assert.equal(inside("2026-12-22", "2027-01-10").length, 0);
    assert.equal(inside("2027-01-11", "2027-01-15").length, 0);
    /* The first Saturday after the closure, then every Saturday. */
    const later = inside("2027-01-01", "2027-12-31");
    assert.equal(later[0].date, "2027-01-16");
    assert.deepEqual(later.slice(0, 4).map((x) => x.date), ["2027-01-16", "2027-01-23", "2027-01-30", "2027-02-06"]);
    assert.equal(later.length, allDays("2027-01-16", "2027-12-31").filter((d) => weekday(d) === 5).length);
    assert(later.every((x) => x.start === "13:00" && x.end === "14:30" && x.day === 5 && x.style === "Yoga" && x.type === "class"));
    for (const [from, to, count] of [["2027-01-01", "2027-01-31", 3], ["2027-02-01", "2027-02-28", 4], ["2027-03-01", "2027-03-31", 4]] as const)
        assert.equal(inside(from, to).length, count, from);
    assert(inside("2030-06-01", "2030-06-30").length >= 4, "still running years later");
    assert.equal(new Set(later.map((x) => x.id)).size, later.length);
    /* The homepage shows it in a month when it falls there, and not in December. */
    const home = (anchor: string) => sessionsForDates(schedule, visibleDates(anchor, "month", "home"), projected).filter((x) => x.name === "Yoga (Inside Flow)" && x.day === 5);
    assert.equal(home("2027-01-20").length, 3);
    assert.equal(home("2026-12-10").length, 0);
    /* Month, Week and List all find the first resumed Saturday. */
    for (const layout of ["month", "week", "list"] as const) {
        const dates = visibleDates(layout === "week" ? "2027-01-16" : "2027-01-20", layout, "timetable");
        assert(sessionsForDates(schedule, dates).some((x) => x.name === "Yoga (Inside Flow)" && x.date === "2027-01-16"), layout);
    }
    assert.equal(sessionsForDates(schedule, visibleDates("2027-01-09", "week", "timetable")).filter((x) => x.name === "Yoga (Inside Flow)").length, 0, "the week before it resumes");
    /* A one-day exception still works on the ongoing Saturday class. */
    const data: ScheduleData = {
        ...schedule,
        classes: records.map((x) => (x.id === "weekly-yoga-inside-flow-sat" ? { ...x, cancelledDates: ["2027-02-13"] } : x)),
    };
    assert.deepEqual(
        sessionsForDates(data, allDays("2027-02-01", "2027-02-28").map((d) => new Date(`${d}T00:00:00Z`))).filter((x) => x.name === "Yoga (Inside Flow)").map((x) => x.date),
        ["2027-02-06", "2027-02-20", "2027-02-27"],
    );
});

test("a class added later does not appear before its start date", () => {
    const data: ScheduleData = {
        classes: [{ id: "new", day: 1, start: "18:00", end: "19:00", name: "New class", style: "Yoga", startDate: "2027-03-02" }],
    };
    const got = (from: string, to: string) => actual(from, to, data);
    assert.equal(got("2026-08-01", "2027-03-01").length, 0);
    assert.equal(got("2027-03-02", "2027-03-02").length, 1);
    assert(got("2027-03-02", "2027-12-31").length > 40);
    /* The real ongoing classes never appear before 1 December 2026. */
    assert.equal(actual("2026-08-01", "2026-11-30").length, 0);
    for (const record of ongoing) assert.equal(sessionsBetween("2026-08-01", "2026-11-30").filter((x) => x.id.includes(record.id!)).length, 0, record.id);
});

test("past event pages stay available, and ended performances no longer offer booking", () => {
    const events = siteContent.pages.events.items;
    const routes = new Set(getAllEventRouteSlugs());
    for (const event of events) {
        assert(routes.has(event.slug), `${event.slug} keeps its page`);
        assert(isPublicEvent(event.slug), event.slug);
    }
    /* Only the two pages retired by an earlier decision are not public; their records are still stored. */
    assert.deepEqual([...retiredEventSlugs].toSorted(), ["ceramics-workshop-with-yasemin", "milonga-ojo-opening-night"]);
    for (const slug of retiredEventSlugs) assert(eventSessions.some((x) => x.eventSlug === slug), `${slug} data is kept`);
    const maggies = events.find((x) => x.slug === "maggies-cats-christmas-family-show")!;
    /* No performance has a confirmed end time, so the run counts as current until the end of its last day (20 December, London time),
       never from the morning of the 20th and never while the 15:00 performance may still be on. */
    assert.equal(isEventEnded(maggies, "2026-12-19T12:00"), false);
    assert.equal(isEventEnded(maggies, "2026-12-20T00:00"), false);
    assert.equal(isEventEnded(maggies, "2026-12-20T11:00"), false);
    assert.equal(isEventEnded(maggies, "2026-12-20T15:30"), false);
    assert.equal(isEventEnded(maggies, "2026-12-20T23:58"), false);
    assert.equal(isEventEnded(maggies, "2026-12-21T00:00"), true);
    /* The instant is converted to London time: 23:30 UTC on 20 December is 23:30 in London (winter), still current. */
    assert.equal(isEventEnded(maggies, new Date("2026-12-20T23:30:00Z")), false);
    assert.equal(isEventEnded(maggies, new Date("2026-12-21T00:00:00Z")), true);
    assert.equal(isEventEnded(maggies, "2026-12-20T14:00"), false);
    assert.equal(isEventEnded(maggies, "2026-12-21T00:01"), true);
    assert.equal(isEventEnded(maggies, "2027-06-01T12:00"), true);
    /* All historical sessions remain, whatever the date today is. */
    assert.equal(maggies.sessions?.length, 18);
    assert.equal(events.find((x) => x.slug === "four-seasons-festival")?.sessions?.length, 9);
    assert.equal(events.find((x) => x.slug === "memory-of-china")?.sessions?.length, 2);
    assert.equal(sessionsBetween("2026-12-01", "2026-12-31").filter((x) => x.href?.includes("maggies-cats")).length, 18);
    const show = readFileSync("src/components/events/ChristmasShowPage.tsx", "utf8");
    assert.equal(show.split("{...book}").length - 1, 3);
    assert.equal(show.split("isPast ?").length - 1, 3, "all three booking buttons are replaced once the run has finished");
    assert.match(show, /These performances have now finished\./);
    assert.match(readFileSync("src/app/events/[slug]/page.tsx", "utf8"), /isPast=\{isEventEnded\(event\)\}/);
    /* The generic event page already hides its booking actions once an event has ended. */
    assert.match(readFileSync("src/app/events/[slug]/page.tsx", "utf8"), /!isPast &&/);
    /* Past events are labelled in the calendar too. */
    assert.match(readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8"), /status === "ended" && \(\s*<span className="session-kind">\s*Past event/);
});

test("the homepage still never opens the history: neighbouring days before the first record show no activities", () => {
    /* August 2026 is the first month with records. Its first week starts on Monday 27 July, which is real but empty. */
    const month = visibleDates("2026-08-10", "month", "home");
    assert.equal(keys(month)[0], "2026-07-27");
    assert.equal(keys(visibleDates("2026-08-10", "list", "home"))[0], "2026-08-01");
    const earliest = earliestRecordedDate(schedule, projected);
    const sessions = sessionsForDates(schedule, month, projected);
    assert.ok(earliest);
    assert.ok(sessions.every((session) => session.date >= earliest), "nothing is invented before the earliest record");
    assert.deepEqual(sessions.filter((session) => session.date < "2026-08-01"), []);
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.match(calendar, /mode === "home" \? todayKey/);
    assert.equal(calendar.split("canShift(").length - 1, 1);
    assert.match(readFileSync("src/components/home/HomeTimetable.tsx", "utf8"), /variant="home"/);
});
