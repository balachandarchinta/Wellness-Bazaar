import { EXPLORATION_TOPICS, STARTER_PROMPTS } from '../../data/conversation';
import { Card } from '../Card';
import { StatusBadge } from '../StatusBadge';

interface CuratorSidebarProps {
  readonly onSelectPrompt: (prompt: string) => void;
}

export function CuratorSidebar({ onSelectPrompt }: CuratorSidebarProps) {
  return (
    <aside
      aria-label="Conversation guide and session details"
      className="space-y-4 lg:sticky lg:top-24"
    >
      <Card as="section" className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-950">Curation Stage</h2>
          <StatusBadge label="Step 01 · Converse" tone="emerald" />
        </div>
        <p className="text-xs leading-relaxed text-slate-600">
          Use this exploratory conversation to clarify workforce priorities before moving
          into structured corporate assessment and programme comparison in upcoming
          phases.
        </p>
        <div className="border-t border-slate-200 pt-3">
          <p className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
            Topics you can explore
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
            {EXPLORATION_TOPICS.map((topic) => (
              <li key={topic} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-700"
                />
                <span>{topic}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <Card as="section" className="space-y-3 p-5">
        <h2 className="text-sm font-semibold text-slate-950">Suggested Prompts</h2>
        <div className="flex flex-col gap-2">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                onSelectPrompt(prompt);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-950"
            >
              {prompt}
            </button>
          ))}
        </div>
      </Card>

      <Card as="section" className="space-y-2 border-slate-200 bg-slate-100/70 p-5">
        <h2 className="text-xs font-semibold tracking-wide text-slate-800 uppercase">
          Session &amp; Privacy Notice
        </h2>
        <p className="text-xs leading-relaxed text-slate-600">
          Responses in Phase 2 are deterministic local previews—no external AI, vendor
          databases, or APIs are connected. Messages stay in this browser session only.
          Please do not enter identifiable employee medical details.
        </p>
      </Card>
    </aside>
  );
}
