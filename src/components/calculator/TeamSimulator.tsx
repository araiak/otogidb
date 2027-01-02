/**
 * Team simulator: build a team, group the skill casts, run the real engine.
 *
 * The damage model is `otogi_sim`, running under Pyodide in a worker -- the same code
 * that generates the tier lists. This component has no damage math in it at all.
 *
 * Three columns, each owning one job: the team on the left (with the editor open only
 * for the selected card), the rotation and its output down the middle, the run's
 * headline numbers on the right. The rotation is laid out as rows so it stays short
 * and the timeline underneath gets the height -- that is where the insight lives.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Card } from '../../types/card';
import { getFullCardsData } from '../../lib/cards';
import { createSimClient, planGroups, type SuggestResult } from '../../lib/sim/client';
import type { SimClient, SimResult, BondSlot } from '../../lib/sim/client';
import {
  HELPER_INDEX,
  SAVE_SLOTS,
  SLOT_LABELS,
  emptyTeam,
  decodeTeam,
  encodeTeam,
  hashWithTeam,
  hasSavedTeam,
  isBlankTeam,
  isAssistCard,
  loadTeam,
  normalizeTeam,
  saveTeam,
  slotKey,
  teamParamFromHash,
  toRequest,
  type CastPolicy,
  type TeamState,
} from '../../lib/sim/team';
import { CardSelector } from './CardSelector';
import { TeamSlotTabs } from './TeamSlotTabs';
import { BondPicker } from './BondPicker';
import { CardStats } from './CardStats';
import { StatsTable } from './StatsTable';
import { SkillGroups } from './SkillGroups';
import { SimResults } from './SimResults';
import { Timeline } from './Timeline';

const BOSSES: { id: number | null; name: string }[] = [
  { id: null, name: 'Target dummy (immortal)' },
  { id: 1, name: 'World Boss: Kinoe' },
  { id: 2, name: 'World Boss: Hinoto' },
  { id: 3, name: 'World Boss: Mizunoe' },
  { id: 4, name: 'World Boss: Kanoto' },
];

type OutputTab = 'timeline' | 'stats';

/**
 * Below xl the three columns become one, so the page turns into a workflow: pick the
 * team, group the casts, read the number, then read the play-by-play. Each step gets
 * the whole screen. The opening-stats table is desktop-only — seven numeric columns
 * cannot be made useful on a phone, and the per-card line in the team editor already
 * carries the same figures for the card you are looking at.
 */
type Step = 'team' | 'rotation' | 'result' | 'timeline';

const STEPS: { key: Step; label: string }[] = [
  { key: 'team', label: 'Team' },
  { key: 'rotation', label: 'Rotation' },
  { key: 'result', label: 'Result' },
  { key: 'timeline', label: 'Timeline' },
];

