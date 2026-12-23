import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, BookOpen, ShoppingBag, Banknote } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminEbookActions from "@/components/AdminEbookActions";

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

async function AdminContent() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [ebooks, orders] = await Promise.all([
    prisma.ebook.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.order.findMany({
      include: { ebook: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const paidOrders = orders.filter((o) => o.status === "PAID");
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.amount, 0);

  return (
    <>
      {/* Ringkasan Statistik */}
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="border border-[#E2DCD2] bg-white/80 p-6">
          <div className="flex items-center justify-between text-[#5C5752]">
            <span className="text-xs uppercase tracking-[0.15em]">
              Pendapatan Lunas
            </span>
            <Banknote className="h-4 w-4" />
          </div>
          <p className="mt-3 font-serif text-2xl text-[#1A1918]">
            {formatRupiah(totalRevenue)}
          </p>
        </div>

        <div className="border border-[#E2DCD2] bg-white/80 p-6">
          <div className="flex items-center justify-between text-[#5C5752]">
            <span className="text-xs uppercase tracking-[0.15em]">
              Pesanan Lunas
            </span>
            <ShoppingBag className="h-4 w-4" />
          </div>
          <p className="mt-3 font-serif text-2xl text-[#1A1918]">
            {paidOrders.length} transaksi
          </p>
        </div>

        <div className="border border-[#E2DCD2] bg-white/80 p-6">
          <div className="flex items-center justify-between text-[#5C5752]">
            <span className="text-xs uppercase tracking-[0.15em]">
              Total Katalog
            </span>
            <BookOpen className="h-4 w-4" />
          </div>
          <p className="mt-3 font-serif text-2xl text-[#1A1918]">
            {ebooks.length} e-book
          </p>
        </div>
      </div>

      {/* Daftar E-Book */}
      <section className="mt-12">
        <h2 className="font-serif text-2xl text-[#1A1918]">Katalog E-Book</h2>
        <div className="mt-4 overflow-x-auto border border-[#E2DCD2] bg-white/80">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2DCD2] bg-[#F2EEE8] text-xs uppercase tracking-[0.12em] text-[#5C5752]">
              <tr>
                <th className="px-4 py-3 font-medium">E-Book</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Harga</th>
                <th className="px-4 py-3 font-medium">File PDF</th>
                <th className="px-4 py-3 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DCD2]">
              {ebooks.map((ebook) => (
                <tr key={ebook.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ebook.coverUrl}
                        alt={ebook.title}
                        className="h-12 w-9 border border-[#E2DCD2] object-cover"
                      />
                      <div>
                        <p className="font-medium text-[#1A1918]">
                          {ebook.title}
                        </p>
                        <p className="text-xs text-[#5C5752]">{ebook.author}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#5C5752]">{ebook.category}</td>
                  <td className="px-4 py-3 font-medium text-[#1A1918]">
                    {formatRupiah(ebook.price)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#5C5752]">
                    {ebook.filePath}
                  </td>
                  <td className="px-4 py-3">
                    <AdminEbookActions
                      ebook={{
                        id: ebook.id,
                        title: ebook.title,
                        author: ebook.author,
                        category: ebook.category,
                        price: ebook.price,
                        description: ebook.description,
                        isActive: ebook.isActive,
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pesanan Terbaru */}
      <section className="mt-12">
        <h2 className="font-serif text-2xl text-[#1A1918]">Pesanan Terbaru</h2>
        <div className="mt-4 overflow-x-auto border border-[#E2DCD2] bg-white/80">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2DCD2] bg-[#F2EEE8] text-xs uppercase tracking-[0.12em] text-[#5C5752]">
              <tr>
                <th className="px-4 py-3 font-medium">Invoice</th>
                <th className="px-4 py-3 font-medium">Pembeli</th>
                <th className="px-4 py-3 font-medium">E-Book</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DCD2]">
              {orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-[#5C5752]"
                  >
                    Belum ada pesanan masuk.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-4 py-3 font-mono text-xs text-[#1A1918]">
                      {order.invoiceNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#1A1918]">
                        {order.buyerName}
                      </p>
                      <p className="text-xs text-[#5C5752]">
                        {order.buyerEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[#5C5752]">
                      {order.ebook.title}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#1A1918]">
                      {formatRupiah(order.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-1 text-xs font-medium ${
                          order.status === "PAID"
                            ? "bg-emerald-50 text-emerald-800"
                            : order.status === "PENDING"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-red-50 text-red-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1A1918]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DCD2] pb-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#8B3A2B]">
              Dashboard Admin
            </p>
            <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight md:text-4xl">
              Kelola Lembar & Tinta
            </h1>
          </div>

          <Link
            href="/admin/ebooks/new"
            className="inline-flex items-center gap-2 bg-[#1A1918] px-5 py-3 text-sm font-medium text-[#FAF8F5] transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Tambah & Upload E-Book
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="mt-8 space-y-6">
              <div className="grid gap-6 md:grid-cols-3">
                <div className="h-28 animate-pulse border border-[#E2DCD2] bg-[#E2DCD2]/30" />
                <div className="h-28 animate-pulse border border-[#E2DCD2] bg-[#E2DCD2]/30" />
                <div className="h-28 animate-pulse border border-[#E2DCD2] bg-[#E2DCD2]/30" />
              </div>
              <div className="h-64 animate-pulse border border-[#E2DCD2] bg-[#E2DCD2]/30" />
            </div>
          }
        >
          <AdminContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}