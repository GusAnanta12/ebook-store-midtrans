import { Suspense } from "react";
import Link from "next/link";
import { BookOpen, ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

async function EbookCatalog() {
  const ebooks = await prisma.ebook.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <div className="mb-12 flex items-end justify-between border-b border-[#E2DCD2] pb-6">
        <div>
          <h2 className="font-serif text-3xl font-normal tracking-tight text-[#1A1918]">
            Katalog Pilihan
          </h2>
          <p className="mt-2 text-sm text-[#5C5752]">
            Semua judul tersedia dalam format PDF beresolusi tinggi.
          </p>
        </div>
        <span className="text-sm text-[#5C5752]">{ebooks.length} judul</span>
      </div>

      {ebooks.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-dashed border-[#E2DCD2] bg-[#F2EEE8]/50 px-6 py-20 text-center">
          <BookOpen className="h-8 w-8 text-[#8C857B]" strokeWidth={1.5} />
          <p className="mt-4 font-serif text-xl text-[#1A1918]">
            Belum ada e-book yang diterbitkan
          </p>
          <p className="mt-2 max-w-md text-sm text-[#5C5752]">
            Tambahkan e-book pertama kamu lewat script seed atau halaman admin
            untuk mulai menampilkannya di katalog.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {ebooks.map((ebook) => (
            <Link
              key={ebook.id}
              href={`/ebooks/${ebook.slug}`}
              className="group flex flex-col"
            >
              <div className="aspect-[3/4] w-full overflow-hidden border border-[#E2DCD2] bg-[#F2EEE8]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ebook.coverUrl}
                  alt={ebook.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>
              <div className="mt-4 flex items-center justify-between text-xs uppercase tracking-[0.12em] text-[#8B3A2B]">
                <span>{ebook.category}</span>
                <span className="text-[#5C5752]">{ebook.pageCount} hal.</span>
              </div>
              <h3 className="mt-2 font-serif text-2xl leading-snug font-normal text-[#1A1918] group-hover:underline">
                {ebook.title}
              </h3>
              <p className="mt-1 text-sm text-[#5C5752]">{ebook.author}</p>
              <p className="mt-3 text-base font-medium text-[#1A1918]">
                {formatRupiah(ebook.price)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

function CatalogSkeleton() {
  return (
    <div className="space-y-12">
      <div className="h-16 border-b border-[#E2DCD2]" />
      <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse space-y-3">
            <div className="aspect-[3/4] w-full bg-[#E2DCD2]/60" />
            <div className="h-3 w-24 bg-[#E2DCD2]/60" />
            <div className="h-6 w-3/4 bg-[#E2DCD2]/60" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1A1918]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Editorial */}
        <section className="border-b border-[#E2DCD2]">
          <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-[#8B3A2B]">
              Pustaka Digital Terkurasi
            </p>
            <h1 className="max-w-3xl font-serif text-4xl leading-[1.15] font-normal tracking-tight text-[#1A1918] md:text-6xl">
              Bacaan praktis yang disusun rapi untuk dibaca berulang kali.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#5C5752] md:text-lg">
              Pilih e-book yang kamu butuhkan, bayar instan melalui Midtrans,
              dan dapatkan tautan unduhan PDF langsung ke emailmu.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href="#katalog"
                className="inline-flex items-center gap-2 bg-[#1A1918] px-6 py-3 text-sm font-medium text-[#FAF8F5] transition-opacity hover:opacity-90"
              >
                Jelajahi Katalog
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link
                href="/cek-pesanan"
                className="border border-[#E2DCD2] px-6 py-3 text-sm font-medium text-[#1A1918] transition-colors hover:border-[#1A1918]"
              >
                Lacak Pesanan
              </Link>
            </div>
          </div>
        </section>

        {/* Katalog E-Book */}
        <section id="katalog" className="mx-auto max-w-6xl px-6 py-20">
          <Suspense fallback={<CatalogSkeleton />}>
            <EbookCatalog />
          </Suspense>
        </section>
      </main>

      <Footer />
    </div>
  );
}