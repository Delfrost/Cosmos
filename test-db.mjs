import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function test() {
  try {
    const res = await prisma.contactSubmission.create({
      data: {
        name: 'Node Test',
        email: 'node@test.com',
        service: 'Other',
        budget: 'Not sure',
        message: 'This is a test from the script'
      }
    })
    console.log("SUCCESS:", res)
  } catch(e) {
    console.error("ERROR:", e)
  } finally {
    await prisma.$disconnect()
  }
}
test()
