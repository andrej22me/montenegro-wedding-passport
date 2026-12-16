/**
 * The painted bay (public/images/elegant/map/bay.webp, 3072 x 2643). Every coordinate here is in
 * that image's pixels, so pins, labels and the boat route sit exactly on the painting.
 */
export const BAY = { src: "/images/elegant/map/bay-v2.webp", w: 3072, h: 2643 } as const;

/** Venue pins, in EVENTS order: Savina (Herceg Novi), the Citadela (Budva), Aura (Tivat). */
export const BAY_PINS: [number, number][] = [
  [638.7, 732.2],
  [2414.1, 2277.3],
  [1475.2, 918.6],
];

/** Boat route key points. Each leg is smoothed into a curve in the component. */
export const BAY_LEGS: [number, number][][] = [
  // Savina, out of the bay mouth, round Luštica and down the coast to Budva
  [
    [638.7, 732.2], [652, 790], [600, 862], [520, 953], [499, 1043], [500, 1137], [535, 1221], [553, 1296],
    [604, 1372], [740, 1508], [868, 1628], [956, 1658], [1114, 1667], [1274, 1668], [1342, 1698], [1418, 1778],
    [1447, 1847], [1455, 1924], [1503, 2004], [1702, 2211], [1906, 2414], [1972, 2449], [2131, 2452],
    [2241, 2445], [2325, 2407], [2390, 2339], [2414.1, 2277.3],
  ],
  // Budva, back up the open sea, in through the bay mouth to Tivat
  [
    [2414.1, 2277.3], [2335, 2357], [2268, 2442], [2169, 2544], [2100, 2571], [1940, 2573], [1700, 2573],
    [1608, 2564], [1546, 2518], [1300, 2275], [1000, 1975], [700, 1690], [634, 1600], [618, 1520], [617, 1270],
    [608, 1162], [570, 1097], [559, 1040], [586, 988], [650, 946], [743, 932], [870, 926], [960, 904],
    [1063, 867], [1147, 828], [1232, 791], [1302, 762], [1360, 762], [1410, 795], [1437, 847], [1475.2, 918.6],
  ],
];

/** Place names painted over the map, shown at mid zoom. */
export const BAY_LABELS: { x: number; y: number; text: string; kind?: "sea" | "bay" }[] = [
  { x: 454, y: 690, text: "Herceg Novi" },
  { x: 1526, y: 446, text: "Perast" },
  { x: 1992, y: 999, text: "Kotor" },
  { x: 1630, y: 1010, text: "Tivat" },
  { x: 2464, y: 2192, text: "Budva" },
  { x: 1504, y: 199, text: "Risan" },
  { x: 1152, y: 823, text: "Bay of Kotor", kind: "bay" },
  { x: 900, y: 2150, text: "Adriatic Sea", kind: "sea" },
];
