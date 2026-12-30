import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, FoodIcon, FoodTile, Glyph, styles as ui, T, Tap } from '@/components/ui';
import { fmt, type Food, progress, summary } from '@/lib/nutrition';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

export default function Today() {
  const { day, kg, quick, countOf, add, remove, unpin, toast, undo, unsaved } = useStore();
  const insets = useSafeAreaInsets();
  const [editing, setEditing] = useState(false);
  const items = progress(day, kg);
  const bottom = Math.max(insets.bottom, 16);

  const removeQuick = (f: Food) => {
    if (quick.length === 1) setEditing(false);
    unpin(f);
  };
  const createFood = () => {
    setEditing(false);
    router.push('/food');
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} bounces={false}>
        <View style={[s.hero, { paddingTop: insets.top + 12 }]}>
          <View style={[ui.row, { justifyContent: 'space-between' }]}>
            <T accessibilityRole="header" weight="title" size={34}>Aujourd’hui</T>
            <Tap onPress={() => router.push('/goals')} style={[ui.center, s.goals]}>
              <T weight={600} color={C.white}>Objectifs</T>
            </Tap>
          </View>
          <T weight={500} size={17} style={{ marginTop: 6, marginBottom: 16, lineHeight: 23 }}>{summary(items)}</T>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            {items.map((n, i) => (
              <Tap
                key={n.name}
                accessibilityLabel={`${n.name}, ${fmt(n.got)} sur ${fmt(n.goal)} ${n.unit}${n.met ? ', atteint' : ''}`}
                onPress={() => router.push({ pathname: '/nutrient/[index]', params: { index: String(i) } })}
                style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                <T weight={700} size={14} maxFontSizeMultiplier={1.1}>{`${n.percent}\u00a0%`}</T>
                <View style={s.column}>
                  <View style={[s.fill, { height: n.fill, backgroundColor: n.color }]} />
                  {n.met ? <View style={s.check}><Glyph name="check" size={24} color={C.white} width={3.5} /></View> : null}
                </View>
                <T weight={600} size={13} numberOfLines={1} maxFontSizeMultiplier={1}>{n.short}</T>
              </Tap>
            ))}
          </View>
        </View>

        <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
          {unsaved ? <T weight={600} color={C.danger} style={{ marginBottom: 8 }}>Les données ne peuvent pas être enregistrées sur ce téléphone pour le moment.</T> : null}
          <View style={[ui.row, { justifyContent: 'space-between' }]}>
            <T accessibilityRole="header" weight="title" size={22}>Ajout rapide</T>
            {quick.length ? (
              <Tap accessibilityLabel={editing ? 'Terminer la modification' : 'Modifier l’ajout rapide'} onPress={() => setEditing(!editing)} style={[ui.center, { height: 44, paddingLeft: 16 }]}>
                <T weight={600} color={C.link}>{editing ? 'Terminé' : 'Modifier'}</T>
              </Tap>
            ) : null}
          </View>
          <View style={s.grid}>
            {quick.map((f) => {
              const count = countOf(f.id);
              return (
                <Tap
                  key={f.id}
                  accessibilityLabel={editing ? `Retirer ${f.name} de l’ajout rapide` : `Ajouter ${f.name}${count ? `, ${count} aujourd’hui` : ''}`}
                  onPress={() => (editing ? removeQuick(f) : add(f))}
                  style={s.cell}>
                  <View style={[ui.center, s.tile, { backgroundColor: f.tint }]}><FoodIcon icon={f.icon} size={50} /></View>
                  {editing ? <View style={[ui.center, s.badge, { backgroundColor: C.danger }]}><Glyph name="minus" size={14} color={C.white} width={4} /></View> : null}
                  {count && !editing ? <View style={[ui.center, s.badge]}><T weight={700} size={14} color={C.white} maxFontSizeMultiplier={1}>{count}</T></View> : null}
                  <T weight={600} size={14} numberOfLines={1} style={s.cellName}>{f.name}</T>
                </Tap>
              );
            })}
            <Tap accessibilityLabel="Créer un aliment" onPress={createFood} style={s.cell}>
              <View style={[ui.center, s.tile, s.newTile]}><Glyph name="plus" size={26} color={C.link} width={3} /></View>
              <T weight={600} size={14} style={s.cellName}>Nouveau</T>
            </Tap>
          </View>

          <T accessibilityRole="header" weight="title" size={22} style={{ marginTop: 24, marginBottom: 4 }}>Mangé aujourd’hui</T>
          {day.log.length === 0 ? <T style={{ marginTop: 6 }}>Rien pour l’instant. Toucher un aliment ci-dessus pour l’ajouter.</T> : null}
          {day.log.map((l) => (
            <View key={l.key} style={[ui.row, ui.divider, { gap: 12, paddingVertical: 8 }]}>
              <FoodTile icon={l.icon} tint={l.tint} size={44} />
              <View style={{ flex: 1 }}>
                <T weight={600}>{l.name}</T>
                <T size={14} color={C.soft}>{new Date(l.at).toLocaleTimeString('fr-CA', { hour: 'numeric', minute: '2-digit' })}, {l.serving}</T>
              </View>
              <Tap accessibilityLabel={`Retirer ${l.name}`} onPress={() => remove(l.key, l.name)} style={[ui.center, { width: 44, height: 44 }]}>
                <Glyph name="minus" size={20} color={C.soft} width={2.5} />
              </Tap>
            </View>
          ))}
        </View>
      </ScrollView>

      {toast ? (
        <View accessibilityLiveRegion="polite" style={[ui.row, s.toast, { bottom: bottom + 76 }]}>
          <T weight={500} color={C.white} numberOfLines={1} style={{ flex: 1 }}>{toast}</T>
          <Tap onPress={undo} style={[ui.center, { height: 44, paddingHorizontal: 14 }]}><T weight={700} color={C.yellow}>Annuler</T></Tap>
        </View>
      ) : null}

      <View style={[ui.footer, ui.row, { gap: 10, paddingBottom: bottom }]}>
        <Button label="Ajouter" onPress={() => router.push('/foods')} style={{ flex: 1 }} />
        <Button label="Créer un repas" bg={C.button} color={C.ink} onPress={() => router.push({ pathname: '/food', params: { kind: 'meal' } })} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: C.yellow, paddingHorizontal: 20, paddingBottom: 18, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  goals: { height: 44, paddingHorizontal: 18, borderRadius: 22, backgroundColor: C.ink },
  column: { width: '100%', height: 128, borderRadius: 16, backgroundColor: C.cream, overflow: 'hidden' },
  fill: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  check: { position: 'absolute', top: 10, left: 0, right: 0, alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5, rowGap: 12, marginTop: 4 },
  cell: { width: '25%', paddingHorizontal: 5 },
  tile: { height: 72, borderRadius: 22 },
  newTile: { borderWidth: 2, borderStyle: 'dashed', borderColor: '#8f88c4' },
  cellName: { marginTop: 5, textAlign: 'center' },
  badge: { position: 'absolute', top: -5, right: 1, minWidth: 24, height: 24, paddingHorizontal: 6, borderRadius: 12, backgroundColor: C.ink },
  toast: { position: 'absolute', left: 20, right: 20, paddingLeft: 20, paddingRight: 6, paddingVertical: 4, borderRadius: 26, backgroundColor: C.ink },
});
