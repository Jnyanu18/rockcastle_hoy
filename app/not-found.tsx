import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-content-center gap-6 p-8">
      <h1 className="text-4xl font-semibold">Page not found</h1>
      <Link href="/#recent-experiences">← Back to Featured</Link>
    </main>
  );
}