export default function TeamSimulator() {
  const [cards, setCards] = useState<Card[]>([]);
  const [team, setTeam] = useState<TeamState>(emptyTeam);
  const [result, setResult] = useState<SimResult | null>(null);
  const [running, setRunning] = useState(false);
  const [suggestion, setSuggestion] = useState<SuggestResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [activeSlot, setActiveSlot] = useState(0);
  const [tab, setTab] = useState<OutputTab>('timeline');
  const [step, setStep] = useState<Step>('team');
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [shareNote, setShareNote] = useState<string | null>(null);
  // Which save slots hold a team. Kept in state because localStorage is not
  // reactive and the Load buttons have to grey out on first paint.
  const [filledSaves, setFilledSaves] = useState<number[]>([]);
  const client = useRef<SimClient | null>(null);
  // False until the starting team is known (the first render holds a blank team), so
  // the autosave and URL sync cannot write that blank team over the real one.
  const [ready, setReady] = useState(false);
  // The hash value this page last wrote, so our own replaceState is not mistaken for
  // someone pasting a new link into the address bar.
  const lastHash = useRef<string | null>(null);
  // Set when a team arrives from a link: opening someone else's link must not
  // overwrite the player's own autosave. Their first edit adopts the team and saves.
  const skipAutosave = useRef(false);

  useEffect(() => {
    const shared = teamParamFromHash(window.location.hash);
    const fromLink = shared ? decodeTeam(shared) : null;
    lastHash.current = shared;
    skipAutosave.current = fromLink !== null;
    setTeam(fromLink ?? loadTeam());
    if (shared && !fromLink) setError('That share link could not be read; loaded your last team instead.');
    setReady(true);
    setFilledSaves(SAVE_SLOTS.filter(hasSavedTeam));
    getFullCardsData()
      .then((d) => setCards(Object.values(d.cards) as Card[]))
      .catch((e) => setError(`Could not load card data: ${e}`));
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (skipAutosave.current) {
      skipAutosave.current = false;
      return;
    }
    saveTeam(team);
  }, [team, ready]);

  // Keep the address bar in step with the team, so the URL is always a share link.
  // replaceState, not pushState: every keystroke in a number field is not a page the
  // back button should step through. Debounced so typing does not thrash history.
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      const value = isBlankTeam(team) ? null : encodeTeam(team);
      lastHash.current = value;
      const url = new URL(window.location.href);
      url.hash = hashWithTeam(url.hash, value);
      if (url.href !== window.location.href) history.replaceState(history.state, '', url);
    }, 300);
    return () => clearTimeout(t);
  }, [team, ready]);

  // A link pasted into this tab only changes the hash, which does not reload the page.
  useEffect(() => {
    function onHashChange() {
      const shared = teamParamFromHash(window.location.hash);
      if (!shared || shared === lastHash.current) return;
      lastHash.current = shared;
      const t = decodeTeam(shared);
      if (!t) {
        setError('That share link could not be read.');
        return;
      }
      skipAutosave.current = true;
      setTeam(t);
      setResult(null);
      setSuggestion(null);
      setError(null);
      setStep('team');
      note('Loaded team from link');
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const getClient = useCallback(() => {
    if (!client.current) {
      client.current = createSimClient();
      client.current.onProgress((_phase, detail) => setStatus(detail));
    }
    return client.current;
  }, []);

  useEffect(() => () => client.current?.terminate(), []);

  const { battleCards, assistCards } = useMemo(() => {
    const playable = cards.filter((c) => c.playable !== false);
    return {
      battleCards: playable.filter((c) => !isAssistCard(c)),
      assistCards: playable.filter(isAssistCard),
    };
  }, [cards]);

  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  const cardOf = useCallback(
    (key: string) => {
      const id = team.slots[Number(key.slice(1)) - 1]?.cardId;
      return (id && byId.get(id)) || null;
    },
    [team.slots, byId]
  );

  const assistOf = useCallback(
    (key: string) => {
      const id = team.slots[Number(key.slice(1)) - 1]?.assistId;
      return (id && byId.get(id)) || null;
    },
    [team.slots, byId]
  );

  const nameOf = useCallback(
    (key: string) => {
      const idx = Number(key.slice(1)) - 1;
      const id = team.slots[idx]?.cardId;
      return (id && byId.get(id)?.name) || SLOT_LABELS[idx] || key;
    },
    [team.slots, byId]
  );

  function patchSlot(i: number, patch: Partial<TeamState['slots'][number]>) {
    setTeam((t) => ({
      ...t,
      slots: t.slots.map((s, j) => (j === i ? { ...s, ...patch } : s)),
    }));
  }

  const filled = team.slots.filter((s) => s.cardId).length;

  async function run() {
    setRunning(true);
    setError(null);
    try {
      const c = getClient();
      await c.warmup();
      setStatus(null);
      setResult(await c.run(toRequest(team)));
      // On a phone the result is off-screen behind a tab, so go there.
      setStep('result');
    } catch (e) {
      setError(String(e instanceof Error ? e.message : e));
    } finally {
      setRunning(false);
      setStatus(null);
    }
  }

  // Pick the group rather than score one. The size is arithmetic -- a skill's cost
  // decays to 1 orb every 20s and the team earns an orb every 5s (5.5s in world boss,
  // where CC pausing the decay stretches the cycle enough that four still fits), so a
  // group of more than four costs casts rather than adding them -- but which four is a question
  // only the engine answers, because a buffer's worth depends on the group it joins.
  async function suggestGroups() {
    setRunning(true);
    setError(null);
    try {
      const c = getClient();
      await c.warmup();
      setStatus(null);
      const s = await c.suggest(toRequest(team));
      setSuggestion(s);
      setTeam((t) => ({
        ...t,
        groups: s.groups,
        swap: s.swap ?? {},
        swapWhen: s.swap_when ?? 'autos',
        scheduler: 'group',
      }));
      setStep('rotation');
    } catch (e) {
      setError(String(e instanceof Error ? e.message : e));
    } finally {
      setRunning(false);
      setStatus(null);
    }
  }

  function note(message: string) {
    setShareNote(message);
    setTimeout(() => setShareNote(null), 2500);
  }

  function saveToSlot(slot: number) {
    saveTeam(team, slot);
    setFilledSaves(SAVE_SLOTS.filter(hasSavedTeam));
    note(`Saved to slot ${slot}`);
  }

  function loadFromSlot(slot: number) {
    // loadTeam() already rebuilds the slot list to full length and backfills
    // fields added since the save, so an old slot cannot shift the team.
    setTeam(loadTeam(slot));
    note(`Loaded slot ${slot}`);
  }

  async function shareLink() {
    // Write the hash now rather than wait out the debounce, so the copied link is
    // exactly the team on screen. Nothing is awaited before writeText: Safari drops
    // the click's permission to write the clipboard across an unrelated await.
    const value = encodeTeam(team);
    lastHash.current = value;
    const url = new URL(window.location.href);
    url.hash = hashWithTeam(url.hash, value);
    history.replaceState(history.state, '', url);
    try {
      await navigator.clipboard.writeText(url.href);
      note('Link copied');
    } catch {
      // No clipboard (http, permissions): the address bar already holds the link.
      note('Copy the link from the address bar');
    }
  }

  async function exportTeam() {
    const text = JSON.stringify(team, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      setShareNote('Copied to clipboard');
    } catch {
      // Clipboard needs a secure context and permission; fall back to a file so
      // export still works over plain http and in locked-down browsers.
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'otogi-team.json';
      a.click();
      URL.revokeObjectURL(url);
      setShareNote('Downloaded otogi-team.json');
    }
    setTimeout(() => setShareNote(null), 2500);
  }

  function importTeam() {
    try {
      const parsed = JSON.parse(importText) as Partial<TeamState>;
      if (!Array.isArray(parsed.slots)) throw new Error('no slots in that JSON');
      // normalizeTeam rebuilds the slot list at full length: a short or padded array
      // from an edited file would otherwise shift every slot after the gap.
      setTeam(normalizeTeam(parsed));
      setImportOpen(false);
      setImportText('');
      setShareNote('Team imported');
      setTimeout(() => setShareNote(null), 2500);
    } catch (e) {
      setShareNote(`Could not import: ${e instanceof Error ? e.message : e}`);
    }
  }

  const available = team.slots
    .map((s, i) => (s.cardId && slotKey(i) ? slotKey(i) : null))
    .filter((x): x is string => x !== null);

  const slot = team.slots[activeSlot];
  const activeStats = result?.stats.find((x) => x.slot === `P${activeSlot + 1}`) ?? null;

  return (
    <div className="flex flex-col gap-3">
      {/* fight bar */}
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-lg border border-border bg-background">
        <select
          value={team.bossId === null ? '' : String(team.bossId)}
          onChange={(e) =>
            setTeam((t) => ({ ...t, bossId: e.target.value ? Number(e.target.value) : null }))
          }
          className="px-2 py-1 bg-surface border border-border rounded text-primary text-sm"
        >
          {BOSSES.map((b) => (
            <option key={b.id === null ? 'dummy' : b.id} value={b.id === null ? '' : b.id}>
              {b.name}
            </option>
          ))}
        </select>

        {/* Cast policy. 'Groups' plays the rotation the player built below;
            'Buff & Dump' ignores it and runs the engine's own rotation, which is what
            the tier lists run -- so it answers "is my rotation better than that one?".
            NOT labelled "Optimized": it loses to a good set of groups often enough
            that the word was reading as a promise. NOT "Auto" either -- the game has
            its own auto-battle and this is not it. The label names the mechanic:
            pool orbs, cast the buffers, dump the carries inside the buff window.
            'Planner' values each cast per orb and picks a burst, a chain of damage-up
            windows, or a long cycle that recasts the carry at escalated cost.
            'Best of' runs Buff & Dump, the Planner and your groups on the same seeds and
            shows whichever scored highest -- still not "Auto", for the reason above. */}
        <label className="flex items-center gap-2 text-xs text-secondary">
          Casting
          <select
            value={team.scheduler}
            onChange={(e) =>
              setTeam((t) => ({ ...t, scheduler: e.target.value as CastPolicy }))
            }
            className="px-2 py-1 bg-surface border border-border rounded text-primary text-sm"
            title="Best of: runs Buff & Dump, the Planner and your groups, shows the best. Groups: run the cast groups below. Planner: the engine plans its own rotation. Planner, my groups: your groups decide who casts together; the planner orders them and repeats carries. Buff & Dump: pool orbs, buff, then dump the carries on a ~21s beat."
          >
            <option value="auto">Best of</option>
            <option value="group">Groups</option>
            <option value="plan">Planner</option>
            <option value="plan_groups">Planner, my groups</option>
            <option value="cadence">Buff &amp; Dump</option>
          </select>
        </label>

        {team.bossId !== null && (
          <label className="flex items-center gap-2 text-xs text-secondary">
            Lv
            <input
              type="number"
              min={1}
              max={30}
              value={team.bossLevel}
              onChange={(e) => setTeam((t) => ({ ...t, bossLevel: Number(e.target.value) }))}
              className="w-14 px-2 py-1 bg-surface border border-border rounded text-primary text-sm"
            />
          </label>
        )}

        <label className="flex items-center gap-2 text-xs text-secondary">
          Runs
          <input
            type="number"
            min={1}
            max={20}
            value={team.iters}
            onChange={(e) =>
              setTeam((t) => ({ ...t, iters: Math.max(1, Number(e.target.value)) }))
            }
            className="w-14 px-2 py-1 bg-surface border border-border rounded text-primary text-sm"
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-secondary">
          Seed
          {/* Random = a fresh fight each run. Untick to pin one, or click the seed
              under the result to lock in what you just saw. */}
          <input
            type="number"
            min={0}
            disabled={team.seed === null}
            value={team.seed ?? ''}
            onChange={(e) =>
              setTeam((t) => ({ ...t, seed: Math.max(0, Number(e.target.value)) }))
            }
            className="w-20 px-2 py-1 bg-surface border border-border rounded text-primary text-sm disabled:opacity-40"
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-secondary">
          <input
            type="checkbox"
            checked={team.seed === null}
            onChange={(e) =>
              setTeam((t) => ({ ...t, seed: e.target.checked ? null : (result?.seed ?? 0) }))
            }
          />
          Random
        </label>
        <label className="flex items-center gap-2 text-xs text-secondary">
          Seconds
          <input
            type="number"
            min={10}
            max={600}
            step={10}
            value={team.timeLimit}
            onChange={(e) =>
              setTeam((t) => ({ ...t, timeLimit: Math.max(10, Number(e.target.value)) }))
            }
            className="w-16 px-2 py-1 bg-surface border border-border rounded text-primary text-sm"
          />
        </label>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          {shareNote && <span className="text-xs text-secondary">{shareNote}</span>}
          {SAVE_SLOTS.map((n) => (
            <span key={n} className="flex items-center rounded border border-border">
              <button
                type="button"
                onClick={() => saveToSlot(n)}
                title={`Save this team to slot ${n} (this browser only)`}
                className="px-2 py-1 text-xs text-secondary hover:text-primary"
              >
                S{n}
              </button>
              <button
                type="button"
                onClick={() => loadFromSlot(n)}
                disabled={!filledSaves.includes(n)}
                title={
                  filledSaves.includes(n) ? `Load slot ${n}` : `Slot ${n} is empty`
                }
                className="px-2 py-1 text-xs text-secondary border-l border-border hover:text-primary disabled:opacity-40"
              >
                L{n}
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={shareLink}
            title="Copy a link that opens this exact team, boss and settings. The address bar always holds it too."
            className="px-2 py-1 rounded border border-border text-xs text-secondary hover:text-primary"
          >
            Share
          </button>
          <button
            type="button"
            onClick={exportTeam}
            className="px-2 py-1 rounded border border-border text-xs text-secondary hover:text-primary"
          >
            Export
          </button>
          <button
            type="button"
            onClick={() => setImportOpen((v) => !v)}
            className="px-2 py-1 rounded border border-border text-xs text-secondary hover:text-primary"
          >
            Import
          </button>
          <button
            type="button"
            onClick={suggestGroups}
            disabled={running || filled === 0}
            title="Work out which skills are worth casting, and put them in a group."
            className="px-2 py-1 rounded border border-border text-xs text-secondary hover:text-primary disabled:opacity-50"
          >
            Suggest groups
          </button>
          <button
            type="button"
            onClick={run}
            disabled={running || filled === 0}
            className="px-4 py-1.5 rounded-lg bg-accent text-white text-sm font-medium disabled:opacity-50"
          >
            {running ? status || 'Running…' : 'Run'}
          </button>
        </div>
      </div>

      {importOpen && (
        <div className="p-2 rounded-lg border border-border bg-background">
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="Paste exported team JSON here"
            rows={4}
            className="w-full px-2 py-1 bg-surface border border-border rounded text-primary text-xs font-mono"
          />
          <div className="flex gap-2 mt-2">
            <button
              type="button"
              onClick={importTeam}
              disabled={!importText.trim()}
              className="px-2 py-1 rounded bg-accent text-white text-xs disabled:opacity-50"
            >
              Load team
            </button>
            <button
              type="button"
              onClick={() => {
                setImportOpen(false);
                setImportText('');
              }}
              className="px-2 py-1 rounded border border-border text-xs text-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* step bar — phone and tablet only */}
      <div className="flex xl:hidden border-b border-border">
        {STEPS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setStep(t.key);
              // The sub-tabs do not exist at this width, so the timeline step must
              // put the output panel on the timeline itself.
              if (t.key === 'timeline') setTab('timeline');
            }}
            className={`flex-1 text-sm py-2 -mb-px border-b-2 ${
              step === t.key
                ? 'border-accent text-primary font-medium'
                : 'border-transparent text-secondary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 xl:grid-cols-[17rem_minmax(0,1fr)_18rem]">
        {/* ---------- team ---------- */}
        <section
          className={`${step === 'team' ? 'flex' : 'hidden'} xl:flex flex-col gap-2`}
        >
          <div className="flex items-center">
            <h2 className="text-sm font-medium text-primary">Team</h2>
            <span className="ml-auto text-xs text-secondary">{filled} / 7</span>
          </div>

          <TeamSlotTabs
            active={activeSlot}
            onSelect={setActiveSlot}
            cardAt={(i) => {
              const id = team.slots[i]?.cardId;
              return (id && byId.get(id)) || null;
            }}
            assistAt={(i) => {
              const id = team.slots[i]?.assistId;
              return (id && byId.get(id)) || null;
            }}
            bondCountAt={(i) => team.slots[i]?.bonds.length || 0}
          />

          <div className="p-3 rounded-lg border border-border bg-background flex flex-col gap-3">
            <div className="flex items-center">
              <span className="text-xs text-secondary">{SLOT_LABELS[activeSlot]}</span>
              {slot?.cardId && (
                <button
                  type="button"
                  onClick={() =>
                    patchSlot(activeSlot, { cardId: null, assistId: null, bonds: [] })
                  }
                  className="ml-auto text-xs text-secondary hover:text-primary"
                >
                  Clear slot
                </button>
              )}
            </div>

            <CardSelector
              cards={battleCards}
              selectedId={slot?.cardId ?? null}
              onSelect={(id) => patchSlot(activeSlot, { cardId: id })}
              label=""
            />
            <CardSelector
              cards={assistCards}
              selectedId={slot?.assistId ?? null}
              onSelect={(id) => patchSlot(activeSlot, { assistId: id })}
              label="Assist"
              placeholder="Search assists..."
            />

            <div>
              <div className="text-xs text-secondary mb-1.5">Bonds — 2 free slots</div>
              <BondPicker
                bonds={slot?.bonds ?? []}
                onChange={(bonds: BondSlot[]) => patchSlot(activeSlot, { bonds })}
              />
              <p className="text-[10px] text-secondary/70 mt-2 leading-relaxed">
                {activeSlot > HELPER_INDEX
                  ? 'Reserves contribute passives only — their bonds do nothing.'
                  : 'An ATK bond raises this card in max-ATK buff targeting — it decides who receives a ranked buff.'}
              </p>
            </div>

            {activeStats && (
              <div className="pt-2 border-t border-border/60">
                <div className="text-xs text-secondary mb-1.5">Opening stats</div>
                <CardStats stats={activeStats} compact />
              </div>
            )}
          </div>
        </section>

        {/* ---------- rotation + output ---------- */}
        <section
          className={`${
            step === 'rotation' || step === 'timeline' ? 'flex' : 'hidden'
          } xl:flex flex-col gap-3 min-w-0`}
        >
          <div className={`${step === 'rotation' ? 'block' : 'hidden'} xl:block`}>
            <h2 className="text-sm font-medium text-primary mb-2 xl:block hidden">
              Rotation
            </h2>
            {(team.scheduler === 'cadence' || team.scheduler === 'plan') && (
              <p className="text-[11px] text-secondary mb-2 px-2 py-1.5 rounded border border-border bg-surface">
                Casting is set to{' '}
                <strong className="text-primary">
                  {team.scheduler === 'plan' ? 'Planner' : 'Buff & Dump'}
                </strong>{' '}
                — the engine runs its own rotation and these groups are not used. They
                are kept, so switch back to Groups to compare.
              </p>
            )}
            {result?.plan && (
              <div className="text-[11px] text-secondary mb-2 px-2 py-1.5 rounded border border-border bg-surface">
                <p>
                  The planner ran a{' '}
                  <strong className="text-primary">
                    {result.plan[0] === 'cycle'
                      ? `${result.plan[1][1].length}-cast cycle every ~40s`
                      : result.plan[0] === 'timeline' && result.rotation
                        ? `amp chain every ${result.rotation.cycle}s`
                        : result.plan[0]}
                  </strong>
                  :{' '}
                  {result.plan[0] === 'timeline' && result.rotation
                    ? result.plan[1]
                        .map(([s]) => `${nameOf(s)} +${result.rotation!.off[s]}s`)
                        .join(' → ')
                    : (result.plan[0] === 'cycle' ? [result.plan[1][1]] : result.plan[1])
                        .map((g) => g.map(nameOf).join(', '))
                        .join(' → ')}
                  .
                </p>
                {/* A chain is timed, not grouped: groups cannot reproduce it. */}
                {result.plan[0] !== 'timeline' && (
                  <>
                <button
                  type="button"
                  className="mt-1 text-accent hover:underline"
                  onClick={() =>
                    setTeam((t) => ({
                      ...t,
                      groups: planGroups(result.plan!),
                      scheduler: 'plan_groups',
                      planForce: result.plan_force ?? '',
                    }))
                  }
                >
                  Use these as my groups
                </button>{' '}
                <span className="text-secondary/70">
                  (with Planner, my groups, it scores the same)
                </span>
                  </>
                )}
              </div>
            )}
            {suggestion && (
              <div className="text-[11px] text-secondary mb-2 px-2 py-1.5 rounded border border-border bg-surface">
                <p className="mb-1">
                  Kept{' '}
                  <strong className="text-primary">
                    {suggestion.groups[0]
                      .map((s) => suggestion.info[s]?.name ?? s)
                      .join(', ')}
                  </strong>
                  {suggestion.dropped.length > 0 && (
                    <>
                      {' '}— left out{' '}
                      {suggestion.dropped
                        .map((s) => suggestion.info[s]?.name ?? s)
                        .join(', ')}
                      .
                    </>
                  )}
                </p>
                {/* The budget is the whole reason a group has a size at all, so say it
                    rather than letting the cut look arbitrary. */}
                <p className="mb-1">
                  {team.bossId !== null
                    ? 'At one orb every 5.5s and a cost that decays every 20s — a decay that pauses while the caster is stunned or frozen — '
                    : 'At one orb every 5s and a cost that decays every 20s, '}
                  {suggestion.cap} casts per cycle is all the team can fund. A fifth member
                  does not add casts — it takes them off your best cards.
                </p>
                <ul className="space-y-0.5">
                  {suggestion.trace.map((st, i) => (
                    <li key={i}>
                      {st.rejected
                        ? `stopped: adding ${suggestion.info[st.rejected]?.name ?? st.rejected} scored ${(st.score / 1e6).toFixed(1)}M, no better`
                        : st.swap
                          ? `${Object.entries(st.swap).map(([a, b]) => `${suggestion.info[a]?.name ?? a} retires for ${suggestion.info[b]?.name ?? b} once autos cap`).join('; ')} — ${(st.score / 1e6).toFixed(1)}M`
                          : `${st.added ? `+ ${suggestion.info[st.added]?.name ?? st.added}` : 'carries only'} — ${(st.score / 1e6).toFixed(1)}M`}
                    </li>
                  ))}
                </ul>
                {(suggestion.notes ?? []).map((n, i) => (
                  <p key={`note-${i}`} className="mt-1 text-amber-500">
                    {n}
                  </p>
                ))}
                {Object.keys(suggestion.swap).length > 0 && (
                  <p className="mt-1 text-amber-500">
                    The retire-and-replace above is not something the group editor can
                    express yet, so the group below is the version without it.
                  </p>
                )}
              </div>
            )}
            <div
              className={
                team.scheduler === 'cadence' || team.scheduler === 'plan'
                  ? 'opacity-50'
                  : undefined
              }
            >
              <SkillGroups
                available={available}
                groups={team.groups}
                onChange={(groups) => setTeam((t) => ({ ...t, groups, planForce: '' }))}
                swap={team.swap ?? {}}
                onSwapChange={(swap) => setTeam((t) => ({ ...t, swap }))}
                swapWhen={team.swapWhen ?? 'autos'}
                onSwapWhenChange={(swapWhen) => setTeam((t) => ({ ...t, swapWhen }))}
                cardOf={cardOf}
                assistOf={assistOf}
                nameOf={nameOf}
              />
            </div>
            <p className="text-[10px] text-secondary mt-2 leading-relaxed">
              Groups fire in order, and only when the lead card can cast at 1 orb — so a
              group repeats roughly every 20s on its own. Same group means fire together;
              to keep two cards apart, put them in different groups.
            </p>
            <p className="text-[10px] text-secondary/80 mt-1 leading-relaxed">
              <span className="text-secondary">Stuns and silences cost casts.</span> A card
              that is CC'd when its group fires is stepped over rather than holding the
              group up, and CC also pauses its orb-cost decay — so against a boss that
              applies it, expect fewer casts than a clean 20s cadence would suggest. The
              timeline shows each one.
            </p>
          </div>

          {/* The sub-tabs are desktop-only: on a phone Timeline is a step of its own
              and Opening stats is not offered at all. */}
          <div className="hidden xl:flex items-center gap-3 border-b border-border">
            <button
              type="button"
              onClick={() => setTab('timeline')}
              className={`text-sm pb-1.5 -mb-px border-b-2 ${
                tab === 'timeline'
                  ? 'border-accent text-primary font-medium'
                  : 'border-transparent text-secondary hover:text-primary'
              }`}
            >
              Battle timeline
            </button>
            <button
              type="button"
              onClick={() => setTab('stats')}
              className={`text-sm pb-1.5 -mb-px border-b-2 ${
                tab === 'stats'
                  ? 'border-accent text-primary font-medium'
                  : 'border-transparent text-secondary hover:text-primary'
              }`}
            >
              Opening stats
            </button>
            {result && (
              <span className="ml-auto text-[10px] text-secondary pb-1.5">
                {tab === 'timeline'
                  ? `example run · ${result.timeline?.length ?? 0} events`
                  : 'after abilities, bonds and assists — before anyone acts'}
              </span>
            )}
          </div>

          <div className={`${step === 'timeline' ? 'block' : 'hidden'} xl:block min-w-0`}>
            {!result && (
              <div className="p-3 rounded-lg border border-border bg-background text-sm text-secondary">
                {running ? 'Simulating…' : 'Pick a team and run a simulation.'}
              </div>
            )}
            {result && tab === 'timeline' && (
              <Timeline events={result.timeline} nameOf={nameOf} />
            )}
            {/* Desktop only: the table needs seven columns of room. */}
            {result && tab === 'stats' && (
              <div className="hidden xl:block">
                <StatsTable stats={result.stats} />
              </div>
            )}
          </div>
        </section>

        {/* ---------- results ---------- */}
        <section className={`${step === 'result' ? 'block' : 'hidden'} xl:block min-w-0`}>
          <SimResults result={result} running={running} error={error} nameOf={nameOf} />
        </section>
      </div>
    </div>
  );
}
