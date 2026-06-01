export function normalizeEditorHtml(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) {
    return "<p></p>";
  }

  const normalized = trimmed
    .replace(/^\s+|\s+$/g, "")
    .replace(/>\s+</g, "><")
    .replace(/(<p><\/p>){3,}/g, "<p></p>");

  if (typeof document === "undefined" || !normalized.includes("artifact-frame")) {
    return normalized;
  }

  const template = document.createElement("template");
  template.innerHTML = normalized;
  template.content.querySelectorAll<HTMLElement>("figure.artifact-frame").forEach((figure) => {
    const title = figure.querySelector(".artifact-title")?.textContent || "AI 生成内容";
    figure.querySelector(".artifact-title")?.remove();
    figure.querySelector("figcaption")?.remove();

    const kind = figure.querySelector("svg")
      ? "svg"
      : figure.querySelector("table")
        ? "table"
        : figure.querySelector("img")
          ? "image"
          : "html";
    const content =
      kind === "image"
        ? figure.querySelector("img")?.getAttribute("src") ?? ""
        : figure.innerHTML;
    const marker = document.createElement("div");
    marker.dataset.artifactWidget = "true";
    marker.dataset.artifactKind = kind;
    marker.dataset.artifactTitle = title;
    marker.dataset.artifactContent = encodeURIComponent(content);
    marker.innerHTML = "<span class=\"artifact-widget-placeholder\">AI artifact</span>";
    figure.replaceWith(marker);
  });

  return template.innerHTML;
}
