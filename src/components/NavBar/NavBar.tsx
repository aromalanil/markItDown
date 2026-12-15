import { useState } from "react";
import styled from "@emotion/styled";
import { LuGithub, LuMenu } from "react-icons/lu";
import MarkDownLogo from "../Logo/Logo";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import MobileDrawer from "../MobileDrawer/MobileDrawer";
import { useIsMobile } from "../../hooks/useIsMobile";

/** Developer Slate top workbench bar with brand accent border, desktop controls, and compact drawer trigger. */
function NavBar() {
  const isCompact = useIsMobile();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <Navbar>
      <NavLeft>
        {isCompact && (
          <MenuButton
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
          >
            <LuMenu aria-hidden="true" />
          </MenuButton>
        )}
        <Title>
          <MarkDownLogo />
          <span>markItDown</span>
        </Title>
      </NavLeft>

      {!isCompact && (
        <NavRight>
          <ThemeToggle />
          <GitHubLink
            href="https://github.com/aromalanil/markItDown"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
            title="GitHub repository"
          >
            <LuGithub aria-hidden="true" />
          </GitHubLink>
        </NavRight>
      )}

      {isCompact && (
        <MobileDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
        />
      )}
    </Navbar>
  );
}

const Navbar = styled.nav`
  margin: 0;
  border-top: 3px solid var(--primary-color);
  background-color: var(--body-accent-color);
  border-bottom: 1px solid var(--table-border-color);
  color: var(--primary-text-color);
  transition:
    background-color var(--color-transition),
    border-color var(--color-transition),
    color var(--color-transition);
  height: 3.75rem;
  padding: 0 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;

  * {
    user-select: none;
  }

  @media screen and (max-width: 639.95px) {
    height: 3.5rem;
    padding: 0 1rem;
  }
`;

const NavLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
`;

const MenuButton = styled.button`
  background-color: var(--body-color);
  border: 1px solid var(--table-border-color);
  border-radius: 6px;
  color: var(--primary-text-color);
  min-width: 40px;
  min-height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background-color var(--color-transition),
    border-color 150ms ease;

  &:hover {
    border-color: var(--muted-text-color);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 2px;
  }
`;

const Title = styled.h3`
  margin: 0;
  line-height: 1.2;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  font-size: 1.25rem;

  @media screen and (max-width: 639.95px) {
    gap: 0.5rem;
    font-size: 1.125rem;
  }
`;

const NavRight = styled.div`
  height: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const GitHubLink = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.125rem;
  height: 2.125rem;
  font-size: 1.05rem;
  border-radius: 6px;
  background-color: var(--body-color);
  color: var(--muted-text-color);
  border: 1px solid var(--table-border-color);
  transition:
    color 150ms ease,
    border-color 150ms ease,
    background-color var(--color-transition);

  &:hover {
    color: var(--primary-text-color);
    border-color: var(--muted-text-color);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 2px;
  }
`;

export default NavBar;
