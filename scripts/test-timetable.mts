import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
    canBookSession,
    sessionStatus,
} from "../src/lib/class-calendar/booking-status";
import { test } from "node:test";
import {
    eventSessions,
    publicSessionsForEvent,
} from "../src/content/event-sessions";
import { siteContent } from "../src/content/site";
import { resolveVenueId, SCHOOL_VENUE_ID } from "../src/content/venues";
import type { EventCard, EventSession } from "../src/content/types";
import {
    closureOn,
    closuresForDates,
    filterSessions,
    calendarSessionsForEvents,
    schoolEventSessions,
    sessionsForDates,
    type ScheduleData,
} from "../src/lib/class-calendar/sessions";
const schedule: ScheduleData = JSON.parse(
    readFileSync("public/schedule.json", "utf8"),
);
const projected = calendarSessionsForEvents(siteContent.pages.events.items);
const dates = (year: number, month: number) =>
    Array.from(
        { length: new Date(Date.UTC(year, month, 0)).getUTCDate() },
        (_, i) => new Date(Date.UTC(year, month - 1, i + 1)),
    );
const fixture = (sessions: EventSession[]) =>
    [{ slug: "fixture", sessions }] as EventCard[];
const base: EventSession = {
    id: "fixture",
    eventSlug: "fixture",
    title: "Example",
    date: "2026-10-24",
    start: "10:00",
    end: "11:00",
    venueId: SCHOOL_VENUE_ID,
    type: "event",
    published: true,
};

