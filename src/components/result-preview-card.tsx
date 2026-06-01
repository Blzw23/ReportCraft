import type { GenerateResult } from "../lib/ai/types";
import { detectArtifactKind } from "../lib/content-detection";
import { renderArtifactWidgetHtml } from "../editor/artifact-widget-utils";

type ResultPreviewCardProps = {
  result: GenerateResult;
  onInsert: () => void;
  onCopy: () => void;
  onDiscard: () => void;
};

export function ResultPreviewCard(props: ResultPreviewCardProps) {
  const kind = props.result.kind === "text" ? detectArtifactKind(props.result.content) : props.result.kind;
  const canPreview = kind !== "table" || props.result.content.trim().startsWith("<table");

  return (
    <article className="preview-card">
      <div className="preview-card__meta">{props.result.kind.toUpperCase()}</div>
      {canPreview ? (
        <div
          className="preview-card__visual"
          dangerouslySetInnerHTML={{
            __html: renderArtifactWidgetHtml({
              kind,
              content: props.result.content,
              title: "预览"
            })
          }}
        />
      ) : null}
      <details className="preview-card__source">
        <summary>查看源码</summary>
        <pre className="preview-card__body">{props.result.content}</pre>
      </details>
      <div className="preview-card__actions">
        <button className="toolbar__button toolbar__button--primary" type="button" onClick={props.onInsert}>
          插入
        </button>
        <button className="toolbar__button" type="button" onClick={props.onCopy}>
          复制源码
        </button>
        <button className="toolbar__button" type="button" onClick={props.onDiscard}>
          丢弃
        </button>
      </div>
    </article>
  );
}
