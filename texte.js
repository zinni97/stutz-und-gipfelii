// Alle Karten, Ereignisse und Sprüche. Jede Liste wird gemischt und erst neu aufgelegt, wenn alles einmal dran war.
// Karten: {m:Geld, each:von allen (+) / an alle (−), all:alle erhalten, to:Feld, near:nächstes Feld dieser Gruppe, back:Schritte, skip, wash, key:Waschküchenschlüssel, per:Kosten je Ausbaustufe}
const IDEAS = [
  ['Du bestellst in Zürich einen Kaffee. Mit Gipfeli. Und Rahm!',{m:-140}],
  ['«Nur schnell eis go zieh.» Es ist jetzt Mittwoch.',{skip:1}],
  ['Du steigst in Olten um. Niemand weiss, warum.',{to:7}],
  ['Brot im Fondue verloren! Du zahlst allen einen Kirsch.',{each:-70}],
  ['Drittes Raclette, viertes Raclette … du kugelst bergab.',{back:3}],
  ['Berta hat dein Zelt gefressen. Die Versicherung zahlt tatsächlich.',{m:290}],
  ['Mit Flipflops Richtung Matterhorn. Der Heli war nicht gratis.',{m:-290}],
  ['Du hast auf der Wanderung alle 214 Leute gegrüsst. Grüezi-Bonus!',{m:220}],
  ['Alphorn-Solo um sechs Uhr früh. Die Nachbarn legen zusammen, damit du aufhörst.',{each:70}],
  ['Du folgst einem Wanderwegweiser: «Bern, 4 Std.» Es waren neun.',{to:36}],
  ['Fasnacht! Du stehst um fünf Uhr früh als Banane verkleidet da. Und bist trotzdem pünktlich.',{m:120}],
  ['Du hast das Halbtax vergessen. Und das Billett. Und die Ausrede.',{m:-240}],
  ['Im Skischuh vom letzten Winter steckt noch Geld. Es riecht auch so.',{m:100}],
  ['«Das Wetter hält», sagst du. Um 05.40 Uhr stehst du auf dem Jungfraujoch im Schneesturm.',{to:41}],
  ['Du nimmst die letzte Talfahrt. Sie war vor zehn Minuten.',{skip:1}],
  ['Beim Jassen «Undenufe» gesagt und «Obenabe» gemeint. Du zahlst die Runde.',{each:-50}],
  ['Dein selbst gebrannter Zwetschgenschnaps gewinnt Bronze. In der Kategorie Lösungsmittel.',{m:190}],
  ['Nur schnell in den Baumarkt. Du besitzt jetzt einen Rasentraktor. Und einen Balkon.',{m:-310}],
  ['Mit dem Velo über den Gotthard! Du schaffst es bis zum ersten Kreisel.',{back:2}],
  ['Im Nebel falsch abgebogen. Auf dem Schild steht «Davos».',{to:21}],
  ['Du verkaufst drei Touristen einen echten Stein vom Matterhorn. Er ist aus deinem Garten.',{m:260}],
  ['Hitzetag! Du rennst in die Badi, obwohl Rennen in der Badi verboten ist.',{to:19}],
  ['Du darfst im Postauto einmal das Dreiklanghorn drücken. Lebensziel erreicht, du fährst weiter.',{near:'linie'}],
  ['Du teilst die Rechnung auf den Rappen genau auf. Alle sind beeindruckt. Und zahlen.',{each:50}],
  ['Der Schwingerkönig gibt dir die Hand. Du bekommst sie in Gips zurück.',{m:-160}],
  ['Im Hosensack findest du einen Ersatzschlüssel für die Waschküche. Seit wann hast du den?',{key:1}],
  ['Openair im Dauerregen. Das Zelt ist weg, die Gummistiefel auch, die Stimmung war super.',{m:-210}],
  ['Zwei Stunden lang erklärst du einer Reisegruppe den Unterschied zwischen Schweden und der Schweiz. Trinkgeld!',{m:170}],
  ['«Chunsch au?» «Ja, villicht.» Das heisst nein. Du bleibst sitzen.',{skip:1}],
  ['Du sammelst drei Kilo Pilze. Die Pilzkontrolle lässt dir einen.',{m:-90}]
];
const POSTS = [
  ['Ihr Kehrichtsack trug keine Gebührenmarke. Wir haben ihn geöffnet. Wir wissen alles.',{m:-190}],
  ['Karton nicht gebündelt. Schnur vorhanden, Knoten mangelhaft.',{m:-120}],
  ['Steuerrückerstattung. Das ist kein Witz.',{m:360}],
  ['Ihre Krankenkassenprämie steigt. Überraschung!',{m:-260}],
  ['Glas entsorgt. An einem Sonntag. Der Nachbar hat Fotos.',{wash:1}],
  ['Der Zug hatte drei Minuten Verspätung. Die Nation trauert, alle erhalten Trostgeld.',{all:100}],
  ['Sie haben das Jassturnier gewonnen. Mit fremden Karten, sagt Ueli.',{each:80}],
  ['Zivilschutzkeller kontrolliert: kein Notvorrat, dafür 180 Flaschen Merlot.',{m:-170}],
  ['Der Heimatschutz zählt Ihre Fensterläden nach. Jeder Ausbau kostet.',{per:70}],
  ['Ihr Apéro wurde als Kulturgut anerkannt. Der Kanton gratuliert.',{m:240}],
  ['Lohn zu früh überwiesen. Behalten Sie ihn, die Rückbuchung braucht ein Formular.',{to:0}],
  ['Parkbusse. Sie standen vier Minuten zu lang, aber dafür sehr gerade.',{m:-120}],
  ['Ihre Hecke misst 1,21 Meter. Erlaubt sind 1,20. Der Zentimeter geht auf Sie.',{m:-150}],
  ['Rasenmähen um 12.04 Uhr. Die Mittagsruhe hat Ihren Namen notiert.',{m:-100}],
  ['Beitragslücke gefunden. Im Sofa. Der Betrag gehört Ihnen.',{m:180}],
  ['Feuerwehr-Ersatzabgabe. Ja, Sie sind in der Feuerwehr. Bitte trotzdem.',{m:-200}],
  ['Die Gemeinde verteilt den Überschuss. Alle reiben sich die Augen.',{all:120}],
  ['Sie wurden in die Schulpflege gewählt. Sie waren nicht an der Versammlung. Genau deshalb.',{skip:1}],
  ['Quartierfest! Sie bringen den Kartoffelsalat. Für 140 Leute.',{each:-60}],
  ['Ihre Einsprache gegen die Einsprache wurde gutgeheissen.',{m:210}],
  ['Im Couvert liegt ein Waschküchenschlüssel. Kein Absender. Fragen Sie nicht.',{key:1}],
  ['Baukontrolle: Ihr Gartenhäuschen hat drei Stockwerke und eine Tiefgarage.',{per:60}],
  ['Lottomatch des Turnvereins: Sie gewinnen einen Schinken. Sie verkaufen ihn mit Gewinn.',{m:160}],
  ['Vorladung aufs Steueramt. Nehmen Sie einen Stuhl mit.',{to:24}],
  ['Ihr Heimatschein liegt seit 1987 in Basel. Abholung nur persönlich.',{to:8}],
  ['Die Hundesteuer ist fällig. Sie haben keinen Hund? Beweisen Sie das.',{m:-130}],
  ['Ihr Velo wurde gefunden. Im Rhein. Es fährt noch.',{m:110}],
  ['Betreibung versehentlich an Sie verschickt. Zur Entschuldigung: ein Kugelschreiber mit Gemeindewappen und Geld.',{m:230}],
  ['Ihr Inserat war erfolgreich: Alle kaufen Ihre Fonduegabeln. Einzeln.',{each:60}],
  ['Umleitung wegen Baustelle. Die Baustelle ist älter als Sie.',{back:4}]
];

