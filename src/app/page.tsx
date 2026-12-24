import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, CreditCard, Mail } from "lucide-react";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CatalogBrowser from "@/components/CatalogBrowser";

async function HeroSpotlight() {
  const latest = await prisma.ebook.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
    take: 2,
    select: { id: true, slug: true, title: true, coverUrl: true },
  });

  if (latest.length === 0) return null;

  return (
    <div className="relative mx-auto hidden h-[380px] w-full max-w-md items-center justify-center lg:flex">
      {latest[1] && (
        <Link
          href={`/ebooks/${latest[1].slug}`}
          className="absolute right-4 top-8 w-52 rotate-6 overflow-hidden rounded-sm border border-[#E2DCD2] bg-[#F2EEE8] opacity-90 shadow-[0_22px_45px_-14px_rgba(26,25,24,0.35)] transition-all duration-500 hover:rotate-3 hover:opacity-100"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={latest[1].coverUrl}
            alt={latest[1].title}
            className="aspect-[3/4] w-full object-cover"
          />
        </Link>
      )}
      {latest[0] && (
        <Link
          href={`/ebooks/${latest[0].slug}`}
          className="relative z-10 -ml-16 w-60 -rotate-3 overflow-hidden rounded-sm border border-[#E2DCD2] bg-[#F2EEE8] shadow-[0_28px_55px_-15px_rgba(26,25,24,0.45)] transition-transform duration-500 hover:-translate-y-2 hover:rotate-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={latest[0].coverUrl}
            alt={latest[0].title}
            className="aspect-[3/4] w-full object-cover"
          />
        </Link>
      )}
    </div>
  );
}

async function EbookCatalog({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ q?: string }>;
}) {
  const { q } = await searchParamsPromise;
  const initialQuery = typeof q === "string" ? q : "";

  const ebooks = await prisma.ebook.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      author: true,
      category: true,
      pageCount: true,
      price: true,
      coverUrl: true,
    },
  });

  return <CatalogBrowser ebooks={ebooks} initialQuery={initialQuery} />;
}

function CatalogSkeleton() {
  return (
    <div className="space-y-10">
      <div className="h-16 border-b border-[#E2DCD2]" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse space-y-3">
            <div className="aspect-[3/4] w-full rounded-sm bg-[#E2DCD2]/60" />
            <div className="h-3 w-20 bg-[#E2DCD2]/60" />
            <div className="h-5 w-3/4 bg-[#E2DCD2]/60" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1A1918]">
      <Navbar />

      <main className="flex-1">
        {/* Hero High-End Editorial (Split Layout) */}
        <section className="border-b border-[#E2DCD2] bg-[#F5F1EA]">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 py-20 lg:grid-cols-12 lg:py-24">
            <div className="lg:col-span-7">
              <p className="mb-4 text-xs font-medium uppercase tracking-[0.22em] text-[#8B3A2B]">
                Pustaka Digital Terkurasi
              </p>
              <h1 className="font-serif text-4xl leading-[1.12] font-normal tracking-tight text-[#1A1918] md:text-6xl">
                Bacaan praktis yang disusun rapi untuk dibaca berulang kali.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#5C5752] md:text-lg">
                Pilih e-book yang kamu butuhkan, bayar instan melalui Midtrans,
                dan dapatkan tautan unduhan PDF langsung ke emailmu.
              </p>

              {/* Quick Search */}
              <form
                action="/#katalog"
                method="GET"
                className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C857B]" />
                  <input
                    type="text"
                    name="q"
                    placeholder="Cari judul atau penulis..."
                    className="w-full rounded-sm border border-[#E2DCD2] bg-white py-3 pl-10 pr-4 text-sm text-[#1A1918] placeholder:text-[#8C857B] focus:border-[#1A1918] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#1A1918] px-6 py-3 text-sm font-medium text-[#FAF8F5] transition-opacity hover:opacity-90"
                >
                  Cari Buku
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
                <a
                  href="#katalog"
                  className="inline-flex items-center gap-1.5 font-medium text-[#1A1918] underline-offset-4 hover:underline"
                >
                  Jelajahi Katalog
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <span className="text-[#E2DCD2]">|</span>
                <Link
                  href="/cek-pesanan"
                  className="text-[#5C5752] transition-colors hover:text-[#1A1918]"
                >
                  Lacak Pesanan
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <Suspense fallback={null}>
                <HeroSpotlight />
              </Suspense>
            </div>
          </div>
        </section>

        {/* Katalog */}
        <div className="mx-auto max-w-6xl px-6 py-20">
          <Suspense fallback={<CatalogSkeleton />}>
            <EbookCatalog searchParamsPromise={searchParams} />
          </Suspense>
        </div>

        {/* Section Kontras Gelap (Cara Kerja) */}
        <section className="bg-[#1A1918] text-[#FAF8F5]">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="mb-12 max-w-xl">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#C87A5B]">
                Cara Kerja
              </p>
              <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight">
                Tiga langkah sederhana dari memilih hingga mulai membaca.
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-10 border-t border-[#2E2C29] pt-10 md:grid-cols-3">
              <div className="space-y-2">
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#C87A5B]">
                  01
                </span>
                <h3 className="flex items-center gap-2 font-serif text-xl text-[#FAF8F5]">
                  <Search className="h-4 w-4 text-[#C87A5B]" />
                  Pilih E-book
                </h3>
                <p className="text-sm leading-relaxed text-[#A8A29A]">
                  Jelajahi katalog berdasarkan kategori dan baca ringkasan isi
                  sebelum membeli.
                </p>
              </div>
              <div className="space-y-2">
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#C87A5B]">
                  02
                </span>
                <h3 className="flex items-center gap-2 font-serif text-xl text-[#FAF8F5]">
                  <CreditCard className="h-4 w-4 text-[#C87A5B]" />
                  Bayar Instan
                </h3>
                <p className="text-sm leading-relaxed text-[#A8A29A]">
                  Transaksi diproses aman melalui Midtrans (QRIS, Virtual
                  Account, dan e-wallet).
                </p>
              </div>
              <div className="space-y-2">
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#C87A5B]">
                  03
                </span>
                <h3 className="flex items-center gap-2 font-serif text-xl text-[#FAF8F5]">
                  <Mail className="h-4 w-4 text-[#C87A5B]" />
                  Unduh dari Email
                </h3>
                <p className="text-sm leading-relaxed text-[#A8A29A]">
                  Tautan unduhan PDF langsung dikirim ke email kamu segera
                  setelah pembayaran berhasil.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}