import type { Editor } from "@tiptap/react";

type DocumentToolbarProps = {
  editor: Editor | null;
  documentTitle: string;
  onTitleChange: (value: string) => void;
  onSave: () => void;
  onOpen: () => void;
  onImportMarkdown: () => void;
  onImportHtml: () => void;
  onExport: () => void;
  onExportPdf: () => void;
  isAiPanelVisible: boolean;
  onToggleAiPanel: () => void;
};

export function DocumentToolbar(props: DocumentToolbarProps) {
  const buttons = [
    {
      label: "H1",
      onClick: () => props.editor?.chain().focus().toggleHeading({ level: 1 }).run(),
      active: props.editor?.isActive("heading", { level: 1 }) ?? false
    },
    {
      label: "B",
      onClick: () => props.editor?.chain().focus().toggleBold().run(),
      active: props.editor?.isActive("bold") ?? false
    },
    {
      label: "U",
      onClick: () => props.editor?.chain().focus().toggleUnderline().run(),
      active: props.editor?.isActive("underline") ?? false
    },
    {
      label: "Quote",
      onClick: () => props.editor?.chain().focus().toggleBlockquote().run(),
      active: props.editor?.isActive("blockquote") ?? false
    },
    {
      label: "List",
      onClick: () => props.editor?.chain().focus().toggleBulletList().run(),
      active: props.editor?.isActive("bulletList") ?? false
    }
  ];

  return (
    <header className="toolbar">
      <div className="toolbar__title">
        <input
          aria-label="文档标题"
          value={props.documentTitle}
          onChange={(event) => props.onTitleChange(event.target.value)}
          placeholder="未命名文档"
        />
      </div>
      <div className="toolbar__cluster">
        {buttons.map((button) => (
          <button
            key={button.label}
            className={button.active ? "toolbar__button toolbar__button--active" : "toolbar__button"}
            type="button"
            onClick={button.onClick}
          >
            {button.label}
          </button>
        ))}
      </div>
      <div className="toolbar__cluster toolbar__cluster--actions">
        <button className="toolbar__button" type="button" onClick={props.onImportMarkdown}>
          导入 Markdown
        </button>
        <button className="toolbar__button" type="button" onClick={props.onImportHtml}>
          导入 HTML
        </button>
        <button className="toolbar__button" type="button" onClick={props.onOpen}>
          打开
        </button>
        <button className="toolbar__button" type="button" onClick={props.onSave}>
          保存
        </button>
        <button className="toolbar__button" type="button" onClick={props.onToggleAiPanel}>
          {props.isAiPanelVisible ? "隐藏生成区" : "显示生成区"}
        </button>
        <button className="toolbar__button toolbar__button--primary" type="button" onClick={props.onExport}>
          导出 HTML
        </button>
        <button className="toolbar__button toolbar__button--primary" type="button" onClick={props.onExportPdf}>
          导出 PDF
        </button>
      </div>
    </header>
  );
}
