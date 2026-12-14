import { useState, useEffect } from "react";
import Split from "react-split";
import MarkdownEdit from "../MarkdownEdit/MarkdownEdit";
import MarkdownPreview from "../MarkdownPreview/MarkdownPreview";
import placeholder from "../../data/placeholder";

type Orientation = "horizontal" | "vertical";

function WorkArea() {
  const [markDown, setMarkDown] = useState<string>(
    () => localStorage.getItem("markdown") || placeholder
  );
  const [orientation, setOrientation] = useState<Orientation>("horizontal");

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
    <div className="work-area">
      <Split
        className="wrapper-card"
        sizes={[50, 50]}
        minSize={orientation === "horizontal" ? 300 : 100}
        expandToMin={true}
        gutterAlign="center"
        direction={orientation}
      >
        <MarkdownEdit content={markDown} changeContent={setMarkDown} />
        <MarkdownPreview content={markDown} />
      </Split>
    </div>
  );
}

export default WorkArea;
