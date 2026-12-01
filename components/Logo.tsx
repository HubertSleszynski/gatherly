import Link from "next/link";
export default function Logo({ light = false }: { light?: boolean }) {
  return <Link className={`logo ${light ? "logo-light" : ""}`} href="/" aria-label="Gatherly home">
    <span className="logo-mark" aria-hidden="true">✳</span><span>gatherly<span className="logo-period">.</span></span>
  </Link>;
}
