import { PageShell } from "@/components/layout/page-shell";
import { COUNCIL_MEMBERS } from "@/lib/council";

const CATEGORY_CONFIG = {
  philosopher: { label: "Philosophers", color: "text-phil", border: "border-phil/20" },
  psychology: { label: "Psychology & Craft", color: "text-psy", border: "border-psy/20" },
  advisor: { label: "Advice Panel", color: "text-adv", border: "border-adv/20" },
} as const;

export default function CouncilPage() {
  const categories = (["philosopher", "psychology", "advisor"] as const);

  return (
    <PageShell>
      <div className="px-9 py-8 max-w-[72ch]">
        <div className="mb-8">
          <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-1">
            The 16 Voices
          </div>
          <h1 className="font-display text-[28px] italic text-amber phosphor-glow">Council</h1>
          <p className="text-[12px] text-text-muted mt-2 leading-relaxed">
            Meridian draws from these lenses. 1–3 voices are selected per exchange based on what
            you most need to hear.
          </p>
        </div>

        {categories.map((cat) => {
          const { label, color, border } = CATEGORY_CONFIG[cat];
          const members = COUNCIL_MEMBERS.filter((m) => m.category === cat);
          return (
            <div key={cat} className="mb-10">
              <div
                className={`text-[9px] uppercase tracking-[0.12em] mb-4 pb-2 border-b ${color} ${border}`}
              >
                {label}
              </div>
              <div className="space-y-5">
                {members.map((m) => (
                  <div key={m.name} className={`pl-3.5 border-l-2 ${border}`}>
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className={`font-mono text-[13px] font-medium ${color}`}>
                        {m.name}
                      </span>
                      <span className="text-[10px] text-text-muted">{m.role}</span>
                    </div>
                    <p className="font-mono text-[12px] text-text-sec leading-relaxed mb-1">
                      {m.lens}
                    </p>
                    <p className="text-[11px] text-text-muted italic leading-relaxed">
                      {m.challenge}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </PageShell>
  );
}
