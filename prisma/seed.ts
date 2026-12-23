import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const ebooks = [
    {
      title: "Arsitektur Next.js Modern",
      slug: "arsitektur-nextjs-modern",
      author: "Raka Pratama",
      category: "Teknologi",
      description:
        "Panduan praktis membangun aplikasi web cepat dan terstruktur menggunakan App Router, Server Components, serta integrasi database modern. Dilengkapi studi kasus nyata dari nol hingga deploy ke production.",
      price: 79000,
      pageCount: 164,
      coverUrl:
        "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80",
      filePath: "ebooks/arsitektur-nextjs-modern.pdf",
      isActive: true,
    },
    {
      title: "Tipografi untuk Antarmuka Digital",
      slug: "tipografi-untuk-antarmuka-digital",
      author: "Nadia Larasati",
      category: "Desain",
      description:
        "Pelajari cara memadukan font serif dan sans-serif, mengatur hierarki visual, serta menciptakan ritme baca yang nyaman di layar ponsel maupun desktop dengan pendekatan editorial.",
      price: 65000,
      pageCount: 118,
      coverUrl:
        "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80",
      filePath: "ebooks/tipografi-untuk-antarmuka-digital.pdf",
      isActive: true,
    },
    {
      title: "Catatan Kecil Keuangan Kreator",
      slug: "catatan-kecil-keuangan-kreator",
      author: "Bima Saputra",
      category: "Bisnis",
      description:
        "Kerangka sederhana mengelola pemasukan tidak tetap, memisahkan dana proyek, dan menetapkan harga produk digital secara masuk akal untuk pekerja kreatif dan developer independen.",
      price: 55000,
      pageCount: 96,
      coverUrl:
        "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=800&q=80",
      filePath: "ebooks/catatan-kecil-keuangan-kreator.pdf",
      isActive: true,
    },
  ];

  for (const ebook of ebooks) {
    await prisma.ebook.upsert({
      where: { slug: ebook.slug },
      update: ebook,
      create: ebook,
    });
  }

  console.log(`Berhasil menambahkan ${ebooks.length} e-book contoh.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });