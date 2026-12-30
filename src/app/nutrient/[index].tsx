import { useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { FoodTile, Sheet, styles as ui, T, Tap } from '@/components/ui';
import { fmt, progress } from '@/lib/nutrition';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

export default function Nutrient() {
  const { index } = useLocalSearchParams<{ index: string }>();
  const { day, kg, foods, add } = useStore();
  const items = progress(day, kg);
  const i = items[Number(index)] ? Number(index) : 0;
  const n = items[i];

  const tips = foods.filter((f) => f.v[i] > 0).sort((a, b) => b.v[i] - a.v[i]).slice(0, 4);
  const sources = new Map<string, number>();
  day.log.forEach((l) => { if (l.v[i] > 0) sources.set(l.name, (sources.get(l.name) ?? 0) + l.v[i]); });

  return (
    <Sheet title={n.name}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <T style={{ marginBottom: 8 }}><T weight="title" size={44}>{fmt(n.got)}</T> sur {fmt(n.goal)} {n.unit}</T>
        <View style={{ height: 18, borderRadius: 9, backgroundColor: C.field, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', height: 18, width: n.fill, backgroundColor: n.color }} />
        </View>
        <T style={{ marginTop: 10, lineHeight: 22 }}>{n.note}</T>
        {n.overLimit ? <T weight={600} color={C.danger} style={{ marginTop: 10, lineHeight: 22 }}>Ce total dépasse la limite quotidienne habituelle de {fmt(n.limit)} {n.unit}. À vérifier avec une sage-femme ou un médecin.</T> : null}

        <T accessibilityRole="header" weight={700} size={17} style={{ marginTop: 20, marginBottom: 4 }}>Bonnes sources à ajouter</T>
        {tips.map((f) => (
          <View key={f.id} style={[ui.row, { gap: 12, paddingVertical: 7 }]}>
            <FoodTile icon={f.icon} tint={f.tint} size={48} />
            <View style={{ flex: 1 }}>
              <T weight={600}>{f.name}</T>
              <T size={14} color={C.soft}>{fmt(f.v[i])} {n.unit} pour {f.serving}</T>
            </View>
            <Tap accessibilityLabel={`Ajouter ${f.name}`} onPress={() => add(f)} style={[ui.center, { height: 44, paddingHorizontal: 18, borderRadius: 22, backgroundColor: C.button }]}>
              <T weight={700}>Ajouter</T>
            </Tap>
          </View>
        ))}

        {sources.size ? <T accessibilityRole="header" weight={700} size={17} style={{ marginTop: 16, marginBottom: 4 }}>Sources d’aujourd’hui</T> : null}
        {[...sources].sort((a, b) => b[1] - a[1]).map(([name, v]) => (
          <View key={name} style={[ui.row, ui.divider, { justifyContent: 'space-between', paddingVertical: 8 }]}>
            <T>{name}</T>
            <T weight={700}>{fmt(v)} {n.unit}</T>
          </View>
        ))}
      </ScrollView>
    </Sheet>
  );
}
