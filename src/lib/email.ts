import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendEbookEmailParams {
  to: string;
  buyerName: string;
  invoiceNumber: string;
  ebookTitle: string;
  downloadToken: string;
}

export async function sendEbookEmail({
  to,
  buyerName,
  invoiceNumber,
  ebookTitle,
  downloadToken,
}: SendEbookEmailParams) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY belum diisi, email tidak dikirim.");
    return;
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const downloadUrl = `${baseUrl}/api/download/${downloadToken}`;
  const checkOrderUrl = `${baseUrl}/cek-pesanan`;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Lembar & Tinta <onboarding@resend.dev>";

  await resend.emails.send({
    from: fromEmail,
    to,
    subject: `E-Book Siap Diunduh: ${ebookTitle} (${invoiceNumber})`,
    html: `
      <div style="font-family: Georgia, serif; background-color: #FAF8F5; color: #1A1918; padding: 32px; max-width: 560px; margin: 0 auto; border: 1px solid #E2DCD2;">
        <p style="font-family: sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #8B3A2B; margin: 0;">
          Lembar &amp; Tinta
        </p>
        <h1 style="font-size: 24px; font-weight: normal; margin: 12px 0 16px;">
          Terima kasih, ${buyerName}!
        </h1>
        <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6; color: #5C5752;">
          Pembayaran kamu untuk e-book <strong>${ebookTitle}</strong> telah berhasil dikonfirmasi.
        </p>

        <div style="background: #FFFFFF; border: 1px solid #E2DCD2; padding: 16px; margin: 20px 0; font-family: sans-serif; font-size: 13px;">
          <p style="margin: 0; color: #5C5752;">Nomor Invoice</p>
          <p style="margin: 4px 0 0; font-family: monospace; font-size: 15px; color: #1A1918; font-weight: bold;">
            ${invoiceNumber}
          </p>
        </div>

        <a href="${downloadUrl}" style="display: inline-block; background-color: #1A1918; color: #FAF8F5; text-decoration: none; font-family: sans-serif; font-size: 14px; font-weight: 500; padding: 12px 24px; margin-top: 8px;">
          Unduh E-Book PDF
        </a>

        <p style="font-family: sans-serif; font-size: 12px; color: #5C5752; margin-top: 24px; line-height: 1.5;">
          Jika tombol di atas tidak berfungsi atau link sudah kedaluwarsa, kamu bisa mengecek ulang pesanan kapan saja di
          <a href="${checkOrderUrl}" style="color: #1A1918;">halaman Cek Pesanan</a> menggunakan nomor invoice di atas.
        </p>
      </div>
    `,
  });
}