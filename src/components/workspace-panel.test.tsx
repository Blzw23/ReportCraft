import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WorkspacePanel } from "./workspace-panel";
import type { WorkspaceDocumentEntry } from "../types";

describe("WorkspacePanel", () => {
  it("opens and deletes workspace documents from the list", async () => {
    const entry = {
      name: "weekly.report.json",
      path: "weekly.report.json",
      title: "Weekly",
      handle: {} as FileSystemFileHandle
    } satisfies WorkspaceDocumentEntry;
    const onOpenEntry = vi.fn();
    const onDeleteEntry = vi.fn();

    render(
      <WorkspacePanel
        directoryName="Reports"
        entries={[entry]}
        onOpenWorkspace={vi.fn()}
        onOpenEntry={onOpenEntry}
        onDeleteEntry={onDeleteEntry}
      />
    );

    await userEvent.click(screen.getByText("Weekly"));
    await userEvent.click(screen.getByText("删除"));

    expect(onOpenEntry).toHaveBeenCalledWith(entry);
    expect(onDeleteEntry).toHaveBeenCalledWith(entry);
  });
});
