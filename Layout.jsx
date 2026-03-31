import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

const SHEET_NAME = 'תורים';
const SPREADSHEET_ID = '1vRdEkYV0PIHW8AE1SKQ-GzsLOQBe2F7fRB9T_vRi4-A';

// Parse Hebrew locale date string "20.3.2026, 09:00:00" → ISO string
function parseHebrewDate(str) {
  if (!str) return null;
  const match = str.match(/(\d+)\.(\d+)\.(\d+)[,\s]+(\d+):(\d+)/);
  if (!match) return null;
  const [, day, month, year, hour, min] = match;
  return new Date(+year, +month - 1, +day, +hour, +min).toISOString();
}

function rowToAppointment(row) {
  return {
    customer_name: row[1] || '',
    customer_phone: row[2] || '',
    customer_city: row[3] || '',
    customer_address: row[4] || '',
    floor: row[5] || '',
    apartment: row[6] || '',
    building_code: row[7] || '',
    is_private_house: row[8] === 'כן',
    referral_source: row[9] || '',
    referring_customer: row[10] || '',
    service_description: row[11] || '',
    price: row[12] ? parseFloat(row[12]) : undefined,
    payment_method: row[13] || undefined,
    appointment_date: parseHebrewDate(row[14]),
    estimated_duration: row[15] ? parseInt(row[15]) : 90,
    status: row[16] || 'מתוכנן',
    notes: row[17] || '',
    needs_coordination: row[18] === 'כן',
  };
}

Deno.serve(async (req) => {
  try {
    const body = await req.json();
    const base44 = createClientFromRequest(req);

    // Acknowledge Drive sync ping
    const state = body?.data?._provider_meta?.['x-goog-resource-state'];
    if (state === 'sync') return Response.json({ status: 'sync_ack' });

    // Get Sheets access token
    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlesheets');
    const authHeader = { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' };

    // Read all rows from the sheet
    const sheetRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${encodeURIComponent(SHEET_NAME)}!A2:T`,
      { headers: authHeader }
    );
    const sheetData = await sheetRes.json();
    const rows = sheetData.values || [];

    const created = [];
    const updated = [];

    // Fetch all existing appointments once
    const existingApts = await base44.asServiceRole.entities.Appointment.list('-appointment_date', 500);
    const aptById = {};
    for (const a of existingApts) aptById[a.id] = a;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const id = row[0]?.trim();
      const rowNum = i + 2;

      if (!row[1]) continue; // skip empty rows

      if (!id) {
        // New row added manually in Sheets → create in DB
        const apt = rowToAppointment(row);
        if (!apt.customer_name || !apt.service_description || !apt.appointment_date) continue;

        const newApt = await base44.asServiceRole.entities.Appointment.create(apt);
        created.push(newApt.id);

        // Write new ID back to sheet
        await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${encodeURIComponent(SHEET_NAME)}!A${rowNum}?valueInputOption=RAW`,
          { method: 'PUT', headers: authHeader, body: JSON.stringify({ values: [[newApt.id]] }) }
        );
      } else {
        // Existing row - sync status change
        const apt = aptById[id];
        const newStatus = row[16];
        if (apt && newStatus && apt.status !== newStatus) {
          await base44.asServiceRole.entities.Appointment.update(id, { status: newStatus });
          updated.push(id);
        }
      }
    }

    return Response.json({ success: true, created: created.length, updated: updated.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});