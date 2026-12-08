// Contenu français des guides, des nouveautés et de la page confidentialité. build-pages.mjs les transforme en HTML.
// Mêmes slugs, dates et structure que en.ts. Pas de tiret cadratin, phrases simples.

import type { Content } from './types';

const guides: Content['guides'] = [
  {
    slug: 'tv-setup',
    title: 'Afficher la fréquence cardiaque en direct sur la TV de la salle',
    description: "Où placer le portable, HDMI ou cast, réglages d'image de la TV, garder l'écran allumé, et la taille des chiffres vus du fond de la salle.",
    updated: '2026-12-08',
    body: `
<p>HR Wall tourne dans un onglet Chrome ou Edge. Le portable communique avec les ceintures en Bluetooth et envoie l'image à la TV. Réglez ces cinq points une fois, et chaque cours suivant se lance en deux clics.</p>

<h2>1. Placez le portable dans la salle, pas derrière un mur</h2>
<p>Les ceintures cardio Bluetooth sont des émetteurs de faible puissance. Les corps et les murs bloquent bien le signal. Un portable posé sur une étagère dans le bureau du fond perdra des ceintures qui fonctionnent très bien à l'avant de la salle. Placez-le vers le milieu de l'espace, à hauteur de poitrine ou plus haut, avec une vue dégagée sur la zone d'entraînement. Si une ligne affiche sans arrêt Reconnexion quand l'athlète est au fond, déplacez le portable avant d'accuser la ceinture.</p>

<h2>2. En HDMI si possible, en cast sinon</h2>
<p>Un câble HDMI reste la liaison la plus fiable. Caster l'onglet fonctionne aussi, et le léger décalage n'a pas beaucoup d'importance puisque les ceintures envoient environ une mesure par seconde. En cast, vérifiez que le portable ne met pas l'onglet en pause quand l'écran est rabattu. Le plus simple : écran ouvert, chargeur branché, sortie HDMI.</p>
<p>Sur un Mac ou un portable Windows, choisissez <strong>dupliquer</strong> si vous voulez aussi voir l'écran sur le portable, ou <strong>étendre</strong> et faites glisser la fenêtre sur la TV. Appuyez ensuite sur <kbd>F</kbd> dans HR Wall pour passer en plein écran. Les boutons disparaissent après trois secondes sans mouvement de souris.</p>

<h2>3. Réglez l'image de la TV une fois pour toutes</h2>
<ul>
  <li>Mettez l'entrée de la TV en mode <strong>PC</strong> ou <strong>Jeu</strong>. Les modes cinéma recadrent souvent légèrement l'image, ce qui coupe l'horloge et les bords de chaque ligne.</li>
  <li>Désactivez le lissage de mouvement. Il rend les chiffres flous quand ils changent.</li>
  <li>Côté portable, utilisez la résolution native de la TV, en général 1920 par 1080 ou 3840 par 2160.</li>
</ul>

<h2>4. Gardez l'écran allumé</h2>
<p>Pendant le cours, HR Wall demande au navigateur de garder l'écran allumé. Certains portables baissent quand même la luminosité sur batterie ou quand un réglage d'alimentation se déclenche. Branchez le chargeur et réglez l'écran pour qu'il ne se mette jamais en veille sur secteur. Si le navigateur refuse, HR Wall vous prévient une fois par un message.</p>

<h2>5. Vérifiez depuis le fond de la salle</h2>
<p>Voici les tailles de texte utilisées par l'écran en 1920 par 1080, en plein écran, mesurées dans Chrome :</p>
<table>
  <thead><tr><th scope="col">À l'écran</th><th scope="col">4 athlètes</th><th scope="col">6 athlètes</th></tr></thead>
  <tbody>
    <tr><th scope="row">Fréquence cardiaque</th><td>151 px</td><td>123 px</td></tr>
    <tr><th scope="row">Prénom</th><td>73 px</td><td>49 px</td></tr>
    <tr><th scope="row">Zone et % de FC max</th><td>57 px</td><td>39 px</td></tr>
    <tr><th scope="row">Minutes en Z3 et plus</th><td>73 px</td><td>53 px</td></tr>
  </tbody>
</table>
<p>Une TV 16:9 de 55 pouces mesure environ 1 218 mm de large, donc chaque pixel d'une image de 1920 de large fait environ 0,63 mm. La fréquence cardiaque est affichée avec une taille de police de 151 px. Dans les polices système, les chiffres font environ 70 % de la taille de police, soit environ 105 px, ou à peu près 67 mm de haut. C'est le chiffre que les gens regardent en pleine série. Les prénoms et les zones sont plus petits : placez-vous là où s'entraîne l'athlète le plus éloigné et vérifiez que vous arrivez à les lire. Sinon, prenez une TV plus grande ou mettez moins d'athlètes par écran.</p>

<h2>Avant le premier cours</h2>
<ol>
  <li>Ouvrez <a href="/fr/">la page d'accueil</a> sur ce portable et lancez le test du portable.</li>
  <li>Appairez votre propre ceinture et faites le tour de la salle, jusque dans les coins.</li>
  <li>Lancez <a href="/app/?demo&lang=fr">la démo</a> sur la TV pendant une minute pour vérifier l'image.</li>
</ol>
`,
  },
  {
    slug: 'heart-rate-zones-for-hiit',
    title: 'Zones cardio pour le HIIT et les cours collectifs',
    description: "Le modèle à cinq zones utilisé par HR Wall, l'estimation de la FC max, pourquoi la formule selon l'âge peut se tromper pour une personne, et comment lire l'écran pendant le fractionné.",
    updated: '2026-12-08',
    body: `
<p>Une zone est une plage de fréquence cardiaque exprimée en pourcentage du maximum d'une personne. Grâce aux zones, une personne de 25 ans et une autre de 60 ans peuvent travailler au même effort relatif avec des chiffres différents. HR Wall utilise un modèle courant à cinq zones.</p>

<table>
  <thead><tr><th scope="col">Zone</th><th scope="col">% de la FC max</th><th scope="col">Ressenti habituel</th></tr></thead>
  <tbody>
    <tr><th scope="row"><span class="zchip z1">Z1</span> Échauffement</th><td>50 à 59 %</td><td>Mouvement facile, conversation normale</td></tr>
    <tr><th scope="row"><span class="zchip z2">Z2</span> Facile</th><td>60 à 69 %</td><td>Régulier, on peut faire des phrases</td></tr>
    <tr><th scope="row"><span class="zchip z3">Z3</span> Aérobie</th><td>70 à 79 %</td><td>Soutenu, phrases courtes</td></tr>
    <tr><th scope="row"><span class="zchip z4">Z4</span> Seuil</th><td>80 à 89 %</td><td>Dur, quelques mots à la fois</td></tr>
    <tr><th scope="row"><span class="zchip z5">Z5</span> Max</th><td>90 % et plus</td><td>À fond, de quelques secondes à une ou deux minutes</td></tr>
  </tbody>
</table>
<p>En dessous de 50 %, la ligne affiche Repos. La colonne ressenti donne un repère approximatif qui varie selon la personne et sa condition physique. Ce n'est pas un test.</p>

<h2>D'où vient la FC max</h2>
<p>Si vous saisissez seulement un âge, HR Wall estime la FC max avec la formule de Tanaka : 208 moins 0,7 fois l'âge. Tanaka, Monahan et Seals l'ont publiée en 2001 dans le Journal of the American College of Cardiology après avoir regroupé de nombreuses études. Elle colle mieux aux valeurs mesurées que l'ancienne formule 220 moins l'âge.</p>
<p>Toute formule basée sur l'âge décrit une moyenne. Pour une personne donnée, l'écart peut être important, dans un sens comme dans l'autre. Si un athlète connaît sa FC max grâce à un test d'effort récent ou une course, saisissez-la dans FC max sur sa ligne. Une valeur mesurée vaut toujours mieux que la formule.</p>
<p>Signes que l'estimation ne convient pas à un athlète : il reste en Z5 sur des intervalles entiers tout en parlant, ou il ne dépasse jamais la Z3 alors qu'il est clairement à fond. Demandez-lui, puis ajustez sa FC max.</p>

<h2>Lire l'écran pendant le fractionné</h2>
<ul>
  <li><strong>La fréquence cardiaque suit l'effort avec du retard.</strong> Au début d'un intervalle intense, le chiffre met un moment à monter. Sur un intervalle de 20 secondes, il peut atteindre son pic après la fin de l'effort. Sur les intervalles courts, regardez le pic, pas la valeur affichée au top départ.</li>
  <li><strong>Les intervalles d'effort</strong> visent la Z4 et la Z5 dans la plupart des formats HIIT. Si tout le monde reste en Z3, l'effort est trop court, la récup trop longue ou l'intensité trop faible.</li>
  <li><strong>La récupération est un indicateur de forme.</strong> La vitesse à laquelle une ligne redescend de la Z5 à la Z3 pendant la récup s'améliore en général avec la condition physique. Suivez le même client sur quelques semaines.</li>
  <li><strong>Le repère sur la barre</strong> montre exactement où quelqu'un se situe dans sa zone. Un repère tout à droite de la Z4 signifie que la Z5 est toute proche.</li>
</ul>

<h2>Minutes en Z3 et plus</h2>
<p>Le grand chiffre à droite de chaque ligne compte les minutes passées en zones 3, 4 et 5 pendant que le chrono du cours tourne. C'est un chiffre que les clients comprennent et veulent battre. Le bilan de fin de cours classe les participants selon ce chiffre et affiche les minutes dans chaque zone.</p>
<p>HR Wall est un affichage d'entraînement, pas un dispositif médical. Les zones sont un repère, et personne ne doit monter en Z5 contre l'avis de son médecin.</p>
`,
  },
  {
    slug: 'pair-bluetooth-heart-rate-strap',
    title: "Régler les problèmes d'appairage des ceintures cardio Bluetooth dans Chrome",
    description: 'Une ceinture absente de la liste, qui se connecte puis décroche, ou qui disparaît après un rechargement. Solutions par symptôme pour les ceintures Polar, Wahoo, Garmin et Coospo dans Chrome ou Edge.',
    updated: '2026-12-08',
    body: `
<p>HR Wall utilise Web Bluetooth, qui fonctionne dans Chrome et Edge sous Windows, macOS, Linux et ChromeOS. Il ne fonctionne pas dans Safari, ni dans aucun navigateur sur iPhone ou iPad. La plupart des problèmes d'appairage correspondent à l'un des cinq cas ci-dessous.</p>

<h2>La ceinture n'apparaît pas dans la liste de Chrome</h2>
<ol>
  <li><strong>Réveillez la ceinture.</strong> La plupart des ceintures thoraciques ne s'allument que lorsque les électrodes touchent une peau humide. Humidifiez les électrodes, mettez la ceinture, attendez dix secondes.</li>
  <li><strong>Libérez-la des autres applis.</strong> Beaucoup de ceintures n'acceptent qu'une connexion Bluetooth à la fois. Si Strava, Zwift, Peloton ou l'appli de la marque est ouverte sur le téléphone de l'athlète, la ceinture est peut-être occupée. Fermez l'appli ou coupez le Bluetooth du téléphone. La Polar H10 accepte deux connexions, elle apparaît donc en général quand même.</li>
  <li><strong>Vérifiez qu'elle utilise le Bluetooth.</strong> Les ceintures uniquement ANT+ n'apparaissent jamais dans un navigateur. Les Garmin HRM-Dual et HRM-Pro gèrent les deux, et HR Wall utilise la partie Bluetooth.</li>
  <li><strong>Vérifiez le portable.</strong> Le Bluetooth doit être activé et Chrome doit avoir l'autorisation de l'utiliser. Sur macOS, regardez dans Réglages système, Confidentialité et sécurité, Bluetooth. Lancez le test du portable sur la page d'accueil pour voir ce que le navigateur indique.</li>
</ol>

<h2>Elle se connecte, puis décroche sans arrêt</h2>
<ul>
  <li><strong>Distance et corps.</strong> Rapprochez le portable de la zone d'entraînement, à hauteur de poitrine. Voir <a href="/fr/guides/tv-setup/">le guide d'installation de la TV</a>.</li>
  <li><strong>Contact sec.</strong> Si la ligne affiche Vérifiez le contact, la ceinture est bien portée mais ne détecte pas de battement. Humidifiez les électrodes et resserrez la ceinture.</li>
  <li><strong>Le portable a atteint sa limite.</strong> Chaque puce Bluetooth ne gère qu'un nombre limité de connexions. Selon les retours publics, entre 4 et 7 environ : <a href="https://learn.microsoft.com/en-us/answers/questions/452987/how-many-ble-bonding-connection-are-supported-by-w">Microsoft Q&amp;A</a> pour Windows, une <a href="https://github.com/orgs/espruino/discussions/1966">discussion Espruino</a> et le <a href="https://github.com/WebBluetoothCG/web-bluetooth/issues/342">ticket ouvert sur la spécification Web Bluetooth</a>. Sous Windows, les ceintures en trop peuvent cesser de se mettre à jour sans message d'erreur. Si c'est la dernière ceinture ajoutée qui pose problème, vous avez probablement trouvé le plafond de votre portable. HR Wall vous prévient quand une nouvelle ceinture n'arrive pas à se connecter alors que 4 ou plus sont déjà à l'écran.</li>
</ul>
<p>Quand une ceinture décroche, HR Wall réessaie tout seul avec des délais de plus en plus longs, sans jamais abandonner. Après environ une minute sans données, la ligne affiche Perdue : vous pouvez cliquer dessus pour relancer tout de suite ou la retirer.</p>

<h2>Tout a disparu après un rechargement</h2>
<p>Chrome oublie les ceintures qu'une page a le droit d'utiliser quand vous la rechargez, sauf si l'autorisation expérimentale de mémoriser les appareils est activée. Cliquez sur Ajouter une ceinture et choisissez à nouveau chacune d'elles. Les prénoms, âges, poids et FC max reviennent tout seuls, car HR Wall les enregistre sur le portable pour chaque ceinture.</p>

<h2>Le nom dans la liste ne correspond pas à l'athlète</h2>
<p>Chrome affiche le nom propre de la ceinture, par exemple Polar H10 6A7B8C9D. Les derniers caractères sont imprimés sur le capteur. Écrivez le prénom de l'athlète sur la pochette de la ceinture, ou nommez la ligne une fois et HR Wall s'en souviendra pour cette ceinture.</p>

<h2>Notes par marque</h2>
<table>
  <thead><tr><th scope="col">Ceinture</th><th scope="col">À savoir</th></tr></thead>
  <tbody>
    <tr><th scope="row">Polar H9, H10</th><td>Fréquence cardiaque Bluetooth standard. Polar annonce deux connexions Bluetooth simultanées pour la H10, une appli sur téléphone et HR Wall devraient donc pouvoir la lire en même temps.</td></tr>
    <tr><th scope="row">Wahoo TICKR</th><td>Fréquence cardiaque Bluetooth standard. Les voyants du capteur indiquent qu'elle est allumée.</td></tr>
    <tr><th scope="row">Garmin HRM-Dual, HRM-Pro</th><td>Choisissez l'entrée Bluetooth. L'ANT+ n'est pas visible par un navigateur.</td></tr>
    <tr><th scope="row">Coospo et autres ceintures petit budget</th><td>En général, fréquence cardiaque Bluetooth standard. Si elle fonctionne avec Zwift en Bluetooth, elle fonctionnera très probablement ici.</td></tr>
  </tbody>
</table>
<p>Ces notes s'appuient sur le profil Bluetooth Heart Rate standard que chaque ceinture utilise et sur les fiches techniques des fabricants. Aucune de ces ceintures n'a encore été testée sur HR Wall : appairez-en une avant de bâtir un cours autour.</p>
`,
  },
  {
    slug: 'pulses-myzone-alternative',
    title: 'HR Wall, Pulses, Myzone et Polar Club comparés',
    description: "Une comparaison franche des affichages cardio de groupe pour les petites salles et les coachs : ce que chacun demande, ce qu'il coûte, et quand HR Wall n'est pas le bon choix.",
    updated: '2026-12-08',
    body: `
<p>Tous ces outils affichent la fréquence cardiaque d'un groupe sur un écran. Ils diffèrent par le matériel nécessaire, le nombre de personnes gérées et qui paie. Les prix ci-dessous ont été relevés sur la page de chaque éditeur en décembre 2026 et peuvent changer : <a href="https://www.getpulsesapp.com/pricing">tarifs Pulses</a>, <a href="https://apps.apple.com/us/app/pulses-group-heart-rate/id6504866987">fiche App Store de Pulses</a>, <a href="https://www.polar.com/en/club">Polar Club</a> et <a href="https://www.myzone.org/">Myzone</a>.</p>

<table class="compare">
  <thead><tr><th scope="col"></th><th scope="col">HR Wall</th><th scope="col">Pulses</th><th scope="col">Myzone</th><th scope="col">Polar Club</th></tr></thead>
  <tbody>
    <tr><th scope="row">Fonctionne sur</th><td>Chrome ou Edge sur un portable</td><td>Appli iPhone ou iPad</td><td>Appli Myzone et console club</td><td>Appli Polar Club sur iPad, diffusée sur un écran</td></tr>
    <tr><th scope="row">Ceintures</th><td>Toute ceinture Bluetooth standard</td><td>Ceintures Bluetooth</td><td>Ceintures Myzone</td><td>Capteurs Polar</td></tr>
    <tr><th scope="row">Taille du groupe</th><td>Environ 4 à 7 par portable</td><td>Jusqu'à 20</td><td>À l'échelle d'un club</td><td>Jusqu'à 90</td></tr>
    <tr><th scope="row">Prix de départ</th><td>Gratuit pour 4, Pro 39 $ par an</td><td>149,99 $ par an aux États-Unis</td><td>Ceintures plus frais club, sur devis par club</td><td>Abonnement après 30 jours d'essai, prix affiché à l'inscription</td></tr>
    <tr><th scope="row">Appli pour les membres</th><td>Non</td><td>Non</td><td>Oui</td><td>Oui</td></tr>
    <tr><th scope="row">Les données quittent la salle</th><td>Non, elles restent sur le portable</td><td>Voir l'éditeur</td><td>Oui, comptes dans le cloud</td><td>Oui, comptes dans le cloud</td></tr>
  </tbody>
</table>

<h2>Quand HR Wall convient</h2>
<ul>
  <li>Vous êtes coach ou petit studio, avec quelques clients à la fois et un portable déjà branché à une TV.</li>
  <li>Vos clients ont des ceintures de marques différentes, ou vous avez quelques ceintures pas chères.</li>
  <li>Vous voulez tester un écran cardio cette semaine, sans contrat ni compte.</li>
</ul>

<h2>Quand un autre outil est préférable</h2>
<ul>
  <li><strong>Des cours de 10 personnes ou plus tous les jours.</strong> Le Bluetooth d'un seul portable ne gérera pas autant de ceintures. Pulses sur iPad en gère jusqu'à 20, et les systèmes pour clubs utilisent des récepteurs ANT+ conçus pour les grandes salles.</li>
  <li><strong>Vous n'avez que des appareils Apple.</strong> Web Bluetooth ne fonctionne pas sur iPhone ni sur iPad. Pulses est conçu pour cette configuration.</li>
  <li><strong>Vous voulez que les membres suivent leurs séances entre deux visites.</strong> Myzone et Polar Club donnent à chaque membre une appli et un historique. HR Wall ne fait rien de tout cela, et c'est voulu.</li>
  <li><strong>Vous êtes un établissement scolaire et voulez des rapports par élève sur de nombreux cours.</strong> Les produits Polar pour l'éducation sont faits pour cela.</li>
</ul>

<h2>Ce que HR Wall fait et que les autres ne font pas</h2>
<p>Il tourne dans un onglet de navigateur, donc il n'y a rien à installer sur le portable de l'accueil. Il accepte des ceintures de marques différentes. La fréquence cardiaque ne quitte jamais le portable, et il n'y a pas de compte. Le bilan de fin de cours comprend un CSV et une image à envoyer au groupe.</p>
`,
  },
  {
    slug: 'how-the-numbers-work',
    title: 'Comment HR Wall calcule les zones, les minutes et les calories',
    description: 'Les formules exactes derrière le % de FC max, les zones, les minutes par zone et les calories, avec leurs sources et leurs limites.',
    updated: '2026-12-08',
    body: `
<p>Chaque chiffre affiché vient de la fréquence cardiaque, du profil de l'athlète et du chrono du cours. Rien n'est envoyé à un serveur. Cette page détaille les règles exactes, pour qu'un coach puisse expliquer les chiffres à un client.</p>

<h2>Fréquence cardiaque</h2>
<p>La ceinture envoie une mesure Bluetooth Heart Rate Measurement, caractéristique 0x2A37, environ une fois par seconde. HR Wall en lit la fréquence cardiaque sur 8 ou 16 bits, les bits de contact avec la peau, le champ d'énergie et les intervalles RR. Les mesures inférieures à 25 ou supérieures à 250 bpm sont écartées comme du bruit. Si aucune mesure n'arrive pendant 5 secondes, la ligne affiche Pas de signal au lieu d'un chiffre figé.</p>

<h2>FC max</h2>
<p>Une FC max testée et saisie sur la ligne est prioritaire. Sinon, HR Wall utilise Tanaka et al. 2001 : <code>max = 208 - 0.7 x age</code>, arrondi. Sans âge, il prend 190 bpm par défaut : mieux vaut donc renseigner l'âge.</p>

<h2>% de FC max et zone</h2>
<p><code>% of max = floor(heart rate / max x 100)</code>. L'arrondi se fait vers le bas pour que le pourcentage ne contredise jamais la zone : 89,6 % s'affiche 89 et reste en zone 4. Les zones commencent à 50, 60, 70, 80 et 90 %.</p>

<h2>Minutes par zone</h2>
<p>Le temps n'est compté que lorsque le chrono du cours tourne. Le temps entre deux mesures est attribué à la zone de la première. Un écart de plus de 5 secondes n'est pas compté du tout : une ceinture qui décroche pendant une minute ne fait gagner une minute à personne. Une pause du chrono ou la reconnexion d'une ceinture démarre une nouvelle série de mesures. <strong>Minutes en Z3 et plus</strong> correspond à la somme des zones 3, 4 et 5.</p>

<h2>Calories</h2>
<p>Les calories utilisent les équations basées sur la fréquence cardiaque de Keytel et al., 2005, publiées dans le Journal of Sports Sciences. Par minute :</p>
<ul>
  <li>Hommes : <code>(-55.0969 + 0.6309 x HR + 0.1988 x weight kg + 0.2017 x age) / 4.184</code></li>
  <li>Femmes : <code>(-20.4022 + 0.4472 x HR - 0.1263 x weight kg + 0.074 x age) / 4.184</code></li>
</ul>
<p>Si le sexe n'est pas renseigné, HR Wall fait la moyenne des deux. S'il manque l'âge ou le poids, il prend 35 ans et 70 kg par défaut, et la ligne affiche un ~ devant le chiffre pour signaler qu'il est approximatif. En dessous de la zone 1, il compte 0, car l'équation a été établie sur de l'exercice et surestime au repos.</p>
<p>Les estimations de calories basées sur la fréquence cardiaque peuvent être assez éloignées de la réalité pour une personne donnée. Servez-vous-en pour comparer deux cours d'un même client, pas comme d'une mesure.</p>

<h2>Moyenne et pic</h2>
<p>La fréquence cardiaque moyenne du bilan est une moyenne pondérée par le temps sur les secondes comptées. Le pic est la mesure acceptée la plus élevée pendant que le chrono tournait.</p>

<h2>Mode démo</h2>
<p>Les athlètes de la démo sont simulés. La démo génère de vrais paquets 0x2A37 et les fait passer par le même analyseur qu'une vraie ceinture, ce qui teste le même code. Tout ce qui sort du mode démo porte la mention DÉMO, CSV et image compris.</p>
<p>Le code est ouvert sur <a href="https://github.com/zyziyun/hr-wall">GitHub</a>. Les calculs se trouvent dans <code>src/core/hr/zones.ts</code> et <code>src/core/hr/session.ts</code>, avec des tests unitaires pour chaque règle.</p>
`,
  },
];

