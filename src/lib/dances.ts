export const DURATIONS = [15, 26] as const;
export type Duration = (typeof DURATIONS)[number];

export const ASPECTS = [
  { id: "9:16" as const, label: "Vertical", hint: "Reels / TikTok" },
  { id: "1:1" as const, label: "Cuadrado", hint: "Feed" },
  { id: "16:9" as const, label: "Horizontal", hint: "YouTube" },
];
export type AspectRatio = (typeof ASPECTS)[number]["id"];

export type Dance = {
  id: string;
  name: string;
  origin: string;
  beat: string;
  prompt: string;
  pair: string;
};

export const DANCES: Dance[] = [
  {
    id: "salsa",
    name: "Salsa",
    origin: "Caribe",
    beat: "Rápido, brillante",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances solo salsa with confident Cuban motion: quick footwork, sharp hip isolations, stylish arm work and a clean spin. Full body visible head to toe, on beat with lively salsa music. Warm nightclub floor, tungsten spotlight, cinematic mid-shot circling slowly. Preserve identity exactly. No extra people, no morphing, fully clothed, tasteful.",
    pair:
      "They dance salsa as partners: cross-body lead, quick footwork, hip isolations, a shared turn and a dip that stays fully clothed. Both full bodies visible, on a lively salsa beat.",
  },
  {
    id: "bachata",
    name: "Bachata",
    origin: "Dominicana",
    beat: "Suave, romántico",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances solo bachata: close-body hip rolls, side steps, gentle body waves and a slow turn. Full body visible. Sensual but tasteful, fully clothed. Soft guitar bachata music on beat. Dim club, warm side light, slow camera drift. Preserve identity exactly. No extra people.",
    pair:
      "They dance bachata as a close couple: side steps, hip rolls, a gentle body wave and a slow shared turn. Tasteful, fully clothed, soft guitar bachata on beat.",
  },
  {
    id: "cumbia",
    name: "Cumbia",
    origin: "Latam",
    beat: "Alegre, saltado",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances festive cumbia: bouncing side steps, shoulder sway, smiling, light hops in place. Full body visible. Accordion-forward cumbia music on beat. Colorful but realistic fiesta patio at dusk, string lights bokeh, handheld energy. Preserve identity exactly. No extra people, fully clothed, tasteful.",
    pair:
      "They dance festive cumbia side by side and circling each other: bouncing steps, shoulder sway, smiles, light hops. Accordion cumbia on beat.",
  },
  {
    id: "cueca",
    name: "Cueca",
    origin: "Chile",
    beat: "Pañuelo y zapateo",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances Chilean cueca solo: small hopping zapateo steps, circling, waving a white handkerchief in one hand with playful pauses. Full body visible. Traditional cueca music with guitar and harp, on beat. Wooden ramada patio, late afternoon sun, Chilean folk atmosphere. Preserve identity exactly. No extra people, fully clothed, tasteful.",
    pair:
      "They dance Chilean cueca as a couple: hopping zapateo, circling each other, each waving a white handkerchief, playful pauses and a smile. Guitar and harp cueca on beat, wooden ramada.",
  },
  {
    id: "tango",
    name: "Tango",
    origin: "Argentina",
    beat: "Dramático",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances expressive solo tango: long strides, dramatic pauses, sharp head snaps, ochos and a deep lunge. Full body visible. Melancholic bandoneon tango music on beat. Dark milonga, single hard spotlight, high contrast cinematic. Preserve identity exactly. No extra people, fully clothed, tasteful.",
    pair:
      "They dance Argentine tango as partners in close embrace: long strides, ochos, dramatic pauses, a tasteful lunge. Bandoneon on beat, dark milonga spotlight.",
  },
  {
    id: "merengue",
    name: "Merengue",
    origin: "Dominicana",
    beat: "Marcha alegre",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances merengue: marching two-step, hip twist, cheerful arm swing. Full body visible. Fast merengue music on beat. Bright tropical club, warm practical lights. Preserve identity exactly. No extra people, fully clothed, tasteful.",
    pair:
      "They dance merengue as a couple: marching two-step together, hip twist, cheerful arm swing. Fast merengue on beat.",
  },
  {
    id: "reggaeton",
    name: "Reggaetón",
    origin: "Urbano",
    beat: "Dembow",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances tasteful urban reggaeton: rhythmic chest isolations, knee bounces, confident steps, fully clothed, not sexualized. Full body visible. Dembow beat music on tempo. Neon-lit but realistic city rooftop at night, cinematic. Preserve identity exactly. No extra people.",
    pair:
      "They dance tasteful urban reggaeton facing each other: knee bounces, chest isolations, confident steps, fully clothed, not sexualized. Dembow on tempo.",
  },
  {
    id: "vals",
    name: "Vals",
    origin: "Clásico",
    beat: "Tres tiempos",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances an elegant solo waltz: rising and falling in 3/4, graceful turns, open arms, floating across the floor. Full body visible. Waltz orchestra music on beat. Grand ballroom, chandelier bokeh, slow orbiting camera. Preserve identity exactly. No extra people, fully clothed, tasteful.",
    pair:
      "They dance a ballroom waltz together: rise and fall in 3/4, turning as a couple across the floor, open frame, elegant and fully clothed. Waltz orchestra on beat.",
  },
  {
    id: "hiphop",
    name: "Hip-hop",
    origin: "Calle",
    beat: "Fuerte, marcado",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances hip-hop: bounce, isolations, a freeze, a pop and a clean groove in place. Full body visible. Punchy hip-hop instrumental on beat. Industrial warehouse studio, hard rim light. Preserve identity exactly. No extra people, fully clothed, tasteful.",
    pair:
      "They dance hip-hop together: shared bounce, isolations, a freeze and a groove, trading energy but staying side by side. Punchy instrumental on beat.",
  },
  {
    id: "samba",
    name: "Samba",
    origin: "Brasil",
    beat: "Vibrante",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances samba no pé: fast bouncing feet, rolling hips, lively shoulders, joyful face. Full body visible. Samba batucada on beat. Warm outdoor street at golden hour. Preserve identity exactly. No extra people, fully clothed, tasteful carnival energy without costume overload.",
    pair:
      "They dance samba no pé as a pair: fast bouncing feet, rolling hips, lively shoulders, joyful faces, circling slightly. Batucada on beat.",
  },
  {
    id: "rock",
    name: "Rock salvaje",
    origin: "Rock",
    beat: "Guitarra y golpe",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances wild rock and roll: wide stance, hard stomps, controlled headbanging, air-guitar bursts, fist pumps and a spin in place. Full body visible. Distorted electric guitar and a driving drum beat, on tempo. Dark club stage, white spotlight, a little haze. Fully clothed, tasteful, energetic but not violent. Preserve identity exactly. No extra people.",
    pair:
      "They dance wild rock together on a club stage: stomps, controlled head movement, air-guitar and fist pumps, facing each other and the crowd. Electric guitar and drums on beat. Fully clothed, energetic, not violent.",
  },
  {
    id: "disco",
    name: "Disco",
    origin: "Pista",
    beat: "Cuatro por cuatro",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances classic disco: pointing finger, rolling hips, Saturday-night side steps, a spin and a pose. Full body visible. Four-on-the-floor disco with strings and a steady kick, on beat. Mirror-ball lights over a warm dance floor. Fully clothed, tasteful, joyful. Preserve identity exactly. No extra people.",
    pair:
      "They dance classic disco as a pair: pointing, hip rolls, side steps, a shared spin and a pose under a mirror ball. Four-on-the-floor disco beat. Fully clothed and joyful.",
  },
  {
    id: "twist",
    name: "Twist",
    origin: "Años 60",
    beat: "Rítmico, giratorio",
    prompt:
      "The same person from the photo — identical face, age, skin, hair, glasses if any, body and clothing — dances the classic 1960s Twist: feet planted close together, knees together, twisting the body from side to side on the balls of the feet, arms swinging naturally or pointing, energetic and fun. Full body visible head to toe. Upbeat 60s rock and roll Twist music with electric guitar and drums, on the beat. Retro dance floor with warm lights, period atmosphere. Preserve identity exactly. No extra people, fully clothed, tasteful.",
    pair:
      "They dance the classic 1960s Twist as a pair facing each other: feet close, knees together, twisting bodies side to side in rhythm, arms swinging, smiling and energetic. Upbeat 60s Twist music on the beat. Fully clothed, tasteful, retro atmosphere.",
  },
];

