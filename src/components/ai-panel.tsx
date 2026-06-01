import { useEffect, useState } from "react";
import { getAdapter } from "../lib/ai";
import type { GenerateResult } from "../lib/ai/types";
import type { AiCapability, AiProvider } from "../types";
import { buildWidgetPrompt, WIDGET_TEMPLATES } from "../lib/widget-templates";
import { ResultPreviewCard } from "./result-preview-card";

type AiPanelProps = {
  providers: AiProvider[];
  onInsertResult: (result: GenerateResult) => void;
  onHide: () => void;
};

const MODES: AiCapability[] = ["svg", "image", "table", "mermaid", "html", "text"];

export function AiPanel(props: AiPanelProps) {
  const [selectedProviderId, setSelectedProviderId] = useState(props.providers[0]?.id ?? "");
  const [selectedModelId, setSelectedModelId] = useState("");
  const [selectedMode, setSelectedMode] = useState<AiCapability>("svg");
  const [selectedWidgetId, setSelectedWidgetId] = useState(WIDGET_TEMPLATES[0]?.id ?? "");
  const [isWidgetLibraryOpen, setIsWidgetLibraryOpen] = useState(false);
  const [prompt, setPrompt] = useState("帮我画一个适合周报的 SVG 流程图：需求输入 -> AI 生成 -> 文档插入。");
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const provider = props.providers.find((item) => item.id === selectedProviderId) ?? props.providers[0];
  const selectedWidget = WIDGET_TEMPLATES.find((template) => template.id === selectedWidgetId) ?? WIDGET_TEMPLATES[0];
  const filteredModels = (provider?.models ?? []).filter((item) => item.capabilities.includes(selectedMode));
  const modelOptions = filteredModels.length > 0 ? filteredModels : (provider?.models ?? []);
  const model =
    filteredModels.find((item) => item.id === selectedModelId) ??
    filteredModels[0] ??
    provider?.models[0];

  useEffect(() => {
    if (model && model.id !== selectedModelId) {
      setSelectedModelId(model.id);
    }
  }, [model, selectedModelId]);

  const handleGenerate = async () => {
    if (!provider || !model) {
      setError("当前没有可用的 provider 或 model。");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const adapter = getAdapter(provider);
      const nextResult = await adapter.generate({
        provider,
        model,
        mode: selectedMode,
        prompt
      });
      setResult(nextResult);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "AI 请求失败。");
    } finally {
      setIsLoading(false);
    }
  };

  const useWidgetTemplate = (templateId = selectedWidgetId) => {
    const template = WIDGET_TEMPLATES.find((item) => item.id === templateId);
    if (!template) {
      return;
    }

    setSelectedWidgetId(template.id);
    setSelectedMode("html");
    setPrompt(buildWidgetPrompt(template));
    setIsWidgetLibraryOpen(false);
  };

  return (
    <aside className="ai-panel">
      <div className="ai-panel__header">
        <div>
          <div className="ai-panel__eyebrow">AI Assistant</div>
          <h2>右侧生成区</h2>
        </div>
        <div className="ai-panel__header-actions">
          <button className="toolbar__button" type="button" onClick={props.onHide}>
            隐藏
          </button>
        </div>
      </div>

      <label className="field">
        Provider
        <select value={provider?.id ?? ""} onChange={(event) => setSelectedProviderId(event.target.value)}>
          {props.providers.length === 0 ? <option value="">未配置</option> : null}
          {props.providers.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        Model
        <select value={model?.id ?? ""} onChange={(event) => setSelectedModelId(event.target.value)}>
          {modelOptions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        风格
        <select defaultValue="">
          <option value="">留空</option>
        </select>
      </label>

      <label className="field">
        类型
        <select value={selectedMode} onChange={(event) => setSelectedMode(event.target.value as AiCapability)}>
          {MODES.map((mode) => (
            <option key={mode} value={mode}>
              {mode}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        描述
        <textarea rows={8} value={prompt} onChange={(event) => setPrompt(event.target.value)} />
      </label>

      <section className="widget-zone" aria-label="小部件区">
        <div className="widget-zone__title">小部件区</div>
        {selectedWidget ? (
          <div className="widget-zone__meta">
            <strong>{selectedWidget.category}</strong>
            <b>{selectedWidget.name}</b>
            <span>{selectedWidget.description}</span>
            <code>.reportcraft/widgets/templates/{selectedWidget.sourcePromptPath}</code>
          </div>
        ) : null}
        <button className="toolbar__button widget-zone__button" type="button" onClick={() => setIsWidgetLibraryOpen(true)}>
          打开小部件库
        </button>
      </section>

      {isWidgetLibraryOpen ? (
        <div className="modal-backdrop widget-library-backdrop" role="presentation">
          <section className="widget-library" role="dialog" aria-modal="true" aria-label="小部件库">
            <div className="widget-library__header">
              <div>
                <div className="ai-panel__eyebrow">Widget Library</div>
                <h2>小部件库</h2>
              </div>
              <button className="toolbar__button" type="button" onClick={() => setIsWidgetLibraryOpen(false)}>
                关闭
              </button>
            </div>
            <div className="widget-library__grid">
              {WIDGET_TEMPLATES.map((template) => (
                <article
                  className={
                    template.id === selectedWidgetId
                      ? "widget-template-card widget-template-card--active"
                      : "widget-template-card"
                  }
                  key={template.id}
                >
                  <div className="widget-template-card__meta">{template.category}</div>
                  <h3>{template.name}</h3>
                  <p>{template.description}</p>
                  <code>.reportcraft/widgets/templates/{template.sourcePromptPath}</code>
                  <button className="toolbar__button toolbar__button--primary" type="button" onClick={() => useWidgetTemplate(template.id)}>
                    使用此模板
                  </button>
                </article>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      <button className="toolbar__button toolbar__button--primary ai-panel__generate" type="button" onClick={handleGenerate}>
        {isLoading ? "生成中..." : "生成"}
      </button>

      {error ? <div className="ai-panel__error">{error}</div> : null}

      {result ? (
        <ResultPreviewCard
          result={result}
          onInsert={() => props.onInsertResult(result)}
          onCopy={() => navigator.clipboard.writeText(result.content)}
          onDiscard={() => setResult(null)}
        />
      ) : (
        <div className="ai-panel__placeholder">
          这里会显示 AI 生成的 SVG、表格、图片地址、Mermaid 或 HTML 片段。
        </div>
      )}
    </aside>
  );
}
