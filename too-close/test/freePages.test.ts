// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { expect, it, onTestFinished, vi } from "vitest";
import { FileLoader } from "three";

/** A browser of this maker, in which three has loaded a file and the page's first script has run: how often three asked for
 *  the signal with which Safari never frees a page, before and in all, and what it loads after. */
async function loadIn(vendor: string) {
    const was = Object.getOwnPropertyDescriptor(AbortSignal, "any");
    const any = vi.fn(() => new AbortController().signal);
    Object.defineProperty(AbortSignal, "any", { configurable: true, writable: true, value: any });
    vi.spyOn(navigator, "vendor", "get").mockReturnValue(vendor);
    onTestFinished(() => {
        vi.restoreAllMocks();
        if (was) Object.defineProperty(AbortSignal, "any", was);
        else Reflect.deleteProperty(AbortSignal, "any");
    });
    const load = (words: string) => new FileLoader().loadAsync(`data:text/plain,${words}`);
    await load("before");
    const before = any.mock.calls.length;
    (0, eval)(readFileSync("public/arrival.js", "utf8"));
    expect(AbortSignal.any).toBe(any);
    return { before, after: await load("after"), all: any.mock.calls.length };
}

//  Three now joins the signals itself. Keep the browser's own method available to the rest of the page.
it.each(["Apple Computer, Inc.", "Google Inc."])("loads files without calling or replacing AbortSignal.any on %s", async (vendor) => {
    expect(await loadIn(vendor)).toEqual({ before: 0, after: "after", all: 0 });
});