export function danceById(id: string): Dance {
  return DANCES.find((d) => d.id === id) ?? DANCES[0];
}

export function buildPrompt(
  dance: Dance,
  aspectRatio: AspectRatio,
  extra?: string,
): string {
  const frame =
    aspectRatio === "9:16"
      ? "Compose as a vertical 9:16 shot, subject centered, full body in frame."
      : aspectRatio === "1:1"
        ? "Compose as a square 1:1 shot, subject centered, full body in frame."
        : "Compose as a wide 16:9 cinematic shot, subject centered, full body in frame.";
  const extraBit =
    extra && extra.trim()
      ? ` Additional direction from the user: ${extra.trim().slice(0, 240)}`
      : "";
  return [
    "Image-to-video: animate the exact person in the source photo so they actually DANCE.",
    "The body must move: feet stepping, knees bending, hips and torso on the beat, arms gesturing.",
    "Do not pan, zoom, shake, or gently rock a frozen still photo. This is choreography, not a Ken Burns still.",
    "Keep identical face, age, gender presentation, hair, skin, glasses, body type and clothing.",
    "One dancer only, full body head-to-toe in frame, fully clothed, tasteful.",
    dance.prompt,
    frame,
    "If the source is a close portrait, reveal a full-body dancing shot of that same person with the same face.",
    extraBit,
  ]
    .filter(Boolean)
    .join(" ");
}

