import { Suspense } from "react";
import Link from "next/link";
import { Search, CheckCircle2, Clock, XCircle, Download } from "lucide-react";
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

async function OrderResult({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim();

  if (!query) {
    return null;
  }

  const order = await prisma.order.findFirst({
    where: {
      OR: [
        { invoiceNumber: query },
        { buyerEmail: { equals: query, mode: "insensitive" } },
      ],
    },
    include: {
      ebook: true,
      downloadTokens: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!order) {
    return (
      <div className="mt-8 border border-[#E2DCD2] bg-white/60 p-8 text-center">
        <p className="text-sm text-[#5C5752]">
          Pesanan dengan invoice atau email{" "}
          <span className="font-medium text-[#1A1918]">{query}</span> tidak
          ditemukan.
        </p>
      </div>
    );
  }

  const token = order.downloadTokens[0];

  return (
    <div className="mt-8 border border-[#E2DCD2] bg-white/80 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DCD2] pb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-[#5C5752]">
            Nomor Invoice
          </p>
          <p className="mt-1 font-mono text-sm font-medium text-[#1A1918]">
            {order.invoiceNumber}
          </p>
        </div>

        <div>
          {order.status === "PAID" && (
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Lunas
            </span>
          )}
          {order.status === "PENDING" && (
            <span className="inline-flex items-center gap-1.5 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
              <Clock className="h-3.5 w-3.5" />
              Menunggu Pembayaran
            </span>
          )}
          {(order.status === "FAILED" || order.status === "EXPIRED") && (
            <span className="inline-flex items-center gap-1.5 bg-red-50 px-3 py-1 text-xs font-medium text-red-800">
              <XCircle className="h-3.5 w-3.5" />
              {order.status === "EXPIRED" ? "Kedaluwarsa" : "Gagal"}
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 flex gap-4">
        <div className="h-28 w-20 shrink-0 overflow-hidden border border-[#E2DCD2] bg-[#F2EEE8]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={order.ebook.coverUrl}
            alt={order.ebook.title}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-xs uppercase tracking-[0.12em] text-[#8B3A2B]">
            {order.ebook.category}
          </p>
          <h3 className="mt-1 font-serif text-xl text-[#1A1918]">
            {order.ebook.title}
          </h3>
          <p className="mt-1 text-sm text-[#5C5752]">
            {order.buyerName} · {formatRupiah(order.amount)}
          </p>
        </div>
      </div>

      {order.status === "PAID" && token && (
        <div className="mt-6 border-t border-[#E2DCD2] pt-6">
          <Link
            href={`/api/download/${token.token}`}
            className="inline-flex items-center gap-2 bg-[#1A1918] px-6 py-3 text-sm font-medium text-[#FAF8F5] transition-opacity hover:opacity-90"
          >
            <Download className="h-4 w-4" />
            Unduh E-Book PDF
          </Link>
          <p className="mt-2 text-xs text-[#5C5752]">
            Sisa kuota unduhan: {token.maxDownloads - token.downloadCount} dari{" "}
            {token.maxDownloads} kali.
          </p>
        </div>
      )}
    </div>
  );
}

export default function CekPesananPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1A1918]">
      <Navbar />

      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-16 md:py-24">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#8B3A2B]">
          Lacak Pesanan
        </p>
        <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#1A1918] md:text-4xl">
          Cek Status Pembelian
        </h1>
        <p className="mt-2 text-sm text-[#5C5752]">
          Masukkan nomor invoice (contoh: INV-...) atau alamat email yang kamu
          gunakan saat checkout.
        </p>

        <form method="GET" action="/cek-pesanan" className="mt-8 flex gap-3">
          <input
            type="text"
            name="q"
            placeholder="Nomor invoice atau email..."
            required
            className="flex-1 border border-[#E2DCD2] bg-white px-4 py-3 text-sm text-[#1A1918] outline-none transition-colors focus:border-[#1A1918]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-[#1A1918] px-6 py-3 text-sm font-medium text-[#FAF8F5] transition-opacity hover:opacity-90"
          >
            <Search className="h-4 w-4" />
            Cari
          </button>
        </form>

        <Suspense
          fallback={
            <div className="mt-8 h-40 animate-pulse border border-[#E2DCD2] bg-[#E2DCD2]/30" />
          }
        >
          <OrderResult searchParams={searchParams} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}