// Wilde Karten: kommen in Chaos und Föhnsturm dazu (wie oft, steht in CHAOS.wild). u: Zwischenfall aus UNFUG
const WILDE_IDEEN = [
  ['Du hängst in der Ferienwohnung nur schnell ein Bild auf. Mit dem Presslufthammer.',{u:'riss'}],
  ['Du willst herausfinden, ob eine Wand tragend ist. Sie war es.',{u:'riss'}],
  ['Du holst die Guggenmusik zum Proben ins Treppenhaus. Alle 48 Leute und die Pauke.',{u:'riss'}],
  ['Auf dem Rad an der Schleuse steht «Nicht drehen». Du drehst.',{u:'flut'}],
  ['Du lässt ein Vollbad ein und schläfst auf dem Sofa ein. Drei Tage lang.',{u:'flut'}],
  ['Du jodelst am Steilhang. Es antwortet jemand. Es ist der Schnee.',{u:'lawine'}],
  ['Du stellst die Schneekanone auf Stufe zehn. Dann bricht der Schalter ab.',{u:'lawine'}],
  ['Du machst im Gotthard Durchzug, weil es so stickig ist.',{u:'boe'}],
  ['Du lässt bei Föhn einen Drachen steigen. Er nimmt alle mit.',{u:'boe'}],
  ['Du stellst ein Foto ins Netz und schreibst «Geheimtipp» dazu.',{u:'fest'}],
  ['Nach dem dritten Kafi Luz verrätst du einem Reiseführer deinen Lieblingsort.',{u:'fest'}],
  ['Du wettest, dass der ganze Turnverein nicht gleichzeitig hüpfen kann. Er kann.',{u:'beben'}]
];
const WILDE_POST = [
  ['Die Gemeinde bohrt nach Erdwärme. In Basel hat das ja auch bestens geklappt.',{u:'beben'}],
  ['Das Kraftwerk spült heute den Stausee. Wir bitten um Verständnis und Gummistiefel.',{u:'flut'}],
  ['Der Zivilschutz findet den Schlüssel zum Sandsackkeller nicht. Das Wasser findet den Weg allein.',{u:'flut'}],
  ['Baukontrolle mit dem Vorschlaghammer. Wir wollten nur sichergehen.',{u:'riss'}],
  ['Hagelzug über dem Mittelland. Die Versicherung schickt einen Blumenstrauss.',{u:'riss'}],
  ['Lawinensprengung um 6 Uhr. Die Sprengmeisterin hat 5 Uhr verstanden.',{u:'lawine'}],
  ['Finanzausgleich! Die Formel hat elf Variablen, das Ergebnis ist einfach.',{u:'ausgleich'}],
  ['Einladung zum Solidaritätsfonds. Der Einzahlungsschein liegt bei. Er ist schon ausgefüllt.',{u:'ausgleich'}],
  ['Das Grundbuch wurde digitalisiert. An einem Freitagnachmittag.',{u:'akten'}],
  ['Der Notar hatte die Brille verlegt und trotzdem unterschrieben.',{u:'akten'}],
  ['Der Kanton plant eine Umfahrung der Umfahrung. Sie führt durch Ihr Wohnzimmer.',{u:'strasse'}],
  ['Auf Ihrem Grundstück lebt ein seltener Molch. Er hat bereits einen Anwalt.',{u:'strasse'}],
  ['Der Turnverein hat eine Wette verloren und baut bei Ihnen gratis weiter.',{u:'fron'}],
  ['Ihr Fertighaus wurde geliefert. Sie haben keines bestellt. Es steht schon.',{u:'fron'}],
  ['In Ihrem Schutzraum stand noch eine Kiste. Inhalt: Militärbiskuits und Bargeld.',{m:250,kiste:1}]
];

// Wirkung von Gesetzen, Ereignissen, Neujahrsgesetzen und Helvetias Koffer: miete:[Faktor, …Gruppen (leer = alle)], stufe:[von, bis, Faktor] nach Ausbau, orte:['wasser'|'berge', Faktor], region:Faktor für die Region, in der Helvetia steht, bau:Faktor, lohn:Zuschlag, vignette:0, ampel:1 (Passstrasse nur bei gerader Zahl), t30:1
const VOTES = [
  {n:'Mietpreisbremse',d:'Alle Mieten werden halbiert.',miete:[.5]},
  {n:'Kuhglocken-Obligatorium',d:'Alpenluft wird teurer: doppelte Miete in Hochalpen und Graubünden.',miete:[2,'hoch','grau']},
  {n:'Tempo 30 überall',d:'Es zählt nur noch der höhere Würfel.',t30:1},
  {n:'13. Monatslohn',d:'Der Zahltag bringt 850 statt 500 Stutz.',lohn:350},
  {n:'Gratis-Vignette',d:'Die Passstrasse kostet nichts mehr. Gestaut wird trotzdem.',vignette:0},
  {n:'Fensterladen-Initiative',d:'Nur noch dunkelgrün. Ausbauen kostet anderthalb Mal so viel.',bau:1.5},
  {n:'Beschleunigtes Bauverfahren',d:'Einsprachen nur noch schriftlich und in Reimform. Ausbauen kostet die Hälfte.',bau:.5},
  {n:'Röstigraben-Zoll',d:'Wer hinüber will, zahlt: doppelte Miete in der Romandie.',miete:[2,'west']},
  {n:'Generalabo für alle',d:'Der öffentliche Verkehr kostet keine Miete mehr.',miete:[0,'linie']},
  {n:'Sonntagsverkauf',d:'Züri hat immer offen: doppelte Miete an Langstrasse und Paradeplatz.',miete:[2,'zueri']},
  {n:'Grotto-Pflicht',d:'Einmal pro Woche Polenta am Granittisch. Doppelte Miete im Tessin.',miete:[2,'sued']},
  {n:'Käsefachstrategie 2050',d:'Der Bund fördert Löcher. Doppelte Miete im Herzland, halbe in Züri.',miete:[2,'herz']}
];
const EVENTS = [
  {n:'Street Parade',d:'Eine Million Leute, zusammen ein Kleidungsstück. Doppelte Miete in Züri.',miete:[2,'zueri']},
  {n:'Morgestraich',d:'Vier Uhr früh, alle Lichter aus, alle hellwach. Doppelte Miete in Jura und Basel.',miete:[2,'jura']},
  {n:'Viehschau',d:'Berta wird Zweite. Reden wir nicht darüber. Doppelte Miete in der Ostschweiz.',miete:[2,'ost']},
  {n:'Kastanienfest',d:'Das halbe Land steht am Gotthard, um im Süden Marroni zu essen. Doppelte Miete im Tessin.',miete:[2,'sued']},
  {n:'Winzerfest',d:'Nur degustieren, niemand schluckt. Alle lügen. Doppelte Miete in der Romandie.',miete:[2,'west']},
  {n:'Zibelemärit',d:'Bern riecht nach Zwiebeln und Konfetti. Doppelte Miete im Herzland.',miete:[2,'herz']},
  {n:'Weltgipfel in Davos',d:'240 Privatjets für eine Rede über Verzicht. Doppelte Miete in Graubünden.',miete:[2,'grau']},
  {n:'Pulverschnee',d:'Plötzlich sind alle krankgeschrieben. Doppelte Miete in den Hochalpen.',miete:[2,'hoch']},
  {n:'Föhnsturm',d:'Bergbahnen zu, Kopfweh bei allen. Keine Miete in den Hochalpen.',miete:[0,'hoch']},
  {n:'Gleisarbeiten in Olten',d:'Bahnersatzbusse fürs ganze Land. Der öffentliche Verkehr kostet nichts.',miete:[0,'linie']},
  {n:'Stromausfall',d:'Jemand hat zwei Raclette-Öfen gleichzeitig eingesteckt. Keine Miete bei den Werken.',miete:[0,'werk']},
  {n:'Käseschwemme',d:'Gebaut wird jetzt mit Emmentaler. Ausbauen kostet die Hälfte.',bau:.5},
  {n:'Bauferien',d:'Alle Handwerker sind in Rimini. Ausbauen kostet das Doppelte.',bau:2},
  {n:'Nebelmeer',d:'Unten grau, oben Selfies. Halbe Miete im Herzland und in Züri.',miete:[.5,'herz','zueri']},
  {n:'Nationalbankgewinn',d:'Niemand versteht es, alle nehmen es. 200 Stutz für alle.',jetzt:'geld',x:200},
  {n:'Bundesfeier',d:'Raketen, Cervelat, Zuckerstock. Kostet alle 120 Stutz und einen Gartenstuhl.',jetzt:'geld',x:-120},
  {n:'Zügeltag',d:'Das ganze Land zieht um. Alle Figuren tauschen den Platz.',jetzt:'zuegeln'}
];

