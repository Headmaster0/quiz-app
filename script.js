// Configuration (API_URL), thème et libellés : voir common.js (chargé avant ce fichier)

// ==========================================
// 1. BANQUE DE QUESTIONS (10 Q / MODULAIRE)
// ==========================================
const questionBank = {
  // --- STRUCTURE DE LA LANGUE (GRAMMAIRE & VOCABULAIRE) ---
  'GRAMMAR': [
    { text: 'Choisissez la forme correcte : \'Demain, ils ___ leurs documents à la préfecture.\'', options: ['déposeront', 'déposaient', 'ont déposé', 'déposer'], correctIndex: 0 },
    { text: 'Trouvez le synonyme du mot \'Obligatoire\' :', options: ['Imposé', 'Facultatif', 'Interdit', 'Optionnel'], correctIndex: 0 },
    { text: 'Complétez la phrase : \'Bien qu\'elle ___ fatiguée, elle continue ses démarches.\'', options: ['soit', 'est', 'était', 'sera'], correctIndex: 0 },
    { text: 'Quel est le contraire de \'Augmenter\' ?', options: ['Diminuer', 'Multiplier', 'Ajouter', 'Élever'], correctIndex: 0 },
    { text: 'Choisissez le pronom relatif correct : \'Le dossier ___ je vous ai parlé est validé.\'', options: ['dont', 'que', 'qui', 'où'], correctIndex: 0 },
    { text: 'Complétez : \'Si nous avions reçu l\'accord plus tôt, nous ___ ce stage.\'', options: ['aurions commencé', 'commençons', 'commencerons', 'commencions'], correctIndex: 0 },
    { text: 'Trouvez l\'orthographe correcte :', options: ['Administration', 'Administrasion', 'Adminisstracion', 'Adminitration'], correctIndex: 0 },
    { text: 'Complétez : \'Elle s\'est inscrite à la formation ___ améliorer son niveau.\'', options: ['afin d\'', 'parce qu\'', 'comme', 'car'], correctIndex: 0 },
    { text: 'Quel est le pluriel de \'Un journal\' ?', options: ['Des journaux', 'Des journals', 'Des journauxs', 'Des journales'], correctIndex: 0 },
    { text: 'Complétez : \'Il faut que vous ___ présents à 9h00 précises.\'', options: ['soyez', 'êtes', 'seriez', 'étiez'], correctIndex: 0 }
  ],

  // --- COMPRÉHENSION ÉCRITE (LECTURE & ANALYSE) ---
  'READING': [
    { text: 'Texte : \'Horaires du guichet : Lundi au Vendredi de 8h30 à 12h00. Fermé l\'après-midi.\' Que comprenez-vous ?', options: ['Le guichet est fermé l\'après-midi', 'Le guichet est ouvert le samedi matin', 'Le guichet ouvre toute la journée', 'Le guichet est réservé aux urgences'], correctIndex: 0 },
    { text: 'Texte : \'Pensez à vous munir de deux pièces d\'identité originales.\' Que signifie cette consigne ?', options: ['Apporter 2 documents d\'identité originaux (pas de copies)', 'Envoyer 2 photocopies par courrier', 'Présenter 1 seul document', 'Ne rien apporter de particulier'], correctIndex: 0 },
    { text: 'Texte : \'Toute demande incomplète sera automatiquement rejetée.\' Que faut-il faire ?', options: ['Fournir l\'intégralité des pièces demandées', 'Envoyer seulement la moitié du dossier', 'Payer des frais supplémentaires', 'Attendre une relance téléphonique'], correctIndex: 0 },
    { text: 'Texte : \'Accès interdit sans badge d\'identification.\' Que signifie ce panneau ?', options: ['Seules les personnes ayant un badge peuvent entrer', 'Entrée libre pour tout le monde', 'Entrée réservée aux étudiants', 'Port du masque obligatoire'], correctIndex: 0 },
    { text: 'Texte : \'En cas de changement d\'adresse, signalez-le sous 30 jours.\' Que devez-vous faire ?', options: ['Informer l\'organisme dans un délai maximum d\'un mois', 'Changer immédiatement d\'appartement', 'Ne rien déclarer avant la fin d\'année', 'Rendre sa carte de séjour'], correctIndex: 0 },
    { text: 'Texte : \'Prenez rang au guichet n°4 dès le signal sonore.\' Que devez-vous faire ?', options: ['Attendre le signal sonore avant d\'aller au guichet 4', 'Aller immédiatement au guichet 1', 'Appeler un conseiller au téléphone', 'Reprendre un nouveau ticket'], correctIndex: 0 },
    { text: 'Texte : \'Seules les convocations papier sont acceptées à l\'entrée.\' Que faut-il présenter ?', options: ['Un document imprimé', 'Un SMS sur téléphone', 'Une carte bancaire', 'Une photo d\'identité'], correctIndex: 0 },
    { text: 'Texte : \'Merci de maintenir le calme dans la salle d\'attente.\' Que demande ce message ?', options: ['Ne pas faire de bruit', 'Attendre dehors', 'Ne pas utiliser de stylos', 'Éteindre les lumières'], correctIndex: 0 },
    { text: 'Texte : \'Paiement uniquement par carte bancaire.\' Que pouvez-vous utiliser ?', options: ['Une carte bancaire (pas d\'espèces)', 'Des pièces de monnaie', 'Un chèque cadeau', 'Des billets de banque'], correctIndex: 0 },
    { text: 'Texte : \'Rendez-vous annulé en cas de retard supérieur à 15 minutes.\' Que risque un retardataire ?', options: ['Perdre son rendez-vous', 'Payer une amende', 'Attendre 5 minutes de plus', 'Repasser le lendemain sans convocation'], correctIndex: 0 }
  ],

  // --- CULTURE CIVIQUE & MISES EN SITUATION ---
  'CIVIC_SKILL': [
    { text: 'Quel principe garantit la neutralité de l\'État vis-à-vis de toutes les religions ?', options: ['La laïcité', 'La souveraineté', 'La fraternité', 'La décentralisation'], correctIndex: 0 },
    { text: '[Mise en situation] Vous recevez un courrier de la CAF demandant une pièce justificative. Que devez-vous faire ?', options: ['Répondre dans les délais en envoyant le document réclamé', 'Ignorer la lettre', 'Attendre 6 mois', 'Changer de numéro de téléphone'], correctIndex: 0 },
    { text: 'Quel est le rôle principal du Maire dans une commune ?', options: ['Administrer la commune et gérer l\'état civil', 'Voter les lois nationales', 'Diriger l\'armée', 'Fixer les impôts nationaux'], correctIndex: 0 },
    { text: '[Mise en situation] Vous cherchez un logement et l\'agence refuse votre dossier à cause de votre origine. Que dit la loi ?', options: ['La discrimination est strictement interdite et punie par la loi', 'L\'agence a le droit de choisir selon l\'origine', 'C\'est une simple règle interne légale', 'Il faut payer une taxe supplémentaire'], correctIndex: 0 },
    { text: 'En France, jusqu\'à quel âge l\'instruction est-elle obligatoire ?', options: ['16 ans', '12 ans', '18 ans', '21 ans'], correctIndex: 0 },
    { text: '[Mise en situation] Vous êtes malade et ne pouvez pas vous rendre au travail. Quel document devez-vous envoyer à l\'employeur sous 48h ?', options: ['Un avis d\'arrêt de travail établi par un médecin', 'Une simple lettre manuscrite sans certificat', 'Une ordonnance de médicaments', 'Une attestation de domicile'], correctIndex: 0 },
    { text: 'Quels sont les trois symboles de la République française ?', options: ['Le drapeau tricolore, la Marseillaise et Marianne', 'Le coq, la Tour Eiffel et le Louvre', 'L\'arc de triomphe, la devise et le blason', 'La couronne, le sceau et le drapeau'], correctIndex: 0 },
    { text: '[Mise en situation] Vous êtes témoin d\'un accident de la circulation grave. Quel numéro gratuit contacter en priorité ?', options: ['Le 112 (Numéro d\'urgence européen)', 'Le 3615', 'Le 118 218', 'Le numéro de la mairie'], correctIndex: 0 },
    { text: 'Qui vote le budget et les lois en France ?', options: ['Le Parlement (Assemblée nationale et Sénat)', 'Le Président de la République seul', 'Le Conseil constitutionnel', 'Les préfets'], correctIndex: 0 },
    { text: '[Mise en situation] En tant que citoyen résident en France, respecter les lois de la République est :', options: ['Une obligation légale pour tous', 'Une option facultative', 'Réservé uniquement aux personnes nées en France', 'Obligatoire seulement le week-end'], correctIndex: 0 }
  ],

  // --- PARCOURS SPÉCIFIQUES ---
  'CSP': [
    { text: 'Quelle est la devise officielle de la République française ?', options: ['Liberté, Égalité, Fraternité', 'Travail, Famille, Patrie', 'Justice, Paix, Unité', 'Sécurité et Propriété'], correctIndex: 0 },
    { text: '[Mise en situation] La préfecture vous demande un justificatif de domicile. Quel document pouvez-vous fournir ?', options: ['Une facture d\'électricité de moins de 6 mois', 'Une carte bancaire', 'Un diplôme', 'Une fiche de paie d\'il y a 2 ans'], correctIndex: 0 },
    { text: 'En France, à partir de quel âge l\'instruction est-elle obligatoire pour tous les enfants ?', options: ['3 ans', '6 ans', '10 ans', '16 ans'], correctIndex: 0 },
    { text: '[Mise en situation] Vous êtes malade et ne pouvez pas aller travailler. Que devez-vous faire sous 48h ?', options: ['Envoyer un arrêt de travail à l\'employeur et à la CPAM', 'Attendre de guérir avant d\'avertir la société', 'Rendre visite à la mairie', 'Poster un message sur les réseaux sociaux'], correctIndex: 0 },
    { text: 'Complétez : \'Demain, ils ___ le nouveau formulaire en ligne.\'', options: ['rempliront', 'remplissaient', 'ont rempli', 'remplir'], correctIndex: 0 },
    { text: 'Quel est le symbole républicain qui représente la République française ?', options: ['Marianne', 'Jeanne d\'Arc', 'La Joconde', 'Marie Curie'], correctIndex: 0 },
    { text: '[Mise en situation] Votre propriétaire souhaite augmenter le loyer sans motif légal en cours de bail. Que pouvez-vous faire ?', options: ['Consulter l\'ADIL ou une association de consommateurs', 'Arrêter immédiatement de payer', 'Changer les serrures sans prévenir', 'Contacter le Préfet'], correctIndex: 0 },
    { text: 'Trouvez le synonyme du mot \'Demander\' :', options: ['Solliciter', 'Refuser', 'Répondre', 'Abandonner'], correctIndex: 0 },
    { text: 'Quelles sont les trois couleurs du drapeau français ?', options: ['Bleu, Blanc, Rouge', 'Vert, Blanc, Rouge', 'Bleu, Jaune, Rouge', 'Rouge, Blanc, Noir'], correctIndex: 0 },
    { text: '[Mise en situation] Si vous changez d\'adresse postale, dans quel délai devez-vous le déclarer à l\'administration ?', options: ['Dans un délai de 3 mois', 'Ce n\'est pas obligatoire', 'Après 2 ans', 'Uniquement au renouvellement du titre'], correctIndex: 0 }
  ],

  'CR': [
    { text: 'Quel principe garantit la séparation des religions et de la puissance publique en France ?', options: ['La laïcité', 'La souveraineté', 'La république', 'La décentralisation'], correctIndex: 0 },
    { text: '[Mise en situation] Un employeur refuse de vous embaucher en raison de votre origine. Comment qualifie-t-on cet acte ?', options: ['Une discrimination (délit puni par la loi)', 'Une liberté de choix du recruteur', 'Une erreur administrative', 'Une infraction au code de la route'], correctIndex: 0 },
    { text: 'Combien de départements compte la France métropolitaine et d\'outre-mer au total ?', options: ['101', '95', '50', '120'], correctIndex: 0 },
    { text: 'Choisissez la forme correcte : \'Bien qu\'il ___ tard, nous terminons la démarche.\'', options: ['soit', 'est', 'était', 'sera'], correctIndex: 0 },
    { text: '[Mise en situation] En cas de litige impayé avec un commerçant, vers quelle instance gratuite de médiation s\'adresser ?', options: ['Le conciliateur de justice', 'La police judiciaire', 'Le tribunal correctionnel', 'Le ministère de l\'Intérieur'], correctIndex: 0 },
    { text: 'Qui élit les députés à l\'Assemblée nationale ?', options: ['Les citoyens français au suffrage universel direct', 'Le Président de la République', 'Les sénateurs', 'Les maires'], correctIndex: 0 },
    { text: 'Quel texte fondamental a été adopté en 1789 en France ?', options: ['La Déclaration des Droits de l\'Homme et du Citoyen', 'Le Code Civil', 'La Constitution de la Vème République', 'Le Traité de Rome'], correctIndex: 0 },
    { text: 'Complétez : \'Si nous avions eu le choix, nous ___ plus tôt.\'', options: ['serions partis', 'partons', 'partions', 'partiriez'], correctIndex: 0 },
    { text: '[Mise en situation] Vous êtes témoin d\'un accident grave sur la route. Quel est le numéro d\'urgence européen à composer ?', options: ['112', '118', '3615', '1014'], correctIndex: 0 },
    { text: 'Quelle est la durée du mandat du Président de la République française ?', options: ['5 ans', '7 ans', '4 ans', '6 ans'], correctIndex: 0 }
  ],

  'NAT': [
    { text: 'En quelle année la loi sur la séparation des Églises et de l\'État a-t-elle été votée ?', options: ['1905', '1789', '1848', '1958'], correctIndex: 0 },
    { text: 'Qui a fondé la Vème République en 1958 ?', options: ['Charles de Gaulle', 'François Mitterrand', 'Georges Pompidou', 'Jean Jaurès'], correctIndex: 0 },
    { text: '[Mise en situation] En tant que citoyen français, le droit de vote aux élections est :', options: ['Un droit et un devoir civique', 'Obligatoire sous peine d\'amende', 'Interdit aux salariés', 'Réservé aux plus de 25 ans'], correctIndex: 0 },
    { text: 'Quel événement marquant est célébré lors de la Fête Nationale du 14 juillet ?', options: ['La prise de la Bastille (1789)', 'La fin de la Première Guerre mondiale', 'La signature de la Constitution', 'L\'élection du premier Président'], correctIndex: 0 },
    { text: 'Complétez : \'Il convient que tout citoyen ___ aux règles républicaines.\'', options: ['se conforme', 'conforme', 's\'est conformé', 'se conformera'], correctIndex: 0 },
    { text: 'Où siège le Sénat en France ?', options: ['Au Palais du Luxembourg', 'Au Palais Bourbon', 'À l\'Élysée', 'À l\'Hôtel de Ville'], correctIndex: 0 },
    { text: '[Mise en situation] Vous êtes convoqué comme juré d\'assises. Quelle est votre obligation ?', options: ['Siéger est un devoir citoyen obligatoire (sauf motif grave)', 'Vous pouvez refuser sans justificatif', 'Vous devez payer une taxe', 'Seuls les avocats ont l\'obligation d\'y aller'], correctIndex: 0 },
    { text: 'Quel grand scientifique français a mis au point le vaccin contre la rage ?', options: ['Louis Pasteur', 'Marie Curie', 'Claude Bernard', 'Antoine Lavoisier'], correctIndex: 0 },
    { text: 'Quel est l\'hymne national français ?', options: ['La Marseillaise', 'Le Chant des Partisans', 'L\'Hymne à la Joie', 'La Parisienne'], correctIndex: 0 },
    { text: 'Quel organe vérifie la conformité des lois avec la Constitution ?', options: ['Le Conseil constitutionnel', 'La Cour de cassation', 'Le Conseil d\'État', 'Le Parlement européen'], correctIndex: 0 }
  ],

  // --- NIVEAUX CECRL ---
  'A1': [
    { text: 'Je ___ étudiant à SIDJI Formation.', options: ['suis', 'est', 'sont', 'avoir'], correctIndex: 0 },
    { text: 'Comment ___ -vous ?', options: ['allez', 'vas', 'aller', 'va'], correctIndex: 0 },
    { text: 'Il habite ___ Paris.', options: ['à', 'en', 'au', 'dans'], correctIndex: 0 },
    { text: 'Aujourd\'hui, il ___ beau.', options: ['fait', 'a', 'est', 'va'], correctIndex: 0 },
    { text: 'Quel jour vient après le mardi ?', options: ['Mercredi', 'Jeudi', 'Lundi', 'Vendredi'], correctIndex: 0 },
    { text: 'Nous ___ un cours de français.', options: ['avons', 'sommes', 'avez', 'ont'], correctIndex: 0 },
    { text: 'La voiture est ___ le garage.', options: ['dans', 'sur', 'à', 'en'], correctIndex: 0 },
    { text: 'Elles ___ très bien parler français.', options: ['savent', 'sait', 'savoir', 'pouvoir'], correctIndex: 0 },
    { text: 'Qu\'est-ce que vous ___ le week-end ?', options: ['faites', 'fais', 'faire', 'font'], correctIndex: 0 },
    { text: 'C\'est le livre ___ Paul.', options: ['de', 'à', 'pour', 'par'], correctIndex: 0 }
  ],

  'A2': [
    { text: 'Hier, nous ___ visiter un monument.', options: ['sommes allés', 'allons', 'allions', 'va'], correctIndex: 0 },
    { text: 'Demain, elle ___ à la préfecture.', options: ['ira', 'est allée', 'irait', 'allait'], correctIndex: 0 },
    { text: 'Je n\'ai ___ compris à cet exercice.', options: ['rien', 'jamais', 'personne', 'aucun'], correctIndex: 0 },
    { text: 'C\'est l\'homme ___ m\'a aidé.', options: ['qui', 'que', 'où', 'dont'], correctIndex: 0 },
    { text: 'Il faut ___ les documents avant midi.', options: ['envoyer', 'envoyé', 'envoie', 'envoyions'], correctIndex: 0 },
    { text: 'Pendant que je dormais, le téléphone ___.', options: ['a sonné', 'sonne', 'sonner', 'va sonner'], correctIndex: 0 },
    { text: 'Vous devez vous présenter ___ guichet n°3.', options: ['au', 'à la', 'en', 'dans'], correctIndex: 0 },
    { text: 'Elle m\'a demandé ___ je voulais venir.', options: ['si', 'que', 'ce que', 'qui'], correctIndex: 0 },
    { text: 'Ils ont acheté une grande maison ___ jardin.', options: ['avec', 'sans', 'pour', 'chez'], correctIndex: 0 },
    { text: 'Merci de ___ répondre rapidement.', options: ['bien vouloir', 'bien voulu', 'voulant', 'veut'], correctIndex: 0 }
  ],

  'B1': [
    { text: 'C\'est le dossier ___ je vous parlais ce matin.', options: ['dont', 'que', 'lequel', 'où'], correctIndex: 0 },
    { text: 'Il est nécessaire que vous ___ ce formulaire.', options: ['remplissiez', 'remplissez', 'remplir', 'remplirez'], correctIndex: 0 },
    { text: 'Si j\'avais plus de temps, je ___ ce stage.', options: ['ferais', 'fais', 'ferai', 'fasse'], correctIndex: 0 },
    { text: 'Elle a réussi son examen ___ de nombreuses difficultés.', options: ['malgré', 'bien que', 'à cause de', 'grâce à'], correctIndex: 0 },
    { text: 'Les mesures ont été ___ par la direction.', options: ['approuvées', 'approuvé', 'approuver', 'approuverait'], correctIndex: 0 },
    { text: 'Je cherche quelqu\'un qui ___ m\'orienter.', options: ['puisse', 'peut', 'pourra', 'pouvait'], correctIndex: 0 },
    { text: 'Avant de ___, vérifiez vos pièces justificatives.', options: ['partir', 'parti', 'parte', 'partirez'], correctIndex: 0 },
    { text: 'Ce travail demande de la rigueur ___ de la patience.', options: ['ainsi que', 'alors que', 'afin que', 'pour que'], correctIndex: 0 },
    { text: 'Il s\'est inscrit ___ améliorer son français.', options: ['afin d\'', 'parce qu\'', 'comme', 'car'], correctIndex: 0 },
    { text: 'Bien qu\'il ___ froid, il est venu au rendez-vous.', options: ['fasse', 'fait', 'faisait', 'fera'], correctIndex: 0 }
  ],

  'B2': [
    { text: 'Il est peu probable qu\'ils ___ à temps sans aide.', options: ['parviennent', 'parviendront', 'parvenaient', 'parviendrais'], correctIndex: 0 },
    { text: 'Quoi que vous ___, respectez la réglementation.', options: ['fassiez', 'faites', 'ferez', 'feriez'], correctIndex: 0 },
    { text: 'S\'il avait révisé, il ___ son test sans problème.', options: ['aurait obtenu', 'obtiendra', 'a obtenu', 'obtienne'], correctIndex: 0 },
    { text: 'À moins que vous n\'___ un justificatif, la demande sera rejetée.', options: ['apportiez', 'apporterez', 'apportez', 'avez apporté'], correctIndex: 0 },
    { text: 'Cette réforme aura permis de ___ les démarches.', options: ['simplifier', 'simplification', 'simplifiant', 'simplifié'], correctIndex: 0 },
    { text: 'Sans votre intervention, le dossier ___ été perdu.', options: ['aurait', 'sera', 'est', 'soit'], correctIndex: 0 },
    { text: 'Il agit comme s\'il ___ le responsable du service.', options: ['était', 'est', 'soit', 'serait'], correctIndex: 0 },
    { text: 'C\'est une décision dont l\'impact est ___ à négliger.', options: ['loin d\'être', 'près d\'être', 'pas du tout', 'sans'], correctIndex: 0 },
    { text: 'Autant que je ___, les conditions restent inchangées.', options: ['sache', 'sais', 'saurai', 'suis'], correctIndex: 0 },
    { text: 'Ils ont poursuivi les négociations, ___ les divergences.', options: ['en dépit de', 'bien que', 'étant donné', 'vu que'], correctIndex: 0 }
  ]
};

