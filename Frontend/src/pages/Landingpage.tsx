import { useState } from "react";

const MODELS = [
  { name: "GPT-4o", provider: "OpenAI", inP: 2.5, outP: 10 },
  { name: "GPT-4o mini", provider: "OpenAI", inP: 0.15, outP: 0.6 },
  { name: "Claude Sonnet", provider: "Anthropic", inP: 3, outP: 15 },
  { name: "Claude Haiku", provider: "Anthropic", inP: 1, outP: 5 },
  { name: "Gemini 2.0 Flash", provider: "Google", inP: 0.1, outP: 0.4 },
  { name: "Llama 3.1 8B", provider: "Groq", inP: 0.05, outP: 0.08 },
];

const money = (n: number) =>
  "$" +
  n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// shared class strings
const wrap = "mx-auto max-w-[1360px] px-5";
const section = "border-t border-slate-200 py-14 md:py-24";
const eyebrow =
  "mb-3.5 font-mono text-xs font-medium uppercase tracking-[.08em] text-indigo-600";
const h2 =
  "mb-3.5 max-w-[640px] text-[clamp(28px,4.2vw,44px)] font-bold leading-[1.08] tracking-[-.035em]";
const lead = "max-w-[520px] text-[17px] text-slate-500";
const btnBase =
  "inline-block cursor-pointer rounded-lg border px-5 py-[11px] text-center text-sm font-semibold transition-colors";
const btn =
  btnBase + " border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700";
const btnOutline =
  btnBase + " border-slate-200 bg-white text-slate-900 hover:border-slate-500";
const btnSmall =
  "inline-block whitespace-nowrap rounded-lg border border-indigo-600 bg-indigo-600 px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-indigo-700";
const card = "overflow-hidden rounded-xl border border-slate-200 bg-white";
const pillGreen =
  "rounded-full bg-green-50 px-[9px] py-px text-[11.5px] font-medium text-green-700";
const pillIndigo =
  "rounded-full bg-indigo-50 px-[9px] py-px text-[11.5px] font-medium text-indigo-600";
const th =
  "bg-slate-50 px-5 py-[11px] text-left text-[10.5px] font-semibold uppercase tracking-[.06em] text-slate-500";
const tag =
  "inline-block rounded-[5px] bg-slate-100 px-2 py-0.5 font-mono text-[11.5px]";
const label =
  "block text-xs font-semibold uppercase tracking-[.05em] text-slate-500";
const field =
  "mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900";
const smallCap =
  "block font-mono text-[11px] font-medium uppercase tracking-[.06em] text-slate-500";

const Mark = ({ small }: { small?: boolean }) => (
  <span
    className={
      "grid place-items-center bg-indigo-600 " +
      (small ? "h-6 w-6 rounded-md" : "h-7 w-7 rounded-[7px]")
    }
  >
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 16 16"
      fill="none"
      stroke="#fff"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 3h12M8 3v10M4.5 9.5 8 13l3.5-3.5" />
    </svg>
  </span>
);

