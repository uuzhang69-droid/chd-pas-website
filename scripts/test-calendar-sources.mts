import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

/**
 * Regression test for "ReferenceError: today is not defined" in ClassCalendar.
 * That error came from a half-finished edit that removed the \`today\` declaration while two later lines still used it, so
 * the browser ran a component that named a variable which no longer existed. TypeScript catches this, but only when it is
 * run, so this test type-checks the calendar files and fails on any undeclared or unused-before-declared name.
 */
const files = [
    "src/components/timetable/ClassCalendar.tsx",
    "src/components/timetable/Timetable.tsx",
    "src/components/home/HomeTimetable.tsx",
    "src/app/timetable/page.tsx",
    "src/lib/class-calendar/navigation.ts",
    "src/lib/class-calendar/sessions.ts",
    "src/lib/class-calendar/current-month.ts",
];

/* 2304 Cannot find name, 2552 Cannot find name (did you mean), 2448 and 2454 used before declaration or assignment. */
const NAME_ERRORS = new Set([2304, 2552, 2448, 2454, 2449, 2686]);

test("the calendar files use no undeclared names", () => {
    const configPath = ts.findConfigFile(".", ts.sys.fileExists, "tsconfig.json");
    assert(configPath);
    const config = ts.readConfigFile(configPath, ts.sys.readFile);
    const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, ".");
    const program = ts.createProgram(files, { ...parsed.options, noEmit: true });
    const problems: string[] = [];
    for (const file of files) {
        const source = program.getSourceFile(file);
        assert(source, file);
        for (const diagnostic of [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)]) {
            const where = diagnostic.start === undefined ? "" : ` (line ${source.getLineAndCharacterOfPosition(diagnostic.start).line + 1})`;
            const text = ts.flattenDiagnosticMessageText(diagnostic.messageText, " ");
            if (NAME_ERRORS.has(diagnostic.code) || diagnostic.category === ts.DiagnosticCategory.Error)
                problems.push(`${file}${where}: ${text}`);
        }
    }
    assert.deepEqual(problems, []);
}, { timeout: 120_000 });

test("ClassCalendar has no bare reference to a removed 'today' variable and works out the date in London time", () => {
    const calendar = readFileSync("src/components/timetable/ClassCalendar.tsx", "utf8");
    /* Code (not comments or text) must not use a bare \`today\` identifier. */
    const code = calendar.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").replace(/"[^"\n]*"/g, '""');
    assert.doesNotMatch(code, /(?<![\w.-])today(?![\w-])/);
    /* The current date is always the London date of the shared clock. */
    assert.match(calendar, /const todayKey = now \? londonDateKey\(now\) : null;/);
    assert.equal(calendar.split("londonDateKey(").length - 1, 1);
    assert.doesNotMatch(calendar, /new Date\(\)|Date\.now\(\)|getTimezoneOffset|toLocaleDateString/);
    const clock = readFileSync("src/lib/class-calendar/current-month.ts", "utf8");
    assert.match(clock, /timeZone: "Europe\/London"/);
});
