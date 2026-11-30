# Timetable maintenance guide

The timetable is a record of the school's activities from the first confirmed event (Dance Meets Arts, 8 August 2026) onwards, as well as the current and future programme. Old records are never removed or overwritten when something changes. Instead, an old record is given an end date and a new one starts after it.

## Where things live

| What | Where |
| --- | --- |
| Regular weekly classes (old, current and future) | `public/schedule.json`, `classes` |
| One-off classes, such as trial classes and workshops | `public/schedule.json`, `datedClasses` |
| School closures | `public/schedule.json`, `closures` |
| Events with their own page, and their sessions | `src/content/event-sessions.ts` and `src/content/events/` |

Events are not copied into `schedule.json`. A session in `event-sessions.ts` appears in the calendar by itself (see "A new special event").

The rest of this guide is about `public/schedule.json`. It is plain JSON: every record is one `{ ... }` block, separated by commas.

## How a regular class works

A record in `classes` repeats every week on its `day` (0 = Monday, 6 = Sunday) between its `startDate` and `endDate`, both included.

- **Leave `endDate` out** and the class simply keeps going, in every month, with no monthly copying. The calendar works out the dates for the month or week on screen when someone looks at it, so nothing is stored per week.
- **Never edit an old record's times** to reflect a change. The calendar would then show the wrong time for the past. (Fixing a record that was simply wrong is different: see "A record was wrong".)
- Records whose `id` starts `weekly-` are the **ongoing** timetable: nine classes at present. Records starting `oct-` and `nov-` are **history** (they have end dates) and must stay as they are.
- A `note` on a record is for whoever maintains the timetable. It is never shown to visitors. Use it to record why a record was corrected or why a class is missing from a period.

**The ongoing weekly programme** (from 1 December 2026, and every week after the Christmas and New Year break):

| Day | Time | Class |
| --- | --- | --- |
| Tuesday | 18:30 to 19:30 | Tai Chi |
| Tuesday | 19:40 to 20:40 | Contemporary Dance |
| Wednesday | 18:30 to 19:30 | Yoga (Gentle Flow) |
| Wednesday | 19:30 to 20:30 | Argentine Tango (Beginner) |
| Wednesday | 20:30 to 21:30 | Argentine Tango (Advanced) |
| Thursday | 18:30 to 20:00 | Chinese Dance (Class 1) |
| Thursday | 20:00 to 21:30 | Chinese Dance (Soft Training) |
| Friday | 18:30 to 19:20 | Yoga (Vinyasa Flow) |
| Saturday | 13:00 to 14:30 | Yoga (Inside Flow), from Saturday 16 January 2027 |

