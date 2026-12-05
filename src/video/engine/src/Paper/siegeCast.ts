// Cast looks for "8 Disgusting Things People Ate to Survive a Siege" (slug: siege-food).
// All are `look` variants of the house Peasant rig. Keep palette inside ART_STYLE (warm browns, reds, ambers);
// period colour cues are muted so the papercraft look holds.
import { PEASANT, PeasantLook } from "./Peasant";
import { ART } from "./style";

const plain = { noCape: true, noSatchel: true } as const;
const KHAKI = "#C9A46A", KHAKI_SH = "#A9834C";
const GREY = "#9A9288", GREY_SH = "#7C746A";
const BLACK = "#3A2A22", BLACK_SH = "#2A1C16";

export const SIEGE_LEADS: { id: string; name: string; tag: string; look: PeasantLook }[] = [
  { id: "peasant", name: "Our peasant", tag: "skits · every chapter", look: PEASANT },
  { id: "dorra", name: "Dorra Miller", tag: "#8 Vicksburg · 1863", look: { ...PEASANT, ...plain, tunic: "#6E4A6A", tunicShade: "#573A55", skirt: "#5A3A56", hat: "bonnet", hatColor: "#E8D6B0", hatBand: "#8B2012" } },
  { id: "nevinson", name: "Henry Nevinson", tag: "#7 Ladysmith · 1900", look: { ...PEASANT, noCape: true, tunic: KHAKI, tunicShade: KHAKI_SH, shorts: "#8A6A40", hat: "pith", hatColor: "#E6D3A8", hatBand: "#8E5733", mustache: true, collar: "tie" } },
  { id: "hoghton", name: "Gen. Hoghton", tag: "#6 Kut · 1916", look: { ...PEASANT, ...plain, tunic: KHAKI, tunicShade: KHAKI_SH, shorts: "#8A6A40", hat: "peaked", hatColor: "#B8955A", hatBand: "#8B2012", mustache: true, collar: "tie", hair: "#6A5A4C", hairMid: "#7E6E60" } },
  { id: "labouchere", name: "Henry Labouchère", tag: "#5 Paris · 1870", look: { ...PEASANT, ...plain, tunic: BLACK, tunicShade: BLACK_SH, shorts: BLACK_SH, hat: "tophat", hatColor: "#2E2220", hatBand: "#8B2012", mustache: true, collar: "tie" } },
  { id: "lena", name: "Lena Mukhina", tag: "#4 Leningrad · 1941", look: { ...PEASANT, ...plain, tunic: "#6A6058", tunicShade: "#544A44", skirt: "#4A403A", hat: "scarf", hatColor: "#8B2012", hatBand: "#661408", gaunt: true } },
  { id: "lery", name: "Jean de Léry", tag: "#3 Sancerre · 1573", look: { ...PEASANT, ...plain, tunic: BLACK, tunicShade: BLACK_SH, skirt: BLACK, hat: "skullcap", hatColor: "#2A1C16", beard: true, collar: "clerical", hair: "#5A4636" } },
  { id: "lestoile", name: "Pierre de L'Estoile", tag: "#2 Paris · 1590", look: { ...PEASANT, ...plain, tunic: "#5A2E22", tunicShade: "#44221A", shorts: "#3A2A22", hat: "slouch", hatColor: "#2E2220", hatBand: "#8B2012", beard: true, collar: "ruff" } },
  { id: "percy", name: "George Percy", tag: "#1 Jamestown · 1609", look: { ...PEASANT, ...plain, tunic: "#8B2012", tunicShade: "#661408", shorts: "#4E2B18", hat: "slouch", hatColor: "#4E2B18", hatBand: "#E9A85A", mustache: true, beard: true, collar: "ruff", gaunt: true } },
  // ---- "What Really Happened to Hanged Criminals' Bodies" (Georgian pack, owner's sheet Dec 2026) ----
  { id: "dunk", name: "Thomas Dunk", tag: "cold open · corpse", look: { ...PEASANT, ...plain, skin: "#B9BDB4", skinShade: "#9A9E96", tunic: "#A8302A", tunicShade: "#84221E", shorts: "#E6D6B0", crossbelts: "#F2EADA" } },
  { id: "redcoat", name: "Soldier friend", tag: "cold open", look: { ...PEASANT, ...plain, tunic: "#A8302A", tunicShade: "#84221E", shorts: "#E6D6B0", crossbelts: "#F2EADA", hat: "tricorn", hatColor: "#2A1C16", hatBand: "#E6D6B0" } },
  { id: "surgeonsman", name: "Surgeons' man", tag: "No. 7", look: { ...PEASANT, ...plain, tunic: "#6E4A30", tunicShade: "#553722", shorts: "#4E3420", hat: "tricorn", hatColor: "#4E3420", hatBand: "#3A2418" } },
  { id: "mother", name: "Grieving mother", tag: "No. 7", look: { ...PEASANT, ...plain, tunic: "#7C8478", tunicShade: "#62695F", skirt: "#5E6458", apron: "#E8DCC4", hat: "coif", hatColor: "#F2EADA", hatBand: "#C9B89A" } },
  { id: "richardson", name: "Samuel Richardson", tag: "No. 7 · 1740", look: { ...PEASANT, ...plain, tunic: "#7A5236", tunicShade: "#5E3E28", shorts: "#5E3E28", collar: "tie", hair: "#D8D2C6", hairMid: "#B8B2A6" } },
  { id: "hangman", name: "Tyburn hangman", tag: "No. 7", look: { ...PEASANT, ...plain, tunic: "#2E2422", tunicShade: "#1E1614", shorts: "#2E2422", hat: "tricorn", hatColor: "#1E1614", hatBand: "#6A5232" } },
  { id: "ned", name: "Ned", tag: "onlooker · asks", look: { ...PEASANT, ...plain, tunic: "#8E8468", tunicShade: "#726A52", shorts: "#5A4A36", hat: "cap", hatColor: "#6A5A44", hatBand: "#4E4030" } },
  { id: "moll", name: "Moll", tag: "onlooker · punchline", look: { ...PEASANT, ...plain, tunic: "#8B2E22", tunicShade: "#6A2018", skirt: "#6A2018", apron: "#F2EADA", hat: "coif", hatColor: "#F2EADA", hatBand: "#C9B89A" } },
];

