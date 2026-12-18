/**
 * Le risposte della NASA contengono link "self", "next", "previous" con dentro api_key=...
 * Passarle così al browser rende pubblica la chiave: queste funzioni la tolgono.
 */
const KEY_IN_URL = /([?&])api_key=[^&"]*&?/g

const ripulisciUrl = (url: string): string => url.replace(KEY_IN_URL, "$1").replace(/[?&]$/, "")

export const senzaChiave = <T>(data: T): T =>
  JSON.parse(
    JSON.stringify(data, (_chiave, valore: string | number | boolean | null | object) =>
      typeof valore === "string" ? ripulisciUrl(valore) : valore
    )
  ) as T