// Neues Jahr, neues Gesetz: gilt, bis wieder alle am Zahltag vorbei sind
const JAHRE = [
  {n:'Gotthard gratis',d:'Der Bund schenkt allen eine Vignette. Die Passstrasse kostet nichts mehr.',vignette:0},
  {n:'Ampel am Gotthard',d:'Vor dem Pass steht jetzt ein Lichtsignal. Nur wer eine gerade Zahl würfelt, darf über die Passstrasse.',ampel:1},
  {n:'Mietzinsdeckel in der Stadt',d:'Halbe Miete in Züri und im Herzland.',miete:[.5,'zueri','herz']},
  {n:'Kalte Betten',d:'Zu viele leere Ferienwohnungen. Halbe Miete in Graubünden und in den Hochalpen.',miete:[.5,'grau','hoch']},
  {n:'Einkaufstourismus',d:'Alle posten ennet der Grenze. Halbe Miete in Jura und Basel und in der Ostschweiz.',miete:[.5,'jura','ost']},
  {n:'Starker Franken',d:'Ein Cappuccino kostet jetzt eine Anzahlung. Halbe Miete in der Romandie und im Tessin.',miete:[.5,'west','sued']},
  {n:'Pendlerabzug',d:'Alle ziehen in die Stadt, wegen der Steuern. Doppelte Miete in Züri und im Herzland.',miete:[2,'zueri','herz']},
  {n:'Skifahren im Lehrplan',d:'Das ganze Land hat Sportferien. Doppelte Miete in Graubünden und in den Hochalpen.',miete:[2,'grau','hoch']},
  {n:'Landdienst für alle',d:'Heuen gibt Muskelkater. Doppelte Miete in Jura und Basel und in der Ostschweiz.',miete:[2,'jura','ost']},
  {n:'Sprachaustausch',d:'Alle üben Französisch und Italienisch, und zwar vor Ort. Doppelte Miete in der Romandie und im Tessin.',miete:[2,'west','sued']},
  {n:'Vier-Tage-Woche',d:'Weniger Arbeit, mehr Znüni. Der Zahltag bringt 200 Stutz mehr.',lohn:200},
  {n:'Sparprogramm',d:'Der Bund spart, und zwar bei dir. Der Zahltag bringt 150 Stutz weniger.',lohn:-150},
  {n:'Bauboom',d:'Der Kran ist das neue Wappentier. Ausbauen kostet ein Viertel weniger.',bau:.75},
  {n:'Denkmalschutz',d:'Jeder Dachziegel braucht eine Bewilligung. Ausbauen kostet die Hälfte mehr.',bau:1.5},
  {n:'Güter auf die Bahn',d:'Und die Leute gleich mit. Der öffentliche Verkehr bringt die doppelte Miete.',miete:[2,'linie']},
  {n:'Energiewende',d:'Der Strom kostet jetzt so viel wie das Gerät. Die Werke bringen die dreifache Miete.',miete:[3,'werk']},
  {n:'Sternesteuer',d:'Der Staat schläft mit. Berghotels und Grandhotels bringen nur zwei Drittel der Miete.',stufe:[4,5,2/3]},
  {n:'Hüttenromantik',d:'Alle wollen es einfach und zahlen dafür. Hütten und Chalets bringen die doppelte Miete.',stufe:[1,2,2]}
];
// Helvetia auf Reisen: Packt sie den Koffer bald aus, hat sie gute Laune, dauert es, wird sie muff. {g} ist die Region, in der sie steht
const KOFFER = {
  gut:[
    {n:'Postkartengruss',d:'Sie schreibt von hier aus 4000 Postkarten. Doppelte Miete, Region: {g}.',region:2},
    {n:'Badetag',d:'Zuoberst lag das Badekleid, und alle kommen mit. Doppelte Miete an allen Seen und Flüssen.',orte:['wasser',2]},
    {n:'Wandertag',d:'Wanderschuhe für alle! Die Passstrasse kostet nichts, und der Zahltag bringt 200 Stutz mehr.',vignette:0,lohn:200},
    {n:'Stapelweise Bewilligungen',d:'Alle schon gestempelt. Ausbauen kostet die Hälfte.',bau:.5},
    {n:'Zeltferien',d:'Im Koffer war ein Zelt, jetzt wollen alle eins. Unbebaute Orte und Hütten bringen die dreifache Miete.',stufe:[0,1,3]}
  ],
  muff:[
    {n:'Dicke Luft',d:'Wenn Helvetia muff ist, bleibt das ganze Land daheim. Halbe Miete überall.',miete:[.5]},
    {n:'Bergkoller',d:'Sie kann keine Berge mehr sehen. An allen Orten in den Bergen gibt es keine Miete.',orte:['berge',0]},
    {n:'Koffer im Weg',d:'Er steht quer auf der Strasse. Es zählt nur noch der höhere Würfel.',t30:1},
    {n:'Sparpredigt',d:'Marmorbäder findet sie unschweizerisch. Ab Gasthof gibt es nur die halbe Miete.',stufe:[3,5,.5]},
    {n:'Ein Stern von fünf',d:'Kein Kafi, kein Stuhl, und niemand hat grüezi gesagt. Keine Miete, Region: {g}.',region:0}
  ]
};

