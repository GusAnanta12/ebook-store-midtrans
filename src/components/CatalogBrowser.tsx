"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Search, X } from "lucide-react";

export interface CatalogEbook {
  id: string;
  title: string;
  slug: string;
  author: string;
  category: string;
  pageCount: number;
  price: number;
  coverUrl: string;
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function CatalogBrowser({
  ebooks,
  initialQuery = "",
}: {
  ebooks: CatalogEbook[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(ebooks.map((e) => e.category.trim()).filter(Boolean))
    );
    return ["Semua", ...unique];
  }, [ebooks]);

  const filteredEbooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ebooks.filter((ebook) => {
      const matchCategory =
        selectedCategory === "Semua" || ebook.category === selectedCategory;
      const matchQuery =
        !q ||
        ebook.title.toLowerCase().includes(q) ||
        ebook.author.toLowerCase().includes(q) ||
        ebook.category.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [ebooks, query, selectedCategory]);

  return (
    <section id="katalog" className="scroll-mt-24">
      <div className="mb-8 flex flex-col gap-5 border-b border-[#E2DCD2] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#8B3A2B]">
            Koleksi
          </p>
          <h2 className="mt-1 font-serif text-2xl font-normal tracking-tight text-[#1A1918] md:text-3xl">
            Katalog Pilihan
          </h2>
          <p className="mt-1.5 text-xs text-[#5C5752] md:text-sm">
            Format PDF beresolusi tinggi, dikirim instan ke email setelah lunas.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C857B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, penulis, kategori..."
            className="w-full rounded-sm border border-[#E2DCD2] bg-white py-2.5 pl-10 pr-9 text-sm text-[#1A1918] placeholder:text-[#8C857B] focus:border-[#1A1918] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C857B] hover:text-[#1A1918]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Kategori Horizontal */}
      {categories.length > 2 && (
        <div className="mb-8 flex flex-wrap items-center gap-2 md:mb-10">
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full border px-4 py-1.5 text-xs transition-colors md:text-sm ${
                  isActive
                    ? "border-[#1A1918] bg-[#1A1918] text-[#FAF8F5] font-medium"
                    : "border-[#E2DCD2] bg-white/60 text-[#5C5752] hover:border-[#1A1918] hover:text-[#1A1918]"
                }`}
              >
                {category}
              </button>
            );
          })}
          <span className="ml-auto text-xs text-[#8C857B]">
            {filteredEbooks.length} judul
          </span>
        </div>
      )}

      {filteredEbooks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-[#E2DCD2] bg-[#F2EEE8]/50 px-6 py-20 text-center">
          <BookOpen className="h-8 w-8 text-[#8C857B]" strokeWidth={1.5} />
          <p className="mt-4 font-serif text-xl text-[#1A1918]">
            {ebooks.length === 0
              ? "Belum ada e-book yang diterbitkan"
              : "Judul tidak ditemukan"}
          </p>
          <p className="mt-2 max-w-md text-sm text-[#5C5752]">
            {ebooks.length === 0
              ? "Tambahkan e-book pertama kamu lewat halaman admin."
              : "Coba gunakan kata kunci lain atau pilih kategori Semua."}
          </p>
          {(query || selectedCategory !== "Semua") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("Semua");
              }}
              className="mt-6 rounded-sm border border-[#1A1918] px-5 py-2 text-sm text-[#1A1918] transition-colors hover:bg-[#1A1918] hover:text-[#FAF8F5]"
            >
              Reset Filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
          {filteredEbooks.map((ebook) => (
            <Link
              key={ebook.id}
              href={`/ebooks/${ebook.slug}`}
              className="group flex flex-col"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm border border-[#E2DCD2] bg-[#F2EEE8] shadow-[0_14px_30px_-14px_rgba(26,25,24,0.28)] transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-[0_22px_40px_-14px_rgba(26,25,24,0.38)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ebook.coverUrl}
                  alt={ebook.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                {/* Efek lipatan punggung buku halus */}
                <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/25 via-black/5 to-transparent" />
              </div>

              <div className="mt-3 flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[#8B3A2B] md:mt-4 md:text-xs">
                <span className="truncate pr-2">{ebook.category}</span>
                <span className="shrink-0 text-[#8C857B]">
                  {ebook.pageCount} hal.
                </span>
              </div>

              <h3 className="mt-1.5 line-clamp-2 font-serif text-base leading-snug font-normal text-[#1A1918] decoration-[#8B3A2B]/50 underline-offset-4 group-hover:underline md:mt-2 md:text-xl">
                {ebook.title}
              </h3>

              <p className="mt-1 truncate text-xs text-[#5C5752] md:text-sm">
                {ebook.author}
              </p>

              <p className="mt-auto pt-2 text-sm font-medium text-[#1A1918] md:pt-3 md:text-base">
                {formatRupiah(ebook.price)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}