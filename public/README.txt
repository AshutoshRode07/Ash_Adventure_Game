ASH'S ADVENTURE — STATIC DEPLOYMENT PACKAGE
Team Batmobile | PromptVerse Round 2

PACKAGE CONTENTS
- index.html              Landing page with edition links
- standard/index.html     Repaired Standard Edition
- se-edition/index.html   Repaired SE Edition / Developer Play Test Mode

WHAT WAS FIXED
The two HTML files supplied in Ash_Adventure_Game(2).zip contained malformed quote escaping in the shop's generated inline button HTML. This caused JavaScript syntax parsing to fail. The shop markup was rewritten using safer template-string construction in separate repaired copies. The original uploaded ZIP and original HTML files were not overwritten.

CHECKS PERFORMED
- Extracted game JavaScript passes Node.js syntax checks in both editions.
- Isolated smoke tests pass for enemy/chest setup and shop button generation.
- Standard Edition sword, armour and potion purchase handlers passed isolated logic tests.
- SE Edition initial loadout check passed: 1,000 HP, Diamond Sword, Full Diamond Armor, 9,999 coins and 99 potions.
- Full end-to-end browser gameplay testing was not completed in this environment. Test the site in a browser after deployment.

VERCEL DEPLOYMENT
This is a static website. No npm install, build command, framework preset or output directory is required.
Deploy the contents of this folder as the site root. The root page links to:
- /standard/
- /se-edition/

After deployment, open the root URL and test both edition links, movement, combat, chests, shop purchases, potions and the Kong encounter.

IMPORTANT PROVENANCE NOTE
These repaired files are based on the two HTML copies supplied later in Ash_Adventure_Game(2).zip. Their exact byte-for-byte identity with the builds shown in the original competition recordings has not been independently established.
