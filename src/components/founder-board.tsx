import { useState } from "react";
import { useDesk } from "@/lib/desk";
import { RULES, ruleOn, ruleScore, type EvidenceFile, type RuleKey } from "@/lib/rules";

const LIMIT = 900_000;

export function FounderBoard({ editable }: { editable: boolean }) {
  const switches = useDesk((state) => state.switches);
  const records = useDesk((state) => state.records ?? {});
  const setSwitch = useDesk((state) => state.setSwitch);
  const setRecord = useDesk((state) => state.setRecord);
  const [notice, setNotice] = useState("");
  const score = ruleScore(switches);
  const groups = ["Shop", "Money", "Record"] as const;

  function store(key: RuleKey, file: File | undefined) {
    if (!file) return;
    if (file.size > LIMIT) {
      setNotice("Keep a stored file under 900 KB. The switch is unchanged.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result || "");
      setRecord(key, { name: file.name, type: file.type || "application/octet-stream", size: file.size, data, at: new Date().toISOString() });
      setNotice(`${file.name} stored. The switch was not moved.`);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div>
      <p className="text-sm text-pine">{score.on} of {score.total} rules are on. On is enough to operate. A file is optional. Off stops that step at once.</p>
      {notice ? <p className="mt-2 text-sm text-sage">{notice}</p> : null}
      {groups.map((group) => (
        <section key={group} className="mt-8">
          <h2 className="text-2xl text-pine">{group}</h2>
          <ul className="mt-3 grid gap-3">
            {RULES.filter((rule) => rule.group === group).map((rule) => {
              const on = ruleOn(switches, rule.key);
              const file = records[rule.key] as EvidenceFile | undefined;
              return (
                <li key={rule.key} className="border border-line bg-paper p-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="max-w-xl">
                      <h3 className="text-xl text-pine">{rule.title}</h3>
                      <p className="mt-1 text-sm text-sage">{rule.body}</p>
                    </div>
                    {editable ? (
                      <button
                        type="button"
                        className={`min-w-28 px-4 py-3 text-sm ${on ? "bg-pine text-cream" : "border border-line text-sage"}`}
                        aria-pressed={on}
                        onClick={() => setSwitch(rule.key, !on)}
                      >
                        {on ? "On" : "Off"}
                      </button>
                    ) : (
                      <p className={on ? "text-pine" : "text-sage"}>{on ? "On" : "Off"}</p>
                    )}
                  </div>
                  {rule.evidence ? (
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                      {file ? (
                        <a className="text-pine underline" href={file.data} download={file.name}>{file.name}</a>
                      ) : (
                        <span className="text-sage">No file stored.</span>
                      )}
                      {editable ? (
                        <>
                          <label className="border border-line px-3 py-2">
                            Store a file
                            <input
                              type="file"
                              className="sr-only"
                              onChange={(event) => {
                                store(rule.key, event.target.files?.[0]);
                                event.target.value = "";
                              }}
                            />
                          </label>
                          {file ? (
                            <button type="button" className="text-sage underline" onClick={() => setRecord(rule.key, null)}>
                              Remove file
                            </button>
                          ) : null}
                        </>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
