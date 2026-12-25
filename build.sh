#!/bin/sh
# Builds index.html (the playable game) from the files in src/
cd "$(dirname "$0")/src"
{ cat head.html; echo '<script>'; echo '{'; cat maps.js art.js people.js floors.js scenery.js game.js story.js modes.js sneak.js folk.js vault.js security.js pranks.js perf.js fx.js music.js mugs.js ui.js; echo '}'; echo '</script>'; echo '</body></html>'; } > ../index.html
