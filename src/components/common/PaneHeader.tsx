import type { ReactNode } from "react";
import styled from "@emotion/styled";

interface PaneHeaderProps {
  title: string;
  children: ReactNode;
}

/** Shared tonal workbench header bar for desktop split panes. */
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
  label?: string;
  disabled?: boolean;
  tone?: "default" | "danger";
  surface?: "header" | "toolbar";
}

/** Crisp bordered action button used inside desktop PaneHeader and compact tab toolbar. */
export function PaneActionButton({
  title,
  onClick,
  icon,
  label,
  disabled = false,
  tone = "default",
  surface = "header",
}: PaneActionButtonProps) {
  return (
    <ActionButton
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      tone={tone}
      surface={surface}
      hasLabel={Boolean(label)}
    >
      {icon}
      {label && <ActionLabel>{label}</ActionLabel>}
    </ActionButton>
  );
}

/** Shared flex column container for editor and preview panes. */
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
  height: 100%;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const SectionTitle = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 0.75rem 0 1.25rem;
  height: 2.5rem;
  width: 100%;
  background-color: var(--body-accent-color);
  border-bottom: 1px solid var(--table-border-color);
  color: var(--muted-text-color);
  transition:
    background-color var(--color-transition),
    border-color var(--color-transition),
    color var(--color-transition);

  * {
    user-select: none;
  }
`;

const SectionHeading = styled.h3`
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  margin: 0;
`;

const RightSection = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  height: 100%;
`;

const ActionButton = styled("button", {
  shouldForwardProp: (prop) =>
    prop !== "tone" && prop !== "surface" && prop !== "hasLabel",
})<{ tone: "default" | "danger"; surface: "header" | "toolbar"; hasLabel: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  cursor: pointer;
  border-radius: 6px;
  border: 1px solid var(--table-border-color);
  background-color: var(--body-color);
  color: ${({ hasLabel }) =>
    hasLabel ? "var(--primary-text-color)" : "var(--muted-text-color)"};
  min-width: ${({ surface }) => (surface === "toolbar" ? "2.5rem" : "1.875rem")};
  height: ${({ surface }) => (surface === "toolbar" ? "2.5rem" : "1.875rem")};
  padding: ${({ hasLabel }) => (hasLabel ? "0 0.6875rem" : "0")};
  font-family: inherit;
  font-size: ${({ surface }) => (surface === "toolbar" ? "1rem" : "0.95rem")};
  font-weight: 500;
  transition:
    color 150ms ease,
    background-color var(--color-transition),
    border-color 150ms ease,
    transform 100ms ease,
    opacity 150ms ease;

  &:hover:not(:disabled) {
    background-color: ${({ tone }) =>
      tone === "danger"
        ? "rgba(211, 47, 47, 0.08)"
        : "var(--elevated-surface-color)"};
    border-color: ${({ tone }) =>
      tone === "danger" ? "#d32f2f" : "var(--muted-text-color)"};
    color: ${({ tone }) =>
      tone === "danger" ? "#d32f2f" : "var(--primary-text-color)"};
  }

  .dark &:hover:not(:disabled) {
    background-color: ${({ tone }) =>
      tone === "danger"
        ? "rgba(248, 113, 113, 0.14)"
        : "var(--elevated-surface-color)"};
    border-color: ${({ tone }) =>
      tone === "danger" ? "#f87171" : "var(--muted-text-color)"};
    color: ${({ tone }) =>
      tone === "danger" ? "#f87171" : "var(--primary-text-color)"};
  }

  &:active:not(:disabled) {
    transform: scale(0.96);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.38;
    cursor: not-allowed;
  }

  @media screen and (max-width: 399.95px) {
    padding: 0;
  }
`;

const ActionLabel = styled.span`
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1;

  @media screen and (max-width: 399.95px) {
    display: none;
  }
`;
