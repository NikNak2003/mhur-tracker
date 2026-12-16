<p align="center"><img src="docs/icon.png" width="120" alt="MHUR Tracker icon"></p>

<h1 align="center">My Hero Ultra Rumble Tracker</h1>

<p align="center">
Per-character career stats for My Hero Ultra Rumble on PC, filled in from your own results screen.<br>
Turn on <b>auto-detect</b> and it logs your matches by itself, or press <b>F12</b> at the end of a match.
</p>

<p align="center">
<a href="../../releases/latest"><b>⬇ Download for Windows</b></a> · <a href="https://discord.gg/9FhGVJVMa"><b>Join the Discord</b></a> · Free · No account · Works offline · Unofficial fan tool
</p>

![The Tracker tab](docs/tracker.png)

> **Heads up: this app was entirely vibecoded.** I didn't write any of the code by hand. I built it by describing what I wanted to Claude (Anthropic's AI), testing every version in my own matches, and sending back screenshots and feedback until it worked the way I wanted. Claude wrote all of the code, the screenshot reader, the design, the icon and this page. More in [How it was made](#how-it-was-made).

## Contents

- [What's new in 1.5.2](#whats-new-in-152)
- [What's new in 1.5.1](#whats-new-in-151)
- [What's new in 1.5.0](#whats-new-in-150)
- [What's new in 1.4.2](#whats-new-in-142)
- [What's new in 1.4.1](#whats-new-in-141)
- [What's new in 1.4.0](#whats-new-in-140)
- [What's new in 1.3.1](#whats-new-in-131)
- [What's new in 1.3.0](#whats-new-in-130)
- [What it does](#what-it-does)
- [Download and install](#download-and-install)
- [Tutorial: your first match](#tutorial-your-first-match)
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

## What's new in 1.5.2

- **No more giant numbers:** from 1,000 up, the Teammates Recovered number runs straight into its points on the results screen ("2,008" next to "2008"), and the tracker read them as one long number (a 2,386 once saved as 23,862,386). It now splits them where they touch and saves the right number by itself. Numbers too big for one match (more than 40 KOs, 50,000 damage or 30,000 Teammates Recovered) are never saved by themselves.
- **Characters you don't own:** scrolling past a locked character right after opening character select could make the tracker think you were playing them. It now tells locked characters apart (their OK button is grey, but the button next to it isn't).
- **Works with HDR and other color settings:** if your game looks lighter, darker or tinted (HDR, a brightness or gamma setting, a color filter or mod), auto-detect missed the results screen. It now works out how your colors are shifted, undoes that before reading, and saves your match as usual. It remembers that color change, so picking up your character and build from character select works with it too.

## What's new in 1.5.1

- **Catches quick character picks:** while you're on the game's character select screen, auto-detect now looks twice a second instead of once, so picking and confirming a character quickly isn't missed. Everywhere else it still looks once a second, and nothing changes during your matches.
- **No more wrong match times from a misread number:** each stat's number has to be read *and* match its points before auto-detect saves a match by itself. Before, if the "Survived for" time couldn't be read, the tracker trusted the points alone, so a misread point number could save a wrong time (a 15:53 match once came out as 49:13). Now a number worked out only from the points goes to the to-check list for you to confirm. Damage follows the same rule. Normal matches save just as fast as before.

## What's new in 1.5.0

- **Builds:** the tracker now knows which two special tunings you had on in each match. Every character page compares your results per build: win rate, KOs, damage, Teammates Recovered and time survived. Pick one build to see all of that character's stats for just that build, or tick two builds and press **Compare** to see them side by side.
- **Picks up your build by itself:** with auto-detect on, the tracker reads your special tunings from the game's character select screen, for every character you look at. You can also add builds by hand, with the costume's name and picture.
- **Tag past matches:** sort your older matches into builds by the days you played each one.
- **Share card:** your stats card now shows your most used build, or the build you picked.
- **Optional:** don't want builds? Click **Turn off builds** on the Tracker tab and the tracker looks just like before.
- **Cleaner pages:** bigger pictures for your character and builds, the KOs-per-match chart and the By mode table are gone from character pages (the mode buttons already show the same numbers), and the character card on the Tracker tab no longer follows you as you scroll.

See [Builds](#builds) for how it works.

## What's new in 1.4.2

- **Much faster saving:** auto-detect now saves a match a few seconds after the results screen shows up, often before the confetti on a win even starts falling. Heavy confetti doesn't hold it up the way it used to.
- **Fewer matches to check:** results that used to end up on the to-check list, especially after a win, now save by themselves more often.
- **Fixed:** switching characters while your team was readied up and searching for a lobby wasn't picked up, so the tracker kept your old character.

## What's new in 1.4.1

- **Character picking works with teammates:** in duos and team lobbies your player card moves to a different spot, so the tracker didn't recognize the lobby and kept your old character. It now finds your card by its **Change Character** button wherever it is: solo, duos, a full team, or while your team is still filling up. Reopening character select also re-checks who you have.
- **Fewer matches to check:** the big points numbers on the results screen can trick the reader (a 7 read as a 1, a slashed 0 read as an 8). When a stat reads the same on several looks and its points are just one digit off, the tracker now trusts the stat and saves the match by itself.
- **Fixed:** a wrong Teammates Recovered number (like 43 instead of 430) could get filled in, or even saved, when confetti and the points font confused the reader. When the tracker isn't sure, it now goes with the number most of its looks agreed on, and tells you exactly which number to double-check.

## What's new in 1.4.0

- **It picks your character for you (beta):** with auto-detect on, choose your character in the game as usual. The tracker reads the name and battle style from the character select screen and switches "Playing" by itself. Browsed someone and pressed Close? Your player card in the lobby tells it you didn't switch.
- **Check for updates** is now at the bottom of the Tracker tab, next to the version number.
- **Roster:** Denki Kaminari's Spark style is out now.

## What's new in 1.3.1

- **Unranked matches are tracked correctly:** auto-detect used to save Unranked matches as Ranked. It now tells Ranked and Unranked apart, and any other kind of match is saved as Other.
- **"Normal" is now called "Unranked":** everywhere in the app, in CSV exports, and in your saved matches (they're renamed automatically the first time you open 1.3.1).
- **Automatic updates:** the tracker checks GitHub for new versions, downloads them in the background and installs them when you restart or close it. You can turn this off in **File > Update automatically**, or check yourself with **File > Check for updates**.

If auto-detect saved some of your Unranked matches as Ranked in 1.3.0, click **Edit** on each one (in Last match or on the character's match list), switch the mode to Unranked and save.

## What's new in 1.3.0

- **Auto-detect results (beta):** no more F12. The tracker spots the results screen by itself and reads your stats. F12 still works if you prefer it.
- **Saves on its own when it's sure:** if every number matches the points the game gives for it, the match saves quietly, with no notification.
- **A "to check" list when it isn't sure:** you get one notification and the taskbar icon flashes. Check or discard those matches whenever you like.
- **Handles confetti:** after a win, it keeps looking for a few extra seconds until every number is confirmed.
- **One match, one entry:** staying on the results screen, flipping to Missions and back, or also pressing F12 never logs a match twice.
- **Share card fix:** long battle style names like Thousand-Hand Break no longer run into the divider.

## What it does

My Hero Ultra Rumble only shows your stats for one match at a time. This tracker keeps all of them, per character and battle style, so you can see things like:

- how many hours you've really played each character
- your win rate, KOs, damage and Teammates Recovered per match, plus your totals and bests
- your **average time survived** per match for each character
- which characters you're best on, on a billboard you can rank by any stat
- a share card with your stats for any character, ready to paste into Discord or Reddit
- **builds:** how each pair of special tunings really works out for you, like whether Bunny Hop + Hyper Regeneration keeps you alive longer than Acceleration + Revenge Strike

With **auto-detect (beta)** on, you don't have to do anything: stay on the results screen for a few seconds and the match saves itself. Prefer to stay in control? Press **F12** on the results screen instead, check the numbers it filled in, and click **Save**.

## Download and install

1. Go to the [**Releases page**](../../releases/latest) and download **MHUR-Tracker-Setup-x.x.x.exe**.
2. Run it. Windows will probably show **"Windows protected your PC"**, because the app isn't code-signed (a signing certificate costs hundreds of dollars a year). Click **More info**, then **Run anyway**.
3. Follow the installer. It adds a **MHUR Tracker** shortcut to your desktop and Start menu.

**You need:**

- Windows 10 or 11 (64-bit)
- the **Steam** version of My Hero Ultra Rumble
- the game set to **English** (the reader looks for the English words on the results screen)
- for auto-detect: the game in **borderless** or **windowed** mode if true full screen shows up blank to the tracker
- for F12 screenshots: the **Steam overlay** turned on

**Updating:** from 1.3.1 on, the tracker updates itself. To get to 1.3.1 from an older version, download and run the new installer over the old one. Your stats are kept, because they're saved in your AppData folder, not where the app is installed.

You don't need to install anything else, and the app doesn't need the internet. The installer is about 150 MB because it includes its own text-reading engine and the browser engine the app runs on.

## Tutorial: your first match

### 1. Pick your character

On the **Tracker** tab, click **Pick** (or **Change**) next to "Playing" and choose the character and battle style you're using. The results screen doesn't say who you played, so the tracker needs to know.

With auto-detect on (step 2), you can skip this: choose your character in the game as usual and the tracker picks it up from the character select screen, then shows "Playing … (picked from the game)". You can still change it by hand any time, or turn this off with **Pick my character from the character select screen**.

### 2. Turn on auto-detect (beta)

In the **Results screenshot** box, under **Auto-detect results**, click **Try auto-detect**. It finds the game's window by itself once the game is running. If it keeps saying "Looking for the game" while the game is open, click **Pick the game window** and choose it (the game's window is called **MHUR**). It remembers your choice.

Leave **Save automatically when the numbers check out** ticked. You only do this once.

<img src="docs/auto-detect.png" width="760" alt="The Tracker tab with auto-detect scanning for the results screen and one match to check">

### 3. Play, then stay on the Rating tab for a few seconds

When the match ends, stay on the **Rating** tab of the results screen (the one with the BATTLE and SUPPORT panels) for a few seconds. The tracker spots it, reads your stats and saves the match on its own. After a win, confetti can make it take a few extra seconds. Leave the tracker open in the background; minimized is fine.

![What the reader looks at on the results screen](docs/what-it-reads.png)

### 4. Check anything it wasn't sure about

The tracker only saves a match by itself when every number matches the points the game gives for it. If confetti or anything else stopped it from confirming a number, it doesn't guess. You get one Windows notification, the tracker's taskbar icon flashes, and the match waits in a **to check** list on the Tracker tab. Click **Check**, look over the **highlighted** numbers, fix anything that's off, and click **Save match**. Or click **Discard**.

<img src="docs/log.png" width="640" alt="The log window after reading a screenshot">

### Prefer F12?

Click **Turn on auto screenshots** instead. The tracker finds the folder where Steam saves your My Hero Ultra Rumble screenshots by itself. Then press **F12** on the Rating tab at the end of each match. A couple of seconds later you get a notification and the match opens filled in for you to check and save. You can also untick **Save automatically** to have auto-detect open every match for you to confirm the same way.

> **Laptop tip:** on many laptops, F12 shares a key with something else (like END) and needs **Fn** held down. Press **Fn + F12**, turn on Fn lock (often **Fn + Esc**), or pick a different screenshot key in Steam under **Settings > In Game**.

### 5. Look at your stats

The **Career** section ranks your characters on a billboard. Use **Rank by** to sort by time played, average time survived, win rate, KOs, damage or Teammates Recovered.

![Career billboard and character card](docs/career.png)

Click **Open full character page** for everything about one character: totals, averages, bests, your last 20 results, your builds and your 10 most recent matches (every match still counts in the stats). The mode buttons switch every number to All modes, Unranked, Ranked or Other.

![A character page](docs/character.png)

The **Characters** tab shows the whole roster, with your time and matches on each one.

![The Characters tab](docs/characters.png)

On any character page, **Share stats card** makes an image like this one. Copy it straight to the clipboard or save it as a PNG.

![A share card](docs/share-card.png)

### Other ways to log a match

- **Paste or drop a screenshot:** press **Ctrl+V** in the tracker, drop an image onto the Results screenshot box, or click **Choose screenshot**. It needs to be a full-screen screenshot.
- **By hand:** click **Log a match** and type the numbers in. Without a screenshot, the match time starts as your average, and you can type the real time over it.
- **Fix a mistake:** every match has **Edit** and **Delete** in its history list and on the Last match card.

## Builds

A build is the two **special tunings** a character has equipped: the "Equipped" box on the game's character select screen. The tracker tags each match with the build you played it with, so you can see what your builds actually do for you. Maybe Bunny Hop + Hyper Regeneration keeps you alive longer, while Acceleration + Revenge Strike gets you more KOs.

- **Your current build** shows under your character on the Tracker tab and on the character page. New matches get tagged with it.
- **With auto-detect on,** the tracker picks it up by itself. Whenever the character select screen shows a character, it reads the two special tunings in the Equipped box. It does this for every character you look at, so if you change your tunings, it notices the next time you open character select.
- **By hand:** on a character page, click **Add build** and pick the two special tunings. You can add the costume's name and a picture too: on [UltraRumble.com](https://ultrarumble.com), right-click the costume's picture, choose Copy image, then press **Ctrl+V** in the tracker.
- **On the character page,** the **Build** menu next to the mode buttons shows every stat for just one build. The **Builds** list ranks your builds by any stat. Tick two and press **Compare** to see them side by side, with the better number in yellow.
- **Fewer than 5 matches:** a build's numbers show right away, but it's marked "only 3 matches" and ranks below builds with 5 or more, so one lucky win can't put a brand-new build on top.
- **Matches from before 1.5.0:** use **Tag past matches** to tag them by the days you played each build. Any match's build can also be changed with **Edit**.
- **Share stats card:** shows your most used build, or, if you picked a build in the Build menu, that build with only its stats.
- **Hide or turn off:** hide a build you don't use anymore (its matches still count in "All builds"). Or click **Turn off builds** under your build on the Tracker tab: that turns builds off for every character, stops the tracker reading your special tunings, and hides all of it. Your builds and tags are kept in case you turn them back on, from the same spot.
- Only the two special tunings count. The 10 other tunings and the tuning levels don't change the build, and the same two specials in either slot are the same build.

## How the screenshot reading works

![How a match gets logged](docs/how-it-works.png)

There's no chatbot or online service involved. Everything happens on your PC:

1. **Find the rows.** The Rating tab always uses the same layout, so the tracker knows where the BATTLE and SUPPORT rows are. It scales that layout to 1080p, 1440p, 4K and ultrawide screens.
2. **Clean them up.** It cuts out each row and turns the dark text black and everything else white, which removes the colored panels and most of the confetti.
3. **Read the text.** [Tesseract](https://github.com/tesseract-ocr/tesseract), an open-source OCR engine that's been around for decades, turns the cleaned-up rows into text. It's the same kind of technology that turns a scanned page into text you can copy.
4. **Apply simple rules.** The number before "Damage" is your damage, the number after "K.O. x" is your KOs, "Champion!!!" means you won, "Teammates Recovered: 812" is your healing, and "Survived for 18 m 33 s" is your match time. The title tells it Ranked, Unranked or something else (saved as Other).
5. **Double-check with the points column.** The game's points follow fixed formulas: damage points are damage × 1.5, KO points are KOs × 1000, and survival points are seconds × 3. When confetti hides a digit (like "4,146 Damage" when it was really 14,146), the tracker works out the real number from the points. If the number and its points still don't agree, it takes a second look at that row and tells you to double-check it.
6. **Fill in zeros.** The results only show a K.O. row if you got a K.O., and a Teammates Recovered row if you healed someone. When those rows aren't there, the tracker sets them to 0. The exception is when the list on screen is full and the row might just be scrolled out of view.

### How auto-detect works (beta)

1. **It looks at the game window once a second** (twice a second while you're on the character select screen, and a few times a second for the moment it's reading the results screen), the same way Discord screen sharing does. It doesn't take screenshots: each picture stays in memory for a moment and is never saved.
2. **It checks 8 color spots** that only the results screen's Rating tab has: the BATTLE and SUPPORT panels and headers, the Rating tab and the yellow background. That takes about a thousandth of a second. In testing, the whole tracker used well under 1% of the CPU. If your game's colors are shifted (HDR, brightness, gamma, a color filter or mod), it works out the shift from those spots, and counts the screen once that same shift has held for a second (the results screen's own flashes and fades don't hold still); it then undoes the shift before reading, and remembers it for character select, the lobby card and the special tuning icons, which have no fixed colors to work it out from (1.5.2).
3. **When it finds the results screen,** it waits for the rows to finish sliding in, then reads it the same way as a screenshot (above), taking a fresh look twice a second until it's sure.
4. **It only saves by itself when it's sure.** Every number has to match its points: damage × 1.5, KOs × 1000, seconds × 3, and Teammates Recovered equal to its points. After a win, confetti can hide some of those, so it keeps looking at just those rows twice a second, for up to 15 seconds, until each one has been seen clearly. The big points numbers sometimes read one digit off (a 7 as a 1) or with a digit or two that can't be made out, so a stat that reads the same on several looks with points that close counts as sure too. A number it could only work out from the points, because the number itself couldn't be read, is never sure on its own (since 1.5.1). Anything it can't confirm goes to the to-check list instead, filled in with the number most of its looks agreed on.
5. **It reads each match once.** It doesn't look for new results until the results screen has been gone for a few seconds, and it skips results that match a match you already have.
6. **It also watches for the character select screen.** When the panel with the role, battle style and name is showing, it reads it (only when it changes, so browsing costs a quick read per character). The panel's color gives the role, and the name and battle style have to match a character in the tracker's list. When you're back in the lobby, it finds your player card by its Change Character button (solo, duos and team lobbies each put it somewhere else, and it turns grey while your team is readied up) and reads it: if the card's battle style and color match the last character you looked at, you picked them; if they still match the one you had, you pressed Close. Character select always opens on the character you have, so each time you open it, the tracker re-checks.
7. **It also picks up your build** (1.5.0). On the character select screen, the Equipped box shows the special tunings of whoever you're looking at. The tracker reads both names and compares both icons with the 68 special tuning icons, because long names scroll out of view and each icon swaps with a character's face every second or so. A special tuning counts once two looks in a row agree, and then the pair becomes that character's current build.

## What it tracks

| Stat | Where it comes from |
|---|---|
| Champion | the "Champion!!!" row |
| KOs | "K.O. x11" |
| Damage dealt | "11,611 Damage" |
| Teammates Recovered | "Teammates Recovered: 812" (HP you healed for your team) |
| Match time | "Survived for 18 m 33 s". This pauses while you're K.O.'d and waiting for a revive, so it's exactly how long you played the character. |
| Mode | the title: Ranked, Unranked, or Other for anything else |
| Build | your two special tunings: the Equipped box on the character select screen (auto-detect), or picked by you |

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
- **Missing a character?** New characters and battle styles can be added from the character picker.

## Fair play and privacy

- The tracker never touches the game: no memory reading, no game files, no network traffic, no overlay or injection.
- It only reads your results screen and the character select screen, and only while the tracker is open. With F12, that's screenshots you take yourself, from My Hero Ultra Rumble's screenshot folder (or a folder you choose). With auto-detect on, it looks at the game's window once a second (twice a second on the character select screen, and a few times a second for the moment it's reading the results screen), the same way screen sharing works. Those pictures stay in memory for a moment and are never saved.
- Nothing is uploaded. No account, no ads, no tracking. It works with the internet off.
- The only time it goes online is to check GitHub for a new version of the tracker (a few seconds after it opens, then every 6 hours) and download it. That only downloads; nothing about you or your matches is sent. Turn it off with **File > Update automatically**.
- It doesn't give you any information during a match. It only records what the results screen already showed you.

This is an unofficial fan project and isn't endorsed by Bandai Namco or Byking. It doesn't interact with the game in any way; auto-detect only looks at what's already on your screen. Use it at your own discretion.

## Limitations

- **Windows and Steam only.** There's no console, Mac or Epic version.
- **English only.** The reader looks for the English words on the results screen and the character select screen.
- **Auto-detect is in beta.** It has been tested in real matches, but on one PC so far. If it misses results screens or reads something wrong on your setup, please open an issue.
- **Auto-detect needs to see the game.** If the game runs in true full screen and the tracker says the window looks blank, switch the game to borderless or windowed mode.
- **Full-screen screenshots only.** A cropped snip won't read. Steam's F12 or Win+Print Screen both work.
- **Picking your character from the game is in beta.** It needs the game in English and auto-detect on. If you browse a character with the same role and battle style name as yours (two Assault "Original" styles, say) and then press Close, the lobby card looks the same either way, so it may switch to the one you looked at. If that happens, change it back by hand.
- **Without auto-detect, you pick the character.** The results screen doesn't show who you played.
- **8 rows at a time.** The BATTLE and SUPPORT lists show 8 rows. If a stat's row is scrolled out of view, the tracker leaves it blank for you to fill in instead of guessing.
- **It can misread.** Auto-detect only saves on its own when every number matches its points; otherwise it asks you. When you check a match yourself (or use F12), glance at the highlighted numbers before saving.
- **Tested screen sizes:** 1080p, 1440p, 4K and ultrawide screenshots, plus a laptop screen. Other shapes should work, but if yours doesn't, please open an issue with a screenshot.
- **No sync.** Each PC keeps its own stats. Use **Save backup file** and **Import** to move them.
- **The tracker has to be open** for auto-detect and to catch F12 screenshots. Screenshots taken while it was closed can still be pasted in or chosen later.
- **Not code-signed,** so Windows shows a warning when you install it, and some antivirus programs can be extra cautious with new, unsigned apps.

## Troubleshooting

**Auto-detect keeps saying "Looking for the game".**
Make sure the game is running, then click **Pick the game window** and choose **MHUR**.

**Auto-detect says the game window looks blank.**
The game is probably in a full screen mode the tracker can't see. Switch it to borderless or windowed in the game's display settings.

**A match went to the "to check" list.**
That's normal now and then, usually after a win when confetti hid some numbers. Click **Check**, look over the highlighted numbers and save. Staying on the Rating tab a few seconds longer gives it more chances to confirm everything.

**F12 doesn't take a screenshot.**
The Steam overlay has to be on: Steam > Settings > In Game > Enable the Steam Overlay while in-game. On a laptop, try **Fn + F12** (see the laptop tip above).

**The tracker doesn't react when I press F12.**
Check that **Auto screenshots** says "On" and that the tracker is open. If you use a different screenshot app, click **Change folder** and choose where it saves.

**"Couldn't find the stats in that image."**
Make sure the screenshot is full screen, on the **Rating** tab, with the game in English. If it still won't read, open an issue and attach the screenshot.

**A number came out wrong.**
Fix it before you click Save, or use **Edit** on the match later. If it happens a lot on your setup, please open an issue with the screenshot so the reader can be improved.

**My antivirus flagged the installer.**
New apps that aren't code-signed sometimes get flagged. All the code is in this repo if you want to check it, or build it yourself (see below).

**Still stuck?**
Ask in the [MHUR Tracker Discord](https://discord.gg/9FhGVJVMa) (#bug-reports), or open an issue here.

## How it was made

This whole project was **vibecoded**: I'm a My Hero Ultra Rumble player, not the one who wrote the code. Everything was built in conversations with **Claude**, Anthropic's AI. My part was the idea, deciding what it should and shouldn't do, testing every version in real matches, and sending screenshots and feedback.

How it came together:

1. **A web app inside Claude.** The first version ran as a page inside Claude, with Claude itself reading the results screenshots. That's where the design, the billboard, the character pages, the share card and the comic-style background came from.
2. **Real results screens.** I sent in my own results screenshots, and Claude worked out how the game lays them out, including the points formulas used to catch confetti covering a digit.
3. **A standalone Windows app.** To make it something anyone could download, Claude rebuilt it as a desktop app that doesn't need Claude or the internet. Screenshot reading moved to Tesseract on your own PC, and Claude tested the reader against my screenshots at 1080p, 1440p, 4K, ultrawide and as JPGs.
4. **Playtesting.** We dropped the original match timer once we realized the "Survived for" line already measures how long you played. We also added automatic zeros for rows the game leaves out, and the average time survived stat.
5. **Auto-detect.** A commenter asked why it couldn't just watch the game window instead of waiting for F12. Claude built it as a test copy, I played matches with it, and we tuned it together: checking once a second, no counters on screen, saving on its own only when every number checks out, a to-check list for the rest, and extra looks to get past confetti after a win.

**Built with:** [Electron](https://www.electronjs.org/) (desktop app shell), [Tesseract.js](https://github.com/naptha/tesseract.js) (on-device text reading), plain HTML, CSS and JavaScript (no framework), [Fontsource](https://fontsource.org/) fonts (Bangers, Barlow and Lilita One), and [electron-builder](https://www.electron.build/) for the installer.

## Building it yourself

You only need this if you want to change the code. To just use the app, download the installer from [Releases](../../releases/latest).

1. Install [Node.js LTS](https://nodejs.org).
2. Download or clone this repo.
3. Double-click **Start.bat** (or run `npm install` then `npm start`) to run the app.
4. Double-click **Build installer.bat** (or run `npm run dist`) to make the installer in the `dist` folder.

| File | What it does |
|---|---|
| `main.js` | The app shell: window, saving files, notifications, watching the screenshots folder, finding the game window for auto-detect, running OCR |
| `preload.js` | The small, fixed set of things the app window is allowed to ask for |
| `ocr.js` | Runs Tesseract on the cleaned-up screenshot rows |
| `app/index.html`, `app/app.js` | The tracker itself |
| `app/read.js` | Spots the results screen, finds the BATTLE and SUPPORT rows and turns the text into stats |
| `app/portraits.js` | The built-in character pictures |

## Credits and license

- Code: [MIT License](LICENSE).
- Fonts: Bangers, Barlow and Lilita One, under the SIL Open Font License.
- Text reading: Tesseract.js (Apache 2.0).
- Special tuning names and icons: from [UltraRumble.com](https://ultrarumble.com), the unofficial My Hero Ultra Rumble database (the icons are the game's own), all in one file, `app/specials.js`. Thanks to Kruel for the tool that collects them.
- MY HERO ULTRA RUMBLE and its characters belong to their owners (Bandai Namco, Byking, and the creators of My Hero Academia). This project isn't affiliated with or endorsed by them. The built-in portraits are cropped from the game and all live in one file, `app/portraits.js`; they'll be removed if the rights holders ask.

Found a bug or have an idea? [Open an issue](../../issues), and attach a screenshot if it's about reading the results screen.
