import { describe, expect, it } from "vitest";
import { tableTextToHtml } from "./table-format";

describe("tableTextToHtml", () => {
  it("converts pipe-delimited rows into a semantic html table", () => {
    const html = tableTextToHtml("Name|Status\nEditor|Done");

    expect(html).toContain("<table");
    expect(html).toContain("<th>Name</th>");
    expect(html).toContain("<td>Done</td>");
  });
});
