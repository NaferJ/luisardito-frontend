export const browseLinks = [
  { label: "Shop", href: "/shop" },
] as const

// Non-shop pages only exist on the apex host — the sidebar links them
// through landingHref so they stay reachable from shop.luisardito.com.
export const landingNavLinks = [
  { label: "Community", href: "/community" },
] as const

export const accountLinks = [
  { label: "Canjes", href: "/shop/canjes" },
  { label: "Promotions", href: "/shop/promociones" },
  { label: "Commands", href: "/shop/comandos" },
  { label: "Leaderboard", href: "/shop/leaderboard" },
  { label: "Historial", href: "/shop/historial" },
  { label: "Perfil", href: "/shop/perfil" },
] as const

export const adminLinks = [
  { label: "Products", href: "/shop/admin/products" },
  { label: "Redemptions", href: "/shop/admin/canjes" },
  { label: "Promotions", href: "/shop/admin/promociones" },
  { label: "Users", href: "/shop/admin/usuarios" },
  { label: "Commands", href: "/shop/admin/comandos" },
  { label: "Kick Config", href: "/shop/admin/kick" },
] as const

export const avatarColors = ["bg-gold-highlight", "bg-gold-bright", "bg-gold-deep", "bg-gray-medium"]

