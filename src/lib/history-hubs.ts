/**
 * Content-rich decade / era / state hubs. Hubs only surface when ≥ MIN articles match.
 * Years come from eventYear / slug/title. State tags only from title/slug (not body).
 */

import type { Article } from "./articles";
import {
  FORGOTTEN_HISTORY_ENTRIES,
  FORGOTTEN_HISTORY_INTRO,
  FORGOTTEN_HISTORY_MAX,
  forgottenHistoryHooks,
} from "./forgotten-history";
import {
  HISTORICAL_ERAS,
  eraForYear,
  resolveEventYear,
} from "./historical-eras";

export const HUB_MIN_ARTICLES = 3;

export type HistoryHubKind = "decade" | "era" | "state" | "city" | "list";

export type HistoryHub = {
  slug: string;
  kind: HistoryHubKind;
  title: string;
  description: string;
  intro: string;
  decade?: number;
  stateCode?: string;
  /** Explicit article slugs for city/list hubs (preferred over fuzzy matching). */
  articleSlugs?: string[];
  /** Optional featured stories called out under the hub intro. */
  featuredArticleSlugs?: string[];
  /** Unique hooks for curated list entries. Missing slugs fall back to the article text. */
  articleHooks?: Record<string, string>;
  /** Render the article list under historical-era headings. */
  groupByEra?: boolean;
  /**
   * After the curated slugs, append newer full articles that pass quality checks,
   * stopping at this total so the page cannot grow without a bound.
   */
  autoFillMax?: number;
  /** Short cross-link rendered under the intro. */
  seeAlso?: { slug: string; label: string };
};

const DECADE_COPY: Record<number, { title: string; description: string; intro: string }> = {
  1870: {
    title: "1870s American History",
    description:
      "Documented American history from the 1870s — the Chicago and Peshtigo fires, Little Bighorn, and other sourced flashpoints.",
    intro:
      "October 8, 1871, linked two of the decade’s defining disasters: Chicago’s fire and the Peshtigo firestorm, both documented in contemporary reports and still argued over for death tolls and causes. Later in the decade, Little Bighorn (1876) entered the military record as a shock to U.S. Army prestige on the Northern Plains. These SeeStew stories stay with those archives — they are not a survey of every 1870s headline, and they are not a second copy of the Chicago-disasters hub (Peshtigo and Little Bighorn sit outside that city list).",
  },
  1880: {
    title: "1880s American History",
    description:
      "American history stories from the 1880s — labor clashes, disasters, and forgotten episodes with citations.",
    intro:
      "The 1880s left hard paper trails: the 1886 Haymarket bombing and trial in Chicago, the Children’s Blizzard of January 1888 across the northern plains, the Great Seattle Fire of 1889, and the Johnstown Flood the same year. Those events remade labor law debates, prairie memory, and urban rebuilding. Each story below cites named sources rather than recycling a generic “Gilded Age disasters” blurb.",
  },
  1890: {
    title: "1890s American History",
    description:
      "American history from the 1890s — massacres, strikes, and turn-of-the-century disasters with documented sources.",
    intro:
      "The 1890s closed with violence, labor conflict, and disasters that remade cities and policy. These articles stay inside what the records support.",
  },
  1900: {
    title: "1900s American History",
    description:
      "Early 1900s American history — disasters, scandals, and Progressive Era flashpoints with named sources.",
    intro:
      "The first decade of the 1900s mixed Progressive reform with industrial catastrophe. Browse documented stories from that decade.",
  },
  1910: {
    title: "1910s American History",
    description:
      "1910s American history — World War I sabotage, disasters, and labor violence with archival citations.",
    intro:
      "The 1910s pulled America toward world war and workplace tragedy. These stories draw on archives, hearings, and contemporary reporting.",
  },
  1920: {
    title: "1920s American Scandals & Disasters",
    description:
      "1920s American history — scandals, industrial disasters, and crime cases with named sources.",
    intro:
      "The Jazz Age also meant Teapot Dome, factory poisonings, and disasters that rewrote safety rules. Every story lists sources.",
  },
  1930: {
    title: "1930s American History",
    description:
      "1930s American history — Depression-era politics, disasters, and crime with documented sources.",
    intro:
      "From Bonus Army camps to Dust Bowl hardship, the 1930s left a dense paper trail. These articles stick to it.",
  },
  1940: {
    title: "1940s American History",
    description:
      "1940s American history — wartime scares, disasters, and home-front episodes with named sources.",
    intro:
      "World War II and its home front produced near-misses, fires, and secrecy fights. These stories cite official and archival sources.",
  },
  1950: {
    title: "1950s American History",
    description:
      "1950s American history — Cold War accidents, civil rights flashpoints, and scandals with citations.",
    intro:
      "The 1950s mixed suburban calm with nuclear risk and civil rights struggle. SeeStew covers the documented episodes.",
  },
  1960: {
    title: "1960s American History",
    description:
      "1960s American history — Cold War crises, protests, and disasters with named sources.",
    intro:
      "From missile crises to campus shootings, the 1960s left contested records. These articles name their sources.",
  },
  1970: {
    title: "1970s American History",
    description:
      "1970s American history — scandals, disasters, and political flashpoints with archival citations.",
    intro:
      "Watergate, prison uprisings, and industrial accidents defined parts of the 1970s. Each story below is sourced.",
  },
  1980: {
    title: "1980s American History",
    description:
      "1980s American history — disasters, Cold War leftovers, and political scandals with named sources.",
    intro:
      "The 1980s still hold nuclear near-misses, environmental crises, and political scandals. These articles stay evidence-bound.",
  },
};

