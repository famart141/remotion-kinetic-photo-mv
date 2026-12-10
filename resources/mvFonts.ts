import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadPlusJakartaSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadSyne } from "@remotion/google-fonts/Syne";

const anton = loadAnton("normal", { weights: ["400"] });
const cinzel = loadCinzel("normal", { weights: ["400", "600", "700"] });
const syne = loadSyne("normal", { weights: ["700", "800"] });
const oswald = loadOswald("normal", { weights: ["600", "700"] });
const caveat = loadCaveat("normal", { weights: ["600", "700"] });
const serif = loadInstrumentSerif("normal", { weights: ["400"] });
const serifItalic = loadInstrumentSerif("italic", { weights: ["400"] });
const sans = loadPlusJakartaSans("normal", { weights: ["500", "700", "800"] });
const mono = loadJetBrainsMono("normal", { weights: ["500", "600"] });

export const MV_FONTS = {
  /** Ultra-bold condensed impact font (Motion Nations, Overtime, Bats) */
  impact: anton.fontFamily,
  /** Condensed tall poster font (Motion Nations tape labels & Bats) */
  condensed: oswald.fontFamily,
  /** Wide brutalist display font (Bats & Overtime) */
  wide: syne.fontFamily,
  /** Cinema monumental serif (Adele Skyfall) */
  cinema: cinzel.fontFamily,
  /** Editorial italic serif (Word Crimes & romantic accents) */
  serif: serif.fontFamily,
  serifItalic: serifItalic.fontFamily,
  /** Hand-drawn sketch lettering (Coldplay Something Just Like This & Alfie Templeman) */
  sketch: caveat.fontFamily,
  /** Clean kinetic sans (Lupe Fiasco) */
  sans: sans.fontFamily,
  mono: mono.fontFamily,
} as const;
