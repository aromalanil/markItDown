import { useEffect } from "react";
import styled from "@emotion/styled";
import { LuX } from "react-icons/lu";

interface ToastProps {
  open: boolean;
  message: string;
  onClose: () => void;
  autoHideDuration?: number;
  tone?: "success" | "info" | "neutral";
  actionLabel?: string;
  onAction?: () => void;
}

/** Compact floating notification banner replacing heavy Material Snackbar/Alert chrome. */
export function Toast({
  open,
  message,
  onClose,
  autoHideDuration = 3000,
  tone = "neutral",
  actionLabel,
  onAction,
}: ToastProps) {
  useEffect(() => {
    if (!open || autoHideDuration <= 0) {
      return;
    }

    const timer = window.setTimeout(onClose, autoHideDuration);
    return () => {
      window.clearTimeout(timer);
    };
  }, [open, autoHideDuration, onClose]);

  if (!open) {
    return null;
  }

  return (
    <ToastContainer role="status" aria-live="polite">
      <StatusDot tone={tone} aria-hidden="true" />
      <ToastMessage>{message}</ToastMessage>
      {actionLabel && onAction && (
        <ToastActionButton type="button" onClick={onAction}>
          {actionLabel}
        </ToastActionButton>
      )}
      <ToastCloseButton
        type="button"
        onClick={onClose}
        aria-label="Close notification"
      >
        <LuX aria-hidden="true" />
      </ToastCloseButton>
    </ToastContainer>
  );
}

const ToastContainer = styled.div`
  position: fixed;
  left: 50%;
  bottom: calc(1.25rem + env(safe-area-inset-bottom));
  transform: translateX(-50%);
  z-index: 1400;
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  max-width: calc(100vw - 2rem);
  padding: 0.625rem 0.75rem 0.625rem 0.875rem;
  border-radius: 0.5rem;
  background-color: #1f2328;
  color: #f6f8fa;
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
  font-size: 0.875rem;
  line-height: 1.3;

  .dark & {
    background-color: #2f323a;
    color: #e4e6eb;
    border-color: #424652;
  }
`;

const StatusDot = styled("span", {
  shouldForwardProp: (prop) => prop !== "tone",
})<{ tone: "success" | "info" | "neutral" }>`
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  flex-shrink: 0;
  background-color: ${({ tone }) => {
    if (tone === "success") {
      return "#3fb950";
    }
    if (tone === "info") {
      return "var(--link-color)";
    }
    return "#9ba1ab";
  }};
`;

const ToastMessage = styled.span`
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ToastActionButton = styled.button`
  background-color: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 0.375rem;
  padding: 0.25rem 0.625rem;
  font-family: inherit;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;

  &:hover {
    background-color: rgba(255, 255, 255, 0.2);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 2px;
  }
`;

const ToastCloseButton = styled.button`
  background: transparent;
  color: #9ba1ab;
  border: none;
  border-radius: 0.375rem;
  padding: 0.2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  cursor: pointer;
  flex-shrink: 0;

  &:hover {
    color: #ffffff;
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 2px;
  }
`;
