const GRAPH_API = "https://graph.microsoft.com/v1.0";

interface TimeSlot {
  start: Date;
  end: Date;
}

interface CalendarEvent {
  subject: string;
  body: string;
  startTime: Date;
  endTime: Date;
  attendees: string[];
}

export async function getAvailableSlots(
  accessToken: string,
  startDate: Date,
  endDate: Date
): Promise<TimeSlot[]> {
  const response = await fetch(`${GRAPH_API}/me/calendar/getSchedule`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      schedules: ["me"],
      startTime: { dateTime: startDate.toISOString(), timeZone: "UTC" },
      endTime: { dateTime: endDate.toISOString(), timeZone: "UTC" },
      availabilityViewInterval: 30,
    }),
  });

  if (!response.ok) {
    throw new Error(`Outlook Calendar API error: ${response.status}`);
  }

  const data = await response.json();
  const schedule = data.value?.[0];
  if (!schedule) return [];

  // Parse the availability view string (0=free, 1=tentative, 2=busy, 3=oof, 4=working elsewhere)
  const view: string = schedule.availabilityView ?? "";
  const available: TimeSlot[] = [];
  const current = new Date(startDate);

  for (let i = 0; i < view.length; i++) {
    const hour = current.getHours();
    if (view[i] === "0" && hour >= 9 && hour < 17) {
      available.push({
        start: new Date(current),
        end: new Date(current.getTime() + 30 * 60 * 1000),
      });
    }
    current.setTime(current.getTime() + 30 * 60 * 1000);
  }

  return available;
}

export async function createCalendarEvent(
  accessToken: string,
  event: CalendarEvent
): Promise<{ eventId: string; meetingLink: string }> {
  const response = await fetch(`${GRAPH_API}/me/events`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      subject: event.subject,
      body: { contentType: "text", content: event.body },
      start: { dateTime: event.startTime.toISOString(), timeZone: "UTC" },
      end: { dateTime: event.endTime.toISOString(), timeZone: "UTC" },
      attendees: event.attendees.map((email) => ({
        emailAddress: { address: email },
        type: "required",
      })),
      isOnlineMeeting: true,
      onlineMeetingProvider: "teamsForBusiness",
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Outlook Calendar create event error: ${error}`);
  }

  const data = await response.json();
  return {
    eventId: data.id,
    meetingLink: data.onlineMeeting?.joinUrl ?? data.webLink ?? "",
  };
}

export async function deleteCalendarEvent(
  accessToken: string,
  eventId: string
) {
  const response = await fetch(`${GRAPH_API}/me/events/${eventId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok && response.status !== 404) {
    throw new Error(`Outlook Calendar delete event error: ${response.status}`);
  }
}

// OAuth helpers
export function getOutlookAuthUrl(redirectUri: string, state: string) {
  const params = new URLSearchParams({
    client_id: process.env.MICROSOFT_CLIENT_ID ?? "",
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "Calendars.ReadWrite offline_access",
    state,
  });
  return `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params}`;
}

export async function exchangeOutlookCode(
  code: string,
  redirectUri: string
): Promise<{ accessToken: string; refreshToken: string; expiresAt: Date }> {
  const response = await fetch(
    "https://login.microsoftonline.com/common/oauth2/v2.0/token",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.MICROSOFT_CLIENT_ID ?? "",
        client_secret: process.env.MICROSOFT_CLIENT_SECRET ?? "",
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to exchange Outlook auth code");
  }

  const data = await response.json();
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: new Date(Date.now() + data.expires_in * 1000),
  };
}

export async function refreshOutlookToken(
  refreshToken: string
): Promise<{ accessToken: string; expiresAt: Date }> {
  const response = await fetch(
    "https://login.microsoftonline.com/common/oauth2/v2.0/token",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        refresh_token: refreshToken,
        client_id: process.env.MICROSOFT_CLIENT_ID ?? "",
        client_secret: process.env.MICROSOFT_CLIENT_SECRET ?? "",
        grant_type: "refresh_token",
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to refresh Outlook token");
  }

  const data = await response.json();
  return {
    accessToken: data.access_token,
    expiresAt: new Date(Date.now() + data.expires_in * 1000),
  };
}