test("festival page retains nine sessions, calendar includes exactly the three school sessions", () => {
    const programme = publicSessionsForEvent("four-seasons-festival");
    assert.equal(programme.length, 9);
    const festival = projected.filter((x) =>
        x.href?.includes("four-seasons-festival"),
    );
    assert.deepEqual(
        festival.map((x) => [x.date, x.start, x.end]),
        [
            ["2026-10-24", "11:00", "12:00"],
            ["2026-10-24", "14:00", "15:30"],
            ["2026-10-24", "16:00", "17:30"],
        ],
    );
    assert.equal(
        festival.find((x) => x.name === "Autumn Flow and Sound")?.venueBooking,
        false,
    );
    const day = sessionsForDates(schedule, [new Date("2026-10-24")], projected);
    assert.equal(
        day.filter((x) => x.href?.includes("four-seasons-festival")).length,
        3,
    );
});
test("external venue events and incomplete concerts do not enter timetable", () => {
    /* Concerts without an end time stay out; the confirmed 20 November concert appears once. */
    const concertItems = projected.filter((x) =>
        x.href?.includes("lunchtime-concert-series"),
    );
    assert.deepEqual(
        concertItems.map((x) => [x.date, x.start, x.end, x.name]),
        [["2026-11-20", "13:00", "14:00", "The Romantic Heart"]],
    );
    const concerts = publicSessionsForEvent("lunchtime-concert-series");
    assert.equal(
        concerts.find((x) => x.date === "2026-09-25")?.venueId,
        "county-hall-atrium",
    );
    assert.equal(
        concerts.find((x) => x.date === "2026-10-23")?.venueId,
        SCHOOL_VENUE_ID,
    );
    /* Only concerts without a published end time stay out of the timetable. */
    assert(
        concerts.filter((x) => x.date !== "2026-11-20").every((x) => !x.end),
    );
    const romantic = concerts.find((x) => x.date === "2026-11-20");
    assert.equal(romantic?.title, "The Romantic Heart");
    assert.equal(romantic?.start, "13:00");
    assert.equal(romantic?.end, "14:00");
    assert.equal(romantic?.venueId, "london-county-hall");
    assert.equal(
        concerts.filter((x) => x.title === "The Romantic Heart").length,
        1,
    );
});
test("November-only classes and workshops do not leak into December", () => {
    const november = sessionsForDates(schedule, dates(2026, 11), projected);
    assert.equal(
        november.filter((x) => x.name === "Yoga (Inside Flow)").length,
        4,
    );
    assert.equal(november.filter((x) => x.type === "workshop").length, 3);
    assert.equal(november.length, 42);
    assert(
        !sessionsForDates(schedule, dates(2026, 12), projected).some(
            (x) =>
                x.name.includes("Workshop") || x.name.includes("Inside Flow"),
        ),
    );
});
test("legacy weekly tuples, date bounds and both cancellation forms remain supported", () => {
    const data: ScheduleData = {
        classes: [
            [0, "09:00", "10:00", "Legacy", "Yoga"],
            {
                day: 0,
                start: "11:00",
                end: "12:00",
                name: "Cancelled",
                style: "Yoga",
                cancelledDates: ["2026-11-02"],
            },
        ],
        datedClasses: [
            {
                date: "2026-11-02",
                start: "13:00",
                end: "14:00",
                name: "Cancelled dated",
                style: "Yoga",
                cancelled: true,
            },
        ],
    };
    assert.deepEqual(
        sessionsForDates(data, [new Date("2026-11-02")]).map((x) => x.name),
        ["Legacy"],
    );
});
test("publication, venue and complete valid timings are required", () => {
    for (const patch of [
        { published: false },
        { published: undefined },
        { cancelled: true },
        { date: undefined },
        { date: "2026-02-30" },
        { end: undefined },
        { end: "09:00" },
        { start: "25:00" },
        { venueId: undefined },
        { venueId: "Unknown Dance Centre" },
        { venueId: "county-hall" },
    ])
        assert.equal(
            schoolEventSessions(fixture([{ ...base, ...patch }])).length,
            0,
        );
});
test("venue aliases are exact and never match the whole building", () => {
    assert.equal(resolveVenueId("County Hall Dance Centre"), SCHOOL_VENUE_ID);
    assert.equal(resolveVenueId("Atrium, County Hall"), "county-hall-atrium");
    assert.equal(resolveVenueId("County Hall"), "county-hall");
    assert.equal(resolveVenueId("near the Dance Centre"), undefined);
});
test("Event plus Venue Booking filters do not duplicate the session", () => {
    const result = schoolEventSessions(
        fixture([
            { ...base, venueBooking: true, style: "Yoga" },
            { ...base, venueBooking: true, style: "Yoga" },
        ]),
    );
    assert.equal(result.length, 1);
    for (const type of ["all", "event", "venue-booking"] as const)
        assert.equal(filterSessions(result, type, "5", "Yoga").length, 1);
    assert.equal(filterSessions(result, "class", "all", "all").length, 0);
    assert.equal(filterSessions(result, "all", "0", "Yoga").length, 0);
});
test("private bookings are anonymous and have no link or booking action", () => {
    const result = schoolEventSessions(
        [],
        [
            {
                ...base,
                private: true,
                title: "Private customer name",
                description: ["Private contact"],
                venueBooking: true,
                setupStart: "09:30",
                teardownEnd: "11:30",
            },
        ],
    );
    assert.equal(result[0].name, "Private booking");
    assert.equal(result[0].href, undefined);
    assert(!JSON.stringify(result).includes("Private customer"));
    assert(!JSON.stringify(result).includes("Private contact"));
    assert.equal(result[0].occupancyStart, "09:30");
    assert.equal(result[0].occupancyEnd, "11:30");
});
test("unpublished and private programme entries never enter generated client copy", () => {
    eventSessions.push(
        { ...base, private: true },
        { ...base, id: "draft", published: false },
    );
    try {
        assert.equal(publicSessionsForEvent("fixture").length, 0);
    } finally {
        eventSessions.splice(-2);
    }
});
test("event links target the parent page and stable session anchor", () => {
    for (const item of projected)
        assert.match(
            item.href!,
            item.id.startsWith("event-")
                ? /^\/events\/[^/#]+$/
                : /^\/events\/[^/]+#session-/,
        );
    const schoolConcert = {
        ...base,
        eventSlug: "lunchtime-concert-series",
        end: "14:00",
    };
    assert.equal(
        schoolEventSessions([
            { slug: schoolConcert.eventSlug, sessions: [schoolConcert] },
        ] as EventCard[])[0].href,
        "/events/lunchtime-concert-series#session-fixture",
    );
});

test("organising relationships never override venue or timing requirements", () => {
    const organised = {
        ...base,
        venueId: "members-terrace",
        organiser: "County Hall Dance & Performing Arts School",
        relationship: "organised" as const,
        venueBooking: true,
    };
    assert.equal(schoolEventSessions(fixture([organised])).length, 0);
    const opening = publicSessionsForEvent(
        "county-hall-dance-centre-opening-day",
    )[0];
    assert.equal(opening.date, "2026-09-10");
    assert.equal(opening.venueId, SCHOOL_VENUE_ID);
    assert.equal(opening.allDay, true);
    const day = projected.find((x) => x.href?.includes("opening-day"));
    assert.equal(day?.allDay, true);
    assert.equal(day?.start, "");
    assert.equal(day?.end, "");
});

test("historical schedule is bounded: no regular classes before Trial Week", () => {
    assert.equal(sessionsForDates(schedule, dates(2026, 8)).length, 0);
    assert.equal(
        sessionsForDates(schedule, dates(2026, 9).slice(0, 14)).length,
        0,
    );
    const trial = sessionsForDates(schedule, dates(2026, 9).slice(13, 20));
    assert.equal(trial.length, 13);
    assert.deepEqual(
        trial.map((x) => [x.date.slice(-2), x.start, x.end, x.name]),
        [
            ["15", "12:30", "13:15", "Sound Healing with Yoga"],
            ["15", "18:30", "19:30", "Tai Chi"],
            ["15", "19:30", "20:30", "Contemporary Dance"],
            ["16", "18:30", "19:20", "Yoga (Basic Flow)"],
            ["16", "19:30", "20:30", "Tango Beginner"],
            ["16", "20:30", "21:30", "Tango Advanced"],
            ["17", "18:30", "20:00", "Chinese Dance Class 1"],
            ["17", "20:00", "21:30", "Chinese Dance Class 2"],
            ["18", "18:30", "19:20", "Yoga (Flow Yoga)"],
            ["18", "19:30", "20:30", "Broadway Jazz"],
            ["20", "10:30", "12:00", "Yoga (Ground Exploration)"],
            ["20", "15:00", "16:00", "Tango Beginner"],
            ["20", "16:00", "19:00", "Tango Milonga"],
        ],
    );
    /* 21 to 30 September has no recorded class: the two 24 September entries were inferred from a ClassManager package start date and were removed. */
    assert.deepEqual(sessionsForDates(schedule, dates(2026, 9).slice(20)), []);
});

test("October and November use distinct versions without extending into December", () => {
    const october = sessionsForDates(schedule, dates(2026, 10));
    assert.equal(october.length, 54);
    assert.equal(
        october.filter((x) => x.name === "Tango Intermediate").length,
        4,
    );
    assert.equal(
        october.filter((x) => x.name === "Yoga (Therapeutic Yoga)").length,
        5,
    );
    assert(
        october
            .filter((x) => x.name === "Chinese Dance Class 1")
            .every((x) => x.start === "18:30" && x.end === "20:00"),
    );
    assert(
        october
            .filter((x) => x.name === "Yoga (Gentle Flow)")
            .every((x) => x.end === "19:20"),
    );
    const november = sessionsForDates(schedule, dates(2026, 11));
    assert.equal(november.length, 38);
    assert(
        november
            .filter((x) => x.name === "Yoga (Gentle Flow)")
            .every((x) => x.end === "19:30"),
    );
    /* December now continues the confirmed weekly timetable: 24 classes on the three weeks before the closure. */
    assert.equal(sessionsForDates(schedule, dates(2026, 12)).length, 24);
    assert.equal(sessionsForDates(schedule, dates(2026, 12)).filter((x) => x.date >= "2026-12-22").length, 0);
    for (const month of [9, 10, 11]) {
        const rows = sessionsForDates(schedule, dates(2026, month));
        assert.equal(
            new Set(rows.map((x) => `${x.date}|${x.start}|${x.end}|${x.name}`))
                .size,
            rows.length,
        );
    }
});

test("London booking boundaries include exact start/end, summer time and winter time", () => {
    for (const [date, offset] of [
        ["2026-09-15", 1],
        ["2026-11-03", 0],
    ] as const) {
        const item = { date, start: "18:30", end: "19:30" };
        const instant = (hour: number, minute: number, second = 0) =>
            new Date(
                `${date}T${String(hour - offset).padStart(2, "0")}:${minute}:${String(second).padStart(2, "0")}Z`,
            );
        assert.equal(sessionStatus(item, instant(18, 29, 59)), "upcoming");
        assert(canBookSession(item, instant(18, 29, 59)));
        assert.equal(sessionStatus(item, instant(18, 30)), "ongoing");
        assert(!canBookSession(item, instant(18, 30)));
        assert.equal(sessionStatus(item, instant(19, 29, 59)), "ongoing");
        assert.equal(sessionStatus(item, instant(19, 30)), "ended");
        assert(!canBookSession(item, instant(19, 30)));
    }
    assert.equal(
        sessionStatus(
            { date: "2026-09-15", start: "", end: "" },
            new Date("2026-11-02T12:00Z"),
        ),
        "ended",
    );
    assert(
        !canBookSession(
            { date: "2026-11-03", start: "", end: "" },
            new Date("2026-11-02T12:00Z"),
        ),
    );
    assert.equal(
        sessionStatus(
            { date: "2026-10-25", start: "10:00", end: "11:00" },
            new Date("2026-10-25T11:00Z"),
        ),
        "ended",
    );
});

test("retired standalone events retain raw records but have no public entry or calendar links", () => {
    for (const slug of [
        "milonga-ojo-opening-night",
        "ceramics-workshop-with-yasemin",
    ]) {
        assert(eventSessions.some((x) => x.eventSlug === slug));
        assert(!siteContent.pages.events.items.some((x) => x.slug === slug));
        assert(!JSON.stringify(siteContent).includes(`/events/${slug}`));
        assert(!projected.some((x) => x.href?.includes(slug)));
    }
    assert(siteContent.pages.classes.styles.some((x) => x.slug === "tango"));
    assert(
        siteContent.pages.events.categories.some((x) => x.slug === "milonga"),
    );
});

test("explicit calendar entries retain verified historical times without exposing private or cancelled sessions", () => {
    const memory = projected.filter((x) => x.href?.includes("memory-of-china"));
    assert.deepEqual(
        memory.map((x) => [x.date, x.start, x.end]),
        [
            ["2026-10-03", "12:00", "17:30"],
            ["2026-10-04", "12:00", "17:30"],
        ],
    );
    assert(
        memory.every(
            (x) => x.location === "Members’ Terrace" && !x.venueBooking,
        ),
    );
    const dance = projected.find((x) => x.href?.includes("dance-meets-arts"));
    assert.deepEqual(
        [dance?.date, dance?.start, dance?.end, dance?.location],
        ["2026-08-08", "19:00", "20:30", "Members’ Terrace"],
    );
    for (const patch of [
        { private: true },
        { published: false },
        { cancelled: true },
        { calendarVisible: false },
        { venueId: "unknown" },
    ]) {
        assert.equal(
            schoolEventSessions(
                fixture([
                    {
                        ...base,
                        venueId: "members-terrace",
                        calendarVisible: true,
                        ...patch,
                    },
                ]),
            ).length,
            0,
        );
    }
    /* 13 trial-week classes and Opening Day. The 24 September entries were removed. */
    assert.equal(
        sessionsForDates(schedule, dates(2026, 9), projected).length,
        14,
    );
    assert.equal(
        sessionsForDates(schedule, dates(2026, 10), projected).length,
        60,
    );
});

test("November workshop changes are one-off, complete and unique", () => {
    const november = sessionsForDates(
        schedule,
        dates(2026, 11),
        projected,
    ).filter((x) => x.type === "workshop");
    assert.deepEqual(
        november.map((x) => [x.date, x.start, x.end, x.name]),
        [
            ["2026-11-14", "15:00", "20:00", "¡Ojito! Workshops & Practilonga"],
            ["2026-11-21", "15:00", "20:00", "¡Ojito! Workshops & Practilonga"],
            ["2026-11-28", "15:00", "18:00", "Acting Workshop"],
        ],
    );
});

test("28 November shows the workshop and the evening event separately", () => {
    const day = sessionsForDates(schedule, dates(2026, 11), projected).filter(
        (x) => x.date === "2026-11-28" && x.type !== "class",
    );
    assert.deepEqual(
        day.map((x) => [x.start, x.end, x.name, x.href]),
        [
            [
                "15:00",
                "18:00",
                "Acting Workshop",
                "/events/an-actors-work-with-an-object",
            ],
            [
                "19:30",
                "20:00",
                "Within One Room",
                "/events/within-one-room-stillness-in-motion",
            ],
        ],
    );
    assert.equal(day[1].admission, "Free admission");
});

test("published timed lessons and event sessions have no overlapping school intervals", () => {
    for (const month of [9, 10, 11, 12]) {
        const rows = sessionsForDates(
            schedule,
            dates(2026, month),
            projected,
        ).filter(
            (x) =>
                !x.allDay &&
                x.start &&
                x.end &&
                (!x.location ||
                    x.location ===
                        "County Hall Dance & Performing Arts School"),
        );
        for (let i = 0; i < rows.length; i++)
            for (let j = i + 1; j < rows.length; j++) {
                const a = rows[i],
                    b = rows[j];
                if (a.date !== b.date) continue;
                assert(
                    !(a.start < b.end && b.start < a.end),
                    `${a.date}: ${a.name} overlaps ${b.name}`,
                );
            }
    }
});

test("both November ¡Ojito! workshop dates link to the Tango Fever booking page", () => {
    const november = sessionsForDates(schedule, dates(2026, 11), projected);
    const tango = november.filter(
        (x) => x.name === "¡Ojito! Workshops & Practilonga",
    );
    assert.deepEqual(
        tango.map((x) => [x.date, x.bookingUrl]),
        [
            [
                "2026-11-14",
                "https://www.tango-fever.com/london-milongas/rodrigo-fonti/",
            ],
            [
                "2026-11-21",
                "https://www.tango-fever.com/london-milongas/rodrigo-fonti/",
            ],
        ],
    );
});

const closure = schedule.closures?.[0];

test("the Christmas and New Year closure runs from 22 December 2026 to 10 January 2027, both included", () => {
    assert.equal(schedule.closures?.length, 1);
    assert.equal(closure?.name, "Christmas & New Year Break");
    assert.equal(closure?.startDate, "2026-12-22");
    assert.equal(closure?.endDate, "2027-01-10");
    assert.equal(
        closure?.message,
        "The school will be closed from 22 December 2026 to 10 January 2027. Regular classes will resume on Monday 11 January 2027.",
    );
    const on = (date: string) => closureOn(schedule.closures, date) !== undefined;
    assert.equal(on("2026-12-21"), false);
    assert.equal(on("2026-12-22"), true);
    assert.equal(on("2026-12-25"), true);
    assert.equal(on("2026-12-31"), true);
    assert.equal(on("2027-01-01"), true);
    assert.equal(on("2027-01-10"), true);
    assert.equal(on("2027-01-11"), false);
    /* 22 December 2026 is a Tuesday and 11 January 2027 is the Monday classes resume. */
    assert.equal(new Date("2026-12-22T00:00:00Z").getUTCDay(), 2);
    assert.equal(new Date("2027-01-11T00:00:00Z").getUTCDay(), 1);
    assert.deepEqual(
        closuresForDates(schedule.closures, dates(2026, 12)).map((x) => x.id),
        ["christmas-new-year-2026"],
    );
    assert.deepEqual(
        closuresForDates(schedule.closures, dates(2027, 1)).map((x) => x.id),
        ["christmas-new-year-2026"],
    );
    assert.equal(closuresForDates(schedule.closures, dates(2026, 11)).length, 0);
    assert.equal(closuresForDates(schedule.closures, dates(2027, 2)).length, 0);
});

test("regular weekly classes do not run in the closure but their records and special events are untouched", () => {
    /* Weekly classes with no end date on every weekday, so the closure alone decides what shows. */
    const weekly: ScheduleData = {
        classes: [0, 1, 2, 3, 4, 5, 6].map((day) => ({
            id: `w${day}`,
            day,
            start: "18:30",
            end: "19:30",
            name: `Weekly ${day}`,
            style: "Yoga",
        })),
        datedClasses: [
            { id: "special", date: "2026-12-23", start: "11:00", end: "12:00", name: "Special workshop", style: "Yoga", type: "workshop" },
        ],
        closures: schedule.closures,
    };
    const event = [
        {
            id: "event-x",
            date: "2026-12-24",
            day: 3,
            start: "10:00",
            end: "11:00",
            name: "Special event",
            style: "",
            type: "event" as const,
            venueBooking: false,
        },
    ];
    const december = sessionsForDates(weekly, [...dates(2026, 12), ...dates(2027, 1)], event);
    const days = (from: string, to: string) =>
        december.filter((x) => x.id.startsWith("weekly") && x.date >= from && x.date <= to);
    /* 1 to 21 December: three full weeks of seven classes. */
    assert.equal(days("2026-12-01", "2026-12-21").length, 21);
    assert.equal(days("2026-12-21", "2026-12-21").length, 1);
    assert.equal(days("2026-12-22", "2027-01-10").length, 0);
    /* From Monday 11 January regular classes appear again. */
    assert.equal(days("2027-01-11", "2027-01-11").length, 1);
    assert.equal(days("2027-01-11", "2027-01-11")[0].day, 0);
    assert.equal(days("2027-01-11", "2027-01-31").length, 21);
    /* A dated one-off class and an event inside the closure are preserved. */
    assert(december.some((x) => x.name === "Special workshop" && x.date === "2026-12-23"));
    assert(december.some((x) => x.name === "Special event" && x.date === "2026-12-24"));
    /* Without the closure the same classes would have run, so the closure is what hides them. */
    const open = sessionsForDates({ ...weekly, closures: [] }, dates(2026, 12));
    assert.equal(open.filter((x) => x.id.startsWith("weekly") && x.date >= "2026-12-22").length, 10);
    /* The published schedule: its recurring records are not edited to hide anything, and the real classes skip the closure. */
    assert(schedule.classes.every((x) => !Array.isArray(x) && !x.cancelledDates?.length));
    const real = sessionsForDates(schedule, [...dates(2026, 12), ...dates(2027, 1)]);
    assert(real.length > 0);
    assert.equal(real.filter((x) => x.date >= "2026-12-22" && x.date <= "2027-01-10").length, 0);
    assert(real.some((x) => x.date === "2026-12-21" || x.date === "2026-12-17"));
    assert(real.some((x) => x.date === "2027-01-12"));
});

test("Maggie’s Cats stays in the calendar through the closure: 18 performances, one entry each, linked to the event page", () => {
    const maggies = projected.filter((x) => x.href?.startsWith("/events/maggies-cats-christmas-family-show"));
    assert.equal(maggies.length, 18);
    assert.equal(new Set(maggies.map((x) => x.id)).size, 18);
    assert.deepEqual(
        [...new Set(maggies.map((x) => x.date))].sort(),
        ["2026-12-05", "2026-12-06", "2026-12-12", "2026-12-13", "2026-12-19", "2026-12-20"],
    );
    for (const date of new Set(maggies.map((x) => x.date)))
        assert.deepEqual(maggies.filter((x) => x.date === date).map((x) => x.start).sort(), ["11:00", "13:00", "15:00"]);
    assert(maggies.every((x) => x.type === "event" && x.href!.includes("#session-")));
    /* All six dates are before the closure, so the closure hides none of them. */
    assert(maggies.every((x) => !closureOn(schedule.closures, x.date)));
    const december = sessionsForDates(schedule, dates(2026, 12), projected);
    assert.equal(december.filter((x) => x.href?.includes("maggies-cats")).length, 18);
});

test("the calendar shows the closure notice and marks every closed day", () => {
    const source = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    assert.match(source, /className="calendar-closure"/);
    assert.match(source, /<strong>Closed<\/strong>/);
    assert.match(source, /closuresForDates\(schedule\.closures, displayDates\)/);
    assert.match(source, /!visible\.length && !activeClosures\.length/);
    assert.match(readFileSync("src/components/timetable/class-calendar.css", "utf8"), /\.closure-day/);
});
