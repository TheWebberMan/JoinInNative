import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import type { ReportReason } from "@/lib/types";
import { Button, colors, Notice } from "./ui";

// Porteret fra JoinInWeb/components/ReportModal.tsx.
// Et bundark (RN <Modal>) hvor man vælger en fast grund. Alert.alert kan ikke bruges,
// fordi Android højst viser tre knapper. onSubmit laver selve kaldet til backenden.
export default function ReportSheet({
  visible,
  title,
  intro,
  reasons,
  onSubmit,
  onClose,
}: {
  visible: boolean;
  title: string;
  intro: string;
  reasons: { value: ReportReason; label: string }[];
  onSubmit: (reason: ReportReason) => Promise<void>;
  onClose: () => void;
}) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function close() {
    setReason(null);
    setError(null);
    setBusy(false);
    onClose();
  }

  async function submit() {
    if (!reason) return;
    setBusy(true);
    setError(null);
    try {
      await onSubmit(reason);
      setReason(null);
      setBusy(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke sende rapporten");
      setBusy(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <Pressable style={{ flex: 1, backgroundColor: "rgba(24,24,27,0.4)" }} onPress={close} />
      <View style={{ backgroundColor: colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, gap: 12 }}>
        <Text style={{ fontSize: 19, fontWeight: "800", color: colors.ink }}>{title}</Text>
        <Text style={{ color: colors.text }}>{intro}</Text>
        <View style={{ gap: 8 }}>
          {reasons.map((r) => {
            const active = reason === r.value;
            return (
              <Pressable
                key={r.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                onPress={() => setReason(r.value)}
                style={{
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  borderColor: active ? "#fda4af" : colors.line,
                  backgroundColor: active ? colors.roseLight : colors.white,
                }}
              >
                <Text style={{ fontSize: 15, color: active ? colors.rose : colors.ink, fontWeight: active ? "600" : "400" }}>{r.label}</Text>
              </Pressable>
            );
          })}
        </View>
        {error && <Notice text={error} />}
        <Text style={{ fontSize: 12, color: colors.muted }}>Rapporten er anonym og ses kun af administratorer.</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Button title="Annuller" variant="ghost" style={{ flex: 1 }} onPress={close} />
          <Button title="Send rapport" variant="danger" style={{ flex: 1 }} busy={busy} disabled={!reason} onPress={submit} />
        </View>
      </View>
    </Modal>
  );
}
