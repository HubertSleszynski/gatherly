import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getUser } from "@/lib/auth";
import EventEditor from "@/components/EventEditor";
export default async function CreateEventPage(){
 const user=await getUser();if(!user||user.role!=="ORGANIZER")redirect("/organizer");
 return <div className="page-bg"><div className="container editor-page"><Link href="/organizer" className="back-link"><ArrowLeft size={17}/> Back to dashboard</Link><div className="eyebrow"><span className="eyebrow-dot"/> MAKE IT HAPPEN</div><h1>Create an <em>event.</em></h1><p className="editor-page-subtitle">Every great event begins with an idea. Let's bring yours to life.</p><EventEditor/></div></div>;
}
