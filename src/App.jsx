import React, { useState, useRef, useEffect } from "react";

// ── Design tokens ───────────────────────────────────────────────
// Theme: an excavation. You dig down through the request until you
// strike the real problem (gold / bedrock), then climb back up to a
// solution. Slate + ink for the descent, gold for the insight,
// sage for the ascent to a decision.

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

* { box-sizing: border-box; }

.pf-root {
  --ink: #0F1317;
  --slate-1: #161B21;
  --slate-2: #1E252D;
  --slate-3: #262F39;
  --line: #2C353F;
  --text: #E9ECEF;
  --muted: #97A0AB;
  --faint: #626C78;
  --gold: #E3A94B;
  --gold-soft: rgba(227,169,75,0.13);
  --sage: #86BBA0;
  --sage-soft: rgba(134,187,160,0.13);
  --red: #D98A72;

  font-family: 'IBM Plex Sans', system-ui, sans-serif;
  color: var(--text);
  background: var(--ink);
  min-height: 100vh;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}

.pf-wrap {
  display: grid;
  grid-template-columns: 220px 1fr;
  max-width: 1040px;
  margin: 0 auto;
  min-height: 100vh;
}

/* ── Spine (the depth gauge) ── */
.pf-spine {
  border-right: 1px solid var(--line);
  padding: 34px 22px;
  position: sticky;
  top: 0;
  align-self: start;
  height: 100vh;
}
.pf-brand {
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 700;
  font-size: 17px;
  letter-spacing: -0.02em;
  margin-bottom: 4px;
}
.pf-brand .dot { color: var(--gold); }
.pf-tag {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 10.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--faint);
  margin-bottom: 34px;
}
.pf-node {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 3px 0;
  position: relative;
  cursor: pointer;
}
.pf-node .rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  align-self: stretch;
}
.pf-dot {
  width: 11px; height: 11px;
  border-radius: 50%;
  border: 1.5px solid var(--line);
  background: var(--ink);
  flex-shrink: 0;
  margin-top: 5px;
  transition: all .3s ease;
}
.pf-line {
  width: 1.5px;
  flex: 1;
  min-height: 20px;
  background: var(--line);
  transition: background .3s ease;
}
.pf-node.done .pf-dot { background: var(--sage); border-color: var(--sage); }
.pf-node.done .pf-line { background: var(--sage); }
.pf-node.active .pf-dot { border-color: var(--gold); background: var(--gold); box-shadow: 0 0 0 4px var(--gold-soft); }
.pf-node.bedrock.active .pf-dot { animation: pulse 2s infinite; }
@keyframes pulse { 0%,100%{box-shadow:0 0 0 4px var(--gold-soft);} 50%{box-shadow:0 0 0 7px var(--gold-soft);} }
.pf-node .meta { padding-bottom: 14px; }
.pf-node .n {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 9.5px;
  color: var(--faint);
  letter-spacing: .06em;
}
.pf-node .lbl {
  font-size: 13px;
  color: var(--muted);
  font-weight: 500;
  transition: color .2s;
}
.pf-node.active .lbl { color: var(--text); }
.pf-node.done .lbl { color: var(--muted); }
.pf-node .sub { font-size: 10.5px; color: var(--faint); }

/* ── Main panel ── */
.pf-main { padding: 46px 52px 90px; max-width: 720px; }
.pf-eyebrow {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--gold);
  margin-bottom: 14px;
  display: flex; align-items: center; gap: 9px;
}
.pf-eyebrow.sage { color: var(--sage); }
.pf-eyebrow::after { content:''; height:1px; flex:1; background: var(--line); }
.pf-h1 {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 30px;
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.12;
  margin: 0 0 12px;
}
.pf-lede { color: var(--muted); font-size: 15px; margin: 0 0 28px; max-width: 52ch; }

.pf-label { font-size: 12.5px; color: var(--muted); margin: 0 0 8px; font-weight: 500; }

textarea.pf-input, input.pf-input {
  width: 100%;
  background: var(--slate-1);
  border: 1px solid var(--line);
  border-radius: 10px;
  color: var(--text);
  font-family: inherit;
  font-size: 15px;
  padding: 14px 16px;
  resize: vertical;
  outline: none;
  transition: border-color .2s, box-shadow .2s;
  line-height: 1.5;
}
textarea.pf-input:focus, input.pf-input:focus {
  border-color: var(--gold);
  box-shadow: 0 0 0 3px var(--gold-soft);
}

