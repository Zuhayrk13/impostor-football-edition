/* Lakaz: extra content for the team games. TABOO: [emoji, word, forbidden words]; QUIZ: [question, answer, level]. */
(() => {
  /* emoji ; word ; three forbidden words, each "English|French|Kreol" */
  const cards = `
🐮;Cow|Vache|Vas;Milk, Farm, Grass|Lait, Ferme, Herbe|Dile, Laferm, Lerb
🐷;Pig|Cochon|Koson;Pink, Mud, Farm|Rose, Boue, Ferme|Roz, Labou, Laferm
🐵;Monkey|Singe|Zako;Banana, Tree, Climb|Banane, Arbre, Grimper|Banann, Pie, Monte
🐍;Snake|Serpent|Serpan;Long, Legs, Venom|Long, Pattes, Venin|Long, Lipie, Pwazon
🐴;Horse|Cheval|Seval;Ride, Race, Run|Monter, Course, Courir|Monte, Lekours, Galoupe
🐰;Rabbit|Lapin|Lapin;Ears, Carrot, Jump|Oreilles, Carotte, Sauter|Zorey, Karot, Sote
🦋;Butterfly|Papillon|Papiyon;Wings, Colours, Caterpillar|Ailes, Couleurs, Chenille|Lezel, Kouler, Seniy
🐜;Ant|Fourmi|Fourmi;Small, Sugar, Line|Petit, Sucre, File|Tipti, Disik, Lalign
🐳;Whale|Baleine|Balenn;Big, Sea, Water|Gros, Mer, Eau|Gro, Lamer, Dilo
🐙;Octopus|Pieuvre|Ourit;Arms, Sea, Curry|Bras, Mer, Cari|Lebra, Lamer, Kari
🦀;Crab|Crabe|Krab;Beach, Sideways, Pincers|Plage, Côté, Pinces|Laplaz, Kote, Pins
🦉;Owl|Hibou|Ibou;Night, Eyes, Bird|Nuit, Yeux, Oiseau|Lanwit, Lizie, Zwazo
🐊;Crocodile|Crocodile|Krokodil;Teeth, River, Green|Dents, Rivière, Vert|Ledan, Larivier, Ver
🐫;Camel|Chameau|Samo;Desert, Hump, Sand|Désert, Bosse, Sable|Dezer, Bos, Disab
🦘;Kangaroo|Kangourou|Kangourou;Jump, Pocket, Australia|Sauter, Poche, Australie|Sote, Pos, Lostrali
🦓;Zebra|Zèbre|Zeb;Stripes, Black, Horse|Rayures, Noir, Cheval|Lalign, Nwar, Seval
🐺;Wolf|Loup|Loup;Dog, Moon, Pigs|Chien, Lune, Cochons|Lisien, Lalinn, Koson
🦕;Dinosaur|Dinosaure|Dinozor;Big, Old, Animal|Gros, Vieux, Animal|Gro, Vye, Zanimo
🪳;Cockroach|Cafard|Kankrela;Kitchen, Brown, Insect|Cuisine, Brun, Insecte|Lakwizinn, Maron, Insek
🐐;Goat|Chèvre|Kabri;Beard, Horns, Farm|Barbe, Cornes, Ferme|Labarb, Korn, Laferm
🐔;Chicken|Poule|Poul;Egg, Bird, Rooster|Œuf, Oiseau, Coq|Dizef, Zwazo, Kok
🦜;Parrot|Perroquet|Kato;Talk, Bird, Repeat|Parler, Oiseau, Répéter|Koze, Zwazo, Repete
🦌;Deer|Cerf|Serf;Horns, Forest, Hunt|Cornes, Forêt, Chasse|Korn, Bwa, Lasas
🐟;Fishing|Pêcher|Lapes;Fish, Rod, Sea|Poisson, Canne, Mer|Pwason, Gol, Lamer
🍍;Pineapple|Ananas|Zanana;Fruit, Yellow, Spikes|Fruit, Jaune, Piquants|Fri, Zonn, Pikan
🍊;Orange|Orange|Zoranz;Fruit, Juice, Round|Fruit, Jus, Rond|Fri, Zi, Ron
🍎;Apple|Pomme|Pom;Fruit, Red, Tree|Fruit, Rouge, Arbre|Fri, Rouz, Pie
🍓;Strawberry|Fraise|Frez;Red, Fruit, Small|Rouge, Fruit, Petit|Rouz, Fri, Tipti
🍇;Grapes|Raisin|Rezin;Fruit, Small, Bunch|Fruit, Petit, Grappe|Fri, Tipti, Grap
🥕;Carrot|Carotte|Karot;Orange, Rabbit, Vegetable|Orange, Lapin, Légume|Oranz, Lapin, Legim
🥔;Potato|Pomme de terre|Pomdeter;Chips, Vegetable, Earth|Frites, Légume, Terre|Frit, Legim, Later
🍅;Tomato|Tomate|Pomdamour;Red, Salad, Round|Rouge, Salade, Rond|Rouz, Salad, Ron
🧀;Cheese|Fromage|Fromaz;Milk, Mouse, Yellow|Lait, Souris, Jaune|Dile, Souri, Zonn
🥛;Milk|Lait|Dile;White, Cow, Drink|Blanc, Vache, Boire|Blan, Vas, Bwar
🧈;Butter|Beurre|Diber;Bread, Yellow, Spread|Pain, Jaune, Étaler|Dipin, Zonn, Mete
🍟;Chips (fries)|Frites|Frit;Potato, Salt, Burger|Pomme de terre, Sel, Burger|Pomdeter, Disel, Burger
🍔;Burger|Hamburger|Burger;Bread, Meat, Fries|Pain, Viande, Frites|Dipin, Laviann, Frit
🍿;Popcorn|Pop-corn|Popkorn;Cinema, Corn, Film|Cinéma, Maïs, Film|Sinema, May, Fim
🍲;Soup|Soupe|Lasoup;Spoon, Hot, Bowl|Cuillère, Chaud, Bol|Kouyer, So, Bol
🍵;Tea|Thé|Dite;Drink, Hot, Cup|Boire, Chaud, Tasse|Bwar, So, Tas
☕;Coffee|Café|Kafe;Drink, Black, Morning|Boire, Noir, Matin|Bwar, Nwar, Gramatin
💧;Water|Eau|Dilo;Drink, Sea, Wet|Boire, Mer, Mouillé|Bwar, Lamer, Mouye
🍛;Curry|Cari|Kari;Rice, Spices, Sauce|Riz, Épices, Sauce|Diri, Zepis, Lasos
🥘;Briani|Briani|Briyani;Rice, Meat, Wedding|Riz, Viande, Mariage|Diri, Laviann, Maryaz
🫓;Dholl puri|Dholl puri|Dalpouri;Street, Curry, Flat|Rue, Cari, Plat|Lari, Kari, Plat
🧆;Chilli bites|Gâteaux piments|Gato piman;Chilli, Fried, Bread|Piment, Frit, Pain|Piman, Frir, Dipin
🥟;Samosa|Samoussa|Samousa;Triangle, Fried, Snack|Triangle, Frit, Goûter|Triang, Frir, Goute
🥤;Alouda|Alouda|Alouda;Milk, Drink, Cold|Lait, Boire, Froid|Dile, Bwar, Fre
🔴;Lychee|Litchi|Letsi;Red, Christmas, Fruit|Rouge, Noël, Fruit|Rouz, Nwel, Fri
🍬;Sweets|Bonbons|Bonbon;Sugar, Children, Teeth|Sucre, Enfants, Dents|Disik, Zanfan, Ledan
🍪;Biscuit|Biscuit|Biskwi;Tea, Cake, Eat|Thé, Gâteau, Manger|Dite, Gato, Manze
🎂;Cake|Gâteau|Gato;Birthday, Sweet, Candle|Anniversaire, Sucré, Bougie|Laniverser, Dou, Labouzi
🚪;Door|Porte|Laport;Open, Key, House|Ouvrir, Clé, Maison|Ouver, Lakle, Lakaz
🪟;Window|Fenêtre|Lafnet;Glass, Open, Look|Verre, Ouvrir, Regarder|Ver, Ouver, Gete
🪑;Chair|Chaise|Sez;Sit, Table, Legs|Asseoir, Table, Pieds|Asize, Latab, Lipie
🛋️;Sofa|Canapé|Kanape;Sit, Living room, TV|Asseoir, Salon, Télé|Asize, Salon, Televizion
🍽️;Table|Table|Latab;Eat, Chair, Legs|Manger, Chaise, Pieds|Manze, Sez, Lipie
🛌;Pillow|Oreiller|Lorye;Bed, Head, Sleep|Lit, Tête, Dormir|Lili, Latet, Dormi
🕯️;Candle|Bougie|Labouzi;Light, Cake, Fire|Lumière, Gâteau, Feu|Lalimier, Gato, Dife
🧼;Soap|Savon|Savon;Wash, Hands, Water|Laver, Mains, Eau|Lave, Lame, Dilo
🪥;Toothbrush|Brosse à dents|Bros ledan;Teeth, Mouth, Morning|Dents, Bouche, Matin|Ledan, Labous, Gramatin
🔪;Knife|Couteau|Kouto;Cut, Fork, Kitchen|Couper, Fourchette, Cuisine|Koupe, Fourset, Lakwizinn
🥄;Spoon|Cuillère|Kouyer;Soup, Fork, Eat|Soupe, Fourchette, Manger|Lasoup, Fourset, Manze
🚽;Toilet|Toilettes|Twalet;Bathroom, Sit, Paper|Salle de bain, Asseoir, Papier|Saldebin, Asize, Papie
🧻;Toilet paper|Papier toilette|Papie twalet;White, Roll, Bathroom|Blanc, Rouleau, Salle de bain|Blan, Roulo, Saldebin
📖;Book|Livre|Liv;Read, Pages, Story|Lire, Pages, Histoire|Lir, Paz, Zistwar
✏️;Pencil|Crayon|Kreyon;Write, Draw, School|Écrire, Dessiner, École|Ekrir, Desine, Lekol
💻;Computer|Ordinateur|Ordinater;Screen, Keyboard, Internet|Écran, Clavier, Internet|Lekran, Klavye, Internet
🎛️;Remote control|Télécommande|Rimot;TV, Button, Sofa|Télé, Bouton, Canapé|Televizion, Bouton, Kanape
🔦;Torch|Lampe de poche|Tors;Light, Dark, Battery|Lumière, Noir, Pile|Lalimier, Nwar, Batri
🌀;Fan|Ventilateur|Vantilater;Hot, Air, Turn|Chaud, Air, Tourner|So, Ler, Tourne
🗑️;Bin|Poubelle|Poubel;Rubbish, Throw, Dirty|Ordures, Jeter, Sale|Salte, Zete, Sal
🔨;Hammer|Marteau|Marto;Nail, Hit, Tool|Clou, Taper, Outil|Koulou, Tape, Zouti
💊;Medicine|Médicament|Medsinn;Sick, Doctor, Pharmacy|Malade, Docteur, Pharmacie|Malad, Dokter, Farmasi
📷;Camera|Appareil photo|Kamera;Picture, Smile, Phone|Photo, Sourire, Téléphone|Foto, Sourir, Telefonn
👟;Shoes|Chaussures|Soulie;Feet, Walk, Socks|Pieds, Marcher, Chaussettes|Lipie, Marse, Soset
🎩;Hat|Chapeau|Sapo;Head, Sun, Wear|Tête, Soleil, Porter|Latet, Soley, Mete
💍;Ring|Bague|Bag;Finger, Wedding, Gold|Doigt, Mariage, Or|Ledwa, Maryaz, Lor
⌚;Watch|Montre|Mont;Time, Wrist, Clock|Heure, Poignet, Horloge|Ler, Pwagne, Lorloz
👗;Dress|Robe|Rob;Girl, Wear, Wedding|Fille, Porter, Mariage|Tifi, Mete, Maryaz
👖;Trousers|Pantalon|Kalson;Legs, Wear, Belt|Jambes, Porter, Ceinture|Lazam, Mete, Sintir
🧦;Pyjamas|Pyjama|Pizama;Sleep, Night, Bed|Dormir, Nuit, Lit|Dormi, Lanwit, Lili
🩴;Flip-flops|Savates|Savat;Beach, Feet, Shoes|Plage, Pieds, Chaussures|Laplaz, Lipie, Soulie
👃;Nose|Nez|Nene;Smell, Face, Middle|Sentir, Visage, Milieu|Santi, Figir, Milie
👂;Ear|Oreille|Zorey;Hear, Head, Two|Entendre, Tête, Deux|Tande, Latet, De
👁️;Eye|Œil|Lizie;See, Face, Glasses|Voir, Visage, Lunettes|Trouve, Figir, Linet
🦷;Tooth|Dent|Ledan;Mouth, White, Brush|Bouche, Blanc, Brosse|Labous, Blan, Bros
👅;Tongue|Langue|Lalang;Mouth, Taste, Lick|Bouche, Goûter, Lécher|Labous, Goute, Lese
❤️;Heart|Cœur|Leker;Love, Beat, Red|Amour, Battre, Rouge|Lamour, Bate, Rouz
🧔;Beard|Barbe|Labarb;Man, Face, Hair|Homme, Visage, Poils|Zom, Figir, Pwal
⭐;Star|Étoile|Zetwal;Night, Sky, Shine|Nuit, Ciel, Briller|Lanwit, Lesiel, Briye
☁️;Cloud|Nuage|Nyaz;Sky, White, Rain|Ciel, Blanc, Pluie|Lesiel, Blan, Lapli
💨;Wind|Vent|Divan;Blow, Air, Cyclone|Souffler, Air, Cyclone|Soufle, Ler, Siklonn
⛰️;Mountain|Montagne|Montagn;High, Climb, Rock|Haut, Grimper, Rocher|Ot, Monte, Ros
🏞️;River|Rivière|Larivier;Water, Sea, Fish|Eau, Mer, Poisson|Dilo, Lamer, Pwason
💦;Waterfall|Cascade|Kaskad;Water, Fall, Chamarel|Eau, Tomber, Chamarel|Dilo, Tonbe, Samarel
🌳;Tree|Arbre|Pie;Leaves, Wood, Green|Feuilles, Bois, Vert|Fey, Dibwa, Ver
🌹;Flower|Fleur|Fler;Garden, Smell, Colour|Jardin, Sentir, Couleur|Zardin, Santi, Kouler
🔥;Fire|Feu|Dife;Hot, Burn, Red|Chaud, Brûler, Rouge|So, Brile, Rouz
❄️;Snow|Neige|Lanez;Cold, White, Winter|Froid, Blanc, Hiver|Fre, Blan, Liver
⚡;Lightning|Éclair|Zekler;Storm, Light, Thunder|Orage, Lumière, Tonnerre|Loraz, Lalimier, Tapaz
🏜️;Desert|Désert|Dezer;Sand, Hot, Camel|Sable, Chaud, Chameau|Disab, So, Samo
🌵;Cactus|Cactus|Kaktis;Spikes, Desert, Plant|Piquants, Désert, Plante|Pikan, Dezer, Plant
🏝️;Rodrigues|Rodrigues|Rodrig;Island, Mauritius, Octopus|Île, Maurice, Ourite|Lil, Moris, Ourit
🛒;Supermarket|Supermarché|Sipermarse;Buy, Trolley, Food|Acheter, Caddie, Nourriture|Aste, Saryo, Manze
🧺;Market|Bazar|Bazar;Vegetables, Buy, Sell|Légumes, Acheter, Vendre|Legim, Aste, Vann
🍽️;Restaurant|Restaurant|Restoran;Eat, Waiter, Menu|Manger, Serveur, Menu|Manze, Server, Meni
🏦;Bank|Banque|Labank;Money, Card, Rich|Argent, Carte, Riche|Larzan, Kart, Ris
🦁;Zoo|Zoo|Zou;Animals, Lion, Cage|Animaux, Lion, Cage|Zanimo, Lion, Kaz
🏨;Hotel|Hôtel|Lotel;Sleep, Holiday, Room|Dormir, Vacances, Chambre|Dormi, Vakans, Lasam
🏊;Swimming pool|Piscine|Pisinn;Swim, Water, Blue|Nager, Eau, Bleu|Naze, Dilo, Ble
🏰;Castle|Château|Sato;King, Princess, Big|Roi, Princesse, Grand|Lerwa, Prinses, Gran
🎡;Funfair|Fête foraine|Lafwar;Games, Rides, Lights|Jeux, Manèges, Lumières|Zwe, Manez, Lalimier
🚏;Bus stop|Arrêt de bus|Bistop;Bus, Wait, Road|Bus, Attendre, Route|Bis, Atann, Sime
💈;Barber|Coiffeur|Kwafer;Hair, Cut, Scissors|Cheveux, Couper, Ciseaux|Seve, Koupe, Sizo
🚀;Space|Espace|Lespas;Planet, Rocket, Star|Planète, Fusée, Étoile|Planet, Fize, Zetwal
🏙️;Port Louis|Port-Louis|Porlwi;Capital, Mauritius, City|Capitale, Maurice, Ville|Kapital, Moris, Lavil
👩‍⚕️;Doctor|Docteur|Dokter;Sick, Hospital, Medicine|Malade, Hôpital, Médicament|Malad, Lopital, Medsinn
👩‍🏫;Teacher|Professeur|Profeser;School, Class, Children|École, Classe, Enfants|Lekol, Klas, Zanfan
👮;Police officer|Policier|Polisie;Thief, Uniform, Prison|Voleur, Uniforme, Prison|Voler, Iniform, Prizon
👨‍✈️;Pilot|Pilote|Pilot;Plane, Fly, Sky|Avion, Voler, Ciel|Avion, Anvole, Lesiel
📮;Postman|Facteur|Fakter;Letter, Post, House|Lettre, Poste, Maison|Let, Lapos, Lakaz
🎣;Fisherman|Pêcheur|Peser;Fish, Boat, Sea|Poisson, Bateau, Mer|Pwason, Bato, Lamer
🧑‍🚀;Astronaut|Astronaute|Astronot;Space, Moon, Rocket|Espace, Lune, Fusée|Lespas, Lalinn, Fize
🏴‍☠️;Pirate|Pirate|Pirat;Boat, Treasure, Sea|Bateau, Trésor, Mer|Bato, Trezor, Lamer
👸;Princess|Princesse|Prinses;Castle, Dress, King|Château, Robe, Roi|Sato, Rob, Lerwa
🤖;Robot|Robot|Robo;Machine, Talk, Metal|Machine, Parler, Métal|Masinn, Koze, Metal
🐉;Dragon|Dragon|Dragon;Fire, Fly, Big|Feu, Voler, Gros|Dife, Anvole, Gro
🧛;Vampire|Vampire|Vanpir;Blood, Night, Teeth|Sang, Nuit, Dents|Disan, Lanwit, Ledan
🧜‍♀️;Mermaid|Sirène|Sirenn;Sea, Fish, Woman|Mer, Poisson, Femme|Lamer, Pwason, Fam
👽;Alien|Extraterrestre|Extraterres;Space, Green, Planet|Espace, Vert, Planète|Lespas, Ver, Planet
🦸;Superhero|Super-héros|Siperero;Cape, Fly, Strong|Cape, Voler, Fort|Kap, Anvole, For
👴;Grandpa|Papi|Granpapa;Old, Dad, Family|Vieux, Papa, Famille|Vye, Papa, Fami
👯;Twins|Jumeaux|Zimo;Two, Same, Born|Deux, Pareil, Né|De, Parey, Ne
🥸;Thief|Voleur|Voler;Steal, Police, Take|Voler, Police, Prendre|Kokin, Lapolis, Pran
🚆;Train|Train|Trin;Rails, Station, Long|Rails, Gare, Long|Ray, Lagar, Long
⛵;Boat|Bateau|Bato;Sea, Water, Float|Mer, Eau, Flotter|Lamer, Dilo, Flote
🚁;Helicopter|Hélicoptère|Elikopter;Fly, Sky, Noise|Voler, Ciel, Bruit|Anvole, Lesiel, Tapaz
🚑;Ambulance|Ambulance|Lanbilans;Hospital, Sick, Fast|Hôpital, Malade, Vite|Lopital, Malad, Vit
🏍️;Motorbike|Moto|Motosiklet;Wheels, Helmet, Fast|Roues, Casque, Vite|Larou, Kask, Vit
🚕;Taxi|Taxi|Taxi;Car, Pay, Driver|Voiture, Payer, Chauffeur|Loto, Peye, Sofer
🎸;Guitar|Guitare|Gitar;Music, Strings, Play|Musique, Cordes, Jouer|Lamizik, Lakord, Zwe
🎹;Piano|Piano|Piano;Music, Keys, Black|Musique, Touches, Noir|Lamizik, Tous, Nwar
🎲;Dice|Dé|Lede;Game, Six, Throw|Jeu, Six, Lancer|Zwe, Sis, Avoye
🃏;Cards|Cartes|Kart;Game, King, Heart|Jeu, Roi, Cœur|Zwe, Lerwa, Leker
🎆;Fireworks|Feu d'artifice|Fedartifis;Sky, New Year, Noise|Ciel, Nouvel An, Bruit|Lesiel, Nouvel An, Tapaz
🎊;New Year|Nouvel An|Nouvel An;December, Midnight, Party|Décembre, Minuit, Fête|Desam, Minwi, Fet
🌛;Eid|Aïd|Eid;Ramadan, Moon, Briani|Ramadan, Lune, Briani|Ramadan, Lalinn, Briyani
🧺;Picnic|Pique-nique|Piknik;Beach, Eat, Basket|Plage, Manger, Panier|Laplaz, Manze, Panie
🙈;Hide and seek|Cache-cache|Kasiet;Find, Count, Game|Trouver, Compter, Jeu|Trouve, Konte, Zwe
🎠;Merry-go-round|Manège|Manez;Horses, Turn, Children|Chevaux, Tourner, Enfants|Seval, Tourne, Zanfan
🏊;Swimming|Nager|Naze;Water, Sea, Pool|Eau, Mer, Piscine|Dilo, Lamer, Pisinn
💤;Sleeping|Dormir|Dormi;Bed, Night, Tired|Lit, Nuit, Fatigué|Lili, Lanwit, Fatige
😂;Laughing|Rire|Riye;Funny, Joke, Smile|Drôle, Blague, Sourire|Komik, Blag, Sourir
😭;Crying|Pleurer|Plore;Sad, Tears, Baby|Triste, Larmes, Bébé|Tris, Larm, Tibaba
🤧;Sneezing|Éternuer|Eternie;Nose, Cold, Pepper|Nez, Rhume, Poivre|Nene, Grip, Dipwav
📸;Selfie|Selfie|Selfi;Photo, Phone, Face|Photo, Téléphone, Visage|Foto, Telefonn, Figir
🏀;Basketball|Basket|Basketborl;Ball, Ring, Tall|Ballon, Panier, Grand|Boul, Panie, Gran
🎾;Tennis|Tennis|Tennis;Ball, Racket, Net|Balle, Raquette, Filet|Boul, Raket, File
🥇;Medal|Médaille|Meday;Gold, Win, Neck|Or, Gagner, Cou|Lor, Gagne, Likou
📝;Exam|Examen|Lexame;School, Questions, Study|École, Questions, Étudier|Lekol, Kestion, Etidie
🎒;School bag|Cartable|Sak lekol;Books, Back, Carry|Livres, Dos, Porter|Liv, Ledo, Sarye
🤫;Secret|Secret|Sekre;Tell, Hide, Whisper|Dire, Cacher, Chuchoter|Dir, Kasiet, Dousman
🍀;Luck|Chance|Sans;Win, Good, Four|Gagner, Bon, Quatre|Gagne, Bon, Kat
😨;Fear|Peur|Laper;Scared, Dark, Ghost|Effrayé, Noir, Fantôme|Per, Nwar, Fantom
👠;Cinderella|Cendrillon|Sandriyon;Shoe, Ball, Midnight|Chaussure, Bal, Minuit|Soulie, Bal, Minwi
🍎;Snow White|Blanche-Neige|Blans-Nez;Dwarfs, Apple, Mirror|Nains, Pomme, Miroir|Nin, Pom, Mirwar
🤥;Pinocchio|Pinocchio|Pinokio;Nose, Lie, Wood|Nez, Mensonge, Bois|Nene, Manti, Dibwa
🕷️;Spider-Man|Spider-Man|Spider-Man;Hero, Web, Wall|Héros, Toile, Mur|Ero, Latwal, Miray
⚡;Harry Potter|Harry Potter|Harry Potter;Wizard, Glasses, Magic|Sorcier, Lunettes, Magie|Sorsie, Linet, Mazi
🧞;Aladdin|Aladdin|Aladin;Lamp, Genie, Carpet|Lampe, Génie, Tapis|Lalanp, Zeni, Tapi
🚢;Titanic|Titanic|Titanic;Boat, Ice, Sink|Bateau, Glace, Couler|Bato, Laglas, Koule`;
  window.FAMILY.TABOO.push(...cards.trim().split("\n").map(l => l.split(";")));

  window.FAMILY.QUIZ.push(
    ["Which animal goes \"meh\" and has a beard?|Quel animal bêle et a une barbichette ?|Ki zanimo ena enn ti labarb ek fer \"mee\"?", "The goat|La chèvre|Kabri", 1], ["What do we put on bread to make it sweet?|Que met-on sur le pain pour le rendre sucré ?|Ki nou met lor dipin pou li vinn dou?", "Jam (or honey, chocolate)|De la confiture (ou miel, chocolat)|Konfitir (ouswa dimiel, sokola)", 1], ["What colour is the grass?|De quelle couleur est l'herbe ?|Ki kouler lerb?", "Green|Verte|Ver", 1], ["Which animal hops and has long ears?|Quel animal fait des bonds et a de longues oreilles ?|Ki zanimo sote ek ena long zorey?", "The rabbit|Le lapin|Lapin", 1],
    ["What do you use to eat soup?|Avec quoi mange-t-on la soupe ?|Ar ki to manz lasoup?", "A spoon|Une cuillère|Enn kouyer", 1], ["What opens a locked door?|Qu'est-ce qui ouvre une porte fermée ?|Ki ouver enn laport ferme?", "A key|Une clé|Enn lakle", 1], ["How many days are there in a weekend?|Combien de jours dans un week-end ?|Komie zour ena dan enn wikenn?", "2", 1], ["Which day comes before Sunday?|Quel jour vient avant dimanche ?|Ki zour vini avan dimans?", "Saturday|Samedi|Samdi", 1],
    ["What do you see in the sky at night, round and white?|Que voit-on dans le ciel la nuit, rond et blanc ?|Ki to trouv dan lesiel aswar, ron ek blan?", "The Moon|La Lune|Lalinn", 1], ["Which animal has black and white stripes?|Quel animal a des rayures noires et blanches ?|Ki zanimo ena lalign nwar ek blan?", "The zebra|Le zèbre|Zeb", 1], ["Which animal has the longest neck?|Quel animal a le plus long cou ?|Ki zanimo ena pli long likou?", "The giraffe|La girafe|Ziraf", 1], ["What do you wear when it is cold?|Que porte-t-on quand il fait froid ?|Ki to mete kan fer fre?", "A coat (or a jumper)|Un manteau (ou un pull)|Enn manto (ouswa enn pul)", 1],
    ["What do bees fly to?|Sur quoi se posent les abeilles ?|Lor ki bann mous dimiel poze?", "Flowers|Les fleurs|Bann fler", 1], ["What do we call Mum's mum?|Comment appelle-t-on la maman de maman ?|Kouma nou apel mama nou mama?", "Grandma|Mamie|Granmama", 1], ["How many legs does a chicken have?|Combien de pattes a une poule ?|Komie lipie enn poul ena?", "2", 1], ["What does a fire engine carry to put out fires?|Que transporte un camion de pompiers pour éteindre le feu ?|Ki enn kamion ponpie sarye pou tengn dife?", "Water|De l'eau|Dilo", 1],
    ["What is the opposite of \"big\"?|Quel est le contraire de « grand » ?|Ki kontrer \"gran\"?", "Small|Petit|Tipti", 1], ["What is the opposite of \"day\"?|Quel est le contraire de « jour » ?|Ki kontrer \"lizour\"?", "Night|La nuit|Lanwit", 1], ["What is the opposite of \"fast\"?|Quel est le contraire de « rapide » ?|Ki kontrer \"vit\"?", "Slow|Lent|Dousman", 1], ["Two plus three makes...?|Deux plus trois font... ?|De ek trwa fer...?", "5", 1],
    ["Ten minus four makes...?|Dix moins quatre font... ?|Dis mwins kat fer...?", "6", 1], ["What comes out of a volcano?|Que sort-il d'un volcan ?|Ki sorti dan enn volkan?", "Lava|De la lave|Lalav", 1], ["Which animal gives us wool?|Quel animal donne de la laine ?|Ki zanimo donn nou lalenn?", "The sheep|Le mouton|Mouton", 1], ["What do you blow into to make it fly at a party?|Dans quoi souffle-t-on pour décorer une fête ?|Dan ki to soufle ler pou enn fet?", "A balloon|Un ballon|Enn balonn", 1],
    ["Seven times eight makes...?|Sept fois huit font... ?|Set fwa wit fer...?", "56", 2], ["Nine times nine makes...?|Neuf fois neuf font... ?|Nef fwa nef fer...?", "81", 2], ["Half of one hundred is...?|La moitié de cent, c'est... ?|Lamwatie san, se...?", "50", 1], ["How many minutes are in half an hour?|Combien de minutes dans une demi-heure ?|Komie minit dan enn demi-er?", "30", 1],
    ["How many years are in a century?|Combien d'années dans un siècle ?|Komie lane ena dan enn siek?", "100", 2], ["How many sides does a square have?|Combien de côtés a un carré ?|Komie kote enn kare ena?", "4", 1], ["What is a shape with eight sides called?|Comment s'appelle une forme à huit côtés ?|Kouma apel enn form ki ena wit kote?", "An octagon|Un octogone|Enn oktagonn", 3], ["How many grams are in one kilogram?|Combien de grammes dans un kilogramme ?|Komie gram ena dan enn kilo?", "1000", 2],
    ["What is the capital of Germany?|Quelle est la capitale de l'Allemagne ?|Ki kapital Lalmagn?", "Berlin", 2], ["What is the capital of Spain?|Quelle est la capitale de l'Espagne ?|Ki kapital Lespagn?", "Madrid", 2], ["What is the capital of Japan?|Quelle est la capitale du Japon ?|Ki kapital Zapon?", "Tokyo", 2], ["What is the capital of China?|Quelle est la capitale de la Chine ?|Ki kapital Lasinn?", "Beijing|Pékin|Beijing", 2],
    ["What is the capital of Australia?|Quelle est la capitale de l'Australie ?|Ki kapital Lostrali?", "Canberra", 3], ["What is the capital of Egypt?|Quelle est la capitale de l'Égypte ?|Ki kapital Lezip?", "Cairo|Le Caire|Ker", 2], ["What is the capital of Kenya?|Quelle est la capitale du Kenya ?|Ki kapital Kenya?", "Nairobi", 3], ["What is the capital of the United States?|Quelle est la capitale des États-Unis ?|Ki kapital Lamerik?", "Washington", 2],
    ["What is the main town of Rodrigues?|Quelle est la ville principale de Rodrigues ?|Ki prinsipal lavil Rodrig?", "Port Mathurin|Port-Mathurin|Por Matirin", 3], ["Which French island is the closest to Mauritius?|Quelle île française est la plus proche de Maurice ?|Ki lil Franse pli pre ar Moris?", "Réunion|La Réunion|Larenion", 2], ["Which language came with Indian workers and is still spoken in some Mauritian villages?|Quelle langue des travailleurs indiens est encore parlée dans des villages mauriciens ?|Ki lang bann travayer Indien finn amene ek ankor koz dan bann vilaz?", "Bhojpuri|Le bhojpuri|Bhojpuri", 3], ["Which European people came first to live in Mauritius and gave it its name?|Quel peuple européen s'est installé en premier à Maurice et lui a donné son nom ?|Ki pep Lerop finn vinn res premie dan Moris ek finn donn li so nom?", "The Dutch|Les Hollandais|Bann Olande", 3],
    ["Which country ruled Mauritius just before independence?|Quel pays gouvernait Maurice juste avant l'indépendance ?|Ki pei ti pe diriz Moris zis avan lindepandans?", "Britain|La Grande-Bretagne|Langleter", 2], ["Who was the first Prime Minister of independent Mauritius?|Qui a été le premier Premier ministre de Maurice indépendante ?|Kisannla ti premie Premie Minis Moris apre lindepandans?", "Sir Seewoosagur Ramgoolam", 3], ["What is the money of Mauritius called?|Comment s'appelle la monnaie de Maurice ?|Kouma apel larzan Moris?", "The rupee|La roupie|Roupi", 1], ["What money is used in France?|Quelle monnaie utilise-t-on en France ?|Ki larzan zot servi dan Lafrans?", "The euro|L'euro|Euro", 2],
    ["Which country has a maple leaf on its flag?|Quel pays a une feuille d'érable sur son drapeau ?|Ki pei ena enn fey lor so drapo?", "Canada|Le Canada|Kanada", 2], ["Which country gave the world pizza and pasta?|De quel pays viennent la pizza et les pâtes ?|Depi ki pei pizza ek pat sorti?", "Italy|L'Italie|Itali", 1], ["In which city is the Statue of Liberty?|Dans quelle ville est la statue de la Liberté ?|Dan ki lavil Stati Laliberte ete?", "New York", 2], ["In which city is the Eiffel Tower?|Dans quelle ville est la tour Eiffel ?|Dan ki lavil tour Effel ete?", "Paris|Paris|Pari", 1],
    ["Which is the coldest continent?|Quel est le continent le plus froid ?|Ki kontinan pli fre?", "Antarctica|L'Antarctique|Lantartik", 2], ["On which continent is Egypt?|Sur quel continent est l'Égypte ?|Lor ki kontinan Lezip ete?", "Africa|L'Afrique|Lafrik", 2], ["What is the highest mountain in the world?|Quelle est la plus haute montagne du monde ?|Ki montagn pli ot dan lemond?", "Mount Everest|L'Everest|Everest", 1], ["Which bird cannot fly but swims very well?|Quel oiseau ne vole pas mais nage très bien ?|Ki zwazo pa anvole me naz bien?", "The penguin|Le manchot (pingouin)|Pingwin", 1],
    ["What do pandas eat?|Que mangent les pandas ?|Ki bann panda manze?", "Bamboo|Du bambou|Banbou", 1], ["What do we call animals that eat only plants?|Comment appelle-t-on les animaux qui ne mangent que des plantes ?|Kouma apel bann zanimo ki manz zis plant?", "Herbivores|Les herbivores|Erbivor", 2], ["What is a group of wolves called?|Comment appelle-t-on un groupe de loups ?|Kouma apel enn group loup?", "A pack|Une meute|Enn band loup", 3], ["Which sea animal has eight arms?|Quel animal marin a huit bras ?|Ki zanimo lamer ena wit lebra?", "The octopus|La pieuvre|Ourit", 1],
    ["What do tadpoles become?|Que deviennent les têtards ?|Ki bann tetar vini?", "Frogs|Des grenouilles|Grenouy", 2], ["Which insect glows in the dark?|Quel insecte brille dans le noir ?|Ki insek briye dan nwar?", "The firefly|La luciole|Mous dife", 2], ["What part of the body do you use to smell?|Avec quelle partie du corps sent-on les odeurs ?|Ar ki parti lekor to santi loder?", "The nose|Le nez|Nene", 1], ["What is the biggest organ of the body?|Quel est le plus grand organe du corps ?|Ki pli gran organn dan lekor?", "The skin|La peau|Lapo", 3],
    ["What do our lungs do?|À quoi servent les poumons ?|Ki servi nou poumon?", "They help us breathe|À respirer|Zot ed nou respire", 2], ["What do the bones in your body make together?|Que forment tous les os du corps ?|Ki tou bann lezo dan lekor form ansam?", "The skeleton|Le squelette|Skelet", 2], ["What tool do doctors use to listen to the heart?|Avec quoi le docteur écoute-t-il le cœur ?|Ar ki dokter ekout leker?", "A stethoscope|Un stéthoscope|Enn stetoskop", 3], ["Which planet do we live on?|Sur quelle planète vivons-nous ?|Lor ki planet nou reste?", "The Earth|La Terre|Later", 1],
    ["What is the biggest planet?|Quelle est la plus grosse planète ?|Ki pli gro planet?", "Jupiter|Jupiter|Zipiter", 2], ["What makes a plant grow, with water?|De quoi une plante a-t-elle besoin, avec l'eau ?|Ki enn plant bizin pou grandi, ansam ar dilo?", "Light from the sun|De la lumière du soleil|Lalimier soley", 2], ["What does water become when we boil it?|Que devient l'eau quand elle bout ?|Ki dilo vini kan li bouy?", "Steam|De la vapeur|Vaper", 2], ["What is paper made from?|Avec quoi fait-on le papier ?|Ar ki fer papie?", "Wood (trees)|Du bois (des arbres)|Dibwa (pie)", 2],
    ["What is glass made from?|Avec quoi fait-on le verre ?|Ar ki fer ver?", "Sand|Du sable|Disab", 3], ["Which sport is played at Wimbledon?|Quel sport joue-t-on à Wimbledon ?|Ki spor zot zwe Wimbledon?", "Tennis", 2], ["In which sport do you say \"checkmate\"?|Dans quel jeu dit-on « échec et mat » ?|Dan ki zwe to dir \"esek e mat\"?", "Chess|Les échecs|Esek", 2], ["How often are the Summer Olympic Games?|Tous les combien d'années ont lieu les Jeux olympiques d'été ?|Sak komie lane ena Zwe Olinpik lete?", "Every 4 years|Tous les 4 ans|Sak 4 an", 2],
    ["What colour do you get with blue and red?|Quelle couleur donne bleu + rouge ?|Ki kouler to gagn ar ble ek rouz?", "Purple|Violet|Mov", 1], ["How many strings does a violin have?|Combien de cordes a un violon ?|Komie lakord enn violon ena?", "4", 3], ["Which singer was called the King of Pop?|Quel chanteur appelait-on le roi de la pop ?|Ki santer ti apel Lerwa Pop?", "Michael Jackson", 2], ["Who is the best friend of Shrek?|Qui est le meilleur ami de Shrek ?|Kisannla meyer kamarad Shrek?", "Donkey|L'Âne|Bourik", 1],
    ["What is the name of the cowboy in Toy Story?|Comment s'appelle le cow-boy de Toy Story ?|Kouma apel kowboy dan Toy Story?", "Woody", 1], ["In the story, what do the three little pigs build?|Dans le conte, que construisent les trois petits cochons ?|Dan zistwar, ki trwa ti koson konstrir?", "Houses|Des maisons|Lakaz", 1], ["Who visits Grandma in the forest and meets a wolf?|Qui va voir sa grand-mère dans la forêt et rencontre un loup ?|Kisannla al get so granmama dan bwa ek zwenn enn loup?", "Little Red Riding Hood|Le Petit Chaperon rouge|Ti Saperon Rouz", 1], ["Who is the boy who never grows up?|Quel garçon ne veut jamais grandir ?|Ki garson ki zame anvi vinn gran?", "Peter Pan", 1],
    ["How do you say \"cat\" in Kreol?|Comment dit-on « chat » en kreol ?|Kouma dir \"cat\" an Kreol?", "Sat", 1], ["How do you say \"I'm hungry\" in Kreol?|Comment dit-on « j'ai faim » en kreol ?|Kouma dir \"I'm hungry\" an Kreol?", "Mo gagn fin", 2], ["What does \"zoli\" mean?|Que veut dire « zoli » ?|Ki vedir \"zoli\" an Angle ouswa Franse?", "Pretty|Joli|Pretty / Joli", 1], ["How do you say \"dog\" in French?|Comment dit-on « dog » en français ?|Kouma dir \"dog\" an Franse?", "Chien", 1],
    ["How do you say \"zetwal\" in English?|Comment dit-on « zetwal » en anglais ?|Kouma dir \"zetwal\" an Angle?", "Star", 1], ["How do you say \"key\" in French?|Comment dit-on « key » en français ?|Kouma dir \"key\" an Franse?", "Clé", 1], ["How do you count 1, 2, 3 in Kreol?|Comment compte-t-on 1, 2, 3 en kreol ?|Kouma konte 1, 2, 3 an Kreol?", "Enn, de, trwa", 1], ["What is a \"larkansiel\"?|Qu'est-ce qu'un « larkansiel » ?|Ki kouler ena dan enn larkansiel? Dir trwa!", "A rainbow|Un arc-en-ciel|Rouz, oranz, zonn, ver, ble, mov...", 2]
  );
})();
