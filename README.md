# SaunaSizer for Joomla

A sauna heater size calculator module for Joomla 4.4 and 5. Put it in any module position and visitors can work out what size heater a sauna room needs.

- Room size in feet and inches or in meters
- Adds the heater makers' allowance for glass, stone, tile, brick and concrete
- Multiplies the volume for bare log walls
- Electric heater: a power range in kW. Wood-burning stove: the calculated volume to shop by
- Shows the same room under the Harvia, HUUM and HUUM North American rules side by side
- Works in a narrow sidebar and in a wide content position
- Every visible word is in the en-GB language file, so it can be translated or overridden
- No outside requests, no cookies, no database tables

**Download, install steps and full documentation:** https://divelux.github.io/saunasizer-joomla/

![SaunaSizer module on a Joomla 5 site](shots/module-desktop.png)

## Install

1. Download `dist/mod_saunasizer-1.0.0.zip` (or the file from the documentation page).
2. Joomla administrator: **System → Install → Extensions → Upload Package File**.
3. **Content → Site Modules → New → SaunaSizer - Sauna Heater Size Calculator**, pick a position and menu assignment, save.

Updates arrive through the Joomla updater (`updates.xml` in this repository).

## How the size is worked out

All numbers come from the heater makers' published sizing guidance:

1. Room volume = length × width × ceiling height, inside the hot room.
2. Each m² of uninsulated glass or masonry adds 1.2 m³ (Harvia). HUUM uses 1.0, the HUUM North American sheet 1.5. The result uses 1.2 and the table shows all three.
3. Bare log walls: room volume × 1.5 (Harvia).
4. Electric heaters: 1 kW per m³ of calculated volume (top of the range, Harvia and HUUM) down to 1 kW per 50 cu ft (bottom, matches Harvia's 8.5 m³ → 6 kW example).
5. Wood-burning stoves are chosen by room volume, so no kW figure is given.

This is a rule-of-thumb estimate. The module tells visitors to confirm with the heater manufacturer and a licensed electrician.

## Files

| Path | What it is |
| --- | --- |
| `mod_saunasizer/` | The module source (what goes into the ZIP) |
| `mod_saunasizer/media/js/heater.js` | Sizing rules, pure functions |
| `mod_saunasizer/media/js/saunasizer.js` | The interface; supports several calculators on one page |
| `build.sh` | Builds the ZIP and writes its SHA-256 into `updates.xml` |
| `tests/equivalence.js` | Checks the sizing numbers against the reference calculator |
| `index.html` | The documentation and download page |

## Support

Questions and bug reports: [GitHub issues](https://github.com/divelux/saunasizer-joomla/issues).

## License

GNU General Public License version 2 or later. See `LICENSE`.

Made by [DIVELUX](https://diveluxsaunahat.com), a small family brand in Irvine, California that makes handmade wool sauna hats. Joomla! is a trademark of Open Source Matters, Inc.; this project is not affiliated with or endorsed by it.
