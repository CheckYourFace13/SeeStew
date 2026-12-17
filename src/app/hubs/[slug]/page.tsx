import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { NetworkAffiliateBlock } from "@/components/NetworkAffiliateBlock";
import { placementsForHub } from "@/data/affiliate-placements";
import { getAllArticles, type Article } from "@/lib/articles";
import { siteConfig } from "@/lib/config";
import { HISTORICAL_ERAS } from "@/lib/historical-eras";
import {
  getArticlesForHub,
  getHistoryHub,
  getPopulatedHistoryHubs,
  hubSummaryFromArticle,
  primaryEraSlug,
  HUB_MIN_ARTICLES,
  isIndexableHistoryHub,
  type HistoryHub,
} from "@/lib/history-hubs";
import { getSeasonalHubFeaturedSlugs } from "@/lib/seasonal";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return getPopulatedHistoryHubs(getAllArticles()).map((h) => ({ slug: h.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const hub = getHistoryHub(slug);
  const all = getAllArticles();
  const articles = hub ? getArticlesForHub(hub, all) : [];
  if (!hub || articles.length < HUB_MIN_ARTICLES) {
    return { title: "Hub not found", robots: { index: false, follow: true } };
  }
  const indexable = isIndexableHistoryHub(hub, all);
  return {
    title: hub.title,
    description: hub.description,
    alternates: { canonical: `${siteConfig.url}/hubs/${slug}` },
    ...(indexable ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function HistoryHubPage({ params }: Props) {
  const { slug } = await params;
  const hub = getHistoryHub(slug);
  if (!hub) notFound();
  const allArticles = getAllArticles();
  const articles = getArticlesForHub(hub, allArticles);
  if (articles.length < HUB_MIN_ARTICLES) notFound();

  const url = `${siteConfig.url}/hubs/${slug}`;
  const indexable = isIndexableHistoryHub(hub, allArticles);
  const allHubs = getPopulatedHistoryHubs(allArticles);
  const relatedHubs = allHubs
    .filter((h) => h.slug !== slug)
    .sort((a, b) => {
      const aSame = a.kind === hub.kind ? 0 : 1;
      const bSame = b.kind === hub.kind ? 0 : 1;
      return aSame - bSame || b.count - a.count;
    })
    .slice(0, 6);
  const networkPlacements = placementsForHub(slug);
  const publishedSlugs = new Set(allArticles.map((a) => a.slug));
  const featuredSlugs = [
    ...(hub.featuredArticleSlugs || []),
    ...getSeasonalHubFeaturedSlugs(slug, publishedSlugs, new Date(), 3),
  ].filter((s, i, arr) => arr.indexOf(s) === i);

  return (
    <div className="page-shell">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", url: siteConfig.url },
            { name: "Hubs", url: `${siteConfig.url}/hubs` },
            { name: hub.title, url },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: hub.title,
            itemListElement: articles.map((a, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: a.title,
              url: `${siteConfig.url}/articles/${a.slug}`,
            })),
          },
        ]}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Hubs", href: "/hubs" },
          { label: hub.title },
        ]}
      />
      <h1 className="font-heading text-4xl font-bold text-ink">{hub.title}</h1>
      <p className="mt-3 max-w-3xl text-lg text-ink-muted whitespace-pre-line">{hub.intro}</p>
      {hub.seeAlso ? (
        <p className="mt-3 max-w-3xl text-ink">
          For a wider mix of overlooked court cases, scandals, and campaigns, see{" "}
          <Link href={`/hubs/${hub.seeAlso.slug}`} className="text-brand-mid underline">
            {hub.seeAlso.label}
          </Link>
          .
        </p>
      ) : null}
      {featuredSlugs.length ? (
        <ul className="mt-4 max-w-3xl space-y-2 text-base text-ink">
          {featuredSlugs.map((featuredSlug) => {
            const featured = allArticles.find((a) => a.slug === featuredSlug);
            if (!featured) return null;
            return (
              <li key={featured.slug}>
                <Link
                  href={`/articles/${featured.slug}`}
                  className="font-medium text-brand-mid underline hover:text-brand-bright"
                >
                  {featured.title}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
      {!indexable ? (
        <p className="mt-3 text-sm text-ink-muted">
          This hub currently indexes a small set of related stories for navigation.
          The full documented articles below are the durable pages.
        </p>
      ) : null}
      <p className="mt-3 text-sm text-ink-muted">
        {articles.length} documented stories.{" "}
        <Link href="/articles" className="text-brand-mid underline">
          All stories
        </Link>
        {" · "}
        <Link href="/topics" className="text-brand-mid underline">
          Topics
        </Link>
        {" · "}
        <Link href="/hubs" className="text-brand-mid underline">
          All hubs
        </Link>
      </p>

      {hub.groupByEra ? (
        <EraGroupedStories hub={hub} articles={articles} />
      ) : (
        <ul className="mt-10 space-y-6">
          {articles.map((a) => (
            <StoryRow key={a.slug} article={a} hub={hub} heading="h2" />
          ))}
        </ul>
      )}

      <NetworkAffiliateBlock items={networkPlacements} className="mt-10" />

      {relatedHubs.length > 0 && (
        <nav className="mt-12" aria-label="Related hubs">
          <h2 className="font-heading text-lg font-bold text-ink">Related hubs</h2>
          <ul className="mt-3 flex flex-wrap gap-3 text-sm">
            {relatedHubs.map((h) => (
              <li key={h.slug}>
                <Link
                  href={`/hubs/${h.slug}`}
                  className="rounded-md border border-brand-wash bg-white px-3 py-1.5 text-brand-mid hover:border-brand-mid"
                >
                  {h.title} ({h.count})
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

function storyHook(hub: HistoryHub, article: Article): string {
  return hub.articleHooks?.[article.slug] || hubSummaryFromArticle(article, 2);
}

function StoryRow({
  article,
  hub,
  heading = "h3",
}: {
  article: Article;
  hub: HistoryHub;
  heading?: "h2" | "h3";
}) {
  const TitleTag = heading;
  return (
    <li className="rounded-xl border border-brand-wash bg-white p-6">
      <p className="text-xs font-medium uppercase tracking-wide text-brand-mid">
        {article.category}
      </p>
      <TitleTag className="mt-1 font-heading text-xl font-bold text-ink">
        <Link href={`/articles/${article.slug}`} className="hover:text-brand-mid">
          {article.title}
        </Link>
      </TitleTag>
      <p className="mt-2 text-ink-muted">{storyHook(hub, article)}</p>
      <p className="mt-3 text-sm">
        <Link href={`/articles/${article.slug}`} className="font-medium text-brand-mid underline">
          Read the full article →
        </Link>
      </p>
    </li>
  );
}

function EraGroupedStories({ hub, articles }: { hub: HistoryHub; articles: Article[] }) {
  const byEra = new Map<string, Article[]>();
  for (const article of articles) {
    const era = primaryEraSlug(article) || "other";
    const list = byEra.get(era) ?? [];
    list.push(article);
    byEra.set(era, list);
  }
  const ordered = [
    ...HISTORICAL_ERAS.map((era) => ({ slug: era.slug, title: era.title })),
    { slug: "other", title: "Other documented stories" },
  ];
  return (
    <div className="mt-10 space-y-10">
      {ordered.map((era) => {
        const items = byEra.get(era.slug);
        if (!items?.length) return null;
        return (
          <section key={era.slug} aria-labelledby={`era-${era.slug}`}>
            <h2 id={`era-${era.slug}`} className="font-heading text-2xl font-bold text-ink">
              {era.title}
            </h2>
            <ul className="mt-4 space-y-6">
              {items.map((article) => (
                <StoryRow key={article.slug} article={article} hub={hub} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
