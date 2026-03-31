export const AREA_CONFIG = {
  "אזור רחובות": {
    color: "bg-green-100 text-green-800 border-green-300",
    dot: "bg-green-500",
    cities: [
      "רחובות", "נס ציונה", "מזכרת בתיה", "קריית עקרון", "עקרון",
      "גבעת ברנר", "קבוצת שילר", "גן שלמה", "כפר בילו", "גיבתון", "סתריה",
      "יציץ", "רמות מאיר", "גאליה", "אירוס", "בית עובד", "בית חנן",
      "נצר סרני", "כפר אהרון", "טירת שלום", "אלעזרי", "שילר"
    ]
  },
  "אזור יבנה": {
    color: "bg-blue-100 text-blue-800 border-blue-300",
    dot: "bg-blue-500",
    cities: [
      "יבנה",
      "עשרת", "כפר מרדכי", "מישר", "שדמה", "משגב דב", "כפר אביב", "גן הדרום",
      "בני דרום", "ניר גלים", "בית גמליאל", "בן זכאי", "קבוצת יבנה", "כרם ביבנה",
      "כפר הנגיד", "בניה"
    ]
  },
  "אזור גדרה": {
    color: "bg-purple-100 text-purple-800 border-purple-300",
    dot: "bg-purple-500",
    cities: [
      "גדרה", 'בני עי"ש',
      "יד בנימין", "חפץ חיים", "בית חלקיה", 'בני רא"ם', "בני ראם", "בני ראם", "יסודות",
      "קדרון", "נווה מבטח", "רבדים"
    ]
  },
  "אזור אשדוד": {
    color: "bg-orange-100 text-orange-800 border-orange-300",
    dot: "bg-orange-500",
    cities: [
      "אשדוד", "גן יבנה",
      "ביצרון", "חצור אשדוד", "שתולים", "שדה עוזיהו", "עזר", "בית עזרא", "עזריקם"
    ]
  },
  "אזור קריית מלאכי": {
    color: "bg-red-100 text-red-800 border-red-300",
    dot: "bg-red-500",
    cities: [
      "קריית מלאכי", "קרית מלאכי",
      "באר טוביה", "כפר ורבורג", "אביגדור", "ערוגות", "כפר אחים",
      "תלמי יחיאל", "ינון", "תימורים", "אורות",
      "חצב", "שפיר", "זבדיאל", "אלומה", "קוממיות",
      "איתן", "נועם", "שלווה"
    ]
  },
  "אזור שורק מזרח": {
    color: "bg-indigo-100 text-indigo-800 border-indigo-300",
    dot: "bg-indigo-500",
    cities: [
      "פדיה", "כרמי יוסף", "טל שחר"
    ]
  }
};

// מועצות אזוריות לאזורי ברירת מחדל
const COUNCIL_DEFAULTS = {
  "באר טוביה": "אזור קריית מלאכי",
  "נחל שורק": "אזור גדרה"
};

// Build reverse lookup: city -> area name
const cityToArea = {};
Object.entries(AREA_CONFIG).forEach(([areaName, config]) => {
  config.cities.forEach(city => {
    cityToArea[city.trim()] = areaName;
  });
});

export function getAreaFromCity(city) {
  if (!city) return null;
  const normalized = city.trim();
  // 1. Exact match first
  if (cityToArea[normalized]) return cityToArea[normalized];
  // 2. Exact match case-insensitive
  for (const [key, area] of Object.entries(cityToArea)) {
    if (normalized.toLowerCase() === key.toLowerCase()) return area;
  }
  // 3. Partial match — only if the candidate is a full word match (not substring of a longer city)
  for (const [key, area] of Object.entries(cityToArea)) {
    const keyLower = key.toLowerCase();
    const normLower = normalized.toLowerCase();
    // Check word boundary: key must appear as a whole word in normalized, not as part of a longer word
    const regex = new RegExp(`(^|\\s)${keyLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`);
    if (regex.test(normLower)) return area;
  }
  // 4. council fallback
  for (const [council, area] of Object.entries(COUNCIL_DEFAULTS)) {
    if (normalized.includes(council)) return area;
  }
  return null;
}

export function getAreaConfig(areaName) {
  return AREA_CONFIG[areaName] || null;
}