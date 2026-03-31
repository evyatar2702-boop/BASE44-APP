import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

// Map status to Google Calendar color
function statusToColor(status) {
  if (status === 'בוצע' || status === 'Completed') return '2';   // sage/green
  if (status === 'בוטל' || status === 'Cancelled') return '11';  // tomato/red
  return '10'; // basil/green for מתוכנן
}

// Build area lookup from AREA_CONFIG (same logic as cityAreaMap)
const AREA_CONFIG = {
  "אזור רחובות": ["רחובות","נס ציונה","מזכרת בתיה","קריית עקרון","עקרון","גבעת ברנר","קבוצת שילר","גן שלמה","כפר בילו","גיבתון","סתריה","יציץ","רמות מאיר","גאליה","אירוס","בית עובד","בית חנן","נצר סרני","כפר אהרון","טירת שלום","אלעזרי","שילר"],
  "אזור יבנה": ["יבנה","עשרת","כפר מרדכי","מישר","שדמה","משגב דב","כפר אביב","גן הדרום","בני דרום","ניר גלים","בית גמליאל","בן זכאי","קבוצת יבנה","כרם ביבנה","כפר הנגיד","בניה"],
  "אזור גדרה": ["גדרה",'בני עי"ש',"יד בנימין","חפץ חיים","בית חלקיה",'בני רא"ם',"בני ראם","יסודות","קדרון","נווה מבטח","רבדים"],
  "אזור אשדוד": ["אשדוד","גן יבנה","ביצרון","חצור אשדוד","שתולים","שדה עוזיהו","עזר","בית עזרא","עזריקם"],
  "אזור קריית מלאכי": ["קריית מלאכי","קרית מלאכי","באר טוביה","כפר ורבורג","אביגדור","ערוגות","כפר אחים","תלמי יחיאל","ינון","תימורים","אורות","חצב","שפיר","זבדיאל","אלומה","קוממיות","איתן","נועם","שלווה"],
  "אזור שורק מזרח": ["פדיה","כרמי יוסף","טל שחר"],
};

const cityToArea = {};
Object.entries(AREA_CONFIG).forEach(([area, cities]) => {
  cities.forEach(city => { cityToArea[city.trim()] = area; });
});

function getAreaFromCity(city) {
  if (!city) return null;
  const normalized = city.trim();
  if (cityToArea[normalized]) return cityToArea[normalized];
  for (const [key, area] of Object.entries(cityToArea)) {
    if (normalized.includes(key) || key.includes(normalized)) return area;
  }
  return null;
}

function appointmentToEvent(apt) {
  const start = new Date(apt.appointment_date);
  const end = new Date(start.getTime() + (apt.estimated_duration || 90) * 60 * 1000);

  const addressParts = [apt.customer_address, apt.customer_city].filter(Boolean);
  const location = addressParts.join(', ');

  const area = getAreaFromCity(apt.customer_city);
  const titleParts = [location, area].filter(Boolean);
  const summary = titleParts.length > 0 ? titleParts.join(' | ') : (apt.customer_name || 'תור');

  const descLines = [
    `[base44_id:${apt.id}]`,
    apt.customer_name || '',
    apt.service_description || '',
    apt.customer_phone ? `📞 ${apt.customer_phone}` : '',
    apt.price ? `💰 ${apt.price}` : '',
    apt.notes ? `📝 ${apt.notes}` : '',
  ].filter(Boolean);

  return {
    summary,
    location,
    description: descLines.join('\n'),
    start: { dateTime: start.toISOString() },
    end: { dateTime: end.toISOString() },
    colorId: statusToColor(apt.status),
  };
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { action, appointment } = body;

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlecalendar');
    const authHeader = { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' };

    // Find existing calendar event by base44 ID in description
    const findEventId = async (base44Id) => {
      const query = encodeURIComponent(`[base44_id:${base44Id}]`);
      const res = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events?q=${query}&maxResults=5`,
        { headers: authHeader }
      );
      const data = await res.json();
      const match = (data.items || []).find(e =>
        e.description && e.description.includes(`[base44_id:${base44Id}]`)
      );
      return match?.id || null;
    };

    // ---- UPSERT ----
    if (action === 'upsert' && appointment) {
      const event = appointmentToEvent(appointment);
      const existingId = await findEventId(appointment.id);

      if (existingId) {
        await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/primary/events/${existingId}`,
          { method: 'PUT', headers: authHeader, body: JSON.stringify(event) }
        );
      } else {
        await fetch(
          'https://www.googleapis.com/calendar/v3/calendars/primary/events',
          { method: 'POST', headers: authHeader, body: JSON.stringify(event) }
        );
      }
      return Response.json({ success: true });
    }

    // ---- DELETE ----
    if (action === 'delete' && appointment) {
      const existingId = await findEventId(appointment.id);
      if (existingId) {
        await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/primary/events/${existingId}`,
          { method: 'DELETE', headers: authHeader }
        );
      }
      return Response.json({ success: true });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});