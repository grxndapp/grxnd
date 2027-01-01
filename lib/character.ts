// The colours of the profile character. Keep this file the same in the app (src/lib) and the website (lib).
// Each colour goes from its lightest shade to its darkest, all taken from the blue book's shading.
export const characterColours = [
  { id: "blue", name: "Sky", pale: "#E4F2FF", soft: "#B4D8F8", light: "#A4D9FF", mid: "#71B8FA", strong: "#478FE9", deep: "#3476D3", ink: "#1D3F96" },
  { id: "purple", name: "Grape", pale: "#F2EDFF", soft: "#D4C7F8", light: "#D2C4FE", mid: "#B59CFC", strong: "#9370EA", deep: "#7C58D4", ink: "#4E2999" },
  { id: "pink", name: "Bubblegum", pale: "#FEEAF2", soft: "#F7C2D8", light: "#FEBBD8", mid: "#F38BBD", strong: "#D9589D", deep: "#C13E88", ink: "#810155" },
  { id: "red", name: "Cherry", pale: "#FEEBE9", soft: "#F9BBB6", light: "#FEB6B0", mid: "#FC827C", strong: "#E54A49", deep: "#CC2A2E", ink: "#8A010F" },
  { id: "orange", name: "Tangerine", pale: "#FFECDE", soft: "#FECEAF", light: "#FECCAF", mid: "#FF9B67", strong: "#EC651A", deep: "#D34A00", ink: "#802200" },
  { id: "yellow", name: "Sunshine", pale: "#FFF8DC", soft: "#FFE9A6", light: "#FFE88A", mid: "#FFD43B", strong: "#F7B500", deep: "#DE9300", ink: "#6E3F00" },
  { id: "green", name: "Lime", pale: "#E6F5E2", soft: "#BEE7B8", light: "#B2E9AE", mid: "#73D276", strong: "#12B23D", deep: "#009839", ink: "#005722" },
  { id: "teal", name: "Mint", pale: "#E1F5F0", soft: "#B0E7DB", light: "#9FE9DB", mid: "#49D1BF", strong: "#06AB9C", deep: "#009186", ink: "#04534E" },
] as const;

export type CharacterColour = (typeof characterColours)[number];
export type CharacterColourId = CharacterColour["id"];

export const DEFAULT_CHARACTER_COLOUR: CharacterColourId = "blue";

export function isCharacterColour(id: unknown): id is CharacterColourId {
  return characterColours.some((colour) => colour.id === id);
}

/** The chosen colour, or blue if they haven't picked one. */
export function characterColour(id: unknown): CharacterColour {
  return characterColours.find((colour) => colour.id === id) ?? characterColours[0];
}

/** Waves come 4 to 6 seconds apart, never quite in time, so it feels alive. */
export const nextWaveIn = () => 4000 + Math.random() * 2000;
