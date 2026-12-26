// The game over http, so that the sound files in audio/ load (a page opened from a folder may not read them)
const http = require('http'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..');
module.exports = () => new Promise(ok => { const s = http.createServer((q, r) => fs.readFile(path.join(root, decodeURI(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': q.url.includes('.mp3') ? 'audio/mpeg' : 'text/html' }); r.end(d); })).listen(0, () => ok({ url: `http://localhost:${s.address().port}/index.html`, close: () => s.close() })); });
