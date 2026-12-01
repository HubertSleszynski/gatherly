import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import EventEditor from "@/components/EventEditor";
export const dynamic="force-dynamic";
export default async function EditEventPage({params}:{params:Promise<{id:string}>}){
 const user=await getUser();if(!user||user.role!=="ORGANIZER")redirect("/organizer");
 const {id}=await params;const event=await prisma.event.findUnique({where:{id}});
 if(!event||event.organizerId!==user.id)notFound();
 return <div className="page-bg"><div className="container editor-page"><Link href="/organizer" className="back-link"><ArrowLeft size={17}/> Back to dashboard</Link><div className="eyebrow"><span className="eyebrow-dot"/> MAKE IT EVEN BETTER</div><h1>Edit your <em>event.</em></h1><p className="editor-page-subtitle">Update the details and keep your audience in the loop.</p><EventEditor event={{id:event.id,title:event.title,description:event.description,category:event.category,city:event.city,venue:event.venue,address:event.address,startsAt:event.startsAt.toISOString(),endsAt:event.endsAt.toISOString(),capacity:event.capacity,availableSeats:event.availableSeats,priceCents:event.priceCents,imageKey:event.imageKey,status:event.status}}/></div></div>;
}
