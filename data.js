// Alle Inhalte des Spiels: Orte, Karten, Abstimmungen, Sprüche.
// b: Preis pro Ausbaustufe
const GROUPS = {
  jura:{n:'Jura und Basel',c:'#8a5a2b',b:130}, ost:{n:'Ostschweiz',c:'#2f7f3a',b:170}, sued:{n:'Tessin',c:'#cf5426',b:210},
  west:{n:'Romandie',c:'#6b4fa0',b:260}, herz:{n:'Herzland',c:'#a87900',b:310}, grau:{n:'Graubünden',c:'#3a4658',b:360},
  hoch:{n:'Hochalpen',c:'#b0174f',b:410}, zueri:{n:'Züri',c:'#1c4fa1',b:460},
  linie:{n:'Öffentlicher Verkehr',c:'#231314'}, werk:{n:'Werke',c:'#147386'}
};
// p: Kaufpreis, r: Miete für Grundstück, Hütte, Chalet, Gasthof, Berghotel, Grandhotel
// Felder 0–35: Rundweg im Uhrzeigersinn ab Genf. Felder 36–41: Passstrasse (Abkürzung von Härkingen zum Gotthard).
const TILES = [
  {t:'pay', n:'Zahltag', s:'+500 Stutz', c:'#d8232a', f:'Der 25. des Monats. Der schönste Feiertag im Land.'},
  {n:'Genf', g:'west', p:490, r:[35,160,470,1170,1660,2170], f:'140 Meter hohe Fontäne. Zweck: keiner. Stolz: enorm.'},
  {n:'Lausanne', g:'west', p:450, r:[30,140,415,1040,1500,1970], f:'Die ganze Stadt ist eine Treppe. Waden gratis inbegriffen.'},
  {t:'idea', n:'Schnapsidee', s:'Karte ziehen', c:'#d9407a', f:'Was um 23 Uhr noch vernünftig klang.'},
  {n:'La Chaux-de-Fonds', g:'jura', p:180, r:[10,40,115,330,530,740], f:'Hier wird die Zeit hergestellt. Und dann teuer verkauft.'},
  {n:'Creux du Van', g:'jura', p:150, r:[5,30,95,260,440,620], f:'Ein riesiges Loch, aber ein sehr gepflegtes.'},
  {t:'tax', n:'Serafe', s:'−335 Stutz', c:'#5a4a4b', a:335, z:'zahlt 335 Stutz Radio- und Fernsehabgabe. Fürs Nichtschauen.', f:'Du hast keinen Fernseher? Kein Radio? Kein Problem. Zahlen darfst du trotzdem.'},
  {t:'line', n:'Bahnhof Olten', g:'linie', p:480, f:'Alle waren schon da. Niemand wollte hin.'},
  {n:'Basel', g:'jura', p:230, r:[10,55,160,440,690,960], f:'Drei Tage im Jahr wird gelacht. Morgens um vier.'},
  {t:'fork', n:'Härkingen', s:'Verzweigung', c:'#0b7a4b', f:'Bekannt aus dem Radio. Hier geht es ab auf die Passstrasse, mit Vignette.'},
  {t:'werk', n:'Rheinsaline', g:'werk', p:370, f:'Salz für Strassen, Fondue und offene Wunden im Budget.'},
  {n:'Rheinfall', g:'ost', p:320, r:[20,85,255,660,1000,1360], f:'Der Rhein stolpert kurz und tut dann, als wär nichts gewesen.'},
  {t:'post', n:'Gmeindspost', s:'Karte ziehen', c:'#ffcc00', f:'Eingeschrieben. Das ist nie ein gutes Zeichen.'},
  {n:'Langstrasse', g:'zueri', p:900, r:[100,410,1230,2850,3560,4330], f:'Kebab um vier, Yoga um sechs.'},
  {n:'Paradeplatz', g:'zueri', p:1000, r:[120,490,1470,3350,4100,4900], f:'Unter dem Tram liegt angeblich das Gold. Auf dem Tisch ein Kaffee für 7.50.'},
  {t:'wash', n:'Waschküche', s:'nur zu Besuch', c:'#7fb8d6', f:'Heiligster Raum im Mietshaus. Der Plan hängt seit 1974.'},
  {n:'St. Gallen', g:'ost', p:290, r:[15,75,220,580,900,1230], f:'Bratwurst ohne Senf. Wer fragt, wird des Kantons verwiesen.'},
  {n:'Äscher', g:'ost', p:260, r:[15,65,190,510,790,1090], f:'Gasthaus, das an der Felswand klebt. Die Rösti hält alles zusammen.'},
  {t:'line', n:'Postauto', g:'linie', p:480, f:'Tüü-ta-too! Haarnadelkurve? Zurücksetzen müssen immer die andern.'},
  {t:'free', n:'Badi', s:'Füsse hochlegen', c:'#2aa7a0', f:'Pommes, Rutschbahn und ein Bademeister mit sehr lauter Pfeife.'},
  {n:'Maienfeld', g:'grau', p:620, r:[50,225,680,1630,2210,2820], f:'Geissen, Weisswein und auffallend viele Reisecars.'},
  {n:'Davos', g:'grau', p:680, r:[60,260,780,1870,2480,3130], f:'Im Januar voller Privatjets, die übers Klima reden.'},
  {n:'St. Moritz', g:'grau', p:740, r:[70,300,900,2120,2760,3440], f:'Pelzmantel auf dem gefrorenen See. Das Pferd trägt auch einen.'},
  {t:'line', n:'Rhätische Bahn', g:'linie', p:480, f:'Rot, pünktlich und mit mehr Viadukten als nötig.'},
  {t:'tax', n:'Steueramt', s:'−480 Stutz', c:'#5a4a4b', a:480, z:'zahlt 480 Stutz Steuern. Das Formular war grün, nicht blau.', f:'Danke für Ihr Vertrauen. Sie hatten keine Wahl.'},
  {t:'werk', n:'Staumauer', g:'werk', p:370, f:'Unten Strom, oben Leute, die freiwillig hinunterspringen.'},
  {n:'Bellinzona', g:'sued', p:360, r:[20,100,300,770,1150,1550], f:'Drei Burgen. Gegen wen? Gegen die Deutschschweizer an Ostern.'},
  {n:'Lugano', g:'sued', p:400, r:[25,115,350,890,1300,1730], f:'Palmen! Gelato! Und trotzdem Hausordnung.'},
  {t:'jam', n:'Gotthard-Stau', s:'1× aussetzen', c:'#e98a15', f:'15 Kilometer, zweieinhalb Stunden, ein Brötli.'},
  {t:'post', n:'Gmeindspost', s:'Karte ziehen', c:'#ffcc00', f:'Die Gemeinde hat eine Frage zu Ihrer Hecke.'},
  {n:'Zermatt', g:'hoch', p:860, r:[90,380,1140,2650,3360,4100], f:'Der meistfotografierte Berg der Welt. Heute: im Nebel.'},
  {n:'Aletschgletscher', g:'hoch', p:760, r:[75,310,930,2200,2860,3550], f:'Kaufen, solange Vorrat reicht.'},
  {t:'idea', n:'Schnapsidee', s:'Karte ziehen', c:'#d9407a', f:'Was um 23 Uhr noch vernünftig klang.'},
  {t:'go', n:'Falscher Waschtag', s:'ab in d Wöschchuchi', c:'#2d6f93', f:'Du hast am Tag von Frau Hugentobler gewaschen. Sie weiss es.'},
  {t:'post', n:'Gmeindspost', s:'Karte ziehen', c:'#ffcc00', f:'Einladung zur Gemeindeversammlung. Anwesenheit freiwillig, Abwesenheit notiert.'},
  {n:'Montreux', g:'west', p:420, r:[25,125,375,950,1380,1830], f:'Jazz, Seeblick und ein Schloss mit Wasseranschluss.'},
  {n:'Bern', g:'herz', p:550, r:[45,190,560,1380,1910,2460], f:'Hauptstadt? Bundesstadt! Nume nid gsprängt.'},
  {n:'Emmental', g:'herz', p:510, r:[40,170,500,1240,1740,2260], f:'Die Löcher sind im Preis inbegriffen.'},
  {t:'idea', n:'Schnapsidee', s:'Karte ziehen', c:'#d9407a', f:'Was um 23 Uhr noch vernünftig klang.'},
  {n:'Luzern', g:'herz', p:600, r:[50,215,640,1560,2120,2710], f:'Holzbrücke, Schwäne, dreitausend Selfiesticks.'},
  {t:'line', n:'Dampfschiff', g:'linie', p:480, f:'Es tutet, es dampft, es hat eine zweite Klasse mit schlechterem See.'},
  {n:'Jungfraujoch', g:'hoch', p:800, r:[80,340,1020,2380,3050,3770], f:'3454 Meter, null Sauerstoff, ein Souvenirladen.'}
];
const OUT = 36, FORK = 9, JOIN = 28, WASH = 15, LVL = ['Grundstück','Hütte','Chalet','Gasthof','Berghotel','Grandhotel'];
// start: Startgeld, head: Zuschlag je späterem Platz, pay: Zahltag, line: Miete nach Anzahl Linien, werk: Würfelsumme mal Faktor, full: bauen erst mit ganzer Region, even: gleichmässig bauen
const ECO = {start:3800, head:60, pay:500, wash:120, toll:120, line:[0,60,130,260,500], werk:[0,10,24], full:1, even:1};

