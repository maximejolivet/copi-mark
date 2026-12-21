import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col items-start gap-3 px-5 py-16">
      <h1 className="text-2xl font-semibold">Page introuvable</h1>
      <p className="text-muted">Cette adresse n&apos;existe pas.</p>
      <Link href="/" className="underline underline-offset-4">
        Revenir à l&apos;outil
      </Link>
    </main>
  );
}