.pf-btn {
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 600;
  font-size: 14px;
  border: none;
  border-radius: 9px;
  padding: 11px 20px;
  cursor: pointer;
  transition: transform .12s, background .2s, opacity .2s;
  display: inline-flex; align-items: center; gap: 8px;
}
.pf-btn:active { transform: translateY(1px); }
.pf-btn:disabled { opacity: .45; cursor: not-allowed; }
.pf-btn.primary { background: var(--gold); color: #241a08; }
.pf-btn.primary:hover:not(:disabled) { background: #eab85f; }
.pf-btn.sage { background: var(--sage); color: #10231a; }
.pf-btn.sage:hover:not(:disabled) { background: #97c9ae; }
.pf-btn.ghost { background: var(--slate-2); color: var(--text); border: 1px solid var(--line); }
.pf-btn.ghost:hover:not(:disabled) { background: var(--slate-3); }
.pf-btn.link { background: none; color: var(--faint); padding: 11px 4px; }
.pf-btn.link:hover { color: var(--muted); }

.pf-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-top: 22px; }

/* dig transcript */
.pf-strata { margin: 6px 0 24px; }
.pf-qa {
  border-left: 2px solid var(--line);
  padding: 2px 0 16px 18px;
  margin-left: 4px;
  position: relative;
}
.pf-qa::before {
  content: ''; position: absolute; left: -5px; top: 6px;
  width: 8px; height: 8px; border-radius: 50%; background: var(--slate-3);
}
.pf-qa .q { font-size: 13px; color: var(--gold); font-weight: 500; margin-bottom: 4px; }
.pf-qa .a { font-size: 14.5px; color: var(--text); }
.pf-qa .kind {
  font-family: 'IBM Plex Mono', monospace; font-size: 9.5px;
  color: var(--faint); text-transform: uppercase; letter-spacing: .1em; margin-left: 7px;
}

.pf-question-card {
  background: var(--slate-1);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 22px 22px 20px;
  margin-bottom: 16px;
}
.pf-question-card .qtext {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 20px; font-weight: 500; letter-spacing: -0.015em;
  margin-bottom: 16px; line-height: 1.3;
}

.pf-loading { color: var(--faint); font-size: 13px; display: flex; align-items: center; gap: 9px; padding: 8px 0; }
.pf-spinner { width: 13px; height: 13px; border: 2px solid var(--line); border-top-color: var(--gold); border-radius: 50%; animation: spin .7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* frame check */
.pf-verdict {
  border-radius: 10px; padding: 14px 16px; margin-top: 16px; font-size: 14px;
  display: flex; gap: 11px; align-items: flex-start;
}
.pf-verdict.bad { background: rgba(217,138,114,0.1); border: 1px solid rgba(217,138,114,0.3); }
.pf-verdict.good { background: var(--sage-soft); border: 1px solid rgba(134,187,160,0.32); }
.pf-verdict .ico { font-size: 15px; margin-top: 1px; }
.pf-verdict .body { flex: 1; }
.pf-verdict .head { font-weight: 600; margin-bottom: 3px; font-family: 'Space Grotesk', sans-serif; }
.pf-chipword {
  display: inline-block; background: rgba(217,138,114,0.16); color: var(--red);
  padding: 1px 8px; border-radius: 5px; font-size: 12.5px; margin: 3px 4px 0 0;
  font-family: 'IBM Plex Mono', monospace;
}

/* solutions */
.pf-sol {
  background: var(--slate-1); border: 1px solid var(--line);
  border-radius: 11px; padding: 16px 16px 14px; margin-bottom: 12px;
  transition: border-color .2s;
}
.pf-sol.chosen { border-color: var(--sage); box-shadow: 0 0 0 3px var(--sage-soft); }
.pf-sol .stitle {
  font-family: 'Space Grotesk', sans-serif; font-weight: 600; font-size: 15.5px;
  margin-bottom: 4px; background:none; border:none; color:var(--text); width:100%; padding:0; outline:none;
}
.pf-sol .ssketch { font-size: 13.5px; color: var(--muted); background:none; border:none; color:var(--muted); width:100%; padding:0; outline:none; resize:vertical; font-family:inherit; line-height:1.5; }
.pf-sol-head { display:flex; justify-content:space-between; align-items:center; gap:10px; }
.pf-del { background:none; border:none; color:var(--faint); cursor:pointer; font-size:16px; line-height:1; padding:2px 6px; border-radius:6px; }
.pf-del:hover { color: var(--red); background: rgba(217,138,114,0.1); }

.pf-scale { display:flex; gap:6px; margin-top:12px; align-items:center; flex-wrap:wrap; }
.pf-scale .cap { font-family:'IBM Plex Mono',monospace; font-size:10px; letter-spacing:.08em; text-transform:uppercase; color:var(--faint); width:52px; }
.pf-seg { display:flex; border:1px solid var(--line); border-radius:7px; overflow:hidden; }
.pf-seg button {
  background: var(--slate-2); border:none; color:var(--muted); font-size:12px; padding:5px 12px; cursor:pointer;
  font-family:inherit; border-right:1px solid var(--line);
}
.pf-seg button:last-child { border-right:none; }
.pf-seg button.on.gold { background: var(--gold); color:#241a08; }
.pf-seg button.on.sage { background: var(--sage); color:#10231a; }

/* matrix */
.pf-matrix {
  position: relative; aspect-ratio: 1; max-width: 380px; margin: 20px 0 8px;
  border-left: 1.5px solid var(--line); border-bottom: 1.5px solid var(--line);
  border-radius: 2px;
}
.pf-matrix .axline { position:absolute; background: var(--line); }
.pf-matrix .vmid { left:50%; top:0; bottom:0; width:1px; background:repeating-linear-gradient(var(--line),var(--line) 3px,transparent 3px,transparent 7px); }
.pf-matrix .hmid { top:50%; left:0; right:0; height:1px; background:repeating-linear-gradient(90deg,var(--line),var(--line) 3px,transparent 3px,transparent 7px); }
.pf-quad {
  position:absolute; font-family:'IBM Plex Mono',monospace; font-size:9.5px; letter-spacing:.08em;
  text-transform:uppercase; color:var(--faint);
}
.pf-quad.tl { top:8px; left:8px; }
.pf-quad.win { top:8px; right:8px; color:var(--sage); }
.pf-quad.bl { bottom:8px; left:8px; }
.pf-quad.br { bottom:8px; right:8px; }
.pf-axlabel { font-family:'IBM Plex Mono',monospace; font-size:10px; letter-spacing:.08em; text-transform:uppercase; color:var(--faint); }
.pf-plot {
  position:absolute; transform:translate(-50%,50%);
  width:auto; max-width:120px;
}
.pf-plot .pin {
  width:14px; height:14px; border-radius:50%; background:var(--slate-3); border:2px solid var(--muted);
  margin:0 auto 4px; transition: all .3s;
}
.pf-plot.win .pin { background: var(--sage); border-color: var(--sage); box-shadow:0 0 0 5px var(--sage-soft); }
.pf-plot .pl { font-size:10.5px; color:var(--muted); text-align:center; line-height:1.2; }
.pf-plot.win .pl { color: var(--sage); font-weight:600; }

/* brief */
.pf-brief { background: var(--slate-1); border:1px solid var(--line); border-radius:12px; padding:26px 28px; }
.pf-brief h3 { font-family:'IBM Plex Mono',monospace; font-size:10.5px; letter-spacing:.12em; text-transform:uppercase; color:var(--gold); margin:0 0 6px; }
.pf-brief h3.sage { color: var(--sage); }
.pf-brief .field { margin-bottom: 20px; }
.pf-brief .val { font-size: 15px; line-height:1.5; }
.pf-brief .val.big { font-family:'Space Grotesk',sans-serif; font-size:18px; font-weight:500; letter-spacing:-0.01em; }
.pf-hint { font-size:12px; color:var(--faint); margin-top:6px; }

@media (max-width: 760px) {
  .pf-wrap { grid-template-columns: 1fr; }
  .pf-spine { position:static; height:auto; border-right:none; border-bottom:1px solid var(--line); padding:22px 20px; display:flex; flex-wrap:wrap; gap:14px 18px; align-items:center; }
  .pf-spine .pf-brand-wrap { width:100%; }
  .pf-tag { margin-bottom:0; }
  .pf-node { padding:0; }
  .pf-node .rail { display:none; }
  .pf-node .meta { padding-bottom:0; }
  .pf-node .n { display:none; }
  .pf-node .sub { display:none; }
  .pf-node.active .lbl { color: var(--gold); }
  .pf-node.done .lbl { color: var(--sage); }
  .pf-main { padding: 30px 22px 70px; }
  .pf-h1 { font-size: 25px; }
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
`;

const STAGES = [
  { key: "ask",   n: "01", lbl: "The ask",      sub: "what landed on you" },
  { key: "dig",   n: "02", lbl: "Dig down",     sub: "why · who · when" },
  { key: "frame", n: "03", lbl: "Real problem", sub: "no solution inside", bedrock: true },
  { key: "sol",   n: "04", lbl: "Solutions",    sub: "a few, different" },
  { key: "pick",  n: "05", lbl: "Pick one",     sub: "impact vs effort" },
  { key: "brief", n: "06", lbl: "The brief",    sub: "ready to build" },
];

// ── Claude API helper ───────────────────────────────────────────
async function callClaude(system, userText) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      system,
      messages: [{ role: "user", content: userText }],
    }),
  });
  const data = await res.json();
  const text = (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");
  return text;
}
function parseJSON(text) {
  const clean = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  return JSON.parse(clean);
}

export default function ProblemFinder() {
  const [stage, setStage] = useState("ask");
  const [ask, setAsk] = useState("");

  const [dig, setDig] = useState([]);            // [{q, kind, a}]
  const [question, setQuestion] = useState(null);
  const [qKind, setQKind] = useState("");
  const [answer, setAnswer] = useState("");
  const [digBusy, setDigBusy] = useState(false);
  const [bedrockHint, setBedrockHint] = useState(false);

  const [problem, setProblem] = useState("");
  const [verdict, setVerdict] = useState(null);
  const [frameBusy, setFrameBusy] = useState(false);

  const [solutions, setSolutions] = useState([]);
  const [solBusy, setSolBusy] = useState(false);
  const [chosen, setChosen] = useState(null);
  const [howKnow, setHowKnow] = useState("");
  const [copied, setCopied] = useState(false);

  const stageIdx = STAGES.findIndex((s) => s.key === stage);
  const digText = dig.map((d, i) => `Q${i + 1} (${d.kind}): ${d.q}\nA: ${d.a}`).join("\n");

  const goto = (k) => { setStage(k); window.scrollTo({ top: 0, behavior: "smooth" }); };

  // ── Dig: fetch next question ──
  async function nextQuestion(history) {
    setDigBusy(true);
    setBedrockHint(false);
    try {
      const sys = `You are a Socratic questioning coach for a product designer trying to find the REAL problem behind a request. Ask ONE short question at a time that peels back a layer. Favor "why does that matter?", "who exactly, and when?", and "what do they do today when they hit this?". Push from solution toward problem, from vague to specific, from feature toward human need. You have reached bedrock when the answer is about a real person's situation, struggle, or the progress they're trying to make — NOT about the product or a feature.
Return ONLY JSON: {"question": string, "kind": "why"|"who/when"|"today"|"other", "atBedrock": boolean}. If atBedrock is true, still include a final reflective question they could answer, but the app will let them stop.`;
      const usr = `Original request: "${ask}"\n\nConversation so far:\n${history.map((d,i)=>`Q${i+1} (${d.kind}): ${d.q}\nA: ${d.a}`).join("\n") || "(none yet)"}\n\nGive the next single question.`;
      const out = parseJSON(await callClaude(sys, usr));
      setQuestion(out.question);
      setQKind(out.kind || "why");
      setBedrockHint(!!out.atBedrock);
    } catch (e) {
      // graceful fallback: rotate through the core questions
      const fallbacks = [
        { q: "Why does that matter to the person?", kind: "why" },
        { q: "Who exactly hits this, and in what moment?", kind: "who/when" },
        { q: "What do they do today when they run into it?", kind: "today" },
        { q: "And why is that a problem for them?", kind: "why" },
      ];
      const f = fallbacks[history.length % fallbacks.length];
      setQuestion(f.q); setQKind(f.kind); setBedrockHint(history.length >= 3);
    }
    setDigBusy(false);
  }

  function startDig() {
    goto("dig");
    if (dig.length === 0 && !question) nextQuestion([]);
  }
  function submitAnswer() {
    if (!answer.trim()) return;
    const entry = { q: question, kind: qKind, a: answer.trim() };
    const nh = [...dig, entry];
    setDig(nh); setAnswer(""); setQuestion(null);
    nextQuestion(nh);
  }

  // ── Frame: synthesize a solution-free statement ──
  async function draftProblem() {
    setFrameBusy(true); setVerdict(null);
    try {
      const sys = `Write the real problem as ONE sentence containing NO solution — no feature, no UI element, no "add/build/make X". Shape: [specific person] + [situation/moment] + [what goes wrong / what they can't do]. Plain, concrete, human. Return ONLY the sentence, no quotes, no preamble.`;
      const out = await callClaude(sys, `Request: "${ask}"\n\nDig:\n${digText}`);
      setProblem(out.trim().replace(/^["']|["']$/g, ""));
    } catch (e) { /* leave blank for manual */ }
    setFrameBusy(false);
  }
  async function checkProblem() {
    if (!problem.trim()) return;
    setFrameBusy(true);
    try {
      const sys = `Check if a problem statement smuggles in a solution. A smuggled solution = it names a feature/mechanism/UI (button, filter, page, dashboard, notification, "add X", "let them Y"). A clean statement only describes a person, their situation, and what's going wrong.
Return ONLY JSON: {"hasSolution": boolean, "words": string[], "feedback": string (one sentence, warm, plain), "rewrite": string (a clean solution-free version, or "" if already clean)}.`;
      const out = parseJSON(await callClaude(sys, `Statement: "${problem}"`));
      setVerdict(out);
    } catch (e) {
      setVerdict({ hasSolution:false, words:[], feedback:"Couldn't reach the checker — trust your gut: does your sentence name a feature? If not, you're good.", rewrite:"" });
    }
    setFrameBusy(false);
  }

  // ── Solutions ──
  async function suggestSolutions() {
    setSolBusy(true);
    try {
      const sys = `Given a solution-free problem statement, propose exactly 3 GENUINELY DIFFERENT approaches (different shapes, not variations). Each: a short title (2-5 words) and a one-sentence sketch. Return ONLY JSON: [{"title":string,"sketch":string}, ...].`;
      const out = parseJSON(await callClaude(sys, `Problem: "${problem}"`));
      const mapped = out.slice(0,3).map((s,i)=>({ id: Date.now()+i, title:s.title, sketch:s.sketch, impact:null, effort:null }));
      setSolutions((prev)=>[...prev, ...mapped]);
    } catch (e) {
      addSolution();
    }
    setSolBusy(false);
  }
  function addSolution() {
    setSolutions((p)=>[...p, { id: Date.now(), title:"", sketch:"", impact:null, effort:null }]);
  }
  function updateSol(id, patch) { setSolutions((p)=>p.map((s)=>s.id===id?{...s,...patch}:s)); }
  function delSol(id) { setSolutions((p)=>p.filter((s)=>s.id!==id)); if (chosen===id) setChosen(null); }

  const chosenSol = solutions.find((s)=>s.id===chosen);
  const scoreVal = { low:0, med:1, high:2 };
  function autoWinner() {
    // high impact / low effort = best
    let best=null, bestScore=-99;
    solutions.forEach((s)=>{
      if (s.impact==null||s.effort==null) return;
      const sc = scoreVal[s.impact]*2 - scoreVal[s.effort];
      if (sc>bestScore) { bestScore=sc; best=s.id; }
    });
    return best;
  }

  const briefText =
`PROBLEM BRIEF

The ask:
${ask}

The real problem (no solution inside):
${problem}

Chosen approach:
${chosenSol ? chosenSol.title + " — " + chosenSol.sketch : "—"}

Why this one:
Highest impact for the least effort${chosenSol && chosenSol.impact ? ` (impact: ${chosenSol.impact}, effort: ${chosenSol.effort})` : ""}.

How we'll know it worked:
${howKnow || "—"}`;

  function copyBrief() {
    navigator.clipboard?.writeText(briefText);
    setCopied(true); setTimeout(()=>setCopied(false), 1600);
  }

  return (
    <div className="pf-root">
      <style>{CSS}</style>
      <div className="pf-wrap">
        {/* ── Spine ── */}
        <nav className="pf-spine">
          <div className="pf-brand-wrap">
            <div className="pf-brand">Bedrock<span className="dot">.</span></div>
            <div className="pf-tag">dig to the real problem</div>
          </div>
          {STAGES.map((s, i) => {
            const st = i < stageIdx ? "done" : i === stageIdx ? "active" : "";
            const reachable = i <= stageIdx;
            return (
              <div
                key={s.key}
                className={`pf-node ${st} ${s.bedrock ? "bedrock" : ""}`}
                onClick={() => reachable && goto(s.key)}
                style={{ cursor: reachable ? "pointer" : "default", opacity: reachable ? 1 : 0.5 }}
              >
                <div className="rail">
                  <div className="pf-dot" />
                  {i < STAGES.length - 1 && <div className="pf-line" />}
                </div>
                <div className="meta">
                  <div className="n">{s.n}</div>
                  <div className="lbl">{s.lbl}</div>
                  <div className="sub">{s.sub}</div>
                </div>
              </div>
            );
          })}
        </nav>

        {/* ── Main ── */}
        <main className="pf-main">
          {stage === "ask" && (
            <>
              <div className="pf-eyebrow">Step 01 — Start with the request</div>
              <h1 className="pf-h1">What landed on your desk?</h1>
              <p className="pf-lede">Write the request exactly as it came to you — the feature, the complaint, the vague "can we improve X." We'll treat it as a symptom, not the problem.</p>
              <p className="pf-label">The request, as stated</p>
              <textarea className="pf-input" rows={3} value={ask} onChange={(e)=>setAsk(e.target.value)}
                placeholder='e.g. "Add a filter so users can find their recent orders"' />
              <div className="pf-row">
                <button className="pf-btn primary" disabled={!ask.trim()} onClick={startDig}>Start digging ↓</button>
              </div>
            </>
          )}

          {stage === "dig" && (
            <>
              <div className="pf-eyebrow">Step 02 — Dig down</div>
              <h1 className="pf-h1">Keep asking until it's about a person.</h1>
              <p className="pf-lede">Answer one question at a time. You've hit bedrock when your answer stops being about the product and starts being about someone's real situation.</p>

              {dig.length > 0 && (
                <div className="pf-strata">
                  {dig.map((d, i) => (
                    <div className="pf-qa" key={i}>
                      <div className="q">{d.q}<span className="kind">{d.kind}</span></div>
                      <div className="a">{d.a}</div>
                    </div>
                  ))}
                </div>
              )}

              {digBusy && <div className="pf-loading"><div className="pf-spinner" />finding the next layer…</div>}

              {!digBusy && question && (
                <div className="pf-question-card">
                  <div className="qtext">{question}</div>
                  <textarea className="pf-input" rows={2} value={answer} autoFocus
                    onChange={(e)=>setAnswer(e.target.value)}
                    onKeyDown={(e)=>{ if(e.key==="Enter"&&(e.metaKey||e.ctrlKey)) submitAnswer(); }}
                    placeholder="Your answer…  (⌘/Ctrl + Enter)" />
                  <div className="pf-row">
                    <button className="pf-btn primary" disabled={!answer.trim()} onClick={submitAnswer}>Answer &amp; go deeper ↓</button>
                    {(bedrockHint || dig.length >= 2) && (
                      <button className="pf-btn ghost" onClick={()=>{ if(answer.trim()) submitAnswer(); goto("frame"); }}>
                        I've hit the real problem →
                      </button>
                    )}
                  </div>
                  {bedrockHint && <p className="pf-hint" style={{marginTop:14, color:"var(--gold)"}}>◆ This is starting to sound like bedrock — a real person's struggle. You can stop here.</p>}
                </div>
              )}
            </>
          )}

          {stage === "frame" && (
            <>
              <div className="pf-eyebrow">Step 03 — Frame the real problem</div>
              <h1 className="pf-h1">Write it with no solution inside.</h1>
              <p className="pf-lede">One sentence: <b>who</b> + <b>when</b> + <b>what goes wrong</b>. If a feature word sneaks in — "filter," "button," "add X" — you've picked an answer too early. Keep it pure problem.</p>

              <div className="pf-row" style={{marginTop:0, marginBottom:14}}>
                <button className="pf-btn ghost" onClick={draftProblem} disabled={frameBusy}>
                  {frameBusy ? "…" : "✦ Draft from my dig"}
                </button>
              </div>

              <p className="pf-label">The problem, solution-free</p>
              <textarea className="pf-input" rows={3} value={problem}
                onChange={(e)=>{ setProblem(e.target.value); setVerdict(null); }}
                placeholder="Someone checking on an order can't tell if it shipped without hunting through three screens." />

              <div className="pf-row">
                <button className="pf-btn primary" disabled={!problem.trim()||frameBusy} onClick={checkProblem}>
                  {frameBusy ? <><span className="pf-spinner" style={{borderTopColor:'#241a08'}}/>checking…</> : "Check for smuggled solutions"}
                </button>
                {verdict && !verdict.hasSolution && (
                  <button className="pf-btn sage" onClick={()=>goto("sol")}>Now find solutions →</button>
                )}
              </div>

              {verdict && (
                <div className={`pf-verdict ${verdict.hasSolution ? "bad" : "good"}`}>
                  <div className="ico">{verdict.hasSolution ? "⚠" : "◆"}</div>
                  <div className="body">
                    <div className="head">{verdict.hasSolution ? "There's a solution hiding in here" : "Clean — this is a real problem"}</div>
                    <div style={{fontSize:14, color:"var(--muted)"}}>{verdict.feedback}</div>
                    {verdict.hasSolution && verdict.words?.length > 0 && (
                      <div style={{marginTop:6}}>{verdict.words.map((w,i)=><span className="pf-chipword" key={i}>{w}</span>)}</div>
                    )}
                    {verdict.hasSolution && verdict.rewrite && (
                      <div style={{marginTop:12}}>
                        <div style={{fontSize:12, color:"var(--faint)", marginBottom:5}}>Try instead:</div>
                        <div style={{fontSize:14.5}}>{verdict.rewrite}</div>
                        <button className="pf-btn link" style={{marginTop:6, color:"var(--gold)"}}
                          onClick={()=>{ setProblem(verdict.rewrite); setVerdict(null); }}>Use this ↑</button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {stage === "sol" && (
            <>
              <div className="pf-eyebrow sage">Step 04 — Climb back up</div>
              <h1 className="pf-h1">Now, a few different solutions.</h1>
              <p className="pf-lede">At least three — and genuinely different shapes, not tweaks of one idea. Having options breaks the attachment to your first guess.</p>

              <div style={{background:"var(--sage-soft)", border:"1px solid rgba(134,187,160,0.25)", borderRadius:9, padding:"11px 14px", fontSize:13.5, color:"var(--muted)", marginBottom:20}}>
                Solving for: <span style={{color:"var(--text)"}}>{problem || "—"}</span>
              </div>

              {solutions.map((s)=>(
                <div className={`pf-sol ${chosen===s.id?"chosen":""}`} key={s.id}>
                  <div className="pf-sol-head">
                    <input className="stitle" value={s.title} placeholder="Approach name…"
                      onChange={(e)=>updateSol(s.id,{title:e.target.value})} />
                    <button className="pf-del" onClick={()=>delSol(s.id)}>×</button>
                  </div>
                  <textarea className="ssketch" rows={2} value={s.sketch} placeholder="One-sentence sketch of how it works…"
                    onChange={(e)=>updateSol(s.id,{sketch:e.target.value})} />
                </div>
              ))}

              <div className="pf-row" style={{marginTop:8}}>
                <button className="pf-btn ghost" onClick={suggestSolutions} disabled={solBusy}>
                  {solBusy ? <><span className="pf-spinner"/>thinking…</> : "✦ Suggest 3 approaches"}
                </button>
                <button className="pf-btn ghost" onClick={addSolution}>+ Add my own</button>
                {solutions.filter((s)=>s.title.trim()).length >= 2 && (
                  <button className="pf-btn sage" onClick={()=>goto("pick")}>Weigh them →</button>
                )}
              </div>
            </>
          )}

          {stage === "pick" && (
            <>
              <div className="pf-eyebrow sage">Step 05 — Pick one</div>
              <h1 className="pf-h1">Most progress, least complexity.</h1>
              <p className="pf-lede">Rate each on impact and effort. The winner sits top-right: high impact, low effort. That's the one to build first.</p>

              {solutions.filter((s)=>s.title.trim()).map((s)=>{
                const win = autoWinner()===s.id;
                return (
                  <div className={`pf-sol ${chosen===s.id?"chosen":""}`} key={s.id} onClick={()=>setChosen(s.id)} style={{cursor:"pointer"}}>
                    <div className="pf-sol-head">
                      <div className="stitle">{s.title}{win && <span style={{color:"var(--sage)",fontSize:11,marginLeft:8,fontFamily:"'IBM Plex Mono',monospace"}}>◆ BEST BET</span>}</div>
                      {chosen===s.id && <span style={{color:"var(--sage)",fontSize:13}}>✓ chosen</span>}
                    </div>
                    <div className="ssketch" style={{marginBottom:2}}>{s.sketch}</div>
                    <div className="pf-scale" onClick={(e)=>e.stopPropagation()}>
                      <span className="cap">Impact</span>
                      <div className="pf-seg">
                        {["low","med","high"].map((v)=>(
                          <button key={v} className={s.impact===v?"on gold":""} onClick={()=>updateSol(s.id,{impact:v})}>{v}</button>
                        ))}
                      </div>
                    </div>
                    <div className="pf-scale" onClick={(e)=>e.stopPropagation()}>
                      <span className="cap">Effort</span>
                      <div className="pf-seg">
                        {["low","med","high"].map((v)=>(
                          <button key={v} className={s.effort===v?"on sage":""} onClick={()=>updateSol(s.id,{effort:v})}>{v}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* impact/effort matrix */}
              {solutions.some((s)=>s.impact&&s.effort) && (
                <>
                  <div className="pf-axlabel" style={{marginTop:26, marginBottom:2}}>↑ less effort · impact →</div>
                  <div className="pf-matrix">
                    <div className="vmid"/><div className="hmid"/>
                    <div className="pf-quad tl">quick, minor</div>
                    <div className="pf-quad win">build this ✦</div>
                    <div className="pf-quad bl">skip</div>
                    <div className="pf-quad br">big bets</div>
                    {solutions.filter((s)=>s.impact&&s.effort).map((s)=>{
                      const x = (scoreVal[s.impact]/2)*82 + 9;      // impact → right
                      const y = (scoreVal[s.effort]/2)*82 + 9;      // effort → down (low effort near top)
                      const win = autoWinner()===s.id;
                      return (
                        <div className={`pf-plot ${win?"win":""}`} key={s.id}
                          style={{ left:`${x}%`, bottom:`${y}%` }}>
                          <div className="pin"/>
                          <div className="pl">{s.title}</div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              <div className="pf-row">
                <button className="pf-btn sage" disabled={!chosen} onClick={()=>goto("brief")}>
                  {chosen ? "Lock it in →" : "Choose an approach above"}
                </button>
                {!chosen && autoWinner() && (
                  <button className="pf-btn link" style={{color:"var(--sage)"}} onClick={()=>setChosen(autoWinner())}>
                    Use the best bet ↑
                  </button>
                )}
              </div>
            </>
          )}

          {stage === "brief" && (
            <>
              <div className="pf-eyebrow sage">Step 06 — The brief</div>
              <h1 className="pf-h1">Solve the right problem.</h1>
              <p className="pf-lede">Here's the whole descent and climb in one page. Add how you'll check it actually worked — then go build.</p>

              <div className="pf-brief">
                <div className="field">
                  <h3>The ask</h3>
                  <div className="val">{ask}</div>
                </div>
                <div className="field">
                  <h3>The real problem</h3>
                  <div className="val big">{problem}</div>
                </div>
                <div className="field">
                  <h3 className="sage">Chosen approach</h3>
                  <div className="val">{chosenSol ? <><b>{chosenSol.title}</b> — {chosenSol.sketch}</> : "—"}</div>
                  {chosenSol?.impact && <div className="pf-hint">impact: {chosenSol.impact} · effort: {chosenSol.effort}</div>}
                </div>
                <div className="field" style={{marginBottom:0}}>
                  <h3 className="sage">How we'll know it worked</h3>
                  <textarea className="pf-input" rows={2} value={howKnow} onChange={(e)=>setHowKnow(e.target.value)}
                    placeholder="e.g. People stop hunting through screens — the workaround disappears." />
                  <div className="pf-hint">Not "did we ship it" — did the person's real problem go away?</div>
                </div>
              </div>

              <div className="pf-row">
                <button className="pf-btn primary" onClick={copyBrief}>{copied ? "Copied ✓" : "Copy brief"}</button>
                <button className="pf-btn link" onClick={()=>{
                  setStage("ask"); setAsk(""); setDig([]); setQuestion(null); setAnswer(""); setProblem(""); setVerdict(null); setSolutions([]); setChosen(null); setHowKnow("");
                }}>Start a new problem ↺</button>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
