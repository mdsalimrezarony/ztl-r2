# Onward

The arrivals board for a new life. Onward shows immigrants the one step that unlocks the most others, across law, work, housing, English and papers, and gets a real person to approve it.

- Live demo: https://ztl-r2.vercel.app
- Start here: `/app/ask?try=1`, then `/admin`
- Docs, research and limits: `/docs`

This is a competition demo. People and services are fictional, the AI is a set of fixed rules ("Simulated AI"), and all data stays in the browser.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # store and agent checks
npm run build
```

Code map: `src/lib/agents.ts` (four agents), `src/lib/engine.ts` (all state changes), `src/lib/board.ts` (next-step logic), `src/lib/kb.ts` (30 records), `src/components` (screens).
