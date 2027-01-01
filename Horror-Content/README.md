# HORROR CONTENT VAULT

**Purpose:** A centralized research database for collecting, documenting, fact-checking, and transforming urban legends from different countries into horror storytelling content.

This vault is the long-term knowledge base for horror content production. The goal is not simply to generate more stories — it is to build a continuously improving content library that learns from research, revisions, audience reactions, and production experience.

**Research first. Verify claims. Preserve cultural context. Create compelling stories. Learn from every published video.**

---

## Rules for AI Agents

Before creating, researching, or generating content:

1. Read this README.
2. Check existing legend entries to avoid duplicate research.
3. Read previous approved scripts to understand the storytelling style.
4. Check the Research folder for previous findings.
5. Check Performance and Audience-Feedback for lessons from published content.
6. Follow the templates when creating new files.

### Research Rules

- Research the original country and cultural background.
- Identify the earliest known source when possible.
- Distinguish documented history from folklore and rumors.
- Never present fictional stories as verified real events.
- Collect multiple independent sources whenever possible.
- Record the source URL and publication date.
- Preserve regional variations of the same legend.
- Do not fabricate historical events, quotations, or eyewitness accounts.

### Duplicate Prevention

Before adding a legend:

- Search by legend name.
- Search alternative names and spellings.
- Search by country.
- Check if another country has a similar version.
- Update an existing entry when appropriate instead of creating unnecessary duplicates.

Some legends are shared across borders (e.g. the Black Volga, the vanishing hitchhiker cycle). Document one entry per country with **Obsidian links to the related versions** — shared traditions are not independent origins.

### Content Creation Rules

- Prioritize strong hooks.
- Build suspense gradually.
- Avoid repetitive storytelling structures.
- Use natural narration.
- Keep the story understandable without visual context.
- Do not sacrifice factual accuracy for dramatic storytelling.
- Clearly label fictional adaptations.

### Learning From Revisions

Whenever the user requests a revision:

1. Compare the original output with the requested revision.
2. Identify what was wrong.
3. Identify what the user preferred.
4. Determine whether the feedback represents a recurring preference.
5. Update the relevant research, style, or production notes.
6. Avoid repeating the same mistake in future generations.

Do not assume a one-time revision is a permanent preference.

---

## Vault Maintenance Rules

1. Never overwrite an approved script without preserving its previous version.
2. Never delete research sources simply because a script is rejected.
3. Keep original folklore separate from creative adaptations.
4. Use consistent filenames: `[Country]-[Legend-Name].md` (dashes, no spaces).
   - Examples: `Philippines-White-Lady.md`, `Japan-Kuchisake-Onna.md`, `Mexico-La-Llorona.md`, `Nigeria-Madam-Koi-Koi.md`
5. Link related legends using Obsidian links.
6. Keep source references attached to the research entry.
7. Update existing notes instead of creating duplicate files.
8. Record significant changes in the relevant note.
9. Never mark research as fact-checked without checking the actual claims.
10. Treat user feedback as valuable information for improving future content.

## AI Agent Workflow

```text
START
  |
  v
Read README.md
  |
  v
Check Existing Legends
  |
  v
Research the Legend
  |
  v
Collect and Evaluate Sources
  |
  v
Fact-Check Claims
  |
  v
Save Research File
  |
  v
Create Script
  |
  v
User Reviews Script
  |
  +---- Revision Required?
  |          |
  |          v
  |     Analyze Feedback
  |          |
  |          v
  |     Update Relevant Notes
  |          |
  |          v
  |     Revise Script
  |
  v
User Approves
  |
  v
Production
  |
  v
Publish
  |
  v
Collect Analytics
  |
  v
Update Performance Notes
  |
  v
END
```

---

## Folder Map

```text
Horror-Content/
├── README.md                  <- this file (agent rules)
├── Urban-Legends/             <- one entry file per legend, by continent/country
│   ├── Asia/                  Philippines, Japan, South-Korea, China, Other-Countries
│   ├── Europe/                England, Ireland, France, Germany, Other-Countries
│   ├── North-America/  ├── Caribbean/  ├── South-America/  ├── Africa/  └── Oceania/
├── Research/                  Unverified-Stories, Historical-Origins, Cultural-Beliefs,
│                              Reported-Encounters, Fact-Checking
├── Source-Links/              Academic-Sources, News-Articles, Books-and-Archives, Websites
├── Scripts/                   Drafts, In-Review, Approved, Rejected
├── Production/                Visual-Prompts, Voiceovers, Sound-Effects, Thumbnails
├── Published/                 TikTok, Facebook-Reels, YouTube-Shorts, Instagram-Reels
├── Performance/               Analytics, Audience-Feedback, Content-Experiments
└── Templates/                 Legend-Research, Script, Source, Content-Performance
```

## Initial Collection

40 legend stub entries (one per row below) were created on 2026-12-30 from the initial list. **They are stubs, not research**: each file has basic information and a short orientation summary, with `Research Status: Not Started` and no sources collected yet. This is an initial collection, not a fully verified research database.

