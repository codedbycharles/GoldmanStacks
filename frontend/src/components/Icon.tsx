const paths = {
  menu: "M1 4h16M1 9h16M1 14h16",
  close: "M3 3l12 12M15 3 3 15",
  forward: "M1 9h16M11 3l6 6-6 6",
  back: "M17 9H1M7 3 1 9l6 6",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      className="icon"
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
