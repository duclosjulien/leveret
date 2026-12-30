import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';

import { Button, FoodIcon, FoodTile, Sheet, styles as ui, T, Tap } from '@/components/ui';
import { ICON_LABELS, ICON_NAMES, type IconName } from '@/lib/icons';
import { NUTRIENTS, parseAmount, toInput } from '@/lib/nutrition';
import { useStore } from '@/lib/store';
import { C, FONT, TINT_NAMES, TINTS } from '@/lib/theme';

/** Creates or edits an ingredient or a meal. */
export default function FoodForm() {
  const { id, kind } = useLocalSearchParams<{ id?: string; kind?: string }>();
  const { foods, pins, saveFood, deleteFood } = useStore();
  const [old] = useState(() => foods.find((f) => f.id === id));
  const isMeal = old ? !!old.meal : kind === 'meal';

  const [name, setName] = useState(old?.name ?? '');
  const [serving, setServing] = useState(old?.serving ?? (isMeal ? '1 portion' : ''));
  const [icon, setIcon] = useState<IconName>(old?.icon ?? (isMeal ? 'plate' : 'cereal'));
  const [tint, setTint] = useState(old?.tint ?? TINTS.Blue);
  const [amounts, setAmounts] = useState(() => NUTRIENTS.map((_, i) => (old ? toInput(old.v[i]) : '')));
  const [pinned, setPinned] = useState(!!old && pins.includes(old.id));
  const [eaten, setEaten] = useState(!old);
  const [error, setError] = useState('');

  const title = isMeal ? (old ? 'Modifier le repas' : 'Nouveau repas') : old ? 'Modifier l’ingrédient' : 'Nouvel ingrédient';

  const save = () => {
    if (!name.trim()) return setError('Donner d’abord un nom.');
    saveFood({
      ...old, name: name.trim(), serving: serving.trim() || '1 portion', icon, tint,
      v: amounts.map(parseAmount), meal: isMeal || undefined,
    }, pinned, eaten);
    if (eaten) router.dismissTo('/');
    else router.back();
  };

  return (
    <Sheet
      title={title}
      close="Annuler"
      footer={
        <>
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

        <T weight={700} style={s.heading}>{isMeal ? 'Par portion' : 'Par portion, selon l’étiquette'}</T>
        <View style={s.fields}>
          {NUTRIENTS.map((n, i) => (
            <View key={n.name} style={s.fieldCell}>
              <T weight={500} size={14} maxFontSizeMultiplier={1.2}>{n.name}, {n.unit}</T>
              <TextInput accessibilityLabel={`${n.name}, ${n.unit}`} keyboardType="decimal-pad" selectTextOnFocus placeholder="0" placeholderTextColor={C.soft} value={amounts[i]} onChangeText={(t) => setAmounts(amounts.map((a, j) => (j === i ? t : a)))} style={[ui.input, { marginTop: 4, fontFamily: FONT[600], fontSize: 17 }]} />
            </View>
          ))}
        </View>

        {old ? null : (
          <View style={[ui.row, { justifyContent: 'space-between', marginTop: 16, minHeight: 48 }]}>
            <T weight={600}>Ajouter à aujourd’hui</T>
            <Switch accessibilityLabel="Ajouter à aujourd’hui" value={eaten} onValueChange={setEaten} trackColor={{ true: C.link }} />
          </View>
        )}
        <View style={[ui.row, { justifyContent: 'space-between', marginTop: old ? 16 : 0, minHeight: 48 }]}>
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
