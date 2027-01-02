import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { useAuth } from "@/lib/auth";
import { formatDate } from "@/lib/events";
import { USER_REPORT_REASONS, type Participant, type ReportResult } from "@/lib/types";
import ReportSheet from "@/components/ReportSheet";
import { Button, colors, Empty, Notice, useToast } from "@/components/ui";

// Porteret fra JoinInWeb/components/ParticipantsModal.tsx. For admins og værten
// (backenden svarer 403 til alle andre). GET /events/participants/:id
// host=1: værten kan anmelde deltagere → POST /events/participants/:id/report/:userId
export default function ParticipantsScreen() {
  const { id, title, host } = useLocalSearchParams<{ id: string; title?: string; host?: string }>();
  const { request } = useAuth();
  const toast = useToast();
  const [participants, setParticipants] = useState<Participant[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reporting, setReporting] = useState<Participant | null>(null);
  const canReport = host === "1";

  useEffect(() => {
    request<Participant[]>(`/events/participants/${id}`)
      .then(setParticipants)
      .catch((err) => setError(err.message));
  }, [id, request]);

  async function reportParticipant(p: Participant, reason: string) {
    const result = await request<ReportResult>(`/events/participants/${id}/report/${p.id}`, { method: "POST", body: { reason } });
    setParticipants((list) => list?.map((x) => (x.id === p.id ? { ...x, reportedByMe: true } : x)) ?? list);
    setReporting(null);
    toast(result.alreadyReported ? `Din anmeldelse af ${p.name} er opdateret` : `${p.name} er anmeldt`);
  }

  return (
    <>
      <Stack.Screen options={{ title: title ? `Deltagere – ${title}` : "Deltagere" }} />
      {error ? (
        <View style={{ padding: 20 }}>
          <Notice text={error} />
        </View>
      ) : (
        <FlatList
          data={participants ?? []}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Empty icon={participants ? "🙈" : "⏳"} title={participants ? "Ingen har tilmeldt sig endnu." : "Henter deltagere…"} />}
          ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: colors.line }} />}
          renderItem={({ item }) => (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.violetLight, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ color: colors.violet, fontWeight: "700" }}>{item.name?.[0]?.toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "600", color: colors.ink }}>{item.name}</Text>
                <Text style={{ fontSize: 12, color: colors.muted }}>{formatDate(item.joinedAt)}</Text>
              </View>
              {canReport &&
                (item.reportedByMe ? (
                  <Text style={{ fontSize: 13, fontWeight: "600", color: colors.rose }}>⚑ Anmeldt</Text>
                ) : (
                  <Button title="Anmeld" variant="danger" style={{ minHeight: 36, paddingVertical: 6 }} onPress={() => setReporting(item)} />
                ))}
            </View>
          )}
        />
      )}
      <ReportSheet
        visible={!!reporting}
        title={reporting ? `Anmeld ${reporting.name}` : "Anmeld deltager"}
        intro={reporting ? `Anmeld ${reporting.name} for deres opførsel ved ${title ?? "eventet"}.` : ""}
        reasons={USER_REPORT_REASONS}
        onSubmit={(reason) => reportParticipant(reporting!, reason)}
        onClose={() => setReporting(null)}
      />
    </>
  );
}
