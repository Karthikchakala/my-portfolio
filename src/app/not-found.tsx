import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="band lost">
      <h1>Page not found</h1>
      <p className="lead">The address may be out of date.</p>
      <Link className="btn" href="/#work">View work</Link>
    </main>
  );
}
