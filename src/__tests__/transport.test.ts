import { afterEach, describe, expect, it, vi } from "vitest";
import { sendMessageToContentScript } from "../internal/transport";
import {
    EXTERNAL_MSG_REQUEST,
    EXTERNAL_MSG_RESPONSE,
    EXTERNAL_SERVICE_TYPES,
} from "../protocol/messages";

const deliver = (data: unknown) =>
    window.dispatchEvent(
        new MessageEvent("message", {
            data,
            source: window,
            origin: window.location.origin,
        }),
    );

afterEach(() => vi.restoreAllMocks());

describe("the id that pairs a request with its reply", () => {
    it("pairs two calls made in the same millisecond with their own replies, in any order", async () => {
        const posted: Record<string, unknown>[] = [];
        vi.spyOn(window, "postMessage").mockImplementation((message) => {
            if (message?.source === EXTERNAL_MSG_REQUEST) posted.push(message);
        });
        // the old id was the clock plus a random fraction, which repeats within one millisecond
        vi.spyOn(Date, "now").mockReturnValue(1_796_000_000_000);
        vi.spyOn(Math, "random").mockReturnValue(0.5);

        const read = sendMessageToContentScript({
            type: EXTERNAL_SERVICE_TYPES.REQUEST_ACCESS,
        });
        const sign = sendMessageToContentScript({
            type: EXTERNAL_SERVICE_TYPES.SIGN,
        });
        const [readId, signId] = posted.map(({ messageId }) => messageId);

        expect(readId).not.toEqual(signId);

        deliver({
            source: EXTERNAL_MSG_RESPONSE,
            messagedId: signId,
            signedData: "s",
        });
        deliver({
            source: EXTERNAL_MSG_RESPONSE,
            messagedId: readId,
            publicKey: "G",
        });

        await expect(read).resolves.toMatchObject({ publicKey: "G" });
        await expect(sign).resolves.toMatchObject({ signedData: "s" });
    });
});