// Sprüche. {p} Figur am Zug, {w} Gegenüber, {t} Ort, {x} Betrag.
// Eine Tilde am Anfang heisst: Der Satz erfindet eine Reaktion oder ein Zitat. Sitzen echte Leute am gleichen Tisch, bleibt er weg (Einstellung «Erfundene Reaktionen»)
const SPRUCH = {
  kauf:['{p} kauft {t} für {x} Stutz.','{t} gehört jetzt {p}. Macht {x} Stutz, Quittung kommt per Post.','{p} unterschreibt für {t}. {x} Stutz und drei Kopien.','Handschlag, Weisswein, Schlüsselübergabe: {p} hat {t}. {x} Stutz.','~{p} zahlt {x} Stutz für {t} und zählt sofort die Fensterläden.','~{x} Stutz für {t}? {p} hat nicht einmal gefeilscht.','{p} kauft {t}. {x} Stutz. Die Nachbarn schauen schon hinter dem Vorhang.','{t}, {x} Stutz, Aussicht inklusive. {p} schlägt zu.'],
  miete:['{p} zahlt {w} <b>{x} Stutz</b> Miete für {t}.','Eine Nacht in {t}: <b>{x} Stutz</b> von {p} an {w}. Frühstück extra.','~{w} hält die Hand auf. {p} legt <b>{x} Stutz</b> hinein.','~{p} fragt nach Rabatt. {w} lacht herzlich und nimmt <b>{x} Stutz</b>.','Kurtaxe, Bettwäsche, Luftabgabe: {p} zahlt {w} <b>{x} Stutz</b>.','{t} ist schön, aber nicht gratis. <b>{x} Stutz</b> von {p} an {w}.','~{p} wollte nur kurz aufs WC. {w} verrechnet <b>{x} Stutz</b>.','{w} schickt {p} die Rechnung: <b>{x} Stutz</b>, zahlbar innert null Tagen.','~«Isch es rächt gsi?», fragt {w}. {p} nickt und zahlt <b>{x} Stutz</b>.','{p} übernachtet in {t} und zahlt {w} <b>{x} Stutz</b>. Das Kissen war hart.'],
  teuer:['Autsch: <b>{x} Stutz</b> von {p} an {w} für {t}. Das Frühstück kostet extra.','{t} hat fünf Sterne, jeder steht auf der Rechnung. <b>{x} Stutz</b> von {p} an {w}.','Hochsaison in {t}: {p} zahlt {w} <b>{x} Stutz</b>. Die Aussicht war im Nebel.','~<b>{x} Stutz</b>! {p} muss sich setzen. Der Stuhl von {w} kostet extra.','{w} druckt die Rechnung in A3. {p} zahlt <b>{x} Stutz</b> für {t}.','~{p} liest die Rechnung aus {t} zweimal. Es bleibt bei <b>{x} Stutz</b> an {w}.','~In {t} hört man bis ins Tal, wie {p} <b>{x} Stutz</b> an {w} zahlt.','~{w} bestellt schon Champagner. {p} zahlt <b>{x} Stutz</b> für eine Nacht in {t}.'],
  nullmiete:['Heute kostet {t} nichts. Zwischen {p} und {w} wechselt kein Rappen den Besitz.','Miete in {t}: null Stutz. {p} kommt davon, {w} geht leer aus.','~Heute gratis: {p} zahlt {w} nichts für {t}. Beide sind verwirrt.','~{w} würde gern kassieren, darf aber nicht. {p} winkt aus {t}.'],
  daheim:['{p} ist daheim in {t}. Finken an, Füsse hoch.','{p} schaut in {t} nach dem Rechten. Alles recht.','{p} giesst in {t} die Geranien.','~Eigener Boden! {p} läuft in {t} extra langsam.','{p} kontrolliert in {t} den Briefkasten. Nur Werbung, trotz Kleber.','~{p} grüsst in {t} sich selbst im Spiegel. Grüezi.'],
  neujahr:['Prosit Neujahr! Alle sind am Zahltag vorbei, und mit dem Jahr beginnt ein neues Gesetz.','Neues Jahr, neues Gesetz. Beim Bleigiessen kam ein Klumpen heraus.','Prosit Neujahr! Die Ansprache dauerte drei Minuten, das neue Gesetz gilt etwas länger.','Alle Agenden sind verteilt, alle Vorsätze schon gebrochen. Neu ist nur das Gesetz.','Prosit Neujahr! Um Mitternacht läuteten die Glocken, um acht Uhr der Weibel mit dem neuen Gesetz.'],
  helda:['Helvetia ist auf Reisen! In {t} stellt sie den Koffer ab und wartet.','Das ist doch die vom Zweifränkler! Helvetia steht in {t}, mit Schild, Speer und Koffer.','Helvetia hat genug vom Stillstehen auf der Münze. Sie macht Halt in {t}.','In {t} steigt Helvetia aus dem Postauto. Der Speer passte knapp hinein.'],
  helmuff:['Helvetia schaut in {t} auf die Uhr. Jetzt ist sie muff.','Helvetia wartet in {t} schon zu lange. Über ihrem Kopf zieht es zu.','In {t} klopft Helvetia mit dem Speer auf den Boden. Gute Laune klingt anders.'],
  helkafi:['{p} spendiert Helvetia einen Kafi Crème. Mit zwei Rähmli.','{p} bringt einen Kafi und ein Nussgipfeli. Helvetia stellt den Speer ab.','{p} zahlt den Kafi. Helvetia schaut doppelt zu: daneben und von der Münze.'],
  heltragen:['{p} trägt Helvetia den Koffer nach {t}. Was ist da bloss drin?','{p} nimmt den Koffer, Helvetia nimmt den Speer. Weiter nach {t}.','{p} begleitet Helvetia bis {t}. Der Schild passt nicht durch die Drehtür.'],
  helauf:['Klick, klack: Helvetia packt in {t} den Koffer aus.','In {t} springt der Koffer auf. Es war doch etwas viel drin.','Helvetia öffnet in {t} den Koffer. Das halbe Land schaut hinein.'],
  abrechnung:['Steuererklärung! Alle legen ihre Belege auf den Tisch, auch die von 2009.','Die Genossenschaft rechnet ab. Der Taschenrechner glüht.','Steuererklärung! Der Kugelschreiber gehört der Genossenschaft und ist angebunden.','Generalversammlung mit Gratis-Schüblig. Danach wird abgerechnet.'],
  waschmiete:['{w} sitzt in der Waschküche. Die Miete aus {t} kommt trotzdem an: <b>{x} Stutz</b> von {p}.','{w} faltet Leintücher, der Einzahlungsschein kommt per Post: {p} zahlt für {t} <b>{x} Stutz</b>.','In {t} nimmt die Nachbarin das Geld entgegen, <b>{x} Stutz</b> von {p}. {w} wäscht noch.'],
  knapp:['{t} kostet {x} Stutz. So viel hat {p} gerade nicht.','{p} bestaunt {t}. Kostet {x}, Portemonnaie sagt nein.','~{p} zählt nach, einmal, zweimal. Für {t} fehlt es trotzdem.','{t} für {x} Stutz? {p} hat noch einen Gutschein fürs Hallenbad.','~{p} drückt sich an der Scheibe von {t} die Nase platt.'],
  jam:['{p} steht im Gotthard-Stau und setzt einmal aus. Wer hat das Sandwich?','14 Kilometer Stau. {p} kennt jetzt alle Nachbarautos beim Namen.','{p} steht am Gotthard. Im Radio sagen sie, man solle den San Bernardino nehmen. Da stehen alle anderen.','~«Simmer scho da?» Nein. {p} setzt am Gotthard einmal aus.','{p} parkiert auf der Autobahn. So heisst das am Gotthard.'],
  aus:['Für {p} gibt es diese Runde keinen Zug. Auch keinen Anschlusszug.','{p} setzt aus.','~{p} bleibt sitzen und schaut den anderen beim Reichwerden zu.','{p} macht Pause. Es gibt Znüni.','~{p} setzt eine Runde aus und tut so, als wäre es Absicht.'],
  badi:['{p} liegt in der Badi. Heute passiert hier nichts, und das ist schön.','{p} macht eine Bombe vom Einmeterbrett. Die Jury zeigt: 3, 4, Platzverweis.','{p} isst Pommes mit nassen Fingern. Besser wird es nicht.','{p} hat das Tüechli ausgelegt und verteidigt es.','{p} wartet nach dem Essen exakt eine Stunde. Regeln sind Regeln.','{p} schwimmt im Becken im Kreis. Der Bademeister pfeift vorsorglich.'],
  go:['Falscher Waschtag! Frau Hugentobler schickt {p} in die Waschküche.','{p} hat am Dienstag gewaschen. Dienstag ist der Tag von Frau Hugentobler.','Im Flusensieb lag Flaum. {p} muss in die Waschküche und erklären, wessen Flaum.','{p} hat die Waschküche nicht trockengewischt. Zurück an den Tatort!'],
  zahltag:['{p} steht genau auf dem Zahltag. Mehr als den Lohn gibt es trotzdem nicht.','Punktlandung auf dem Zahltag für {p}. Der Lohn ist schon unterwegs zur Krankenkasse.','{p} macht am Zahltag Pause.','~{p} steht auf dem Zahltag und zählt nach. Es stimmt sogar.','~{p} rastet beim Zahltag und lädt niemanden ein.'],
  besuch:['{p} ist in der Waschküche, aber ohne Wäsche. Das ist hier verdächtig.','{p} ist nur zu Besuch in der Waschküche. Schöner Tumbler.','~{p} schaut in der Waschküche vorbei und sieht nichts, hört nichts, sagt nichts.','~{p} bewundert den Waschplan. Er hat vier Farben und eine Legende.','{p} trifft Frau Hugentobler. Man spricht über das Wetter. Und über Flusen.'],
  gabel:['{p} steht in Härkingen. Links Bern, rechts Basel, dazwischen Lastwagen.','{p} wartet in Härkingen. Es gibt hier nichts, aber davon viel.','~{p} geniesst das Autobahnkreuz Härkingen. Romantischer wird es nicht.','{p} steht in Härkingen und hört die Lastwagen singen.','~{p} macht ein Selfie mit der Verzweigung. Null Likes.'],
  serafe:['{p} zahlt {x} Stutz Radio- und Fernsehabgabe. Fürs Nichtschauen.','{p} hat weder Radio noch Fernseher noch {x} Stutz übrig. Zahlt trotzdem.','{x} Stutz Abgabe. Dafür darf {p} heute Abend den Wetterbericht sehen.','~{p} zahlt {x} Stutz und schaut aus Protest den ganzen Abend Curling.'],
  steuer:['{p} zahlt {x} Stutz Steuern. Das Formular war grün, nicht blau.','{p} zahlt {x} Stutz. Das Homeoffice im Heizungskeller wurde nicht anerkannt.','Das Steueramt dankt {p} für {x} Stutz und die beigelegte Zeichnung.','{p} hat die Beilage 7b vergessen. Macht {x} Stutz.','{p} wollte den Goldfisch als Kind abziehen. {x} Stutz.'],
  bau:['{p} baut in {t}: {x}. Baubewilligung nach nur elf Jahren!','{p} baut in {t}: {x}. Die Einsprache der Nachbarn ist schon unterwegs.','Spatenstich in {t}: {x}! {p} hält die Rede, der Musikverein spielt trotzdem.','{p} baut in {t}: {x}. Mit Lift, aber ohne Knopf.','In {t} steht jetzt ein Kran. {p} baut: {x}.','{p} baut in {t}: {x}. Der Architekt sagt «reduziert», alle sagen «Schuhschachtel».','{p} baut in {t}: {x}. Die Geranien sind Vorschrift.'],
  pleite:['{p} ist pleite und zieht zurück zu den Eltern nach Aarau.','{p} ist pleite. Der letzte Fünfliber geht für ein Glace drauf.','{p} hat fertig. Das Konto ist leerer als Bern am Sonntag.','{p} ist pleite und wird Skilehrer. Im Flachland.'],
  not:['{p} muss notverkaufen: {x}.','Räumungsverkauf bei {p}! Weg müssen: {x}.','{p} ruft die Bank an. Die Bank nimmt gern, zum halben Preis: {x}.'],
  berta:['Halt! Berta steht auf der Strasse. {p} bleibt in {t} stecken.','Berta wiederkäut mitten auf der Fahrbahn. {p} strandet in {t}.','{p} hupt. Berta schaut. {p} bleibt in {t}.','Berta hat Vortritt. Immer. Für {p} ist in {t} Schluss.'],
  waschbleib:['Kein Pasch. {p} faltet weiter fremde Socken.','Kein Pasch. {p} sortiert Socken nach Kantonen.','Kein Pasch. {p} wartet auf den Schleudergang.','Kein Pasch. Frau Hugentobler übergibt {p} den Flusenbeutel.'],
  waschraus:['Der Waschgang ist um. {p} darf gehen.','Fertig geschleudert! {p} ist wieder draussen.','{p} hat das Flusensieb geputzt und darf gehen.'],
  waschpasch:['Pasch! {p} ist sauber und frei.','Pasch! {p} schlüpft zwischen zwei Leintüchern hinaus.','Pasch! Frau Hugentobler schaut kurz weg, {p} ist weg.'],
  dreipasch:['Drei Pasche in Folge. Frau Hugentobler glaubt nicht an Zufälle: {p} muss in die Waschküche.','~Dritter Pasch! Das ist {p} selber unheimlich. Ab in die Waschküche.','Drei Pasche hintereinander? Die Spielbankenkommission bittet {p} in die Waschküche.'],
  wurf:['{x} für {p}.','Die Würfel zeigen {x}. {p} zieht.','{p} würfelt {x}.','~{x}! {p} nickt, als wäre das geplant gewesen.','~{p} schüttelt lange und würfelt {x}.','~{x} für {p}. Der Tisch steht schief, sagen alle.','~{p} würfelt {x}. Reine Technik.'],
  pasch:['Pasch mit {x}! {p} ist nachher gleich nochmals dran.','{x}: Pasch! Für {p} gibt es Nachschlag.','{x}, ein Pasch! {p} darf nachher nochmals.','~Pasch! {x} für {p}. Alle verdrehen die Augen.','~{x}! {p} macht einen Pasch und sagt nur «Gäll».'],
  gant:['Frau Hugentobler hält den Hammer. Er war eigentlich für die Waschküche.','Bitte Hände unten lassen, wenn es nur juckt.','Mitbieten kann, wer Geld hat. Mitreden sowieso.','Der Gemeindeschreiber protokolliert. In dreifacher Ausführung.','Es gibt Weisswein und Salzstängeli. Danach wird es teuer.','Wer niest, bietet. Das war schon immer so.','Gesteigert wird nach altem Brauch: laut und mit Reue am nächsten Tag.','Die Bank in der ersten Reihe ist reserviert. Für die Bank.'],
  zuschlag:['Zum Ersten, zum Zweiten … {p} ersteigert {t} für <b>{x} Stutz</b>','Hammer! {t} geht für <b>{x} Stutz</b> an {p}','Und weg! <b>{x} Stutz</b> von {p} für {t}','Verkauft an {p}: {t} für <b>{x} Stutz</b>'],
  billig:['. Weit unter dem Ladenpreis!','. Ein Schnäppchen!','~. Die anderen haben geschlafen.','. So billig war es zuletzt 1974.'],
  liebe:['. Das ist deutlich mehr als der Ladenpreis.','~. Das war Liebe, keine Vernunft.','. Das Portemonnaie weint leise.','~. Hauptsache, niemand sonst hat es.'],
  ohne:['Kein Gebot für {t}. Es bleibt bei der Bank.','{t} will heute niemand. Der Gemeindeschreiber klappt das Protokoll zu.','Niemand bietet für {t}. Der Hammer geht zurück in die Waschküche.','~{t} bleibt sitzen. Alle schauen auf ihre Schuhe.','~Kein Gebot für {t}. Jemand hustet, aber das zählt nicht.'],
  denkt:['{p} überlegt …','~{p} rechnet im Kopf. Man hört es.','~{p} schaut in die Ferne …','~{p} nimmt einen Schluck Rivella und denkt nach.','~{p} macht «Hmmm».','~{p} fragt kurz das Mami.'],
  ja:['«Abgemacht! Handschlag gilt, der Vertrag kommt eingeschrieben.»','«Isch guet. Aber sag es niemandem.»','«Einverstanden. Ich hole den Kirsch.»','«Das ist ein Kompromiss, wie ihn das Land verdient.»','«Gut. Aber die Geranien nehme ich mit.»','«Deal! Oder wie man in Bern sagt: Mou.»'],
  nein:['«Nei, merci.»','«Dafür gibt es bei mir nicht einmal ein halbes Gipfeli.»','«Ich schlafe eine Nacht darüber. Und dann sage ich nein.»','«Das muss zuerst in die Vernehmlassung.»','«Hast du Fieber?»','«Interessant. Also nein.»','«Da lacht ja Berta.»'],
  mehr:['«Leg noch {x} Stutz drauf, dann reden wir.»','«Mit {x} Stutz mehr wäre es fast ein Freundschaftspreis.»','«{x} Stutz fehlen. Ich habe es dreimal nachgerechnet.»','«Fast! {x} Stutz mehr und ich hole den Kugelschreiber.»','«Für {x} Stutz mehr vergesse ich, dass du das gefragt hast.»'],
  korb:['Kein Handel. Das Angebot von {p} ist vom Tisch.','~Kein Handel. {p} nimmt es sportlich. Fast.','~{p} packt das Angebot wieder ein und murmelt etwas auf Rätoromanisch.','~Kein Handel. {p} sagt «kein Problem» und meint das Gegenteil.'],
  funkloch:['{p} steckt im Gotthardtunnel. Kein Empfang.','{p} ist im Funkloch. Wahrscheinlich im Postauto.'],
  bot:['{p} bleibt verschwunden. Bis zur Rückkehr spielt ein Bot.'],
  zurueck:['{p} ist wieder da! Der Bot gibt die Würfel zurück.']
};

