"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login gagal.");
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-6 text-[#1A1918]">
      <div className="w-full max-w-md border border-[#E2DCD2] bg-white/90 p-8 md:p-10">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#8B3A2B]">
            Lembar & Tinta
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal">
            Login Admin
          </h1>
          <p className="mt-2 text-sm text-[#5C5752]">
            Masuk untuk mengelola katalog e-book dan pesanan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {error && (
            <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]">
              Email Admin
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@lembardantinta.id"
              className="mt-2 w-full border border-[#E2DCD2] bg-white px-4 py-3 text-sm text-[#1A1918] outline-none focus:border-[#1A1918]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-2 w-full border border-[#E2DCD2] bg-white px-4 py-3 text-sm text-[#1A1918] outline-none focus:border-[#1A1918]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 bg-[#1A1918] px-5 py-3 text-sm font-medium text-[#FAF8F5] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs text-[#5C5752] transition-colors hover:text-[#1A1918]"
          >
            ← Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}