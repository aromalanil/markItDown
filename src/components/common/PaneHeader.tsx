import type { ReactNode } from "react";
import styled from "@emotion/styled";
import Tooltip from "@mui/material/Tooltip";

interface PaneHeaderProps {
  title: string;
  children: ReactNode;
}

/** Shared section header bar for editor and preview panes. */
export function PaneHeader({ title, children }: PaneHeaderProps) {
  return (
    <SectionTitle>
      <SectionHeading>{title}</SectionHeading>
      <RightSection>{children}</RightSection>
    </SectionTitle>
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
      <ActionButton type="button" onClick={onClick} aria-label={title}>
        {icon}
      </ActionButton>
    </Tooltip>
  );
}

/** Shared container layout for split editor and preview panes. */
export function PaneContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <StyledPaneContainer className={className}>{children}</StyledPaneContainer>
  );
}

const StyledPaneContainer = styled.div`
  width: 100%;
  min-width: 0;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  position: relative;

  @media screen and (max-width: 600px) {
    padding: 1rem 1.3rem;
    width: 100% !important;
  }

  @media screen and (min-width: 600px) {
    height: 100% !important;
  }
`;

const SectionTitle = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.8rem;
  padding: 0 1rem;
  height: 2.5rem;
  width: 100%;
  background-color: var(--accent-color);
  transition: background-color var(--color-transition);
  color: var(--nav-section-text-color);
  text-transform: uppercase;

  * {
    user-select: none;
  }
`;

const SectionHeading = styled.h3`
  font-weight: 600;
  margin: 0;
`;

const RightSection = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
`;

const ActionButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1.1rem;
  border-radius: 0.3rem;
  color: var(--nav-item-color);
  background-color: var(--primary-color);
  border: none;
  margin: 0 0.5rem;
  padding: 0.4rem;
  transition:
    color var(--color-transition),
    background-color var(--color-transition),
    filter 200ms ease;

  &:hover {
    filter: brightness(1.1);
  }

  &:focus {
    outline: none;
    filter: brightness(0.9);
  }
`;