// Test global 10 Q
questionBank['ALL'] = [
  questionBank['A1'][0], questionBank['A1'][1],
  questionBank['A2'][0], questionBank['A2'][1],
  questionBank['B1'][0], questionBank['B1'][1],
  questionBank['B2'][0], questionBank['B2'][1],
  questionBank['CSP'][0], questionBank['NAT'][0]
];

const MODULE_TITLES = {
  'GRAMMAR': 'Module : Structure de la langue (Grammaire & Vocabulaire)',
  'READING': 'Module : Compréhension écrite (Lecture & Analyse)',
  'CIVIC_SKILL': 'Module : Culture Civique & Mises en situation',
  'CSP': 'Quiz Carte de Séjour Pluriannuelle (10 Questions)',
  'CR': 'Quiz Carte de Résident (10 Questions)',
  'NAT': 'Quiz Naturalisation (10 Questions)',
  'A1': 'Entraînement Français - Niveau A1 (10 Questions)',
  'A2': 'Entraînement Français - Niveau A2 (10 Questions)',
  'B1': 'Entraînement Français - Niveau B1 (10 Questions)',
  'B2': 'Entraînement Français - Niveau B2 (10 Questions)',
  'ALL': 'Test de Positionnement Global TCF (10 Questions)'
};

// ==========================================
// 1 bis. ILLUSTRATIONS (dessins originaux, libres de droits, dossier images/)
// ==========================================
// L'ordre compte : la première règle qui correspond au texte de la question gagne.
const ILLUSTRATION_RULES = [
  { img: 'urgence',   re: /112|urgence|accident|témoin/i },
  { img: 'histoire',  re: /1789|1905|1958|Bastille|Histoire|fondé|Déclaration des Droits|Pasteur|scientifique/i },
  { img: 'sante',     re: /malade|arrêt de travail|médecin|santé|CPAM|vaccin|ordonnance/i },
  { img: 'logement',  re: /logement|loyer|propriétaire|domicile|adresse|maison|bail|serrure/i },
  { img: 'vote',      re: /vote|élect|élit|député|suffrage|Président|mandat/i },
  { img: 'drapeau',   re: /drapeau|symbole|Marianne|Marseillaise|devise|hymne|14 juillet|Fête Nationale|couleurs/i },
  { img: 'loi',       re: /loi|discrimination|juré|assises|justice|conciliateur|Constitution|Conseil|Parlement|Sénat|laïcité|religion|neutralité|droit|litige|règles/i },
  { img: 'mairie',    re: /\bmaire\b|mairie|commune|départements?\b/i },
  { img: 'travail',   re: /travail|employeur|embaucher|recruteur|négociations|direction/i },
  { img: 'ecole',     re: /école|instruction|enfant|examen|formation|stage|étudiant|cours|révisé|test/i },
  { img: 'documents', re: /préfecture|CAF|dossier|formulaire|document|justificatif|pièce|convocation|guichet|administration|démarche|demande|badge/i },
  { img: 'parole',    re: /comment .* -vous|bonjour|parler|demandé/i }
];

const MODULE_DEFAULT_IMAGE = {
  GRAMMAR: 'grammaire', READING: 'lecture', CIVIC_SKILL: 'drapeau',
  CSP: 'documents', CR: 'documents', NAT: 'drapeau',
  A1: 'parole', A2: 'grammaire', B1: 'grammaire', B2: 'grammaire', ALL: 'grammaire'
};

const IMAGE_LABELS = {
  urgence: "Téléphone avec le numéro d'urgence 112", sante: 'Croix de pharmacie et stéthoscope',
  logement: 'Maison et clé', vote: 'Urne de vote', histoire: 'Monument historique',
  drapeau: 'Drapeau français', loi: 'Balance de la justice', mairie: 'Bâtiment de la mairie',
  travail: 'Mallette de travail', ecole: "Tableau d'école", documents: 'Dossier administratif',
  parole: 'Bulles de conversation', grammaire: 'Livre de grammaire', lecture: 'Panneau à lire'
};

function illustrationPour(question, moduleCode) {
  const regle = ILLUSTRATION_RULES.find(r => r.re.test(question.text));
  const nom = regle ? regle.img : (MODULE_DEFAULT_IMAGE[moduleCode] || 'grammaire');
  return { src: `images/${nom}.svg`, alt: IMAGE_LABELS[nom] || '' };
}

// ==========================================
// 1 ter. LECTURE À VOIX HAUTE (synthèse vocale du navigateur, gratuite)
// ==========================================
const voixDisponible = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
let voixFrancaise = null;

function choisirVoixFrancaise() {
  if (!voixDisponible) return;
  const voix = window.speechSynthesis.getVoices();
  voixFrancaise =
    voix.find(v => v.lang === 'fr-FR' && /google|natural|online/i.test(v.name)) ||
    voix.find(v => v.lang === 'fr-FR') ||
    voix.find(v => v.lang && v.lang.toLowerCase().startsWith('fr')) ||
    null;
}
if (voixDisponible) {
  choisirVoixFrancaise();
  window.speechSynthesis.onvoiceschanged = choisirVoixFrancaise;
}

