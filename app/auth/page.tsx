import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";
import EventVisual from "@/components/EventVisual";
import { ArrowUpRight } from "lucide-react";
export const metadata:Metadata={title:"Join Gatherly"};
export default async function AuthPage({searchParams}:{searchParams:Promise<{mode?:string;next?:string}>}){
 const user=await getUser();const p=await searchParams;
 const destination=p.next?.startsWith("/")&&!p.next.startsWith("//")&&!p.next.includes("\\")?p.next:"/events";
 if(user)redirect(destination);
 return <div className="auth-page"><div className="container auth-layout"><AuthForm initialMode={p.mode==="register"?"register":"login"} returnTo={destination}/><div className="auth-media"><EventVisual imageKey="community" className="auth-media-img"/><div className="auth-media-gradient"/><div className="auth-media-content"><span className="auth-art-stamp">✳</span><span className="auth-art-eyebrow">LESS SCROLLING. MORE LIVING.</span><h2>Find your people.<br/><em>Make memories.</em></h2><p>Good things happen when we get together.</p><span className="auth-art-arrow"><ArrowUpRight size={23}/></span></div></div></div></div>;
}
