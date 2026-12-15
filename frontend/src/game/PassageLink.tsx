import { Link, type LinkProps } from "react-router-dom";
import { useTrial } from "../trial";
import { linkTo } from "./progress";

export default function PassageLink({ level, ...props }: Omit<LinkProps, "to"> & { level: number }) {
  const trial = useTrial();
  return <Link {...props} to={linkTo(level) + (trial ? "&teste=1" : "")} />;
}
