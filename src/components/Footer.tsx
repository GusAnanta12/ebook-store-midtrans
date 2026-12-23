import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#E2DCD2] bg-[#F2EEE8]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-10 text-sm text-[#5C5752] sm:flex-row sm:items-center">
        <div>
          <p className="font-serif text-base font-medium text-[#1A1918]">
            Lembar &amp; Tinta
          </p>
          <p className="mt-1">
            Pustaka digital terkurasi. Pembayaran aman via Midtrans.
          </p>
        </div>

        <div className="flex items-center gap-6">
          <Link href="/#katalog" className="hover:text-[#1A1918]">
            Katalog
          </Link>
          <Link href="/cek-pesanan" className="hover:text-[#1A1918]">
            Cek Pesanan
          </Link>
          <span className="text-[#8C857B]">
            © 2026
          </span>
        </div>
      </div>
    </footer>
  );
}