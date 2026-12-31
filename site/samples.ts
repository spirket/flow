import type { Graph, Labels, Person } from "../src/index.js";

const edges = (no: string, yes: string): Graph["edges"] => [
  { from: 1, to: 2 },
  { from: 2, to: 3, label: no },
  { from: 2, to: 4, label: yes },
  { from: 3, to: 2 },
];
export const samples: Record<
  "en" | "fa",
  { graph: Graph; team: Person[]; labels?: Labels }
> = {
  en: {
    graph: {
      nodes: [
        { id: 1, type: "start", label: "Open a request" },
        { id: 2, type: "decision", label: "Approved?" },
        { id: 3, type: "document", label: "Send for review" },
        { id: 4, type: "end", label: "Ship the change" },
      ],
      edges: edges("No", "Yes"),
    },
    team: [
      { id: 1, name: "Nora Park", role: "Director" },
      { id: 2, parentId: 1, name: "Jules Chen", role: "Product" },
      { id: 3, parentId: 1, name: "Maya Lee", role: "Engineering" },
      { id: 4, parentId: 2, name: "Ari Hill", role: "Designer" },
      { id: 5, parentId: 3, name: "Ali Ray", role: "Developer" },
    ],
  },
  fa: {
    graph: {
      nodes: [
        { id: 1, type: "start", label: "ثبت درخواست" },
        { id: 2, type: "decision", label: "تایید شد؟" },
        { id: 3, type: "document", label: "ارسال برای بازبینی" },
        { id: 4, type: "end", label: "انتشار تغییر" },
      ],
      edges: edges("خیر", "بله"),
    },
    team: [
      { id: 1, name: "سارا محمدی", role: "مدیرعامل" },
      { id: 2, parentId: 1, name: "امید کریمی", role: "محصول" },
      { id: 3, parentId: 1, name: "نگار احمدی", role: "فنی" },
      { id: 4, parentId: 2, name: "آرش رضایی", role: "طراح" },
      { id: 5, parentId: 3, name: "مینا صادقی", role: "برنامه‌نویس" },
    ],
    labels: {
      diagram: "نمودار",
      zoomOut: "کوچک‌تر",
      fit: "نمای کامل",
      zoomIn: "بزرگ‌تر",
      search: "جست‌وجو",
      back: "قبلی",
      next: "بعدی",
    },
  },
};
