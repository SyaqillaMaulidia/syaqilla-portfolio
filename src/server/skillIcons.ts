import * as icons from "react-icons/si";
import type { IconType } from "react-icons";
export const skillIcons = new Map<string, IconType>(
  Object.entries(icons)
    .filter(
      ([key, value]) => key.startsWith("Si") && typeof value === "function",
    )
    .map(([key, value]) => [key.slice(2).toLowerCase(), value as IconType]),
);
import { FaFileWord, FaFileExcel, FaFilePowerpoint } from "react-icons/fa";
import {
  FiBarChart2,
  FiBriefcase,
  FiCheckSquare,
  FiFolder,
  FiEdit,
  FiMessageCircle,
  FiUsers,
  FiClock,
  FiTarget,
} from "react-icons/fi";
export const categories = {
  technical: "Technical Skills",
  office: "Office & Administration Tools",
  professional: "Professional Skills",
};
for (const [key, Icon] of Object.entries({
  word: FaFileWord,
  excel: FaFileExcel,
  powerpoint: FaFilePowerpoint,
  spss: FiBarChart2,
  administration: FiBriefcase,
  validation: FiCheckSquare,
  documents: FiFolder,
  dataentry: FiEdit,
  communication: FiMessageCircle,
  teamwork: FiUsers,
  time: FiClock,
  solving: FiTarget,
}))
  skillIcons.set(key, Icon);