const STATE_COPY: Record<
  string,
  { title: string; description: string; intro: string; patterns: RegExp[] }
> = {
  california: {
    title: "Weird California History",
    description:
      "Documented California history stories — disasters, scandals, and strange true episodes with named sources.",
    intro:
      "Three California flashpoints on SeeStew leave especially clear archives: Marshall’s 1848 gold find at Sutter’s Mill that launched the rush, the 1906 San Francisco earthquake and fires, and the February 1942 “Battle of Los Angeles” anti-aircraft scare. This hub indexes those full articles — it is not a statewide encyclopedia and does not invent extra California events to pad the page.",
    patterns: [/\bcalifornia\b/i, /\blos angeles\b/i, /\bsan francisco\b/i],
  },
  "new-york": {
    title: "Weird New York History",
    description: "Documented New York history — disasters, crime, and scandals with named sources.",
    intro:
      "New York Harbor sabotage, factory fires, and political crises that left a paper trail. Browse sourced SeeStew stories set in New York.",
    patterns: [/\bnew york\b/i, /\bmanhattan\b/i, /\bbuffalo\b/i, /\battica\b/i],
  },
  illinois: {
    title: "Weird Illinois History",
    description:
      "Documented Illinois history — Chicago disasters, labor violence, and strange true stories with citations.",
    intro:
      "From the Eastland to Haymarket and beyond, Illinois left records of disaster and protest. These articles stick to named sources.",
    patterns: [/\billinois\b/i, /\bchicago\b/i],
  },
  pennsylvania: {
    title: "Weird Pennsylvania History",
    description:
      "Documented Pennsylvania history — mine fires, floods, and industrial disasters with named sources.",
    intro:
      "Pennsylvania’s industrial and nuclear paper trail on SeeStew currently covers three distinct crises: the 1889 Johnstown Flood after the South Fork Dam failed, the still-burning Centralia mine fire that began in 1962, and the 1979 Three Mile Island partial meltdown. Those are not interchangeable “Pennsylvania disaster” stubs — each article names its own hearings, reports, and archives.",
    patterns: [/\bpennsylvania\b/i, /\bjohnstown\b/i, /\bcentralia\b/i, /\bthree mile island\b/i],
  },
  massachusetts: {
    title: "Weird Massachusetts History",
    description:
      "Documented Massachusetts history — disasters, trials, and strange true episodes with citations.",
    intro:
      "Massachusetts on SeeStew spans the 1692 Salem witch trials, the 1770 Boston Massacre, the 1919 Molasses Flood, and the 1942 Cocoanut Grove fire. The Boston-history hub focuses on the three Boston-set articles; this statewide index also keeps Salem, which is not a Boston city story. Every piece lists named sources.",
    patterns: [/\bmassachusetts\b/i, /\bboston\b/i, /\bsalem\b/i],
  },
  texas: {
    title: "Weird Texas History",
    description: "Documented Texas history — disasters and flashpoints with named sources.",
    intro:
      "Texas entries on SeeStew currently cover the 1900 Galveston hurricane, the 1947 Texas City ship explosion, and the 1993 Waco siege. Those events sit decades apart and left different kinds of records — weather service and relief reports, industrial accident investigations, and federal law-enforcement documentation. This hub is an index to those full articles, not a short state brochure.",
    patterns: [/\btexas\b/i, /\bgalveston\b/i, /\bwaco\b/i],
  },
  ohio: {
    title: "Weird Ohio History",
    description: "Documented Ohio history stories with named sources.",
    intro:
      "Ohio episodes that sound unlikely until you check the records. Each article lists sources.",
    patterns: [/\bohio\b/i, /\bcleveland\b/i],
  },
};