const FIGS = [
  {m:'gipfeli',n:'Gipfeli'},{m:'fondue',n:'Caquelon'},{m:'hund',n:'Bernhardiner'},{m:'horn',n:'Alphorn'},{m:'cervelat',n:'Cervelat'},{m:'glocke',n:'Kuhglocke'},
  {m:'messer',n:'Sackmesser'},{m:'bock',n:'Steinbock'},{m:'apfel',n:'Tells Apfel'},{m:'zwerg',n:'Gartenzwerg'},{m:'murmeli',n:'Murmeli'},{m:'bahn',n:'Zahnradbahn'}
];
// c: Farbe des Platzes, m: Figur, falls nichts gewählt wird
const SEATS = [
  {n:'Heidi',c:'#ffcc00',m:'gipfeli'}, {n:'Vreni',c:'#2f8be0',m:'fondue'},
  {n:'Ueli',c:'#18a077',m:'hund'}, {n:'Jean-Claude',c:'#ef6aa0',m:'horn'}
];
const JOKES = {
  boeoegg:'Der Böögg. Je schneller ihm der Kopf wegfliegt, desto schöner wird der Sommer. Statistisch stimmt es nie.',
  matterhorn:'Das Matterhorn. Steht seit Jahren in dieser Pose fürs Foto.',
  jet:'Jet d’Eau: 500 Liter pro Sekunde. Aber dusch du mal länger als fünf Minuten.',
  bundeshaus:'Im Bundeshaus wird gerade ein Kompromiss über den Kompromiss gesucht.',
  bruecke:'Kapellbrücke: Rauchen verboten. Aus Gründen.',
  fall:'Der Rheinfall. Nicht zu verwechseln mit einem Reinfall. Eintritt trotzdem.',
  muenster:'Grossmünster: Die Türme sehen aus wie Pfeffermühlen. Sag das hier nicht laut.',
  burg:'Castelgrande: seit dem Mittelalter kein Osterstau über die Mauer gekommen.',
  kloster:'Stiftsbibliothek St. Gallen: Filzpantoffeln anziehen, sonst schimpft das Mittelalter.',
  sphinx:'Jungfraujoch: Das WLAN ist hier oben besser als in deinem Büro.',
  zug:'Die Rhätische Bahn fährt im Kreis. Pünktlich.',
  chillon:'Schloss Chillon: Seeblick, Kerker, 3½ Zimmer. Besichtigung mit 200 Mitbewerbern.',
  kaese:'Käserei Emmental: Hier wird das Fundament des Landes nachgefüllt.',
  bunker:'Hier ist nichts. Gehen Sie weiter. Das ist ein ganz normaler Felsen mit Türfalle.',
  dampfer:'Dampfschiff auf dem Vierwaldstättersee: Alle fotografieren den Berg, der Berg fotografiert niemanden.',
  staumauer:'Staumauer: 220 Meter Beton. Der Hausmeister prüft täglich, ob sie noch dicht ist. Mit dem Finger.',
  salz:'Salzdom der Rheinsaline: der grösste Salzstreuer des Landes.',
  badi:'Badi: Wer vom Beckenrand springt, hört die Pfeife bis Liechtenstein.',
  kreisel:'Kreiselkunst: 80\'000 Franken. Es stellt «Bewegung» dar. Oder eine Büroklammer.',
  ballon:'Ballon über Château-d’Oex: heisse Luft, ausnahmsweise nicht aus Bern.',
  gletscher:'Aletschgletscher: Bitte nicht so warm anschauen.',
  seilbahn:'Luftseilbahn: Oben kostet das Hahnenwasser neun Franken. Die Aussicht ist im Preis inbegriffen, das Wasser nicht.',
  berta:'Muh. (Berta ist nicht zum Verkauf.)', uhr:'Riesenuhr im Jura: geht genau. Du bist zu spät.',
  turm:'Basel baut in Weiss, in Stufen und immer noch ein bisschen höher.', hotel:'Das Hotel in St. Moritz. Ein Glas Wasser: 14 Stutz. Mit Aussicht: 22.'
};
