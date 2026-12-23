import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DCD2] bg-[#FAF8F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="font-serif text-xl font-medium tracking-tight text-[#1A1918]"
        >
          Lembar &amp; Tinta
        </Link>

        <nav className="flex items-center gap-6 text-sm text-[#5C5752]">
          <Link
            href="/#katalog"
            className="transition-colors hover:text-[#1A1918]"
          >
            Katalog
          </Link>
          <Link
            href="/cek-pesanan"
            className="transition-colors hover:text-[#1A1918]"
          >
            Cek Pesanan
          </Link>
          <Link
            href="/admin"
            className="rounded-sm border border-[#E2DCD2] px-3.5 py-1.5 text-[#1A1918] transition-colors hover:border-[#1A1918]"
          >
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}