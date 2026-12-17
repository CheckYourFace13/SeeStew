import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { EmailDigestSignup } from "@/components/EmailDigestSignup";
import { FaqSection } from "@/components/FaqSection";
import { Logo } from "@/components/Logo";
import { SocialLinks } from "@/components/SocialLinks";
import { SocialInlineLink } from "@/components/SocialIcons";
import { StoryCard } from "@/components/StoryCard";
import { VideoCard } from "@/components/VideoCard";
import { getAllArticles, getArticle } from "@/lib/articles";
import {
  anniversariesForDate,
  datePathSlug,
  monthName,
  onThisDayEnabled,
  todayPartsInSiteTz,
  upcomingAnniversaries,
} from "@/lib/on-this-day";
import { getSeasonalHomepageFeatures } from "@/lib/seasonal";
import { homeFaqs } from "@/lib/seo";
import { getPopulatedTopics } from "@/lib/topic-seo";
import { getLongFormVideos, getShortFormVideos, getYouTubeVideos } from "@/lib/youtube";

/**
 * Keep homepage anniversary “today” fresh in America/New_York.
 * A long CDN TTL previously could show yesterday’s date after midnight.
 */
export const revalidate = 60;

export default async function HomePage() {
  const allArticles = getAllArticles();
  const articles = allArticles.slice(0, 9);
  const topics = getPopulatedTopics(allArticles);
  const longForm = (await getLongFormVideos()).slice(0, 3);
  const shorts = (await getShortFormVideos()).slice(0, 4);
  const videos = await getYouTubeVideos();
  const thumbByVideoId = new Map(videos.map((v) => [v.id, v.thumbnail]));
  const featured = articles[0];
  const rest = articles.slice(1);
  const slugSet = new Set(allArticles.map((a) => a.slug));
  const today = todayPartsInSiteTz();
  const todayAnniversaries = onThisDayEnabled(slugSet)
    ? anniversariesForDate(today.month, today.day, slugSet)
    : [];
  const hasTodayEvent = todayAnniversaries.length > 0;
  const onThisDayItems = onThisDayEnabled(slugSet)
    ? hasTodayEvent
      ? todayAnniversaries.slice(0, 3)
      : upcomingAnniversaries(slugSet, new Date(), 3)
    : [];
  const seasonalFeature = getSeasonalHomepageFeatures(allArticles, new Date(), 3);

  return (
    <>
      <section className="border-b border-surface-muted bg-surface">
        <div className="container-page py-12 text-center md:py-16">
          <div className="flex justify-center">
            <Logo variant="hero" showText={false} />
          </div>
          <p className="mt-6 text-sm font-medium uppercase tracking-wide text-brand-bright">
            Hard-to-believe. Fully documented.
          </p>
          <h1 className="mt-4 font-heading text-4xl font-semibold text-brand-primary md:text-5xl lg:text-6xl">
            True American stories that sound made up
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-ink-muted md:text-lg">
            History is full of stories stranger than fiction. Explore remarkable true events,
            forgotten disasters, mysteries, scandals, and unexpected moments through SeeStew’s
            original American history articles, longer videos, and quick shorts — three independent
            collections, not the same library in different packaging.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/articles" className="btn-primary">
              Read today&apos;s stories
            </Link>
            <Link href="/topics" className="btn-outline">
              Browse by topic
            </Link>
          </div>
          <nav
            className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-brand-mid"
            aria-label="Discover stories"
          >
            <Link href="/articles" className="underline hover:text-brand-bright">
              Latest Stories
            </Link>
            <Link href="/articles?format=quick-read" className="underline hover:text-brand-bright">
              Quick Reads
            </Link>
            <Link href="/archive#archive-eras" className="underline hover:text-brand-bright">
              Browse by Era
            </Link>
            <Link href="/on-this-day" className="underline hover:text-brand-bright">
              On This Day
            </Link>
            <Link href="/hubs/forgotten-history" className="underline hover:text-brand-bright">
              Forgotten History
            </Link>
          </nav>
          {topics.length > 0 && (
            <nav
              className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2"
              aria-label="Published topics"
            >
              {topics.map((topic) => (
                <Link
                  key={topic.slug}
                  href={`/topics/${topic.slug}`}
                  className="rounded-full border border-brand-wash bg-white px-3 py-1 text-sm text-brand-mid hover:border-brand-bright"
                >
                  {topic.title}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </section>

      {articles.length > 0 && (
        <section className="section-pad">
          <div className="container-page">
            <div className="mb-8 max-w-3xl">
              <h2 className="font-heading text-3xl font-semibold text-brand-primary md:text-4xl">
                Latest unbelievable true stories
              </h2>
              <p className="mt-2 text-ink-muted">
                New researched articles land daily — disasters, scandals, near-misses, and
                forgotten chapters with named sources at the bottom of every piece.
              </p>
            </div>

            {featured && (
              <div className="mb-10 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-stretch">
                <StoryCard
                  article={featured}
                  youtubeThumbnail={
                    featured.relatedVideoId
                      ? thumbByVideoId.get(featured.relatedVideoId)
                      : undefined
                  }
                  priority
                  sizes="(max-width: 1024px) 100vw, 720px"
                />
                <div className="flex flex-col justify-center rounded-xl border border-surface-muted bg-brand-wash/40 p-6 md:p-8">
                  <h3 className="font-heading text-2xl font-semibold text-brand-primary">
                    Why these stories exist
                  </h3>
                  <p className="mt-3 text-ink-muted">
                    SeeStew is built for the American past that gets skipped in survey courses —
                    events so strange they feel fictional, but every claim is grounded in archives,
                    museums, and primary records.
                  </p>
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-ink-muted">
                    <li>Original long-form articles, not scraped summaries</li>
                    <li>Named, linked sources on every story</li>
                    <li>Daily publishing of hard-to-believe documented history</li>
                  </ul>
                  <p className="mt-6">
                    <Link href="/editorial" className="link-nav text-sm font-medium">
                      Read our editorial standards →
                    </Link>
                  </p>
                </div>
              </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((article, i) => (
                <StoryCard
                  key={article.slug}
                  article={article}
                  youtubeThumbnail={
                    article.relatedVideoId
                      ? thumbByVideoId.get(article.relatedVideoId)
                      : undefined
                  }
                  priority={i < 2}
                />
              ))}
            </div>

            <p className="mt-8 text-center">
              <Link href="/articles" className="btn-primary">
                All stories →
              </Link>
            </p>
          </div>
        </section>
      )}

      {seasonalFeature && seasonalFeature.articles.length > 0 && (
        <section className="section-pad section-muted">
          <div className="container-page">
            <div className="mb-8 max-w-3xl">
              <h2 className="font-heading text-3xl font-semibold text-brand-primary md:text-4xl">
                {seasonalFeature.label} in American history
              </h2>
              <p className="mt-2 text-ink-muted">
                Documented stories from the SeeStew library that match this season — resurfaced
                automatically, not republished.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {seasonalFeature.articles.map((article) => (
                <StoryCard
                  key={`seasonal-${article.slug}`}
                  article={article}
                  youtubeThumbnail={
                    article.relatedVideoId
                      ? thumbByVideoId.get(article.relatedVideoId)
                      : undefined
                  }
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Ads only after substantial original story content */}
      <AdSlot className="container-page" format="horizontal" />
      <section className="section-pad">
        <div className="container-page">
          <h2 className="font-heading text-3xl font-semibold text-brand-primary">
            Three ways to explore history
          </h2>
          <p className="mt-2 max-w-3xl text-ink-muted">
            Articles, videos, and shorts are independent collections. Subjects overlap only when
            the history itself matches — most of the time they cover different events.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-surface-muted bg-surface p-6">
              <h3 className="font-heading text-xl font-semibold text-brand-primary">Stories</h3>
              <p className="mt-2 text-sm text-ink-muted">
                Discover surprising American history through original, sourced articles and
                fascinating Quick Reads.
              </p>
              <p className="mt-4">
                <Link href="/articles" className="text-sm font-medium text-brand-mid underline">
                  Explore Stories
                </Link>
              </p>
            </div>
            <div className="rounded-xl border border-surface-muted bg-surface p-6">
              <h3 className="font-heading text-xl font-semibold text-brand-primary">Videos</h3>
              <p className="mt-2 text-sm text-ink-muted">
                Watch longer videos exploring remarkable historical events, people, and mysteries.
              </p>
              <p className="mt-4">
                <Link href="/videos" className="text-sm font-medium text-brand-mid underline">
                  Watch Videos
                </Link>
              </p>
            </div>
            <div className="rounded-xl border border-surface-muted bg-surface p-6">
              <h3 className="font-heading text-xl font-semibold text-brand-primary">Shorts</h3>
              <p className="mt-2 text-sm text-ink-muted">
                Enjoy quick, surprising history clips when you only have a minute.
              </p>
              <p className="mt-4">
                <Link href="/shorts" className="text-sm font-medium text-brand-mid underline">
                  Watch Shorts
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad section-muted">
        <div className="container-page">
          <h2 className="font-heading text-3xl font-semibold text-brand-primary">
            History on Video
          </h2>
          <p className="mt-2 max-w-2xl text-ink-muted">
            Longer films from{" "}
            <SocialInlineLink platform="youtube" className="link-nav !font-medium">
              @SeeStew
            </SocialInlineLink>
            {" "}
            covering their own historical subjects — American stories and broader world history,
            not recaps of the articles above.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {longForm.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
          <p className="mt-8 text-center">
            <Link href="/videos" className="link-nav text-sm font-medium">
              View all videos →
            </Link>
          </p>
        </div>
      </section>

      {shorts.length > 0 && (
        <section className="section-pad">
          <div className="container-page">
            <h2 className="font-heading text-3xl font-semibold text-brand-primary">
              History Shorts
            </h2>
            <p className="mt-2 text-ink-muted">
              Quick clips from the SeeStew YouTube channel. Their subjects can differ from both
              the articles and the longer videos.
            </p>
            <div className="mt-8 flex gap-4 overflow-x-auto pb-2">
              {shorts.map((video) => (
                <div key={video.id} className="w-64 shrink-0">
                  <VideoCard video={video} />
                </div>
              ))}
            </div>
            <p className="mt-6 text-center">
              <Link href="/shorts" className="link-nav text-sm font-medium">
                All shorts →
              </Link>
            </p>
          </div>
        </section>
      )}

      {onThisDayItems.length > 0 && (
        <section className="section-pad">
          <div className="container-page">
            <h2 className="font-heading text-3xl font-semibold text-brand-primary">
              {hasTodayEvent ? "On this day" : "Upcoming anniversaries"}
            </h2>
            <p className="mt-2 max-w-2xl text-ink-muted">
              {hasTodayEvent
                ? `Sourced SeeStew stories for ${monthName(today.month)} ${today.day} — not a thin date stub.`
                : `No curated anniversary is verified for ${monthName(today.month)} ${today.day}. Nearby dates below are real events from the library, not “today.”`}
            </p>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {onThisDayItems.map((ann) => {
                const article = getArticle(ann.slug);
                if (!article) return null;
                return (
                  <li key={`${ann.slug}-${ann.month}-${ann.day}`}>
                    <Link
                      href={`/articles/${article.slug}`}
                      className="block rounded-xl border border-brand-wash bg-white p-5 hover:shadow-md"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide text-brand-mid">
                        {monthName(ann.month)} {ann.day}
                      </p>
                      <h3 className="mt-2 font-heading text-lg font-bold text-ink">
                        {article.title}
                      </h3>
                    </Link>
                    <p className="mt-2 text-xs">
                      <Link
                        href={`/on-this-day/${datePathSlug(ann.month, ann.day)}`}
                        className="text-brand-mid underline"
                      >
                        Date page →
                      </Link>
                    </p>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 text-center">
              <Link href="/on-this-day" className="link-nav text-sm font-medium">
                All on-this-day anniversaries →
              </Link>
            </p>
          </div>
        </section>
      )}

      <section className="section-pad section-muted">
        <div className="container-page">
          <h2 className="text-center font-heading text-3xl font-semibold text-brand-primary">
            Follow SeeStew
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-ink-muted">
            Daily written stories here. Independent videos and shorts on YouTube, with more clips
            on Instagram, TikTok, and Facebook.
          </p>
          <div className="mt-10">
            <SocialLinks />
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page">
          <FaqSection faqs={homeFaqs} title="Common questions" />
          <p className="mt-6 text-sm text-ink-muted">
            <Link href="/faq" className="text-brand-mid underline">
              Read the full FAQ
            </Link>{" "}
            for corrections, sources, and how SeeStew works.
          </p>
          <EmailDigestSignup className="mt-10 max-w-xl" />
        </div>
      </section>
    </>
  );
}
