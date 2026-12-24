# Streaming History

[Open Streaming History](https://coolcode.ca/streaminghistory/) · [Worked example](https://coolcode.ca/streaminghistory/#event=spotify-canada) · [Data](web/data/events.json)

Rewind music streaming history. Compare services, see when they reached Canada and follow what happened to listeners’ libraries.

<!-- coolcode:guide -->
Start with Spotify’s Canadian launch. Follow other milestones for the same service, then compare its dates with a second service. Look for moves across platforms, including the route from Google Play Music to YouTube Music. Each record links to its evidence.
<!-- /coolcode:guide -->

## From live audio to streaming catalogues

[Read about a patio concert in 1993](https://coolcode.ca/streaminghistory/#event=mbone-concert), [see what Canadian listeners could buy before iTunes](https://coolcode.ca/streaminghistory/#event=puretracks) or [compare the US and Canadian dates](https://coolcode.ca/streaminghistory/#launch-gaps).

The timeline starts with an Internet audio experiment in 1992 and covers live performances, players, formats, online radio, downloads and subscriptions. The [IETF glossary](https://datatracker.ietf.org/doc/rfc1983/) and [the band’s concert notes](https://www.std.org/text/live.html) document the early network. The [Copyright Board of Canada](https://decisions.cb-cda.gc.ca/cb-cda/decisions/en/366598/1/document.do#page=3) places Puretracks and Archambaultzik before the Canadian iTunes Store.

The chart pairs a named release or feature across markets. The iTunes Music Store opened in Canada 584 days after the US launch. For Spotify, the US record supplies a month, so the wait ranges from 1,157 to 1,187 days. The solid portion shows the minimum elapsed days and the striped extension shows the uncertainty. The calculations use calendar days in UTC, subtracting the latest possible US date from the earliest Canadian one for the minimum and reversing those endpoints for the maximum. Matching products may have different licences, versions or catalogues.

## Data and coverage

Each entry represents a music milestone. A market launch is local to the named market. Sales, retirements and transfer deadlines are separate events. A transaction alone cannot establish a shutdown. Filtered counts describe only this selection. Dates follow the source precision. This is a historical guide, with no current price or availability claims.

The curated December 23, 2026 edition has a direct HTTPS source on every entry. Each change is summarized in original wording. The sources can change independently. No live collector runs. A source link opens the publisher’s website. Browser searches run in memory. CoolCode counts aggregate page opens by public tool ID. Only public record identifiers are used in share links.

## Expand or customize

Edit [the records](web/data/events.json) in the existing format. Use a unique lowercase hyphenated ID, a date in ISO year, month or day precision, the precise event scope and an archival or primary source. Check both the date and the limitations before adding a record. New entries, filters and years populate from the data. Keep existing IDs stable for saved links. To add a chart row, add a label and the two matching event IDs under pairs using us and canada. Use the same service and event type, with the US release first. Set the default and review date in [settings](web/data/settings.json). Retain prior editions through Git history. Update visible examples and regression checks if their facts change.

The static build runs offline with Node 24 and Python 3.12.

    node --test tests/*.test.mjs
    python3 -m unittest discover -s tests -v
    python3 scripts/build.py
    python3 -m http.server 8000 --directory dist

To check browser behaviour run the following from the repo root. Set CHROMIUM_PATH to use an existing Chromium binary and skip browser installation.

    python3 -m pip install -r tests/browser-requirements.txt
    python3 -m playwright install chromium
    python3 tests/browser_smoke.py

Pull requests check the build. Pushing a reviewed change to main runs the same tests, packages dist and publishes through the Pages workflow. Do not commit dist. Verify the live example, download and source links. For catalogue changes follow the [CoolCode tool lifecycle](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md).
