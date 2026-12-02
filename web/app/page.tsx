import { Clock, Sparkles, Users } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { DemoForm } from "@/components/demo-form";

const points = [
  { icon: Clock, title: "Reply in minutes", body: "Your request is routed to the right person the moment you submit." },
  { icon: Users, title: "Matched to your team", body: "Enterprise or startup, you get a walkthrough built for your size." },
  { icon: Sparkles, title: "Tailored, not canned", body: "Tell us what you want to see and we'll show exactly that." },
];

export default function Page() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden">
      <ThemeToggle />
      {/* ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 -top-40 size-[34rem] rounded-full bg-primary/20 blur-[120px] dark:bg-primary/30" style={{ animation: "float-slow 12s ease-in-out infinite" }} />
        <div className="absolute -bottom-52 right-[-8rem] size-[32rem] rounded-full bg-fuchsia-400/20 blur-[130px] dark:bg-fuchsia-500/20" style={{ animation: "float-slow 15s ease-in-out infinite reverse" }} />
        <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      </div>

      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        <section className="space-y-10">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground backdrop-blur">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/70" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              Team online · typical reply under 2 minutes
            </span>
            <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              See it in action.{" "}
              <span className="bg-gradient-to-r from-indigo-500 via-primary to-fuchsia-500 dark:from-indigo-300 dark:to-fuchsia-400 bg-clip-text text-transparent">
                Before your coffee cools.
              </span>
            </h1>
            <p className="max-w-lg text-pretty text-lg text-muted-foreground">
              Book a personalised demo. Fill in the form and a real person gets back to you fast, not next week.
            </p>
          </div>

          <ul className="space-y-5">
            {points.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 ring-1 ring-primary/30">
                  <Icon className="size-5 text-primary" />
                </span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="relative">
          <div aria-hidden className="absolute -inset-px rounded-3xl bg-gradient-to-b from-primary/30 via-border to-transparent" />
          <div className="relative rounded-3xl bg-card p-6 shadow-2xl shadow-primary/10 dark:shadow-black/25 backdrop-blur-xl sm:p-9">
            <div className="mb-7 space-y-1">
              <h2 className="text-xl font-semibold tracking-tight">Request a demo</h2>
              <p className="text-sm text-muted-foreground">Takes about 30 seconds.</p>
            </div>
            <DemoForm />
          </div>
        </section>
      </div>
    </main>
  );
}