// Zwischenruf zu einzelnen Orten
const ORTE = {
  'Genf':['Das Parkhaus war teurer als das Zimmer.','Der Jet d’Eau war gerade in der Pause.'],
  'Lausanne':['Alles geht hier bergauf. Auch der Rückweg.','Die Metro ist steiler als die Miete. Knapp.'],
  'La Chaux-de-Fonds':['Die Uhr im Zimmer geht genau. Leider sehr laut.','Schachbrettstadt: zwei Häuser vor, eins links.'],
  'Creux du Van':['Der Steinbock hat zugeschaut.','Bitte nicht zu nah an den Rand, das Selfie überlebt es.'],
  'Basel':['Das Läckerli auf dem Kissen war ein Dachziegel.','Der Rhein trägt die Kleider schon Richtung Deutschland.'],
  'Rheinfall':['Die Dusche war inbegriffen.','Man musste sich anschreien, aber nett.'],
  'Langstrasse':['Ruhezeit ist von 6.00 bis 6.15 Uhr.','Der Kebab um vier Uhr war das Beste am Aufenthalt.'],
  'Paradeplatz':['Das Trinkgeld wird diskret nummeriert.','Der Kaffee hat eine Verwaltungsgebühr.'],
  'St. Gallen':['Zur Bratwurst gab es keinen Senf. Aus Prinzip.','Wer Senf verlangt, zahlt doppelt.'],
  'Äscher':['Das Zimmer hat drei Wände und einen Berg.','Der Weg hinauf war im Prospekt kürzer.'],
  'Maienfeld':['Der Geissenpeter führt jetzt das Marketing.','Die Ziegen haben eigene Autogrammkarten.'],
  'Davos':['Im Hotel wohnen sonst nur Staatspräsidenten und ihre Koffer.','Die Luft ist gesund und wird separat verrechnet.'],
  'St. Moritz':['Der Hund am Nebentisch hatte eine eigene Suite.','Champagnerklima. Leitungswasser auf Anfrage.'],
  'Bellinzona':['Drei Burgen, eine Toilette.','Die Zugbrücke schliesst um 22 Uhr.'],
  'Lugano':['Das Gelato schmolz schneller als das Budget.','Hier sagt man «Ciao», und es klingt auch so teuer.'],
  'Zermatt':['Das Matterhorn war kurz sichtbar. Zwischen zwei Wolken und drei Reisegruppen.','Autofrei, aber die Elektrotaxis kennen keine Gnade.'],
  'Aletschgletscher':['Bitte das Zimmer nicht heizen.','Der Eiswürfel im Drink war 900 Jahre alt.'],
  'Montreux':['Am Quai steht eine Statue und singt besser als du.','Nebenan übt jemand Jazz. Seit 1967.'],
  'Bern':['Alles dauerte etwas länger. Dafür war es gemütlich.','Der Bär hat gewinkt. Oder gegähnt.'],
  'Emmental':['Die Meringue war grösser als das Zimmer.','Im Käse hat es Löcher, im Vertrag nicht.'],
  'Luzern':['Auf der Brücke wurde es eng: 400 Kameras, ein Schwan.','Der Löwe schaut traurig. Er kennt die Preise.'],
  'Jungfraujoch':['Oben war Nebel. Aber sehr hoher Nebel.','Die Luft ist dünn, die Rechnung nicht.'],
  'Bahnhof Olten':['Es war Durchzug. In jeder Hinsicht.'],'Postauto':['Tü-ta-too!'],'Rhätische Bahn':['Im Kreisviadukt winkte man sich selber zu.'],'Dampfschiff':['Die Nussgipfel in der ersten Klasse sind dieselben.'],
  'Rheinsaline':['Eine Prise Salz ging aufs Haus.'],'Staumauer':['Unten angekommen, wollte niemand mehr springen.']
};

