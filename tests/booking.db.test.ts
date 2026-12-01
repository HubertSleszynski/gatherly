/**
 * Integration tests need an isolated PostgreSQL DB, explicitly supplied via
 * TEST_DATABASE_URL. Never run them against a live or production database.
 * Usage: TEST_DATABASE_URL=postgresql://.../gatherly_test npm run test:db
 */
import test from "node:test";
import assert from "node:assert/strict";
const url = process.env.TEST_DATABASE_URL;
const isIsolated = Boolean(url && /\/[^/?]*test(?:[?]|$)/i.test(url));

test("atomic reservation: concurrent requests cannot oversell the final seat", { skip: !isIsolated }, async () => {
  // Dynamic import after configuring test DB, before PrismaClient is instantiated.
  process.env.DATABASE_URL = url!;
  process.env.DIRECT_URL = url!;
  const { prisma } = await import("../lib/prisma");
  const { reserveSeats, cancelBooking } = await import("../lib/booking");
  const id = crypto.randomUUID();
  const user = await prisma.user.create({data:{name:"Integration Tester",email:`test-${id}@example.invalid`,passwordHash:"not-an-authenticated-user"}});
  const organizer = await prisma.user.create({data:{name:"Integration Host",email:`host-${id}@example.invalid`,passwordHash:"not-an-authenticated-user",role:"ORGANIZER"}});
  const event = await prisma.event.create({data:{slug:`concurrency-${id}`,title:"Last Seat Test Event",description:"Test event created by automated database integration tests.",category:"Tech",city:"Warsaw",venue:"Test Venue",address:"Test Street, Warsaw",startsAt:new Date(Date.now()+86400000),endsAt:new Date(Date.now()+90000000),capacity:1,availableSeats:1,priceCents:1500,imageKey:"tech",status:"PUBLISHED",organizerId:organizer.id}});
  try {
    const attempts = await Promise.allSettled([reserveSeats(user.id,event.id,1),reserveSeats(user.id,event.id,1)]);
    assert.equal(attempts.filter(x=>x.status==="fulfilled").length,1);
    assert.equal(attempts.filter(x=>x.status==="rejected").length,1);
    const state=await prisma.event.findUniqueOrThrow({where:{id:event.id}});
    assert.equal(state.availableSeats,0);
    const bookings=await prisma.booking.findMany({where:{eventId:event.id}});
    assert.equal(bookings.length,1);
    const cancellations=await Promise.allSettled([cancelBooking(user.id,bookings[0].id),cancelBooking(user.id,bookings[0].id)]);
    assert.equal(cancellations.filter(x=>x.status==="fulfilled").length,1);
    assert.equal((await prisma.event.findUniqueOrThrow({where:{id:event.id}})).availableSeats,1);
  } finally {
    await prisma.booking.deleteMany({where:{eventId:event.id}});
    await prisma.event.delete({where:{id:event.id}});
    await prisma.user.delete({where:{id:user.id}});
    await prisma.user.delete({where:{id:organizer.id}});
    await prisma.$disconnect();
  }
});
