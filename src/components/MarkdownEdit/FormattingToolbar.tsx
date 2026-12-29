import { useState, type KeyboardEvent } from "react";
import styled from "@emotion/styled";
import {
  LuBold,
  LuCode,
  LuHeading2,
  LuItalic,
  LuLink,
  LuList,
  LuStrikethrough,
  LuTextQuote,
} from "react-icons/lu";
import type { MarkdownFormat } from "./formatMarkdown";

const tools = [
  { format: "bold", label: "Bold", Icon: LuBold },
  { format: "italic", label: "Italic", Icon: LuItalic },
  { format: "strike", label: "Strikethrough", Icon: LuStrikethrough },
  { format: "code", label: "Inline code", Icon: LuCode },
  { format: "link", label: "Insert link", Icon: LuLink },
  { format: "heading", label: "Heading 2", Icon: LuHeading2 },
  { format: "quote", label: "Block quote", Icon: LuTextQuote },
  { format: "list", label: "Bulleted list", Icon: LuList },
] as const;

interface FormattingToolbarProps {
  onFormat: (format: MarkdownFormat) => void;
}

export function FormattingToolbar({ onFormat }: FormattingToolbarProps) {
  const [active, setActive] = useState(0);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { key } = event;
    const next = {
      ArrowLeft: (active + tools.length - 1) % tools.length,
      ArrowRight: (active + 1) % tools.length,
      Home: 0,
      End: tools.length - 1,
    }[key];
    if (next === undefined) return;
    event.preventDefault();
    event.currentTarget.querySelectorAll("button")[next].focus();
  };

  return (
    <Toolbar
      role="toolbar"
      aria-label="Markdown formatting"
      onKeyDown={handleKeyDown}
    >
      {tools.map(({ format, label, Icon }, index) => (
        <ToolButton
          key={format}
          type="button"
          title={label}
          aria-label={label}
          tabIndex={active === index ? 0 : -1}
          onFocus={() => setActive(index)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onFormat(format)}
        >
          <Icon aria-hidden="true" />
        </ToolButton>
      ))}
    </Toolbar>
  );
}

const Toolbar = styled.div`
  display: grid;
  grid-template-columns: repeat(${tools.length}, minmax(1.875rem, 2.5rem));
  flex-shrink: 0;
  overflow-x: auto;
  padding: 0.25rem 0.5rem;
  border-bottom: 1px solid var(--table-border-color);
  background-color: var(--body-color);
`;

const ToolButton = styled.button`
  display: grid;
  place-items: center;
  height: 2rem;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--muted-text-color);
  font-size: 1rem;
  cursor: pointer;

  &:hover,
  &:active {
    background-color: var(--body-accent-color);
    color: var(--primary-text-color);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: -2px;
  }

  @media screen and (max-width: 899.95px) {
    height: 2.5rem;
  }
`;
