# Company Content Template

How to prepare content for the subsidiary companies shown on the Alliance Group website.

## How it works

- The site has **one page**. It has no separate page for each company.
- Each company appears as a full-screen panel in the **"Our Companies"** section of the homepage, and in the footer company list.
- The **"Visit website"** button sends visitors to the company's own external website.
- All content lives in one file: `src/data/content.ts` (the `companies` array). There is no CMS. Updating it means editing that file. No other code changes are needed.

> **Important:** on desktop, each company panel is fixed to exactly one screen height. Text that is too long gets **cut off**, not moved down. Stay within the lengths below.

---

## 1. Fields for one company

Every field is **required**.

| Field | What it is | Where it appears | Length / rules |
|---|---|---|---|
| `id` | Unique ID (slug) | Page anchor (`/#student-alliance`) | lowercase, letters/numbers/hyphens only, e.g. `nexcore-institute` |
| `name` | Company name | Large heading, footer list | **20 characters max** (longer wraps to 2 lines and may get cut off) |
| `logo` | Company logo | Large, centred in the white box on the right of the panel | Path to a file in `public/logo/`, e.g. `/logo/student_alliance.png`. See Section 3 |
| `taglinePrefix` | First part of the tagline | Line under the name | 3–5 words. **Must end with a space** |
| `taglineAccent` | Last word of the tagline | Same line, in italic and the company colour | **1 word** |
| `description` | Short company summary | Paragraph under the tagline | **150–220 characters** (about 25–35 words). Plain text, no formatting |
| `url` | Company website | "Visit website" button, footer link | Full address starting with `https://` |
| `accentVar` | Company colour | Tagline word, bullets, button, footer dot | One of the 4 colours below |

**Allowed colours** (pick one per company, each company should use a different one):

| Choose | Value to use | Colour |
|---|---|---|
| Orange | `var(--color-orange)` | #F28C28 |
| Blue | `var(--color-blue)` | #1E6FD9 |
| Green | `var(--color-green)` | #3BA55D |
| Navy | `var(--color-navy)` | #0B1F3A |

> Developers: the type also has `tintVar` and `accentHex`. The page does not use them, but they are still required. Copy the pair that matches the chosen colour from an existing entry.

---

## 2. Panel layout

Each company panel shows, top to bottom:

```
LEFT COLUMN                                   RIGHT COLUMN
┌──────────────────────────────┐   ┌──────────────────────────┐
│                              │   │                          │
│ Company Name                 │   │                          │
│ Tagline prefix  *accent*     │   │         [ LOGO ]         │
│ Description paragraph…       │   │                          │
│                              │   └──────────────────────────┘
│ ( Visit website ↗ )          │
└──────────────────────────────┘
```

- Companies appear in the order they are listed.
- **Nothing is hidden when empty.** An empty field leaves a blank gap, so fill in every field.

---

## 3. Logo requirements

Companies have no photos. The logo is the only image on each panel.

| Item | Requirement |
|---|---|
| Format | **SVG** (best), or **PNG with a transparent background**. **PDF does not work** on websites |
| Size | Shown up to about **400 px wide** on desktop. For PNG, supply at least **800 px wide** so it stays sharp on high-resolution screens |
| Cropping | Crop tight to the logo, with no empty margins. Extra space makes the logo look smaller |
| Background | Shown on a white box, so a white background is acceptable but transparent is preferred |
| Location | `public/logo/`, referenced as `/logo/<file>` |

---

## 4. Shared text (set once, not per company)

These are in `src/data/content.ts`. Check them if the number of companies or the company names change:

| Field | Current value | Note |
|---|---|---|
| `companiesSection.eyebrow` | Our Companies | |
| `companiesSection.title` | Four specialised ventures | Update if the count changes |
| `companiesSection.subtitle` | Each Alliance Group company operates… | |
| `companiesSection.visitLabel` | Visit website | Button text |
| `hero.marqueeRow2` | "FOUR VENTURES ONE VISION" | Update if the count changes |
| `journey.items` | Milestones mention company names | Update if a company is renamed |

**Check the company names.** The site currently uses **"Nexcore"** (lowercase c) and **"Student Alliance"** (no "LLP"). Confirm the exact official spelling before submitting.

---

## 5. SEO

- The site has **one** title and description for the whole page (`meta.title`, `meta.description`). Individual companies have **no** SEO fields.
- The site has **no** social share (OG) image yet.
- Company SEO is handled by each company's own website (the `url` field).

---

## 6. Fill-in template

Copy this block once for each company.

```
COMPANY: ______________________

id:             ______________________   (e.g. nexcore-alliance)
name:           ______________________   (max 20 chars)
taglinePrefix:  ______________________   (3–5 words, ends with a space)
taglineAccent:  __________               (1 word)
description:    ____________________________________________________
                ____________________________________________________
                                         (150–220 chars)
logo file:      ______________________.svg/.png  (transparent, cropped tight, ≥ 800px wide)
url:            https://______________________
colour:         [ ] Orange  [ ] Blue  [ ] Green  [ ] Navy
```

### Example (current entry)

```ts
{
  id: "nexcore-institute",
  name: "Nexcore Institute",
  logo: "/logo/nexcore_institute.png",
  taglinePrefix: "Degrees for a tech-driven ",
  taglineAccent: "future",
  description:
    "Nexcore Institute of Technology in Kurla West, Mumbai offers degree programs in AI & Data Science and Multimedia & Animation, built on practical, industry-led learning.",
  url: "https://nexcoreinstitute.org",
  accentVar: "var(--color-orange)",
  tintVar: "var(--color-orange-tint)",
  accentHex: "#F28C28",
}
```

---

## Checklist before submitting

- [ ] All 4 companies have every field filled in
- [ ] Names are spelled officially and are 20 characters or fewer
- [ ] `taglinePrefix` ends with a space, and `taglineAccent` is one word
- [ ] Descriptions are 150–220 characters
- [ ] Each company uses a different colour
- [ ] Logos are SVG or transparent PNG (≥ 800px wide), cropped tight
- [ ] URLs start with `https://` and open correctly
