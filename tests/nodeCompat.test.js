import { createRequire } from "node:module";
import { describe, expect, test } from "vitest";

const require = createRequire(import.meta.url);

// Node resolves the package's own name through its `exports` map, as a CommonJS consumer would
const publicInterface = require("@lobstrco/signer-extension-api");

describe.each(Object.keys(publicInterface.default))("%s", (fn) => {
    test("exits gracefully in node", async () => {
        // just call the function and make sure it doesn't throw
        // in node, all of them should exit gracefully before even checking args, so we can pass nothing
        await publicInterface[fn]();
    });
});

describe("a Node without a global `crypto`, as Node 18 is", () => {
    test("imports the package and exits every function gracefully", async () => {
        const entry = require.resolve("@lobstrco/signer-extension-api");
        const cryptoGlobal = Object.getOwnPropertyDescriptor(
            globalThis,
            "crypto",
        );
        delete require.cache[entry];
        delete globalThis.crypto;
        try {
            expect(globalThis.crypto).toBeUndefined();
            const fresh = require("@lobstrco/signer-extension-api");
            for (const fn of Object.keys(fresh.default)) {
                await fresh[fn]();
            }
        } finally {
            Object.defineProperty(globalThis, "crypto", cryptoGlobal);
        }
    });
});
