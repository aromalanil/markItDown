import styled from "@emotion/styled";
import MarkDownLogo from "../Logo/Logo";
import GitHub from "../../icons/github.svg";
import ThemeToggle from "../ThemeToggle/ThemeToggle";

function NavBar() {
  return (
    <Navbar>
      <Title>
        <MarkDownLogo />
        <span>markItDown</span>
      </Title>
      <NavRight>
        <ThemeToggle />
        <GitHubLink
          href="https://github.com/aromalanil/markItDown"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub repository"
        >
          <GitHubIcon src={GitHub} alt="" />
        </GitHubLink>
      </NavRight>
    </Navbar>
  );
}

const Navbar = styled.nav`
  margin: 0;
  background-color: var(--primary-color);
  transition: background-color var(--color-transition);
  color: var(--nav-item-color);
  height: 3.75rem;
  padding: 0 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;

  * {
    user-select: none;
  }
`;

const Title = styled.h3`
  margin: 0;
  line-height: 1.2;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  font-size: 1.35rem;
`;

const NavRight = styled.div`
  height: 100%;
  display: flex;
  align-items: center;
`;

const GitHubLink = styled.a`
  display: inline-flex;
  align-items: center;
`;

const GitHubIcon = styled.img`
  cursor: pointer;
  height: 1.9rem;
  transition: filter 100ms linear;

  &:hover {
    filter: brightness(0.9);
  }
`;

export default NavBar;
