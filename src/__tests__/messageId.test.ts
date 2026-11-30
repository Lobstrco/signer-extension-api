import { describe, expect, it, vi } from "vitest";

// each copy of the SDK on a page is its own module instance
const loadCopy = async () => {
    vi.resetModules();
    const { nextMessageId } = await import("../internal/messageId");

    return nextMessageId;
};

const prefixOf = (id: string) => id.split("-")[0];
const counterOf = (id: string) => id.split("-")[1];

describe("nextMessageId", () => {
    it("is the prefix, a dash and the counter", async () => {
        const nextMessageId = await loadCopy();

        expect(nextMessageId()).toMatch(/^[0-9a-z]+-\d+$/);
    });

    it("keeps one prefix for every call from the same copy", async () => {
        const nextMessageId = await loadCopy();

        const first = nextMessageId();
        const second = nextMessageId();

        expect(prefixOf(first)).toEqual(prefixOf(second));
    });

    it("gives another copy on the same page its own prefix", async () => {
        const oneCopy = await loadCopy();
        const anotherCopy = await loadCopy();

        const fromOneCopy = oneCopy();
        const fromAnotherCopy = anotherCopy();

        expect(prefixOf(fromOneCopy)).not.toEqual(prefixOf(fromAnotherCopy));
    });

    it("counts up from 1 within a copy", async () => {
        const nextMessageId = await loadCopy();

        const ids = [nextMessageId(), nextMessageId(), nextMessageId()];

        expect(ids.map(counterOf)).toEqual(["1", "2", "3"]);
    });

    it("needs no global crypto", async () => {
        const cryptoGlobal = Object.getOwnPropertyDescriptor(
            globalThis,
            "crypto",
        );
        Reflect.deleteProperty(globalThis, "crypto");
        try {
            expect(globalThis.crypto).toBeUndefined();

            const nextMessageId = await loadCopy();

            expect(nextMessageId()).toMatch(/^[0-9a-z]+-1$/);
        } finally {
            if (cryptoGlobal) {
                Object.defineProperty(globalThis, "crypto", cryptoGlobal);
            }
        }
    });
});
