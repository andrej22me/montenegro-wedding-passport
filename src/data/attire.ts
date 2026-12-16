// Attire mood boards, one per event. Kept apart from weddingData.ts so design and RSVP work never touch the same file.
// Brief: Ivana, Dec 16 2026. Hand-painted, vintage-inspired fashion illustrations, like a Mediterranean travel
// journal or a fashion sketchbook: garments on hangers, soft gouache and watercolour, no models, no photography.
// One painted look for her and one for him per event (generated in Canva from Ivana's hanger reference).
// Paintings are on white: show them with mix-blend-mode: multiply so the white drops out on parchment.

export type Swatch = { name: string; hex: string };

/** A painted outfit (928×1289 on white) and the pieces it stands for. */
export interface Look {
  image: string;
  alt: string;
  items: string[];
}

export interface AttireBoard {
  slug: "rehearsal-dinner" | "wedding" | "farewell"; // matches EVENTS[].slug
  description: string; // the short dress code description
  her: Look;
  him: Look;
  palette: Swatch[];
}

export const LOOK_SIZE = { w: 928, h: 1289 };

export const ATTIRE_INTRO =
  "Three celebrations, three moods. A page from our sketchbook for each one, so you can pack once and feel at ease from the vineyard to the beach.";

export const PALETTE_NOTE = "The colours are here for inspiration only. Wear what makes you feel wonderful.";

const img = (slug: string, who: "her" | "him") => `/images/elegant/attire/looks/${slug}-${who}.webp`;

export const ATTIRE_BOARDS: AttireBoard[] = [
  {
    slug: "rehearsal-dinner",
    description: "A relaxed yet sophisticated evening at a Mediterranean vineyard.",
    her: {
      image: img("rehearsal-dinner", "her"),
      alt: "Painting of a flowing floral maxi dress in terracotta and olive on a wooden hanger, a straw clutch and gold earrings below",
      items: ["Flowing maxi and midi dresses", "Floral prints and elegant summer dresses", "Refined accessories"],
    },
    him: {
      image: img("rehearsal-dinner", "him"),
      alt: "Painting of a warm beige linen suit over an open-collar shirt on a wooden hanger, tan suede loafers below",
      items: ["Linen suits", "Tailored trousers and open-collar shirts", "Loafers"],
    },
    palette: [
      { name: "Olive green", hex: "#8E9A6B" },
      { name: "Warm beige", hex: "#D9C4A0" },
      { name: "Terracotta", hex: "#B86B50" },
      { name: "Soft blue", hex: "#9DB2C4" },
      { name: "Muted rose", hex: "#C9A19A" },
    ],
  },
  {
    slug: "wedding",
    description: "Timeless elegance for the most formal celebration of the weekend.",
    her: {
      image: img("wedding", "her"),
      alt: "Painting of a floor-length deep burgundy evening gown on a wooden hanger, an antique gold clutch below",
      items: ["Floor-length evening gowns", "Sophisticated silhouettes", "Elegant accessories"],
    },
    him: {
      image: img("wedding", "him"),
      alt: "Painting of a classic black tuxedo with a white dress shirt and black bow tie on a wooden hanger, black formal shoes below",
      items: ["Classic black tuxedos", "White dress shirts and black bow ties", "Formal shoes"],
    },
    palette: [
      { name: "Black", hex: "#1F1C1D" },
      { name: "Deep burgundy", hex: "#6A1E2C" },
      { name: "Rich green", hex: "#2F4F3E" },
      { name: "Midnight blue", hex: "#232F4A" },
      { name: "Antique gold", hex: "#B69A60" },
    ],
  },
  {
    slug: "farewell",
    description: "A lighter, relaxed and playful afternoon on the coast.",
    her: {
      image: img("farewell", "her"),
      alt: "Painting of a blue and ivory striped beach kaftan and sarong with a straw hat on a wooden hanger, a woven basket and sandals below",
      items: ["Elegant swimwear", "Sarongs and beach cover-ups", "Straw hats and resort accessories"],
    },
    him: {
      image: img("farewell", "him"),
      alt: "Painting of an ivory linen shirt and Adriatic blue swim shorts on a wooden hanger, tan leather sandals below",
      items: ["Swim shorts", "Lightweight linen shirts", "Relaxed beachwear and sandals"],
    },
    palette: [
      { name: "Adriatic blue", hex: "#315C73" },
      { name: "Sea glass", hex: "#A9C4D2" },
      { name: "Sand", hex: "#E3D3B5" },
      { name: "Ivory", hex: "#F3EBDD" },
      { name: "Driftwood", hex: "#B9A58A" },
    ],
  },
];
