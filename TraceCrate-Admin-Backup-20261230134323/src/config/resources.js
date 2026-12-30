const order = { name: "sort_order", label: "Sort order", type: "number" };
const active = { name: "is_active", label: "Active", type: "checkbox" };
export const resources = [
  { name: "services", title: "Service Master", singular: "Service" },
  { name: "blogs", title: "Blogs", singular: "Blog" },
  { name: "teams", title: "Team", singular: "Member" },
  {
    name: "faqs",
    title: "FAQs",
    column: "question",
    fields: [
      { name: "question", label: "Question", required: true, max: 300 },
      {
        name: "answer",
        label: "Answer",
        type: "textarea",
        required: true,
        max: 5000,
      },
      order,
      active,
    ],
  },
];