// Rend un texte de question agréable à l'oral (blancs, crochets, guillemets…)
function texteOral(texte) {
  return String(texte)
    .replace(/\[Mise en situation\]\s*/gi, 'Mise en situation. ')
    .replace(/_{2,}/g, ' … ')
    .replace(/[«»"]/g, '')
    .replace(/\s'|'\s|^'|'$/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parler(textes) {
  if (!voixDisponible) return;
  window.speechSynthesis.cancel();
  [].concat(textes).forEach(t => {
    const u = new SpeechSynthesisUtterance(texteOral(t));
    u.lang = 'fr-FR';
    u.rate = 0.9; // un peu plus lent, adapté aux apprenants
    if (voixFrancaise) u.voice = voixFrancaise;
    window.speechSynthesis.speak(u);
  });
}

function arreterVoix() {
  if (voixDisponible) window.speechSynthesis.cancel();
}

// Phrase complète avec la bonne réponse (ex. "Je suis étudiant à SIDJI Formation.")
function phraseCorrigee(question, bonneReponse) {
  if (!/_{2,}/.test(question)) return `${question} Réponse : ${bonneReponse}.`;
  // On garde la phrase à trous (après « : » s'il y a une consigne), sans les guillemets autour
  const idx = question.indexOf(' : ');
  let modele = idx !== -1 && /_{2,}/.test(question.slice(idx)) ? question.slice(idx + 3) : question;
  modele = modele.trim().replace(/^'/, '').replace(/'$/, '');
  const remplissage = bonneReponse.endsWith("'") ? bonneReponse : bonneReponse + ' ';
  return modele.replace(/_{2,}\s*/, remplissage).replace(/\s+([.,!?])/g, '$1').replace(/\s+/g, ' ').trim();
}

function lectureAutoActive() {
  try { return localStorage.getItem('quiz_lecture_auto') === '1'; } catch (e) { return false; }
}

// ==========================================
// 2. VARIABLES D'ÉTAT GLOBALES
// ==========================================
let studentName = "";
let studentCode = ""; // code apprenant unique (ex : AB2C-D3EF), sépare les homonymes
let chosenTarget = "";
let activeQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let userAnswers = [];
let selectedOptionIndex = null;

// ==========================================
// 3. ÉLÉMENTS DU DOM
// ==========================================
const startContainer = document.getElementById('start-container');
const studentCodeInput = document.getElementById('student-code');
const levelSelectionContainer = document.getElementById('level-selection-container');

const quizContainer = document.getElementById('quiz-container');
const quizTitle = document.getElementById('quiz-title');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const nextBtn = document.getElementById('next-btn');
const skipBtn = document.getElementById('skip-btn');

const resultContainer = document.getElementById('result-container');

// ==========================================
// 4. FONCTIONS UTILITAIRES & ALGORITHMES
// ==========================================
// Échappe le HTML pour éviter qu'un nom ou une donnée de la BDD n'injecte du code (XSS)
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// Fisher-Yates shuffle
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ==========================================
// 5. GESTION DE L'UTILISATEUR & HISTORIQUE
// ==========================================
// Code apprenant (ex : AB2C-D3EF) : créé par le serveur à la première visite
const CODE_REGEX = /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;

function normaliserCode(valeur) {
  let c = String(valeur || '').toUpperCase().replace(/[\s-]/g, '');
  if (c.length === 8) c = c.slice(0, 4) + '-' + c.slice(4);
  return CODE_REGEX.test(c) ? c : '';
}

function memoriserCode(code) {
  studentCode = code;
  try { localStorage.setItem('quiz_code', code); } catch (e) {}
}

// Ouvre l'espace de l'apprenant (après création ou après saisie du code)
function ouvrirEspace(nomComplet, code, nouveau) {
  studentName = nomComplet;
  memoriserCode(code);
  try { localStorage.setItem('quiz_user', studentName); } catch (e) {}
  afficherInterfaceUtilisateur(studentName, nouveau);
}

// Bascule entre « Première visite » et « J'ai déjà un code »
function afficherMode(mode) {
  const estNouveau = mode === 'new';
  document.getElementById('new-learner-form')?.classList.toggle('hidden', !estNouveau);
  document.getElementById('code-form')?.classList.toggle('hidden', estNouveau);
  [['mode-new', estNouveau], ['mode-code', !estNouveau]].forEach(([id, actif]) => {
    const b = document.getElementById(id);
    if (!b) return;
    b.classList.toggle('active', actif);
    b.setAttribute('aria-selected', String(actif));
  });
  (estNouveau ? document.getElementById('learner-prenom') : studentCodeInput)?.focus();
}

const MSG_SERVEUR = 'Connexion au serveur impossible. Il se réveille peut-être (jusqu’à 1 minute) : réessayez dans un instant.';

// Date de naissance en 3 cases (jour, mois, année) : le remplissage automatique
// du navigateur sait les remplir, contrairement au champ « calendrier ».
// Renvoie « AAAA-MM-JJ », '' si une case est vide, ou 'invalide'.
function lireNaissance() {
  const lire = (id) => (document.getElementById(id)?.value || '').trim();
  const j = lire('learner-jour'), m = lire('learner-mois'), a = lire('learner-annee');
  if (!j || !m || !a) return '';
  if (!/^\d{1,2}$/.test(j) || !/^\d{1,2}$/.test(m) || !/^\d{4}$/.test(a)) return 'invalide';
  const jour = Number(j), mois = Number(m), annee = Number(a);
  const d = new Date(Date.UTC(annee, mois - 1, jour));
  if (d.getUTCFullYear() !== annee || d.getUTCMonth() !== mois - 1 || d.getUTCDate() !== jour) return 'invalide';
  if (annee < 1900 || d > new Date()) return 'invalide';
  return `${annee}-${String(mois).padStart(2, '0')}-${String(jour).padStart(2, '0')}`;
}

// --- Donut des résultats : se remplit en vert (bonnes réponses), puis en rouge ---
let animationDonut = null;
function dessinerDonut(vert, rouge) {
  const arcOk = document.getElementById('donut-arc-ok');
  const arcKo = document.getElementById('donut-arc-ko');
  // Petit espace entre le vert et le rouge quand les deux sont présents
  const espace = vert > 0.5 && rouge > 0.5 ? 1.2 : 0;
  const poser = (arc, debut, longueur) => {
    if (!arc) return;
    const l = Math.max(longueur - espace, 0);
    arc.style.strokeDasharray = `${l} ${100 - l}`;
    arc.style.strokeDashoffset = `${-(debut + (l > 0 ? espace / 2 : 0))}`;
    arc.style.opacity = l > 0 ? '1' : '0';
  };
  poser(arcOk, 0, vert);
  poser(arcKo, vert, rouge);
}

function animerDonut(pourcentage) {
  const donut = document.getElementById('donut-chart');
  const centre = document.getElementById('donut-center');
  const okEl = document.getElementById('correct-percent');
  const koEl = document.getElementById('incorrect-percent');
  const ecrire = (vert, rouge) => {
    if (centre) centre.textContent = `${Math.round(vert)}%`;
    if (okEl) okEl.textContent = `${Math.round(vert)}%`;
    if (koEl) koEl.textContent = `${Math.round(rouge)}%`;
  };
  if (animationDonut) { animationDonut.annuler(); animationDonut = null; }
  donut.classList.remove('donut-fini', 'donut-valide', 'donut-a-revoir');
  const finir = () => {
    dessinerDonut(pourcentage, 100 - pourcentage);
    ecrire(pourcentage, 100 - pourcentage);
    donut.classList.add('donut-fini', pourcentage >= 70 ? 'donut-valide' : 'donut-a-revoir');
  };
  dessinerDonut(0, 0);
  ecrire(0, 0);

  const sansAnimation = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (sansAnimation) { finir(); return; }

  let image = 0, observateur = null, attente = 0, annule = false;
  const lancer = () => {
    if (annule) return;
    // Durée : le vert puis le rouge, environ 1,8 s au total
    const dureeVert = 300 + 1200 * (pourcentage / 100);
    const dureeRouge = 300 + 600 * ((100 - pourcentage) / 100);
    const adoucir = (t) => 1 - Math.pow(1 - t, 3);
    const debut = performance.now();
    const etape = (maintenant) => {
      if (annule) return;
      const t = maintenant - debut;
      let vert = pourcentage, rouge = 0;
      if (t < dureeVert) {
        vert = pourcentage * adoucir(t / dureeVert);
      } else {
        rouge = (100 - pourcentage) * adoucir(Math.min((t - dureeVert) / dureeRouge, 1));
      }
      dessinerDonut(vert, rouge);
      ecrire(vert, rouge);
      if (t < dureeVert + dureeRouge) image = requestAnimationFrame(etape);
      else finir();
    };
    image = requestAnimationFrame(etape);
  };
  // L'animation démarre quand le donut est visible à l'écran
  const demarrer = () => { attente = setTimeout(lancer, 350); };
  if ('IntersectionObserver' in window) {
    observateur = new IntersectionObserver((entrees) => {
      if (entrees.some(e => e.isIntersecting)) { observateur.disconnect(); demarrer(); }
    }, { threshold: 0.6 });
    observateur.observe(donut);
  } else {
    demarrer();
  }
  animationDonut = {
    annuler() {
      annule = true;
      cancelAnimationFrame(image);
      clearTimeout(attente);
      if (observateur) observateur.disconnect();
    }
  };
}

async function creerEspace(e) {
  e.preventDefault();
  const val = (id) => (document.getElementById(id)?.value || '').trim();
  const erreur = document.getElementById('new-learner-error');
  const bouton = document.getElementById('new-learner-btn');
  const donnees = {
    prenom: val('learner-prenom'),
    nom: val('learner-nom'),
    date_naissance: lireNaissance(),
    telephone: val('learner-tel'),
    email: val('learner-email')
  };
  erreur.textContent = '';
  if (!donnees.prenom || !donnees.nom || !donnees.date_naissance) {
    erreur.textContent = 'Merci de remplir votre prénom, votre nom et votre date de naissance.';
    return;
  }
  if (donnees.date_naissance === 'invalide') {
    erreur.textContent = 'Date de naissance invalide : vérifiez le jour, le mois et l’année (4 chiffres, ex : 1990).';
    return;
  }
  // Téléphone : vérifié selon le pays choisi
  const tel = verifierTelephone(true);
  if (!tel.ok) {
    erreur.textContent = `⚠️ ${tel.message}`;
    document.getElementById('learner-tel')?.focus();
    return;
  }
  donnees.telephone = tel.vide ? '' : tel.numero;
  donnees.telephone_pays = tel.pays || document.getElementById('learner-tel-pays')?.value || 'FR';
  // E-mail : doit avoir été vérifié (si la vérification est activée)
  const emailSaisi = donnees.email.toLowerCase();
  if (emailSaisi && etatEmail.preuve && etatEmail.email === emailSaisi) {
    donnees.preuve_email = etatEmail.preuve;
  } else if (emailSaisi && verifActive()) {
    erreur.textContent = '⚠️ Merci de vérifier votre adresse e-mail (bouton Google ou code par e-mail), ou laissez la case vide.';
    return;
  }
  bouton.disabled = true;
  bouton.textContent = 'Création de votre espace…';
  try {
    const response = await fetch(`${API_URL}/api/apprenants`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(donnees)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !normaliserCode(data.code)) {
      erreur.textContent = data.error ? `⚠️ ${data.error}.` : MSG_SERVEUR;
      return;
    }
    ouvrirEspace(`${data.prenom} ${data.nom}`, normaliserCode(data.code), true);
  } catch (err) {
    erreur.textContent = MSG_SERVEUR;
  } finally {
    bouton.disabled = false;
    bouton.textContent = 'Créer mon espace';
  }
}

async function retrouverEspace(e) {
  e.preventDefault();
  const erreur = document.getElementById('code-error');
  const bouton = document.getElementById('code-btn');
  erreur.textContent = '';
  const code = normaliserCode(studentCodeInput?.value);
  if (!code) {
    erreur.textContent = 'Ce code n’est pas valide. Il ressemble à : AB2C-D3EF.';
    return;
  }
  bouton.disabled = true;
  bouton.textContent = 'Recherche…';
  try {
    const response = await fetch(`${API_URL}/api/apprenants/${encodeURIComponent(code)}`);
    const data = await response.json().catch(() => ({}));
    if (response.status === 404) {
      erreur.textContent = 'Code inconnu. Vérifiez-le, ou choisissez « Première visite ».';
      return;
    }
    if (!response.ok) { erreur.textContent = MSG_SERVEUR; return; }
    ouvrirEspace(`${data.prenom} ${data.nom}`, code, false);
  } catch (err) {
    erreur.textContent = MSG_SERVEUR;
  } finally {
    bouton.disabled = false;
    bouton.textContent = 'Retrouver mon espace';
  }
}

// ---------- Téléphone : indicatif du pays + vérification du numéro ----------
// (vérification faite avec telephone.min.js ; le serveur revérifie de toute façon)
const PAYS_FREQUENTS = ['FR', 'BF', 'CI', 'SN', 'ML', 'CM', 'GN', 'MA', 'DZ', 'TN', 'CD', 'CG', 'BJ', 'TG',
  'NE', 'MR', 'MG', 'KM', 'GA', 'TD', 'CF', 'HT', 'BE', 'CH', 'LU', 'GB', 'ES', 'IT', 'PT', 'DE'];

function drapeau(pays) {
  return /^[A-Z]{2}$/.test(pays || '') ? String.fromCodePoint(...[...pays].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)) : '';
}

function remplirListePays() {
  const select = document.getElementById('learner-tel-pays');
  const T = window.Telephone;
  if (!select || !T) return;
  let noms = null;
  try { noms = new Intl.DisplayNames(['fr'], { type: 'region' }); } catch (e) {}
  const nom = (p) => { try { return (noms && noms.of(p)) || p; } catch (e) { return p; } };
  const option = (p) => {
    const o = document.createElement('option');
    o.value = p;
    o.textContent = `${drapeau(p)} ${nom(p)} (+${T.getCountryCallingCode(p)})`;
    return o;
  };
  const tous = T.getCountries();
  const frequents = document.createElement('optgroup');
  frequents.label = 'Pays les plus courants';
  PAYS_FREQUENTS.filter(p => tous.includes(p)).forEach(p => frequents.appendChild(option(p)));
  const autres = document.createElement('optgroup');
  autres.label = 'Tous les pays (ordre alphabétique)';
  tous.slice().sort((a, b) => nom(a).localeCompare(nom(b), 'fr')).forEach(p => autres.appendChild(option(p)));
  select.innerHTML = '';
  select.append(frequents, autres);
  select.value = 'FR';
  majExempleTelephone();
}

function majExempleTelephone() {
  const T = window.Telephone;
  const pays = document.getElementById('learner-tel-pays')?.value;
  const input = document.getElementById('learner-tel');
  const ex = T && pays ? T.exemple(pays) : null;
  if (input) input.placeholder = ex ? `Ex : ${ex.formatNational()}` : 'Votre numéro';
}

// afficherErreur = false pendant la saisie (on ne gronde pas avant la fin), true à la validation
function verifierTelephone(afficherErreur) {
  const input = document.getElementById('learner-tel');
  const select = document.getElementById('learner-tel-pays');
  const aide = document.getElementById('tel-aide');
  const T = window.Telephone;
  const valeur = (input?.value || '').trim();
  const pays = select?.value || 'FR';
  const ecrire = (texte, classe) => {
    if (!aide) return;
    aide.textContent = texte;
    aide.className = `field-help${classe ? ' ' + classe : ''}`;
  };
  if (!valeur) {
    ecrire('', '');
    input?.removeAttribute('aria-invalid');
    return { ok: true, vide: true, pays };
  }
  const exemple = () => {
    const ex = T ? T.exemple(pays) : null;
    return ex ? ` Exemple pour ce pays : ${ex.formatNational()}` : '';
  };
  let message = '';
  if (/[^\d\s.\-()+]/.test(valeur) || /\+/.test(valeur.slice(1))) {
    message = 'Le numéro ne doit contenir que des chiffres.';
  } else if (!T) {
    return { ok: true, numero: valeur, pays }; // bibliothèque indisponible : le serveur vérifiera
  } else {
    const longueur = T.validatePhoneNumberLength(valeur, pays);
    const lu = T.parsePhoneNumberFromString(valeur, pays);
    if (longueur === 'TOO_SHORT') message = 'Il manque des chiffres.' + exemple();
    else if (longueur === 'TOO_LONG') message = 'Il y a trop de chiffres.' + exemple();
    else if (!lu || !lu.isValid() || (lu.country && lu.country !== pays)) message = 'Ce numéro n’est pas valide pour le pays choisi.' + exemple();
    else {
      ecrire(`✅ Numéro valide : ${lu.formatInternational()}`, 'ok');
      input.removeAttribute('aria-invalid');
      return { ok: true, numero: lu.number, pays };
    }
  }
  if (afficherErreur) {
    ecrire(`❌ ${message}`, 'ko');
    input.setAttribute('aria-invalid', 'true');
  } else {
    ecrire('', '');
    input.removeAttribute('aria-invalid');
  }
  return { ok: false, message };
}

// ---------- Vérification de l'adresse e-mail (Google ou code à 6 chiffres) ----------
let configVerif = { google: '', codeEmail: false };
const etatEmail = { email: '', preuve: '', methode: '' };
let googlePret = false;
const boutonsGoogleAffiches = new Set();

function verifActive() {
  return Boolean(configVerif.google || configVerif.codeEmail);
}

async function appelJson(chemin, corps) {
  const response = await fetch(`${API_URL}${chemin}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corps)
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

function ecrireMessage(prefixe, texte, classe) {
  const el = document.getElementById(`msg-${prefixe}`);
  if (!el) return;
  el.textContent = texte;
  el.className = `field-help${classe ? ' ' + classe : ''}`;
}

// Affiche le bouton Google dans un bloc, une seule fois, quand le bloc devient visible
function afficherBoutonGoogle(id) {
  const el = document.getElementById(id);
  if (!el || !googlePret || boutonsGoogleAffiches.has(id) || !configVerif.google) return;
  try {
    window.google.accounts.id.renderButton(el, {
      theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', locale: 'fr', width: 260
    });
    boutonsGoogleAffiches.add(id);
  } catch (e) { console.error('Bouton Google :', e); }
}

function chargerGoogle() {
  if (!configVerif.google || document.getElementById('gsi-script')) return;
  const s = document.createElement('script');
  s.id = 'gsi-script';
  s.src = 'https://accounts.google.com/gsi/client';
  s.async = true;
  s.onload = () => {
    try {
      window.google.accounts.id.initialize({
        client_id: configVerif.google,
        callback: reponseGoogle,
        ux_mode: 'popup',
        auto_select: false,
        cancel_on_tap_outside: true
      });
      googlePret = true;
      majBlocEmail();
      majBlocCodeOublie();
    } catch (e) { console.error('Google :', e); }
  };
  document.head.appendChild(s);
}

async function reponseGoogle(reponse) {
  const nouveau = !document.getElementById('new-learner-form')?.classList.contains('hidden');
  const prefixe = nouveau ? 'new' : 'lost';
  ecrireMessage(prefixe, 'Vérification avec Google…', '');
  try {
    const { ok, data } = await appelJson('/api/verif/google', { credential: reponse && reponse.credential });
    if (!ok) { ecrireMessage(prefixe, `❌ ${data.error || 'Connexion Google impossible'}.`, 'ko'); return; }
    if (nouveau) {
      const input = document.getElementById('learner-email');
      if (input) input.value = data.email;
      emailVerifie(data);
    } else {
      ecrireMessage(prefixe, '', '');
      await retrouverParEmail(data.preuve);
    }
  } catch (e) {
    ecrireMessage(prefixe, `❌ ${MSG_SERVEUR}`, 'ko');
  }
}

function emailVerifie(data) {
  etatEmail.email = data.email;
  etatEmail.preuve = data.preuve;
  etatEmail.methode = data.methode;
  ecrireMessage('new', '', '');
  document.getElementById('coderow-new')?.classList.add('hidden');
  const erreurForm = document.getElementById('new-learner-error');
  if (erreurForm) erreurForm.textContent = '';
  majBlocEmail();
}

// Met à jour l'affichage autour du champ e-mail (première visite)
function majBlocEmail() {
  const input = document.getElementById('learner-email');
  if (!input) return;
  const email = input.value.trim().toLowerCase();
  const verifie = Boolean(etatEmail.preuve && etatEmail.email === email);
  const ok = document.getElementById('ok-new');
  if (ok) {
    ok.textContent = verifie ? `✅ Adresse vérifiée${etatEmail.methode === 'google' ? ' avec Google' : ' par code'}` : '';
    ok.classList.toggle('hidden', !verifie);
  }
  input.readOnly = verifie;
  document.getElementById('email-modifier')?.classList.toggle('hidden', !verifie);
  const boite = document.getElementById('verif-new');
  const afficher = !verifie && verifActive();
  boite?.classList.toggle('hidden', !afficher);
  document.getElementById('google-new')?.classList.toggle('hidden', !configVerif.google);
  document.getElementById('send-new')?.classList.toggle('hidden', !configVerif.codeEmail);
  if (afficher) afficherBoutonGoogle('google-new');
}

function majBlocCodeOublie() {
  const boite = document.getElementById('lost-box');
  if (!boite) return;
  const oubliOuvert = !document.getElementById('oubli-box')?.classList.contains('hidden');
  // Connexion Google (preuve que l'adresse est à soi) : seulement si Google est activé
  boite.classList.toggle('hidden', !(configVerif.google && oubliOuvert));
  document.getElementById('google-lost')?.classList.toggle('hidden', !configVerif.google);
  // Envoi du code par e-mail : seulement si Brevo est activé
  document.getElementById('oubli-email-row')?.classList.toggle('hidden', !configVerif.codeEmail);
  if (oubliOuvert && !configVerif.codeEmail) {
    ecrireMessage('oubli', 'L’envoi du code par e-mail n’est pas encore activé : demandez votre code à votre formateur.', '');
  }
  if (configVerif.google && oubliOuvert && !document.getElementById('code-form')?.classList.contains('hidden')) afficherBoutonGoogle('google-lost');
}

const attenteRenvoi = {};
async function demanderCode(prefixe, email) {
  const bouton = document.getElementById(`send-${prefixe}`);
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    ecrireMessage(prefixe, '❌ Entrez d’abord une adresse e-mail valide.', 'ko');
    return;
  }
  if (attenteRenvoi[prefixe]) return;
  bouton.disabled = true;
  ecrireMessage(prefixe, 'Envoi du code…', '');
  try {
    const { ok, data } = await appelJson('/api/verif/email/envoyer', { email });
    if (!ok) { ecrireMessage(prefixe, `❌ ${data.error || 'Envoi impossible'}.`, 'ko'); bouton.disabled = false; return; }
    ecrireMessage(prefixe, `📧 Code envoyé à ${email}. Regardez aussi dans les courriers indésirables (spams).`, 'ok');
    document.getElementById(`coderow-${prefixe}`)?.classList.remove('hidden');
    document.getElementById(`code-${prefixe}`)?.focus();
    // On peut redemander un code après 60 secondes
    const texte = bouton.textContent;
    let reste = 60;
    attenteRenvoi[prefixe] = setInterval(() => {
      reste -= 1;
      bouton.textContent = `Renvoyer (${reste} s)`;
      if (reste <= 0) {
        clearInterval(attenteRenvoi[prefixe]);
        attenteRenvoi[prefixe] = null;
        bouton.textContent = texte.replace(/^📧 Recevoir/, '📧 Renvoyer');
        bouton.disabled = false;
      }
    }, 1000);
  } catch (e) {
    ecrireMessage(prefixe, `❌ ${MSG_SERVEUR}`, 'ko');
    bouton.disabled = false;
  }
}

async function validerCode(prefixe, email) {
  const champ = document.getElementById(`code-${prefixe}`);
  const code = (champ?.value || '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(code)) {
    ecrireMessage(prefixe, '❌ Le code contient 6 chiffres.', 'ko');
    return null;
  }
  const bouton = document.getElementById(`valider-${prefixe}`);
  bouton.disabled = true;
  try {
    const { ok, data } = await appelJson('/api/verif/email/valider', { email, code });
    if (!ok) { ecrireMessage(prefixe, `❌ ${data.error || 'Code refusé'}.`, 'ko'); return null; }
    if (champ) champ.value = '';
    return data;
  } catch (e) {
    ecrireMessage(prefixe, `❌ ${MSG_SERVEUR}`, 'ko');
    return null;
  } finally {
    bouton.disabled = false;
  }
}

// Code oublié : retrouve le ou les espaces liés à l'adresse vérifiée
async function retrouverParEmail(preuve) {
  const choix = document.getElementById('lost-choix');
  if (choix) choix.innerHTML = '';
  try {
    const { ok, data } = await appelJson('/api/apprenants/retrouver', { preuve });
    if (!ok) { ecrireMessage('lost', `❌ ${data.error || 'Aucun espace trouvé'}.`, 'ko'); return; }
    const liste = Array.isArray(data.apprenants) ? data.apprenants : [];
    if (liste.length === 1) {
      ouvrirEspace(`${liste[0].prenom} ${liste[0].nom}`, normaliserCode(liste[0].code), 'retrouve');
      return;
    }
    ecrireMessage('lost', 'Plusieurs espaces sont liés à cette adresse. Choisissez le vôtre :', 'ok');
    liste.forEach(a => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn-secondary';
      b.textContent = `${a.prenom} ${String(a.nom || '').toUpperCase()} — code ${a.code}`;
      b.addEventListener('click', () => ouvrirEspace(`${a.prenom} ${a.nom}`, normaliserCode(a.code), 'retrouve'));
      choix?.appendChild(b);
    });
  } catch (e) {
    ecrireMessage('lost', `❌ ${MSG_SERVEUR}`, 'ko');
  }
}

// « J'ai oublié mon code » : le serveur envoie le code par e-mail (jamais affiché à l'écran)
async function retrouverCodeOublie() {
  const email = (document.getElementById('oubli-email')?.value || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    ecrireMessage('oubli', '❌ Entrez une adresse e-mail valide.', 'ko');
    return;
  }
  const bouton = document.getElementById('oubli-valider');
  bouton.disabled = true;
  ecrireMessage('oubli', 'Envoi en cours…', '');
  try {
    const { ok, data } = await appelJson('/api/apprenants/oubli', { email });
    if (!ok) { ecrireMessage('oubli', `❌ ${data.error || MSG_SERVEUR}.`, 'ko'); return; }
    ecrireMessage('oubli', `📧 ${data.message}.`, 'ok');
  } catch (e) {
    ecrireMessage('oubli', `❌ ${MSG_SERVEUR}`, 'ko');
  } finally {
    bouton.disabled = false;
  }
}

async function chargerConfigVerif() {
  try {
    const response = await fetch(`${API_URL}/api/config`);
    if (!response.ok) return;
    const data = await response.json();
    configVerif = {
      google: typeof data.google_client_id === 'string' ? data.google_client_id : '',
      codeEmail: data.code_email === true
    };
  } catch (e) {
    return; // serveur injoignable : les vérifications restent masquées
  }
  chargerGoogle();
  majBlocEmail();
  majBlocCodeOublie();
}

function brancherVerifications() {
  remplirListePays();
  const tel = document.getElementById('learner-tel');
  const pays = document.getElementById('learner-tel-pays');
  tel?.addEventListener('input', () => verifierTelephone(tel.dataset.touche === '1'));
  tel?.addEventListener('blur', () => { if (tel.value.trim()) { tel.dataset.touche = '1'; verifierTelephone(true); } });
  pays?.addEventListener('change', () => { majExempleTelephone(); verifierTelephone(Boolean(tel?.value.trim())); });

  const email = document.getElementById('learner-email');
  email?.addEventListener('input', majBlocEmail);
  document.getElementById('email-modifier')?.addEventListener('click', () => {
    etatEmail.email = ''; etatEmail.preuve = ''; etatEmail.methode = '';
    majBlocEmail();
    email?.focus();
  });
  document.getElementById('send-new')?.addEventListener('click', () => demanderCode('new', (email?.value || '').trim().toLowerCase()));
  document.getElementById('valider-new')?.addEventListener('click', async () => {
    const data = await validerCode('new', (email?.value || '').trim().toLowerCase());
    if (data) emailVerifie(data);
  });

  const emailPerdu = document.getElementById('lost-email');
  document.getElementById('send-lost')?.addEventListener('click', () => demanderCode('lost', (emailPerdu?.value || '').trim().toLowerCase()));
  document.getElementById('valider-lost')?.addEventListener('click', async () => {
    const data = await validerCode('lost', (emailPerdu?.value || '').trim().toLowerCase());
    if (data) { ecrireMessage('lost', '', ''); await retrouverParEmail(data.preuve); }
  });

  // La touche Entrée dans ces petits champs ne doit pas envoyer tout le formulaire
  [['code-new', 'valider-new'], ['code-lost', 'valider-lost'], ['lost-email', 'send-lost']].forEach(([champ, bouton]) => {
    document.getElementById(champ)?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); document.getElementById(bouton)?.click(); }
    });
  });
  document.getElementById('mode-code')?.addEventListener('click', majBlocCodeOublie);

  // « J'ai oublié mon code »
  const oubliBtn = document.getElementById('oubli-btn');
  oubliBtn?.addEventListener('click', () => {
    const boite = document.getElementById('oubli-box');
    const ouvert = boite?.classList.toggle('hidden') === false;
    oubliBtn.setAttribute('aria-expanded', String(ouvert));
    majBlocCodeOublie();
    if (ouvert) document.getElementById('oubli-email')?.focus();
  });
  document.getElementById('oubli-valider')?.addEventListener('click', retrouverCodeOublie);
  document.getElementById('oubli-email')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); retrouverCodeOublie(); }
  });
  document.getElementById('mode-new')?.addEventListener('click', majBlocEmail);

  chargerConfigVerif();
}

document.addEventListener('DOMContentLoaded', () => {
  let savedUser = null, savedCode = '';
  try {
    savedUser = localStorage.getItem('quiz_user');
    savedCode = normaliserCode(localStorage.getItem('quiz_code'));
  } catch (e) {}
  if (savedUser && savedCode) {
    studentName = savedUser;
    studentCode = savedCode;
    afficherInterfaceUtilisateur(studentName);
  } else if (savedUser) {
    // Ancienne version du site (sans code) : on redemande les informations
    try { localStorage.removeItem('quiz_user'); } catch (e) {}
  }
  // iPhone : sans écouteur tactile, Safari n'applique pas l'effet :active (carte qui grossit à l'appui)
  document.addEventListener('touchstart', () => {}, { passive: true });

  // L'écran à afficher est maintenant choisi : on lève le masquage posé dans <head> (index.html)
  document.documentElement.classList.remove('espace-connu');
  // Puis on fait disparaître l'écran de chargement (affiché au moins 0,6 s pour rester fluide)
  const dejaEcoule = Date.now() - (window.__debutChargement || Date.now());
  setTimeout(() => document.documentElement.classList.add('app-prete'), Math.max(0, 600 - dejaEcoule));

  document.getElementById('mode-new')?.addEventListener('click', () => afficherMode('new'));
  document.getElementById('mode-code')?.addEventListener('click', () => afficherMode('code'));
  document.getElementById('new-learner-form')?.addEventListener('submit', creerEspace);
  document.getElementById('code-form')?.addEventListener('submit', retrouverEspace);
  brancherVerifications();

  // Lecture à voix haute
  const listenBtn = document.getElementById('listen-btn');
  const autoToggle = document.getElementById('auto-read-toggle');
  if (!voixDisponible) {
    document.querySelectorAll('.voice-only').forEach(el => el.classList.add('hidden'));
  } else {
    listenBtn?.addEventListener('click', lireQuestionCourante);
    if (autoToggle) {
      autoToggle.checked = lectureAutoActive();
      autoToggle.addEventListener('change', () => {
        try { localStorage.setItem('quiz_lecture_auto', autoToggle.checked ? '1' : '0'); } catch (e) {}
        if (autoToggle.checked) lireQuestionCourante(); else arreterVoix();
      });
    }
  }

  document.getElementById('history-all-btn')?.addEventListener('click', basculerAnciensTests);

  // Écouteur sur le changement d'utilisateur
  document.getElementById('change-user-btn')?.addEventListener('click', () => {
    try {
      localStorage.removeItem('quiz_user');
      localStorage.removeItem('quiz_code');
    } catch (e) {}
    location.reload();
  });
});

// Carte d'un test passé (date, module, score). avecAnnee = date complète pour l'onglet « anciens tests »
function carteHistorique(item, avecAnnee) {
  const options = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' };
  if (avecAnnee) options.year = 'numeric';
  const date = new Date(item.date_passage).toLocaleDateString('fr-FR', options);
  const total = Number(item.total_questions) || 0;
  const pct = total ? Math.round((Number(item.score) / total) * 100) : 0;

  const card = document.createElement('div');
  card.className = 'history-item';
  card.innerHTML = `
    <span class="history-module">${escapeHTML(labelCourt(item.niveau_estime))}</span>
    <span class="history-score"><strong>${escapeHTML(item.score)}</strong> / ${escapeHTML(item.total_questions)} <small>(${pct} %)</small></span>
    <span class="history-date">${escapeHTML(date)}</span>
  `;
  return card;
}

// Ouvre / ferme l'onglet « Mes anciens tests »
function basculerAnciensTests() {
  const btn = document.getElementById('history-all-btn');
  const bloc = document.getElementById('history-all');
  if (!btn || !bloc) return;
  const ouvert = bloc.classList.toggle('hidden') === false;
  btn.setAttribute('aria-expanded', String(ouvert));
}

async function afficherInterfaceUtilisateur(nom, nouveau) {
  const nameDisplay = document.getElementById('user-name-display');
  const userHeader = document.getElementById('user-header');
  const inputContainer = document.getElementById('name-input-container');

  if (nameDisplay) nameDisplay.textContent = nom;
  const codeDisplay = document.getElementById('user-code-display');
  if (codeDisplay) codeDisplay.textContent = studentCode;
  document.getElementById('user-code-box')?.classList.toggle('user-code-new', !!nouveau);
  const codeHint = document.getElementById('user-code-hint');
  if (codeHint) {
    codeHint.textContent = nouveau === 'retrouve'
      ? '🔑 Voici votre code ! Notez-le bien cette fois (photo, papier…) : il vous permet de retrouver vos résultats sur un autre téléphone ou ordinateur.'
      : nouveau
        ? '✅ Votre espace est créé ! Notez bien ce code (photo, papier…) : il vous permet de retrouver vos résultats sur un autre téléphone ou ordinateur.'
        : 'Notez-le : il vous permet de retrouver vos résultats sur un autre téléphone ou ordinateur.';
  }
  if (userHeader) userHeader.classList.remove('hidden');
  if (inputContainer) inputContainer.classList.add('hidden');

  if (startContainer) startContainer.classList.add('hidden');
  if (levelSelectionContainer) levelSelectionContainer.classList.remove('hidden');

  // Chargement de l'historique depuis l'API BDD
  try {
    const historyContainer = document.getElementById('history-list');
    if (!historyContainer) return;
    historyContainer.innerHTML = '<p class="no-history">Chargement de vos résultats…</p>';
    document.getElementById('history-all-btn')?.classList.add('hidden');
    document.getElementById('history-all')?.classList.add('hidden');
    document.getElementById('history-all-btn')?.setAttribute('aria-expanded', 'false');

    if (!studentCode) return;
    const response = await fetch(`${API_URL}/api/historique/${encodeURIComponent(studentCode)}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const historique = await response.json();

    historyContainer.innerHTML = '';

    if (!Array.isArray(historique) || historique.length === 0) {
      historyContainer.innerHTML = '<p class="no-history">Aucun test effectué pour le moment.</p>';
      return;
    }

    // 3 derniers tests en haut
    historique.slice(0, 3).forEach(item => historyContainer.appendChild(carteHistorique(item, false)));

    // Onglet « Mes anciens tests » : tous les tests de l'apprenant
    const toutBtn = document.getElementById('history-all-btn');
    const toutBloc = document.getElementById('history-all');
    const toutListe = document.getElementById('history-all-list');
    if (toutBtn && toutBloc && toutListe) {
      toutListe.innerHTML = '';
      historique.forEach(item => toutListe.appendChild(carteHistorique(item, true)));
      toutBtn.textContent = `📚 Mes anciens tests (${historique.length})`;
      toutBtn.classList.remove('hidden');
    }
  } catch (err) {
    console.error("Erreur chargement historique :", err);
    const historyContainer = document.getElementById('history-list');
    if (historyContainer) {
      historyContainer.innerHTML = '<p class="no-history">Historique indisponible pour le moment.</p>';
    }
  }
}

// ==========================================
// 6. SÉLECTION ET DÉROULEMENT DU QUIZ
// ==========================================
function selectLevel(target) {
  chosenTarget = target;
  
  const rawQuestions = questionBank[target] || questionBank['ALL'];
  
  // Cloner et mélanger les options de chaque question
  activeQuestions = rawQuestions.map(q => {
    const originalCorrectIndex = typeof q.correctIndex === 'number' ? q.correctIndex : 0;
    const correctAnswerText = q.options[originalCorrectIndex];
    const shuffledOptions = shuffleArray(q.options);
    const newCorrectIndex = shuffledOptions.indexOf(correctAnswerText);
    
    return {
      text: q.text,
      options: shuffledOptions,
      correct: newCorrectIndex
    };
  });

  if (quizTitle) quizTitle.textContent = MODULE_TITLES[target] || 'Quiz d\'évaluation (10 Questions)';

  levelSelectionContainer.classList.add('hidden');
  quizContainer.classList.remove('hidden');

  currentQuestionIndex = 0;
  score = 0;
  userAnswers = [];
  loadQuestion();
}

function loadQuestion() {
  selectedOptionIndex = null;
  arreterVoix();
  const q = activeQuestions[currentQuestionIndex];

  // Illustration de la question
  const img = document.getElementById('question-image');
  if (img) {
    const illu = illustrationPour(q, chosenTarget);
    img.src = illu.src;
    img.alt = illu.alt;
  }

  // Barre de progression
  const progress = document.getElementById('quiz-progress-bar');
  if (progress) progress.style.width = `${(currentQuestionIndex / activeQuestions.length) * 100}%`;

  if (questionText) {
    questionText.textContent = `Question ${currentQuestionIndex + 1}/${activeQuestions.length} : ${q.text}`;
  }

  if (optionsContainer) {
    optionsContainer.innerHTML = '';
    q.options.forEach((opt, index) => {
      const row = document.createElement('div');
      row.className = 'option-row';

      const btn = document.createElement('button');
      btn.classList.add('option-btn');
      btn.textContent = opt;
      btn.onclick = () => selectOption(btn, index);
      row.appendChild(btn);

      if (voixDisponible) {
        const ecouter = document.createElement('button');
        ecouter.type = 'button';
        ecouter.className = 'speak-btn speak-btn-small';
        ecouter.textContent = '🔊';
        ecouter.title = 'Écouter cette réponse';
        ecouter.setAttribute('aria-label', `Écouter la réponse : ${opt}`);
        ecouter.onclick = () => parler(opt);
        row.appendChild(ecouter);
      }
      optionsContainer.appendChild(row);
    });
  }

  if (lectureAutoActive()) lireQuestionCourante();
}

function lireQuestionCourante() {
  const q = activeQuestions[currentQuestionIndex];
  if (!q) return;
  parler([q.text, ...q.options.map((o, i) => `Réponse ${i + 1} : ${o}.`)]);
}

function selectOption(selectedBtn, index) {
  const buttons = optionsContainer.querySelectorAll('.option-btn');
  buttons.forEach(b => b.classList.remove('selected'));
  selectedBtn.classList.add('selected');
  selectedOptionIndex = index;
}

// Actions des boutons
if (nextBtn) {
  nextBtn.onclick = () => {
    if (selectedOptionIndex === null) {
      alert('Veuillez sélectionner une réponse ou cliquer sur \'Je ne sais pas (Passer)\'.');
      return;
    }
    processAnswer(false);
  };
}

if (skipBtn) {
  skipBtn.onclick = () => {
    processAnswer(true);
  };
}

function processAnswer(isSkipped) {
  const q = activeQuestions[currentQuestionIndex];

  if (isSkipped) {
    userAnswers.push({
      question: q.text,
      userAns: 'Non répondu (Je ne sais pas)',
      correctAns: q.options[q.correct],
      isCorrect: false,
      isSkipped: true
    });
  } else {
    const isCorrect = selectedOptionIndex === q.correct;
    if (isCorrect) score++;

    userAnswers.push({
      question: q.text,
      userAns: q.options[selectedOptionIndex],
      correctAns: q.options[q.correct],
      isCorrect: isCorrect,
      isSkipped: false
    });
  }

  currentQuestionIndex++;

  if (currentQuestionIndex < activeQuestions.length) {
    loadQuestion();
  } else {
    showResults();
  }
}

// ==========================================
// 7. BDD & SAUVEGARDE
// ==========================================
function afficherStatutSauvegarde(type, message) {
  const el = document.getElementById('save-status');
  if (!el) return;
  el.className = `save-status ${type}`;
  el.textContent = message;
}

async function sauvegarderResultatBDD(nom, score, total, niveau, reponses) {
  afficherStatutSauvegarde('pending', 'Enregistrement de votre résultat…');
  try {
    const response = await fetch(`${API_URL}/api/sauvegarder`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nom, code: studentCode || null, score, total, niveau, reponses })
    });
    const data = await response.json().catch(() => ({}));
    if (response.ok && (data.message === 'Succès' || data.success)) {
      console.log('✅ Résultat enregistré en base SQL !');
      afficherStatutSauvegarde('ok', '✅ Résultat enregistré.');
    } else {
      console.error('❌ Erreur serveur :', response.status, data.error);
      afficherStatutSauvegarde('error', "⚠️ Le résultat n'a pas pu être enregistré. Prévenez votre formateur.");
    }
  } catch (err) {
    console.error("❌ Erreur lors de la sauvegarde :", err);
    afficherStatutSauvegarde('error', "⚠️ Connexion au serveur impossible : le résultat n'a pas été enregistré.");
  }
}