const changelog: Content['changelog'] = [
  {
    date: '2026-12-08',
    title: 'Quatre langues et de nouvelles couleurs',
    items: [
      "Le site et l'écran sont désormais disponibles en anglais, chinois, français et espagnol. Choisissez la langue en haut de n'importe quelle page, le choix est mémorisé.",
      'Les couleurs viennent des palettes Radix Colors, avec un contraste vérifié par des tests pour que chaque texte et chaque bouton respecte les WCAG.',
      "L'analyse de la fréquence cardiaque, le calcul des zones et tous les textes se trouvent maintenant dans un module central sans code navigateur, prêt pour une future appli iPhone et iPad.",
      "Les couloirs s'adaptent à l'écran : un nom trop long rétrécit au lieu d'être coupé au milieu d'un mot, et la fréquence cardiaque ne déborde plus sur le nom de la zone.",
    ],
  },
  {
    date: '2026-12-08',
    title: 'Un écran conçu pour la TV',
    items: [
      'Nouvelle disposition des lignes : une ligne par athlète avec une initiale, la fréquence cardiaque, la zone, une barre de Z1 à Z5 avec un repère, et les minutes par zone.',
      "Le texte s'adapte à l'écran. En 1920 par 1080 avec 4 athlètes, la fréquence cardiaque fait 151 px et les prénoms 73 px.",
      'La vue classée, dans le menu, trie les lignes par minutes en Z3 et plus.',
      "Le bilan affiche maintenant une carte par athlète avec les minutes par zone, la moyenne, le pic et les calories, triées par effort.",
      'Sur téléphone, les cartes sont empilées et tous les chiffres restent visibles.',
      "Cinq guides : installation de la TV, zones pour le HIIT, problèmes d'appairage, une comparaison franche, et le détail des calculs.",
    ],
  },
  {
    date: '2026-12-08',
    title: 'Première version',
    items: [
      'Appairez des ceintures cardio Bluetooth standard dans Chrome ou Edge et affichez-les sur la TV.',
      "Zones d'après l'âge ou une FC max testée, minutes par zone et estimation des calories.",
      'Les ceintures qui décrochent se reconnectent toutes seules.',
      'CSV et image de bilan après le cours. Mode démo, signalé partout.',
      "Gratuit pour 4 athlètes. Pro ajoute la personnalisation et l'historique, et supprime la limite.",
    ],
  },
];

