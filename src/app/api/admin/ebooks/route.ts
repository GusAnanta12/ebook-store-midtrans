import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function GET() {
  try {
    const ebooks = await prisma.ebook.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(ebooks);
  } catch (error) {
    console.error("GET ebooks error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data e-book." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();

    const title = String(formData.get("title") || "").trim();
    const author = String(formData.get("author") || "").trim();
    const category = String(formData.get("category") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const price = Number(formData.get("price") || 0);
    const pageCount = Number(formData.get("pageCount") || 0);
    const language = String(
      formData.get("language") || "Bahasa Indonesia"
    ).trim();
    const highlightsRaw = String(formData.get("highlights") || "").trim();

    const coverFile = formData.get("cover") as File | null;
    const pdfFile = formData.get("pdf") as File | null;

    if (!title || !author || !category || !description || price <= 0) {
      return NextResponse.json(
        { error: "Judul, penulis, kategori, deskripsi, dan harga wajib diisi." },
        { status: 400 }
      );
    }

    if (!coverFile || !pdfFile) {
      return NextResponse.json(
        { error: "File cover (gambar) dan file e-book (PDF) wajib diunggah." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(title);
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    // 1. Simpan file cover ke public/covers/
    const coversDir = path.join(process.cwd(), "public", "covers");
    await fs.mkdir(coversDir, { recursive: true });
    const coverExt = path.extname(coverFile.name) || ".jpg";
    const coverFileName = `${slug}${coverExt}`;
    const coverBytes = Buffer.from(await coverFile.arrayBuffer());
    await fs.writeFile(path.join(coversDir, coverFileName), coverBytes);
    const coverUrl = `/covers/${coverFileName}`;

    // 2. Simpan file PDF asli ke storage/ebooks/ (privat, hanya bisa diunduh via token)
    const ebooksDir = path.join(process.cwd(), "storage", "ebooks");
    await fs.mkdir(ebooksDir, { recursive: true });
    const pdfFileName = `${slug}.pdf`;
    const pdfBytes = Buffer.from(await pdfFile.arrayBuffer());
    await fs.writeFile(path.join(ebooksDir, pdfFileName), pdfBytes);
    const filePath = `storage/ebooks/${pdfFileName}`;

    const highlights = highlightsRaw
      ? highlightsRaw
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

    const ebook = await prisma.ebook.create({
      data: {
        title,
        slug,
        description,
        price,
        coverUrl,
        filePath,
        author,
        pageCount: pageCount > 0 ? pageCount : 100,
        language,
        category,
        highlights,
        isActive: true,
      },
    });

    return NextResponse.json(ebook, { status: 201 });
  } catch (error) {
    console.error("Create ebook error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan e-book baru." },
      { status: 500 }
    );
  }
}