// ==========================================
// 8. AFFICHAGE DES RÉSULTATS
// ==========================================
function showResults() {
  arreterVoix();
  const progress = document.getElementById('quiz-progress-bar');
  if (progress) progress.style.width = '100%';
  quizContainer.classList.add('hidden');
  resultContainer.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  const total = activeQuestions.length;
  const correctPercent = Math.round((score / total) * 100);
  const incorrectPercent = 100 - correctPercent;

  const studentInfoEl = document.getElementById('student-info');
  const levelInfoEl = document.getElementById('selected-level-info');
  const scoreTextEl = document.getElementById('score-text');
  const levelTextEl = document.getElementById('level-text');

  if (studentInfoEl) studentInfoEl.innerHTML = `<strong>Apprenant :</strong> ${escapeHTML(studentName)}`;
  if (levelInfoEl) levelInfoEl.innerHTML = `<strong>Module / Objectif :</strong> ${escapeHTML(labelCourt(chosenTarget))}`;
  if (scoreTextEl) scoreTextEl.innerHTML = `<strong>Score global :</strong> ${score} / ${total}`;
  if (levelTextEl) {
    levelTextEl.innerHTML = `<strong>Résultat :</strong> ${
      correctPercent >= 70 ? 'Module Validé ✅' : 'Renforcement Recommandé ⚠️'
    }`;
  }

  // Graphique camembert
  const donutChart = document.getElementById('donut-chart');
  const donutCenter = document.getElementById('donut-center');
  const correctPercentEl = document.getElementById('correct-percent');
  const incorrectPercentEl = document.getElementById('incorrect-percent');

  if (donutChart) {
    donutChart.setAttribute('aria-label', `Réponses correctes : ${correctPercent} %, incorrectes ou omises : ${incorrectPercent} %`);
    animerDonut(correctPercent);
  } else {
    if (correctPercentEl) correctPercentEl.textContent = `${correctPercent}%`;
    if (incorrectPercentEl) incorrectPercentEl.textContent = `${incorrectPercent}%`;
    if (donutCenter) donutCenter.textContent = `${correctPercent}%`;
  }

  // Recommandations
  const hoursBox = document.getElementById('hours-recommendation');
  if (hoursBox) {
    let hoursHTML = `<h3>Préconisation du parcours de formation :</h3>`;
    if (correctPercent >= 80) {
      hoursHTML += `<p><strong>Excellent résultat !</strong> Compétence bien assimilée. Vous êtes prêt pour la suite de votre parcours.</p>`;
    } else if (correctPercent >= 70) {
      hoursHTML += `<p><strong>Module validé !</strong> Les bases sont acquises. Quelques révisions ciblées sur les questions manquées sont conseillées pour consolider vos acquis.</p>`;
    } else if (correctPercent >= 50) {
      hoursHTML += `<p>Niveau moyen sur ce domaine. Un module court de <strong>10 à 15 heures de renforcement</strong> est recommandé.</p>`;
    } else {
      hoursHTML += `<p>Plusieurs notions manquées ou ignorées. Un parcours renforcé de <strong>25 à 30 heures d'apprentissage ciblé</strong> est préconisé.</p>`;
    }
    hoursBox.innerHTML = hoursHTML;
  }

  // Détail des réponses
  const detailsContainer = document.getElementById('details-container');
  if (detailsContainer) {
    const nbOk = userAnswers.filter(a => a.isCorrect).length;
    const nbPasse = userAnswers.filter(a => a.isSkipped).length;
    const nbKo = userAnswers.length - nbOk - nbPasse;
    detailsContainer.innerHTML = `
      <div class="details-entete">
        <h3 class="card-title">Détail des ${total} réponses</h3>
        <div class="details-resume">
          <span class="puce-resume ok">✅ ${nbOk} juste${nbOk > 1 ? 's' : ''}</span>
          <span class="puce-resume ko">❌ ${nbKo} faute${nbKo > 1 ? 's' : ''}</span>
          ${nbPasse ? `<span class="puce-resume passe">⚪ ${nbPasse} passée${nbPasse > 1 ? 's' : ''}</span>` : ''}
        </div>
      </div>
      <div class="details-liste" id="details-liste" tabindex="0" aria-label="Liste des réponses (faites défiler)"></div>
      <div class="details-pied">
        <button type="button" class="btn-voir-plus hidden" id="details-voir-plus" aria-expanded="false" aria-controls="details-liste"></button>
      </div>`;
    const liste = document.getElementById('details-liste');
    userAnswers.forEach((ans, i) => {
      const item = document.createElement('div');
      if (ans.isSkipped) {
        item.classList.add('result-item', 'skipped');
        item.innerHTML = `
          <p><strong>Q${i + 1} :</strong> ${escapeHTML(ans.question)}</p>
          <p>Votre réponse : <em>⚪ Pas de réponse (Question passée)</em></p>
          <p>Bonne réponse : <strong>${escapeHTML(ans.correctAns)}</strong></p>
        `;
      } else if (ans.isCorrect) {
        item.classList.add('result-item', 'correct');
        item.innerHTML = `
          <p><strong>Q${i + 1} :</strong> ${escapeHTML(ans.question)}</p>
          <p>Votre réponse : <em>${escapeHTML(ans.userAns)}</em> ✅</p>
        `;
      } else {
        item.classList.add('result-item', 'incorrect');
        item.innerHTML = `
          <p><strong>Q${i + 1} :</strong> ${escapeHTML(ans.question)}</p>
          <p>Votre réponse : <em>${escapeHTML(ans.userAns)}</em> ❌</p>
          <p>Bonne réponse : <strong>${escapeHTML(ans.correctAns)}</strong></p>
        `;
      }
      if (voixDisponible) {
        const ecouter = document.createElement('button');
        ecouter.type = 'button';
        ecouter.className = 'speak-btn';
        ecouter.textContent = '🔊 Écouter la bonne phrase';
        ecouter.onclick = () => parler(phraseCorrigee(ans.question, ans.correctAns));
        item.appendChild(ecouter);
      }
      liste.appendChild(item);
    });
    preparerVoirPlus(liste, total);
  }

  // Sauvegarde globale vers BDD
  sauvegarderResultatBDD(studentName, score, total, chosenTarget, userAnswers);
}

