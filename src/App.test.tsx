import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  Object.assign(import.meta.env, {
    VITE_PROVIDER_1_ID: "gateway",
    VITE_PROVIDER_1_NAME: "Gateway",
    VITE_PROVIDER_1_MODELS: "kimi-k2.6-ali,gpt-image-2"
  });
});

describe("App", () => {
  it("renders the editor shell and ai panel", () => {
    render(<App />);

    expect(screen.getByDisplayValue("未命名文档")).toBeInTheDocument();
    expect(screen.getByText("右侧生成区")).toBeInTheDocument();
    expect(screen.getByText("导出 PDF")).toBeInTheDocument();
  });

  it("shows env-backed provider and model selectors without provider settings", async () => {
    render(<App />);

    expect(screen.getByLabelText("Provider")).toHaveValue("gateway");
    expect(screen.getByLabelText("Model")).toHaveValue("kimi-k2.6-ali");
    expect(screen.getByText("风格")).toBeInTheDocument();
    expect(screen.getByText("小部件区")).toBeInTheDocument();
    expect(screen.getByText("交互柱状图")).toBeInTheDocument();
    await userEvent.click(screen.getByText("打开小部件库"));

    expect(screen.getByRole("dialog", { name: "小部件库" })).toBeInTheDocument();
    expect(screen.getByText("流动边框")).toBeInTheDocument();
    expect(screen.getByText("Bento 卡片")).toBeInTheDocument();
    expect(screen.getAllByText("使用此模板")).toHaveLength(7);
    expect(screen.queryByText("设置")).not.toBeInTheDocument();
  });

  it("imports html into the document editor", async () => {
    const user = userEvent.setup();
    const file = {
      name: "demo.html",
      text: async () => "<html><head><title>Ignored</title></head><body><h1>HTML 标题</h1><p>正文</p></body></html>"
    } as File;
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string, options?: ElementCreationOptions) => {
      const element = originalCreateElement(tagName, options);
      if (tagName === "input") {
        Object.defineProperty(element, "files", {
          configurable: true,
          value: [file]
        });
        vi.spyOn(element as HTMLInputElement, "click").mockImplementation(() => {
          element.dispatchEvent(new Event("change"));
        });
      }
      return element;
    }) as typeof document.createElement);

    render(<App />);
    await user.click(screen.getByText("导入 HTML"));

    expect(await screen.findByText("HTML 标题")).toBeInTheDocument();
    expect(screen.getByText("正文")).toBeInTheDocument();
  });
});
