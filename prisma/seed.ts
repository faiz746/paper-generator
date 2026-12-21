import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_EMAIL || "instructor@local";
  const password = process.env.SEED_PASSWORD || "instructor123";
  const passwordHash = await bcrypt.hash(password, 10);

  const existing = await prisma.user.findUnique({ where: { email } });
  const user = existing
    ? await prisma.user.update({
        where: { email },
        data: { passwordHash, name: existing.name || "Instructor" },
      })
    : await prisma.user.create({
        data: {
          email,
          passwordHash,
          name: "Instructor",
        },
      });

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
  });
  if (!profile) {
    await prisma.profile.create({
      data: {
        userId: user.id,
        academyName: "",
        phone1: "",
        profileComplete: false,
      },
    });
  }

  console.log(`Seeded instructor: ${user.email}`);
  console.log(`Password: ${password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
