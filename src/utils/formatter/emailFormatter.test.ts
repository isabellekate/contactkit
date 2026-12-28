import { describe, expect, it } from "vitest";
import type { Contact } from "../../types/contact";
import { parseEmailList, processEmailList } from "./emailFormatter";

const contact = (id: string): Contact => ({ id, emails: [], phones: [] });

describe("email formatter", () => {
  it("parses comma, semicolon, tab, and newline separated lists", () => {
    expect(parseEmailList("ada@example.test; lee@example.test, pat@example.test\tkim@example.test\njo@example.test"))
      .toEqual(["ada@example.test", " lee@example.test", " pat@example.test", "kim@example.test", "jo@example.test"]);
  });

  it("retains originals and contact associations while classifying entries", () => {
    const first = contact("first");
    const second = contact("second");
    const result = processEmailList(" Ada@EXAMPLE.test ;bad@@example.test;;Ada@example.test", {
      contacts: [first, second, undefined, contact("duplicate")],
    });
    expect(result.entries.map(({ original, status, duplicate, contact: associated }) => ({ original, status, duplicate, id: associated?.id })))
      .toEqual([
        { original: " Ada@EXAMPLE.test ", status: "valid", duplicate: false, id: "first" },
        { original: "bad@@example.test", status: "invalid", duplicate: false, id: "second" },
        { original: "", status: "empty", duplicate: false, id: undefined },
        { original: "Ada@example.test", status: "valid", duplicate: true, id: "duplicate" },
      ]);
    expect(result.statistics).toEqual({ total: 4, valid: 2, invalid: 1, empty: 1, duplicates: 1, output: 2 });
  });

  it("deduplicates by normalized email, sorts without detaching contacts, and formats output", () => {
    const result = processEmailList([
      { original: "zoe@example.test", contact: contact("zoe") },
      { original: "Ada@EXAMPLE.test", contact: contact("ada") },
      { original: "Ada@example.test", contact: contact("ada-copy") },
    ], { deduplicate: true, sortAlphabetically: true, separator: "; " });
    expect(result.formatted).toBe("Ada@EXAMPLE.test; zoe@example.test");
    expect(result.outputEntries.map((entry) => entry.contact?.id)).toEqual(["ada", "zoe"]);
    expect(result.statistics).toMatchObject({ total: 3, valid: 3, duplicates: 1, output: 2 });
  });

  it("handles blank and malformed input safely", () => {
    expect(processEmailList("").statistics).toEqual({ total: 1, valid: 0, invalid: 0, empty: 1, duplicates: 0, output: 0 });
    const result = processEmailList("not-an-email,valid@example.test,also@@bad.test", { separator: ", " });
    expect(result.formatted).toBe("valid@example.test");
    expect(result.statistics).toMatchObject({ total: 3, valid: 1, invalid: 2, output: 1 });
  });
});
