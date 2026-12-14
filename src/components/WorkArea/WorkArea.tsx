import { useState, useEffect } from "react";
import styled from "@emotion/styled";
import Split from "react-split";
import MarkdownEdit from "../MarkdownEdit/MarkdownEdit";
import MarkdownPreview from "../MarkdownPreview/MarkdownPreview";
import placeholder from "../../data/placeholder";

type Orientation = "horizontal" | "vertical";

function WorkArea() {
  const [markDown, setMarkDown] = useState<string>(
    () => localStorage.getItem("markdown") || placeholder
  );
  const [orientation, setOrientation] = useState<Orientation>(() =>
    window.innerWidth < 600 ? "vertical" : "horizontal"
  );

  useEffect(() => {
    const changeOrientation = () => {
      setOrientation(window.innerWidth < 600 ? "vertical" : "horizontal");
    };
    changeOrientation();
    window.addEventListener("resize", changeOrientation);
    return () => {
      window.removeEventListener("resize", changeOrientation);
    };
  }, []);

  return (
    <WorkAreaContainer>
      <StyledSplit
        sizes={[50, 50]}
        minSize={orientation === "horizontal" ? 300 : 100}
        expandToMin={true}
        gutterAlign="center"
        direction={orientation}
      >
        <MarkdownEdit content={markDown} changeContent={setMarkDown} />
        <MarkdownPreview content={markDown} />
      </StyledSplit>
    </WorkAreaContainer>
  );
}

const WorkAreaContainer = styled.main`
  width: 100%;
  max-width: 100vw;
  height: calc(100vh - 3.75rem);
  margin: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;

const StyledSplit = styled(Split)`
  width: 100%;
  min-width: 0;
  height: 100%;
  display: flex;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.24);

  @media screen and (max-width: 600px) {
    flex-direction: column;
  }
`;

export default WorkArea;
