import type { CalendarLayout, CalendarMode } from "./navigation";

export type EmptyState = {
    /** "range": nothing is scheduled in these dates. "filters": something is scheduled, but the chosen filters hide all of it. */
    kind: "range" | "filters";
    heading: string;
    message: string;
};

/**
 * What to say when no card can be shown. Two different situations, never confused:
 * - nothing is scheduled in the dates on screen (before any filter is applied), or
 * - activities exist but the filters hide every one of them.
 * While the school is closed (a closure touches the dates on screen) an empty range says nothing extra: the closure notice and the
 * "Closed" marks already explain it, and it must not suggest that changing a filter will bring classes back.
 * The homepage points to the full timetable (the "View Full Timetable" link under the calendar is the one link to it, so it is not
 * repeated here); the Timetable page is already there, so it gives guidance about the view instead.
 */
export function emptyState(input: {
    mode: CalendarMode;
    layout: CalendarLayout;
    /** Activities in the dates on screen before the Type, Day and Style filters. */
    scheduled: number;
    /** Activities left after the filters. */
    shown: number;
    /** A closure touches the dates on screen. */
    closed: boolean;
}): EmptyState | null {
    if (input.shown > 0) return null;
    const period = input.layout === "week" ? "week" : "month";
    if (input.scheduled > 0) {
        return {
            kind: "filters",
            heading: "No activities matching selected filters",
            message:
                input.mode === "home"
                    ? "No activities match your selected filters. Try changing your filters or explore our full timetable."
                    : "No activities match your selected filters. Try changing or clearing your filters.",
        };
    }
    if (input.closed) return null;
    return {
        kind: "range",
        heading: `No scheduled activities this ${period}`,
        message:
            input.mode === "home"
                ? `There are no scheduled activities this ${period}. Visit our full timetable to see upcoming classes, workshops and events.`
                : `There are no scheduled activities this ${period}. Use the Previous and Next buttons to browse other ${period}s.`,
    };
}
