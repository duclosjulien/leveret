import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, TextInput, View } from 'react-native';

import { Button, FoodTile, Glyph, Sheet, styles as ui, T, Tap } from '@/components/ui';
import type { Food } from '@/lib/nutrition';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

const FILTERS = ['Tous', 'Ingrédients', 'Repas'] as const;
const kindOf = (f: Food) => (f.meal ? 'Repas' : 'Ingrédients');

/** Lets "oeufs" find "Œufs" and "epinards" find "Épinards". */
const plain = (text: string) => text.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Every food: log it, star it for quick add, edit it or create a new one. */
export default function Foods() {
  const { foods, pins, countOf, add, togglePin } = useStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Tous');
  const q = plain(query.trim());
  const shown = foods.filter((f) => (filter === 'Tous' || kindOf(f) === filter) && plain(f.name).includes(q));

  const create = (kind: 'ingredient' | 'meal') => {
    // So the new one is in view on return.
    setQuery('');
    setFilter('Tous');
    router.push({ pathname: '/food', params: { kind } });
  };

  return (
    <Sheet
      title="Autre chose"
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button label="Nouvel ingrédient" bg={C.yellow} color={C.ink} onPress={() => create('ingredient')} style={{ flex: 1 }} />
          <Button label="Nouveau repas" bg={C.button} color={C.ink} onPress={() => create('meal')} style={{ flex: 1 }} />
        </View>
      }>
      <View style={{ paddingHorizontal: 20, gap: 10, paddingBottom: 6 }}>
        <TextInput accessibilityLabel="Rechercher un aliment" placeholder="Rechercher un ingrédient ou un repas" placeholderTextColor={C.soft} value={query} onChangeText={setQuery} autoCorrect={false} clearButtonMode="while-editing" style={[ui.input, { borderRadius: 24, paddingHorizontal: 18 }]} />
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {FILTERS.map((name) => {
            const on = name === filter;
            return (
              <Tap key={name} accessibilityState={{ selected: on }} onPress={() => setFilter(name)} style={[ui.center, { flex: 1, height: 44, borderRadius: 22, backgroundColor: on ? C.ink : C.field }]}>
                <T weight={600} size={15} color={on ? C.white : C.ink} maxFontSizeMultiplier={1.2}>{name}</T>
              </Tap>
            );
          })}
        </View>
      </View>
      <FlatList
        data={shown}
        keyExtractor={(f) => f.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}
        ListEmptyComponent={<T style={{ marginTop: 20 }}>{q ? 'Aucun résultat. Le créer ci-dessous pour le garder dans la liste.' : 'Rien pour l’instant. Les repas créés apparaissent ici.'}</T>}
        renderItem={({ item: f }) => {
          const count = countOf(f.id);
          const pinned = pins.includes(f.id);
          return (
            <View style={[ui.row, ui.divider, { paddingVertical: 8 }]}>
              <FoodTile icon={f.icon} tint={f.tint} size={48} />
              <View style={{ flex: 1, paddingLeft: 10 }}>
                <T weight={600}>{f.name}</T>
                <T size={14} color={C.soft}>{f.serving}</T>
              </View>
              <Tap accessibilityLabel={`${f.name} dans l’ajout rapide`} accessibilityState={{ selected: pinned }} onPress={() => togglePin(f.id)} style={[ui.center, { width: 44, height: 44 }]}>
                <Glyph name="star" size={24} fill={pinned ? C.yellow : 'none'} width={1.8} />
              </Tap>
              <Tap accessibilityLabel={`Modifier ${f.name}`} onPress={() => router.push({ pathname: '/food', params: { id: f.id } })} style={[ui.center, { width: 44, height: 44 }]}>
                <Glyph name="pencil" />
              </Tap>
              <Tap accessibilityLabel={`Ajouter ${f.name}${count ? `, ${count} aujourd’hui` : ''}`} onPress={() => add(f)} style={[ui.center, { minWidth: 44, height: 44, marginLeft: 2, borderRadius: 22, backgroundColor: count ? C.ink : C.button }]}>
                {count ? <T weight={700} size={18} color={C.white} maxFontSizeMultiplier={1.2}>{count}</T> : <Glyph name="plus" size={18} width={3} />}
              </Tap>
            </View>
          );
        }}
      />
    </Sheet>
  );
}
