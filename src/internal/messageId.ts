// only has to differ between the copies of this code on one page, and is no secret: the counter keeps calls apart
const prefix = Math.random().toString(36).slice(2);
let counter = 0;

/** Pairs a request with its reply: this copy's prefix plus a counter. */
export const nextMessageId = (): string => {
    counter += 1;

    return `${prefix}-${counter}`;
};
