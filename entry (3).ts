import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

function colorToStatus(colorId) {
  if (colorId === '11') return 'בוטל';
  if (colorId === '2') return 'בוצע';
  return 'מתוכנן';
}

function parseExternalEvent(event) {
  const desc = event.description || '';
  const title = event.summary || '';

  // Extract from description lines
  // Expected format:
  // [שם הלקוח]
  // [תיאור השירות]
  // 📞 [טלפון]
  // 💰 [מחיר]
  // 🏢 קומה X דירה Y
  // 📝 [הערות]

  const phoneMatch = desc.match(/📞\s*([\d\-+\s]+)/);
  const phone = phoneMatch ? phoneMatch[1].trim() : '';

  const priceMatch = desc.match(/💰\s*([\d.]+)/);
  const price = priceMatch ? parseFloat(priceMatch[1]) : null;

  const notesMatch = desc.match(/📝\s*(.+)/);
  const notes = notesMatch ? notesMatch[1].trim() : '';

  const floorMatch = desc.match(/🏢\s*קומה\s*(\S+)/);
  const floor = floorMatch ? floorMatch[1] : '';

  const aptMatch = desc.match(/דירה\s*(\S+)/);
  const apartment = aptMatch ? aptMatch[1] : '';

  // First line = customer name, second line = service description
  const descLines = desc.split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('[') && !l.startsWith('📞') && !l.startsWith('💰') && !l.startsWith('🏢') && !l.startsWith('📝'));

  const customerName = descLines[0] || '';
  const serviceDesc = descLines[1] || '';

  // Title format: "כתובת | אזור" — extract address and city
  // e.g. "היתד 31 גדרה | אזור גדרה"
  const titleParts = title.split('|');
  const addressPart = titleParts[0]?.trim() || '';

  // Location field from Google Calendar
  const location = event.location || addressPart;

  // Try to extract city from the address part (last word usually)
  const addressWords = addressPart.split(/[\s,]+/).filter(Boolean);
  const city = addressWords.length > 1 ? addressWords[addressWords.length - 1] : '';
  const streetAddress = addressWords.length > 1 ? addressWords.slice(0, -1).join(' ') : addressPart;

  const startStr = event.start?.dateTime || event.start?.date;
  const endStr = event.end?.dateTime || event.end?.date;
  const startDate = startStr ? new Date(startStr) : null;
  const endDate = endStr ? new Date(endStr) : null;
  const durationMinutes = (startDate && endDate)
    ? Math.round((endDate - startDate) / 60000)
    : 90;

  return {
    customer_name: customerName || title || 'לקוח חדש מגוגל',
    customer_address: streetAddress || location,
    customer_city: city,
    customer_phone: phone,
    service_description: serviceDesc,
    price: price,
    notes: notes,
    floor: floor,
    apartment: apartment,
    appointment_date: startDate ? startDate.toISOString() : null,
    estimated_duration: durationMinutes,
    status: colorToStatus(event.colorId || ''),
    gcal_event_id: event.id,
    images: [],
  };
}

