import type { ReactNode } from "react";
import Tooltip from "@mui/material/Tooltip";

interface PaneHeaderProps {
  title: string;
  children: ReactNode;
}

/** Shared section header bar for editor and preview panes. */
export function PaneHeader({ title, children }: PaneHeaderProps) {
  return (
    <div className="section-title">
      <h3>{title}</h3>
      <div className="right-section">{children}</div>
    </div>
  );
}

interface PaneActionButtonProps {
  title: string;
  onClick: () => void;
  icon: ReactNode;
}

/** Accessible icon action button with tooltip used inside PaneHeader. */
export function PaneActionButton({
  title,
  onClick,
  icon,
}: PaneActionButtonProps) {
  return (
    <Tooltip title={title}>
      <button
        type="button"
        onClick={onClick}
        className="btn"
        aria-label={title}
      >
        {icon}
      </button>
    </Tooltip>
  );
}
