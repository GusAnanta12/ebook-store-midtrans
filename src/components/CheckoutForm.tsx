"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        callbacks?: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

interface CheckoutFormProps {
  ebookId: string;
  price: number;
}

export default function CheckoutForm({ ebookId, price }: CheckoutFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const scriptId = "midtrans-snap-script";
    if (document.getElementById(scriptId)) return;

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://app.sandbox.midtrans.com/snap/snap.js";
    script.setAttribute(
      "data-client-key",
      process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || ""
    );
    script.async = true;
    document.body.appendChild(script);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ebookId,
          customerName: name.trim(),
          customerEmail: email.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Terjadi kesalahan saat memproses pesanan.");
        setLoading(false);
        return;
      }

      if (window.snap) {
        window.snap.pay(data.snapToken, {
          onSuccess: () => {
            router.push(`/cek-pesanan?order=${data.orderNumber}`);
          },
          onPending: () => {
            router.push(`/cek-pesanan?order=${data.orderNumber}`);
          },
          onError: () => {
            setError("Pembayaran gagal. Silakan coba lagi.");
            setLoading(false);
          },
          onClose: () => {
            setLoading(false);
          },
        });
      } else {
        setError("Skrip pembayaran Midtrans belum siap. Silakan muat ulang halaman.");
        setLoading(false);
      }
    } catch {
      setError("Koneksi gagal. Pastikan server berjalan.");
      setLoading(false);
    }
  }

  const formattedPrice = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label
          htmlFor="name"
          className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]"
        >
          Nama Lengkap
        </label>
        <input
          id="name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Contoh: Raka Pratama"
          className="mt-2 w-full border border-[#E2DCD2] bg-[#FAF8F5] px-4 py-3 text-sm text-[#1A1918] outline-none transition-colors focus:border-[#1A1918]"
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-xs font-medium uppercase tracking-[0.15em] text-[#5C5752]"
        >
          Alamat Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@email.com"
          className="mt-2 w-full border border-[#E2DCD2] bg-[#FAF8F5] px-4 py-3 text-sm text-[#1A1918] outline-none transition-colors focus:border-[#1A1918]"
        />
        <p className="mt-1.5 text-xs text-[#8C857B]">
          Tautan unduhan PDF akan dikirim ke alamat email ini setelah pembayaran berhasil.
        </p>
      </div>

      {error && (
        <div className="border border-[#8B3A2B]/30 bg-[#8B3A2B]/5 px-4 py-3 text-sm text-[#8B3A2B]">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 bg-[#1A1918] px-6 py-4 text-sm font-medium text-[#FAF8F5] transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Memproses Pembayaran...
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" />
            Bayar {formattedPrice} via Midtrans
          </>
        )}
      </button>
    </form>
  );
}