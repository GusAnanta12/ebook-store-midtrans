import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    const updated = await prisma.ebook.update({
      where: { id },
      data: {
        title: body.title,
        author: body.author,
        category: body.category,
        price: Number(body.price),
        description: body.description,
        isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update ebook error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui e-book." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    await prisma.ebook.delete({
      where: { id },
    });

    return NextResponse.json({ message: "E-book berhasil dihapus." });
  } catch (error) {
    console.error("Delete ebook error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus e-book. Mungkin sudah ada pesanan terkait." },
      { status: 500 }
    );
  }
}