import Link from "next/link";
const links = ["/app","/app/ask","/admin","/audit","/data","/security","/architecture","/docs","/presentation","/pitchdeck","/prompt","/demo-user","/demo-admin"];
export function Shell({ children }: { children: React.ReactNode }) {
  return (<>
    <header className="bg-terminal text-white p-4 flex gap-4 overflow-x-auto no-bar"><Link href="/" className="sign font-bold text-xl">Onward</Link>{links.map(l=><Link key={l} href={l} className="py-1 whitespace-nowrap">{l.slice(1)}</Link>)}</header>
    <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-8">{children}</main></>);
}
