/** The site's own symbol: an arc of the hero ring as the C, and a K that is also a code bracket. */
export default function Mark() {
  return (
    <svg className="mark" viewBox="9 7 44 50" aria-hidden>
      <path className="mark-arc" d="M27.5 11A23 23 0 0 0 27.5 53" />
      <path className="mark-k" d="M48 12 27 32 48 52" />
    </svg>
  );
}