export function buildDuoPrompt(
  dance: Dance,
  aspectRatio: AspectRatio,
  extra?: string,
): string {
  const frame =
    aspectRatio === "9:16"
      ? "Vertical 9:16. Both dancers stay in frame, head to toe."
      : aspectRatio === "1:1"
        ? "Square 1:1. Both dancers stay in frame, head to toe."
        : "Wide 16:9 cinematic. Both dancers stay in frame, head to toe.";
  const extraBit =
    extra && extra.trim()
      ? ` Additional direction: ${extra.trim().slice(0, 240)}`
      : "";
  return [
    "Reference-to-video of exactly two people dancing together.",
    "Dancer A is the exact person in <IMAGE_0>. Dancer B is the exact person in <IMAGE_1>.",
    "Keep each face, age, hair, skin, glasses, body type and clothing identical to their own photo. Do not swap faces. Do not merge them into one person.",
    "Animate real bodies: feet stepping, knees bending, hips and torsos on the beat, arms in the dance. Partner connection, not two frozen photos sliding.",
    "Only these two people. No third dancer. Fully clothed, tasteful.",
    dance.pair,
    frame,
    "If a photo is a close portrait, show that same person full-body with the same face.",
    extraBit,
  ]
    .filter(Boolean)
    .join(" ");
}

export function buildExtendPrompt(
  dance: Dance,
  people: 1 | 2,
  extra?: string,
): string {
  const extraBit =
    extra && extra.trim()
      ? ` Additional direction: ${extra.trim().slice(0, 240)}`
      : "";
  const who =
    people === 2
      ? "Both people already in the video keep dancing together. Do not add or remove anyone. Do not swap their faces."
      : "The same single person keeps dancing. Do not add anyone.";
  return [
    "Extend this dance video from its last moment. Seamless continuation, no cut, no new scene, no pose reset.",
    "Same rhythm, same clothes, same place, same camera feel. The body is already moving.",
    "Feet step, knees bend, hips and torso stay on the beat, arms keep the choreography.",
    who,
    people === 2 ? dance.pair : dance.prompt,
    "Fully clothed, tasteful.",
    extraBit,
  ]
    .filter(Boolean)
    .join(" ");
}
