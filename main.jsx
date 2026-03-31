import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('googlecalendar');
    const authHeader = { Authorization: `Bearer ${accessToken}` };

    let deleted = 0;
    let pageToken = null;

    do {
      let url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=250&singleEvents=true`;
      if (pageToken) url += `&pageToken=${pageToken}`;

      const res = await fetch(url, { headers: authHeader });
      const data = await res.json();

      for (const event of (data.items || [])) {
        if (event.status === 'cancelled') continue;
        await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/primary/events/${event.id}`,
          { method: 'DELETE', headers: authHeader }
        );
        deleted++;
      }

      pageToken = data.nextPageToken || null;
    } while (pageToken);

    return Response.json({ success: true, deleted });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});