// Dorfklatsch: erscheint zwischendurch, ohne Wirkung
const KLATSCH = [
  'Der Dorfbrunnen läuft wieder. Er war nie kaputt, nur beleidigt.','Die Gemeindeversammlung dauerte vier Stunden. Thema war die Dauer der Gemeindeversammlung.','In Olten ist jemand ausgestiegen und freiwillig geblieben.','Das Matterhorn wurde heute 11’000 Mal fotografiert. Es war 9’000 Mal eine Wolke.',
  'Der Turnverein sucht Mitglieder. Vorturnen ist freiwillig, Festzelt aufstellen nicht.','Ein Berner wurde geblitzt. Er war zu Fuss.','Frau Hugentobler hat den Waschplan neu gedruckt. Laminiert.','Die Znüni-Pause wurde auf 14 Minuten verkürzt. Das Land ist in Aufruhr.',
  'Berta wurde auf dem Pannenstreifen gesehen. Sie wirkte entspannt.','Ein Zürcher hat Grüezi gesagt und dabei gelächelt. Die Polizei ermittelt.','Im Rhein treibt ein Wickelfisch. Der Besitzer treibt hinterher.','Der Bund prüft, ob man prüfen soll. Der Bericht folgt 2031.',
  'Auf dem Säntis wurde der letzte freie Sitzplatz reserviert. Mit einem Jäggli.','Der Samichlaus hat gekündigt. Zu viele Anrufe wegen der Nüssli.','Der Kreisel im Dorf bekommt einen zweiten Kreisel. Für den Rückweg.','Jemand hat im Coiffeursalon über Politik gesprochen. Frisur missglückt.',
  'Das Fondue-Rührverbot im Uhrzeigersinn bleibt bestehen.','Im Zivilschutzkeller wurde ein Mann gefunden, der noch auf die Entwarnung von 1986 wartet.','Die Aare hat 18 Grad. Die Berner sagen: perfekt. Alle anderen schreien.','Der Sirenentest war erfolgreich. Alle haben gesagt: «Ah, stimmt.»',
  'Ein Tourist hat eine Kuh gestreichelt. Beide sind enttäuscht.','Der Männerchor hat den hohen Ton getroffen. Er liegt noch im Spital.','In Genf ist ein Parkplatz frei geworden. Er kostet jetzt 1,2 Millionen.','Das Skilager wurde nach Tradition mit Tee und Heimweh eröffnet.',
  'Der Wetterfrosch im Muotathal sagt: Es wird. Mehr will er nicht sagen.','Ein Luzerner hat die Fasnacht nüchtern erlebt. Das Buch erscheint im Herbst.','Der Gemeindepräsident hat eine E-Mail beantwortet. Mit einem Brief.','Eine Einsprache gegen den Sonnenuntergang wurde abgewiesen. In erster Instanz.',
  'Die Post kommt neu am Nachmittag. Niemand weiss mehr, wann Mittag ist.','In Appenzell wurde ein Geheimnis gelüftet. Es roch nach Käse.','Der Igel im Kindergarten heisst jetzt offiziell Stacheli. 312 Ja zu 298 Nein.','Ein Ballon über dem Emmental meldet: Von oben sieht man die Löcher auch nicht.',
  'Der Pöstler hat Ferien. Der Hund auch.','Am Gotthard gab es sieben Minuten keinen Stau. Die Fachleute stehen vor einem Rätsel.','Die Bratwurst wurde zum Kulturerbe erklärt. Der Senf hat Rekurs eingelegt.','Das Dorfkino zeigt wieder einen Film. Denselben.'
];

