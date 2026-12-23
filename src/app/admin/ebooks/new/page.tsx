"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload, FileText, Image as ImageIcon } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NewEbookPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [coverName, setCoverName] = useState("");
  const [pdfName, setPdfName] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const formData = new FormData(e.currentTarget);

      const res = await fetch("/api/admin/ebooks", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal menyimpan e-book.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Koneksi gagal. Pastikan server berjalan.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1A1918]">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 md:py-16">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm text-[#5C5752] transition-colors hover:text-[#1A1918]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Dashboard Admin
        </Link>

        <div className="mt-6 border-b border-[#E2DCD2] pb-6">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#8B3A2B]">
            Katalog Baru
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight md:text-4xl">
            Tambah & Upload E-Book
          </h1>
          <p className="mt-2 text-sm text-[#5C5752]">
            Lengkapi informasi buku dan unggah file cover beserta file PDF
            aslinya.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {error && (
            <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]">
                Judul E-Book *
              </label>
              <input
                type="text"
                name="title"
                required
                placeholder="Contoh: Seni Merancang Antarmuka Digital"
                className="mt-2 w-full border border-[#E2DCD2] bg-white px-4 py-3 text-sm text-[#1A1918] outline-none transition-colors focus:border-[#1A1918]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]">
                Penulis *
              </label>
              <input
                type="text"
                name="author"
                required
                placeholder="Contoh: Raka Pratama"
                className="mt-2 w-full border border-[#E2DCD2] bg-white px-4 py-3 text-sm text-[#1A1918] outline-none transition-colors focus:border-[#1A1918]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]">
                Kategori *
              </label>
              <input
                type="text"
                name="category"
                required
                placeholder="Contoh: Teknologi, Desain, Bisnis"
                className="mt-2 w-full border border-[#E2DCD2] bg-white px-4 py-3 text-sm text-[#1A1918] outline-none transition-colors focus:border-[#1A1918]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]">
                Harga (Rp) *
              </label>
              <input
                type="number"
                name="price"
                required
                min={1000}
                placeholder="79000"
                className="mt-2 w-full border border-[#E2DCD2] bg-white px-4 py-3 text-sm text-[#1A1918] outline-none transition-colors focus:border-[#1A1918]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]">
                Jumlah Halaman
              </label>
              <input
                type="number"
                name="pageCount"
                min={1}
                placeholder="180"
                className="mt-2 w-full border border-[#E2DCD2] bg-white px-4 py-3 text-sm text-[#1A1918] outline-none transition-colors focus:border-[#1A1918]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]">
                Bahasa
              </label>
              <input
                type="text"
                name="language"
                defaultValue="Bahasa Indonesia"
                className="mt-2 w-full border border-[#E2DCD2] bg-white px-4 py-3 text-sm text-[#1A1918] outline-none transition-colors focus:border-[#1A1918]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]">
                Deskripsi E-Book *
              </label>
              <textarea
                name="description"
                required
                rows={4}
                placeholder="Tuliskan sinopsis atau ringkasan isi e-book..."
                className="mt-2 w-full border border-[#E2DCD2] bg-white px-4 py-3 text-sm text-[#1A1918] outline-none transition-colors focus:border-[#1A1918]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]">
                Poin Unggulan (satu baris per poin)
              </label>
              <textarea
                name="highlights"
                rows={3}
                placeholder={"Panduan praktis dari dasar hingga mahir\nStudi kasus proyek nyata\nBonus template dan checklist"}
                className="mt-2 w-full border border-[#E2DCD2] bg-white px-4 py-3 text-sm text-[#1A1918] outline-none transition-colors focus:border-[#1A1918]"
              />
            </div>
          </div>

          {/* Upload File Cover & PDF */}
          <div className="grid gap-6 pt-2 md:grid-cols-2">
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]">
                Cover E-Book (JPG/PNG/WebP) *
              </label>
              <label className="mt-2 flex cursor-pointer flex-col items-center justify-center border border-dashed border-[#C7BFAF] bg-white/70 px-4 py-6 text-center transition-colors hover:border-[#1A1918]">
                <ImageIcon className="h-6 w-6 text-[#5C5752]" />
                <span className="mt-2 text-xs font-medium text-[#1A1918]">
                  {coverName || "Pilih file gambar cover"}
                </span>
                <input
                  type="file"
                  name="cover"
                  accept="image/*"
                  required
                  className="hidden"
                  onChange={(e) =>
                    setCoverName(e.target.files?.[0]?.name || "")
                  }
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]">
                File E-Book Asli (PDF) *
              </label>
              <label className="mt-2 flex cursor-pointer flex-col items-center justify-center border border-dashed border-[#C7BFAF] bg-white/70 px-4 py-6 text-center transition-colors hover:border-[#1A1918]">
                <FileText className="h-6 w-6 text-[#5C5752]" />
                <span className="mt-2 text-xs font-medium text-[#1A1918]">
                  {pdfName || "Pilih file PDF e-book"}
                </span>
                <input
                  type="file"
                  name="pdf"
                  accept="application/pdf,.pdf"
                  required
                  className="hidden"
                  onChange={(e) => setPdfName(e.target.files?.[0]?.name || "")}
                />
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 border-t border-[#E2DCD2] pt-6">
            <Link
              href="/admin"
              className="px-5 py-3 text-sm text-[#5C5752] transition-colors hover:text-[#1A1918]"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 bg-[#1A1918] px-6 py-3 text-sm font-medium text-[#FAF8F5] transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              {loading ? "Mengunggah..." : "Simpan & Publikasikan"}
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}