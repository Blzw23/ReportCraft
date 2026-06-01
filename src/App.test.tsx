import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

describe("App", () => {
  it("renders the editor shell and ai panel", () => {
    render(<App />);

    expect(screen.getByDisplayValue("未命名文档")).toBeInTheDocument();
    expect(screen.getByText("右侧生成区")).toBeInTheDocument();
    expect(screen.getByText("导出 PDF")).toBeInTheDocument();
  });

  it("opens the widget library without provider controls", async () => {
    render(<App />);

    expect(screen.getByText("风格")).toBeInTheDocument();
    expect(screen.getByText("小部件区")).toBeInTheDocument();
    expect(screen.getByText("交互柱状图")).toBeInTheDocument();
    await userEvent.click(screen.getByText("打开小部件库"));

    expect(screen.getByRole("dialog", { name: "小部件库" })).toBeInTheDocument();
    expect(screen.getByText("流动边框")).toBeInTheDocument();
    expect(screen.getByText("Bento 卡片")).toBeInTheDocument();
    expect(screen.getAllByText("使用此模板")).toHaveLength(7);
    expect(screen.queryByText("Provider")).not.toBeInTheDocument();
    expect(screen.queryByText("设置")).not.toBeInTheDocument();
  });
});
