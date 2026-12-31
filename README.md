<p align="center"><img src="docs/icon.png" width="120" alt="MHUR Tracker icon"></p>

<h1 align="center">My Hero Ultra Rumble Tracker</h1>

<p align="center">
Per-character career stats for My Hero Ultra Rumble on PC, filled in from your own results screen,<br>
plus <b>community stats</b> from everyone who uses it.
</p>

<p align="center">
<a href="../../releases/latest"><b>⬇ Download for Windows</b></a> · <a href="https://mhur-tracker.rumble-stats.workers.dev"><b>Community stats website</b></a> · <a href="https://discord.gg/9FhGVJVMa"><b>Join the Discord</b></a><br>
Free · No account · By NiKNaK and LFJ · Unofficial fan tool
</p>

> **Heads up: this app was vibecoded.** I (NiKNaK) didn't write any of the code by hand. I built the tracker by describing what I wanted to Claude (Anthropic's AI), testing every version in my own matches, and sending back screenshots and feedback until it worked the way I wanted. Since 1.6.0 it's made together with **LFJ**, who built the community version, the stats website and the new icon. More in [How it was made](#how-it-was-made).

## Contents

- [What's new in 1.7.1](#whats-new-in-171)
- [What's new in 1.7.0](#whats-new-in-170)
- [What it does](#what-it-does)
- [Download and install](#download-and-install)
- [Tutorial: your first match](#tutorial-your-first-match)
- [Community stats and sharing](#community-stats-and-sharing)
- [The tray and starting with Windows](#the-tray-and-starting-with-windows)
- [Builds](#builds)
- [How the screenshot reading works](#how-the-screenshot-reading-works)
- [What it tracks](#what-it-tracks)
- [Your data](#your-data)
- [Fair play and privacy](#fair-play-and-privacy)
- [Limitations](#limitations)
- [Troubleshooting](#troubleshooting)
- [How it was made](#how-it-was-made)
- [Building it yourself](#building-it-yourself)
- [Credits and license](#credits-and-license)
- [Older versions: what's new](#whats-new-in-162)

## What's new in 1.7.1

Made together with LFJ.

- **High-Speed GP Replenishment is read during matches.** Its icon looks almost the same as High-Speed HP Replenishment, Speedy Civilian Rescue and Divine Protection, so the tracker often couldn't confirm it and the match stayed on your PC. It now looks at the small picture inside the icon to tell the four apart.
- **Works better at any in-game brightness:** the tracker works out your brightness setting and corrects for it in menus and matches too, not just on the results screen.
- **Unranked fix:** Unranked matches could stay "Local only: unranked player queue not confirmed" even when everything else was right. The lobby is read more reliably now, and a rank badge seen by mistake no longer blocks the match. Thanks to SunnyDust for reporting it!
- **No more "In match" while you're in the menus:** the game's yellow settings pages and some character select screens could be mistaken for a match.
- **Skipped the results?** If you leave before the Rating tab, the tracker now saves your damage and K.O.s from the live counters. Champion shows as **N/A** and doesn't count toward your win rate, and the match stays on your PC. Use **Edit** to fill it in. If the numbers look off, it waits in the to-check list instead.
- **Seasons:** pick a season, or one patch of a season, in the Career section to see only those matches.
- **Season report:** a picture of your season with your most played character, wins, totals and best match, ready to copy or save.
- **How to use:** a short 5-step guide inside the app. New players see it the first time they open the tracker, and the button at the top opens it any time.
- **Windowed and black bars:** the tracker cuts off the window's title bar and any black bars before reading.
- **Smoother updates:** when the tracker is only sitting in the tray and the game is closed, a finished update installs by itself. If the internet isn't ready yet, it tries again after 10 minutes.
- **More than one copy on your PC?** The newest one is the one that starts with Windows. If you turned that off in the tracker or in Task Manager, it stays off.

**Updating:** like every update since 1.3.1, it installs by itself. Your stats, builds and portraits are kept.

## What's new in 1.7.0

Made together with LFJ, with live counter reading adapted from Kruel's live HUD tool.

- **Gameplay timeline:** during a match, the tracker now reads the damage, K.O. and K.O. assist counters on your screen. When you review a match, a graph shows how your damage and K.O.s climbed through the match, and every match in your history has a **Gameplay timeline** you can open.
- **Live HUD:** while you play, the Tracker tab shows your damage, K.O.s and K.O. assists as they happen.
- **K.O. assists** are now saved with your matches too.
- **Deaths and revives:** the tracker notices when you go down and when you get revived during a match. These are "observed" numbers: it only counts what it sees on screen.
- **Performance by phase:** each character's page shows your damage per minute early, mid and late in a match, your average match timeline and your average K.O. times. The Characters tab shows which of your characters do the most damage per minute in each phase.
- **New rankings:** your billboard on the Characters tab can now rank by observed deaths, deaths per match, revives, and early, mid or late damage per minute.
- **A backup for quick exits:** if you leave the Rating screen a bit early, the last confirmed live counters can back up your damage and K.O.s so the match can still be shared. Time survived, win or loss and recovery points still have to come from the Rating screen, and the panel picture is still needed.
- **Timelines on the website (on by default):** with sharing on, your shared matches also send their damage and K.O. timeline, per-minute numbers and observed deaths and revives, so the website can show per-minute character averages. Numbers only: no name, no time of day, no pictures. Turn it off with **Share damage and KO timelines, minute samples, observed deaths and revives** in Tracking settings.
- **More matches can be shared:** the picture of the BATTLE and SUPPORT panels now works when the game picture is slightly smaller than full widescreen (some borderless or windowed setups), and when the tracker has to correct your colors the same way the whole time. Thanks to SunnyDust for testing!
- **Reading fixes:** confetti is less likely to turn a digit into the wrong number, results it only half caught get another look, and a row it missed is never counted as 0.
- **Better bug reports:** the local log now notes why a panel picture couldn't be taken, and the size of your game picture.

**Updating:** like every update since 1.3.1, it installs by itself. Your stats, builds and portraits are kept.

## What it does

My Hero Ultra Rumble only shows your stats for one match at a time. This tracker keeps all of them, per character and battle style, so you can see things like:

- how many hours you've really played each character
- your win rate, KOs, damage and Teammates Recovered per match, plus your totals and bests
- your **average time survived** per match for each character
- which characters you're best on, on a billboard you can rank by any stat
- a share card with your stats for any character, ready to paste into Discord or Reddit
- **builds:** how each pair of special tunings really works out for you, like whether Bunny Hop + Hyper Regeneration keeps you alive longer than Acceleration + Revenge Strike
- **community stats:** how every character and build is doing for everyone, on the [stats website](https://mhur-tracker.rumble-stats.workers.dev)

You don't have to do anything: pick your character in the game, play, and stay on the results screen for a few seconds. The tracker picks up your character and build, reads your results and saves the match by itself.

## Download and install

1. Go to the [**Releases page**](../../releases/latest) and download **MHUR-Tracker-Setup-x.x.x.exe**.
2. Run it. Windows will probably show **"Windows protected your PC"**, because the app isn't code-signed (a signing certificate costs hundreds of dollars a year). Click **More info**, then **Run anyway**.
3. Follow the installer. It adds a **MHUR Tracker** shortcut to your desktop and Start menu.

**You need:**

- Windows 10 or 11 (64-bit)
- the **Steam** version of My Hero Ultra Rumble
- the game set to **English** (the reader looks for the English words on the screen)
- the game in **borderless** or **windowed** mode if true full screen shows up blank to the tracker

**Updating:** from 1.3.1 on, the tracker updates itself. It installs when you quit, or by itself when it's only sitting in the tray with the game closed (since 1.7.1). Your stats are kept, because they're saved in your AppData folder, not where the app is installed.

**The internet:** your own stats work without it. The tracker goes online to check for updates, to download the character and season lists, and to share your matches to the community website (if sharing is on). The installer is about 150 MB because it includes its own text-reading engine and the browser engine the app runs on.

## Tutorial: your first match

### 1. Open the tracker

After installing, the tracker opens by itself whenever you sign in to Windows and sits in the tray (the icons by the clock). Click its icon to open it. Tracking is on from the start: the **Game capture** box at the top of the Tracker tab says what it's doing. If it stays on "Looking for MHUR" while the game is open, open **Tracking settings**, click **Pick the game window** and choose **MHUR**. It remembers your choice. The **How to use** button at the top opens a short guide.

### 2. Pick your character in the game

Choose your character and special tunings in the game as usual. The tracker reads them from the character select screen, then double-checks them from your portrait and tuning icons in the corner of the screen once the match starts. The **Character** and **Special tunings** boxes at the top show what it picked up. You can still change your character by hand with **Change**.

### 3. Play, then stay on the Rating tab for a few seconds

When the match ends, stay on the **Rating** tab of the results screen (the one with the BATTLE and SUPPORT panels) for a few seconds. The tracker waits for the panels to stop moving, reads your stats and saves the match on its own. With sharing on, a fully confirmed match is also shared to the community website.

If you skip the Rating tab, the tracker saves your damage and K.O.s from the live counters instead (since 1.7.1). Champion shows as N/A and doesn't count toward your win rate, and the match isn't shared. You can fill it in with **Edit**.

![What the reader looks at on the results screen](docs/what-it-reads.png)

### 4. Check anything it wasn't sure about

The tracker only saves a match by itself when every number matches the points the game gives for it. If confetti or anything else stopped it from confirming a number, it doesn't guess. You get one Windows notification, the tracker's taskbar icon flashes, and the match waits in a **to check** list on the Tracker tab. Click **Check**, look over the **highlighted** numbers, fix anything that's off, and click **Save match**. Or click **Discard**.

<img src="docs/log.png" width="640" alt="The log window after reading a screenshot">

### Prefer F12?

Open **Tracking settings**, then **Import Steam or folder screenshots**, and click **Watch Steam screenshots**. Then press **F12** on the Rating tab at the end of each match, and the match opens filled in for you to check and save. You can also untick **Save automatically when the numbers check out** to have the tracker open every match for you to confirm.

> **Laptop tip:** on many laptops, F12 shares a key with something else (like END) and needs **Fn** held down. Press **Fn + F12**, turn on Fn lock (often **Fn + Esc**), or pick a different screenshot key in Steam under **Settings > In Game**.

### 5. Look at your stats

The **Career** section ranks your characters on a billboard. Use **Rank by** to sort by time played, average time survived, win rate, KOs, damage or Teammates Recovered. Use **Season** to see one season or one patch, and **Season report** to make a picture of it (since 1.7.1).

![Career billboard and character card](docs/career.png)

Click **Open full character page** for everything about one character: totals, averages, bests, your last 20 results, your builds and your 10 most recent matches (every match still counts in the stats). The mode buttons switch every number to All modes, Unranked, Ranked or Other.

![A character page](docs/character.png)

The **Characters** tab shows the whole roster, with your time and matches on each one.

![The Characters tab](docs/characters.png)

On any character page, **Share stats card** makes an image like this one. Copy it straight to the clipboard or save it as a PNG.

![A share card](docs/share-card.png)

### Other ways to log a match

- **Paste or drop a screenshot:** press **Ctrl+V** in the tracker, drop an image onto the **Manual import** box, or click **Choose screenshot**. It needs to be a full-screen screenshot.
- **By hand:** click **Log a match** and type the numbers in. Without a screenshot, the match time starts as your average, and you can type the real time over it.
- **Fix a mistake:** every match has **Edit** and **Delete** in its history list and on the Last match card.

## Community stats and sharing

The [community stats website](https://mhur-tracker.rumble-stats.workers.dev) shows how every character and battle style is doing across everyone who shares their matches:

- **Overview:** the most picked character, the top performer and the highest average damage, plus win rate, picks by role and battle stats.
- **Characters:** pick rate, win rate, average KOs and damage for all battle styles.
- **Tunings:** the most used and best performing special tunings, as pairs or one by one.
- **Trends:** which characters are rising or falling.
- **Filters:** All, Ranked or Unranked; any rank from Beginner to Ace; the last 7, 14 or 30 days.

Rankings account for how many matches a character has, so two lucky wins can't put someone on top. The site is brand new, so the more people share, the better the stats get. **How stats work** at the bottom of the site explains every number.

For request and response examples, see the [Community API reference (OpenAPI 3.1)](openapi.yaml).

**How sharing works:**

- **It's on by default.** The tracker connects to the website by itself. You don't need an account, and nothing about you (no name, no Steam account) is sent: each install gets an anonymous ID.
- **Only fully confirmed matches are shared.** The tracker has to have confirmed your character and both special tunings during the match, and its looks at the Rating tab have to agree on every number. Anything else stays on your PC, and the tracker tells you why ("Local only: …").
- **What's public:** the match's stats (character, battle style, special tunings, win or loss, KOs, damage, Teammates Recovered, time survived, mode and rank) and a picture of just the BATTLE and SUPPORT panels, which helps check the numbers are real.
- **Timelines (since 1.7.0):** your damage, K.O. and K.O. assist counters over the match, per-minute numbers, and observed deaths and revives, for per-minute character averages. Numbers only, no name or time of day. On by default; untick **Share damage and KO timelines, minute samples, observed deaths and revives** in Tracking settings to keep them on your PC.
- **What only moderators see:** small crops of your in-game portrait, your two tuning icons, your levels and your rank badge. Mods inside those crops may be visible to moderators.
- **Changing your mind:** click **Stop sharing** at the top of the Tracker tab to stop, or **Withdraw all shared matches** in Tracking settings to take back everything you've shared. **Deleting** a shared match on your PC removes it from the website too. **Editing** one only changes your own copy: the website keeps the original result, so edited numbers are never shared.
- Panels on the website expire after 14 days (or once 500 newer ones arrive).

> If the tracker can't properly see your character or your stats, because of a mod, an overlay or anything else, those matches stay on your PC and aren't shared. Let us know in the [Discord](https://discord.gg/9FhGVJVMa) if that happens to you, or if you'd like something changed.

## The tray and starting with Windows

- **Starts with Windows:** the tracker opens in the tray when you sign in to Windows, so it's always ready before you play. Turn it off with **Start in tray at Windows sign-in** in Tracking settings. If you have more than one copy on your PC, the newest one starts.
- **Keeps running when you close it:** closing the window hides the tracker to the tray instead of quitting, so it keeps tracking. **Hide to tray** does the same. Turn it off with **Keep running when I close the window**.
- **The tray icon** shows what the tracker is doing. Right-click it to open the tracker, start or stop tracking, open the stats website or quit.

## Builds

A build is the two **special tunings** a character has equipped: the "Equipped" box on the game's character select screen. The tracker tags each match with the build you played it with, so you can see what your builds actually do for you. Maybe Bunny Hop + Hyper Regeneration keeps you alive longer, while Acceleration + Revenge Strike gets you more KOs.

- **Your current build** shows under your character on the Tracker tab and on the character page. New matches get tagged with it.
- **Picked up by itself:** the tracker reads the two special tunings in the Equipped box on the character select screen, for every character you look at, and double-checks them from the tuning icons in the corner of the screen during the match. If both slots are empty, it knows that too. Turn this off with **Detect both special tunings** in Tracking settings.
- **By hand:** on a character page, click **Add build** and pick the two special tunings. You can add the costume's name and a picture too: on [UltraRumble.com](https://ultrarumble.com), right-click the costume's picture, choose Copy image, then press **Ctrl+V** in the tracker.
- **On the character page,** the **Build** menu next to the mode buttons shows every stat for just one build. The **Builds** list ranks your builds by any stat. Tick two and press **Compare** to see them side by side, with the better number in yellow.
- **Fewer than 5 matches:** a build's numbers show right away, but it's marked "only 3 matches" and ranks below builds with 5 or more, so one lucky win can't put a brand-new build on top.
- **Matches from before 1.5.0:** use **Tag past matches** to tag them by the days you played each build. Any match's build can also be changed with **Edit**.
- **Share stats card:** shows your most used build, or, if you picked a build in the Build menu, that build with only its stats.
- **Hide or turn off:** hide a build you don't use anymore (its matches still count in "All builds"). Or click **Turn off builds** under your build on the Tracker tab: that turns builds off for every character and hides all of it. Your builds and tags are kept in case you turn them back on, from the same spot.
- Only the two special tunings count. The 10 other tunings and the tuning levels don't change the build, and the same two specials in either slot are the same build.

## How the screenshot reading works

![How a match gets logged](docs/how-it-works.png)

There's no chatbot involved. The reading all happens on your PC:

1. **Find the rows.** The Rating tab always uses the same layout, so the tracker knows where the BATTLE and SUPPORT rows are. It scales that layout to 1080p, 1440p, 4K and ultrawide screens.
2. **Clean them up.** It cuts out each row and turns the dark text black and everything else white, which removes the colored panels and most of the confetti.
3. **Read the text.** [Tesseract](https://github.com/tesseract-ocr/tesseract), an open-source OCR engine that's been around for decades, turns the cleaned-up rows into text.
4. **Apply simple rules.** The number before "Damage" is your damage, the number after "K.O. x" is your KOs, "Champion!!!" means you won, "Teammates Recovered: 812" is your healing, and "Survived for 18 m 33 s" is your match time. The title tells it Ranked, Unranked or something else (saved as Other).
5. **Read the points.** The big points numbers on the right use the game's own number font, so the tracker reads them by comparing each digit's shape with a built-in copy of that font, at two sizes that have to agree.
6. **Double-check with the points.** The game's points follow fixed formulas: damage points are damage × 1.5, KO points are KOs × 1000, survival points are seconds × 3, and Teammates Recovered points equal the number. When confetti hides a digit, the tracker can work out the real number from the points, but a number worked out only from the points is never saved by itself. If KOs or Teammates Recovered don't add up, it reads that row again on its own.
7. **Fill in zeros.** The results only show a K.O. row if you got a K.O., and a Teammates Recovered row if you healed someone. When those rows aren't there, the tracker sets them to 0. The exception is when the list on screen is full and the row might just be scrolled out of view.

### How auto-detect works

1. **It watches the game window** the same way Discord screen sharing does. It doesn't take screenshots: each picture stays in memory for a moment and is never saved.
2. **On the character select screen,** it reads the role, battle style and name, and the special tunings in the Equipped box. Back in the lobby, it checks your player card to see whether you actually picked that character.
3. **During the match,** it checks your portrait and your two special tuning icons in the corner of the screen, and your rank badge. That confirms your character and build even if character select was missed, and it notices when you're spectating. Since 1.7.0 it also reads the damage, K.O. and K.O. assist counters on screen, for the gameplay timeline.
4. **It spots the results screen** by 8 color spots that only the Rating tab has. If your game's colors are shifted (HDR, brightness, gamma, a color filter or mod), it works out the shift from those spots and undoes it before reading (since 1.5.2). Since 1.7.1 it corrects for your brightness setting in menus and matches too.
5. **When it finds the Rating tab,** it watches both panels for about a second and a half (longer if they're still changing) and only reads the pictures from after they've stopped changing. It only saves by itself when its looks agree and every number matches its points. Anything it can't confirm goes to the to-check list instead. Reading the results screen by itself can be switched off with **Auto screenshots (temporary Rating frames)** in Tracking settings; it's on by default.
6. **It reads each match once.** It doesn't look for new results until the results screen has been gone for a few seconds, and it skips results that match a match you already have.

## What it tracks

| Stat | Where it comes from |
|---|---|
| Champion | the "Champion!!!" row, or N/A if you skipped the Rating tab |
| KOs | "K.O. x11" |
| Damage dealt | "11,611 Damage" |
| Teammates Recovered | "Teammates Recovered: 812" (HP you healed for your team) |
| Match time | "Survived for 18 m 33 s". This pauses while you're K.O.'d and waiting for a revive, so it's exactly how long you played the character. |
| Mode | the title: Ranked, Unranked, or Other for anything else |
| Build | your two special tunings: the Equipped box on the character select screen and the icons during the match, or picked by you |
| Rank | your rank badge during the match (Beginner to Ace), shared with your match so the website can show stats per rank |
| K.O. assists | the "K.O. Assists" row, or the last count on the in-match counter |
| Gameplay timeline | the damage, K.O. and K.O. assist counters on screen during the match (since 1.7.0) |
| Deaths and revives | observed during the match: when the tracker sees you go down and come back (since 1.7.0) |

From those, each character gets time played, average time survived, matches, champion wins, win rate, KOs, damage and Teammates Recovered per match (with totals and bests), your last 20 results, all of it for any one mode, and each build gets the same stats so you can compare them.

**Not tracked:** anything the results screen doesn't show. That includes teammates revived (the game doesn't list it per match) and your placement.

## Your data

- Everything is saved on your PC in `%APPDATA%\My Hero Ultra Rumble Tracker\data`. You can open it from **File > Open data folder** (press **Alt** to show the menu bar).
- A copy of your matches is saved every day, and the last 14 days are kept in the `backups` folder next to it.
- **Save backup file** writes one file with every match, build, portrait and added character. **Import backup or CSV** reads it back in, on the same PC or another one, and skips matches that are already there. That's also how you move to a new PC.
- **Save matches as CSV** exports a spreadsheet you can open in Excel or Google Sheets.
- **Builds** are saved in `builds.json` next to your matches. The backup file includes them, and the CSV has build and costume columns.
- **Clear all data** deletes your matches but keeps your portraits and added characters. You get a few seconds to undo it.
- **Portraits:** every character starts with a picture. Click a character's picture on their page to swap in your own, remove it, or go back to the original.
- **New characters** come in by themselves with the character list (**Refresh roster** in Tracking settings checks right away). You can still add one by hand from the character picker.
- **Local diagnostics:** a small log of your last 10 games (7 days at most) with what the tracker saw at each step. It never contains pictures or text from your screen. **Show log in folder** opens it so you can attach it to a bug report; **Clear log** deletes it.

## Fair play and privacy

- The tracker never touches the game: no memory reading, no game files, no game network traffic, no overlay or injection.
- It only looks at what's already on your screen, and only while it's running: the character select screen, the lobby, the corner of the screen during matches (your portrait, special tunings and rank badge) and the results screen. Those pictures stay in memory for a moment and are never saved.
- **Community sharing is on by default.** Fully confirmed matches are sent to the community website with a picture of the BATTLE and SUPPORT panels, and moderators also see small crops of your portrait, tunings, levels and rank badge. No name or account is sent. Stop sharing or withdraw everything any time (see [Community stats and sharing](#community-stats-and-sharing)).
- Besides sharing, it goes online to check GitHub for a new version (a few seconds after it opens, then every 6 hours) and to download the character list and the season list (once a day, from this repo). Turn off updates with **File > Update automatically**.
- **Manual imports** (screenshots you paste, drop or choose, and F12) are read on your PC and never uploaded.
- It doesn't give you any information during a match. It only records what the screen already showed you.

This is an unofficial fan project and isn't endorsed by Bandai Namco or Byking. It doesn't interact with the game in any way; it only looks at what's already on your screen. Use it at your own discretion.

## Limitations

- **Windows and Steam only.** There's no console, Mac or Epic version.
- **English only.** The reader looks for the English words on the results screen and the character select screen.
- **It needs to see the game.** If the game runs in true full screen and the tracker says the window looks blank, switch the game to borderless or windowed mode.
- **Mods and overlays** can stop the tracker from seeing your character, special tunings or stats. Those matches can still be saved, but they stay on your PC instead of being shared.
- **Full-screen screenshots only** for manual imports. A cropped snip won't read. Steam's F12 or Win+Print Screen both work.
- **8 rows at a time.** The BATTLE and SUPPORT lists show 8 rows. If a stat's row is scrolled out of view, the tracker leaves it blank for you to fill in instead of guessing.
- **It can misread.** It only saves on its own when every number matches its points; otherwise it asks you. When you check a match yourself, glance at the highlighted numbers before saving.
- **Community stats are new.** With only a few contributors, rankings can change quickly.
- **No sync.** Each PC keeps its own stats. Use **Save backup file** and **Import** to move them.
- **Not code-signed,** so Windows shows a warning when you install it, and some antivirus programs can be extra cautious with new, unsigned apps.

## Troubleshooting

**Where did the tracker go?**
It's in the tray, by the clock (you may need to click the little arrow to see it). Click the lightning icon to open it.

**I don't want it to start with Windows or keep running.**
Open **Tracking settings** and untick **Start in tray at Windows sign-in** and/or **Keep running when I close the window**.

**It keeps saying "Looking for MHUR".**
Make sure the game is running, then open **Tracking settings**, click **Pick the game window** and choose **MHUR**.

**It says the game window looks blank.**
The game is probably in a full screen mode the tracker can't see. Switch it to borderless or windowed in the game's display settings.

**A match says "Local only: …".**
The match was saved on your PC but not shared, and the message says why, like a character or special tuning that wasn't confirmed during the match, or numbers its looks didn't agree on. Staying on the Rating tab until the tracker has it helps. If it happens a lot, send us your diagnostics log in the Discord.

**An Unranked match says "unranked player queue not confirmed".**
The tracker has to see the lobby before the match to know if you're in solo, duo or team. Have it running before you press Battle.

**A match went to the "to check" list.**
That's normal now and then, usually after a win when confetti hid some numbers. Click **Check**, look over the highlighted numbers and save.

**F12 doesn't take a screenshot.**
The Steam overlay has to be on: Steam > Settings > In Game > Enable the Steam Overlay while in-game. On a laptop, try **Fn + F12** (see the laptop tip above).

**"Couldn't find the stats in that image."**
Make sure the screenshot is full screen, on the **Rating** tab, with the game in English.

**A number came out wrong.**
Fix it before you click Save, or use **Edit** on the match later (if it was shared, your edit stays on your PC and the website keeps the original; delete the match to take it off the website). If it happens a lot on your setup, please send the screenshot so the reader can be improved.

**My antivirus flagged the installer.**
New apps that aren't code-signed sometimes get flagged. All the code is in this repo if you want to check it, or build it yourself (see below).

**Still stuck?**
Ask in the [MHUR Tracker Discord](https://discord.gg/9FhGVJVMa) (#bug-reports), or open an issue here.

## How it was made

The tracker started as a **vibecoded** project: I'm a My Hero Ultra Rumble player, not the one who wrote the code. The first versions were built in conversations with **Claude**, Anthropic's AI. My part was the idea, deciding what it should and shouldn't do, testing every version in real matches, and sending screenshots and feedback.

How it came together:

1. **A web app inside Claude.** The first version ran as a page inside Claude, with Claude itself reading the results screenshots. That's where the design, the billboard, the character pages, the share card and the comic-style background came from.
2. **Real results screens.** I sent in my own results screenshots, and Claude worked out how the game lays them out, including the points formulas used to catch confetti covering a digit.
3. **A standalone Windows app.** To make it something anyone could download, Claude rebuilt it as a desktop app that doesn't need Claude. Screenshot reading moved to Tesseract on your own PC.
4. **Playtesting.** We dropped the original match timer once we realized the "Survived for" line already measures how long you played. We also added automatic zeros for rows the game leaves out, and the average time survived stat.
5. **Auto-detect.** A commenter asked why it couldn't just watch the game window instead of waiting for F12. We built it as a test copy, I played matches with it, and we tuned it together. Character picking, builds and the HDR fix followed in 1.4 to 1.5.2.
6. **The community version (1.6.0).** LFJ took the tracker further: the in-match check of your character and tunings, rank reading, the points-font reader, the tray, the character list that updates itself, and the community stats website. We tested it together over many betas before releasing it.

**Built with:** [Electron](https://www.electronjs.org/) (desktop app shell), [Tesseract.js](https://github.com/naptha/tesseract.js) (on-device text reading), plain HTML, CSS and JavaScript (no framework), [Fontsource](https://fontsource.org/) fonts (Bangers, Barlow and Lilita One), and [electron-builder](https://www.electron.build/) for the installer. The community website runs on Cloudflare.

## Building it yourself

You only need this if you want to change the code. To just use the app, download the installer from [Releases](../../releases/latest).

1. Install [Node.js LTS](https://nodejs.org).
2. Download or clone this repo.
3. Double-click **Start.bat** (or run `npm install` then `npm start`) to run the app.
4. Double-click **Build installer.bat** (or run `npm run dist`) to make the installer in the `dist` folder.

| File | What it does |
|---|---|
| `main.js` | The app shell: window, saving files, notifications, watching the screenshots folder, finding the game window, running OCR, updates |
| `preload.js` | The small, fixed set of things the app window is allowed to ask for |
| `desktop-policy.cjs` | Makes sure only the tracker's own window can ask for anything, and which links it may open |
| `ocr.js` | Runs Tesseract on the cleaned-up screenshot rows |
| `updater.js` | Checks GitHub for new versions and installs them |
| `community.cjs` | Community sharing: sends confirmed matches to the website, withdraws deleted ones (edits stay on your PC) |
| `roster.cjs` | Downloads the character list and its pictures from the website |
| `tray.cjs` | The tray icon, starting with Windows and keeping the tracker running |
| `diagnostics.cjs` | The local diagnostics log |
| `app/index.html`, `app/app.js`, `app/live.css` | The tracker itself |
| `app/read.js` | Spots the results screen, finds the BATTLE and SUPPORT rows and turns the text into stats |
| `app/portraits.js` | The built-in character pictures |
| `app/specials.js` | The special tuning names and icons |

## Credits and license

- Made by **NiKNaK** and **LFJ**. LFJ built the community version, the stats website and the lightning icon.
- Code: [MIT License](LICENSE).
- Fonts: Bangers, Barlow and Lilita One, under the SIL Open Font License.
- Text reading: Tesseract.js (Apache 2.0).
- Live counter reading: adapted from Kruel's kruel-live-hud-discord (MIT; its license is included in [LICENSE](LICENSE)).
- Special tuning names and icons and character pictures: from [UltraRumble.com](https://ultrarumble.com), the unofficial My Hero Ultra Rumble database (the icons are the game's own). Thanks to Kruel for the tool that collects them.
- MY HERO ULTRA RUMBLE and its characters belong to their owners (Bandai Namco, Byking, and the creators of My Hero Academia). This project isn't affiliated with or endorsed by them. The built-in portraits are cropped from the game; they'll be removed if the rights holders ask.

Found a bug or have an idea? Ask in the [Discord](https://discord.gg/9FhGVJVMa) or [open an issue](../../issues), and attach a screenshot if it's about reading the results screen.

## Older versions

### What's new in 1.6.2

- **Check for updates is back:** at the bottom of the Tracker tab, next to the version number (and the version number is back too). It went missing in 1.6.0.
- **Update options are back in the File menu** (press **Alt** to show the menu bar): **Check for updates**, and **Update automatically** to turn automatic updates on or off.

### What's new in 1.6.1

Made together with LFJ.

- **Steadier reading of the results screen:** when the Rating tab shows up, the tracker now watches both panels for about a second and a half (a bit longer if they're still moving) and only trusts what it sees once they stop changing. A single glitchy frame is ignored. If its first reads don't agree, it keeps reading until they do, and if they never do, the match goes to your to-check list instead of being guessed.
- **Fewer wrong numbers:** K.O.s are double-checked by their label (2 K.O.s and some other rows both give 2,000 points), hard-to-read Teammates Recovered rows get extra tries, and a row the tracker missed is never counted as 0.
- **Faster:** it doesn't read the exact same picture twice, and it reads up to two pictures at a time.
- **Edit a match without touching the website:** editing a shared match now changes only your own copy, and the website keeps the original result. Deleting a shared match still takes it off the website.
- **Copy image works:** on the share stats card, **Copy image** always said "Couldn't copy the card" (since 1.5.0). It now copies the card, so you can paste it straight into Discord, Reddit or anywhere. If copying ever fails, the message says why. Thanks to SunnyDust in the Discord for reporting it!
- **Safer:** the app only accepts commands from its own window, and only opens a short list of links (the stats website and UltraRumble.com).
- **What moderators see:** moderators can now also see a crop of your levels (they already saw your portrait, tuning icons and rank badge).

**Updating:** like every update since 1.3.1, it installs by itself. Your stats, builds and portraits are kept.

### What's new in 1.6.0

The biggest update yet, made together with LFJ.

- **Community stats website:** see pick rates, win rates, KOs, damage and the most used special tunings for every character and battle style, from everyone who shares their matches. Filter by Ranked or Unranked, by rank (Beginner to Ace) and by the last 7, 14 or 30 days: [mhur-tracker.rumble-stats.workers.dev](https://mhur-tracker.rumble-stats.workers.dev).
- **Automatic sharing:** matches the tracker has fully confirmed are shared to the website by themselves. It's **on by default**, it's anonymous, and you can stop sharing or take back everything you've shared at any time. See [Community stats and sharing](#community-stats-and-sharing).
- **Double-checks your character during the match:** besides the character select screen, the tracker now looks at your portrait and your two special tunings in the corner of the screen during the match. It still knows who you're playing even if character select was skipped, and it notices when you're spectating a teammate.
- **Your rank:** it reads your rank badge (Beginner, Amateur, Pro, Expert or Ace), so the website can show stats per rank.
- **Faster results:** the tracker reads the Rating tab as soon as its panels stop moving, about a second after they appear, so you can move on sooner.
- **Reads the points more reliably:** the big points numbers are now read with a built-in copy of the game's own number font, and every stat is checked against its points. KOs and Teammates Recovered get a second, row-by-row look when something doesn't add up.
- **No special tunings:** if both of your special tuning slots are empty, the tracker recognizes that too.
- **New characters arrive by themselves:** the character list is downloaded from the website when the tracker starts and every 2 hours, so new characters and battle styles show up without an app update.
- **Runs in the tray and starts with Windows:** the tracker now opens by itself when you sign in to Windows and keeps running in the tray (by the clock) when you close its window. Both are **on by default** and easy to turn off. See [The tray and starting with Windows](#the-tray-and-starting-with-windows).
- **New look:** a darker design and a new lightning icon. Miss the comic background? Tick **Fun background**.
- **Clear reasons:** when a match isn't shared, the tracker tells you why ("Local only: …").
- **Local diagnostics:** the tracker keeps a small log of your last 10 games (no pictures or text from your screen) that you can send when reporting a bug.

**Updating from 1.5.2:** like every update since 1.3.1, it installs by itself. Your stats, builds and portraits are kept.

### What's new in 1.5.2

- **No more giant numbers:** from 1,000 up, the Teammates Recovered number runs straight into its points on the results screen ("2,008" next to "2008"), and the tracker read them as one long number (a 2,386 once saved as 23,862,386). It now splits them where they touch and saves the right number by itself. Numbers too big for one match (more than 40 KOs, 50,000 damage or 30,000 Teammates Recovered) are never saved by themselves.
- **Characters you don't own:** scrolling past a locked character right after opening character select could make the tracker think you were playing them. It now tells locked characters apart (their OK button is grey, but the button next to it isn't).
- **Works with HDR and other color settings:** if your game looks lighter, darker or tinted (HDR, a brightness or gamma setting, a color filter or mod), auto-detect missed the results screen. It now works out how your colors are shifted, undoes that before reading, and saves your match as usual.

### What's new in 1.5.1

- **Catches quick character picks:** while you're on the game's character select screen, auto-detect now looks twice a second instead of once, so picking and confirming a character quickly isn't missed. Everywhere else it still looks once a second, and nothing changes during your matches.
- **No more wrong match times from a misread number:** each stat's number has to be read *and* match its points before auto-detect saves a match by itself. Before, if the "Survived for" time couldn't be read, the tracker trusted the points alone, so a misread point number could save a wrong time (a 15:53 match once came out as 49:13). Now a number worked out only from the points goes to the to-check list for you to confirm. Damage follows the same rule. Normal matches save just as fast as before.

### What's new in 1.5.0

- **Builds:** the tracker now knows which two special tunings you had on in each match. Every character page compares your results per build: win rate, KOs, damage, Teammates Recovered and time survived. Pick one build to see all of that character's stats for just that build, or tick two builds and press **Compare** to see them side by side.
- **Picks up your build by itself:** with auto-detect on, the tracker reads your special tunings from the game's character select screen, for every character you look at. You can also add builds by hand, with the costume's name and picture.
- **Tag past matches:** sort your older matches into builds by the days you played each one.
- **Share card:** your stats card now shows your most used build, or the build you picked.
- **Optional:** don't want builds? Click **Turn off builds** on the Tracker tab and the tracker looks just like before.
- **Cleaner pages:** bigger pictures for your character and builds, the KOs-per-match chart and the By mode table are gone from character pages (the mode buttons already show the same numbers), and the character card on the Tracker tab no longer follows you as you scroll.

See [Builds](#builds) for how it works.

### What's new in 1.4.2

- **Much faster saving:** auto-detect now saves a match a few seconds after the results screen shows up, often before the confetti on a win even starts falling. Heavy confetti doesn't hold it up the way it used to.
- **Fewer matches to check:** results that used to end up on the to-check list, especially after a win, now save by themselves more often.
- **Fixed:** switching characters while your team was readied up and searching for a lobby wasn't picked up, so the tracker kept your old character.

### What's new in 1.4.1

- **Character picking works with teammates:** in duos and team lobbies your player card moves to a different spot, so the tracker didn't recognize the lobby and kept your old character. It now finds your card by its **Change Character** button wherever it is: solo, duos, a full team, or while your team is still filling up. Reopening character select also re-checks who you have.
- **Fewer matches to check:** the big points numbers on the results screen can trick the reader (a 7 read as a 1, a slashed 0 read as an 8). When a stat reads the same on several looks and its points are just one digit off, the tracker now trusts the stat and saves the match by itself.
- **Fixed:** a wrong Teammates Recovered number (like 43 instead of 430) could get filled in, or even saved, when confetti and the points font confused the reader. When the tracker isn't sure, it now goes with the number most of its looks agreed on, and tells you exactly which number to double-check.

### What's new in 1.4.0

- **It picks your character for you (beta):** with auto-detect on, choose your character in the game as usual. The tracker reads the name and battle style from the character select screen and switches "Playing" by itself. Browsed someone and pressed Close? Your player card in the lobby tells it you didn't switch.
- **Check for updates** is now at the bottom of the Tracker tab, next to the version number.
- **Roster:** Denki Kaminari's Spark style is out now.

### What's new in 1.3.1

- **Unranked matches are tracked correctly:** auto-detect used to save Unranked matches as Ranked. It now tells Ranked and Unranked apart, and any other kind of match is saved as Other.
- **"Normal" is now called "Unranked":** everywhere in the app, in CSV exports, and in your saved matches (they're renamed automatically the first time you open 1.3.1).
- **Automatic updates:** the tracker checks GitHub for new versions, downloads them in the background and installs them when you restart or close it. You can turn this off in **File > Update automatically**, or check yourself with **File > Check for updates**.

If auto-detect saved some of your Unranked matches as Ranked in 1.3.0, click **Edit** on each one (in Last match or on the character's match list), switch the mode to Unranked and save.

### What's new in 1.3.0

- **Auto-detect results (beta):** no more F12. The tracker spots the results screen by itself and reads your stats. F12 still works if you prefer it.
- **Saves on its own when it's sure:** if every number matches the points the game gives for it, the match saves quietly, with no notification.
- **A "to check" list when it isn't sure:** you get one notification and the taskbar icon flashes. Check or discard those matches whenever you like.
- **Handles confetti:** after a win, it keeps looking for a few extra seconds until every number is confirmed.
- **One match, one entry:** staying on the results screen, flipping to Missions and back, or also pressing F12 never logs a match twice.
- **Share card fix:** long battle style names like Thousand-Hand Break no longer run into the divider.

