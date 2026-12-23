import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { sendEbookEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
      payment_type,
    } = body;

    const serverKey = process.env.MIDTRANS_SERVER_KEY || "";

    // Verifikasi signature key dari Midtrans
    const expectedSignature = crypto
      .createHash("sha512")
      .update(`${order_id}${status_code}${gross_amount}${serverKey}`)
      .digest("hex");

    if (signature_key !== expectedSignature) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 403 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { invoiceNumber: order_id },
      include: { downloadTokens: true, ebook: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    let newStatus: "PENDING" | "PAID" | "EXPIRED" | "FAILED" = order.status;

    if (transaction_status === "capture") {
      if (fraud_status === "accept") {
        newStatus = "PAID";
      }
    } else if (transaction_status === "settlement") {
      newStatus = "PAID";
    } else if (
      transaction_status === "cancel" ||
      transaction_status === "deny"
    ) {
      newStatus = "FAILED";
    } else if (transaction_status === "expire") {
      newStatus = "EXPIRED";
    } else if (transaction_status === "pending") {
      newStatus = "PENDING";
    }

    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: newStatus,
        paymentMethod: payment_type || order.paymentMethod,
        paidAt: newStatus === "PAID" && !order.paidAt ? new Date() : order.paidAt,
      },
    });

    // Buat DownloadToken otomatis & kirim email jika status PAID dan belum punya token
    if (newStatus === "PAID" && order.downloadTokens.length === 0) {
      const token = crypto.randomBytes(24).toString("hex");
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // Berlaku 7 hari

      const downloadToken = await prisma.downloadToken.create({
        data: {
          orderId: order.id,
          token,
          maxDownloads: 3,
          expiresAt,
        },
      });

      try {
        await sendEbookEmail({
          to: order.buyerEmail,
          buyerName: order.buyerName,
          invoiceNumber: order.invoiceNumber,
          ebookTitle: order.ebook.title,
          downloadToken: downloadToken.token,
        });
      } catch (emailErr) {
        console.error("Gagal mengirim email Resend:", emailErr);
      }
    }

    return NextResponse.json({ message: "OK" });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}