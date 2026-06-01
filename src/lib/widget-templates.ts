import type { WidgetTemplate } from "../types";

export const WIDGET_TEMPLATES: WidgetTemplate[] = [
  {
    id: "bar-chart",
    name: "交互柱状图",
    category: "数据图表",
    description: "适合展示关键指标、分类对比和周报数据。",
    sourcePromptPath: "bar-chart/source-prompt.md",
    outputKind: "html",
    version: 1
  },
  {
    id: "bento-card",
    name: "Bento 卡片",
    category: "信息卡片",
    description: "适合承载模块摘要、功能入口或复盘结论。",
    sourcePromptPath: "bento-card/source-prompt.md",
    outputKind: "html",
    version: 1
  },
  {
    id: "dynamic-island-toc",
    name: "灵动岛目录",
    category: "导航组件",
    description: "适合长文目录、章节摘要或阅读进度提示。",
    sourcePromptPath: "dynamic-island-toc/source-prompt.md",
    outputKind: "html",
    version: 1
  },
  {
    id: "moving-border",
    name: "流动边框",
    category: "装饰组件",
    description: "适合强调重点事项、状态卡片和视觉引导。",
    sourcePromptPath: "moving-border/source-prompt.md",
    outputKind: "html",
    version: 1
  },
  {
    id: "project-showcase",
    name: "项目展示",
    category: "内容展示",
    description: "适合展示项目、里程碑、模块成果。",
    sourcePromptPath: "project-showcase/source-prompt.md",
    outputKind: "html",
    version: 1
  },
  {
    id: "team-section-block",
    name: "团队区块",
    category: "人员组织",
    description: "适合展示项目成员、负责人或协作关系。",
    sourcePromptPath: "team-section-block/source-prompt.md",
    outputKind: "html",
    version: 1
  },
  {
    id: "testimonial-v2",
    name: "评价墙",
    category: "内容展示",
    description: "适合展示反馈、复盘语录或用户声音。",
    sourcePromptPath: "testimonial-v2/source-prompt.md",
    outputKind: "html",
    version: 1
  }
];

export function buildWidgetPrompt(template: WidgetTemplate): string {
  return [
    `使用小部件模板：${template.name}`,
    `分类：${template.category}`,
    `用途：${template.description}`,
    `模板源提示词路径：.reportcraft/widgets/templates/${template.sourcePromptPath}`,
    "",
    "请基于这个模板生成一个可直接插入 ReportCraft 文档的自包含 HTML/CSS/SVG 小部件。",
    "要求：不要依赖 React、Tailwind、外部 JS 或远程资源；所有 class 名加 rc-widget- 前缀；样式适合导出 HTML/PDF。"
  ].join("\n");
}