// Mehr Sprüche beim Antippen der Wahrzeichen
const WITZE = {
  matterhorn:['Das Matterhorn verlangt ab sofort ein Honorar pro Foto.','4478 Meter hoch. Die Preise unten auch.'],
  jet:['140 Meter Wasser, und trotzdem findet man in Genf kein WC.','Bei Bise duscht hier die ganze Promenade mit.'],
  bundeshaus:['Sieben Bundesräte, vier Meinungen, ein Znüni.','Die Kuppel ist grün, weil sie auf die Debatte gewartet hat.'],
  bruecke:['Hier wird jeden Tag dieselbe Taube fotografiert. Sie hat einen Agenten.','Die Brücke ist aus Holz, die Souvenirs sind aus Übersee.'],
  fall:['600’000 Liter pro Sekunde. Und du drehst beim Zähneputzen den Hahn zu.','Unten steht ein Schild: «Vorsicht, nass.»'],
  muenster:['Zwei Türme, weil man sich nicht einigen konnte.','Zwingli hat hier das Wurstessen verteidigt. Ein grosser Mann.'],
  kloster:['1200 Jahre alte Bücher. Und du hast die Mahnung von der Bibliothek ignoriert.','Pssst. Die Buchstaben schlafen.'],
  burg:['Die Mauer hielt Mailand auf, aber nicht die Deutschschweizer an Ostern.','Rittersaal mit Aussicht auf den Kreisverkehr.'],
  sphinx:['3571 Meter. Der Handyempfang ist besser als im Büro, die Luft nicht.','Oben gibt es ein indisches Buffet. Das ist kein Witz.'],
  zug:['Der Zug sieht im Viadukt seinen eigenen letzten Wagen. Er winkt.','Bitte links sitzen. Alle. Der Zug kippt leicht.'],
  chillon:['Lord Byron hat seinen Namen in die Säule geritzt. Du bekämst eine Busse.','Vier Burghöfe, null Parkplätze.'],
  kaese:['Die Löcher sind patentiert. Die Luft darin auch.','Der Käser spricht mit jedem Laib. Einer hat geantwortet.'],
  bunker:['Der Felsen hat ein Klingelschild: «Familie Fels».','Falls jemand fragt: Du hast hier nur einen Busch gesehen.'],
  dampfer:['Baujahr 1901. Der Kaffee auch.','Backbord ist links. Steuerbord ist dort, wo der Wein steht.'],
  staumauer:['Der Bungee-Springer überlegt es sich seit 40 Minuten anders.','Hinter der Mauer: 100 Millionen Kubikmeter Badewasser.'],
  salz:['Hier lagert das Salz für den nächsten Winter. Und das Rührei.','Lecken verboten. Das Schild ist abgeleckt.'],
  badi:['«Nicht rennen!» gilt auch für Enten.','Die Rutschbahn ist ab 12 Jahren. Und bis 80.'],
  kreisel:['Der Künstler sagt, man müsse es umrunden. Mindestens dreimal.','Nachts leuchtet es. Niemand weiss, wie man das abstellt.'],
  ballon:['Der Pilot weiss, wo er startet. Mehr ist nicht planbar.','Von oben sieht alles ordentlich aus. Das ist es auch.'],
  gletscher:['23 Kilometer Eis. Kirsch und Sirup bitte selber mitbringen.','Er bewegt sich 180 Meter im Jahr. Schneller als die Baubewilligung.'],
  seilbahn:['Maximal 8 Personen oder 1 Berta.','Die Gondel schaukelt nur, wenn man es ihr sagt.'],
  helvetia:['«Auf der Münze darf ich nie sitzen.»','Der Speer gilt im Zug als Handgepäck. Niemand hat widersprochen.','Du kennst sie. Hosensack, links, zwischen Kaugummi und Einkaufswagen-Jeton.'],
  berta:['Muh! (Berta möchte bitte nicht gemolken werden, sie hat Feierabend.)','Berta kaut. Berta schaut. Berta urteilt.','Muh. (Das war Berndeutsch.)'],
  uhr:['Pünktlichkeit ist, wenn man zehn Minuten zu früh gestresst ist.','Diese Uhr geht vor. Aus Höflichkeit.'],
  turm:['Der grösste Turm des Landes. Bis der nächste daneben steht.','In Basel sagt man: «Er isch halt do.»'],
  hotel:['Der Portier kennt deinen Kontostand. Er lächelt trotzdem.','Zimmer mit Bergblick: 900. Ohne: 890.']
};

// Streiche: Handkarten im Chaos. ziel:1 = jemanden auswählen. {q} ist das Opfer
const STREICHE = {
  pfiff:{n:'Berta-Pfiff',d:'Berta stellt sich jemandem vor die Nase.',ziel:1,s:['{p} pfeift auf zwei Fingern. Berta stellt sich genau vor {q}.','{p} raschelt mit dem Brotsack. Berta trabt los und bleibt vor {q} stehen.']},
  tausch:{n:'Platztausch',d:'Du tauschst den Platz mit jemandem.',ziel:1,s:['~«Ist hier noch frei?» {p} und {q} tauschen den Platz.','{p} und {q} tauschen den Platz. Die Platzkarte war von Hand geschrieben.','{p} hat reserviert. {q} muss umsitzen.']},
  wasch:{n:'Gefälschter Waschplan',d:'Schickt jemanden in die Waschküche.',ziel:1,s:['{p} hat den Waschplan überklebt. {q} muss in die Waschküche!','Laut Waschplan ist heute {q} dran. Die Schrift sieht aus wie die von {p}.']},
  znueni:{n:'Znüni-Einladung',d:'Jemand setzt einmal aus.',ziel:1,s:['{p} lädt {q} zum Znüni ein. Es dauert bis zum Zvieri.','{p} fragt {q} nach dem letzten Militärdienst. Das dauert.']},
  kollekte:{n:'Kollekte',d:'Du nimmst jemandem 200 Stutz ab.',ziel:1,x:200,s:['{p} geht mit dem Hut herum, aber nur bei {q}: 200 Stutz für das neue Vereinslokal.','{p} verkauft {q} ein Schoggitaler-Abo. Für 200 Stutz.']},
  einsprache:{n:'Einsprache',d:'Das höchste Haus von jemandem verliert eine Stufe.',ziel:1,s:['{p} reicht Einsprache ein. {q} muss in {t} eine Stufe zurückbauen. Wegen des Schattens.','{p} findet einen seltenen Molch. {q} baut in {t} eine Stufe zurück.']},
  schwarzbau:{n:'Schwarzbau',d:'Eine Ausbaustufe gratis, wo du bauen dürftest.',s:['{p} baut über Nacht in {t}. Das stand schon immer so.','{p} nennt es in {t} einen «unbeheizten Wintergarten».']},
  tunnel:{n:'Geheimtunnel',d:'Direkt zum Zahltag, mit Lohn.',s:['{p} kennt da einen Militärstollen. Er endet beim Zahltag.','{p} nimmt den Tunnel, den es offiziell nicht gibt.']},
  gutschein:{n:'Übernachtungsgutschein',d:'Deine nächste Miete ist gratis.',s:['{p} hat einen Gutschein vom Götti. Die nächste Miete ist gratis.','{p} zieht einen Gutschein aus dem Portemonnaie. Gültig bis 1998, aber wer schaut schon.']},
  espresso:{n:'Doppelter Espresso',d:'Nach diesem Zug kommst du gleich nochmals dran.',s:['{p} trinkt einen doppelten Espresso und ist nachher gleich nochmals dran.','{p} hat drei Ristretti intus. Ein Zug reicht heute nicht.']}
};
// Stufen: ev/vote/nach = alle wie viele Runden Ereignis, Abstimmung, neuer Streich; hand = Streiche zum Start; max = Handgrenze; dauer eines Ereignisses; wild = Anteil wilder Karten; karten = Faktor für alle Beträge auf Karten; helvetia = Chance pro Runde, dass sie vorbeikommt, mal Anzahl ruhiger Runden
const CHAOS = [null,{ev:2,vote:4,nach:5,hand:1,max:3,dauer:2,wild:.2,karten:1,helvetia:.035},{ev:2,vote:4,nach:2,hand:3,max:5,dauer:2,wild:.65,karten:2,helvetia:.1}];
const SATT = '«Dreimal nein heisst nein. Komm nächste Runde wieder.»';

