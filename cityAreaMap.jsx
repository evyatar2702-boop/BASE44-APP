import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const REGIONS = [
  {
    name: "רחובות והסביבה",
    cities: [
      "רחובות", "נס ציונה", "מזכרת בתיה", "קריית עקרון",
      "גבעת ברנר", "קבוצת שילר", "גן שלמה", "כפר בילו", "גיבתון", "סתריה", "יציץ", "רמות מאיר", "גאליה",
      "אירוס", "בית עובד", "בית חנן", "נצר סרני", "כפר אהרון", "טירת שלום"
    ]
  },
  {
    name: "יבנה והסביבה",
    cities: [
      "יבנה",
      "עשרת", "כפר מרדכי", "מישר", "שדמה", "משגב דב", "כפר אביב", "גן הדרום",
      "בני דרום", "ניר גלים", "בית גמליאל", "בן זכאי", "קבוצת יבנה", "כרם ביבנה",
      "כפר הנגיד", "בניה"
    ]
  },
  {
    name: "גדרה והסביבה",
    cities: [
      "גדרה", "בני עי\"ש",
      "יד בנימין", "חפץ חיים", "בית חלקיה", "בני רא\"ם", "יסודות",
      "קדרון", "נווה מבטח", "רבדים"
    ]
  },
  {
    name: "אשדוד והסביבה",
    cities: [
      "אשדוד", "גן יבנה",
      "ביצרון", "חצור אשדוד", "שתולים", "שדה עוזיהו", "עזר", "בית עזרא", "עזריקם"
    ]
  },
  {
    name: "קרית מלאכי והסביבה",
    cities: [
      "קרית מלאכי",
      "באר טוביה", "כפר ורבורג", "אביגדור", "ערוגות", "כפר אחים", "תלמי יחיאל", "ינון", "תימורים", "אורות",
      "חצב", "שפיר", "זבדיאל", "אלומה", "קוממיות"
    ]
  },
  {
    name: "יישובים משלימים",
    cities: [
      "איתן", "נועם", "שלווה",
      "פדיה", "כרמי יוסף", "טל שחר"
    ]
  }
];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const value = JSON.stringify(REGIONS);
    const configs = await base44.entities.AppConfig.filter({ key: "area_config" });

    if (configs.length > 0) {
      await base44.entities.AppConfig.update(configs[0].id, { key: "area_config", value });
    } else {
      await base44.entities.AppConfig.create({ key: "area_config", value });
    }

    return Response.json({ success: true, regions: REGIONS.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});