function allHubDefinitions(): HistoryHub[] {
  const defs: HistoryHub[] = [];
  for (const [decadeStr, copy] of Object.entries(DECADE_COPY)) {
    const decade = Number(decadeStr);
    defs.push({
      slug: `${decade}s`,
      kind: "decade",
      decade,
      title: copy.title,
      description: copy.description,
      intro: copy.intro,
    });
  }
  // Named Historical Eras (browse axis) — same /hubs/[slug] routes, only when populated.
  for (const era of HISTORICAL_ERAS) {
    defs.push({
      slug: era.slug,
      kind: "era",
      title: era.title,
      description: era.description,
      intro: era.intro,
      ...(era.slug === "revolution-early-republic"
        ? {
            featuredArticleSlugs: [
              "benedict-arnold-west-point-1780",
              "newburgh-conspiracy-1783",
              "shays-rebellion-1786",
            ],
          }
        : {}),
    });
  }
  // Legacy cold-war hub kept as a list-style era alias (1947–1991 subset).
  defs.push({
    slug: "cold-war",
    kind: "era",
    title: "Cold War America",
    description:
      "Cold War American history — nuclear near-misses, secrecy, and crises from 1947–1991 with named sources.",
    intro:
      "From Castle Bravo to domestic disasters tied to the arms race, these stories cover Cold War America with archival citations. Years roughly span 1947–1991.",
  });
  for (const [code, copy] of Object.entries(STATE_COPY)) {
    defs.push({
      slug: code,
      kind: "state",
      stateCode: code,
      title: copy.title,
      description: copy.description,
      intro: copy.intro,
    });
  }

  // City hubs — explicit slugs only (never port-chicago as Chicago, etc.)
  defs.push({
    slug: "chicago-disasters",
    kind: "city",
    title: "Chicago Disasters in American History",
    description:
      "Documented Chicago disasters — fires, theater tragedy, and the Eastland — with named sources.",
    intro:
      "Four Chicago disasters on SeeStew changed building codes, maritime rules, or public memory: the 1871 fire, the 1903 Iroquois Theatre fire, the 1915 Eastland capsizing in the Chicago River, and the 1958 Our Lady of the Angels school fire. Illinois-wide labor and politics stories live on the Illinois hub; this page is the city disaster index only, drawn from archives and contemporary reporting.",
    articleSlugs: [
      "great-chicago-fire-1871",
      "iroquois-theatre-fire-1903",
      "eastland-disaster-1915",
      "our-lady-of-the-angels-fire-1958",
    ],
  });
  defs.push({
    slug: "boston-history",
    kind: "city",
    title: "Boston History Stories",
    description:
      "Documented Boston history — the Massacre, the Molasses Flood, and the Cocoanut Grove fire — with named sources.",
    intro:
      "Three Boston events on SeeStew left a legal or regulatory paper trail: the 1770 Massacre (trial records), the 1919 Molasses Flood (the Ogden auditor’s report), and the 1942 Cocoanut Grove fire (building-code aftermath). Salem’s 1692 trials are Massachusetts history but not Boston city history — they appear on the Massachusetts hub instead. This page is a city index to those three full articles.",
    articleSlugs: [
      "boston-massacre-1770",
      "great-molasses-flood-1919",
      "cocoanut-grove-fire-1942",
    ],
  });

  // Curated lists — “notable,” not unsourced “deadliest” rankings
  defs.push({
    slug: "notable-american-fires",
    kind: "list",
    title: "Notable American Fire Disasters",
    description:
      "Essential SeeStew stories about major U.S. fires — not a casualty-ranked list. Each piece cites named sources.",
    intro:
      "These fires reshaped building codes, labor law, or public memory. We call them notable rather than “deadliest,” because a ranked death toll would need a single sourced methodology we do not invent here.",
    articleSlugs: [
      "great-chicago-fire-1871",
      "peshtigo-fire-1871",
      "iroquois-theatre-fire-1903",
      "great-baltimore-fire-1904",
      "triangle-shirtwaist-fire-1911",
      "cocoanut-grove-fire-1942",
      "hartford-circus-fire-1944",
      "our-lady-of-the-angels-fire-1958",
    ],
  });
  defs.push({
    slug: "cold-war-close-calls",
    kind: "list",
    title: "Cold War Close Calls",
    description:
      "Nuclear near-misses, secrecy programs, and crises from Cold War America — curated SeeStew stories with citations.",
    intro:
      "A focused list of close calls and secrecy flashpoints (not every Cold War–era article on the site). Each story links to named sources.",
    articleSlugs: [
      "roswell-incident-1947",
      "castle-bravo-fallout-1954",
      "goldsboro-nuclear-accident-1961",
      "operation-northwoods-1962",
      "cuban-missile-crisis-1962",
      "gulf-of-tonkin-1964",
      "three-mile-island-1979",
      "titan-ii-damascus-1980",
      "minuteman-missile-accidents",
    ],
  });
  defs.push({
    slug: "forgotten-american-disasters",
    kind: "list",
    title: "Forgotten American Disasters",
    description:
      "Essential SeeStew disaster stories that often get skipped in survey courses — with named sources.",
    intro:
      "Not a ranked casualty list. These are well-documented disasters that still surprise many readers — each article ends with sources.",
    seeAlso: {
      slug: "forgotten-history",
      label: "Forgotten History",
    },
    articleSlugs: [
      "great-molasses-flood-1919",
      "johnstown-flood-1889",
      "eastland-disaster-1915",
      "black-tom-explosion-1916",
      "st-francis-dam-disaster-1928",
      "texas-city-disaster-1947",
      "donora-smog-1948",
      "bath-school-disaster-1927",
      "lake-peigneur-1980",
    ],
  });
  defs.push({
    slug: "forgotten-history",
    kind: "list",
    title: "Forgotten History: Untold Stories from American History",
    description:
      "Overlooked American court fights, scandals, campaigns, discoveries, and disasters, grouped by era, each with named sources.",
    intro: FORGOTTEN_HISTORY_INTRO,
    articleSlugs: FORGOTTEN_HISTORY_ENTRIES.map((entry) => entry.slug),
    articleHooks: forgottenHistoryHooks(),
    groupByEra: true,
    autoFillMax: FORGOTTEN_HISTORY_MAX,
  });

  return defs;
}

