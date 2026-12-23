import type { ChangelogRelease } from "./types"

const release: ChangelogRelease = {
  version: "v2.4.0",
  date: "2026-12-23",
  title: { en: "Links worth sharing.", es: "Enlaces que dan ganas de compartir." },
  changes: [
    { type: "added", text: { en: "Links to the site shared in Discord, WhatsApp, or X now show a custom preview card with the community mosaic, instead of a cropped screenshot of the home page.", es: "Los enlaces al sitio compartidos en Discord, WhatsApp o X ahora muestran una tarjeta de vista previa personalizada con el mosaico de la comunidad, en lugar de una captura recortada de la página principal." } },
    { type: "improved", text: { en: "Product pages shared externally now use the product's own image in the preview card.", es: "Las páginas de producto compartidas externamente ahora usan la imagen del propio producto en la tarjeta de vista previa." } },
  ],
}

export default release
