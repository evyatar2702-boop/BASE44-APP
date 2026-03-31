import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

const SHEET_NAME = 'תורים';

const HEADERS = [
  'ID', 'שם לקוח', 'טלפון', 'עיר', 'כתובת', 'קומה', 'דירה', 'קוד כניסה',
  'בית פרטי', 'מקור הפניה', 'לקוח מפנה', 'תיאור שירות', 'מחיר', 'שיטת תשלום',
  'תאריך ושעה', 'משך (דקות)', 'סטטוס', 'הערות', 'צריך תיאום', 'תאריך יצירה'
];

async function sheetsReq(accessToken, method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  return res.json();
}

async function createSpreadsheet(accessToken) {
  const res = await sheetsReq(accessToken, 'POST',
    'https://sheets.googleapis.com/v4/spreadsheets',
    {
      properties: { title: 'Green Clean - לוח תורים' },
      sheets: [{
        properties: { title: SHEET_NAME },
        data: [{ rowData: [{ values: HEADERS.map(h => ({ userEnteredValue: { stringValue: h } })) }] }]
      }]
    }
  );
  const spreadsheetId = res.spreadsheetId;
  const sheetId = res.sheets[0].properties.sheetId;

  // Bold green header
  await sheetsReq(accessToken, 'POST',
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`,
    {
      requests: [{
        repeatCell: {
          range: { sheetId, startRowIndex: 0, endRowIndex: 1 },
          cell: { userEnteredFormat: { textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } }, backgroundColor: { red: 0.18, green: 0.55, blue: 0.18 } } },
          fields: 'userEnteredFormat(textFormat,backgroundColor)'
        }
      }]
    }
  );
  return spreadsheetId;
}

function appointmentToRow(apt) {
  return [
    apt.id || '',
    apt.customer_name || '',
    apt.customer_phone || '',
    apt.customer_city || '',
    apt.customer_address || '',
    apt.floor || '',
    apt.apartment || '',
    apt.building_code || '',
    apt.is_private_house ? 'כן' : 'לא',
    apt.referral_source || '',
    apt.referring_customer || '',
    apt.service_description || '',
    apt.price?.toString() || '',
    apt.payment_method || '',
    apt.appointment_date ? new Date(apt.appointment_date).toLocaleString('he-IL') : '',
    apt.estimated_duration?.toString() || '90',
    apt.status || 'מתוכנן',
    apt.notes || '',
    apt.needs_coordination ? 'כן' : 'לא',
    apt.created_date ? new Date(apt.created_date).toLocaleString('he-IL') : ''
  ];
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { action, appointment, appointments, spreadsheetId: providedId } = body;

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlesheets');

    // ---- INIT: create spreadsheet once and return its ID ----
    if (action === 'init') {
      const id = await createSpreadsheet(accessToken);
      return Response.json({
        success: true,
        spreadsheetId: id,
        url: `https://docs.google.com/spreadsheets/d/${id}`
      });
    }

    if (!providedId) return Response.json({ error: 'spreadsheetId required' }, { status: 400 });

    // ---- UPSERT single appointment ----
    if (action === 'upsert' && appointment) {
      const getRes = await sheetsReq(accessToken, 'GET',
        `https://sheets.googleapis.com/v4/spreadsheets/${providedId}/values/${encodeURIComponent(SHEET_NAME)}!A:A`
      );
      const ids = (getRes.values || []).map(r => r[0]);
      const rowIndex = ids.findIndex(id => id === appointment.id);
      const row = appointmentToRow(appointment);

      if (rowIndex > 0) {
        await sheetsReq(accessToken, 'PUT',
          `https://sheets.googleapis.com/v4/spreadsheets/${providedId}/values/${encodeURIComponent(SHEET_NAME)}!A${rowIndex + 1}?valueInputOption=RAW`,
          { values: [row] }
        );
      } else {
        await sheetsReq(accessToken, 'POST',
          `https://sheets.googleapis.com/v4/spreadsheets/${providedId}/values/${encodeURIComponent(SHEET_NAME)}!A1:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
          { values: [row] }
        );
      }
      return Response.json({ success: true });
    }

    // ---- SYNC ALL appointments from DB ----
    if (action === 'syncAllFromDB') {
      const allAppointments = await base44.asServiceRole.entities.Appointment.list('-appointment_date', 500);
      const rows = allAppointments.map(appointmentToRow);
      await sheetsReq(accessToken, 'POST',
        `https://sheets.googleapis.com/v4/spreadsheets/${providedId}/values/${encodeURIComponent(SHEET_NAME)}!A2:T:clear`,
        {}
      );
      if (rows.length > 0) {
        await sheetsReq(accessToken, 'PUT',
          `https://sheets.googleapis.com/v4/spreadsheets/${providedId}/values/${encodeURIComponent(SHEET_NAME)}!A2?valueInputOption=RAW`,
          { values: rows }
        );
      }
      return Response.json({ success: true, count: rows.length });
    }

    // ---- SYNC ALL appointments ----
    if (action === 'syncAll' && appointments) {
      const rows = appointments.map(appointmentToRow);
      await sheetsReq(accessToken, 'POST',
        `https://sheets.googleapis.com/v4/spreadsheets/${providedId}/values/${encodeURIComponent(SHEET_NAME)}!A2:T:clear`,
        {}
      );
      if (rows.length > 0) {
        await sheetsReq(accessToken, 'PUT',
          `https://sheets.googleapis.com/v4/spreadsheets/${providedId}/values/${encodeURIComponent(SHEET_NAME)}!A2?valueInputOption=RAW`,
          { values: rows }
        );
      }
      return Response.json({ success: true, count: rows.length });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});