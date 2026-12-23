import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    const downloadToken = await prisma.downloadToken.findUnique({
      where: { token },
      include: {
        order: {
          include: { ebook: true },
        },
      },
    });

    if (!downloadToken) {
      return NextResponse.json(
        { error: "Token unduhan tidak valid." },
        { status: 404 }
      );
    }

    if (downloadToken.order.status !== "PAID") {
      return NextResponse.json(
        { error: "Pesanan belum lunas." },
        { status: 403 }
      );
    }

    if (new Date() > downloadToken.expiresAt) {
      return NextResponse.json(
        { error: "Link unduhan sudah kedaluwarsa." },
        { status: 410 }
      );
    }

    if (downloadToken.downloadCount >= downloadToken.maxDownloads) {
      return NextResponse.json(
        { error: "Batas maksimal unduhan sudah tercapai." },
        { status: 403 }
      );
    }

    // Ambil nama file bersih (jaga-jaga jika data lama masih ada prefix storage/ebooks/)
    const fileName = downloadToken.order.ebook.filePath.replace(
      /^storage\/ebooks\//,
      ""
    );

    const { data, error } = await supabaseAdmin.storage
      .from("ebooks")
      .download(fileName);

    if (error || !data) {
      console.error("Supabase download error:", error);
      return NextResponse.json(
        { error: "File e-book tidak ditemukan di server penyimpanan." },
        { status: 404 }
      );
    }

    await prisma.downloadToken.update({
      where: { id: downloadToken.id },
      data: { downloadCount: { increment: 1 } },
    });

    const arrayBuffer = await data.arrayBuffer();
    const safeTitle = downloadToken.order.ebook.slug || "ebook";

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeTitle}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Download route error:", error);
    return NextResponse.json(
      { error: "Gagal mengunduh file e-book." },
      { status: 500 }
    );
  }
}