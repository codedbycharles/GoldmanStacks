import { Icon } from "../components/Icon";
import { useLayoutEffect, useRef, useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import {
  fields,
  groupDigits,
  payload,
  stages,
  validate,
  type Draft,
} from "./calculator";
import { QuoteSummary } from "../components/QuoteSummary";
import { createQuote } from "../services/quotes";
import { failure } from "../services/messages";
import "./NewQuotePage.css";
const review = stages.length;
const titles = [...stages.map((stage) => stage.title), "Review details"];
const initial = Object.fromEntries(
  Object.keys(fields).map((key) => [key, ""]),
) as Draft;
function useQuoteForm() {
  const [form, setForm] = useState(initial);
  const [step, setStep] = useState(0);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<Partial<Draft>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const navigate = useNavigate();
  const stage = stages[step];
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step]);
  function go(index: number, edit = false) {
    setStep(index);
    setErrors({});
    setEditing(edit);
    setMessage("");
  }
  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    for (const part of stage ? [stage] : stages) {
      const invalid = part.fields.filter((k) => validate(k, form[k]));
      if (invalid.length) {
        go(stages.indexOf(part), editing || step === review);
        setErrors(
          Object.fromEntries(invalid.map((k) => [k, validate(k, form[k])])),
        );
        requestAnimationFrame(() =>
          document.getElementById(invalid[0])?.focus(),
        );
        return;
      }
    }
    if (stage) {
      go(editing ? review : step + 1);
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const { quote } = await createQuote(payload(form));
      navigate("/quotes/" + quote.id, {
        replace: true,
        state: { calculated: true },
      });
    } catch (error) {
      setMessage(failure(error));
    } finally {
      setBusy(false);
    }
  }
  function update(key: keyof Draft, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  }
  return {
    form,
    step,
    stage,
    editing,
    errors,
    message,
    busy,
    heading,
    submit,
    go,
    update,
    back: () => (step ? go(step - 1) : navigate("/life-cover")),
  };
}
export function NewQuotePage() {
  const {
    form,
    step,
    stage,
    editing,
    errors,
    message,
    busy,
    heading,
    submit,
    go,
    update,
    back,
  } = useQuoteForm();
  return (
    <form className="calculator" noValidate onSubmit={submit}>
      <ol className="progress" aria-label="Calculation progress">
        {titles.map((title, i) => (
          <li
            key={title}
            aria-current={i === step ? "step" : undefined}
            className={i < step ? "done" : ""}
          >
            <span>0{i + 1}</span>
            {title}
          </li>
        ))}
      </ol>
      <div className="mobile compact" aria-hidden="true">
        <b>{step + 1} / 4</b>
        {titles[step]}
      </div>
      <div>
        <h1 ref={heading} tabIndex={-1}>
          {stage?.heading ?? "Measure twice. Calculate once."}
        </h1>
        <p className="muted">
          {stage?.hint ??
            "Check your answers. Calculating cover saves this quote as a fixed snapshot."}
        </p>
      </div>
      {stage ? (
        <div className="questions">
          {stage.fields.map((key) => {
            const { label, range, hint, optional } = fields[key];
            const money = !range;
            return (
              <div className="field" key={key}>
                <label htmlFor={key}>
                  {label}
                  {optional ? " (optional)" : ""}
                </label>
                <div className="input-box">
                  {money && <span aria-hidden="true">£</span>}
                  <input
                    id={key}
                    name={key}
                    required={!optional}
                    inputMode="numeric"
                    type="text"
                    aria-label={
                      money
                        ? label + " in pounds" + (optional ? " (optional)" : "")
                        : undefined
                    }
                    aria-describedby={key + "-help"}
                    aria-invalid={!!errors[key]}
                    value={
                      money && /^\d+$/.test(form[key])
                        ? groupDigits(form[key])
                        : form[key]
                    }
                    onFocus={(e) => {
                      if (window.matchMedia("(max-width: 960px)").matches)
                        e.currentTarget.scrollIntoView({ block: "center" });
                    }}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const validGrouping = /^\d{1,3}(,\d{3})+$/.test(raw);
                      const editingFormatted =
                        form[key].length >= 4 &&
                        /^\d+$/.test(form[key]) &&
                        /^[\d,]+$/.test(raw);
                      const value =
                        money && (validGrouping || editingFormatted)
                          ? raw.replaceAll(",", "")
                          : raw;
                      update(key, value);
                    }}
                  />
                </div>
                <div id={key + "-help"}>
                  {hint && <small>{hint}</small>}
                  {errors[key] && (
                    <p role="alert" className="error">
                      {errors[key]}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <QuoteSummary
          data={payload(form)}
          onEdit={busy ? undefined : (i) => go(i, true)}
        />
      )}
      {message && (
        <p className="error" role="alert">
          {message}
        </p>
      )}
      <div className="form-actions">
        <button disabled={busy} type="button" onClick={back}>
          <Icon name="back" /> Back
        </button>
        <button type="submit" className="button" disabled={busy}>
          {busy
            ? "Consulting our imaginary actuaries…"
            : !stage
              ? "Calculate cover"
              : editing
                ? "Review changes"
                : "Continue"}
          {!busy && stage && !editing && <Icon name="forward" />}
        </button>
      </div>
    </form>
  );
}
