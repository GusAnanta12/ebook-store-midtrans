import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, ShieldCheck, Mail } from "lucide-react";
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

async function EbookDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const ebook = await prisma.ebook.findUnique({
    where: { slug, isActive: true },
  });

  if (!ebook) {
    notFound();
  }

  return (
    <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-16">
      {/* Cover E-Book */}
      <div className="md:col-span-5">
        <div className="aspect-[3/4] w-full overflow-hidden border border-[#E2DCD2] bg-[#F2EEE8]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ebook.coverUrl}
            alt={ebook.title}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Info & Tombol Beli */}
      <div className="flex flex-col justify-center md:col-span-7">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#8B3A2B]">
          {ebook.category}
        </p>

        <h1 className="mt-3 font-serif text-4xl leading-tight font-normal tracking-tight text-[#1A1918] md:text-5xl">
          {ebook.title}
        </h1>

        <p className="mt-3 text-base text-[#5C5752]">Oleh {ebook.author}</p>

        <div className="my-8 border-y border-[#E2DCD2] py-6">
          <p className="text-3xl font-medium text-[#1A1918]">
            {formatRupiah(ebook.price)}
          </p>
          <p className="mt-1 text-sm text-[#5C5752]">
            Akses selamanya · Format PDF ({ebook.pageCount} halaman)
          </p>
        </div>

        <p className="text-base leading-relaxed text-[#5C5752]">
          {ebook.description}
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/checkout/${ebook.slug}`}
            className="inline-flex flex-1 items-center justify-center bg-[#1A1918] px-8 py-4 text-sm font-medium text-[#FAF8F5] transition-opacity hover:opacity-90"
          >
            Beli E-Book Sekarang
          </Link>
        </div>

        <div className="mt-8 space-y-3 border-t border-[#E2DCD2] pt-6 text-sm text-[#5C5752]">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 text-[#8B3A2B]" />
            <span>Pembayaran instan &amp; aman via Midtrans (QRIS, VA, E-Wallet)</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-[#8B3A2B]" />
            <span>Tautan unduhan PDF dikirim otomatis ke email setelah lunas</span>
          </div>
          <div className="flex items-center gap-3">
            <BookOpen className="h-4 w-4 text-[#8B3A2B]" />
            <span>Dapat dibaca di ponsel, tablet, maupun komputer</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid animate-pulse grid-cols-1 gap-12 md:grid-cols-12 md:gap-16">
      <div className="aspect-[3/4] w-full bg-[#E2DCD2]/60 md:col-span-5" />
      <div className="flex flex-col justify-center space-y-4 md:col-span-7">
        <div className="h-3 w-24 bg-[#E2DCD2]/60" />
        <div className="h-12 w-3/4 bg-[#E2DCD2]/60" />
        <div className="h-5 w-1/3 bg-[#E2DCD2]/60" />
        <div className="my-6 h-20 w-full bg-[#E2DCD2]/60" />
        <div className="h-24 w-full bg-[#E2DCD2]/60" />
      </div>
    </div>
  );
}

export default function EbookDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1A1918]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12 md:py-16">
        <Link
          href="/#katalog"
          className="mb-10 inline-flex items-center gap-2 text-sm text-[#5C5752] transition-colors hover:text-[#1A1918]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog
        </Link>

        <Suspense fallback={<DetailSkeleton />}>
          <EbookDetailContent params={params} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}