// Détail des réponses : liste défilable + bouton « Afficher toutes les réponses »
function preparerVoirPlus(liste, total) {
  const bouton = document.getElementById('details-voir-plus');
  if (!liste || !bouton) return;
  const majTexte = () => {
    const ouvert = liste.classList.contains('ouverte');
    bouton.innerHTML = ouvert
      ? 'Réduire la liste <span aria-hidden="true">▴</span>'
      : `Afficher toutes les réponses (${total}) <span aria-hidden="true">▾</span>`;
    bouton.setAttribute('aria-expanded', String(ouvert));
  };
  // Ombre en bas tant qu'il reste des réponses à faire défiler
  const majFondu = () => {
    const reste = liste.scrollHeight - liste.clientHeight - liste.scrollTop;
    liste.classList.toggle('a-suite', !liste.classList.contains('ouverte') && reste > 4);
  };
  liste.classList.remove('ouverte');
  liste.scrollTop = 0;
  majTexte();
  liste.onscroll = majFondu;
  bouton.onclick = () => {
    const ouvert = liste.classList.toggle('ouverte');
    majTexte();
    majFondu();
    if (!ouvert) {
      liste.scrollTop = 0;
      document.getElementById('details-container')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  // Le bouton n'apparaît que si la liste dépasse la hauteur affichée
  requestAnimationFrame(() => {
    bouton.classList.toggle('hidden', liste.scrollHeight <= liste.clientHeight + 4);
    majFondu();
  });
}

// Bouton « Accueil » : demande confirmation si un test est en cours
function allerAccueil() {
  const quizEnCours = quizContainer && !quizContainer.classList.contains('hidden') && currentQuestionIndex > 0;
  if (quizEnCours && !confirm('Quitter le test en cours ? Vos réponses ne seront pas enregistrées.')) return;
  resetToHome();
}

// Navigation de retour
function resetToHome() {
  arreterVoix();
  quizContainer.classList.add('hidden');
  resultContainer.classList.add('hidden');

  if (studentName && studentName.trim() !== '') {
    levelSelectionContainer.classList.remove('hidden');
    afficherInterfaceUtilisateur(studentName); // Rafraîchit l'historique
  } else {
    levelSelectionContainer.classList.add('hidden');
    startContainer.classList.remove('hidden');
  }

  currentQuestionIndex = 0;
  score = 0;
  userAnswers = [];
  selectedOptionIndex = null;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}