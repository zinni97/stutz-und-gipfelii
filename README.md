# Stutz & Gipfeli

Ein Schweizer Würfel- und Handelsspiel in 3D: Orte kaufen, ersteigern, tauschen, ausbauen und Miete kassieren.
Allein gegen Bots, zu viert an einem Gerät oder online mit Freunden.

**[Jetzt spielen](https://zinni97.github.io/stutz-und-gipfelii/)**

## Play online

1. One person opens the page, picks **Online mit Freunden → Neuen Raum eröffnen** and shares the link.
2. The others open the link, type a name and press **Mitspielen**.
3. The person who opened the room starts the game and keeps the page open: the game runs in their browser.

There are no accounts and no game server. Browsers talk to each other directly (WebRTC). The free public
[PeerJS](https://peerjs.com) service only introduces them to each other. If someone drops out, a bot plays for them
after 30 seconds, and they get their seat back by joining again with the same link. If the host reloads, **Raum fortsetzen** reopens the room.

## Hosting

Plain static files, no build step. On GitHub: **Settings → Pages → Deploy from a branch → `main`, `/ (root)`**.
To try it locally:

```bash
python3 -m http.server 8000
```

## Files

| File | Content |
| --- | --- |
| `data.js` | Board, prices, rents, figures |
| `texte.js` | Cards, votes, events, pranks and all sayings |
| `game.js` | Rules, bots, screens, online host and guest |
| `net.js` | Connection between browsers |
| `board.js`, `modelle.js`, `stil-*.js` | 3D board, models and the three art styles |

## Third-party code

[three.js](https://threejs.org) (MIT, loaded from jsDelivr), [PeerJS](https://github.com/peers/peerjs) 1.5.5 (MIT, `peerjs.min.js`), Google Fonts.
