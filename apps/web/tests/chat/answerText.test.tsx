import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AnswerText } from "@/components/chat/AnswerText";

describe("AnswerText", () => {
  it("renders bold, a bullet list and tappable phones, never raw HTML", () => {
    const text =
      "Sure! Here's the breakdown:\n- **Tuition:** Rs 1,000 per credit hour\n- Call 042-1234567\n\n<b>not html</b>";
    const { container } = render(<AnswerText text={text} />);
    expect(screen.getByText("Tuition:", { selector: "strong span" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "042-1234567" })).toHaveAttribute("href", "tel:0421234567");
    expect(container.querySelector("b")).toBeNull();
    expect(screen.getByText("<b>not html</b>")).toBeInTheDocument();
  });

  it("puts the streaming caret after the last block", () => {
    const { container } = render(<AnswerText text={"One\n- a\n- b"} trailing={<span data-testid="caret" />} />);
    const items = container.querySelectorAll("li");
    expect(items[1]?.querySelector("[data-testid=caret]")).not.toBeNull();
  });
});