// Zustand eines Ortes: m = Faktor auf die Miete, s = Spruch, wenn deswegen nichts zu zahlen ist
const ZUSTAND = {
  flut:{n:'Hochwasser',m:0,d:'keine Miete',s:['In {t} steht das Wasser bis zur Minibar. {p} zahlt {w} nichts.','{t} ist nur mit dem Gummiboot erreichbar. {p} fährt gratis vorbei.']},
  schnee:{n:'Eingeschneit',m:0,d:'keine Miete',s:['Vom Hotel in {t} schaut nur noch das Kamin heraus. {p} zahlt {w} nichts.','{t} liegt unter drei Metern Schnee. Die Rezeption auch. Keine Miete für {w}.']},
  fest:{n:'Grosser Ansturm',m:3,d:'dreifache Miete'}
};
// Gewässer, die gern über die Ufer treten, mit ihren Feldern
const WASSER = [
  {n:'Der Genfersee',t:[1,2,35]},{n:'Der Rhein',t:[8,10,11]},{n:'Die Sihl',t:[13,14]},{n:'Der Luganersee',t:[27]},{n:'Der Ticino',t:[26]},{n:'Die Aare',t:[36,7]},{n:'Die Emme',t:[37]},{n:'Der Vierwaldstättersee',t:[39,40]},{n:'Der Stausee',t:[25]}
];
const SCHNEE = [17,21,22,23,30,31,41]; // Orte, an denen Lawinen niedergehen
// Zwischenfälle, ausgelöst von wilden Karten. Was getroffen wird, entscheidet das Los, und zwar für alle möglichen Orte mit gleicher Chance.
// n: Titel, r: Regel auf der Karte, s: Sprüche danach. {t} Ort oder Gewässer
const UNFUG = {
  riss:{n:'Es bröckelt!',r:'Das Los trifft ein Haus im Land. Es verliert eine Stufe.',s:['In {t} heisst es jetzt «offenes Wohnen». Die Wand ist weg.','In {t} war ein einziger Dübel tragend. War.','Das Treppenhaus von {t} gibt auf.','Das Dach von {t} liegt jetzt im Nachbartal. Dort fehlte noch eins.','{t} hat jetzt eine Dachterrasse. Vorher war es ein Estrich.','Der Holzwurm von {t} spricht von Teamarbeit.']},
  flut:{n:'Hochwasser!',r:'Das Los trifft ein Gewässer. Die Orte am Ufer bringen bis Ende der nächsten Runde keine Miete, und ein Haus dort verliert eine Stufe.',s:['{t} will auch einmal in die Altstadt.','{t} kommt zu Besuch und bleibt. Die Enten übernehmen das Erdgeschoss.','{t} steht im Keller, im Parterre und auf der Traktandenliste.','{t} nimmt heute die Treppe. Nach oben.']},
  lawine:{n:'Lawine!',r:'Das Los trifft einen Ort in den Bergen. Er bringt bis Ende der übernächsten Runde keine Miete, und wer dort steht, setzt einmal aus.',s:['{t} ist noch da. Einfach weiter unten im Schnee.','Der Schnee über {t} wollte schon lange ins Tal.','In {t} sucht man den Dorfplatz mit der Lawinensonde.','{t} meldet zwölf Meter Neuschnee. In vier Sekunden.']},
  beben:{n:'Erdbeben!',r:'Das Los bestimmt das Epizentrum. Dort und bis zwei Felder daneben verliert jedes Haus eine Stufe.',s:['In {t} zittern die Häuser, im Rest des Landes der Kaffee.','Ein Beben der Stärke «Huch». Epizentrum: {t}.','Die Erdbebenwarte bestätigt: In {t} war es nicht die Disco.']},
  boe:{n:'Föhnböe!',r:'Alle Figuren werden gleich weit verweht, ein bis drei Felder. Vor oder zurück, das entscheidet der Wind.',s:['Der Föhn räumt das Brett auf. Kopfweh ist inbegriffen.','Eine Böe fegt über die Alpen. Hüte, Schirme und Figuren fliegen mit.','Der Wetterbericht sagte «mässiger Wind». Der Wetterbericht wird überarbeitet.']},
  akten:{n:'Panne im Grundbuchamt!',r:'Ein unbebauter Ort von dir und ein ähnlich teurer von jemand anderem tauschen den Besitzer. Das Los entscheidet.',s:['Der Stempel ist trocken. Da kann man nichts mehr machen.','Das Amt sagt, das sei schon immer so eingetragen gewesen.','Eine Einsprache wäre möglich gewesen. Bis gestern.']},
  strasse:{n:'Umfahrungsstrasse!',r:'Das Los trifft einen deiner unbebauten Orte. Du bekommst den Kaufpreis zurück, dann kommt der Ort unter den Hammer.',s:['In {t} stehen schon die orangen Hütchen.','{t} bekommt einen Kreisel. Mit Kunst in der Mitte.','In {t} wird schon gebohrt. Um sieben. Am Samstag.']},
  ausgleich:{n:'Finanzausgleich!',r:'Alle legen 20 % ihres Bargelds in einen Topf. Er wird gleichmässig auf alle verteilt.',s:['Bern hat zweimal gerechnet, mit zwei Ergebnissen. Das ist der Mittelwert.','Die Solidarität ist gross, der Einzahlungsschein auch.','Der Topf ist ein Caquelon. Es klebt noch etwas am Rand.']},
  fest:{n:'Geheimtipp!',r:'Das Los trifft einen Ort mit Besitzer. Er bringt drei Runden lang die dreifache Miete.',s:['Alle wollen jetzt dasselbe Foto aus {t}.','Ein Reiseführer gibt {t} sechs von fünf Sternen.','{t} steht jetzt auf einer Liste mit 1000 Orten. Die anderen 999 haben zu.','In {t} gibt es Wartenummern für die Aussicht.']},
  fron:{n:'Frondienst!',r:'Du bekommst eine Ausbaustufe gratis, wo du bauen darfst.',s:['Das ganze Dorf packt in {t} an. Bezahlt wird mit Cervelat.','In {t} steht plötzlich ein Stockwerk mehr. Niemand fragt.','In {t} ist um vier Uhr Feierabend. Fertig wird es trotzdem.']}
};
