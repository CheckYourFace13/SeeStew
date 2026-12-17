/**
 * Curated Forgotten History hub. Future full articles can fill a small
 * number of extra slots; the cap stops the page from growing without limit.
 */

export const FORGOTTEN_HISTORY_MAX = 42;

export const FORGOTTEN_HISTORY_INTRO = `Survey courses keep a short list of American events and leave the rest in the archives. This hub collects SeeStew stories that sit outside that list: court fights, spy plots, labor wars, experiments on people who were not told the truth, and disasters that changed a city or a statute without becoming a national holiday.

Most of these episodes left trials, hearings, military reports, or long newspaper runs. They slipped out of general memory because a louder event nearby took the headline. A coup against Wilmington's elected government, a Pentagon memo about staging attacks on Americans, and the Osage murders under a guardianship system are not the same kind of history. They share a page because each one is documented and still easy to miss.

Stories are grouped by era, from colonial settlements through the late twentieth century. Disasters appear when the paperwork is the point, as with the Triangle fire and the Black Tom explosion. They do not crowd out scandals, campaigns, and discoveries. Benedict Arnold's price for West Point and the Tuskegee syphilis study sit beside those fires for the same reason: the article ends with named sources a reader can check.

A later full-length story joins this page only when it already has an event year or historical era, at least three named sources, and a full article rather than a Quick Read. The curated list stays. Only a limited number of newer stories are added, so the hub does not copy the whole archive. Forgotten American Disasters remains the narrower disaster index.`;

export type ForgottenHistoryEntry = {
  slug: string;
  hook: string;
};

