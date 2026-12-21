# Analytics Setup & Private Dashboard Guide (Free GA4)

FreeTextToSpeech Web uses the **free standard tier of Google Analytics 4** with strict opt-in consent in [src/utils/analytics.ts](./src/utils/analytics.ts).

- When `VITE_GA_MEASUREMENT_ID` is **not** configured, analytics is completely disabled and `gtag.js` never loads.
- Never insert a fake Measurement ID.

## 1. Create the GA4 Property & Stream

1. Open [Google Analytics](https://analytics.google.com/) and sign in.
2. Click **Admin → Create → Property**, name it `FreeTextToSpeech Web`, and finish setup (standard free tier).
3. Under **Data Streams**, create a **Web** stream for `https://saikumartalari1919.github.io/Free-Website/`.
4. Copy the real **Measurement ID** (`G-XXXXXXXXXX`).
5. Under **Data Settings → Data Collection**, keep Google Signals and ad personalization **off**.

## 2. Connect to GitHub Pages

1. In GitHub: `SaikumarTalari1919/Free-Website` → **Settings → Secrets and variables → Actions → Variables**.
2. Create variable `VITE_GA_MEASUREMENT_ID` with your real `G-XXXXXXXXXX`.
3. Re-run the **Deploy FREE Website to GitHub Pages** workflow (already wired in `.github/workflows/deploy.yml`).
4. Verify live events in **GA4 → Reports → Realtime** and **Admin → DebugView** after clicking **Allow stats** on the live site (note: `localhost`, `127.0.0.1`, dev builds, and automated `navigator.webdriver` sessions are intentionally excluded).

## 3. Complete Event Taxonomy

| Group | Event | Notes |
| --- | --- | --- |
| General | `page_view`, `studio_opened`, `demo_played`, `github_clicked`, `documentation_opened`, `feedback_clicked` | `page_view` fired explicitly per SPA route; `send_page_view: false` on config |
| Instant Voice | `instant_voice_started`, `instant_voice_completed`, `instant_voice_failed` | Fires only from real `speechSynthesis` events |
| AI Voice | `ai_studio_opened`, `model_download_started`, `model_download_completed`, `model_download_failed`, `model_cache_used`, `ai_generation_started`, `ai_generation_completed`, `ai_generation_failed`, `paragraph_generated`, `full_script_generated`, `audio_export_initiated` | Never counts homepage demo previews |
| Desktop | `desktop_download_clicked`, `portable_download_clicked`, `desktop_demo_played` | Tracks clicks only — never reported as completed installs |
| PWA | `install_prompt_shown`, `pwa_installed`, `standalone_app_opened`, `offline_mode_used` | Deduplicated per session |

**Allowed coarse parameters only:** `page_path`, `voice_mode`, `device_category`, `os_family`, `inference_engine`, `model_precision`, `generation_duration_range`, `input_length_range`, `audio_duration_range`, `outcome`, `failure_category`, `format`, `source_location`.

**Strictly excluded:** User scripts, generated audio, names, emails, raw error messages, and device fingerprints.

## 4. Private Adoption Dashboard Blueprint (GA4 Explorations / Looker Studio Free)

Keep the dashboard **private** (do not expose private analytics credentials or private report links to public site visitors).

Create a GA4 **Exploration** (or connect the GA4 connector in free [Looker Studio](https://lookerstudio.google.com/)) with selectable date ranges (**Today / Last 7 days / Last 30 days / Last 90 days / All available history**) and these widgets:

1. **Top KPIs:** `Total users`, `Active users`, `New vs returning users`, `ai_generation_completed` + `instant_voice_completed` (unique users & event counts), `audio_export_initiated`, `desktop_download_clicked`, `portable_download_clicked`, `pwa_installed`.
2. **Calculated Metrics (Looker Studio):**
   - *Generation Success Rate:* `ai_generation_completed / (ai_generation_completed + ai_generation_failed)`
   - *Average Generations per Generating User:* `COUNT(ai_generation_completed) / UNIQUE_USERS(ai_generation_completed)`
   - *Visitor-to-Generator Conversion Rate:* `UNIQUE_USERS(instant_voice_completed OR ai_generation_completed) / Total users`
3. **Breakdowns & Charts:**
   - Time series: daily/weekly growth of visitors, Instant Voice users, and Kokoro AI users
   - Bar/Pie: `Device category` (mobile vs desktop vs tablet) and `Operating system`
   - Acquisition table: `Session default channel group` & `Session source / medium` (Product Hunt, GitHub, Organic Search)
   - Retention cohort: Returning generation users (`Cohort exploration` filtered on `*_completed`)

## 5. Google Search Console Setup

1. Open [Google Search Console](https://search.google.com/search-console/).
2. Add a **URL prefix** property: `https://saikumartalari1919.github.io/Free-Website/`.
3. Verify ownership via **HTML file upload** (drop into `public/`) or **HTML tag** in `index.html`.
4. Submit sitemap: `https://saikumartalari1919.github.io/Free-Website/sitemap.xml`.
