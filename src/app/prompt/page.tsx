import { readFileSync } from "node:fs";
import { join } from "node:path";
export const metadata = { title: "The prompt" };
export default function Page() {
  const text = readFileSync(join(process.cwd(), "docs", "MASTER_PROMPT.md"), "utf8");
  return (<div lang="en"><h1>The prompt</h1><p className="mt-3 mb-6 max-w-prose">This is the full message that produced Onward, word for word. The page reads it from docs/MASTER_PROMPT.md in the repository.</p><pre className="whitespace-pre-wrap break-words border-l-4 border-sign bg-paper p-4 font-sans sm:p-6">{text}</pre></div>);
}
