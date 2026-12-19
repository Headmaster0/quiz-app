// ==========================================
// Espace formateur : consultation des résultats
// (nécessite common.js chargé avant)
// ==========================================

const SEUIL_VALIDE = 70; // % à partir duquel un module est considéré validé
let resultatsCourants = [];
let apprenantsCourants = [];
let vueCourante = 'resultats';
let ficheOuverte = null;

const $ = (id) => document.getElementById(id);

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function getCode() {
  try { return sessionStorage.getItem('admin_code') || ''; } catch (e) { return ''; }
}
function setCode(code) {
  try {
    if (code) sessionStorage.setItem('admin_code', code);
    else sessionStorage.removeItem('admin_code');
  } catch (e) {}
}

async function appelAdmin(chemin, methode = 'GET') {
  const response = await fetch(`${API_URL}${chemin}`, {
    method: methode,
    headers: { Authorization: `Bearer ${getCode()}` }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || `Erreur ${response.status}`);
    err.status = response.status;
    throw err;
  }
  return data;
}

function messageErreur(err) {
  if (err.status === 401) return "Code d'accès incorrect.";
  if (err.status === 503) return "L'espace formateur n'est pas encore activé sur le serveur (variable ADMIN_CODE manquante sur Render).";
  if (err.status === 500) return 'Le serveur ne parvient pas à lire la base de données. Vérifiez les variables DB_… sur Render.';
  if (err instanceof TypeError) return 'Serveur injoignable. Il se réveille peut-être (jusqu’à 1 minute sur Render) : réessayez.';
  return err.message || 'Erreur inattendue.';
}

// ---------- Connexion ----------
async function seConnecter(code) {
  setCode(code);
  await appelAdmin('/api/admin/verifier');
  $('login-section').classList.add('hidden');
  $('dashboard').classList.remove('hidden');
  await chargerResultats();
}

function seDeconnecter() {
  setCode('');
  resultatsCourants = [];
  apprenantsCourants = [];
  $('results-body').innerHTML = '';
  $('learners-body').innerHTML = '';
  afficherVue('resultats', false);
  $('dashboard').classList.add('hidden');
  $('login-section').classList.remove('hidden');
  $('admin-code').value = '';
  $('admin-code').focus();
}

// ---------- Chargement ----------
async function chargerResultats() {
  const params = new URLSearchParams();
  const nom = $('filter-name').value.trim();
  const module = $('filter-module').value;
  const jours = $('filter-period').value;
  if (nom) params.set('q', nom);
  if (module) params.set('module', module);
  if (jours && jours !== '0') params.set('jours', jours);

  $('dash-message').textContent = 'Chargement…';
  try {
    const data = await appelAdmin(`/api/admin/resultats?${params.toString()}`);
    resultatsCourants = Array.isArray(data.resultats) ? data.resultats : [];
    afficherStats(resultatsCourants);
    afficherTableau(resultatsCourants);
    $('dash-message').textContent = resultatsCourants.length
      ? ''
      : 'Aucun résultat pour ces filtres.';
  } catch (err) {
    if (err.status === 401) { seDeconnecter(); $('login-error').textContent = "Session expirée : entrez à nouveau le code."; return; }
    $('dash-message').textContent = '⚠️ ' + messageErreur(err);
  }
}

function pourcentage(r) {
  return r.total ? Math.round((r.score / r.total) * 100) : 0;
}

function afficherStats(liste) {
  const nb = liste.length;
  // Un apprenant = un code (les anciens résultats sans code sont comptés par nom)
  const apprenants = new Set(liste.map(r => r.code || String(r.nom || '').trim().toLowerCase())).size;
  const moyenne = nb ? Math.round(liste.reduce((s, r) => s + pourcentage(r), 0) / nb) : null;
  const valides = liste.filter(r => pourcentage(r) >= SEUIL_VALIDE).length;
  $('stat-tests').textContent = nb;
  $('stat-learners').textContent = apprenants;
  $('stat-avg').textContent = moyenne === null ? '–' : `${moyenne} %`;
  $('stat-pass').textContent = nb ? `${Math.round((valides / nb) * 100)} %` : '–';
}