export const SIEGE_EXTRAS: { name: string; tag: string; look: PeasantLook }[] = [
  { name: "Starving defender", tag: "cold open · Jerusalem", look: { ...PEASANT, noSatchel: true, tunic: "#B89470", tunicShade: "#96744F", cape: "#7A5A3A", capeShade: "#5A3E24", capeLight: "#8E6E4A", gaunt: true } },
  { name: "Confederate soldier", tag: "#8", look: { ...PEASANT, ...plain, tunic: GREY, tunicShade: GREY_SH, shorts: "#6A6258", hat: "kepi", hatColor: GREY, hatBand: "#2A1C16" } },
  { name: "British trooper", tag: "#7", look: { ...PEASANT, noCape: true, tunic: KHAKI, tunicShade: KHAKI_SH, shorts: "#8A6A40", hat: "pith", hatColor: "#E6D3A8", hatBand: "#8E5733" } },
  { name: "Indian soldier", tag: "#6", look: { ...PEASANT, ...plain, tunic: KHAKI, tunicShade: KHAKI_SH, shorts: "#8A6A40", hat: "turban", hatColor: "#D9C9A0", hatBand: "#A9834C", beard: true } },
  { name: "Gunner", tag: "#6 · skit", look: { ...PEASANT, ...plain, tunic: KHAKI, tunicShade: KHAKI_SH, shorts: "#8A6A40", hat: "cap", hatColor: KHAKI_SH, hatBand: "#6A5232" } },
  { name: "Voisin waiter", tag: "#5 · skit", look: { ...PEASANT, ...plain, tunic: BLACK, tunicShade: BLACK_SH, shorts: BLACK_SH, collar: "bowtie", apron: "#F2E6CE", mustache: true } },
  { name: "National Guard", tag: "#5", look: { ...PEASANT, ...plain, tunic: "#3E4A66", tunicShade: "#2E384E", shorts: "#8B2012", hat: "kepi", hatColor: "#8B2012", hatBand: "#3E4A66" } },
  { name: "Sancerre woman", tag: "#3", look: { ...PEASANT, ...plain, tunic: "#A0603C", tunicShade: "#844C2E", skirt: "#5A3A26", apron: "#E8D6B0", hat: "scarf", hatColor: "#E8D6B0", hatBand: "#C9B89A" } },
  { name: "Gravedigger", tag: "#2", look: { ...PEASANT, noSatchel: true, tunic: "#7A5A3A", tunicShade: "#5A3E24", hat: "cap", hatColor: "#4E2B18", hatBand: "#3A1F11", gaunt: true } },
  { name: "Jamestown settler", tag: "#1", look: { ...PEASANT, noSatchel: true, tunic: "#8E7A5A", tunicShade: "#6E5C40", cape: "#5A3E24", capeShade: "#3E2A18", capeLight: "#6E4E30", hat: "slouch", hatColor: "#4E2B18", hatBand: "#2A1C16", gaunt: true } },
  { name: "Archaeologist", tag: "#1 · 2012", look: { ...PEASANT, noCape: true, tunic: "#6E7A4A", tunicShade: "#56603A", shorts: "#8A6A40", hat: "brim", hatColor: "#C9A46A", hatBand: "#6A5232", glasses: true } },
];
export const _art = ART;
