import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';

import { Button, FoodIcon, FoodTile, RoundButton, Sheet, styles as ui, T, Tap } from '@/components/ui';
import { ICON_LABELS, ICON_NAMES, type IconName } from '@/lib/icons';
import { fmt, mealAmounts, NUTRIENTS, parseAmount, toInput } from '@/lib/nutrition';
import { useStore } from '@/lib/store';
import { C, FONT, TINT_NAMES, TINTS } from '@/lib/theme';

/** Creates or edits a food, or a meal made of foods. */
export default function FoodForm() {
  const { id, kind } = useLocalSearchParams<{ id?: string; kind?: string }>();
  const { foods, removedFoods, pins, saveFood, deleteFood } = useStore();
  const [old] = useState(() => foods.find((f) => f.id === id));
  const isMeal = old ? !!old.parts : kind === 'meal';

  const [name, setName] = useState(old?.name ?? '');
  const [serving, setServing] = useState(old?.serving ?? (isMeal ? '1 portion' : ''));
  const [icon, setIcon] = useState<IconName>(old?.icon ?? (isMeal ? 'plate' : 'cereal'));
  const [tint, setTint] = useState(old?.tint ?? TINTS.Blue);
  const [amounts, setAmounts] = useState(() => NUTRIENTS.map((_, i) => (old ? toInput(old.v[i]) : '')));
  const [parts, setParts] = useState<Record<string, number>>(old?.parts ?? {});
  const [pinned, setPinned] = useState(old ? pins.includes(old.id) : true);
  const [error, setError] = useState('');

  // Foods since removed from the list still count in a meal that already has them.
  const gone = removedFoods.filter((f) => old?.parts?.[f.id]);
  const basics = [...gone, ...foods.filter((f) => !f.parts)];
  const total = mealAmounts(parts, basics);
  const title = isMeal ? (old ? 'Modifier le repas' : 'Nouveau repas') : old ? 'Modifier l’aliment' : 'Nouvel aliment';

  const save = () => {
    if (!name.trim()) return setError('Donner d’abord un nom.');
    if (isMeal && !basics.some((f) => parts[f.id])) return setError('Ajouter au moins un aliment au repas.');
    saveFood({
      ...old, name: name.trim(), serving: serving.trim() || '1 portion', icon, tint,
      v: isMeal ? total : amounts.map(parseAmount), parts: isMeal ? parts : undefined,
    }, pinned);
    router.back();
  };

  return (
    <Sheet
      title={title}
      close="Annuler"
      footer={
        <>
          {isMeal ? (
            <View style={{ flexDirection: 'row', marginBottom: 12 }}>
              {NUTRIENTS.map((n, i) => (
                <View key={n.name} style={{ flex: 1, alignItems: 'center' }}>
                  <T size={13} color={C.soft} maxFontSizeMultiplier={1}>{n.short}</T>
                  <T size={14} weight={700} maxFontSizeMultiplier={1.1}>{fmt(total[i])}</T>
                  <T size={13} color={C.soft} maxFontSizeMultiplier={1}>{n.unit}</T>
                </View>
              ))}
            </View>
          ) : null}
          {error ? <T accessibilityRole="alert" weight={600} color={C.danger} style={{ marginBottom: 8 }}>{error}</T> : null}
          <Button label="Enregistrer" onPress={save} />
        </>
      }>
      <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <View style={[ui.row, { gap: 14, marginTop: 8 }]}>
          <FoodTile icon={icon} tint={tint} size={104} />
          <View style={{ flex: 1, gap: 8 }}>
            <TextInput accessibilityLabel="Nom" placeholder="Nom" placeholderTextColor={C.soft} value={name} onChangeText={(t) => { setName(t); setError(''); }} style={[ui.input, { fontFamily: FONT[600] }]} />
            <TextInput accessibilityLabel="Portion" placeholder="Portion, ex. 1 bol" placeholderTextColor={C.soft} value={serving} onChangeText={setServing} style={ui.input} />
          </View>
        </View>

        <T weight={700} style={s.heading}>Icône</T>
        <View style={s.icons}>
          {ICON_NAMES.map((k) => (
            <View key={k} style={s.iconCell}>
              <Tap accessibilityLabel={ICON_LABELS[k]} accessibilityState={{ selected: k === icon }} onPress={() => setIcon(k)} style={[ui.center, s.icon, k === icon && { borderColor: C.ink, backgroundColor: tint }]}>
                <FoodIcon icon={k} size={34} />
              </Tap>
            </View>
          ))}
        </View>
        <View style={[ui.row, { justifyContent: 'space-between', marginTop: 10 }]}>
          {Object.entries(TINTS).map(([key, color]) => (
            <Tap key={key} accessibilityLabel={`Fond ${TINT_NAMES[key as keyof typeof TINTS]}`} accessibilityState={{ selected: color === tint }} onPress={() => setTint(color)} style={{ width: 48, height: 44, borderRadius: 22, borderWidth: 3, borderColor: color === tint ? C.ink : 'transparent', backgroundColor: color }} />
          ))}
        </View>

        {isMeal ? (
          <>
            <T weight={700} style={s.heading}>Contenu du repas</T>
            {basics.map((f) => {
              const n = parts[f.id] ?? 0;
              const set = (x: number) => { setParts({ ...parts, [f.id]: Math.max(0, x) }); setError(''); };
              return (
                <View key={f.id} style={[ui.row, ui.divider, { paddingVertical: 6 }]}>
                  <FoodTile icon={f.icon} tint={f.tint} size={40} />
                  <View style={{ flex: 1, paddingLeft: 10 }}>
                    <T weight={n ? 700 : 500}>{f.name}</T>
                    <T size={14} color={C.soft}>{f.serving}{gone.includes(f) ? ', retiré de la liste' : ''}</T>
                  </View>
                  <RoundButton name="minus" label={`Moins de ${f.name}`} onPress={() => set(n - 1)} />
                  <T weight={700} style={{ width: 32, textAlign: 'center' }}>{n}</T>
                  <RoundButton name="plus" label={`Plus de ${f.name}`} onPress={() => set(n + 1)} />
                </View>
              );
            })}
          </>
        ) : (
          <>
            <T weight={700} style={s.heading}>Par portion, selon l’étiquette</T>
            <View style={s.fields}>
              {NUTRIENTS.map((n, i) => (
                <View key={n.name} style={s.fieldCell}>
                  <T weight={500} size={14} maxFontSizeMultiplier={1.2}>{n.name}, {n.unit}</T>
                  <TextInput accessibilityLabel={`${n.name}, ${n.unit}`} keyboardType="decimal-pad" selectTextOnFocus placeholder="0" placeholderTextColor={C.soft} value={amounts[i]} onChangeText={(t) => setAmounts(amounts.map((a, j) => (j === i ? t : a)))} style={[ui.input, { marginTop: 4, fontFamily: FONT[600], fontSize: 17 }]} />
                </View>
              ))}
            </View>
          </>
        )}

        <View style={[ui.row, { justifyContent: 'space-between', marginTop: 16, minHeight: 48 }]}>
          <T weight={600}>Afficher dans l’ajout rapide</T>
          <Switch accessibilityLabel="Afficher dans l’ajout rapide" value={pinned} onValueChange={setPinned} trackColor={{ true: C.link }} />
        </View>
        {old ? (
          <Tap onPress={() => { deleteFood(old); router.back(); }} style={{ height: 44, justifyContent: 'center' }}>
            <T weight={600} color={C.danger}>Retirer de la liste</T>
          </Tap>
        ) : null}
      </ScrollView>
    </Sheet>
  );
}

const s = StyleSheet.create({
  heading: { marginTop: 18, marginBottom: 6 },
  icons: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -2, rowGap: 4 },
  iconCell: { width: `${100 / 7}%`, paddingHorizontal: 2 },
  icon: { height: 46, borderRadius: 14, borderWidth: 2, borderColor: 'transparent', backgroundColor: C.field },
  fields: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5, rowGap: 12 },
  fieldCell: { width: `${100 / 3}%`, paddingHorizontal: 5 },
});
