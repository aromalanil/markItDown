import MarkDownLogo from "../Logo/Logo";
import GitHub from "../../icons/github.svg";
import ThemeToggle from "../ThemeToggle/ThemeToggle";

function NavBar() {
  return (
    <nav className="navbar">
      <h3 className="title">
        <MarkDownLogo />
        &nbsp;markItDown
      </h3>
      <div className="nav-right">
        <ThemeToggle />
        <a
          href="https://github.com/aromalanil/markItDown"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub repository"
          style={{ display: "inline-flex", alignItems: "center" }}
        >
          <img className="github" src={GitHub} alt="" />
        </a>
      </div>
    </nav>
  );
}

export default NavBar;
