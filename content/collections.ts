// Weaves and categories. The craft notes are general, publicly known information about each weave,
// not claims about this business. Protected (GI) names apply only to genuine pieces.

export type Occasion = "wedding" | "festival" | "office" | "daily";
export type Collection = {
  slug: string;
  name: string;
  script?: string; // local-script name, shown as an accent
  region: string;
  kind: "weave" | "category";
  colours: [string, string, string]; // body, border, zari: used for swatches, placeholders and the loom
  occasions: Occasion[];
  cover?: string; // image key: a stock slot or a catalogue item id
  gi?: boolean;
  story: {
    origin: string;
    fabric: string;
    border: string;
    recognise: string;
    care: string;
  };
};

const silkCare = "Dry-clean only for the first few washes. Store folded in a muslin cloth, refold every few months so the zari doesn't crack at the creases, and keep it away from perfume and direct sunlight.";
const cottonCare = "Soak in cold salted water before the first wash to set the colour. Hand-wash gently in mild soap, dry in shade, and starch lightly if you like a crisp drape.";

export const collections: Collection[] = [
  {
    slug: "kanchipuram-pattu", name: "Kanchipuram Pattu", script: "కంచి పట్టు", region: "Kanchipuram, Tamil Nadu", kind: "weave", gi: true,
    colours: ["#B3122E", "#0F5E7A", "#C9A44C"], occasions: ["wedding", "festival"], cover: "pink-gold",
    story: {
      origin: "Woven in and around the temple town of Kanchipuram for centuries, these are the classic South Indian wedding silks.",
      fabric: "Heavy mulberry silk, woven with three-ply silk threads for body and weight.",
      border: "Wide contrast borders, often joined to the body with the korvai interlocking technique, with temple (gopuram) and checks motifs in real zari.",
      recognise: "Body and border in boldly contrasting colours, a dense, lustrous weave that feels heavy in the hand, and a richly worked pallu.",
      care: silkCare,
    },
  },
  {
    slug: "dharmavaram", name: "Dharmavaram Silk", script: "ధర్మవరం", region: "Dharmavaram, Andhra Pradesh (near Anantapur)", kind: "weave", gi: true,
    colours: ["#5A0F1E", "#E8A317", "#C9A44C"], occasions: ["wedding", "festival"], cover: "bride-green",
    story: {
      origin: "Dharmavaram, a short drive from Anantapur, is one of Andhra Pradesh's great silk-weaving towns, famous for bridal silks.",
      fabric: "Rich mulberry silk, often in two-tone 'shot' colours that change as the fabric moves.",
      border: "Broad gold borders and a heavily woven pallu, with temple, peacock and mango motifs.",
      recognise: "Broad zari borders, a grand pallu and shimmering two-tone body colours.",
      care: silkCare,
    },
  },
  {
    slug: "gadwal", name: "Gadwal", script: "గద్వాల్", region: "Gadwal, Telangana", kind: "weave", gi: true,
    colours: ["#E8A317", "#B3122E", "#C9A44C"], occasions: ["wedding", "festival"], cover: "red-white-trees",
    story: {
      origin: "From Gadwal in Telangana, traditionally woven for temple festivals and weddings.",
      fabric: "A light cotton body joined to a pure silk border and pallu, using the interlocking kuttu technique.",
      border: "Silk borders with temple and kumbam motifs, often in contrast to the body.",
      recognise: "The body feels cotton-light while the border and pallu are silk; the joins are woven, not stitched.",
      care: silkCare,
    },
  },
  {
    slug: "banarasi", name: "Banarasi", script: "बनारसी", region: "Varanasi, Uttar Pradesh", kind: "weave", gi: true,
    colours: ["#5A0F1E", "#C9A44C", "#E8A317"], occasions: ["wedding", "festival"],
    story: {
      origin: "Woven in Varanasi, Banarasi silks carry a Mughal-influenced design tradition of floral and foliate patterns.",
      fabric: "Fine silk (katan, organza, georgette or tissue) richly brocaded with zari.",
      border: "Intricate brocade borders with jhallar (fringe-like) motifs at the edge.",
      recognise: "Dense floral brocade (butis and jaal) all over the body, and a characteristic jhallar border.",
      care: silkCare,
    },
  },
  {
    slug: "pochampally-ikat", name: "Pochampally Ikat", script: "పోచంపల్లి", region: "Pochampally, Telangana", kind: "weave", gi: true,
    colours: ["#0F5E7A", "#B3122E", "#F7F1E3"], occasions: ["festival", "office"], cover: "colourful",
    story: {
      origin: "Bhoodan Pochampally in Telangana is renowned for ikat, where yarns are tie-dyed before weaving.",
      fabric: "Silk or cotton, with the pattern dyed into the threads before they go on the loom.",
      border: "Usually a simpler border; the geometric ikat pattern is the star.",
      recognise: "Geometric diamonds and chevrons with soft, slightly feathered edges, identical on both sides of the fabric.",
      care: silkCare,
    },
  },
  {
    slug: "uppada", name: "Uppada", script: "ఉప్పాడ", region: "Uppada, Andhra Pradesh", kind: "weave", gi: true,
    colours: ["#E8A317", "#3E8E41", "#C9A44C"], occasions: ["wedding", "festival"],
    story: {
      origin: "From the coastal village of Uppada near Kakinada, known for remarkably light silks.",
      fabric: "Fine, feather-light silk woven in the jamdani technique.",
      border: "Delicate zari borders and motifs woven in, not embroidered.",
      recognise: "Very light and sheer for a silk, with jamdani motifs that seem to float on the fabric.",
      care: silkCare,
    },
  },
  {
    slug: "mangalagiri", name: "Mangalagiri", script: "మంగళగిరి", region: "Mangalagiri, Andhra Pradesh", kind: "weave", gi: true,
    colours: ["#3E8E41", "#C9A44C", "#F7F1E3"], occasions: ["office", "daily", "festival"],
    story: {
      origin: "Woven near the Panakala Narasimha temple town of Mangalagiri in Guntur district.",
      fabric: "Fine, crisp cotton (sometimes silk-cotton) woven on pit looms.",
      border: "A clean zari border, often with the Nizam border design, and no motifs on the body.",
      recognise: "A plain, smooth body with a simple zari border; crisp and elegant.",
      care: cottonCare,
    },
  },
  {
    slug: "venkatagiri", name: "Venkatagiri", script: "వెంకటగిరి", region: "Venkatagiri, Andhra Pradesh", kind: "weave", gi: true,
    colours: ["#F7F1E3", "#C9A44C", "#E8A317"], occasions: ["office", "festival"],
    story: {
      origin: "From Venkatagiri near Nellore, once woven for the royal family of the region.",
      fabric: "Very fine cotton with a soft sheen, also woven in silk-cotton.",
      border: "Zari borders with jamdani-style motifs, and a decorative pallu.",
      recognise: "Fine, almost translucent cotton with zari jamdani motifs.",
      care: cottonCare,
    },
  },
  {
    slug: "ilkal", name: "Ilkal", script: "ಇಳಕಲ್", region: "Ilkal, Karnataka", kind: "weave", gi: true,
    colours: ["#B3122E", "#3E8E41", "#5A0F1E"], occasions: ["festival", "daily"],
    story: {
      origin: "From Ilkal in Bagalkot district, Karnataka, a weaving centre for well over a thousand years.",
      fabric: "Cotton body with an art-silk or silk border and pallu, joined by the distinctive tope-teni technique.",
      border: "Kasuti-embroidery-inspired motifs and a red pallu with white 'teni' patterns.",
      recognise: "A red pallu with white stripes and the tope-teni join between body and pallu.",
      care: cottonCare,
    },
  },
  {
    slug: "mysore-silk", name: "Mysore Silk", script: "ಮೈಸೂರು ರೇಷ್ಮೆ", region: "Mysuru, Karnataka", kind: "weave", gi: true,
    colours: ["#0F5E7A", "#C9A44C", "#3E8E41"], occasions: ["wedding", "festival", "office"],
    story: {
      origin: "Genuine Mysore Silk is woven by Karnataka Silk Industries Corporation (KSIC) and carries its mark and hologram.",
      fabric: "Pure crepe silk with a soft, fluid drape and a quiet sheen.",
      border: "Slim borders of pure gold zari (KSIC uses zari with real gold and silver content).",
      recognise: "Light, fluid crepe silk in clear solid colours with a thin gold border, and the KSIC mark.",
      care: silkCare,
    },
  },
  {
    slug: "paithani", name: "Paithani", script: "पैठणी", region: "Paithan and Yeola, Maharashtra", kind: "weave", gi: true,
    colours: ["#3E8E41", "#C2185B", "#C9A44C"], occasions: ["wedding", "festival"], cover: "blue-yellow",
    story: {
      origin: "From Paithan and Yeola in Maharashtra, a tapestry-woven silk tradition over two thousand years old.",
      fabric: "Fine silk with motifs woven in tapestry technique, so the back mirrors the front.",
      border: "Oblique square borders and a pallu with peacock (mor) and lotus motifs.",
      recognise: "Peacocks and parrots on the pallu, and a reverse side that looks almost as finished as the front.",
      care: silkCare,
    },
  },
  {
    slug: "chanderi", name: "Chanderi", script: "चंदेरी", region: "Chanderi, Madhya Pradesh", kind: "weave", gi: true,
    colours: ["#F7F1E3", "#E8A317", "#C9A44C"], occasions: ["office", "festival", "daily"],
    story: {
      origin: "From the historic town of Chanderi in Madhya Pradesh.",
      fabric: "Sheer silk-cotton or pure silk, light enough for summer.",
      border: "Small zari butis and a fine zari border.",
      recognise: "A sheer, glossy texture with small gold or silver butis.",
      care: silkCare,
    },
  },
  {
    slug: "fancy-designer", name: "Fancy & Designer", region: "Our designer edit", kind: "category",
    colours: ["#C2185B", "#120B08", "#C9A44C"], occasions: ["festival", "wedding", "office"],
    story: {
      origin: "Contemporary sarees from India's leading designer-saree houses, chosen for parties, receptions and festivals.",
      fabric: "Georgette, chiffon, crepe, net, organza and satin blends.",
      border: "Kundan, moti, sequin, cutwork and embroidered borders.",
      recognise: "Light, flowing fabrics with surface work: stones, pearls, sequins and embroidery.",
      care: "Dry-clean only. Store flat or on a padded hanger in a cloth bag so stones and sequins don't snag.",
    },
  },
  {
    slug: "jaipuri-prints", name: "Jaipuri Prints", region: "Jaipur, Rajasthan", kind: "category",
    colours: ["#E8A317", "#C2185B", "#0F5E7A"], occasions: ["daily", "office"], cover: "fabric-market",
    story: {
      origin: "Rajasthan's block-printing and bandhani traditions, from Jaipur and around.",
      fabric: "Cotton, mulmul and light silks.",
      border: "Printed borders that match the body's motifs.",
      recognise: "Hand-block florals and bandhani dots in bright, cheerful colours.",
      care: cottonCare,
    },
  },
  {
    slug: "cotton", name: "Cotton & Daily Wear", script: "నూలు", region: "Handloom and mill cottons", kind: "category",
    colours: ["#3E8E41", "#F7F1E3", "#E8A317"], occasions: ["daily", "office"], cover: "textiles-stack",
    story: {
      origin: "Comfortable sarees for everyday life, from India's cotton weaving centres.",
      fabric: "Breathable cotton and cotton blends, ideal for our summers.",
      border: "Simple woven or printed borders.",
      recognise: "Soft, matte, breathable fabric that gets softer with every wash.",
      care: cottonCare,
    },
  },
  {
    slug: "bridal", name: "Bridal", script: "పెళ్ళి", region: "For the wedding day and every ritual around it", kind: "category",
    colours: ["#B3122E", "#C9A44C", "#5A0F1E"], occasions: ["wedding"], cover: "bride-red-1",
    story: {
      origin: "The muhurtham saree, the reception look and the outfits for every ritual in between.",
      fabric: "Heavy pattu, Kanchipuram, Dharmavaram and Banarasi silks, plus designer pieces for the reception.",
      border: "Grand zari borders and heavily worked pallus.",
      recognise: "Deep reds, maroons and golds; the richest zari work in the shop.",
      care: silkCare,
    },
  },
  {
    slug: "lehengas", name: "Lehengas", region: "For receptions, sangeets and young brides", kind: "category",
    colours: ["#C2185B", "#C9A44C", "#5A0F1E"], occasions: ["wedding", "festival"], cover: "bride-red-2",
    story: {
      origin: "Lehengas and half-sarees for receptions, sangeets, festivals and young girls' functions.",
      fabric: "Silk, net, velvet and georgette.",
      border: "Embroidered, zardozi and stone-worked hems.",
      recognise: "A flared skirt, fitted blouse and dupatta, often richly embroidered.",
      care: "Dry-clean only. Store flat, with tissue between folds of embroidery.",
    },
  },
  {
    slug: "dress-materials", name: "Dress Materials", region: "Unstitched sets", kind: "category",
    colours: ["#0F5E7A", "#E8A317", "#F7F1E3"], occasions: ["daily", "office", "festival"], cover: "fabric-pile",
    story: {
      origin: "Unstitched salwar and kurta sets, to be tailored to your fit.",
      fabric: "Cotton, silk, georgette and blends.",
      border: "Matching dupattas, from simple prints to embroidered.",
      recognise: "Three-piece sets: top fabric, bottom fabric and dupatta.",
      care: "Ask us about the fabric; cottons can be washed at home, silks should be dry-cleaned.",
    },
  },
  {
    slug: "readymades", name: "Readymades", region: "Ready to wear", kind: "category",
    colours: ["#3E8E41", "#C2185B", "#F7F1E3"], occasions: ["daily", "office", "festival"], cover: "market-street",
    story: {
      origin: "Kurtis, salwar sets and ready-to-wear outfits.",
      fabric: "Cotton, rayon, silk blends and georgette.",
      border: "—",
      recognise: "Stitched and ready to wear today.",
      care: "Follow the care label; wash darks separately.",
    },
  },
  {
    slug: "kids-wear", name: "Kids' Wear", region: "Pattu pavadai and festive wear for little ones", kind: "category",
    colours: ["#E8A317", "#C2185B", "#C9A44C"], occasions: ["festival", "wedding"], cover: "yarn-shelf",
    story: {
      origin: "Pattu pavadai (langa), lehengas and festive outfits for children.",
      fabric: "Soft silks and cottons that are kind to young skin.",
      border: "Zari borders, just like the grown-ups'.",
      recognise: "Miniature silks with real zari borders.",
      care: silkCare,
    },
  },
];

export const collectionBySlug = (slug: string) => collections.find((c) => c.slug === slug);