/** Hand-written hooks for stories already on the site. Order is the curated order. */
export const FORGOTTEN_HISTORY_ENTRIES: ForgottenHistoryEntry[] = [
  {
    slug: "salem-witch-trials-1692",
    hook: "In 1692 the Court of Oyer and Terminer in Salem turned neighbor accusations into hanging sentences, and Giles Corey was pressed to death for refusing to plead.",
  },
  {
    slug: "lost-colony-roanoke",
    hook: "John White returned to Roanoke in 1590 and found the 1587 colonists gone, with CROATOAN carved on a post and no agreed explanation in the surviving reports.",
  },
  {
    slug: "gaspee-affair-1772",
    hook: "On June 9, 1772, Rhode Island men burned the grounded customs schooner HMS Gaspee, and a royal commission of inquiry never produced a conviction.",
  },
  {
    slug: "boston-massacre-1770",
    hook: "On March 5, 1770, British soldiers fired on a crowd on King Street. Five colonists died, and the soldiers were tried in a Boston court rather than shipped away unheard.",
  },
  {
    slug: "benedict-arnold-west-point-1780",
    hook: "In 1780 Arnold agreed to hand West Point to the British. Major John Andre was caught with the papers, and Arnold escaped to a British ship.",
  },
  {
    slug: "newburgh-conspiracy-1783",
    hook: "In March 1783, unpaid Continental officers at Newburgh talked of refusing orders. Washington's address to them, and the news of pay legislation, broke the moment.",
  },
  {
    slug: "shays-rebellion-1786",
    hook: "In 1786 and 1787, indebted Massachusetts farmers shut courts and marched on the Springfield arsenal, a crisis elites later cited while arguing for a stronger federal government.",
  },
  {
    slug: "amistad-revolt-1839",
    hook: "In 1839, captive Africans led by Sengbe Pieh seized the schooner Amistad. The Supreme Court ruled in 1841 that they had been illegally enslaved and were free.",
  },
  {
    slug: "donner-party-1846",
    hook: "The Donner Party took the Hastings Cutoff in 1846, lost time, and was snowbound in the Sierra Nevada. Rescue parties brought out survivors the next spring. The records also document cannibalism in camp.",
  },
  {
    slug: "dred-scott-decision-1857",
    hook: "In 1857 the Supreme Court held that Dred Scott was not a citizen and that Congress could not ban slavery in the territories, a ruling Republicans attacked through the 1860 election.",
  },
  {
    slug: "sand-creek-massacre-1864",
    hook: "On November 29, 1864, Colonel John Chivington's Colorado volunteers attacked a Cheyenne and Arapaho camp at Sand Creek. Later Army and congressional inquiries condemned the killing.",
  },
  {
    slug: "haymarket-affair-1886",
    hook: "A bomb at Chicago's Haymarket on May 4, 1886, killed policemen and led to a trial that hanged four labor activists. Illinois later pardoned three surviving defendants.",
  },
  {
    slug: "wounded-knee-massacre-1890",
    hook: "On December 29, 1890, the 7th Cavalry opened fire while disarming Lakota people at Wounded Knee Creek. Estimates of the dead run above 250, including women and children.",
  },
  {
    slug: "homestead-strike-1892",
    hook: "In July 1892, Pinkerton agents fought locked-out workers at Carnegie Steel's Homestead mill. The state militia then reopened the works for the company.",
  },
  {
    slug: "wilmington-coup-1898",
    hook: "In November 1898 a white supremacist mob in Wilmington, North Carolina, overthrew the elected city government, burned a Black newspaper office, and killed Black residents.",
  },
  {
    slug: "poison-squad-wiley",
    hook: "Harvey Wiley's 1902 'Poison Squad' fed young men measured doses of preservatives so the Department of Agriculture could document what borax and similar additives did to the body.",
  },
  {
    slug: "triangle-shirtwaist-fire-1911",
    hook: "On March 25, 1911, fire at the Triangle Waist Company killed 146 workers, many of them young immigrant women, after locked doors and a failed fire escape trapped them.",
  },
  {
    slug: "titanic-us-senate-hearings-1912",
    hook: "Days after Titanic sank, a U.S. Senate subcommittee put survivors and White Star officials under oath in New York and Washington and built a public record of the lifeboat failure.",
  },
  {
    slug: "black-tom-explosion-1916",
    hook: "On July 30, 1916, munitions on Black Tom Island in New York Harbor exploded. Investigators later tied the blast to German sabotage, and the claims case ran for decades.",
  },
  {
    slug: "teapot-dome-scandal-1920s",
    hook: "Interior Secretary Albert Fall secretly leased Navy oil reserves at Teapot Dome and Elk Hills. He became the first cabinet officer sent to prison for a crime committed in office.",
  },
  {
    slug: "osage-murders-reign-of-terror",
    hook: "In the 1920s, members of the Osage Nation who held oil headrights were murdered while court-appointed guardians controlled their money. The FBI's investigation ended in murder convictions.",
  },
  {
    slug: "tulsa-race-massacre-1921",
    hook: "On May 31 and June 1, 1921, white mobs burned Tulsa's Greenwood district, killed Black residents, and left thousands homeless. Official records minimized the toll for decades.",
  },
  {
    slug: "bonus-army-1932",
    hook: "In the summer of 1932, World War I veterans camped in Washington to demand early payment of service bonuses. On July 28, Army troops under Douglas MacArthur drove the camps out.",
  },
  {
    slug: "japanese-american-incarceration-wwii",
    hook: "Executive Order 9066, signed February 19, 1942, authorized the forced removal of Japanese Americans from the West Coast into War Relocation Authority camps.",
  },
  {
    slug: "operation-pastorius-1942",
    hook: "In June 1942, German saboteurs landed by U-boat on Long Island and in Florida. The FBI arrested them after one man, George Dasch, turned himself in.",
  },
  {
    slug: "japanese-balloon-bomb-oregon-1945",
    hook: "Japan launched paper balloon bombs across the Pacific. On May 5, 1945, one killed six people near Bly, Oregon, the only deaths from enemy action in the continental United States during the war.",
  },
  {
    slug: "tuskegee-syphilis-study",
    hook: "From 1932 to 1972 the Public Health Service watched untreated syphilis in Black men in Macon County, Alabama, and did not offer penicillin after it became the standard cure.",
  },
  {
    slug: "project-mkultra",
    hook: "The CIA's MKUltra program, exposed in the 1970s, funded drug and behavior experiments on people who often had not consented. Many of the project files were destroyed in 1973.",
  },
  {
    slug: "operation-northwoods-1962",
    hook: "In 1962 the Joint Chiefs sent the White House a plan, Operation Northwoods, for staged attacks that could be blamed on Cuba. President Kennedy did not approve it.",
  },
  {
    slug: "pentagon-papers-1971",
    hook: "In 1971 the New York Times began publishing the Pentagon's secret history of Vietnam decision-making. The Supreme Court refused the Nixon administration's request to stop the presses.",
  },
  {
    slug: "love-canal-1978",
    hook: "In the late 1970s, families in Love Canal, Niagara Falls, learned their neighborhood sat on a buried chemical dump. New York and the federal government evacuated homes and the episode drove Superfund.",
  },
  {
    slug: "iran-contra-affair",
    hook: "In the mid-1980s, National Security Council staff sold arms to Iran and diverted proceeds to Contra forces in Nicaragua, despite a law that barred that aid. Congress and a special prosecutor documented the scheme.",
  },
];

export function forgottenHistoryHooks(): Record<string, string> {
  return Object.fromEntries(FORGOTTEN_HISTORY_ENTRIES.map((e) => [e.slug, e.hook]));
}
