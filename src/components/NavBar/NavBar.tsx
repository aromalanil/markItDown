import styled from '@emotion/styled';
import { LuMenu, LuPanelLeftClose, LuPanelLeftOpen } from 'react-icons/lu';
import MarkDownLogo from '../Logo/Logo';
import { useIsMobile } from '../../hooks/useIsMobile';
import {
  useWorkspaceRhinoState,
  useWorkspaceRhinoValue,
} from '../../store/workspaceStore';
import { getActiveFile, getBreadcrumbPath } from '../../utils/workspace';

/** Unified Developer Slate workbench header with sidebar toggle, brand logo, and active file badge. */
function NavBar() {
  const isCompact = useIsMobile();
  const [desktopSidebarOpen, setDesktopSidebarOpen] =
    useWorkspaceRhinoState('desktopSidebarOpen');
  const [mobileDrawerOpen, setMobileDrawerOpen] =
    useWorkspaceRhinoState('mobileDrawerOpen');
  const effectiveOpen = isCompact ? mobileDrawerOpen : desktopSidebarOpen;
  const workspace = useWorkspaceRhinoValue('workspace');
  const activeFile = getActiveFile(workspace);
  const breadcrumb = getBreadcrumbPath(workspace.nodes, activeFile.id).join(' / ');

  const handleToggleSidebar = () => {
    if (isCompact) {
      setMobileDrawerOpen(!mobileDrawerOpen);
    } else {
      setDesktopSidebarOpen(!desktopSidebarOpen);
    }
  };

  return (
    <Navbar>
      <NavLeft>
        <MenuButton
          type="button"
          onClick={handleToggleSidebar}
          aria-label="Toggle workspace sidebar"
          aria-expanded={effectiveOpen}
          title={effectiveOpen ? 'Hide sidebar' : 'Show sidebar'}>
          {isCompact ? (
            <LuMenu aria-hidden="true" />
          ) : effectiveOpen ? (
            <LuPanelLeftClose aria-hidden="true" />
          ) : (
            <LuPanelLeftOpen aria-hidden="true" />
          )}
        </MenuButton>
        <Title>
          <MarkDownLogo />
          <span>markItDown</span>
        </Title>
      </NavLeft>

      <ActiveFileBadge title={breadcrumb}>{breadcrumb}</ActiveFileBadge>
    </Navbar>
  );
}

const Navbar = styled.nav`
  flex-shrink: 0;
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
  gap: 1rem;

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
  gap: 0.625rem;
  min-width: 0;
`;

const MenuButton = styled.button`
  background-color: var(--body-color);
  border: 1px solid var(--table-border-color);
  border-radius: 6px;
  color: var(--primary-text-color);
  min-width: 2.25rem;
  min-height: 2.25rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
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

  @media screen and (max-width: 899.95px) {
    min-width: 40px;
    min-height: 40px;
    font-size: 1.25rem;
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

const ActiveFileBadge = styled.span`
  max-width: 40vw;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0.25rem 0.625rem;
  border-radius: 6px;
  border: 1px solid var(--table-border-color);
  background-color: var(--body-color);
  color: var(--muted-text-color);
  font-family: var(--source-code-font);
  font-size: 0.78125rem;
  transition:
    background-color var(--color-transition),
    border-color var(--color-transition),
    color var(--color-transition);

  @media screen and (max-width: 479.95px) {
    max-width: 34vw;
    font-size: 0.72rem;
    padding: 0.2rem 0.45rem;
  }
`;

export default NavBar;
