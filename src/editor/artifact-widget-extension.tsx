import { Node } from "@tiptap/core";
import { ReactNodeViewRenderer, NodeViewWrapper } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";
import type { ArtifactKind } from "../types";
import { decodeArtifactContent, encodeArtifactContent, renderArtifactWidgetHtml } from "./artifact-widget-utils";

function ArtifactWidgetView(props: NodeViewProps) {
  const kind = props.node.attrs.kind as ArtifactKind;
  const content = props.node.attrs.content as string;
  const title = props.node.attrs.title as string | undefined;
  const previewHtml = renderArtifactWidgetHtml({ kind, content, title });

  return (
    <NodeViewWrapper
      as="section"
      className="artifact-widget-shell"
      data-drag-handle
      draggable="true"
      contentEditable={false}
    >
      <div className="artifact-widget-shell__chrome">
        <span className="artifact-widget-shell__handle">::</span>
        <span>{kind.toUpperCase()}</span>
        {kind === "image" ? (
          <button
            className="artifact-widget-shell__action"
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              window.dispatchEvent(
                new CustomEvent("reportcraft:image-edit", {
                  detail: {
                    getPos: props.getPos,
                    content,
                    title
                  }
                })
              );
            }}
          >
            局部重绘
          </button>
        ) : null}
      </div>
      <div className="artifact-widget-shell__preview" dangerouslySetInnerHTML={{ __html: previewHtml }} />
    </NodeViewWrapper>
  );
}

export const ArtifactWidget = Node.create({
  name: "artifactWidget",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      kind: {
        default: "html",
        parseHTML: (element) => element.getAttribute("data-artifact-kind") ?? "html",
        renderHTML: (attributes) => ({
          "data-artifact-kind": attributes.kind
        })
      },
      content: {
        default: "",
        parseHTML: (element) => decodeArtifactContent(element.getAttribute("data-artifact-content")),
        renderHTML: (attributes) => ({
          "data-artifact-content": encodeArtifactContent(attributes.content ?? "")
        })
      },
      title: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-artifact-title") ?? "",
        renderHTML: (attributes) => ({
          "data-artifact-title": attributes.title ?? ""
        })
      }
    };
  },

  parseHTML() {
    return [{ tag: "div[data-artifact-widget='true']" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      {
        ...HTMLAttributes,
        "data-artifact-widget": "true"
      },
      ["span", { class: "artifact-widget-placeholder" }, "AI artifact"]
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ArtifactWidgetView);
  }
});