Deno.serve(async (req) => {
  try {
    const body = await req.json();
    // This function is called as a webhook — no user session. Use service role only.
    const base44 = createClientFromRequest(req);

    const state = body?.data?._provider_meta?.['x-goog-resource-state'];
    if (state === 'sync') return Response.json({ status: 'sync_ack' });

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlecalendar');
    const authHeader = { Authorization: `Bearer ${accessToken}` };

    // Load syncToken
    const existing = await base44.asServiceRole.entities.SyncState.list();
    const syncRecord = existing.length > 0 ? existing[0] : null;

    let baseUrl = 'https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=100';
    let url = baseUrl;

    if (syncRecord?.sync_token) {
      url = baseUrl + `&syncToken=${syncRecord.sync_token}`;
    } else {
      url = baseUrl + '&timeMin=' + new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    }

    let res = await fetch(url, { headers: authHeader });
    if (res.status === 410) {
      // syncToken expired - fresh sync
      url = baseUrl + '&timeMin=' + new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      res = await fetch(url, { headers: authHeader });
    }
    if (!res.ok) {
      const errText = await res.text();
      return Response.json({ status: 'api_error', detail: errText });
    }

    // Drain all pages
    const allItems = [];
    let pageData = await res.json();
    let newSyncToken = null;
    while (true) {
      allItems.push(...(pageData.items || []));
      if (pageData.nextSyncToken) newSyncToken = pageData.nextSyncToken;
      if (!pageData.nextPageToken) break;
      const nextRes = await fetch(url + `&pageToken=${pageData.nextPageToken}`, { headers: authHeader });
      if (!nextRes.ok) break;
      pageData = await nextRes.json();
    }

    const updated = [];
    const created = [];

    for (const event of allItems) {
      const desc = event.description || '';
      const base44Match = desc.match(/\[base44_id:([^\]]+)\]/);

      if (base44Match) {
        // Known base44 appointment — sync status
        const base44Id = base44Match[1];
        const newStatus = event.status === 'cancelled' ? 'בוטל' : colorToStatus(event.colorId || '');

        const allApts = await base44.asServiceRole.entities.Appointment.list();
        const apt = allApts.find(a => a.id === base44Id);

        if (apt) {
          // Exists — update status if changed
          if (apt.status !== newStatus) {
            await base44.asServiceRole.entities.Appointment.update(base44Id, { status: newStatus });
            updated.push(base44Id);
          }
        } else {
          // Had a base44_id but appointment was deleted — recreate it
          if (event.status === 'cancelled') continue;
          const startStr = event.start?.dateTime || event.start?.date;
          if (!startStr) continue;

          const aptData = parseExternalEvent(event);
          aptData.status = newStatus;
          if (!aptData.appointment_date) continue;

          const newApt = await base44.asServiceRole.entities.Appointment.create(aptData);
          created.push(newApt.id);

          // Update Google Calendar event with new base44_id
          const updatedDesc = `[base44_id:${newApt.id}]\n` + desc.replace(/\[base44_id:[^\]]+\]\n?/, '');
          await fetch(
            `https://www.googleapis.com/calendar/v3/calendars/primary/events/${event.id}`,
            {
              method: 'PATCH',
              headers: { ...authHeader, 'Content-Type': 'application/json' },
              body: JSON.stringify({ description: updatedDesc })
            }
          );
        }

      } else {
        // External event — create new appointment
        if (event.status === 'cancelled') continue;
        const startStr = event.start?.dateTime || event.start?.date;
        if (!startStr) continue;

        // Check if already imported by gcal_event_id
        const gcalId = event.id;
        const allApts = await base44.asServiceRole.entities.Appointment.list();
        const alreadyImported = allApts.find(a => a.gcal_event_id === gcalId);

        if (alreadyImported) {
          // Sync status only
          const newStatus = colorToStatus(event.colorId || '');
          if (alreadyImported.status !== newStatus) {
            await base44.asServiceRole.entities.Appointment.update(alreadyImported.id, { status: newStatus });
            updated.push(alreadyImported.id);
          }
          continue;
        }

        // Create new appointment
        const aptData = parseExternalEvent(event);
        if (!aptData.appointment_date) continue;

        const newApt = await base44.asServiceRole.entities.Appointment.create(aptData);
        created.push(newApt.id);

        // Embed base44_id back into the Google Calendar event description
        const updatedDesc = `[base44_id:${newApt.id}]\n` + (event.description || '');
        await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/primary/events/${gcalId}`,
          {
            method: 'PATCH',
            headers: { ...authHeader, 'Content-Type': 'application/json' },
            body: JSON.stringify({ description: updatedDesc })
          }
        );
      }
    }

    // Save new syncToken
    if (newSyncToken) {
      if (syncRecord) {
        await base44.asServiceRole.entities.SyncState.update(syncRecord.id, { sync_token: newSyncToken });
      } else {
        await base44.asServiceRole.entities.SyncState.create({ sync_token: newSyncToken });
      }
    }

    return Response.json({ success: true, updated: updated.length, created: created.length, total_events: allItems.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});