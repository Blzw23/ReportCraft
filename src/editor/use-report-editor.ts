import { useEditor } from "@tiptap/react";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import StarterKit from "@tiptap/starter-kit";
import { ArtifactWidget } from "./artifact-widget-extension";

type UseReportEditorOptions = {
  initialContent: string;
  onUpdate: (html: string) => void;
};

export function useReportEditor(options: UseReportEditorOptions) {
  return useEditor({
    extensions: [
      StarterKit,
      ArtifactWidget,
      Image,
      TextAlign.configure({
        types: ["heading", "paragraph"]
      }),
      Placeholder.configure({
        placeholder: "像写 Markdown 一样开始写。右侧 AI 面板可以生成 SVG、表格、图片和 HTML 片段。"
      })
    ],
    content: options.initialContent,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "report-editor"
      }
    },
    onUpdate({ editor }) {
      options.onUpdate(editor.getHTML());
    }
  });
}
