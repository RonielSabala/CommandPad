import { CssClass } from "@/common/constants/css";
import { AriaRole } from "@/common/constants/dom";
import { IconButton } from "@/components/common/IconButton";
import { classNames } from "@/utils/string";
import { CheckCircleFill, Circle } from "react-bootstrap-icons";

interface Props {
  selected: boolean;
  title: string;
  onToggle: () => void;
}

export function CloudSelectCircle({ selected, title, onToggle }: Props) {
  return (
    <IconButton
      className={classNames("cloud-browser-row-select", selected && "is-on")}
      label={title}
      role={AriaRole.CHECKBOX}
      aria-checked={selected}
      onClick={onToggle}
    >
      {selected ? (
        <CheckCircleFill className={CssClass.ICON_MD} />
      ) : (
        <Circle className={CssClass.ICON_MD} />
      )}
    </IconButton>
  );
}
