import type { Graph, Labels, Person } from "../src/index.js";

const edges = (no: string, yes: string): Graph["edges"] => [
  { from: 1, to: 2 },
  { from: 2, to: 3, label: no },
  { from: 2, to: 4, label: yes },
  { from: 3, to: 2 },
];

const skin = ["#ffd3b0", "#e8b088", "#b97f58", "#8a5a3c"];
/** A drawn face, so that no photo of a person is needed. */
function face(color: string, i: number) {
  const hair = ["#2b2140", "#6b3b22", "#1c1c2b", "#8c5a2a"][(i * 3) % 4];
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><clipPath id="c"><circle cx="20" cy="20" r="20"/></clipPath><g clip-path="url(#c)"><path fill="${color}" d="M0 0h40v40H0z"/><path fill="${hair}" d="${i % 2 ? "M9 34V18a11 11 0 0 1 22 0v16z" : "M10 19a10 10 0 0 1 20 0z"}"/><circle cx="20" cy="19" r="8" fill="${skin[i % 4]}"/><path fill="${hair}" d="M11 17a9 9 0 0 1 18 0c-5 0-9-1-11-4-1 2-4 4-7 4z"/><path fill="#fff" d="M6 42a14 12 0 0 1 28 0z"/></g></svg>`,
    )
  );
}
/** One director, three managers and two people for each of them. */
const company = (people: [string, string][]): Person[] =>
  people.map(([name, role], i) => ({
    id: i + 1,
    ...(i ? { parentId: i < 4 ? 1 : Math.floor(i / 2) } : {}),
    name,
    role,
    avatar: face(
      ["#ffdc75", "#c9b8ff", "#91ecc9", "#ffc2a1"][
        i < 4 ? i : Math.floor(i / 2) - 1
      ]!,
      i,
    ),
  }));
/** The path of the refund on the first screen. The label of each step is in words.ts. */
export const refundPath = [1, 2, 4, 5, 4, 6];
const refund = (texts: string[], no: string, yes: string): Graph => ({
  nodes: (
    ["start", "decision", "end", "decision", "document", "end"] as const
  ).map((type, i) => ({ id: i + 1, type, label: texts[i]! })),
  edges: [
    { from: 1, to: 2 },
    { from: 2, to: 3, label: no },
    { from: 2, to: 4, label: yes },
    { from: 4, to: 5, label: no },
    { from: 4, to: 6, label: yes },
    { from: 5, to: 4 },
  ],
});
export const samples: Record<
  "en" | "fa",
  {
    refund: Graph;
    company: Person[];
    graph: Graph;
    team: Person[];
    labels?: Labels;
  }
> = {
  en: {
    refund: refund(
      [
        "Refund request",
        "Under 30 days?",
        "Offer store credit",
        "Item returned?",
        "Send a post label",
        "Refund the card",
      ],
      "No",
      "Yes",
    ),
    company: company([
      ["Nora Park", "Director"],
      ["Jules Chen", "Product"],
      ["Maya Lee", "Engineering"],
      ["Tom Okafor", "Support"],
      ["Ari Hill", "Designer"],
      ["Lena Voss", "Researcher"],
      ["Ali Ray", "Web"],
      ["Sam Ortiz", "Mobile"],
      ["Ida Holm", "Phone"],
      ["Ben Adeyemi", "Chat"],
    ]),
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
    refund: refund(
      [
        "درخواست بازپرداخت",
        "کمتر از ۳۰ روز؟",
        "اعتبار خرید",
        "کالا برگشته؟",
        "ارسال برچسب پستی",
        "واریز به کارت",
      ],
      "خیر",
      "بله",
    ),
    company: company([
      ["سارا محمدی", "مدیرعامل"],
      ["امید کریمی", "محصول"],
      ["نگار احمدی", "فنی"],
      ["بهرام نوری", "پشتیبانی"],
      ["آرش رضایی", "طراح"],
      ["لیلا فرهادی", "پژوهشگر"],
      ["مینا صادقی", "وب"],
      ["کاوه امینی", "موبایل"],
      ["پریسا جلالی", "تلفن"],
      ["سینا مرادی", "گفت‌وگو"],
    ]),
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
