// Newspaper-style rhythm for the homepage grid (3 columns on desktop):
//
//   [          lead — full width          ]   project 1
//   [  2  ]  [  3  ]  [  4  ]                 three across
//   [     5 (wide)     ]  [  6  ]             feature row
//   [  7  ]  [  8  ]  [  9  ]                 three across
//   [  10  ]  [     11 (wide)     ]           feature row, wide card flips side
//
// A short last row is stretched so the grid never ends with an empty slot.

export interface CardSlot {
  span: 1 | 2 | 3; // desktop columns
  tall: boolean; // taller banner: the lead and feature rows
}

export function planGrid(count: number): CardSlot[] {
  if (count === 0) return [];

  const rows: CardSlot[][] = [[{ span: 3, tall: true }]];
  let left = count - 1;
  let featureRows = 0;

  for (let r = 0; left > 0; r++) {
    const isFeature = r % 2 === 1;
    let row: CardSlot[];

    if (isFeature) {
      row =
        featureRows++ % 2 === 0
          ? [{ span: 2, tall: true }, { span: 1, tall: true }]
          : [{ span: 1, tall: true }, { span: 2, tall: true }];
    } else {
      row = [1, 2, 3].map(() => ({ span: 1, tall: false }));
    }

    if (left < row.length) {
      // Short last row: one card fills the row, two cards split it 2 + 1
      row = left === 1 ? [{ span: 3, tall: true }] : [{ span: 2, tall: true }, { span: 1, tall: true }];
    }

    rows.push(row);
    left -= row.length;
  }

  return rows.flat();
}

/** Grid classes for a slot. Tablet (2 columns): only the lead, and a lone last card, go full width. */
export function slotClasses(slot: CardSlot, index: number, count: number): string {
  const desktop = { 1: "", 2: "lg:col-span-2", 3: "lg:col-span-3" }[slot.span];
  const tabletFull = index === 0 || (index === count - 1 && (count - 1) % 2 === 1);
  return [tabletFull ? "sm:col-span-2" : "", desktop].filter(Boolean).join(" ");
}
