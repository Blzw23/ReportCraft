import type { WorkspaceDocumentEntry } from "../types";

type WorkspacePanelProps = {
  directoryName?: string;
  entries: WorkspaceDocumentEntry[];
  activeName?: string;
  error?: string | null;
  onOpenWorkspace: () => void;
  onOpenEntry: (entry: WorkspaceDocumentEntry) => void;
  onDeleteEntry: (entry: WorkspaceDocumentEntry) => void;
};

export function WorkspacePanel(props: WorkspacePanelProps) {
  return (
    <aside className="workspace-panel">
      <div className="workspace-panel__header">
        <div>
          <div className="ai-panel__eyebrow">Workspace</div>
          <h2>工作区</h2>
        </div>
        <button className="toolbar__button" type="button" onClick={props.onOpenWorkspace}>
          打开工作区
        </button>
      </div>

      {props.directoryName ? <div className="workspace-panel__path">{props.directoryName}</div> : null}
      {props.error ? <div className="ai-panel__error">{props.error}</div> : null}

      <div className="workspace-panel__list">
        {props.entries.length === 0 ? (
          <div className="workspace-panel__empty">选择目录后，这里会显示其中的 .report.json 文档。</div>
        ) : (
          props.entries.map((entry) => (
            <article
              className={entry.name === props.activeName ? "workspace-file workspace-file--active" : "workspace-file"}
              key={entry.name}
            >
              <button className="workspace-file__main" type="button" onClick={() => props.onOpenEntry(entry)}>
                <strong>{entry.title}</strong>
                <span>{entry.path}</span>
              </button>
              <button className="workspace-file__delete" type="button" onClick={() => props.onDeleteEntry(entry)}>
                删除
              </button>
            </article>
          ))
        )}
      </div>
    </aside>
  );
}
