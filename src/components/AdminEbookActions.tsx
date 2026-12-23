"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, X } from "lucide-react";

interface EbookItem {
  id: string;
  title: string;
  author: string;
  category: string;
  price: number;
  description: string;
  isActive: boolean;
}

export default function AdminEbookActions({ ebook }: { ebook: EbookItem }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState(ebook.title);
  const [author, setAuthor] = useState(ebook.author);
  const [category, setCategory] = useState(ebook.category);
  const [price, setPrice] = useState(String(ebook.price));
  const [description, setDescription] = useState(ebook.description);
  const [isActive, setIsActive] = useState(ebook.isActive);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/admin/ebooks/${ebook.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          author: author.trim(),
          category: category.trim(),
          price: Number(price),
          description: description.trim(),
          isActive,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memperbarui e-book.");
        setLoading(false);
        return;
      }

      setOpen(false);
      router.refresh();
    } catch {
      setError("Koneksi gagal. Pastikan server berjalan.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    const ok = window.confirm(
      `Yakin ingin menghapus e-book "${ebook.title}"? Tindakan ini tidak bisa dibatalkan.`
    );
    if (!ok) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/ebooks/${ebook.id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Gagal menghapus e-book.");
        return;
      }

      router.refresh();
    } catch {
      alert("Koneksi gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={loading}
          className="inline-flex items-center gap-1 border border-[#E2DCD2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1A1918] transition-colors hover:border-[#1A1918]"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          className="inline-flex items-center gap-1 border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Hapus
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg border border-[#E2DCD2] bg-[#FAF8F5] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2DCD2] pb-4">
              <h3 className="font-serif text-xl text-[#1A1918]">Edit E-Book</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[#5C5752] hover:text-[#1A1918]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="mt-5 space-y-4">
              {error && (
                <div className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#5C5752]">
                  Judul
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full border border-[#E2DCD2] bg-white px-3 py-2 text-sm text-[#1A1918] outline-none focus:border-[#1A1918]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[#5C5752]">
                    Penulis
                  </label>
                  <input
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="mt-1 w-full border border-[#E2DCD2] bg-white px-3 py-2 text-sm text-[#1A1918] outline-none focus:border-[#1A1918]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.12em] text-[#5C5752]">
                    Kategori
                  </label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full border border-[#E2DCD2] bg-white px-3 py-2 text-sm text-[#1A1918] outline-none focus:border-[#1A1918]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#5C5752]">
                  Harga (Rp)
                </label>
                <input
                  type="number"
                  required
                  min={1000}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="mt-1 w-full border border-[#E2DCD2] bg-white px-3 py-2 text-sm text-[#1A1918] outline-none focus:border-[#1A1918]"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.12em] text-[#5C5752]">
                  Deskripsi
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full border border-[#E2DCD2] bg-white px-3 py-2 text-sm text-[#1A1918] outline-none focus:border-[#1A1918]"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-[#1A1918]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Tampilkan di katalog toko (Aktif)
              </label>

              <div className="flex justify-end gap-3 border-t border-[#E2DCD2] pt-4">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 text-xs text-[#5C5752] hover:text-[#1A1918]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-[#1A1918] px-5 py-2 text-xs font-medium text-[#FAF8F5] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {loading ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}