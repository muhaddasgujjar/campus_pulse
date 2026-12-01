import { answerBlocks, inlineRuns, linkify } from "@/lib/chat/format";

/** Text with tappable phone numbers and emails (DESIGN.md Section 10). */
function Linked({ text }: { text: string }) {
  return (
    <>
      {linkify(text).map((segment, index) =>
        segment.kind === "text" ? (
          <span key={index}>{segment.text}</span>
        ) : (
          <a key={index} href={segment.href} className="text-accent underline decoration-1 underline-offset-2">
            {segment.text}
          </a>
        ),
      )}
    </>
  );
}

/** Bold runs, each linkified. React escapes all text: no HTML from the model is ever rendered. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {inlineRuns(text).map((run, index) =>
        run.bold ? (
          <strong key={index} className="font-semibold text-primary">
            <Linked text={run.text} />
          </strong>
        ) : (
          <Linked key={index} text={run.text} />
        ),
      )}
    </>
  );
}

/**
 * A friendly answer (D15 amended 2026-12-01): paragraphs, "- " or "1. " lists and **bold**,
 * with tappable phones and emails. `trailing` (the streaming caret) follows the last block.
 */
export function AnswerText({ text, trailing }: { text: string; trailing?: React.ReactNode }) {
  const blocks = answerBlocks(text);
  if (blocks.length === 0) return <p className="m-0">{trailing}</p>;
  return (
    <>
      {blocks.map((block, index) => {
        const tail = index === blocks.length - 1 ? trailing : null;
        if (block.kind === "paragraph") {
          return (
            <p key={index} dir="auto" className="m-0 whitespace-pre-line">
              <Inline text={block.text} />
              {tail}
            </p>
          );
        }
        const List = block.ordered ? "ol" : "ul";
        return (
          <List
            key={index}
            dir="auto"
            className={`m-0 flex flex-col gap-1 ps-5 ${block.ordered ? "list-decimal" : "list-disc marker:text-gold"}`}
          >
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex} className="ps-1">
                <Inline text={item} />
                {itemIndex === block.items.length - 1 ? tail : null}
              </li>
            ))}
          </List>
        );
      })}
    </>
  );
}
