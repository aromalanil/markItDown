import styled from "@emotion/styled";

/** Periodic-table element badge ("[101 Md]") — atomic number 101 (Mendelevium / Markdown 101). */
function Logo() {
  return (
    <StyledLogoSvg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 398 398"
      aria-hidden="true"
    >
      <LogoTile
        x="11"
        y="11"
        width="376"
        height="376"
        stroke="#fff"
        strokeWidth="22"
      />
      <text
        x="42"
        y="92"
        fill="#fff"
        fontSize="50"
        fontFamily="'DM Sans', var(--open-sans-font), sans-serif"
      >
        101
      </text>
      <text
        x="199"
        y="278"
        textAnchor="middle"
        fill="#fff"
        fontSize="150"
        fontFamily="'DM Sans', var(--open-sans-font), sans-serif"
      >
        Md
      </text>
    </StyledLogoSvg>
  );
}

const StyledLogoSvg = styled.svg`
  height: 2.125rem;
  width: 2.125rem;
  flex-shrink: 0;

  @media screen and (max-width: 639.95px) {
    height: 1.875rem;
    width: 1.875rem;
  }
`;

const LogoTile = styled.rect`
  fill: var(--primary-color);
  transition: fill var(--color-transition);
`;

export default Logo;
