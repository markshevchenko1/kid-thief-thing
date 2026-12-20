// ===== MAPS =====
// Legend: # wall  . floor  , alt floor  W water/tracks (blocks walking, not sight)
// T tall obstacle (blocks sight)  t low obstacle (blocks walking only)  H hiding spot
// K kid with candy  P player start  V van pickup  C police entrance  G guard start
const MAPS = [
{ id:'park', name:'Sunny Playground', sub:'City Park', theme:'park', grid:[
'##########C###############',
'#P.....,,,,,,......T..H.K#',
'#......,,K,,,..TT......t.#',
'#..tt..,,,,,,..TT........#',
'#..........H.........WWW.#',
'#.H....T........K...WWWW.#',
'#......T....,,,,,....WWW.#',
'#..K........,,,,,..G.....#',
'#....tt.....,,T,,...H....#',
'#...........,,,,,........#',
'#.TT....H...,,,,,..tt....#',
'#.TT...........K.........#',
'#.....G....T.........TT..#',
'#..t.......T....H....TT..#',
'#...H..,,,,,,,...........#',
'#......,,,,,,,..t......H.#',
'#############V############']},
{ id:'class', name:'Room 4B', sub:'Elementary School', theme:'school', grid:[
'##########################',
'#TTTT....,,,,,,....TTTT..#',
'#.........,,,,......K....#',
'#..tt.tt.tt.tt.tt.......H#',
'#..K.................T...#',
'#..tt.tt.tt.tt.tt....T..K#',
'#.........K....G.........#',
'#..tt.Ht.tt.tt.Ht........#',
'#.....K..........K.......#',
'#####.######.######.####.#',
'#........................C',
'#H...H...H...T...H...H...#',
'#........................#',
'#..K.....G..........K....#',
'#P.......................V',
'#.H...H...TT...H...H...H.#',
'##########################']},
{ id:'pool', name:'Splash Zone', sub:'Public Pool', theme:'pool', grid:[
'##########C###############',
'#t.t.t.t........H....TT..#',
'#........K...........TT.K#',
'#..WWWWWWWWWWWWWWW.......#',
'#..WWWWWWWWWWWWWWW..t.t..#',
'#..WWWWWWWWWWWWWWW.......#',
'#K.WWWWWWWWWWWWWWW...H...#',
'#..WWWWWWWWWWWWWWW.......#',
'#.......K........T..G....#',
'#..H.........t.t.T.......#',
'#....t.t.t...........WWW.#',
'#..........H.....K...WWW.#',
'#.TT...G.............WWW.#',
'#.TT.........t.t.t.....H.#',
'#P.....H......,,,,,......#',
'#.............,,,,,...K..#',
'#############V############']},
{ id:'mall', name:'Megamall', sub:'Shopping Mall', theme:'mall', ease:{ spd:.88, view:.85, pol:-1, corner:false }, grid:[
'##########################',
'#..K..#..T..#.....#.K..T.#',
'#.....#.....#..K..#......#',
'#TT...#..H..#.....#TT....#',
'###.#####.#####.#####.####',
'C........................#',
'#..tt....T...WWW...T..H..#',
'#..H.....T...WWW...T..G..#',
'#.....K......WWW......K..#',
'#tt....G..H.......tt.....#',
'###.#####.#####.#####.####',
'#.....#.T...#..K..#......#',
'#.K...#.....#.....#..H...#',
'#..TT.#..H..#..TT.#...K..#',
'#P....#.....#.....#......V',
'#.....#.....#.....#..TT..#',
'##########################']},
{ id:'market', name:'FreshCo Aisles', sub:'Supermarket', theme:'market', grid:[
'##########C###############',
'#.......................K#',
'#.TTTTTT.TTTTTT.TTTTTT...#',
'#....K...................#',
'#.TTTTTT.TTTTTT.TTTTTT.H.#',
'#..........H....G....K...#',
'#.TTTTTT.TTTTTT.TTTTTT...#',
'#...H.......K............#',
'#.TTTTTT.TTTTTT.TTTTTT.t.#',
'#..................H...t.#',
'#.TTTTTT.TTTTTT.TTTTTT...#',
'#.......K.......G........#',
'#.......................H#',
'#.tt.tt.tt.....TTTTT..K..#',
'#P.......H...............#',
'#.tt.tt.tt..........,,,,,#',
'############V#############']},
{ id:'library', name:'Hush Hall', sub:'City Library', theme:'library', grid:[
'##########################',
'#TTT.TTT.TTT..K..TTT.TTT.#',
'#........................#',
'#TTT.TTT.TTT.tt..TTT.TTT.#',
'#...K.........H..........#',
'#TTT.TTT.TTT.tt..TTT.TTT.C',
'#..........H.......K.....#',
'#,,,,,,,,,,,,,,,,,,,,,,,,#',
'#,,tt,,tt,,K,,tt,,tt,,H,,#',
'#,,,,,,,G,,,,,,,,,,G,,,,,#',
'#.......K..........H.....#',
'#TTT.TTT.TTT..TTT.TTT.TTT#',
'#........................#',
'#TTT.TTH.TTT..TTT.TTT.TTT#',
'#P..........K.......K....#',
'#.......H................#',
'##########V###############']},
{ id:'tower', name:'Apex Tower, Floor 88', sub:'Skyscraper Office', theme:'office', grid:[
'######################C###',
'#P....#.....H.....#......#',
'#.....#..t.t.t....#..K...#',
'#..K..#..........T#......#',
'#.....###.#####.###..TT..#',
'#........................#',
'#.TTT.tt..TTT.tt..TTT.tt.#',
'#.T.H.....T.K.....T.H....#',
'#.TTT.tt..TTT.tt..TTT.tt.#',
'#..........G.............#',
'#.TTT.tt..TTT.tt..TTT.tt.#',
'#.T.K.....T.H.....T.K....#',
'#.TTT.tt..TTT.tt..TTT.tt.#',
'#....G...................#',
'#..H....,,,,,,,,,,,...K..#',
'#.......,,,tttt,,,,....H.V',
'##########################']},
{ id:'cinema', name:'Starlight Cinema', sub:'Movie Theater', theme:'cinema', grid:[
'##########################',
'#WWWWWWWWWWWWWWWWWWWWWWWW#',
'#........................#',
'#.tttttttt....tttttttt.H.#',
'#.....K.........K........#',
'#.tttttttt....tttttttt...#',
'#H.........G.............#',
'#.tttttttt....tttttttt...#',
'#..........K.........K...#',
'####.####.######.####.####',
'#,,,,,,,,,,,,,,,,,,,,,,,,#',
'#,TTTTTT,,,,H,,,,,,,TT,,,C',
'#,,,,,,,,,,,,,,,G,,,TT,K,#',
'#,,K,,,t,,,t,,,t,,,,,,,,,#',
'#P,,,,,,,,,,,,,,,,,,,,H,,#',
'#,,,,H,,,,,,,,,,K,,,,,,,,#',
'###########V##############']},
{ id:'station', name:'Central Station', sub:'Train Station', theme:'station', grid:[
'##########################',
'#WWWWWWWWWWWWWWWWWWWWWWWW#',
'#WWWWWWWWWWWWWWWWWWWWWWWW#',
'#..T.....T.....T.....T...#',
'#.K..t.t...H.....t.t...K.#',
'#..T.....T.....T.....T...#',
'#WWWWWWWWWWW..WWWWWWWWWWW#',
'#WWWWWWWWWWW..WWWWWWWWWWW#',
'#..T...K.T..G..T.....T...#',
'#...t.t....H....t.t..K...#',
'#..T.....T.....T.....T...#',
'#######.#######.####.#####',
'#,,,,,,,,,,,,,,,,,,,,,,,,#',
'#,HHH,,TT,,,,K,,,,TT,,HH,C',
'#P,,,,,,,,,,G,,,,,,,,,,,,#',
'#,,,,K,,,t,t,t,,,,,,,,K,,#',
'#################V########']},
{ id:'museum', name:'Grand Museum', sub:'History Museum', theme:'museum', grid:[
'##########################',
'#..T..K..T..#..T.....T..K#',
'#...........#............#',
'#.H...TT....#...TTTT..H..#',
'#....tTTt...#...TTTT.....#',
'#.K...tt....#.....K......#',
'#####.####.###.####.######',
'#........................C',
'#.T.t.T.t.T....T.t.T.t.T.#',
'#....H..........K....H...#',
'#####.####.###.####.######',
'#.....T.....#.....TT.....#',
'#..K..T..G..#..H..TT..K..#',
'#.....T.....#............#',
'#P...H......#..t..t..t...#',
'#.....K.....#.....G.....H#',
'################V#########']},
{ id:'funpark', name:'Wonderland Fair', sub:'Amusement Park', theme:'fair', grid:[
'##########C###############',
'#.......,,,,,,.....TTT..K#',
'#.TTT...,,,,,,..H..TTT...#',
'#.TTT..K,,,,,,.....TTT...#',
'#.TTT...,,,,,,...........#',
'#.....H.,,,,,,..t.t.t.H..#',
'#,,,,,,,,,,,,,,,,,,,,,,,,#',
'#,,,,,,,,,,,K,,,,,,,,,,,,#',
'#.t.t.t.,,,,,,...WWWWW...#',
'#.......,,,,,,..WWWWWWW..#',
'#..TT.K.,,G,,,..WWWWWWW.K#',
'#..TT...,,,,,,...WWWWW...#',
'#.......,,,,,,....H......#',
'#.H..TTT,,,,,,.TT.....G..#',
'#P...TTT,,,,,,.TT..K..H..#',
'#.......,,,,,,...........#',
'##############V###########']},
{ id:'airport', name:'Skyport Terminal', sub:'International Airport', theme:'airport', grid:[
'##########################',
'#.TTTT.TTTT.TTTT.TTTT..K.#',
'#........................#',
'#..K....H.......H......K.#',
'#.tttttt..tttttt..tttttt.#',
'#........................#',
'#.tttttt..tttttt..tttttt.#',
'#..........G.......K.....C',
'#,,,,,,,,,,,,,,,,,,,,,,,,#',
'#,,WWWWWWW,,,,,,WWWWWWW,,#',
'#,,WWWWWWW,,H,,,WWWWWWW,,#',
'#,,WWWWWWW,,,,,,WWWWWWW,,#',
'#,,,,,,,,,,,,,,,,,,,K,,,,#',
'#..H...TT.....G....TT..K.#',
'#P.....TT....K.....TT..H.#',
'#........................#',
'################V#########']},
];
// Interactive tutorial level (not part of the map list)
const TUT_MAP = { id: 'tutorial', name: 'Training Park', sub: 'Tutorial', theme: 'park', grid: [
'##########C###############',
'#........................#',
'#..TT..........TT........#',
'#..TT..........TT....t...#',
'#.......................O#',
'#.P..............K.......#',
'#........................#',
'#..t.........H...........#',
'#........................#',
'#....TT..............K...#',
'#....TT..................#',
'#.....H........TT........#',
'#..............TT....t...#',
'#.........O..............#',
'#........................#',
'#........................#',
'####################V#####'], vents: [[[10, 13], [24, 4]]] };

