import { google, calendar_v3 } from "googleapis"

export interface GoogleCalendarEvent {
  id: string
  summary: string
  description?: string
  start: {
    dateTime?: string
    date?: string
  }
  end: {
    dateTime?: string
    date?: string
  }
  location?: string
  attendees?: {
    email: string
    displayName?: string
    responseStatus?: string
  }[]
  organizer?: {
    email: string
    displayName?: string
  }
}

export async function getGoogleCalendarClient(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  )

  oauth2Client.setCredentials({
    access_token: accessToken,
  })

  return google.calendar({ version: "v3", auth: oauth2Client })
}

export async function refreshGoogleAccessToken(refreshToken: string): Promise<string> {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  )

  oauth2Client.setCredentials({
    refresh_token: refreshToken,
  })

  const { credentials } = await oauth2Client.refreshAccessToken()
  
  if (!credentials.access_token) {
    throw new Error("Falha ao renovar token de acesso")
  }

  return credentials.access_token
}

export async function listCalendarEvents(
  accessToken: string,
  options: {
    calendarId?: string
    timeMin?: string
    timeMax?: string
    maxResults?: number
    pageToken?: string
  } = {}
): Promise<{
  events: GoogleCalendarEvent[]
  nextPageToken?: string
}> {
  const calendar = await getGoogleCalendarClient(accessToken)

  const response = await calendar.events.list({
    calendarId: options.calendarId || "primary",
    timeMin: options.timeMin || new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 ano atrás
    timeMax: options.timeMax || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 ano à frente
    maxResults: options.maxResults || 100,
    singleEvents: true,
    orderBy: "startTime",
    pageToken: options.pageToken,
  })

  const events = (response.data.items || []).map((item) => ({
    id: item.id!,
    summary: item.summary || "Sem título",
    description: item.description || undefined,
    start: {
      dateTime: item.start?.dateTime || undefined,
      date: item.start?.date || undefined,
    },
    end: {
      dateTime: item.end?.dateTime || undefined,
      date: item.end?.date || undefined,
    },
    location: item.location || undefined,
    attendees: item.attendees?.map((a) => ({
      email: a.email!,
      displayName: a.displayName || undefined,
      responseStatus: a.responseStatus || undefined,
    })),
    organizer: item.organizer
      ? {
          email: item.organizer.email!,
          displayName: item.organizer.displayName || undefined,
        }
      : undefined,
  })) as GoogleCalendarEvent[]

  return {
    events,
    nextPageToken: response.data.nextPageToken || undefined,
  }
}

export async function getCalendarEvent(
  accessToken: string,
  eventId: string,
  calendarId = "primary"
): Promise<GoogleCalendarEvent | null> {
  const calendar = await getGoogleCalendarClient(accessToken)

  try {
    const response = await calendar.events.get({
      calendarId,
      eventId,
    })

    const item = response.data

    return {
      id: item.id!,
      summary: item.summary || "Sem título",
      description: item.description || undefined,
      start: {
        dateTime: item.start?.dateTime || undefined,
        date: item.start?.date || undefined,
      },
      end: {
        dateTime: item.end?.dateTime || undefined,
        date: item.end?.date || undefined,
      },
      location: item.location || undefined,
      attendees: item.attendees?.map((a) => ({
        email: a.email!,
        displayName: a.displayName || undefined,
        responseStatus: a.responseStatus || undefined,
      })),
      organizer: item.organizer
        ? {
            email: item.organizer.email!,
            displayName: item.organizer.displayName || undefined,
          }
        : undefined,
    }
  } catch (error) {
    console.error("Erro ao buscar evento:", error)
    return null
  }
}

export async function listCalendars(accessToken: string) {
  const calendar = await getGoogleCalendarClient(accessToken)

  const response = await calendar.calendarList.list()

  return (response.data.items || []).map((item) => ({
    id: item.id!,
    summary: item.summary!,
    description: item.description || undefined,
    primary: item.primary || false,
    backgroundColor: item.backgroundColor || undefined,
  }))
}

// Helper para extrair data/hora do formato do Google Calendar
export function parseGoogleDateTime(
  dateTime?: string,
  date?: string
): string {
  if (dateTime) {
    return dateTime
  }
  if (date) {
    // Evento de dia inteiro
    return new Date(date).toISOString()
  }
  return new Date().toISOString()
}