| # | Country | Legend | Entry |
|---|---|---|---|
| 01 | Philippines | White Lady of Balete Drive | `Asia/Philippines/Philippines-White-Lady-of-Balete-Drive.md` |
| 02 | Japan | Kuchisake-onna | `Asia/Japan/Japan-Kuchisake-onna.md` |
| 03 | South Korea | Cheonyeo Gwisin | `Asia/South-Korea/South-Korea-Cheonyeo-Gwisin.md` |
| 04 | Thailand | Krasue | `Asia/Other-Countries/Thailand-Krasue.md` |
| 05 | Malaysia | Pontianak | `Asia/Other-Countries/Malaysia-Pontianak.md` |
| 06 | Indonesia | Pocong | `Asia/Other-Countries/Indonesia-Pocong.md` |
| 07 | Singapore | Old Changi Hospital | `Asia/Other-Countries/Singapore-Old-Changi-Hospital.md` |
| 08 | China | Jiangshi | `Asia/China/China-Jiangshi.md` |
| 09 | India | Nale Ba | `Asia/Other-Countries/India-Nale-Ba.md` |
| 10 | Bangladesh | Nishi | `Asia/Other-Countries/Bangladesh-Nishi.md` |
| 11 | Pakistan | Churail | `Asia/Other-Countries/Pakistan-Churail.md` |
| 12 | Nepal | Yeti | `Asia/Other-Countries/Nepal-Yeti.md` |
| 13 | England | Black Shuck | `Europe/England/England-Black-Shuck.md` |
| 14 | Ireland | Banshee | `Europe/Ireland/Ireland-Banshee.md` |
| 15 | France | La Dame Blanche | `Europe/France/France-La-Dame-Blanche.md` |
| 16 | Germany | Black Volga | `Europe/Germany/Germany-Black-Volga.md` |
| 17 | Sweden | Silverpilen | `Europe/Other-Countries/Sweden-Silverpilen.md` |
| 18 | Norway | Draugen | `Europe/Other-Countries/Norway-Draugen.md` |
| 19 | Iceland | Huldufólk | `Europe/Other-Countries/Iceland-Huldufolk.md` |
| 20 | Romania | Vanishing Hitchhiker | `Europe/Other-Countries/Romania-Vanishing-Hitchhiker.md` |
| 21 | Italy | Azzurrina | `Europe/Other-Countries/Italy-Azzurrina.md` |
| 22 | Spain | El Sacamantecas | `Europe/Other-Countries/Spain-El-Sacamantecas.md` |
| 23 | Portugal | Moura Encantada | `Europe/Other-Countries/Portugal-Moura-Encantada.md` |
| 24 | Poland | Black Volga | `Europe/Other-Countries/Poland-Black-Volga.md` |
| 25 | Czech Republic | Houska Castle | `Europe/Other-Countries/Czech-Republic-Houska-Castle.md` |
| 26 | United States | Hookman | `North-America/United-States-Hookman.md` |
| 27 | Canada | Phantom Hitchhiker | `North-America/Canada-Phantom-Hitchhiker.md` |
| 28 | Mexico | La Llorona | `North-America/Mexico-La-Llorona.md` |
| 29 | Guatemala | El Cadejo | `North-America/Guatemala-El-Cadejo.md` |
| 30 | El Salvador | La Carreta Chillona | `North-America/El-Salvador-La-Carreta-Chillona.md` |
| 31 | Costa Rica | La Segua | `North-America/Costa-Rica-La-Segua.md` |
| 32 | Dominican Republic | La Ciguapa | `Caribbean/Dominican-Republic-La-Ciguapa.md` |
| 33 | Haiti | Soucouyant | `Caribbean/Haiti-Soucouyant.md` |
| 34 | Jamaica | Rolling Calf | `Caribbean/Jamaica-Rolling-Calf.md` |
| 35 | Brazil | Loira do Banheiro | `South-America/Brazil-Loira-do-Banheiro.md` |
| 36 | Argentina | Luz Mala | `South-America/Argentina-Luz-Mala.md` |
| 37 | Chile | El Trauco | `South-America/Chile-El-Trauco.md` |
| 38 | Peru | Casa Matusita | `South-America/Peru-Casa-Matusita.md` |
| 39 | Venezuela | El Silbón | `South-America/Venezuela-El-Silbon.md` |
| 40 | Nigeria | Madam Koi Koi | `Africa/Nigeria-Madam-Koi-Koi.md` |

## Relationship to Existing Production

- **Project Zero** (English survival-horror monster episodes: Slender Man, Black Lady, Grim Reaper, Minotaur) lives in `Skill/project-zero/` — a separate series with its own saved monster catalog. Vault legends about similar figures (e.g. Philippines White Lady vs. the Project Zero White Lady variant) are documented here as folklore entries; link across, don't duplicate research.
- **Pending uploads** are tracked in `brain/pending-uploads.json` (the studio source of truth for what still needs posting, with the 22:00 posting window and snooze rules).
- **Published videos** from this vault go under `Published/` per platform, with performance reports in `Performance/` using `Templates/Content-Performance-Template.md`.
