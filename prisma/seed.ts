import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
function dateAfter(days: number, hour = 18) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}
const events = [
  { slug: "afterglow-sessions", title: "Afterglow Sessions", category: "Music", city: "Warsaw", venue: "Praga Centrum", address: "Szwedzka 2, Warsaw", offset: 9, hour: 20, capacity: 320, price: 8900, imageKey: "music", description: "An intimate night of electronic music, hypnotic visuals and good energy. Meet the artists changing the sound of the city, move between two stages and stay for the unexpected collaborations. Come as you are, leave with a story." },
  { slug: "build-the-future", title: "Build the Future: Tech Summit", category: "Tech", city: "Kraków", venue: "ICE Kraków", address: "Marii Konopnickiej 17, Kraków", offset: 15, hour: 10, capacity: 500, price: 14900, imageKey: "tech", description: "A full day of practical talks, hands-on demos and conversations with people building tomorrow's digital products. Meet engineers, founders and designers. Expect thoughtful sessions on AI, product development, engineering craft and the future of work." },
  { slug: "art-in-motion", title: "Art in Motion", category: "Art & Culture", city: "Wrocław", venue: "Centrum Kultury", address: "Rynek 23, Wrocław", offset: 20, hour: 16, capacity: 160, price: 4500, imageKey: "art", description: "Experience a different kind of gallery opening where light, sound and contemporary art meet. Explore immersive installations, meet independent artists and discover work that invites you to become part of the story." },
  { slug: "the-supper-club", title: "The Supper Club", category: "Food & Drink", city: "Gdańsk", venue: "The Table Studio", address: "Długa 12, Gdańsk", offset: 11, hour: 19, capacity: 40, price: 17900, imageKey: "food", description: "A communal dining experience for curious people and good conversation. Enjoy an inventive seasonal tasting menu, meet people around the table and hear the stories behind each dish from our guest chef." },
  { slug: "reset-and-recharge", title: "Reset & Recharge", category: "Wellness", city: "Poznań", venue: "Slow Space", address: "Święty Marcin 35, Poznań", offset: 23, hour: 9, capacity: 36, price: 6500, imageKey: "wellness", description: "Step away from the everyday rush and reconnect with yourself. Join guided movement, mindful breathing and a gentle sound bath in a welcoming space. No previous experience is needed, just an open mind." },
  { slug: "founders-unfiltered", title: "Founders, Unfiltered", category: "Business", city: "Warsaw", venue: "Campus Warsaw", address: "Ząbkowska 27, Warsaw", offset: 17, hour: 17, capacity: 120, price: 0, imageKey: "business", description: "Real stories from founders who have made the mistakes, pivoted and started again. No polished pitches, just honest conversations about building something that matters. Stay afterward for a relaxed community mixer." },
  { slug: "creative-mornings", title: "Creative Mornings", category: "Community", city: "Białystok", venue: "Hub Kreatywny", address: "Lipowa 14, Białystok", offset: 28, hour: 10, capacity: 85, price: 0, imageKey: "community", description: "A casual gathering for makers, thinkers and anyone who likes to create. Start with coffee, listen to short lightning talks and leave with fresh ideas, new connections and perhaps a future collaborator." },
  { slug: "midnight-frequency", title: "Midnight Frequency", category: "Music", city: "Katowice", venue: "Fabryka Porcelany", address: "Porcelanowa 23, Katowice", offset: 32, hour: 21, capacity: 270, price: 11000, imageKey: "nightlife", description: "An unforgettable late-night journey through house, disco and everything in between. Dance to a lineup of emerging selectors, discover beautiful warehouse spaces and celebrate the magic of underground music." },
  { slug: "design-after-hours", title: "Design After Hours", category: "Art & Culture", city: "Warsaw", venue: "Studio NÓW", address: "Mokotowska 8, Warsaw", offset: 37, hour: 18, capacity: 90, price: 5500, imageKey: "art", description: "A creative evening bringing designers, illustrators and visual storytellers together. Discover inspiring portfolios, join a live design challenge and exchange ideas with people from different disciplines." },
  { slug: "table-talks", title: "Table Talks & Tasting", category: "Food & Drink", city: "Kraków", venue: "Kitchen Stories", address: "Józefa 15, Kraków", offset: 43, hour: 18, capacity: 45, price: 13900, imageKey: "food", description: "Great food makes great conversations. Explore a guided tasting of local ingredients, learn directly from small producers and enjoy a relaxed evening in a friendly setting for food lovers." },
  { slug: "frontend-friday", title: "Frontend Friday", category: "Tech", city: "Poznań", venue: "Codeworks Hub", address: "Półwiejska 16, Poznań", offset: 49, hour: 17, capacity: 100, price: 0, imageKey: "tech", description: "A community evening for frontend developers and curious builders. Expect short practical demos on accessibility, modern React, performance and design systems, plus plenty of time to meet other developers." },
  { slug: "morning-flow", title: "Morning Flow Festival", category: "Wellness", city: "Gdańsk", venue: "Ocean Studio", address: "Jelitkowska 10, Gdańsk", offset: 56, hour: 9, capacity: 70, price: 7500, imageKey: "wellness", description: "A feel-good morning of yoga, slow movement and intentional living by the coast. Enjoy thoughtful workshops, warm drinks and a supportive atmosphere built around taking care of yourself and others." },
];

async function main() {
  const hash = await bcrypt.hash(crypto.randomUUID() + crypto.randomUUID(), 12);
  const host = await prisma.user.upsert({
    where: { email: "demo.organizer@gatherly.dev" },
    update: { role: "ORGANIZER", isDemo: true },
    create: { name: "Alex Morgan", email: "demo.organizer@gatherly.dev", role: "ORGANIZER", isDemo: true, passwordHash: hash },
  });
  const guest = await prisma.user.upsert({
    where: { email: "demo.attendee@gatherly.dev" },
    update: { role: "ATTENDEE", isDemo: true },
    create: { name: "Jamie Parker", email: "demo.attendee@gatherly.dev", role: "ATTENDEE", isDemo: true, passwordHash: hash },
  });
  for (const item of events) {
    const start = dateAfter(item.offset, item.hour);
    const end = new Date(start.getTime() + (item.category === "Tech" ? 7 : 3) * 3600_000);
    const current = await prisma.event.findUnique({ where: { slug: item.slug } });
    if (!current) {
      await prisma.event.create({ data: {
        slug: item.slug, title: item.title, category: item.category, city: item.city,
        venue: item.venue, address: item.address, startsAt: start, endsAt: end,
        capacity: item.capacity, availableSeats: item.capacity, priceCents: item.price,
        imageKey: item.imageKey, description: item.description, status: "PUBLISHED",
        organizerId: host.id,
      } });
    }
  }
  const existing = await prisma.booking.count({ where: { userId: guest.id } });
  if (existing === 0) {
    for (const slug of ["afterglow-sessions", "build-the-future"]) {
      const event = await prisma.event.findUnique({ where: { slug } });
      if (!event) continue;
      await prisma.$transaction([
        prisma.event.update({ where: { id: event.id }, data: { availableSeats: { decrement: 2 } } }),
        prisma.booking.create({ data: { userId: guest.id, eventId: event.id, quantity: 2, totalCents: 2 * event.priceCents } }),
      ]);
    }
  }
  console.log(`Seeded ${events.length} events and two one-click demo accounts.`);
}
main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());