export function yearFromArticle(article: Article): number | null {
  return resolveEventYear(article.slug, article.title, article.eventYear);
}

/** Primary historical-era slug for an article (metadata or year-derived). */
export function primaryEraSlug(article: Article): string | null {
  if (article.historicalEra) return article.historicalEra;
  const y = yearFromArticle(article);
  if (y == null) return null;
  return eraForYear(y)?.slug ?? null;
}

export function decadeFromYear(year: number): number {
  return Math.floor(year / 10) * 10;
}

function titleSlugText(article: Article): string {
  return `${article.title} ${article.slug.replace(/-/g, " ")}`;
}

export function statesForArticle(article: Article): string[] {
  const text = titleSlugText(article);
  const out: string[] = [];
  for (const [code, meta] of Object.entries(STATE_COPY)) {
    if (meta.patterns.some((p) => p.test(text))) out.push(code);
  }
  return out;
}

export function isColdWarYear(year: number): boolean {
  return year >= 1947 && year <= 1991;
}

export function getHistoryHub(slug: string): HistoryHub | undefined {
  return allHubDefinitions().find((h) => h.slug === slug);
}

function wordCount(text: string | undefined): number {
  return (text || "").trim().split(/\s+/).filter(Boolean).length;
}

function withAutoFill(hub: HistoryHub, curated: Article[], articles: Article[]): Article[] {
  const max = hub.autoFillMax ?? curated.length;
  if (curated.length >= max) return curated.slice(0, max);
  const have = new Set(curated.map((a) => a.slug));
  const eventIds = new Set(
    curated.map((a) => a.canonicalEventId).filter((id): id is string => Boolean(id))
  );
  const room = max - curated.length;
  const extras = articles
    .filter((a) => !have.has(a.slug))
    .filter((a) => a.format !== "quick-read")
    .filter((a) => (a.references?.length ?? 0) >= 3)
    .filter((a) => Boolean(a.historicalEra) || a.eventYear != null)
    .filter((a) => wordCount(a.content) >= 800)
    .filter((a) => !a.canonicalEventId || !eventIds.has(a.canonicalEventId))
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
    .slice(0, room);
  return [...curated, ...extras];
}

