import type { ChangelogRelease } from "./types"

const release: ChangelogRelease = {
  version: "v2.4.1",
  date: "2026-12-23",
  title: { en: "A changelog that's easier to explore.", es: "Una página de novedades más fácil de explorar." },
  changes: [
    { type: "added", text: { en: "A version index now lets you jump straight to any release on the changelog page.", es: "Un índice de versiones ahora te permite saltar directamente a cualquier versión en la página de novedades." } },
    { type: "added", text: { en: "Every entry now links to its GitHub release and change comparison for anyone who wants the technical details.", es: "Cada entrada ahora enlaza a su release en GitHub y a la comparación de cambios para quien quiera ver los detalles técnicos." } },
    { type: "improved", text: { en: "The changelog now uses a cleaner release-by-release layout with more breathing room, making every update easier to scan.", es: "La página de novedades usa ahora una estructura más limpia versión por versión, con más espacio para que cada actualización sea más fácil de recorrer." } },
  ],
}

export default release
