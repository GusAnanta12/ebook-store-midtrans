import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CheckoutForm from "@/components/CheckoutForm";

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

async function CheckoutContent({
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
    <>
      <Link
        href={`/ebooks/${slug}`}
        className="mb-8 inline-flex items-center gap-2 text-sm text-[#5C5752] transition-colors hover:text-[#1A1918]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Detail E-Book
      </Link>

      <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
        {/* Form Data Pembeli */}
        <div className="md:col-span-7">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#8B3A2B]">
            Pembayaran
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#1A1918] md:text-4xl">
            Lengkapi Data Pemesan
          </h1>
          <p className="mt-2 text-sm text-[#5C5752]">
            Tidak perlu membuat akun. Masukkan nama dan email aktif untuk menerima e-book.
          </p>

          <div className="mt-8 border border-[#E2DCD2] bg-white/60 p-6 md:p-8">
            <CheckoutForm ebookId={ebook.id} price={ebook.price} />
          </div>
        </div>

        {/* Ringkasan Pesanan */}
        <div className="md:col-span-5">
          <div className="border border-[#E2DCD2] bg-[#F2EEE8]/60 p-6">
            <h2 className="border-b border-[#E2DCD2] pb-4 font-serif text-xl font-normal text-[#1A1918]">
              Ringkasan Pesanan
            </h2>

            <div className="mt-6 flex gap-4">
              <div className="h-28 w-20 shrink-0 overflow-hidden border border-[#E2DCD2] bg-[#FAF8F5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ebook.coverUrl}
                  alt={ebook.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-xs uppercase tracking-[0.12em] text-[#8B3A2B]">
                  {ebook.category}
                </span>
                <h3 className="mt-1 font-serif text-lg leading-snug text-[#1A1918]">
                  {ebook.title}
                </h3>
                <p className="mt-1 text-xs text-[#5C5752]">{ebook.author}</p>
              </div>
            </div>

            <div className="mt-6 space-y-2 border-t border-[#E2DCD2] pt-4 text-sm">
              <div className="flex justify-between text-[#5C5752]">
                <span>Harga E-Book</span>
                <span>{formatRupiah(ebook.price)}</span>
              </div>
              <div className="flex justify-between text-[#5C5752]">
                <span>Biaya Layanan</span>
                <span>Gratis</span>
              </div>
              <div className="flex justify-between border-t border-[#E2DCD2] pt-3 text-base font-medium text-[#1A1918]">
                <span>Total Bayar</span>
                <span>{formatRupiah(ebook.price)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1A1918]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12 md:py-16">
        <Suspense
          fallback={
            <div className="h-96 animate-pulse border border-[#E2DCD2] bg-[#E2DCD2]/30" />
          }
        >
          <CheckoutContent params={params} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}