Yoga (Inside Flow) also ran on the four Saturdays of November 2026. It was deliberately not scheduled in December (Maggie's Cats and the holidays) and resumes on Saturday 16 January 2027, the first Saturday after the closure.

Times are London times written as `"18:30"`. The clocks changing in March and October need no action.

## Routine jobs

### A regular class changes its time permanently

Do two things, on the same change date (for example from Monday 1 March 2027):

1. In the current record, add `"endDate"` as the day **before** the change:
   `"endDate": "2027-02-28"`
2. Add a new record with the new time and `"startDate": "2027-03-01"` and no `endDate`. Give it a new `id`, for example `weekly-yoga-vinyasa-fri-2`.

Earlier months still show the old time, and later months show the new one. Check that the day before and the day of the change each show one class, not two or none.

### A class is cancelled for one day

Add the date to that class's record:

`"cancelledDates": ["2027-02-09"]`

Add more dates to the same list for more days. Do not add a closure for a single class.

### A class changes its time for one day

Add a `timeChanges` entry to that class's record. Give both times, or only the one that changes:

`"timeChanges": [{ "date": "2027-02-16", "start": "19:00", "end": "20:00" }]`

The class still runs that day, at the new time. Other weeks are not affected.

### A new regular class

Add a new record in `classes` with a `startDate` of its first day and no `endDate`. It will not appear before that date. Use a new `id` starting `weekly-`.

### A regular class pauses and then resumes

Do not delete anything. A class that was not scheduled for a while (for example Saturday Yoga in December 2026) has its old record kept as it is, and a new `weekly-` record starts on the first day it is back, with a `note` saying why:

```json
{
    "id": "weekly-yoga-inside-flow-sat",
    "day": 5,
    "start": "13:00",
    "end": "14:30",
    "name": "Yoga (Inside Flow)",
    "style": "Yoga",
    "startDate": "2027-01-16",
    "note": "Resumes after the Christmas and New Year break."
}
```

Nothing appears in the gap, and the class then continues every week with no end date.

### A record was wrong

If an old record states something that was never true (for example a start time copied from a wrong source), **correct that record**, because the history is wrong, and add a `note`:

`"note": "Corrected: this class has started at 18:30 since November 2026. The 19:30 start was wrong."`

This is not the same as a timetable change. A change in the real timetable gets an `endDate` and a new record; a correction of a mistake edits the record that was wrong. Only correct a record when you are sure; if you are not, leave it and ask first.

Chinese Dance (Class 1) is the example: the November 2026 record (`nov-6`) now reads 18:30 to 20:00, like the ongoing record, because the class has started at 18:30 since November.

### A regular class is discontinued

Add an `endDate` to its record: the date of its last class. Do not delete the record. The class stays visible for the months it ran and does not appear after its end date.

### The school closes for a holiday

Add an entry to `closures`:

```json
{
    "id": "easter-2027",
    "name": "Easter Break",
    "startDate": "2027-03-29",
    "endDate": "2027-04-05",
    "message": "The school will be closed from 29 March to 5 April 2027. Regular classes will resume on Tuesday 6 April 2027."
}
```

- Both dates are included. The first and last closed days are the `startDate` and `endDate`.
- Weekly classes do not run on those dates, but their records stay untouched, so classes resume by themselves afterwards.
- One-off classes in `datedClasses` and events are **not** hidden. If one of them is also cancelled, cancel it on its own.
- The `message` appears once above the calendar when a month or week containing the closure is on screen, and each closed day is marked "Closed".
- Keep old closures. They are part of the record.
- The Christmas and New Year closure is `christmas-new-year-2026`: 22 December 2026 to 10 January 2027, resuming on Monday 11 January 2027.

### A new special event

For an event with its own page, add its session to `src/content/event-sessions.ts` (or follow the existing events in `src/content/events/`). It appears on its own date only and never repeats. Events that are not at the school need `calendarVisible: true`. A start time with no confirmed end time shows only if `endUnconfirmed: true` is set.

For a single one-off class or workshop with no page, add it to `datedClasses` with its `date`, `start`, `end`, `name`, `style` and, for a workshop, `"type": "workshop"`.

## Keeping history

- **Do not delete** a class, event, session or closure because it has finished or is no longer bookable. History records have end dates or past dates already.
- **Do not copy** the current timetable into past months to fill gaps. A date with nothing recorded is correctly empty.
- **Do not rename** record `id`s. Calendar entries and event links are built from them.
- **Past events keep their pages.** An event that has ended shows "Past Event" and no booking buttons, and its sessions stay on the calendar, marked "Past event". Do not delete its page or its sessions.
- The Timetable page can be browsed back to the **month of the earliest record** (August 2026 today). That limit comes from the data. If an earlier record is ever added, the page can go back that far; there is no date to change by hand. There is no last month in the future.
- The homepage always follows the current London date and offers no browsing. Its Month view (the same on the Timetable page) is the month as complete Monday-to-Sunday weeks (the days of the neighbouring months in the first and last week are real dates and show their real activities, with quieter date labels); its Week view is the complete current Monday-to-Sunday week, across a month or year boundary; its List view is the current month only. Headings: "November 2026" for a month, "23–29 November 2026", "30 November – 6 December 2026" or "28 December 2026 – 3 January 2027" for a week. The Timetable page shows the same complete weeks in its Month view and the same headings, and keeps its own browsing (Previous, Today, Next) back to the earliest record in August 2026; the neighbouring days at the edge of a month are only drawn, they never allow browsing into an earlier month.

## Checks after a change

Run the tests (`npx tsx --test scripts/test-*.mts`). They check the history, the closure dates, the recurring classes and the navigation limits, and will fail if a change alters a past record. Then open the Timetable page and look at the month before the change, the month of the change and the month after.

## Corrections already made

- **Chinese Dance (Class 1), November 2026**: the record `nov-6` was corrected from 19:30 to 18:30 (the class has started at 18:30 since November).
- **Thursday 24 September 2026**: two Chinese Dance entries (Class 1 at 19:30 and Soft Training at 20:00) were removed on 28 November 2026. They had been inferred from a ClassManager package start date, which is not evidence that a class took place, and no other source supported them. 21 to 30 September has no recorded class and is correctly empty.
