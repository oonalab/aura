import Link from "next/link";

export default function NotFound() {
  return (
    <main id="content" className="mx-auto flex max-w-[48rem] flex-col gap-4 px-4 pt-24 pb-24 sm:px-8">
      <p className="aura-label text-[11px]">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">Not found</h1>
      <p className="text-muted-foreground">
        That page does not exist. Start from the{" "}
        <Link href="/" className="font-medium underline underline-offset-[3px]">
          introduction
        </Link>
        .
      </p>
    </main>
  );
}
