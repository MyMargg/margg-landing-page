# SEO playbook for margg.in

Rankings are earned, not tricked. Google ranks pages by relevance to the query, quality, and how much the rest of
the web trusts the site. Every "trick" that games one of those (hidden text, keyword stuffing, bought links, fake
reviews, cloaking, fake ratings in structured data) gets penalised, sometimes permanently. Top sites win by doing
the basics perfectly and earning authority. Expect: the brand query ("margg") at #1 within days of indexing;
long-tail queries in weeks; competitive queries ("coding course", "LMS India") over months, driven by links.

## Already in the site (technical and on-page)
- Server-rendered HTML: crawlers get the full page without running JavaScript. One `<h1>`, semantic sections, alt text.
- Per-page `<title>` and description (home and each course page), canonical URLs, `hreflang` en-IN + x-default.
- Structured data: Organization/EducationalOrganization, WebSite, SoftwareApplication, ItemList of features,
  FAQPage (from the visible FAQ section), and Course + FAQPage on each course page. No fabricated ratings.
- Keyword landing pages (`/frontend-development-course`, `/backend-development-course`, `/ui-ux-course`,
  `/data-analysis-course`), now linked from every page's footer (they were orphaned before).
- `robots.txt`, `sitemap.xml` with lastmod, a 1200×630 share image, fast first paint (3D and analytics load later),
  WCAG 2.2 AA, no layout shift from the intro (crawlers and Lighthouse never see it).

## Week 1 (an hour of work, biggest effect)
1. Google Search Console: add the domain property, verify with the TXT record in **Cloudflare** DNS (that's where
   margg.in's DNS lives), submit `https://margg.in/sitemap.xml`, and use URL Inspection → Request indexing on `/`
   and each course page.
2. Bing Webmaster Tools: import from Search Console (Bing also feeds ChatGPT search and DuckDuckGo).
3. One canonical host: pick `margg.in` and 301-redirect `www.margg.in` to it (set in Vercel → Domains).
4. Google Business Profile for MARGG (Bangalore and Tirupati), same name, phone and site as the footer.
   This drives the knowledge panel for brand searches.
5. Link margg.in from every official profile: YouTube, Instagram, X, LinkedIn company page, Discord.

## Content that ranks (months 1–3)
Search intent first: one page per question a student actually types, with real, specific content.
- Roadmap guides: `/roadmaps/full-stack-developer`, `/roadmaps/data-analyst`, … (what to learn, in what order,
  how long, projects). These match "X roadmap" queries, which have high volume and fit MARGG exactly.
- Comparison and how-to pages: "how to prepare for a campus placement interview", "DSA practice for beginners",
  "mock interview practice online".
- Each page links to the matching course page and to the student beta; each course page links back.
- Refresh pages when the product changes; keep `lastmod` in the sitemap honest.

## Authority (the part top sites invest in most)
- Partner colleges: ask each to link margg.in from their placement-cell or partners page (.ac.in/.edu.in links carry
  strong trust in India). This is the single most valuable link source.
- Tutors: a public profile or a "teaching on MARGG" mention on their own sites and LinkedIn.
- Launches and press: Product Hunt, YourStory, Inc42, LinkedIn posts from founders; student communities (GDG, college
  tech clubs) with genuinely useful roadmap guides.
- YouTube: short walkthroughs (MARK interviews, roadmaps) linking to the site; video results show for many queries.
- Genuine reviews on Google Business Profile from real students (never incentivised or written by the team).

## Measure
Search Console (queries, impressions, click-through, indexing errors), PageSpeed Insights / Core Web Vitals report,
and PostHog `landing_cta_clicked` for what search visitors do next. Review monthly; double down on pages that rise.

## Never
Bought or exchanged links, link networks, keyword stuffing, hidden or tiny text, content written only for bots,
doorway pages, cloaking, fake reviews or ratings in structured data, scraped content. Each one risks a manual
penalty that removes the site from results.
