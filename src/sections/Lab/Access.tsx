import { Check, Lock, X } from "lucide-react";
import { useEffect, useState } from "react";
import { labs } from "../../content";
import {
  actions,
  createSystem,
  deploy,
  grantedBy,
  isWaiting,
  moveRules,
  roles,
  toggleGrant,
  type Action,
  type Policy,
  type Role,
} from "../../lab/access";
import { noteEvent } from "../../trace/trace";
import LabWindow from "./LabWindow";

const DEPLOY_MS = 4000;
const choice = "cursor-pointer rounded-control border px-3.5 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent";
const chosen = "border-accent bg-accent text-canvas";
const notChosen = "border-panel-border text-ink-muted hover:border-accent hover:text-ink";

function Choices<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm text-ink-muted">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className={`${choice} ${option.value === value ? chosen : notChosen}`}>
            <input
              type="radio"
              name={name}
              value={option.value}
              className="sr-only"
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Access() {
  const [system, setSystem] = useState(createSystem);
  const [role, setRole] = useState<Role>("Viewer");
  const [tried, setTried] = useState<Action | null>(null);
  const [building, setBuilding] = useState<Policy | null>(null);
  const waiting = isWaiting(system);
  const inCode = system.rulesIn === "code";

  useEffect(() => {
    if (!building) return;
    const timer = setTimeout(() => {
      setSystem((current) => deploy(current, building));
      setBuilding(null);
    }, DEPLOY_MS);
    return () => clearTimeout(timer);
  }, [building]);

  const by = tried && grantedBy(system.live, role, tried);
  const verdict = !tried
    ? "Pick a role and try an action."
    : by
      ? `200 Allowed. ${by === role ? `${role} has this permission.` : `${role} includes everything ${by} may do.`}`
      : `403 Refused. No rule gives ${role} this permission.`;

  return (
    <LabWindow id="lab-access" {...labs.access} className="lg:col-span-2">
      <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
        <div className="rounded-control border border-panel-border bg-canvas p-4 md:p-5">
          <Choices
            legend="Use the portal as"
            name="access-role"
            options={roles.map((item) => ({ value: item, label: item }))}
            value={role}
            onChange={setRole}
          />
          <ul className="mt-4 space-y-2">
            {actions.map((action) => {
              const allowed = grantedBy(system.live, role, action) !== null;
              return (
                <li key={action}>
                  <button
                    onClick={() => {
                      setTried(action);
                      noteEvent(allowed ? `allowed: ${action}` : `403: ${action}`);
                    }}
                    className={`flex w-full items-center justify-between rounded-control border px-4 py-2.5 text-left text-sm transition-colors ${
                      allowed ? "border-good/60 text-ink hover:bg-good/10" : "border-panel-border text-ink-faint hover:border-alarm/60"
                    }`}
                  >
                    {action}
                    {allowed ? <Check size={16} className="text-good" /> : <Lock size={14} />}
                    <span className="sr-only">{allowed ? "(allowed)" : "(locked)"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p
            role="status"
            className={`mt-4 min-h-[2.75rem] font-mono text-xs leading-relaxed ${!tried ? "text-ink-muted" : by ? "text-good" : "text-alarm"}`}
          >
            {verdict}
          </p>
        </div>

        <div className="flex min-w-0 flex-col">
          <table className="w-full table-fixed text-sm">
            <caption className="mb-2 text-left text-ink-muted">The rules. Click a box to change one.</caption>
            <thead>
              <tr className="border-b border-panel-border">
                <th scope="col" className="w-[34%] sm:w-[37%] py-2 text-left text-xs font-normal text-ink-faint">
                  Permission
                </th>
                {roles.map((item) => (
                  <th
                    key={item}
                    scope="col"
                    className={`py-2 text-center text-xs font-medium max-[360px]:text-[10px] ${item === role ? "text-accent" : "text-ink-muted"}`}
                  >
                    {item}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {actions.map((action) => (
                <tr key={action} className="border-b border-panel-border/60">
                  <th scope="row" className="py-1.5 pr-2 text-left font-normal text-ink">
                    {action}
                  </th>
                  {roles.map((item) => {
                    const source = grantedBy(system.policy, item, action);
                    const inherited = source !== null && source !== item;
                    const pending = source !== grantedBy(system.live, item, action);
                    return (
                      <td key={item} className={`py-1.5 text-center ${item === role ? "bg-accent/5" : ""}`}>
                        <button
                          role="checkbox"
                          aria-checked={source !== null}
                          aria-label={`${item}: ${action}${inherited ? `, from ${source}` : ""}${pending ? ", not live yet" : ""}`}
                          title={inherited ? `Comes from ${source}` : undefined}
                          disabled={inherited}
                          onClick={() => setSystem(toggleGrant(system, item, action))}
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-control border transition-colors ${
                            inherited
                              ? "border-transparent text-ink-faint"
                              : source
                                ? "border-good bg-good/15 text-good"
                                : "border-panel-border text-ink-faint hover:border-accent"
                          } ${pending ? "outline-dashed outline-1 outline-offset-2 outline-alarm" : ""}`}
                        >
                          {source ? <Check size={16} /> : <X size={14} className="opacity-50" />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <Choices
              legend="Where the rules live"
              name="access-rules"
              options={[
                { value: "service", label: "Central service" },
                { value: "code", label: "In the code" },
              ]}
              value={system.rulesIn}
              onChange={(rulesIn) => {
                setBuilding(null);
                setSystem(moveRules(system, rulesIn));
              }}
            />
            {inCode && (
              <button
                className="btn-primary relative overflow-hidden !px-4 !py-2 disabled:opacity-60"
                disabled={!waiting || building !== null}
                onClick={() => {
                  setBuilding(system.policy);
                  noteEvent("redeployed the portal");
                }}
              >
                {building ? "Deploying..." : "Redeploy the portal"}
                {building && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-canvas/70"
                    style={{ animation: `grow-x ${DEPLOY_MS}ms linear forwards` }}
                  />
                )}
              </button>
            )}
          </div>
          <p className="mt-4 text-sm text-ink-muted" role="status">
            {!inCode
              ? "The portal asks the service each time, so a change works at once. Nothing is redeployed."
              : waiting
                ? "Your change is only in the code. The running portal still obeys the old rules until it is redeployed."
                : "The rules are part of the program. Change one and see what happens."}
          </p>
        </div>
      </div>
    </LabWindow>
  );
}
