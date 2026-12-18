import type { ApodResponse } from "@/types/nasa"
import { nasaFetch } from "./nasa-client"

const APOD_ENDPOINT = "/planetary/apod" as const
const ONE_HOUR = 3600 as const

// Riserva quando l'API APOD della NASA non risponde (a dicembre 2026 dà 503/403 anche con
// chiavi valide): l'ultima "Image of the Day" del feed RSS ufficiale di nasa.gov
const IOTD_FEED = "https://www.nasa.gov/feeds/iotd-feed/" as const

const tag = (xml: string, nome: string): string => {
  const trovato = xml.match(new RegExp(`<${nome}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${nome}>`))
  return trovato?.[1]?.trim() ?? ""
}

const senzaHtml = (testo: string): string =>
  testo.replace(/<[^>]+>/g, " ").replace(/&#8217;/g, "’").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()

const fetchIotd = async (): Promise<ApodResponse> => {
  const response = await fetch(IOTD_FEED, { next: { revalidate: ONE_HOUR } })
  if (!response.ok) {
    throw new Error(`NASA IOTD feed error: ${response.status.toString()}`)
  }
  const xml = await response.text()
  const item = xml.split("<item>")[1] ?? ""
  const immagine = item.match(/<enclosure url="([^"]+)"/)?.[1]
  if (!immagine) {
    throw new Error("NASA IOTD feed: nessuna immagine")
  }
  const data = new Date(tag(item, "pubDate"))
  return {
    title: senzaHtml(tag(item, "title")),
    explanation: senzaHtml(tag(item, "description")),
    url: immagine,
    hdurl: immagine,
    media_type: "image",
    date: Number.isNaN(data.getTime()) ? new Date().toISOString().slice(0, 10) : data.toISOString().slice(0, 10),
    copyright: "NASA Image of the Day",
    service_version: "iotd",
  }
}

export const fetchApodToday = (): Promise<ApodResponse> =>
  nasaFetch<ApodResponse>({
    endpoint: APOD_ENDPOINT,
    revalidate: ONE_HOUR,
  }).catch(() => fetchIotd())

export const fetchApodByDate = (date: string): Promise<ApodResponse> =>
  nasaFetch<ApodResponse>({
    endpoint: APOD_ENDPOINT,
    params: { date },
  })

export const fetchApodRange = (
  startDate: string,
  endDate: string
): Promise<ReadonlyArray<ApodResponse>> =>
  nasaFetch<ReadonlyArray<ApodResponse>>({
    endpoint: APOD_ENDPOINT,
    params: { start_date: startDate, end_date: endDate },
  })

export const fetchApodRandom = (
  count: number
): Promise<ReadonlyArray<ApodResponse>> =>
  nasaFetch<ReadonlyArray<ApodResponse>>({
    endpoint: APOD_ENDPOINT,
    params: { count: count.toString() },
  })
