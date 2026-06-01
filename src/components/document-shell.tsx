import { EditorContent, type Editor } from "@tiptap/react";

type DocumentShellProps = {
  editor: Editor | null;
  lastSavedAt?: string;
};

export function DocumentShell(props: DocumentShellProps) {
  return (
    <section className="document-shell">
      <div className="document-shell__meta">
        <span>本地文档工作台</span>
        <span>{props.lastSavedAt ? `上次保存 ${new Date(props.lastSavedAt).toLocaleString()}` : "尚未保存"}</span>
      </div>
      <div className="document-shell__paper">
        <EditorContent editor={props.editor} />
      </div>
    </section>
  );
}
