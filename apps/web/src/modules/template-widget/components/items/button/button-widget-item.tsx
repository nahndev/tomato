"use client";

import { useSession } from "@/modules/auth";
import { ButtonActionType } from "@/shared/constants/template.constants";
import type { ButtonAction } from "@/shared/types/template.types";
import { Typography } from "@tomato/ui";
import { CooldownButton } from "@tomato/ui/client";
import { useMemo } from "react";
import { omit } from "remeda";
import { useWidgetConditions } from "../../../hooks/use-widget-conditions";
import type { ButtonClick, FieldComponentProps } from "../../../template-widget.types";
import { useRunButtonAction } from "../../actions/use-run-button-action";
import { ButtonClickHistory } from "./button-click-history";
import { ButtonConditionTooltip } from "./button-condition-tooltip";

/** Clicks stored before the history existed are a plain `true`. */
function toButtonClicks(value: unknown): ButtonClick[] {
  return Array.isArray(value) ? value : [];
}

export function ButtonWidgetItem({
  widget,
  value,
  onChange,
}: FieldComponentProps) {
  const { user } = useSession();
  const runAction = useRunButtonAction();
  const { isMet, errors } = useWidgetConditions(widget);
  const clicks = toButtonClicks(value);
  const isClicked = Boolean(value);
  const isEnabled = isMet && !(widget.isOnce && isClicked);
  const containerStyle = useMemo(
    () =>
      isEnabled
        ? widget.containerStyle
        : omit(widget.containerStyle ?? {}, ["background", "backgroundColor"]),
    [isEnabled, widget.containerStyle],
  );
  const labelStyle = useMemo(
    () => (isEnabled ? widget.textStyle : omit(widget.textStyle ?? {}, ["color"])),
    [isEnabled, widget.textStyle],
  );

  const actions: ButtonAction[] =
    widget.actions ??
    (widget.url ? [{ type: ButtonActionType.LINK, url: widget.url }] : []);

  async function handleClick() {
    onChange?.([...clicks, { userId: user?.id ?? null, clickedAt: Date.now() }]);
    for (const action of actions) {
      await runAction(action);
    }
  }

  return (
    <>
      <ButtonConditionTooltip errors={errors}>
        <CooldownButton
          type="button"
          disabled={!isEnabled}
          onClick={handleClick}
          className="w-full p-4"
          style={containerStyle}
        >
          <Typography style={labelStyle}>{widget.label || "Click me"}</Typography>
        </CooldownButton>
      </ButtonConditionTooltip>
      {widget.isShowHistory && <ButtonClickHistory clicks={clicks} isClicked={isClicked} />}
    </>
  );
}