const privacy = `
    <h2>En bref</h2>
    <p>Les données de fréquence cardiaque vont de la ceinture à votre navigateur et restent sur ce portable. HR Wall n'a pas de compte et aucun serveur ne reçoit les fréquences cardiaques, les prénoms ou les séances.</p>
    <h2>Ce qui est stocké sur votre portable</h2>
    <ul>
      <li>Les prénoms, âges, poids, sexe et FC max que vous saisissez pour chaque ceinture, enregistrés avec l'identifiant Bluetooth et le nom du modèle de la ceinture, pour qu'ils reviennent au cours suivant.</li>
      <li>Les réglages de votre minuteur fractionné.</li>
      <li>Votre clé de licence Pro et votre personnalisation, si vous utilisez Pro.</li>
      <li>Les bilans de séance, si vous utilisez l'historique Pro.</li>
    </ul>
    <p>Tout est conservé dans le stockage local du navigateur pour ce site. Effacer les données du site dans Chrome ou Edge supprime tout. Les exports CSV et image sont des fichiers que vous téléchargez et que vous gérez vous-même.</p>
    <h2>Bluetooth</h2>
    <p>Chrome affiche sa propre liste de sélection avant que le site puisse communiquer avec une ceinture. HR Wall demande uniquement le service de fréquence cardiaque et, quand il est disponible, le niveau de batterie. Il ne peut pas voir les autres appareils Bluetooth.</p>
    <h2>Statistiques de visite</h2>
    <p>Si les statistiques sont activées, le site utilise Plausible, qui n'utilise pas de cookies et ne collecte pas de données personnelles. Il compte les pages vues et quelques événements comme « demo started » ou « session ended », avec le nombre d'athlètes et de minutes. Jamais de prénoms ni de fréquences cardiaques.</p>
    <h2>Hébergement</h2>
    <p>Le site est hébergé chez Vercel. Comme tout hébergeur, Vercel conserve brièvement des journaux de requêtes qui contiennent les adresses IP et le type de navigateur. Ces journaux ne contiennent jamais de fréquence cardiaque ni de prénom, car la page ne les envoie jamais.</p>
    <h2>Publicité</h2>
    <p>La page d'accueil comporte un emplacement publicitaire, désactivé aujourd'hui. S'il est activé, Google AdSense peut déposer des cookies sur la page d'accueil pour diffuser et mesurer les annonces, comme le décrit la politique de confidentialité de Google. Aucune publicité n'apparaît sur l'écran lui-même.</p>
    <h2>Paiements</h2>
    <p>Pro se paie via PayPal. PayPal gère le paiement et transmet votre adresse e-mail au vendeur pour l'envoi de la clé de licence. Vos données de carte n'arrivent jamais jusqu'à HR Wall.</p>
    <h2>Données de santé</h2>
    <p>HR Wall n'est pas un dispositif médical. Si vous entraînez des mineurs, obtenez l'accord des parents ou de l'établissement avant de saisir des prénoms, et envisagez de n'utiliser que des prénoms ou des numéros.</p>
    <h2>Contact</h2>
    <p>Pour toute question, ouvrez une issue sur <a href="https://github.com/zyziyun/hr-wall/issues">GitHub</a>.</p>
`;

export const content: Content = { guides, changelog, privacy, privacyUpdated: '2026-12-08' };
