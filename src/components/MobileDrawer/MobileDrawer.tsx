import styled from "@emotion/styled";
import Drawer from "@mui/material/Drawer";
import { LuExternalLink, LuGithub, LuX } from "react-icons/lu";
import { useThemeRhinoState } from "../../store/themeStore";
import MarkDownLogo from "../Logo/Logo";
import ThemeSwatches from "../ThemeSelector/ThemeSwatches";
import DarkModeToggle from "../DarkModeToggle/DarkModeToggle";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

const THEME_DISPLAY_NAMES: Record<string, string> = {
  Old_Default: "Teal",
  lightGreen: "Green",
};

/** Compact navigation drawer for theme customization and project links. */
function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const [activeTheme] = useThemeRhinoState("activeTheme");
  const displayThemeName =
    THEME_DISPLAY_NAMES[activeTheme.name] ?? activeTheme.name;

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: "min(84vw, 340px)",
            backgroundColor: "var(--body-color)",
            color: "var(--primary-text-color)",
            backgroundImage: "none",
            display: "flex",
            flexDirection: "column",
            paddingBottom: "env(safe-area-inset-bottom)",
            transition:
              "background-color var(--color-transition), color var(--color-transition)",
          },
        },
      }}
    >
      <DrawerSurface>
        <DrawerHeader>
          <DrawerBrand>
            <MarkDownLogo />
            <DrawerBrandTitle>markItDown</DrawerBrandTitle>
          </DrawerBrand>
          <DrawerCloseButton
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <LuX aria-hidden="true" />
          </DrawerCloseButton>
        </DrawerHeader>

        <DrawerBody>
          <DrawerSection>
            <SectionHeaderRow>
              <SectionLabel>Theme</SectionLabel>
              <ThemeNameTag>{displayThemeName}</ThemeNameTag>
            </SectionHeaderRow>
            <ThemeSwatches />
          </DrawerSection>

          <SectionDivider />

          <DrawerSection>
            <SectionLabel>Display</SectionLabel>
            <DarkModeToggle showHints={true} />
          </DrawerSection>
        </DrawerBody>

        <DrawerFooter>
          <DrawerExternalLink
            href="https://github.com/aromalanil/markItDown"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
          >
            <LinkContent>
              <LuGithub aria-hidden="true" />
              <span>GitHub Repository</span>
            </LinkContent>
            <LuExternalLink aria-hidden="true" />
          </DrawerExternalLink>
          <FooterCaption>markItDown • Saved locally offline</FooterCaption>
        </DrawerFooter>
      </DrawerSurface>
    </Drawer>
  );
}

const DrawerSurface = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
`;

const DrawerHeader = styled.div`
  height: 3.75rem;
  flex-shrink: 0;
  border-top: 3px solid var(--primary-color);
  background-color: var(--body-accent-color);
  border-bottom: 1px solid var(--table-border-color);
  color: var(--primary-text-color);
  transition:
    background-color var(--color-transition),
    border-color var(--color-transition),
    color var(--color-transition);
  padding: 0 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  user-select: none;

  @media screen and (max-width: 639.95px) {
    height: 3.5rem;
    padding: 0 1rem;
  }
`;

const DrawerBrand = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const DrawerBrandTitle = styled.span`
  font-size: 1.125rem;
  font-weight: 600;
  letter-spacing: -0.01em;
`;

const DrawerCloseButton = styled.button`
  background-color: var(--body-color);
  border: 1px solid var(--table-border-color);
  border-radius: 6px;
  color: var(--muted-text-color);
  min-width: 40px;
  min-height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  cursor: pointer;
  transition:
    color 150ms ease,
    border-color 150ms ease;

  &:hover {
    color: var(--primary-text-color);
    border-color: var(--muted-text-color);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 2px;
  }
`;

const DrawerBody = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 1.25rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;

  @media screen and (min-width: 640px) {
    padding: 1.5rem 1.25rem;
  }
`;

const DrawerSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const SectionHeaderRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const SectionLabel = styled.h4`
  margin: 0;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted-text-color);
`;

const ThemeNameTag = styled.span`
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--muted-text-color);
`;

const SectionDivider = styled.hr`
  width: 100%;
  border: none;
  border-top: 1px solid var(--table-border-color);
  margin: 0;
`;

const DrawerFooter = styled.div`
  flex-shrink: 0;
  border-top: 1px solid var(--table-border-color);
  padding: 0.75rem 1rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;

  @media screen and (min-width: 640px) {
    padding: 0.75rem 1.25rem 1rem;
  }
`;

const DrawerExternalLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 44px;
  padding: 0.5rem 0.625rem;
  margin: 0 -0.625rem;
  border-radius: 0.5rem;
  color: var(--primary-text-color);
  text-decoration: none;
  font-size: 0.9375rem;
  font-weight: 500;
  transition: background-color 150ms ease;

  &:hover {
    background-color: var(--body-accent-color);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 2px;
  }
`;

const LinkContent = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  font-size: 1.05rem;

  span {
    font-size: 0.9375rem;
  }
`;

const FooterCaption = styled.p`
  margin: 0;
  font-size: 0.75rem;
  color: var(--muted-text-color);
`;

export default MobileDrawer;