export function getArticlesForHub(hub: HistoryHub, articles: Article[]): Article[] {
  if (hub.articleSlugs?.length) {
    const bySlug = new Map(articles.map((a) => [a.slug, a]));
    const curated = hub.articleSlugs
      .map((s) => bySlug.get(s))
      .filter((a): a is Article => a != null);
    if (hub.autoFillMax == null) return curated;
    return withAutoFill(hub, curated, articles);
  }
  if (hub.kind === "decade" && hub.decade != null) {
    return articles.filter((a) => {
      const y = yearFromArticle(a);
      return y != null && decadeFromYear(y) === hub.decade;
    });
  }
  if (hub.kind === "era" && hub.slug === "cold-war") {
    return articles.filter((a) => {
      const y = yearFromArticle(a);
      return y != null && isColdWarYear(y);
    });
  }
  if (hub.kind === "era") {
    const era = HISTORICAL_ERAS.find((e) => e.slug === hub.slug);
    if (!era) return [];
    return articles.filter((a) => {
      if (a.historicalEra === hub.slug || a.historicalEras?.includes(hub.slug)) {
        return true;
      }
      const y = yearFromArticle(a);
      return y != null && y >= era.startYear && y <= era.endYear;
    });
  }
  if (hub.kind === "state" && hub.stateCode) {
    return articles.filter((a) => statesForArticle(a).includes(hub.stateCode!));
  }
  return [];
}

/** Hubs that currently meet the minimum article threshold. */
export function getPopulatedHistoryHubs(
  articles: Article[]
): Array<HistoryHub & { count: number }> {
  return allHubDefinitions()
    .map((hub) => ({ ...hub, count: getArticlesForHub(hub, articles).length }))
    .filter((h) => h.count >= HUB_MIN_ARTICLES)
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));
}

/**
 * Indexable hubs need enough distinct stories that a hub page is more than a
 * doorway. Populated-but-thin hubs stay navigable with noindex,follow.
 */
export const HUB_INDEX_MIN_ARTICLES = 4;

export function isIndexableHistoryHub(
  hub: HistoryHub,
  articles: Article[]
): boolean {
  const matched = getArticlesForHub(hub, articles);
  if (matched.length < HUB_INDEX_MIN_ARTICLES) return false;
  // Curated list/city hubs with explicit slugs are intentional indexes.
  if (hub.articleSlugs?.length && matched.length >= HUB_MIN_ARTICLES) {
    return matched.length >= HUB_INDEX_MIN_ARTICLES;
  }
  return matched.length >= HUB_INDEX_MIN_ARTICLES;
}

/** Opening sentences from an article body for hub cards — never invented. */
export function hubSummaryFromArticle(article: Article, maxSentences = 2): string {
  const body = (article.content || "")
    .replace(/^#[^\n]*\n+/gm, "")
    .replace(/^##\s*Sources[\s\S]*$/im, "")
    .replace(/\[(\d+)\]/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!body) return article.excerpt;
  const parts = body.match(/[^.!?]+[.!?]+/g) || [body];
  const summary = parts
    .slice(0, maxSentences)
    .map((s) => s.trim())
    .join(" ")
    .trim();
  return summary || article.excerpt;
}
