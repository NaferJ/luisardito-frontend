import type { ChangelogRelease } from "./types"

const release: ChangelogRelease = {
  version: "v2.5.0",
  date: "2026-12-27",
  title: { en: "The community has a home.", es: "La comunidad tiene casa." },
  changes: [
    { type: "added", text: { en: "A new Community page where you can ask questions, share what's happening, and talk with everyone — with photos, polls, likes and threaded replies.", es: "Una nueva página de Comunidad donde puedes preguntar, compartir lo que pasa y hablar con todos — con fotos, encuestas, likes y respuestas en hilo." } },
    { type: "added", text: { en: "When Luisardito is live on Kick, a banner in the community lets you jump straight to the stream.", es: "Cuando Luisardito está en vivo en Kick, un aviso en la comunidad te lleva directo al stream." } },
    { type: "added", text: { en: "Your points now travel with you: your balance, what you've earned this week, the latest redemptions and the week's top earners show up next to the feed.", es: "Tus puntos te acompañan: tu balance, lo que ganaste esta semana, los últimos canjes y los que más han ganado aparecen al lado del feed." } },
    { type: "added", text: { en: "Redemptions and restocks now appear in the feed on their own, with a card of the product so you can jump straight to it.", es: "Los canjes y restocks ahora aparecen solos en el feed, con una tarjeta del producto para ir directo a él." } },
    { type: "added", text: { en: "Save posts to read later, share them with a link, and report what shouldn't be there.", es: "Guarda publicaciones para leer después, compártelas con un enlace y reporta lo que no debería estar ahí." } },
    { type: "added", text: { en: "A search box to find any post in the community, hashtags included.", es: "Un buscador para encontrar cualquier publicación de la comunidad, hashtags incluidos." } },
  ],
}

export default release
