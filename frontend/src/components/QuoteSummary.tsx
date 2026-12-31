import "./QuoteSummary.css";
import { fields, stages, groupDigits } from "../pages/calculator";
import type { CreateQuoteRequest } from "../types/quote";
export function QuoteSummary({
  data,
  onEdit,
}: {
  data: CreateQuoteRequest;
  onEdit?: (index: number) => void;
}) {
  return (
    <div className="summaries">
      {stages.map(({ title, fields: keys }, i) => (
        <section key={title}>
          <div>
            <h2>{title}</h2>
            {onEdit && (
              <button
                type="button"
                aria-label={"Edit " + title}
                onClick={() => onEdit(i)}
              >
                Edit
              </button>
            )}
          </div>
          <dl>
            {keys.map((key) => {
              const value = data[key];
              const [pounds, pence] = String(value).split(".");
              return (
                <div key={key}>
                  <dt>{fields[key].label}</dt>
                  <dd>
                    {typeof value === "number"
                      ? value
                      : "£" +
                        groupDigits(pounds) +
                        (Number(pence) ? "." + pence.padEnd(2, "0") : "")}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      ))}
    </div>
  );
}