function formatDate(iso) {
  if (!iso) return '–';
  const d = new Date(iso);
  if (isNaN(d)) return esc(iso);
  return d.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function badgeResultat(pct) {
  return pct >= SEUIL_VALIDE
    ? '<span class="status status-ok">✅ Validé</span>'
    : '<span class="status status-warn">⚠️ À renforcer</span>';
}

function afficherTableau(liste) {
  const body = $('results-body');
  body.innerHTML = '';
  liste.forEach((r, i) => {
    const pct = pourcentage(r);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="Date">${formatDate(r.date)}</td>
      <td data-label="Apprenant">${r.code && r.prenom
        ? `<button type="button" class="link-btn" data-fiche-index="${i}" title="Voir la fiche de l'apprenant">${esc(r.prenom)} ${esc(String(r.nom_famille || '').toUpperCase())}</button><small class="code-apprenant">${esc(r.code)}</small>`
        : `<button type="button" class="link-btn" data-filter-name="${esc(r.code || r.nom)}" title="Voir tous les tests de cet apprenant">${esc(r.nom)}</button>${r.code ? `<small class="code-apprenant">${esc(r.code)}</small>` : ''}`}</td>
      <td data-label="Module">${esc(labelCourt(r.module))}</td>
      <td data-label="Score" class="num"><strong>${esc(r.score)}</strong> / ${esc(r.total)} <span class="pct">(${pct} %)</span></td>
      <td data-label="Résultat">${badgeResultat(pct)}</td>
      <td class="row-action"><button type="button" class="btn-secondary detail-btn" data-index="${i}">Voir les réponses</button></td>
    `;
    body.appendChild(tr);
  });
}

// ---------- Fiches apprenants ----------
function formatJour(iso) {
  if (!iso) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(iso);
}

function age(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
  if (!m) return null;
  const auj = new Date();
  let a = auj.getFullYear() - Number(m[1]);
  if (auj.getMonth() + 1 < Number(m[2]) || (auj.getMonth() + 1 === Number(m[2]) && auj.getDate() < Number(m[3]))) a--;
  return a;
}

function drapeau(pays) {
  return /^[A-Z]{2}$/.test(pays || '') ? String.fromCodePoint(...[...pays].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)) : '';
}
function lienTel(tel, pays) {
  if (!tel) return '';
  let texte = String(tel);
  try {
    const lu = window.Telephone && window.Telephone.parsePhoneNumberFromString(texte, pays || undefined);
    if (lu) texte = lu.formatInternational();
  } catch (e) {}
  const num = String(tel).replace(/[^\d+]/g, '');
  const flag = drapeau(pays);
  return `<a href="tel:${esc(num)}">${flag ? flag + ' ' : ''}${esc(texte)}</a>`;
}
function lienMail(mail, verifie, methode) {
  if (!mail) return '';
  const badge = verifie
    ? ` <span class="badge-verif" title="Adresse vérifiée ${methode === 'google' ? 'avec Google' : 'par code e-mail'}">✅ vérifié${methode === 'google' ? ' (Google)' : ''}</span>`
    : ' <span class="badge-nonverif" title="Adresse non vérifiée">non vérifié</span>';
  return `<a href="mailto:${esc(mail)}">${esc(mail)}</a>${badge}`;
}

function afficherVue(vue, charger = true) {
  vueCourante = vue;
  const res = vue === 'resultats';
  $('view-resultats').classList.toggle('hidden', !res);
  $('view-apprenants').classList.toggle('hidden', res);
  [['tab-resultats', res], ['tab-apprenants', !res]].forEach(([id, actif]) => {
    $(id).classList.toggle('active', actif);
    $(id).setAttribute('aria-selected', String(actif));
  });
  $('export-btn').textContent = res ? '⬇️ Exporter les résultats (Excel)' : '⬇️ Exporter les fiches (Excel)';
  if (charger) (res ? chargerResultats : chargerApprenants)();
}

async function chargerApprenants() {
  const params = new URLSearchParams();
  const q = $('filter-learner').value.trim();
  if (q) params.set('q', q);
  $('learners-message').textContent = 'Chargement…';
  try {
    const data = await appelAdmin(`/api/admin/apprenants?${params.toString()}`);
    apprenantsCourants = Array.isArray(data.apprenants) ? data.apprenants : [];
    afficherApprenants(apprenantsCourants);
    $('stat-inscrits').textContent = apprenantsCourants.length;
    $('learners-message').textContent = apprenantsCourants.length ? '' : 'Aucun apprenant trouvé.';
  } catch (err) {
    if (err.status === 401) { seDeconnecter(); $('login-error').textContent = "Session expirée : entrez à nouveau le code."; return; }
    $('learners-message').textContent = '⚠️ ' + messageErreur(err);
  }
}

function afficherApprenants(liste) {
  const body = $('learners-body');
  body.innerHTML = '';
  liste.forEach((a, i) => {
    const ageTxt = age(a.naissance);
    const contact = [lienTel(a.telephone, a.telephone_pays), lienMail(a.email, a.email_verifie, a.email_methode)].filter(Boolean).join('<br>') || '<span class="muted">–</span>';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="Apprenant"><button type="button" class="link-btn" data-learner-index="${i}" title="Voir la fiche">${esc(a.prenom)} ${esc(String(a.nom || '').toUpperCase())}</button><small class="code-apprenant">${esc(a.code)}</small></td>
      <td data-label="Naissance">${esc(formatJour(a.naissance))}${ageTxt !== null ? ` <span class="pct">(${ageTxt} ans)</span>` : ''}</td>
      <td data-label="Contact" class="contact-cell">${contact}</td>
      <td data-label="Inscrit le">${esc(formatJour(a.inscription))}</td>
      <td data-label="Tests" class="num"><strong>${esc(a.nb_tests)}</strong></td>
      <td data-label="Moyenne" class="num">${a.moyenne === null || a.moyenne === undefined ? '–' : `${esc(a.moyenne)} %`}</td>
      <td class="row-action"><button type="button" class="btn-secondary" data-learner-index="${i}">Voir la fiche</button></td>
    `;
    body.appendChild(tr);
  });
}

function ouvrirFiche(f) {
  ficheOuverte = f;
  $('fiche-title').textContent = `${f.prenom || ''} ${String(f.nom || '').toUpperCase()}`.trim() || 'Fiche apprenant';
  const ageTxt = age(f.naissance);
  const lignes = [
    ['🔑 Code apprenant', `<strong class="code-fort">${esc(f.code)}</strong>`],
    ['Prénom', esc(f.prenom)],
    ['Nom', esc(String(f.nom || '').toUpperCase())],
    ['Date de naissance', f.naissance ? `${esc(formatJour(f.naissance))}${ageTxt !== null ? ` (${ageTxt} ans)` : ''}` : '–'],
    ['Téléphone', lienTel(f.telephone, f.telephone_pays) || '–'],
    ['E-mail', lienMail(f.email, f.email_verifie, f.email_methode) || '–'],
  ];
  if (f.inscription) lignes.push(['Inscrit le', esc(formatJour(f.inscription))]);
  if (f.nb_tests !== undefined) lignes.push(['Tests passés', esc(f.nb_tests)]);
  if (f.moyenne !== undefined) lignes.push(['Score moyen', f.moyenne === null ? '–' : `${esc(f.moyenne)} %`]);
  if (f.dernier_test) lignes.push(['Dernier test', formatDate(f.dernier_test)]);
  $('fiche-content').innerHTML = lignes.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  fermerConfirmSuppression();
  $('fiche-suppr-btn').classList.toggle('hidden', !f.code);
  const dlg = $('fiche-dialog');
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
}

// --- Suppression d'une fiche (avec confirmation) ---
function fermerConfirmSuppression() {
  $('fiche-suppr-confirm').classList.add('hidden');
  $('fiche-suppr-erreur').textContent = '';
  $('fiche-suppr-ok').disabled = false;
  $('fiche-suppr-ok').textContent = 'Oui, supprimer définitivement';
}

async function supprimerFiche() {
  if (!ficheOuverte || !ficheOuverte.code) return;
  const bouton = $('fiche-suppr-ok');
  bouton.disabled = true;
  bouton.textContent = 'Suppression…';
  $('fiche-suppr-erreur').textContent = '';
  try {
    const code = ficheOuverte.code;
    await appelAdmin(`/api/admin/apprenants/${encodeURIComponent(code)}`, 'DELETE');
    $('fiche-dialog').close();
    ficheOuverte = null;
    // Mise à jour sur place des deux listes, sans tout recharger depuis le serveur
    apprenantsCourants = apprenantsCourants.filter(a => a.code !== code);
    resultatsCourants = resultatsCourants.filter(r => r.code !== code);
    afficherApprenants(apprenantsCourants);
    $('stat-inscrits').textContent = apprenantsCourants.length;
    if (!apprenantsCourants.length) $('learners-message').textContent = 'Aucun apprenant trouvé.';
    afficherStats(resultatsCourants);
    afficherTableau(resultatsCourants);
  } catch (err) {
    if (err.status === 401) { $('fiche-dialog').close(); seDeconnecter(); $('login-error').textContent = "Session expirée : entrez à nouveau le code."; return; }
    $('fiche-suppr-erreur').textContent = err.status === 500
      ? 'Le serveur n’a pas pu supprimer la fiche. Réessayez dans un instant.'
      : messageErreur(err);
    bouton.disabled = false;
    bouton.textContent = 'Oui, supprimer définitivement';
  }
}

function voirTestsDe(code) {
  $('fiche-dialog').close();
  $('filter-name').value = code;
  $('filter-module').value = '';
  $('filter-period').value = '0';
  afficherVue('resultats');
}

// ---------- Détail ----------
function ouvrirDetail(r) {
  const pct = pourcentage(r);
  $('detail-title').textContent = `${r.nom} — ${labelCourt(r.module)}`;
  $('detail-summary').innerHTML = `${formatDate(r.date)} · Score <strong>${esc(r.score)} / ${esc(r.total)}</strong> (${pct} %) · ${badgeResultat(pct)}`;
  const list = $('detail-list');
  list.innerHTML = '';
  if (!r.reponses || !r.reponses.length) {
    list.innerHTML = '<p class="no-history">Le détail des réponses n’a pas été enregistré pour ce test.</p>';
  }
  (r.reponses || []).forEach((a, i) => {
    const etat = a.isSkipped ? 'skipped' : (a.isCorrect ? 'correct' : 'incorrect');
    const icone = a.isSkipped ? '⚪' : (a.isCorrect ? '✅' : '❌');
    const item = document.createElement('div');
    item.className = `result-item ${etat}`;
    item.innerHTML = `
      <p><strong>Q${i + 1} :</strong> ${esc(a.question)}</p>
      <p>${icone} Réponse : <em>${esc(a.isSkipped ? 'Pas de réponse' : a.userAns)}</em></p>
      ${a.isCorrect ? '' : `<p>Bonne réponse : <strong>${esc(a.correctAns)}</strong></p>`}
    `;
    list.appendChild(item);
  });
  const dlg = $('detail-dialog');
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
}

// ---------- Export CSV (ouvrable dans Excel) ----------
function celluleCsv(v) {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = "'" + s; // évite l'exécution de formules dans Excel
  return `"${s.replace(/"/g, '""')}"`;
}

function exporterCsv() {
  if (!resultatsCourants.length) return;
  const lignes = [['Date', 'Apprenant', 'Code apprenant', 'Prénom', 'Nom', 'Date de naissance', 'Module', 'Score', 'Total', 'Pourcentage', 'Résultat']];
  resultatsCourants.forEach(r => {
    const pct = pourcentage(r);
    const d = new Date(r.date);
    lignes.push([
      isNaN(d) ? r.date : d.toLocaleString('fr-FR'),
      r.nom, r.code || '', r.prenom || '', r.nom_famille || '', formatJour(r.naissance),
      labelCourt(r.module), r.score, r.total, `${pct} %`,
      pct >= SEUIL_VALIDE ? 'Validé' : 'À renforcer'
    ]);
  });
  telechargerCsv(lignes, 'resultats-apprenants');
}

function exporterApprenantsCsv() {
  if (!apprenantsCourants.length) return;
  const lignes = [['Code apprenant', 'Prénom', 'Nom', 'Date de naissance', 'Âge', 'Téléphone', 'Pays du téléphone', 'E-mail', 'E-mail vérifié', 'Inscrit le', 'Nombre de tests', 'Moyenne (%)', 'Dernier test']];
  apprenantsCourants.forEach(a => {
    lignes.push([a.code, a.prenom, a.nom, formatJour(a.naissance), age(a.naissance) ?? '',
      a.telephone || '', a.telephone_pays || '', a.email || '',
      a.email ? (a.email_verifie ? (a.email_methode === 'google' ? 'Oui (Google)' : 'Oui (code e-mail)') : 'Non') : '',
      formatJour(a.inscription), a.nb_tests,
      a.moyenne ?? '', a.dernier_test ? formatJour(a.dernier_test) : '']);
  });
  telechargerCsv(lignes, 'fiches-apprenants');
}

function telechargerCsv(lignes, prefixe) {
  const csv = '﻿' + lignes.map(l => l.map(celluleCsv).join(';')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${prefixe}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- Initialisation ----------
document.addEventListener('DOMContentLoaded', () => {
  // Liste des modules dans le filtre
  const select = $('filter-module');
  Object.entries(MODULE_LABELS).forEach(([code, label]) => {
    const opt = document.createElement('option');
    opt.value = code;
    opt.textContent = label;
    select.appendChild(opt);
  });

  $('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = $('admin-code').value.trim();
    if (!code) return;
    $('login-error').textContent = '';
    $('login-btn').disabled = true;
    $('login-btn').textContent = 'Connexion…';
    try {
      await seConnecter(code);
    } catch (err) {
      setCode('');
      $('login-error').textContent = messageErreur(err);
    } finally {
      $('login-btn').disabled = false;
      $('login-btn').textContent = 'Se connecter';
    }
  });

  $('logout-btn').addEventListener('click', seDeconnecter);
  $('refresh-btn').addEventListener('click', () => (vueCourante === 'resultats' ? chargerResultats : chargerApprenants)());
  $('export-btn').addEventListener('click', () => (vueCourante === 'resultats' ? exporterCsv : exporterApprenantsCsv)());
  $('tab-resultats').addEventListener('click', () => afficherVue('resultats'));
  $('tab-apprenants').addEventListener('click', () => afficherVue('apprenants'));
  let attenteFiche;
  $('filter-learner').addEventListener('input', () => {
    clearTimeout(attenteFiche);
    attenteFiche = setTimeout(chargerApprenants, 350);
  });
  $('learners-body').addEventListener('click', (e) => {
    const b = e.target.closest('[data-learner-index]');
    if (b) ouvrirFiche(apprenantsCourants[Number(b.dataset.learnerIndex)]);
  });
  $('fiche-close').addEventListener('click', () => $('fiche-dialog').close());
  $('fiche-dialog').addEventListener('click', (e) => {
    if (e.target === $('fiche-dialog')) $('fiche-dialog').close();
  });
  $('fiche-tests-btn').addEventListener('click', () => { if (ficheOuverte) voirTestsDe(ficheOuverte.code); });
  $('fiche-suppr-btn').addEventListener('click', () => {
    $('fiche-suppr-confirm').classList.remove('hidden');
    $('fiche-suppr-annuler').focus();
  });
  $('fiche-suppr-annuler').addEventListener('click', fermerConfirmSuppression);
  $('fiche-suppr-ok').addEventListener('click', supprimerFiche);
  $('filter-module').addEventListener('change', chargerResultats);
  $('filter-period').addEventListener('change', chargerResultats);

  let attente;
  $('filter-name').addEventListener('input', () => {
    clearTimeout(attente);
    attente = setTimeout(chargerResultats, 350);
  });

  $('results-body').addEventListener('click', (e) => {
    const detail = e.target.closest('.detail-btn');
    if (detail) { ouvrirDetail(resultatsCourants[Number(detail.dataset.index)]); return; }
    const fiche = e.target.closest('[data-fiche-index]');
    if (fiche) {
      const r = resultatsCourants[Number(fiche.dataset.ficheIndex)];
      ouvrirFiche({ code: r.code, prenom: r.prenom, nom: r.nom_famille, naissance: r.naissance, telephone: r.telephone,
        telephone_pays: r.telephone_pays, email: r.email, email_verifie: r.email_verifie, email_methode: r.email_methode });
      return;
    }
    const nom = e.target.closest('[data-filter-name]');
    if (nom) { $('filter-name').value = nom.dataset.filterName; $('filter-period').value = '0'; chargerResultats(); }
  });

  $('detail-close').addEventListener('click', () => $('detail-dialog').close());
  $('detail-dialog').addEventListener('click', (e) => {
    if (e.target === $('detail-dialog')) $('detail-dialog').close(); // clic en dehors
  });

  // Session déjà ouverte dans cet onglet ?
  if (getCode()) {
    seConnecter(getCode()).catch(() => seDeconnecter());
  } else {
    $('admin-code').focus();
  }
});
