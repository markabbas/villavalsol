import { inlineRuns } from '../lib/markdown';

export function Inline({ text }: { text: string }) {
  return (
    <>
      {inlineRuns(text).map((r, i) =>
        r.fill ? (
          <span key={i} className="fill" title="Complete this field">
            {r.text}
          </span>
        ) : r.bold ? (
          <strong key={i}>{r.text}</strong>
        ) : (
          <span key={i}>{r.text}</span>
        ),
      )}
    </>
  );
}
