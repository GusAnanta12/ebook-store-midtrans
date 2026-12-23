import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { snap } from "@/lib/midtrans";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const ebookId = body.ebookId;
    const buyerName = body.buyerName || body.customerName;
    const buyerEmail = body.buyerEmail || body.customerEmail;

    if (!ebookId || !buyerName || !buyerEmail) {
      return NextResponse.json(
        { error: "Nama, email, dan e-book wajib diisi." },
        { status: 400 }
      );
    }

    const ebook = await prisma.ebook.findUnique({
      where: { id: ebookId, isActive: true },
    });

    if (!ebook) {
      return NextResponse.json(
        { error: "E-book tidak ditemukan." },
        { status: 404 }
      );
    }

    const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const parameter = {
      transaction_details: {
        order_id: invoiceNumber,
        gross_amount: ebook.price,
      },
      item_details: [
        {
          id: ebook.id,
          price: ebook.price,
          quantity: 1,
          name: ebook.title.slice(0, 50),
        },
      ],
      customer_details: {
        first_name: buyerName,
        email: buyerEmail,
      },
    };

    const transaction = await snap.createTransaction(parameter);

    const order = await prisma.order.create({
      data: {
        invoiceNumber,
        ebookId: ebook.id,
        buyerName,
        buyerEmail,
        amount: ebook.price,
        status: "PENDING",
        snapToken: transaction.token,
      },
    });

    return NextResponse.json({
      invoiceNumber: order.invoiceNumber,
      snapToken: transaction.token,
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Gagal membuat transaksi pembayaran." },
      { status: 500 }
    );
  }
}