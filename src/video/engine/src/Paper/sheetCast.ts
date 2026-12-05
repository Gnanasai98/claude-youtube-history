// Cast for "What Really Happened to Hanged Criminals' Bodies", one SLook per character on the owner's sheet.
import { SLook } from "./SheetRig";

const SKIN = "#F1C9A0", PALE = "#C6CBC2", DK = "#3A2A20", GREY = "#C8C4BC";
const base = { skin: SKIN, hair: DK, hat: "none", hairStyle: "short", waist: "#E8DCC0", breeches: "#D8CCB0", stockings: "#EEE8DC", nose: "point", expr: "neutral" } as const;
const red = { coat: "#A8342A", coatDark: "#7E241E", waist: "#EFE4CC", breeches: "#E4D8BE", crossbelts: true } as const;
const brown = { coat: "#6A4A34", coatDark: "#4E3626", waist: "#8A7A60", breeches: "#4A3A2C", stockings: "#3E3630" } as const;
const black = { coat: "#2E2A2E", coatDark: "#1E1A1E", waist: "#3E3A3E", breeches: "#2A262A", stockings: "#2A262A" } as const;
const green = { coat: "#3E6A50", coatDark: "#2C5040", waist: "#D8CCA8", breeches: "#5A5A56", stockings: "#6A6A66" } as const;

export const CAST: Record<string, SLook> = {
  // cold open + No. 7
  dunk: { ...base, ...red, skin: PALE, hair: "#6A4A30", expr: "asleep" },
  soldier1: { ...base, ...red, hat: "tricorn", expr: "worried", hold: "spade" },
  soldier2: { ...base, ...red, hat: "tricorn", expr: "scheming", hold: "sack" },
  surgeonsman: { ...base, ...brown, hat: "widebrim", hatColor: "#4A3A30", expr: "angry", nose: "bulb", hold: "rope", stubble: true },
  mother: { ...base, coat: "#6A6E66", coatDark: "#4E524A", dress: "#6A6E66", apron: "#F2EADA", hat: "coif", hatColor: "#F7F3EA", expr: "worried", hairStyle: "none" },
  richardson: { ...base, ...brown, hairStyle: "periwig", hair: GREY, expr: "shocked", nose: "bulb", hold: "book" },
  hangman: { ...base, ...black, hat: "tricorn", expr: "scheming", nose: "bulb", hold: "rope" },
  // No. 6
  wild: { ...base, coat: "#2E4A8A", coatDark: "#203668", waist: "#D8B040", breeches: "#3A3A44", stockings: "#EEE8DC", hat: "tricorn", hairStyle: "periwig", hair: GREY, expr: "scheming", hold: "staff" },
  watchman: { ...base, ...brown, hat: "widebrim", hatColor: "#3A2E26", expr: "shocked", hold: "lantern" },
  rambin: { ...base, ...black, hairStyle: "periwig", hair: GREY, expr: "smile", hold: "book" },
  // No. 5
  mother_baby: { ...base, coat: "#5A7090", coatDark: "#405470", dress: "#5A7090", apron: "#F2EADA", fichu: true, hat: "coif", hatColor: "#F7F3EA", expr: "worried", hairStyle: "none", hold: "baby" },
  walter_white: { ...base, ...brown, coat: "#8A8478", coatDark: "#6A6458", skin: PALE, hair: "#B8562A", expr: "asleep" },
  calcraft: { ...base, ...black, hat: "tophat", beard: true, expr: "scheming" },
  // No. 4
  breads: { ...base, coat: "#E8E0D0", coatDark: "#C8C0B0", waist: "#D8CCB0", breeches: "#6A5A4A", apron: "#F4EEE2", expr: "angry", hairStyle: "slick", stubble: true, hold: "cleaver" },
  lamb: { ...base, coat: "#B02A24", coatDark: "#80201C", waist: "#E8DCC0", robe: true, chain: true, hairStyle: "judgewig", hair: "#F2EEE6", expr: "neutral", collar: "none" },
  grebell: { ...base, ...green, hat: "tricorn", hairStyle: "periwig", hair: GREY, expr: "worried" },
  // No. 3
  aldini: { ...base, ...green, hairStyle: "slick", hair: "#1E1612", expr: "smile", hold: "rods", skin: "#E2B080" },
  forster: { ...base, ...brown, coat: "#8A8478", coatDark: "#6A6458", skin: PALE, hair: "#5A4A3A", expr: "asleep" },
  pass: { ...base, ...black, hairStyle: "periwig", hair: GREY, expr: "shocked" },
  // No. 2
  anne: { ...base, coat: "#8A7A64", coatDark: "#6A5A48", dress: "#8A7A64", apron: "#F2EADA", hat: "coif", hatColor: "#F7F3EA", expr: "shocked", hairStyle: "none" },
  petty: { ...base, ...black, hat: "widebrim", hatColor: "#1E1A1E", hairStyle: "long", hair: "#2A1E16", collar: "falling", expr: "neutral" },
  willis: { ...base, ...black, coat: "#2E3448", coatDark: "#1E2436", hairStyle: "long", hair: "#5A3A24", collar: "falling", expr: "worried", hold: "quill" },
  read: { ...base, ...brown, hat: "widebrim", hatColor: "#2A2420", hairStyle: "long", hair: "#7A7468", collar: "falling", beard: true, expr: "angry" },
  // No. 1
  burke: { ...base, ...brown, hat: "bakerboy", hatColor: "#5A5A58", expr: "scheming", nose: "bulb" },
  hare: { ...base, ...green, hair: "#6A4A30", expr: "smile" },
  knox: { ...base, coat: "#5A2E5A", coatDark: "#401E40", waist: "#D8B040", breeches: "#2A2A2E", stockings: "#2A2A2E", hairStyle: "slick", hair: "#1E1612", expr: "scheming", hold: "book" },
  scott: { ...base, ...green, hat: "tophat", hairStyle: "short", hair: "#9A968E", expr: "neutral", hold: "notebook" },
  monro: { ...base, ...black, hairStyle: "bald", hair: "#B8B2A8", expr: "neutral", hold: "quill" },
  // onlookers
  ned: { ...base, coat: "#8A846C", coatDark: "#6A6450", waist: "#C8BC9C", breeches: "#5A4A36", stockings: "#6A6050", hat: "flatcap", hatColor: "#6A5A44", expr: "shocked", scale: 1.06 },
  moll: { ...base, coat: "#8B2E22", coatDark: "#6A2018", dress: "#8B2E22", apron: "#F2EADA", hat: "coif", hatColor: "#F7F3EA", expr: "scheming", hairStyle: "none", scale: 0.94 },
};
