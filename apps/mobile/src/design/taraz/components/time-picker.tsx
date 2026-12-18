import { useEffect, useRef, useState } from "react";
import { ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { Clock3 } from "lucide-react-native";
import { PressableFeedback } from "heroui-native/pressable-feedback";
import { Button } from "./button";
import { PickerPanel, PickerTrigger } from "./picker-field";
import { Text } from "./text";
import { useLanguage } from "../i18n";
import { useColors } from "../theme";
import { layout, radius } from "../tokens";

export type TimePickerProps = {
  label: string;
  value: string;
  onChange: (next: string) => void;
  clearLabel?: string;
  emptyText?: string;
  open: boolean;
  onOpenChange: (next: boolean) => void;
};

const pad = (value: number) => `${value}`.padStart(2, "0");
const ITEM_HEIGHT = layout.controlField;

export function TimePicker({ label, value, emptyText, open, onOpenChange, style }: Pick<TimePickerProps, "label" | "value" | "emptyText" | "open" | "onOpenChange"> & { style?: StyleProp<ViewStyle> }) {
  return (
    <PickerTrigger label={label} value={value} placeholder={emptyText} glyph={Clock3} numeric open={open} onPress={() => onOpenChange(!open)} style={style} />
  );
}

export function TimePickerPanel({ value, onChange, clearLabel, open, onOpenChange }: Pick<TimePickerProps, "value" | "onChange" | "clearLabel" | "open" | "onOpenChange">) {
  const { t } = useLanguage();
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  const [hour, setHour] = useState(match ? Number(match[1]) : new Date().getHours());
  const [minute, setMinute] = useState(match ? Number(match[2]) : 0);

  useEffect(() => {
    if (!open) return;
    const next = /^(\d{1,2}):(\d{2})$/.exec(value);
    setHour(next ? Number(next[1]) : new Date().getHours());
    setMinute(next ? Number(next[2]) : 0);
  }, [open, value]);

  if (!open) return null;

  return (
    <PickerPanel>
      <View style={{ flexDirection: "row", direction: "ltr", alignItems: "center", gap: layout.gapTight }}>
        <Wheel label={t("session.hour")} value={hour} count={24} onChange={setHour} />
        <Text role="monoLg" tone="muted">:</Text>
        <Wheel label={t("session.minute")} value={minute} count={60} onChange={setMinute} />
      </View>
      <View style={{ flexDirection: "row", gap: layout.gapDefault }}>
        {clearLabel ? (
          <Button label={clearLabel} variant="quiet" style={{ flex: 1 }} onPress={() => { onChange(""); onOpenChange(false); }} />
        ) : null}
        <Button label={`${t("common.save")} · ${pad(hour)}:${pad(minute)}`} style={{ flex: 1 }} onPress={() => { onChange(`${pad(hour)}:${pad(minute)}`); onOpenChange(false); }} />
      </View>
    </PickerPanel>
  );
}

function Wheel({ label, value, count, onChange }: { label: string; value: number; count: number; onChange: (next: number) => void }) {
  const colors = useColors();
  const scroll = useRef<ScrollView>(null);
  const initialValue = useRef(value);

  function select(next: number) {
    const bounded = Math.max(0, Math.min(count - 1, next));
    onChange(bounded);
    scroll.current?.scrollTo({ y: bounded * ITEM_HEIGHT, animated: true });
  }

  return (
    <View style={{ flex: 1, gap: layout.gapTight }}>
      <Text role="label" tone="muted" style={{ textAlign: "center" }}>{label}</Text>
      <View style={{ height: ITEM_HEIGHT * 3, overflow: "hidden", borderRadius: radius.lg, backgroundColor: colors.surfaceSunken }}>
        <View pointerEvents="none" style={{ position: "absolute", top: ITEM_HEIGHT, height: ITEM_HEIGHT, start: 0, end: 0, backgroundColor: colors.fillAccentSoft, borderRadius: radius.md }} />
        <ScrollView
          ref={scroll}
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
          onLayout={() => scroll.current?.scrollTo({ y: initialValue.current * ITEM_HEIGHT, animated: false })}
          onScroll={(event) => onChange(Math.max(0, Math.min(count - 1, Math.round(event.nativeEvent.contentOffset.y / ITEM_HEIGHT))))}
          scrollEventThrottle={16}
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityValue={{ min: 0, max: count - 1, now: value, text: pad(value) }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === "increment") select(value + 1);
            if (event.nativeEvent.actionName === "decrement") select(value - 1);
          }}
        >
          {Array.from({ length: count }, (_, entry) => (
            <PressableFeedback key={entry} onPress={() => select(entry)} accessible={false} style={{ height: ITEM_HEIGHT, alignItems: "center", justifyContent: "center" }}>
              <Text role={entry === value ? "monoLg" : "mono"} color={entry === value ? colors.textAccent : colors.textMuted} style={{ textAlign: "center", writingDirection: "ltr" }}>
                {pad(entry)}
              </Text>
            </PressableFeedback>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}