function Calculator() {
  const [model, setModel] = useState(0);
  const [req, setReq] = useState(20000);
  const [tin, setTin] = useState(1200);
  const [tout, setTout] = useState(300);
  const [batch, setBatch] = useState(false);

  const factor = batch ? 0.5 : 1;
  const rows = MODELS.map((m, i) => ({
    ...m,
    i,
    cost:
      ((req * (Math.max(1, tin) * m.inP + Math.max(1, tout) * m.outP)) / 1e6) *
      factor,
  })).sort((a, b) => a.cost - b.cost);
  const current = rows.find((r) => r.i === model) ?? rows[0];
  const best = rows[0];
  const max = rows[rows.length - 1].cost || 1;

  return (
    <div className="grid overflow-hidden rounded-[14px] border border-slate-200 bg-white md:grid-cols-[340px_1fr]">
      <div className="grid content-start gap-4.5 border-b border-slate-200 bg-slate-50 p-6 md:border-b-0 md:border-r">
        <div>
          <label htmlFor="model" className={label}>
            Current model
          </label>
          <select
            id="model"
            className={field}
            value={model}
            onChange={(e) => setModel(+e.target.value)}
          >
            {MODELS.map((m, i) => (
              <option key={m.name} value={i}>
                {m.provider} / {m.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="req" className={label}>
            Requests / month
            <output className="float-right font-mono normal-case tracking-normal text-slate-900">
              {req.toLocaleString("en-US")}
            </output>
          </label>
          <input
            id="req"
            type="range"
            min="1000"
            max="500000"
            step="1000"
            value={req}
            onChange={(e) => setReq(+e.target.value)}
            className="mt-2 w-full accent-indigo-600"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="tin" className={label}>
              Tokens in
            </label>
            <input
              id="tin"
              type="number"
              min="1"
              value={tin}
              onChange={(e) => setTin(+e.target.value)}
              className={field}
            />
          </div>
          <div>
            <label htmlFor="tout" className={label}>
              Tokens out
            </label>
            <input
              id="tout"
              type="number"
              min="1"
              value={tout}
              onChange={(e) => setTout(+e.target.value)}
              className={field}
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-900">
          <input
            type="checkbox"
            checked={batch}
            onChange={(e) => setBatch(e.target.checked)}
            className="accent-indigo-600"
          />
          Batch eligible (50% off)
        </label>
      </div>

      <div className="min-w-0 p-6">
        <div className="mb-5 flex flex-wrap gap-8 border-b border-slate-200 pb-5">
          <div>
            <small className={smallCap}>Current / month</small>
            <b className="text-[32px] tracking-[-.03em]">
              {money(current.cost)}
            </b>
          </div>
          <div>
            <small className={smallCap}>Cheapest option</small>
            <b className="text-[32px] tracking-[-.03em] text-green-700">
              {money(best.cost)}
            </b>
          </div>
          <div>
            <small className={smallCap}>You could save</small>
            <b className="text-[32px] tracking-[-.03em] text-green-700">
              {money(current.cost - best.cost)}
            </b>
          </div>
        </div>
        {rows.map((r) => {
          const color =
            r.i === model
              ? "bg-indigo-600"
              : r === best
                ? "bg-green-700"
                : "bg-slate-200";
          return (
            <div
              key={r.name}
              className="grid grid-cols-[110px_1fr_78px] items-center gap-3 py-1.75 text-sm md:grid-cols-[150px_1fr_90px]"
            >
              <span>
                {r.name}
                <em className="block text-xs not-italic leading-tight text-slate-500">
                  {r.provider}
                  {r.i === model ? " · current" : ""}
                </em>
              </span>
              <i
                className={"block h-2.5 rounded-[5px] " + color}
                style={{ width: Math.max(2, (r.cost / max) * 100) + "%" }}
              />
              <b className="text-right font-mono text-[13.5px] font-medium">
                {money(r.cost)}
              </b>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Landingpage() {
  return (
    <div className="bg-white pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] font-sans text-base leading-relaxed text-slate-900 antialiased">
      <div className={wrap}>
        <nav className="flex h-17 items-center justify-between">
          <a
            href="#"
            className="flex items-center gap-2.5 text-[17px] font-bold"
          >
            <Mark small={undefined} />
            TokenWise
          </a>
          <div className="flex items-center gap-7 text-sm text-slate-500">
            <a
              href="#compare"
              className="hidden hover:text-slate-900 md:inline"
            >
              Savings
            </a>
            <a
              href="#calculator"
              className="hidden hover:text-slate-900 md:inline"
            >
              Calculator
            </a>
            <a
              href="#analyzer"
              className="hidden hover:text-slate-900 md:inline"
            >
              Analyzer
            </a>
            <a href="/dashboard" className={btnSmall}>
              Get started
            </a>
          </div>
        </nav>

        <header className="pb-8 pt-10 md:pb-11 md:pt-18">
          <p className={eyebrow}>LLM cost intelligence</p>
          <div className="grid items-end gap-6 md:grid-cols-[8fr_4fr] md:gap-14">
            <h1 className="text-[clamp(40px,6vw,76px)] font-bold leading-none tracking-[-.045em]">
              Your LLM bill has a{" "}
              <u className="no-underline shadow-[inset_0_-.12em_0_#4f46e5]">
                cheaper version.
              </u>
            </h1>
            <div>
              <p className="mb-8 max-w-140 text-[17px] text-slate-500 md:text-[19px]">
                TokenWise prices every workload against 32 models and shows what
                switching, caching, batching and committed use would save.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href="/dashboard"
                  className={btn + " max-md:flex-[1_1_100%]"}
                >
                  Add a workload
                </a>
                <a
                  href="#calculator"
                  className={btnOutline + " max-md:flex-[1_1_100%]"}
                >
                  Try the calculator
                </a>
              </div>
            </div>
          </div>
        </header>

        <div
          aria-label="TokenWise workloads dashboard"
          className="mb-6 grid overflow-hidden rounded-[14px] border border-slate-200 bg-slate-50 shadow-[0_40px_80px_-48px_rgba(15,23,42,.35)] md:grid-cols-[200px_1fr]"
        >
          <aside className="hidden flex-col gap-0.5 border-r border-slate-200 bg-white p-3 pt-4 text-[13.5px] md:flex">
            <div className="flex items-center gap-2.5 px-2 pb-3.5 text-sm font-bold">
              <Mark small />
              TokenWise
            </div>
            <a className="rounded-lg px-2.5 py-2 text-slate-500">Overview</a>
            <a className="rounded-lg border border-indigo-100 bg-indigo-50 px-2.5 py-2 font-semibold text-indigo-600">
              Workloads
            </a>
            <a className="rounded-lg px-2.5 py-2 text-slate-500">
              Model Pricing
            </a>
            <a className="rounded-lg px-2.5 py-2 text-slate-500">Reports</a>
            <div className="mt-auto rounded-[10px] border border-slate-200 p-2.5 text-xs text-slate-500">
              <b className="block text-[12.5px] text-slate-900">
                <i className="mr-1.5 inline-block h-1.75 w-1.75 rounded-full bg-green-500" />
                Pricing Index Live
              </b>
              32 models synced
            </div>
          </aside>
          <div className="min-w-0 p-4 md:px-6 md:py-5.5">
            <div className="mb-4.5 flex items-start justify-between gap-3">
              <div>
                <h4 className="text-2xl tracking-[-.02em]">Workloads</h4>
                <p className="text-[13.5px] text-slate-500">
                  Manage LLM pipelines, inspect model routes, or extract new
                  workloads with AI.
                </p>
              </div>
              <span className={btnSmall + " max-[420px]:hidden"}>
                + Add Workload
              </span>
            </div>
            <div className={card}>
              <div className="px-5 pb-3 pt-4">
                <h3 className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
                  Active LLM Workloads <span className={pillIndigo}>1</span>
                  <span className={pillGreen}>Saved in DB</span>
                </h3>
                <p className="mt-0.5 text-[12.5px] text-slate-500">
                  Endpoint spend, caching/batch/committed savings breakdown, and
                  recommended alternative models.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-160 border-collapse border-t border-slate-200 text-[13.5px]">
                  <thead>
                    <tr>
                      <th className={th}>Workload</th>
                      <th className={th}>Current &amp; recommended</th>
                      <th className={th + " text-right!"}>Volume / mo</th>
                      <th className={th + " text-right!"}>Current</th>
                      <th className={th + " text-right!"}>Savings</th>
                      <th className={th + " text-right!"}>Optimized</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-5 py-4 align-top">
                        <b>Anthropic agentic/multi-step</b>
                        <br />
                        <span className={tag + " mt-1"}>
                          agentic/multi-step
                        </span>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <span className={tag}>
                          Anthropic / claude-haiku-5-5
                        </span>
                        <div className="mt-2 font-mono text-[11.5px] leading-normal text-green-700">
                          → Groq / llama-3.2-1b-preview{" "}
                          <span className="font-sans text-slate-500">
                            (save $0.29/mo via model switch)
                          </span>
                        </div>
                        <div className="mt-1.5 text-[11.5px] text-slate-500">
                          No verified benchmark evidence available
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right align-top">
                        <b>1K</b>
                        <div className="text-[11.5px] text-slate-500">
                          1,000 in / 500 out
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right align-top">
                        <b>$0.35</b>
                      </td>
                      <td className="px-5 py-4 text-right align-top">
                        <span className="font-semibold text-green-700">
                          -$0.07
                        </span>
                        <div className="text-[11.5px] text-slate-500">
                          Cache $0.00 · Batch $0.00 · Commit $0.07
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right align-top font-semibold text-indigo-600">
                        $0.28
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section id="compare" className={section}>
        <div className={wrap}>
          <div className="mb-12">
            <p className={eyebrow}>Same workload, three prices</p>
            <h2 className={h2}>The workload above, before and after.</h2>
            <p className={lead}>
              Same 1,000 requests a month. Only the model and the commitment
              change.
            </p>
          </div>
          <div className="grid max-w-220 gap-4.5">
            {[
              ["Current: claude-haiku-5-5", "100%", "$0.35", "bg-slate-200"],
              ["With committed use", "80%", "$0.28", "bg-indigo-600"],
              [
                "Switch to llama-3.2-1b-preview",
                "17%",
                "$0.06",
                "bg-green-700",
              ],
            ].map(([name, w, price, color]) => (
              <div
                key={name}
                className="grid grid-cols-[1fr_70px] items-center gap-x-3 gap-y-1.5 md:grid-cols-[200px_1fr_80px] md:gap-x-4"
              >
                <span className="col-span-full text-sm text-slate-500 md:col-span-1">
                  {name}
                </span>
                <i
                  className={"block h-6.5 rounded-md md:h-9 " + color}
                  style={{ width: w }}
                />
                <b className="text-right text-[22px] tracking-[-.03em] md:text-[28px]">
                  {price}
                </b>
              </div>
            ))}
          </div>
          <p className="mt-5.5 font-mono text-xs text-slate-500">
            No verified benchmark evidence is available for the switch, so
            TokenWise flags it instead of hiding it.
          </p>
        </div>
      </section>

      <section id="calculator" className={section}>
        <div className={wrap}>
          <div className="mb-12">
            <p className={eyebrow}>Calculator</p>
            <h2 className={h2}>Price your own workload.</h2>
            <p className={lead}>
              Pick a model, set the volume and token counts, and see the monthly
              cost across six models. Prices are illustrative list prices.
            </p>
          </div>
          <Calculator />
        </div>
      </section>

      <section id="analyzer" className={section}>
        <div
          className={
            wrap + " grid items-start gap-7 md:grid-cols-[5fr_7fr] md:gap-14"
          }
        >
          <div>
            <p className={eyebrow}>AI Workload Cost Analyzer</p>
            <h2 className={h2}>Describe it. Review it. Price it.</h2>
            <p className={lead}>
              Write the provider, model, volume and token counts however you
              like. TokenWise fills in the fields so you can check them before
              the cost engine runs.
            </p>
          </div>
          <div className={card}>
            <div className="px-5 pb-3 pt-4">
              <h3 className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
                AI Workload Cost Analyzer{" "}
                <span className={pillIndigo}>Gemini Intake</span>
              </h3>
            </div>
            <div className="mx-5 mb-4.5 rounded-lg border border-slate-200 p-3.5 text-[14.5px] text-slate-500">
              Support chatbot on gpt-4o, about 20k requests a month, 1,200 input
              and 300 output tokens, 60% of the prompt is a repeated system
              prefix.
            </div>
            <div className="grid grid-cols-1 gap-px border-t border-slate-200 bg-slate-200 min-[420px]:grid-cols-2 md:grid-cols-4">
              {[
                ["Model", "OpenAI gpt-4o"],
                ["Requests / mo", "20,000"],
                ["Tokens in / out", "1,200 / 300"],
                ["Repeated prefix", "60%"],
              ].map(([k, v]) => (
                <div key={k} className="bg-white px-5 py-3 text-sm font-medium">
                  <small className="block text-[10.5px] font-semibold uppercase tracking-[.06em] text-slate-500">
                    {k}
                  </small>
                  {v}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={section}>
        <div className={wrap}>
          <h2 className={h2 + " mb-12"}>Where the savings come from.</h2>
          <div className="grid gap-6 md:grid-cols-3 md:gap-8">
            {[
              [
                "A cheaper model",
                "Your current model is compared against alternatives, with the monthly difference and a note when no benchmark evidence exists.",
              ],
              [
                "Caching, batch, commitments",
                "Each lever is priced separately, so you can see which one is worth doing.",
              ],
              [
                "Current prices",
                "The pricing index covers 32 models and stays synced, so estimates use today’s list prices.",
              ],
            ].map(([t, d]) => (
              <div key={t} className="border-t-2 border-slate-900 pt-4">
                <h3 className="mb-2 text-lg font-semibold">{t}</h3>
                <p className="text-slate-500">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="start" className={section}>
        <div
          className={
            wrap + " flex flex-wrap items-center justify-between gap-6"
          }
        >
          <h2 className={h2 + " mb-0!"}>Add your first workload.</h2>
          <a href="/dashboard" className={btn}>
            Get started
          </a>
        </div>
      </section>

      <div className={wrap}>
        <footer className="flex flex-wrap justify-between gap-2.5 border-t border-slate-200 pb-7 pt-5 text-[13px] text-slate-500">
          <span>© 2026 TokenWise</span>
          <span>Privacy · Terms</span>
        </footer>
      </div>
    </div>
  );
}
