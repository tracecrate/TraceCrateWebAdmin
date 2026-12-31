const paths = {
  story:"M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M15 8h1",
  dashboard:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  "service-sections":"M3 5h18v4H3z M3 13h7v7H3z M14 13h7v7h-7z",
  teams:
    "M12 21v-2a5 5 0 0 0-10 0v2 M10 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M16 4a3 3 0 1 1 0 6 M16 14q6 0 6 7",
  services: "M3 7h18v13H3z M8 7V4h8v3 M3 12h18 M10 12v2h4v-2",
  blogs: "M4 3h16v18H4z M8 7h8M8 11h8M8 15h5",
  faqs: "M3 4h18v14H9l-6 4z M10 9a2 2 0 1 1 3 1.7L12 12m0 3v-.2",
  enquiries: "M2 5h20v14H2z M2 6l10 8L22 6",
  logout: "M10 4H4v16h6 M9 12h12m-5-5 5 5-5 5",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6",
  menu: "M3 6h18M3 12h18M3 18h18",
  collapse: "M12 6l-6 6 6 6m6-12-6 6 6 6",
  expand: "M6 6l6 6-6 6m6-12 6 6-6 6",
};

export default function Icon({ name }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name] || paths.blogs} />
    </svg>
  );
}
