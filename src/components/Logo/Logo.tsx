import styled from "@emotion/styled";

function Logo() {
  return (
    <StyledLogoSvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 419 419">
      <g transform="translate(-375 -489)">
        <g>
          <LogoBackgroundGroup
            data-name="Rectangle 1"
            transform="translate(375 489)"
            stroke="#fff"
            strokeWidth="30"
          >
            <rect width="419" height="419" stroke="none" />
            <rect x="15" y="15" width="389" height="389" fill="none" />
          </LogoBackgroundGroup>
        </g>
        <g>
          <text
            transform="translate(458 786)"
            fill="#fff"
            fontSize="180"
            fontFamily="ProductSans-Regular, Product Sans"
          >
            <tspan x="0" y="0">
              Md
            </tspan>
          </text>
          <text
            data-name="01"
            transform="translate(436 598)"
            fill="#fff"
            fontSize="60"
            fontFamily="ProductSans-Regular, Product Sans"
          >
            <tspan x="0" y="0">
              01
            </tspan>
          </text>
        </g>
      </g>
    </StyledLogoSvg>
  );
}

const StyledLogoSvg = styled.svg`
  height: 2.2rem;
`;

const LogoBackgroundGroup = styled.g`
  fill: var(--primary-color);
`;

export default Logo;