// ===== EXTRA EXITS + VENTS (placed automatically, the same every time) =====
// X = side exit / manhole on the border (alt entry + alt escape), O = crawl vent (pairs)
(function augmentMaps() {
  const W = 26, H = 17, walk = c => '.,KPVCGO'.includes(c);
  for (const m of MAPS) {
    const g = m.grid.map(r => [...r]);
    let P, V, C; g.forEach((r, y) => r.forEach((c, x) => { if (c === 'P') P = [x, y]; if (c === 'V') V = [x, y]; if (c === 'C') C = [x, y]; }));
    const D = [...Array(H)].map(() => Array(W).fill(-1)); const q = [P]; D[P[1]][P[0]] = 0;
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < H && D[ny][nx] < 0 && walk(g[ny][nx])) { D[ny][nx] = D[y][x] + 1; q.push([nx, ny]); } } }
    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    // side exit: a border wall with reachable floor right inside, far from the van, police door and start
    let best = null, bs = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1, corner = (x === 0 || x === W - 1) && (y === 0 || y === H - 1);
      if (!edge || corner || g[y][x] !== '#') continue;
      const ix = x === 0 ? 1 : x === W - 1 ? W - 2 : x, iy = y === 0 ? 1 : y === H - 1 ? H - 2 : y;
      if (!(D[iy][ix] >= 0) || !'.,'.includes(g[iy][ix])) continue;
      const s = Math.min(far([x, y], V), far([x, y], C) * .8) + far([x, y], P) * .3;
      if (far([x, y], V) < 8 || far([x, y], C) < 5) continue;
      if (s > bs) { bs = s; best = [x, y]; }
    }
    if (best) g[best[1]][best[0]] = 'X';
    // vents: two pairs of floor grates far apart, tucked next to a wall
    const cands = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (g[y][x] !== '.' || !(D[y][x] >= 0)) continue;
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => g[y + dy][x + dx]);
      if (nb.filter(walk).length < 2 || !nb.includes('#')) continue;
      if (far([x, y], P) < 3 || far([x, y], V) < 3 || far([x, y], C) < 3 || (best && far([x, y], best) < 3)) continue;
      cands.push([x, y]);
    }
    const used = [];
    for (let pair = 0; pair < 2 && cands.length > 4; pair++) {
      let A = null, B = null, bd = 0;
      for (let i = 0; i < cands.length; i += 2) for (let j = i + 1; j < cands.length; j += 3) {
        const a = cands[i], b = cands[j]; if (used.some(u => far(u, a) < 6 || far(u, b) < 6)) continue;
        const d = far(a, b); if (d > bd && d < 20) { bd = d; A = a; B = b; }
      }
      if (A && bd > 9) { g[A[1]][A[0]] = 'O'; g[B[1]][B[0]] = 'O'; used.push(A, B); m.vents = (m.vents || []).concat([[A, B]]); }
    }
    m.grid = g.map(r => r.join(''));
  }
})();
