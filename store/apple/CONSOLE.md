# App Store Connect: Paisley

- Bundle ID `com.minormending.paisley`, SKU `paisley`, primary language English (U.S.). The Apple ID is `app` in `appstore.json`.
- iPhone only. iPad support can be added later but not taken away again.
- Tool: `~/projects/appstore-publish` (its README has the commands). Key and settings live in `~/.app-store-signing/`, never in the repo.
- This folder is not called `ios` because `.gitignore` hides that name.
- `app.config.js` adds `ios.config.js` only when `APP_PLATFORM=ios`, so the Android app and its update runtime stay as shipped.

## App Privacy (browser only)

**Data Not Collected.** True only because the iPhone app never goes online: `ios.config.js` turns Expo's update service off.

## Kids Category

- Age band 6-8 (`rating.kidsAgeBand` in `appstore.json`). Apple reserves words such as "for kids" in the store text for this category (Guideline 2.3.8).
- Guideline 1.3: no device information or personal information to anybody, no links out or purchases outside a parental gate. Expo's update check sends a random install ID, so it is off, and there are no over-the-air fixes on iPhone: a fix is a new build number and a new review.
- Apple says an app must go on following these rules even if it leaves the category later.
- A future Studio unlock: purchases are allowed behind the grown-up question; analytics and ads are not.
- The store pictures come from `make-shots.py`; `screens` in `appstore.json` lists every state in `app/src/dev/fixtures.ts` that is photographed for checking.

## Checked

2026-12-31, version 1.0.0 (1), iOS Simulator only (no iPhone of ours is new enough):

- All 66 screens in English, Spanish, Portuguese and Hindi on an iPhone 17e; the store pictures on a 17 Pro Max; twelve main screens on an iPad (A16), where the iPhone app runs in a short window; the main screens at the largest text size.
- Played from a clean install with the normal build: skin color, polish, pattern, sticker, all henna parts, Let it dry with the notification question, the darkening previews, save a picture, a wrong and a right answer to the grown-up question, the share sheet with Save Image, Studio drawing, mirror, stamp, undo, both ways of switching hands, grown-up settings. A saved design was still there after a restart.
- Network: no connection was open in about a minute of playing, and updates are off in the build.
- Type check. The Android app config is unchanged.
- Not tested: a real iPhone, the reminder arriving after two days, VoiceOver by ear.

Found and fixed for the iPhone: tops of large letters and Hindi vowel signs cut off, the stripes pattern drawn as broken blocks, clock unreadable on the grown-up question, layout falling apart at large text sizes, long Portuguese words running out of their buttons, the reminder switch too high.

## Sent

- 2027-01-01, 12:39 AM: App Privacy published, then 1.0.0 (1) sent to App Review with the Kids Category (6-8). It goes live by itself once approved. State right after: waiting for review.
- 2027-01-01, 11:31 AM: rejected by an automated message. Not a fault in the app: Apple asks four questions of this Kids Category app about analytics, ads, sharing and data collection (Guideline 1.3), and wants the answers as a reply in App Store Connect. No new build needed. The reply is `reply-2027-01-01.txt`, checked against the submitted 1.0.0 (1) file: no analytics or ad code, updates off, no push entitlement, no call to the device-ID or push-token functions that Expo's libraries contain. The same answers are now in `review-notes.txt` for the next version.
- 2027-01-01, 12:58 PM: the reply was posted in App Store Connect. The submission still said "Unresolved Issues" right after; Apple answers there.
