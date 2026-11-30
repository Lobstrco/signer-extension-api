/** Random per copy of this code: other copies and the extension post on the same window. */
let prefix: string | undefined;
let counter = 0;

const createPrefix = (): string => {
    const [first, second] = crypto.getRandomValues(new Uint32Array(2));

    const firstPart = first.toString(36);
    const secondPart = second.toString(36);

    return `${firstPart}${secondPart}`;
};

/** Pairs a request with its reply: unique per call, the prefix plus a counter. */
export const nextMessageId = (): string => {
    // not at import: Node 18 has no global `crypto`, and servers still import this package
    if (prefix === undefined) {
        prefix = createPrefix();
    }

    counter += 1;

    return `${prefix}-${counter}`;
};
