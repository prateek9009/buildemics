import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-[#111115] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-white"
          >
            <Image
              alt="Buildemics"
              className="h-7 w-7 rounded-lg ring-1 ring-white/20"
              height={28}
              src="/buildemics-icon.jpg"
              width={28}
            />
            <span>buildemics</span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-[#C4B5FD]">
              Directory
            </span>
          </Link>
          <p className="max-w-md text-xs leading-relaxed text-white/60">
            Grades 6–12 student researchers paired with PhD mentors for real
            science and engineering work.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-white/75">
          <Link href="/" className="transition-colors hover:text-white">
            Directory
          </Link>
          <Link
            href="/dashboard"
            className="transition-colors hover:text-[#C4B5FD]"
          >
            Student Dashboard
          </Link>
          <Link
            href="/for-ai"
            className="transition-colors hover:text-[#C4B5FD]"
          >
            For AI
          </Link>
          <Link
            href="/llms.txt"
            className="transition-colors hover:text-[#C4B5FD]"
          >
            llms.txt
          </Link>
          <Link
            href="/sitemap.xml"
            className="transition-colors hover:text-[#C4B5FD]"
          >
            sitemap.xml
          </Link>
        </nav>
      </div>
    </footer>
  );
}
