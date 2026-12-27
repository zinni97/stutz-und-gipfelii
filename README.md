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

## Around one table

With two or more people on one device, the game adjusts itself: everyone bids and votes on one shared panel, deals close with a
handshake, pranks stay hidden until the others look away, and invented reactions (“X giggles”) appear only for bots.
**Einstellungen** on the start screen, or **Menü** during a game, changes any of this and also offers real dice
and a picture that turns towards whoever is playing when the device lies flat.

Everyday events never stop the game: they appear in a speech bubble next to the player, as amounts on the board and in the history.
Only real news waits for a tap. **Dorfblatt**, the village paper, collects it once per round.

Tapping a player shows their figure and everything they own on the map.

## Three levels

**Klassisch** has no surprises beyond the cards. **Chaos** adds Berta the cow, votes, events, pranks and a few wild cards.
In **Föhnsturm** most cards are wild (floods, avalanches, earthquakes, land registry mix-ups) and all amounts on cards count double.
The place a disaster hits is drawn by lot, with the same chance for every possible place.

Chaos and Föhnsturm also have:

- **New Year:** once everyone has passed Zahltag, a new law applies until everyone has passed it again.
- **Helvetia on tour:** the woman from the coins turns up somewhere with her suitcase. If she unpacks soon, she is in a good mood;
  if she waits longer than a round, she gets grumpy. What she unpacks applies for three rounds. Whoever lands on her may buy her
  a coffee or carry the suitcase on.

**Genossenschaft** can be switched on for any level: every five rounds everyone pays income tax, and the pot is shared out equally.

**Schnellstart** deals everyone two random places at the start, worth about the same in total. Everyone starts with the same money,
and the first player is drawn by lot.

Tapping the line under the title shows everything that currently applies.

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
| `board.js`, `modelle.js`, `stil-*.js` | 3D board, models and the five art styles |

## Third-party code

[three.js](https://threejs.org) (MIT, loaded from jsDelivr), [PeerJS](https://github.com/peers/peerjs) 1.5.5 (MIT, `peerjs.min.js`), Google Fonts.
