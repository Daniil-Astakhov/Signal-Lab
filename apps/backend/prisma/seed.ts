import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.scenarioRun.count();
  if (existing > 0) {
    console.log(`Seed skipped: ${existing} scenario runs already exist.`);
    return;
  }

  await prisma.scenarioRun.createMany({
    data: [
      {
        type: "success",
        name: "seeded success",
        status: "completed",
        duration: 42,
      },
      {
        type: "validation_error",
        name: "seeded bad input",
        status: "failed",
        error: "invalid payload",
      },
    ],
  });
  console.log("Seed created 2 scenario runs.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
