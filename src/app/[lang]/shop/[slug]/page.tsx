import type { Metadata, ResolvingMetadata } from "next"
import { notFound } from "next/navigation"
import { ShopBrowse } from "@/components/shop-browse"
import { getProducts, getProductBySlug } from "@/lib/products"
import { getTopLeaderboard } from "@/lib/leaderboard"
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n"
import { localeAlternates, ogAlternateLocale, ogLocale } from "@/lib/seo"

interface SlugPageProps {
  readonly params: Promise<{ lang: string; slug: string }>
}

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: SlugPageProps, parent: ResolvingMetadata): Promise<Metadata> {
  const { lang, slug } = await params
  if (!hasLocale(lang)) notFound()
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const locale: Locale = lang
  const title = `${product.nombre} — Luisardito Shop`
  const description = product.descripcion.slice(0, 160)
  const image = product.imagen || product.imagen_url

  // The App Router replaces the openGraph object wholesale per segment — it
  // does not merge the parent's — so the siteName/locale/type fields and the
  // images fallback must be restated here. The parent images (the shared
  // mosaic card) stay as a fallback after the product image.
  const parentImages = (await parent).openGraph?.images ?? []
  const images = image ? [{ url: image }, ...parentImages] : parentImages

  return {
    title,
    description,
    alternates: localeAlternates(`/shop/${slug}`),
    openGraph: {
      title,
      description,
      url: './',
      siteName: 'Luisardito',
      locale: ogLocale(locale),
      alternateLocale: ogAlternateLocale(locale),
      type: 'website',
      images,
    },
  }
}

export default async function ProductSlugPage({ params }: SlugPageProps) {
  const { slug } = await params

  // Fetch all products for the feed + the specific product for validation.
  // Both run in parallel; if the slug doesn't resolve, 404.
  const [products, product, leaderboard, dictionary] = await Promise.all([
    getProducts(),
    getProductBySlug(slug),
    getTopLeaderboard(5),
    getDictionary(),
  ])

  if (!product) notFound()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-baseline gap-2">
        <h1 className="text-[15px] font-medium text-foreground">{dictionary.shop.title}</h1>
        <p className="text-[15px] text-muted-foreground">{dictionary.shop.subtitle}</p>
      </div>

      <ShopBrowse
        products={products}
        leaderboard={leaderboard}
        initialOpenSlug={product.slug || String(product.id)}
      />
    </div>
  )
}
