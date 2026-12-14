export interface Theme {
  name: string;
  primaryColor: string;
  accentColor: string;
  textColor: string;
  linkColor?: string;
  darkLinkColor?: string;
}

const themeData: Theme[] = [
  {
    name: "Indigo",
    primaryColor: "#3f51b5",
    accentColor: "#7986cb",
    textColor: "#212121",
    darkLinkColor: "#8c9eff",
  },
  {
    name: "Old_Default",
    primaryColor: "#339989",
    accentColor: "#7de2d1",
    textColor: "#424242",
    linkColor: "#1f7a6c",
    darkLinkColor: "#7de2d1",
  },
  {
    name: "Dessert",
    primaryColor: "#46211a",
    accentColor: "#693d3d",
    textColor: "#eaecef",
    linkColor: "#693d3d",
    darkLinkColor: "#e09f97",
  },
  {
    name: "Purple",
    primaryColor: "#9c27b0",
    accentColor: "#ce93d8",
    textColor: "#420866",
    darkLinkColor: "#ce93d8",
  },
  {
    name: "Orange",
    primaryColor: "#ff9800",
    accentColor: "#ffcc80",
    textColor: "#9e5104",
    linkColor: "#b85d00",
    darkLinkColor: "#ffb74d",
  },
  {
    name: "Github",
    primaryColor: "#24292E",
    accentColor: "#3F4448",
    textColor: "#CFD0D1",
    linkColor: "#0969da",
    darkLinkColor: "#79b8ff",
  },
  {
    name: "lightGreen",
    primaryColor: "#4caf50",
    accentColor: "#a5d6a7",
    textColor: "#1b5e20",
    linkColor: "#2e7d32",
    darkLinkColor: "#81c784",
  },
];

export default themeData;
