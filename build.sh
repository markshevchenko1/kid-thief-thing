#!/bin/sh
# Builds index.html (the playable game) from the files in src/
cd "$(dirname "$0")/src"
{ cat head.html; echo '<script>'; echo '{'; cat maps.js art.js people.js floors.js scenery.js game.js story.js modes.js rerun.js sneak.js folk.js witness.js outfit.js vault.js loot.js security.js radio.js pranks.js work.js heist.js storm.js train.js perf.js fx.js shader.js music.js voicedata.js voice.js sets.js paper.js gear.js mugs.js ui.js; echo '}'; echo '</script>'; echo '</body></html>'; } > ../index.html
