import { ScrollView, View } from 'react-native';

import { RoundButton, Sheet, styles as ui, T } from '@/components/ui';
import { fmt, progress } from '@/lib/nutrition';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

export default function Goals() {
  const { day, kg, setKg } = useStore();
  return (
    <Sheet title="Objectifs quotidiens">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <View style={[ui.row, { paddingVertical: 10 }]}>
          <View style={{ flex: 1 }}>
            <T weight={600}>Poids avant la grossesse</T>
            <T size={14} color={C.soft}>Environ {Math.round(kg * 2.2046)} lb. Détermine l’objectif de protéines.</T>
          </View>
          <RoundButton name="minus" label="Diminuer le poids" onPress={() => setKg(kg - 1)} />
          <T weight={700} size={18} style={{ width: 66, textAlign: 'center' }}>{kg} kg</T>
          <RoundButton name="plus" label="Augmenter le poids" onPress={() => setKg(kg + 1)} />
        </View>
        {progress(day, kg).map((n) => (
          <View key={n.name} style={[ui.row, ui.divider, { justifyContent: 'space-between', paddingVertical: 11 }]}>
            <T>{n.name}</T>
            <T weight={700}>{fmt(n.goal)} {n.unit}</T>
          </View>
        ))}
        <T size={14} color={C.soft} style={{ marginTop: 14, lineHeight: 20 }}>Valeurs de référence générales, de 19 à 50 ans, pour un seul bébé. Une sage-femme ou un médecin peut en fixer d’autres.</T>
      </ScrollView>
    </Sheet>
  );
}
