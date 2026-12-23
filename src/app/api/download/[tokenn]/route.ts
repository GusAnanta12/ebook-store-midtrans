import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";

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
        { error: "Tautan unduhan tidak valid." },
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
        { error: "Tautan unduhan sudah kedaluwarsa." },
        { status: 410 }
      );
    }

    if (downloadToken.downloadCount >= downloadToken.maxDownloads) {
      return NextResponse.json(
        { error: "Batas maksimum unduhan telah tercapai." },
        { status: 403 }
      );
    }

    const filePath = downloadToken.order.ebook.filePath;
    const safeFilename = `${downloadToken.order.ebook.slug}.pdf`;

    // Tambah jumlah unduhan sebelum mengirim file
    await prisma.downloadToken.update({
      where: { id: downloadToken.id },
      data: { downloadCount: { increment: 1 } },
    });

    // Jika filePath berupa URL lengkap (misalnya dari Supabase Storage)
    if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
      const res = await fetch(filePath);
      if (!res.ok) {
        return NextResponse.json(
          { error: "File PDF gagal diambil dari storage." },
          { status: 500 }
        );
      }

      const arrayBuffer = await res.arrayBuffer();
      return new NextResponse(arrayBuffer, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${safeFilename}"`,
        },
      });
    }

    // Jika filePath berupa path lokal di dalam folder proyek (misal: storage/ebooks/file.pdf atau public/ebooks/file.pdf)
    const absolutePath = path.isAbsolute(filePath)
      ? filePath
      : path.join(process.cwd(), filePath.replace(/^\/+/, ""));

    const fileBuffer = await fs.readFile(absolutePath);

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFilename}"`,
      },
    });
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json(
      { error: "File PDF tidak ditemukan di server." },
      { status: 404 }
    );
  }
}