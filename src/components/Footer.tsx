import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#2B2926] bg-[#0D0D0C]">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-3">
          <div className="space-y-3">
            <p className="font-serif text-lg font-medium text-[#F3EFE7]">
              Lembar &amp; Tinta
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-[#9E988E]">
              Pustaka digital terkurasi yang menyajikan bacaan praktis dalam
              format PDF beresolusi tinggi.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#6F6A62]">
              Navigasi
            </p>
            <ul className="space-y-2 text-[#9E988E]">
              <li>
                <Link href="/#katalog" className="hover:text-[#F3EFE7]">
                  Katalog E-book
                </Link>
              </li>
              <li>
                <Link href="/cek-pesanan" className="hover:text-[#F3EFE7]">
                  Cek Pesanan
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#6F6A62]">
              Informasi
            </p>
            <p className="leading-relaxed text-[#9E988E]">
              Pembayaran diproses aman melalui Midtrans. Tautan unduhan otomatis
              dikirim ke email setelah transaksi lunas.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-[#2B2926] pt-6 text-xs text-[#6F6A62] sm:flex-row sm:items-center">
          <p>© 2026 Lembar &amp; Tinta. Hak cipta dilindungi.</p>
          <p>Format PDF • Unduhan Instan</p>
        </div>
      </div>
    </footer>
  );
}