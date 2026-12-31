import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import threading
import time
from datetime import date, datetime, timedelta

from flask import Flask, request, jsonify
from markupsafe import escape
from flask_cors import CORS
import mysql.connector

# Bibliotheques facultatives : si l'une manque, la fonction correspondante est
# simplement desactivee (le reste du site continue de marcher).
try:
    import phonenumbers
except ImportError:  # pragma: no cover
    phonenumbers = None
try:
    import requests
except ImportError:  # pragma: no cover
    requests = None
try:
    from google.oauth2 import id_token as google_id_token
    from google.auth.transport import requests as google_requests
except ImportError:  # pragma: no cover
    google_id_token = None
    google_requests = None

app = Flask(__name__)

# --- CORS : seul le site Vercel (et le local pour les tests) peut appeler l'API ---
ALLOWED_ORIGINS = os.environ.get(
    "ALLOWED_ORIGINS",
    "https://quiz-app-beta-mauve.vercel.app,http://localhost:5500,http://127.0.0.1:5500",
).split(",")
CORS(app, origins=[o.strip() for o in ALLOWED_ORIGINS if o.strip()])

# --- Identifiants MySQL : JAMAIS dans le code, toujours en variables d'environnement ---
# A definir dans le panneau Alwaysdata (Environnement > Variables) ou dans un fichier .env non versionne.
db_config = {
    "host": os.environ.get("DB_HOST"),
    "user": os.environ.get("DB_USER"),
    "password": os.environ.get("DB_PASSWORD"),
    "database": os.environ.get("DB_NAME"),
}

MAX_NOM = 100
MAX_NIVEAU = 50
MAX_REPONSES = 100
MAX_TEXTE_REPONSE = 1000

# Taille maximale d'une requete (evite qu'on envoie des megaoctets de texte)
app.config["MAX_CONTENT_LENGTH"] = 256 * 1024

# Seuls les modules proposes sur le site sont acceptes
MODULES_VALIDES = {
    "GRAMMAR", "READING", "CIVIC_SKILL", "CSP", "CR", "NAT",
    "A1", "A2", "B1", "B2", "ALL",
}
CARACTERES_INTERDITS_NOM = set("<>")

# Code apprenant unique (ex : AB2C-D3EF), cree par le site au premier test.
# Il sert a separer les homonymes : l'historique est cherche par code, pas par nom.
# Alphabet sans I, O, 0 et 1 pour eviter les confusions a la lecture.
CODE_APPRENANT_RE = re.compile(r"^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$")


def normaliser_code(valeur):
    """Renvoie le code en majuscules s'il est au bon format, sinon None."""
    if not isinstance(valeur, str):
        return None
    code = valeur.strip().upper()
    return code if CODE_APPRENANT_RE.match(code) else None


# --- Fiche apprenant (table « apprenants ») ---
CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
MAX_PRENOM = 49
MAX_NOM_FAMILLE = 49  # prenom + espace + nom <= 100 caracteres (= MAX_NOM)
MAX_EMAIL = 120
TELEPHONE_RE = re.compile(r"^\+?[0-9 .()\-]{6,20}$")
EMAIL_RE = re.compile(r"^[^@\s<>\"']+@[^@\s<>\"']+\.[^@\s<>\"']+$")


def generer_code():
    """Code tire au hasard de facon sure (module secrets), ex : AB2C-D3EF."""
    brut = "".join(secrets.choice(CODE_ALPHABET) for _ in range(8))
    return f"{brut[:4]}-{brut[4:]}"


def texte_valide(valeur, maximum):
    """Prenom / nom : texte non vide, sans balises, avec au moins une lettre."""
    if not isinstance(valeur, str):
        return None
    texte = " ".join(valeur.split())
    if not texte or len(texte) > maximum:
        return None
    if any(c in CARACTERES_INTERDITS_NOM or ord(c) < 32 for c in texte):
        return None
    if not any(c.isalpha() for c in texte):
        return None
    return texte


def date_naissance_valide(valeur):
    if not isinstance(valeur, str):
        return None
    try:
        jour = datetime.strptime(valeur.strip(), "%Y-%m-%d").date()
    except ValueError:
        return None
    if jour < date(1900, 1, 1) or jour > date.today():
        return None
    return jour


def est_entier(valeur):
    # En Python, True/False sont aussi des int : on les refuse explicitement
    return isinstance(valeur, int) and not isinstance(valeur, bool)


def reponses_valides(reponses):
    if reponses is None:
        return True
    if not isinstance(reponses, list) or len(reponses) > MAX_REPONSES:
        return False
    for item in reponses:
        if not isinstance(item, dict):
            return False
        for cle in ("question", "userAns", "correctAns"):
            val = item.get(cle)
            if val is not None and (not isinstance(val, str) or len(val) > MAX_TEXTE_REPONSE):
                return False
        for cle in ("isCorrect", "isSkipped"):
            val = item.get(cle)
            if val is not None and not isinstance(val, bool):
                return False
    return True

# Code d'acces a l'interface admin (admin.html) : variable d'environnement ADMIN_CODE
ADMIN_CODE = os.environ.get("ADMIN_CODE", "")

# --- Verification de l'adresse e-mail (Google ou code a 6 chiffres) ---
# Tout est DESACTIVE tant que les variables ne sont pas remplies sur Render.
GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "").strip()
BREVO_API_KEY = os.environ.get("BREVO_API_KEY", "").strip()
BREVO_EXPEDITEUR = os.environ.get("BREVO_EXPEDITEUR", "").strip().lower()
BREVO_NOM_EXPEDITEUR = os.environ.get("BREVO_NOM_EXPEDITEUR", "SIDJI Formation").strip()[:60]
EMAILS_MAX_PAR_JOUR = 250  # l'offre gratuite de Brevo autorise 300 e-mails par jour

# Cle secrete servant a signer les « preuves » de verification.
# VERIF_SECRET si elle existe, sinon derivee des secrets deja presents sur Render.
_graine = os.environ.get("VERIF_SECRET", "") or (ADMIN_CODE + "|" + (os.environ.get("DB_PASSWORD") or ""))
SECRET_PRET = len(_graine) >= 16
_SECRET_VERIF = hashlib.sha256(("quiz-verif|" + _graine).encode()).digest()
DUREE_PREUVE = 30 * 60  # une adresse verifiee reste valable 30 minutes pour finir l'inscription

GOOGLE_ACTIF = bool(GOOGLE_CLIENT_ID and google_id_token and requests and SECRET_PRET)
EMAIL_ACTIF = bool(BREVO_API_KEY and BREVO_EXPEDITEUR and requests and SECRET_PRET)
_google_transport = google_requests.Request() if GOOGLE_ACTIF else None
CODE_VERIF_RE = re.compile(r"^\d{6}$")


def creer_preuve(email, methode):
    """Jeton signe qui dit : cette adresse a ete verifiee, par telle methode, jusqu'a telle heure."""
    charge = json.dumps({"e": email, "m": methode, "x": int(time.time()) + DUREE_PREUVE},
                        separators=(",", ":")).encode()
    corps = base64.urlsafe_b64encode(charge).decode().rstrip("=")
    signature = hmac.new(_SECRET_VERIF, corps.encode(), hashlib.sha256).hexdigest()
    return f"{corps}.{signature}"


def lire_preuve(jeton):
    """Renvoie {"e": email, "m": methode} si le jeton est authentique et pas expire, sinon None."""
    if not SECRET_PRET or not isinstance(jeton, str) or len(jeton) > 600 or jeton.count(".") != 1:
        return None
    corps, signature = jeton.split(".")
    attendu = hmac.new(_SECRET_VERIF, corps.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(signature, attendu):
        return None
    try:
        charge = json.loads(base64.urlsafe_b64decode(corps + "=" * (-len(corps) % 4)))
    except (ValueError, TypeError):
        return None
    if not isinstance(charge, dict) or not isinstance(charge.get("x"), int) or charge["x"] < time.time():
        return None
    if not isinstance(charge.get("e"), str) or charge.get("m") not in ("google", "code"):
        return None
    return charge


def hash_code(email, code):
    return hmac.new(_SECRET_VERIF, f"{email}|{code}".encode(), hashlib.sha256).hexdigest()


def email_valide(valeur):
    if not isinstance(valeur, str):
        return None
    email = valeur.strip().lower()
    if not email or len(email) > MAX_EMAIL or not EMAIL_RE.match(email):
        return None
    return email


def adresse_ip():
    # Render place l'adresse du visiteur en premier dans X-Forwarded-For
    ip = (request.headers.get("X-Forwarded-For") or request.remote_addr or "").split(",")[0].strip()
    return ip[:45] or None


MESSAGES_TELEPHONE = {
    "trop_court": "Numéro de téléphone trop court pour ce pays",
    "trop_long": "Numéro de téléphone trop long pour ce pays",
    "invalide": "Numéro de téléphone invalide pour ce pays",
    "pays": "Indicatif de pays inconnu",
}


def telephone_valide(numero, pays):
    """Verifie le numero selon le pays choisi.
    Renvoie (numero au format international +33..., code pays) ou (None, cle d'erreur)."""
    if not isinstance(numero, str) or not isinstance(pays, str):
        return None, "invalide"
    numero = numero.strip()
    pays = pays.strip().upper()
    # Chiffres, espaces, points, tirets, parentheses et « + » au debut uniquement : pas de lettres
    if not numero or len(numero) > 30 or not re.fullmatch(r"\+?[0-9 .()\-]+", numero):
        return None, "invalide"
    if phonenumbers is None:
        # Secours si la bibliotheque manque : controle simple du format
        return (numero, pays or None) if sum(c.isdigit() for c in numero) >= 6 else (None, "trop_court")
    if pays not in phonenumbers.SUPPORTED_REGIONS:
        return None, "pays"
    try:
        lu = phonenumbers.parse(numero, pays)
    except phonenumbers.NumberParseException:
        return None, "invalide"
    raison = phonenumbers.is_possible_number_with_reason(lu)
    if raison == phonenumbers.ValidationResult.TOO_SHORT:
        return None, "trop_court"
    if raison == phonenumbers.ValidationResult.TOO_LONG:
        return None, "trop_long"
    if not phonenumbers.is_valid_number_for_region(lu, pays):
        return None, "invalide"
    return phonenumbers.format_number(lu, phonenumbers.PhoneNumberFormat.E164), pays


def get_connection():
    missing = [k for k, v in db_config.items() if not v]
    if missing:
        raise RuntimeError(f"Variables d'environnement manquantes : {', '.join(missing)}")
    conn = mysql.connector.connect(**db_config)
    preparer_base(conn)
    return conn


# --- Preparation automatique de la base (une seule fois au demarrage) ---
# Cree la table « apprenants » et la colonne « code_apprenant » si elles manquent.
# Rien n'est jamais supprime. Si les droits MySQL ne le permettent pas, on le note
# dans les logs Render et on reessaie au plus une fois par minute.
SQL_TABLE_APPRENANTS = """
    CREATE TABLE IF NOT EXISTS apprenants (
        code_apprenant CHAR(9) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
        prenom VARCHAR(49) NOT NULL,
        nom VARCHAR(49) NOT NULL,
        date_naissance DATE NOT NULL,
        telephone VARCHAR(20) NULL,
        telephone_pays CHAR(2) NULL,
        email VARCHAR(120) NULL,
        email_verifie TINYINT(1) NOT NULL DEFAULT 0,
        email_methode VARCHAR(10) NULL,
        date_inscription DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (code_apprenant),
        KEY idx_apprenants_nom (nom),
        KEY idx_apprenants_email (email)
    ) DEFAULT CHARSET=utf8mb4
"""
SQL_TABLE_VERIFICATIONS = """
    CREATE TABLE IF NOT EXISTS verifications_email (
        id INT NOT NULL AUTO_INCREMENT,
        email VARCHAR(120) NOT NULL,
        code_hash CHAR(64) NOT NULL,
        ip VARCHAR(45) NULL,
        tentatives TINYINT NOT NULL DEFAULT 0,
        utilise TINYINT(1) NOT NULL DEFAULT 0,
        cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        expire_le DATETIME NOT NULL,
        PRIMARY KEY (id),
        KEY idx_verif_email (email),
        KEY idx_verif_date (cree_le)
    ) DEFAULT CHARSET=utf8mb4
"""
SQL_TABLE_OUBLI = """
    CREATE TABLE IF NOT EXISTS tentatives_oubli (
        id INT NOT NULL AUTO_INCREMENT,
        cible VARCHAR(120) NOT NULL,
        ip VARCHAR(45) NULL,
        reussi TINYINT(1) NOT NULL DEFAULT 0,
        cree_le DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_oubli_cible (cible),
        KEY idx_oubli_ip (ip),
        KEY idx_oubli_date (cree_le)
    ) DEFAULT CHARSET=utf8mb4
"""
# Colonnes ajoutees apres coup a la table apprenants (si elle existait deja)
COLONNES_AJOUTEES = [
    ("telephone_pays", "ADD COLUMN telephone_pays CHAR(2) NULL AFTER telephone"),
    ("email_verifie", "ADD COLUMN email_verifie TINYINT(1) NOT NULL DEFAULT 0 AFTER email"),
    ("email_methode", "ADD COLUMN email_methode VARCHAR(10) NULL AFTER email_verifie"),
]


def table_existe(cursor, table):
    cursor.execute(
        "SELECT 1 FROM information_schema.TABLES "
        "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = %s",
        (table,),
    )
    return cursor.fetchone() is not None


def colonne_existe(cursor, table, colonne):
    cursor.execute(
        "SELECT 1 FROM information_schema.COLUMNS "
        "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = %s AND COLUMN_NAME = %s",
        (table, colonne),
    )
    return cursor.fetchone() is not None


def index_existe(cursor, table, index):
    cursor.execute(
        "SELECT 1 FROM information_schema.STATISTICS "
        "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = %s AND INDEX_NAME = %s",
        (table, index),
    )
    return cursor.fetchone() is not None
_base_prete = False
_dernier_essai = 0.0
_verrou_base = threading.Lock()


def preparer_base(conn):
    global _base_prete, _dernier_essai
    if _base_prete:
        return True
    with _verrou_base:
        if _base_prete or time.time() - _dernier_essai < 60:
            return _base_prete
        _dernier_essai = time.time()
        try:
            cursor = conn.cursor(buffered=True)
            # On ne cree une table que si elle manque : une fois les tables creees,
            # le serveur n'a plus besoin du droit MySQL CREATE (il peut etre retire).
            for table, sql in (("apprenants", SQL_TABLE_APPRENANTS),
                               ("verifications_email", SQL_TABLE_VERIFICATIONS),
                               ("tentatives_oubli", SQL_TABLE_OUBLI)):
                if not table_existe(cursor, table):
                    cursor.execute(sql)
            for colonne, ordre in COLONNES_AJOUTEES:
                if not colonne_existe(cursor, "apprenants", colonne):
                    cursor.execute(f"ALTER TABLE apprenants {ordre}")
            if not index_existe(cursor, "apprenants", "idx_apprenants_email"):
                cursor.execute("ALTER TABLE apprenants ADD INDEX idx_apprenants_email (email)")
            cursor.execute(
                "SELECT CHARACTER_SET_NAME FROM information_schema.COLUMNS "
                "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resultats_apprenants' "
                "AND COLUMN_NAME = 'code_apprenant'"
            )
            ligne = cursor.fetchone()
            if ligne is None:
                cursor.execute(
                    "ALTER TABLE resultats_apprenants "
                    "ADD COLUMN code_apprenant CHAR(9) CHARACTER SET ascii COLLATE ascii_general_ci NULL "
                    "AFTER nom_apprenant, ADD INDEX idx_code_apprenant (code_apprenant)"
                )
            else:
                jeu = ligne[0].decode() if isinstance(ligne[0], (bytes, bytearray)) else ligne[0]
                if jeu != "ascii":
                    # meme encodage que la table apprenants, pour pouvoir les relier
                    cursor.execute(
                        "ALTER TABLE resultats_apprenants MODIFY code_apprenant "
                        "CHAR(9) CHARACTER SET ascii COLLATE ascii_general_ci NULL"
                    )
            conn.commit()
            cursor.close()
            _base_prete = True
        except Exception as e:
            app.logger.error("Preparation de la base impossible : %s", e)
        return _base_prete


@app.route("/api/health", methods=["GET"])
def health():
    """Permet de verifier rapidement que l'API repond (ouvrir l'URL dans le navigateur)."""
    return jsonify({"status": "ok"}), 200


@app.route("/api/sauvegarder", methods=["POST"])
def sauvegarder():
    data = request.get_json(silent=True) or {}

    nom = str(data.get("nom") or "").strip()
    niveau = str(data.get("niveau") or "").strip()
    score = data.get("score")
    total = data.get("total")
    reponses = data.get("reponses")
    code_brut = data.get("code")

    # Validation minimale des donnees recues
    if (not nom or len(nom) > MAX_NOM
            or any(c in CARACTERES_INTERDITS_NOM or ord(c) < 32 for c in nom)):
        return jsonify({"error": "Nom invalide"}), 400
    if niveau not in MODULES_VALIDES:
        return jsonify({"error": "Niveau invalide"}), 400
    if not est_entier(score) or not est_entier(total) or not (0 <= score <= total <= 100):
        return jsonify({"error": "Score invalide"}), 400
    if not reponses_valides(reponses):
        return jsonify({"error": "Réponses invalides"}), 400
    # Code apprenant obligatoire (verifie plus bas) ; s'il est envoye il doit etre valide
    code = None
    if code_brut not in (None, ""):
        code = normaliser_code(code_brut)
        if code is None:
            return jsonify({"error": "Code apprenant invalide"}), 400

    reponses_json = json.dumps(reponses, ensure_ascii=False) if reponses is not None else None

    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(buffered=True)
        # Le code apprenant est toujours obligatoire, meme si la preparation de la base a echoue :
        # sinon n'importe qui pourrait enregistrer un resultat sous un nom choisi librement.
        if code is None:
            cursor.close()
            return jsonify({"error": "Code apprenant manquant"}), 400
        # Le nom enregistre est celui de la fiche apprenant (pas celui envoye par le navigateur)
        cursor.execute("SELECT prenom, nom FROM apprenants WHERE code_apprenant = %s", (code,))
        fiche = cursor.fetchone()
        if fiche is None:
            cursor.close()
            return jsonify({"error": "Code apprenant inconnu"}), 400
        nom = f"{fiche[0]} {fiche[1]}"[:MAX_NOM]
        cursor.execute(
            "INSERT INTO resultats_apprenants "
            "(nom_apprenant, code_apprenant, score, total_questions, niveau_estime, reponses) "
            "VALUES (%s, %s, %s, %s, %s, %s)",
            (nom, code, score, total, niveau, reponses_json),
        )
        conn.commit()
        cursor.close()
        return jsonify({"message": "Succès"}), 200
    except Exception as e:
        # On log le detail cote serveur, mais on ne l'envoie pas au navigateur
        app.logger.error("Erreur SQL (sauvegarder) : %s", e)
        return jsonify({"error": "Erreur serveur lors de l'enregistrement"}), 500
    finally:
        if conn is not None and conn.is_connected():
            conn.close()


@app.route("/api/historique/<code>", methods=["GET"])
def historique(code):
    # Recherche par code apprenant (unique) et non plus par nom : deux homonymes
    # ne voient plus les resultats l'un de l'autre.
    code = normaliser_code(code)
    if code is None:
        return jsonify([]), 200

    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        query = """
            SELECT score, total_questions, niveau_estime, date_passage
            FROM resultats_apprenants
            WHERE code_apprenant = %s
            ORDER BY date_passage DESC
            LIMIT 100
        """
        cursor.execute(query, (code,))
        results = cursor.fetchall()
        cursor.close()
        # date_passage -> texte ISO pour que le JS la lise correctement
        for r in results:
            if r.get("date_passage") is not None:
                r["date_passage"] = r["date_passage"].isoformat()
        return jsonify(results), 200
    except Exception as e:
        app.logger.error("Erreur SQL (historique) : %s", e)
        return jsonify({"error": "Erreur serveur lors de la lecture de l'historique"}), 500
    finally:
        if conn is not None and conn.is_connected():
            conn.close()


@app.route("/api/apprenants", methods=["POST"])
def creer_apprenant():
    """Premiere visite : cree la fiche de l'apprenant et lui donne son code."""
    data = request.get_json(silent=True) or {}
    prenom = texte_valide(data.get("prenom"), MAX_PRENOM)
    nom = texte_valide(data.get("nom"), MAX_NOM_FAMILLE)
    naissance = date_naissance_valide(data.get("date_naissance"))
    telephone = data.get("telephone") or ""
    telephone_pays = data.get("telephone_pays") or "FR"
    email = data.get("email") or ""
    preuve_email = data.get("preuve_email")

    if prenom is None:
        return jsonify({"error": "Prénom invalide"}), 400
    if nom is None:
        return jsonify({"error": "Nom invalide"}), 400
    if naissance is None:
        return jsonify({"error": "Date de naissance invalide"}), 400
    if not isinstance(telephone, str) or not isinstance(email, str) or not isinstance(telephone_pays, str):
        return jsonify({"error": "Coordonnées invalides"}), 400
    telephone = telephone.strip()
    pays_tel = None
    if telephone:
        telephone, pays_tel = telephone_valide(telephone, telephone_pays)
        if telephone is None:
            return jsonify({"error": MESSAGES_TELEPHONE.get(pays_tel, "Numéro de téléphone invalide")}), 400

    email = email.strip().lower()
    email_verifie, email_methode = 0, None
    if preuve_email:
        preuve = lire_preuve(preuve_email)
        if preuve is None:
            return jsonify({"error": "La vérification de l'e-mail a expiré : vérifiez-le à nouveau"}), 400
        if email and email != preuve["e"]:
            return jsonify({"error": "L'adresse e-mail ne correspond pas à celle vérifiée"}), 400
        email, email_verifie, email_methode = preuve["e"], 1, preuve["m"]
    elif email and (GOOGLE_ACTIF or EMAIL_ACTIF):
        return jsonify({"error": "Merci de vérifier votre adresse e-mail (ou laissez la case vide)"}), 400
    if email and (len(email) > MAX_EMAIL or not EMAIL_RE.match(email)):
        return jsonify({"error": "Adresse e-mail invalide"}), 400

    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        for _ in range(5):
            code = generer_code()
            try:
                cursor.execute(
                    "INSERT INTO apprenants (code_apprenant, prenom, nom, date_naissance, telephone, "
                    "telephone_pays, email, email_verifie, email_methode) "
                    "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
                    (code, prenom, nom, naissance, telephone or None, pays_tel if telephone else None,
                     email or None, email_verifie if email else 0, email_methode if email else None),
                )
                conn.commit()
                cursor.close()
                return jsonify({"code": code, "prenom": prenom, "nom": nom}), 201
            except mysql.connector.IntegrityError:
                conn.rollback()  # code deja pris (extremement rare) : on en tire un autre
        cursor.close()
        return jsonify({"error": "Erreur serveur lors de la création de l'espace apprenant"}), 500
    except Exception as e:
        app.logger.error("Erreur SQL (creer_apprenant) : %s", e)
        return jsonify({"error": "Erreur serveur lors de la création de l'espace apprenant"}), 500
    finally:
        if conn is not None and conn.is_connected():
            conn.close()


@app.route("/api/apprenants/<code>", methods=["GET"])
def retrouver_apprenant(code):
    """Autre appareil : retrouve le prenom et le nom a partir du code (rien d'autre)."""
    code = normaliser_code(code)
    if code is None:
        return jsonify({"error": "Code apprenant inconnu"}), 404
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True, buffered=True)
        cursor.execute("SELECT prenom, nom FROM apprenants WHERE code_apprenant = %s", (code,))
        fiche = cursor.fetchone()
        cursor.close()
        if fiche is None:
            return jsonify({"error": "Code apprenant inconnu"}), 404
        return jsonify({"code": code, "prenom": fiche["prenom"], "nom": fiche["nom"]}), 200
    except Exception as e:
        app.logger.error("Erreur SQL (retrouver_apprenant) : %s", e)
        return jsonify({"error": "Erreur serveur lors de la recherche du code"}), 500
    finally:
        if conn is not None and conn.is_connected():
            conn.close()


# =====================================================================
# Verification de l'adresse e-mail
# =====================================================================
@app.route("/api/config", methods=["GET"])
def config_publique():
    """Dit au site quelles verifications sont activees (rien de secret ici)."""
    return jsonify({
        "google_client_id": GOOGLE_CLIENT_ID if GOOGLE_ACTIF else "",
        "code_email": EMAIL_ACTIF,
    }), 200


@app.route("/api/verif/google", methods=["POST"])
def verif_google():
    """Recoit le jeton de « Se connecter avec Google » et verifie qu'il vient bien de Google."""
    if not GOOGLE_ACTIF:
        return jsonify({"error": "Connexion Google non activée"}), 503
    data = request.get_json(silent=True) or {}
    jeton = data.get("credential")
    if not isinstance(jeton, str) or not jeton or len(jeton) > 4096:
        return jsonify({"error": "Connexion Google invalide"}), 400
    try:
        infos = google_id_token.verify_oauth2_token(jeton, _google_transport, GOOGLE_CLIENT_ID)
    except Exception as e:  # signature, audience, expiration... incorrectes
        app.logger.warning("Jeton Google refuse : %s", e)
        return jsonify({"error": "Connexion Google invalide ou expirée"}), 400
    email = email_valide(infos.get("email"))
    if not email or infos.get("email_verified") is not True:
        return jsonify({"error": "Google n'a pas confirmé cette adresse e-mail"}), 400
    return jsonify({"email": email, "methode": "google", "preuve": creer_preuve(email, "google")}), 200


def envoyer_email(destinataire, sujet, texte, html):
    """Envoie un e-mail via l'API de Brevo. Renvoie True si Brevo a accepte l'envoi."""
    try:
        r = requests.post(
            "https://api.brevo.com/v3/smtp/email",
            headers={"api-key": BREVO_API_KEY, "accept": "application/json", "content-type": "application/json"},
            json={
                "sender": {"name": BREVO_NOM_EXPEDITEUR, "email": BREVO_EXPEDITEUR},
                "to": [{"email": destinataire}],
                "subject": sujet,
                "textContent": texte,
                "htmlContent": html,
            },
            timeout=10,
        )
    except Exception as e:
        app.logger.error("Envoi Brevo impossible : %s", type(e).__name__)
        return False
    if r.status_code not in (200, 201, 202):
        app.logger.error("Brevo a refuse l'envoi (HTTP %s) : %s", r.status_code, r.text[:200])
        return False
    return True


def envoyer_email_code(email, code):
    texte = (f"Bonjour,\n\nVotre code de vérification SIDJI Formation est : {code}\n\n"
             "Il est valable 10 minutes. Si vous n'avez rien demandé, ignorez simplement cet e-mail.\n")
    html = (f"<p>Bonjour,</p><p>Votre code de vérification <strong>SIDJI Formation</strong> est :</p>"
            f"<p style=\"font-size:28px;font-weight:bold;letter-spacing:6px\">{code}</p>"
            "<p>Il est valable 10 minutes. Si vous n'avez rien demandé, ignorez simplement cet e-mail.</p>")
    return envoyer_email(email, f"Votre code SIDJI Formation : {code}", texte, html)


def envoyer_email_codes_apprenant(email, espaces):
    """« J'ai oublie mon code » : envoie le ou les codes apprenant lies a cette adresse."""
    lignes_texte = "\n".join(f"- {e['prenom']} {e['nom']} : {e['code']}" for e in espaces)
    lignes_html = "".join(
        f"<li>{escape(e['prenom'])} {escape(e['nom'])} : "
        f"<strong style=\"font-size:20px;letter-spacing:3px\">{escape(e['code'])}</strong></li>"
        for e in espaces
    )
    pluriel = len(espaces) > 1
    texte = (f"Bonjour,\n\nVoici {'vos codes apprenant' if pluriel else 'votre code apprenant'} SIDJI Formation :\n"
             f"{lignes_texte}\n\nNotez-le bien : il permet de retrouver vos résultats sur le site.\n"
             "Si vous n'avez rien demandé, ignorez simplement cet e-mail.\n")
    html = (f"<p>Bonjour,</p><p>Voici {'vos codes apprenant' if pluriel else 'votre code apprenant'} "
            f"<strong>SIDJI Formation</strong> :</p><ul>{lignes_html}</ul>"
            "<p>Notez-le bien : il permet de retrouver vos résultats sur le site.</p>"
            "<p>Si vous n'avez rien demandé, ignorez simplement cet e-mail.</p>")
    return envoyer_email(email, "Votre code apprenant SIDJI Formation", texte, html)


@app.route("/api/verif/email/envoyer", methods=["POST"])
def verif_email_envoyer():
    if not EMAIL_ACTIF:
        return jsonify({"error": "Envoi de code par e-mail non activé"}), 503
    data = request.get_json(silent=True) or {}
    email = email_valide(data.get("email"))
    if email is None:
        return jsonify({"error": "Adresse e-mail invalide"}), 400
    ip = adresse_ip()

    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(buffered=True)
        try:  # menage : on oublie les codes de plus de 2 jours
            cursor.execute("DELETE FROM verifications_email WHERE cree_le < NOW() - INTERVAL 2 DAY")
            conn.commit()
        except Exception:
            conn.rollback()
        # Limites anti-abus
        cursor.execute(
            "SELECT COUNT(*), COALESCE(MAX(cree_le) > NOW() - INTERVAL 60 SECOND, 0) "
            "FROM verifications_email WHERE email = %s AND cree_le > NOW() - INTERVAL 1 HOUR",
            (email,),
        )
        nb_email, trop_recent = cursor.fetchone()
        if trop_recent:
            return jsonify({"error": "Attendez une minute avant de demander un nouveau code"}), 429
        if nb_email >= 5:
            return jsonify({"error": "Trop de codes demandés pour cette adresse. Réessayez dans une heure"}), 429
        if ip:
            cursor.execute(
                "SELECT COUNT(*) FROM verifications_email WHERE ip = %s AND cree_le > NOW() - INTERVAL 1 HOUR",
                (ip,),
            )
            if cursor.fetchone()[0] >= 10:
                return jsonify({"error": "Trop de demandes. Réessayez dans une heure"}), 429
        cursor.execute("SELECT COUNT(*) FROM verifications_email WHERE cree_le >= CURDATE()")
        if cursor.fetchone()[0] >= EMAILS_MAX_PAR_JOUR:
            return jsonify({"error": "Le service d'envoi est saturé aujourd'hui. Laissez l'e-mail vide ou réessayez demain"}), 503

        code = f"{secrets.randbelow(10 ** 6):06d}"
        cursor.execute(
            "INSERT INTO verifications_email (email, code_hash, ip, expire_le) "
            "VALUES (%s, %s, %s, NOW() + INTERVAL 10 MINUTE)",
            (email, hash_code(email, code), ip),
        )
        conn.commit()
        cursor.close()
    except Exception as e:
        app.logger.error("Erreur SQL (verif_email_envoyer) : %s", e)
        return jsonify({"error": "Erreur serveur lors de l'envoi du code"}), 500
    finally:
        if conn is not None and conn.is_connected():
            conn.close()

    if not envoyer_email_code(email, code):
        return jsonify({"error": "L'e-mail n'a pas pu être envoyé. Vérifiez l'adresse ou réessayez plus tard"}), 502
    return jsonify({"message": "Code envoyé"}), 200


@app.route("/api/verif/email/valider", methods=["POST"])
def verif_email_valider():
    if not EMAIL_ACTIF:
        return jsonify({"error": "Envoi de code par e-mail non activé"}), 503
    data = request.get_json(silent=True) or {}
    email = email_valide(data.get("email"))
    code = data.get("code")
    if email is None:
        return jsonify({"error": "Adresse e-mail invalide"}), 400
    if not isinstance(code, str) or not CODE_VERIF_RE.match(code.strip()):
        return jsonify({"error": "Le code doit contenir 6 chiffres"}), 400
    code = code.strip()

    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(buffered=True)
        cursor.execute(
            "SELECT id, code_hash, tentatives FROM verifications_email "
            "WHERE email = %s AND utilise = 0 AND expire_le > NOW() ORDER BY id DESC LIMIT 1",
            (email,),
        )
        ligne = cursor.fetchone()
        if ligne is None:
            return jsonify({"error": "Code expiré ou inconnu. Demandez un nouveau code"}), 400
        id_verif, code_hash, tentatives = ligne
        # L'essai est compte AVANT la comparaison, en une seule requete atomique :
        # meme avec des requetes simultanees, un code ne peut pas recevoir plus de 5 essais.
        cursor.execute(
            "UPDATE verifications_email SET tentatives = tentatives + 1 "
            "WHERE id = %s AND utilise = 0 AND tentatives < 5",
            (id_verif,),
        )
        conn.commit()
        if cursor.rowcount != 1:
            return jsonify({"error": "Trop d'essais. Demandez un nouveau code"}), 429
        if not hmac.compare_digest(code_hash, hash_code(email, code)):
            restants = 4 - tentatives
            if restants <= 0:
                return jsonify({"error": "Code incorrect. Demandez un nouveau code"}), 400
            return jsonify({"error": f"Code incorrect ({restants} essai{'s' if restants > 1 else ''} restant{'s' if restants > 1 else ''})"}), 400
        # Un code juste ne sert qu'une fois, meme si deux requetes arrivent en meme temps
        cursor.execute("UPDATE verifications_email SET utilise = 1 WHERE id = %s AND utilise = 0", (id_verif,))
        conn.commit()
        if cursor.rowcount != 1:
            return jsonify({"error": "Code déjà utilisé. Demandez un nouveau code"}), 400
        cursor.close()
    except Exception as e:
        app.logger.error("Erreur SQL (verif_email_valider) : %s", e)
        return jsonify({"error": "Erreur serveur lors de la vérification du code"}), 500
    finally:
        if conn is not None and conn.is_connected():
            conn.close()
    return jsonify({"email": email, "methode": "code", "preuve": creer_preuve(email, "code")}), 200


MESSAGE_OUBLI = ("Si cette adresse correspond à un espace apprenant, un e-mail contenant votre code "
                 "vient d'être envoyé. Pensez à regarder dans les courriers indésirables (spams). "
                 "Sinon, demandez votre code à votre formateur")


@app.route("/api/apprenants/oubli", methods=["POST"])
def code_oublie():
    """« J'ai oublie mon code » : le code est ENVOYE a l'adresse e-mail de l'apprenant,
    jamais affiche a l'ecran. La reponse est toujours la meme (on ne revele pas qui est inscrit)."""
    if not EMAIL_ACTIF:
        return jsonify({"error": "L'envoi du code par e-mail n'est pas encore activé. "
                                 "Demandez votre code à votre formateur"}), 503
    data = request.get_json(silent=True) or {}
    email = email_valide(data.get("email"))
    if email is None:
        return jsonify({"error": "Adresse e-mail invalide"}), 400
    ip = adresse_ip()

    conn = None
    espaces = []
    try:
        conn = get_connection()
        cursor = conn.cursor(buffered=True)
        try:  # menage : on oublie les demandes de plus de 2 jours
            cursor.execute("DELETE FROM tentatives_oubli WHERE cree_le < NOW() - INTERVAL 2 DAY")
            conn.commit()
        except Exception:
            conn.rollback()
        # Limites anti-abus : 3 demandes par heure pour une adresse,
        # 5 par 15 min et 20 par jour depuis une meme connexion
        cursor.execute(
            "SELECT COUNT(*) FROM tentatives_oubli WHERE cible = %s AND cree_le > NOW() - INTERVAL 1 HOUR",
            (email,),
        )
        if cursor.fetchone()[0] >= 3:
            return jsonify({"error": "Trop de demandes pour cette adresse. Réessayez dans une heure"}), 429
        if ip:
            cursor.execute(
                "SELECT COALESCE(SUM(cree_le > NOW() - INTERVAL 15 MINUTE), 0), COUNT(*) FROM tentatives_oubli "
                "WHERE ip = %s AND cree_le > NOW() - INTERVAL 1 DAY",
                (ip,),
            )
            recentes, jour = cursor.fetchone()
            if recentes >= 5 or jour >= 20:
                return jsonify({"error": "Trop de demandes. Réessayez plus tard ou demandez votre code à votre formateur"}), 429
        # Plafond quotidien commun avec les codes de verification (offre gratuite Brevo)
        cursor.execute(
            "SELECT (SELECT COUNT(*) FROM verifications_email WHERE cree_le >= CURDATE()) + "
            "(SELECT COUNT(*) FROM tentatives_oubli WHERE reussi = 1 AND cree_le >= CURDATE())"
        )
        if cursor.fetchone()[0] >= EMAILS_MAX_PAR_JOUR:
            return jsonify({"error": "Le service d'envoi est saturé aujourd'hui. Réessayez demain "
                                     "ou demandez votre code à votre formateur"}), 503

        cursor.execute(
            "SELECT code_apprenant, prenom, nom FROM apprenants WHERE email = %s "
            "ORDER BY date_inscription DESC LIMIT 5",
            (email,),
        )
        espaces = [{"code": l[0], "prenom": l[1], "nom": l[2]} for l in cursor.fetchall()]
        cursor.execute(
            "INSERT INTO tentatives_oubli (cible, ip, reussi) VALUES (%s, %s, %s)",
            (email, ip, 1 if espaces else 0),
        )
        conn.commit()
        cursor.close()
    except Exception as e:
        app.logger.error("Erreur SQL (code_oublie) : %s", e)
        return jsonify({"error": "Erreur serveur, réessayez plus tard"}), 500
    finally:
        if conn is not None and conn.is_connected():
            conn.close()

    if espaces and not envoyer_email_codes_apprenant(email, espaces):
        app.logger.error("Code oublie : l'e-mail n'a pas pu etre envoye")
    # Meme reponse dans tous les cas
    return jsonify({"message": MESSAGE_OUBLI}), 200


@app.route("/api/apprenants/retrouver", methods=["POST"])
def retrouver_par_email():
    """Code oublie : retrouve les espaces relies a une adresse e-mail VERIFIEE."""
    data = request.get_json(silent=True) or {}
    preuve = lire_preuve(data.get("preuve"))
    if preuve is None:
        return jsonify({"error": "Vérification expirée : vérifiez à nouveau votre adresse e-mail"}), 400
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True, buffered=True)
        cursor.execute(
            "SELECT code_apprenant, prenom, nom FROM apprenants "
            "WHERE email = %s AND email_verifie = 1 ORDER BY date_inscription DESC LIMIT 5",
            (preuve["e"],),
        )
        lignes = cursor.fetchall()
        cursor.close()
    except Exception as e:
        app.logger.error("Erreur SQL (retrouver_par_email) : %s", e)
        return jsonify({"error": "Erreur serveur lors de la recherche"}), 500
    finally:
        if conn is not None and conn.is_connected():
            conn.close()
    if not lignes:
        return jsonify({"error": "Aucun espace n'est relié à cette adresse e-mail vérifiée"}), 404
    return jsonify({"apprenants": [
        {"code": l["code_apprenant"], "prenom": l["prenom"], "nom": l["nom"]} for l in lignes
    ]}), 200


# =====================================================================
# Interface d'administration (consultation des resultats)
# =====================================================================
def admin_autorise():
    """Verifie le code envoye dans l'en-tete Authorization: Bearer <code>."""
    if not ADMIN_CODE:
        return False
    entete = request.headers.get("Authorization", "")
    code = entete[7:] if entete.startswith("Bearer ") else ""
    return hmac.compare_digest(code.encode(), ADMIN_CODE.encode())


@app.route("/api/admin/verifier", methods=["GET"])
def admin_verifier():
    if not ADMIN_CODE:
        return jsonify({"error": "Interface admin non configurée (ADMIN_CODE manquant)"}), 503
    if not admin_autorise():
        return jsonify({"error": "Code d'accès incorrect"}), 401
    return jsonify({"ok": True}), 200


@app.route("/api/admin/resultats", methods=["GET"])
def admin_resultats():
    if not ADMIN_CODE:
        return jsonify({"error": "Interface admin non configurée (ADMIN_CODE manquant)"}), 503
    if not admin_autorise():
        return jsonify({"error": "Code d'accès incorrect"}), 401

    recherche = (request.args.get("q") or "").strip()[:MAX_NOM]
    module = (request.args.get("module") or "").strip()[:MAX_NIVEAU]
    try:
        # Borne a 10 ans : evite une erreur 500 si on envoie un nombre enorme
        jours = max(0, min(int(request.args.get("jours") or 0), 3650))
    except ValueError:
        jours = 0
    try:
        limite = max(1, min(int(request.args.get("limit") or 500), 2000))
    except ValueError:
        limite = 500

    conditions, params = [], []
    code_recherche = normaliser_code(recherche)
    if code_recherche:
        # Recherche exacte par code : uniquement les tests de cet apprenant
        conditions.append("r.code_apprenant = %s")
        params.append(code_recherche)
    elif recherche:
        conditions.append("LOWER(r.nom_apprenant) LIKE LOWER(%s)")
        params.append(f"%{recherche}%")
    if module:
        conditions.append("r.niveau_estime = %s")
        params.append(module)
    if jours > 0:
        conditions.append("r.date_passage >= %s")
        params.append(datetime.now() - timedelta(days=jours))
    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""

    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            f"""
            SELECT r.nom_apprenant, r.code_apprenant, r.score, r.total_questions, r.niveau_estime,
                   r.date_passage, r.reponses,
                   a.prenom, a.nom AS nom_famille, a.date_naissance, a.telephone, a.email,
                   a.telephone_pays, a.email_verifie, a.email_methode
            FROM resultats_apprenants r
            LEFT JOIN apprenants a ON a.code_apprenant = r.code_apprenant
            {where}
            ORDER BY r.date_passage DESC
            LIMIT {limite}
            """,
            tuple(params),
        )
        lignes = cursor.fetchall()
        cursor.close()

        resultats = []
        for r in lignes:
            reponses = r.get("reponses")
            if isinstance(reponses, (bytes, bytearray)):
                reponses = reponses.decode("utf-8", "replace")
            if isinstance(reponses, str):
                try:
                    reponses = json.loads(reponses)
                except ValueError:
                    reponses = None
            date = r.get("date_passage")
            resultats.append({
                "nom": r.get("nom_apprenant"),
                "code": r.get("code_apprenant"),
                "prenom": r.get("prenom"),
                "nom_famille": r.get("nom_famille"),
                "naissance": iso(r.get("date_naissance")),
                "telephone": r.get("telephone"),
                "email": r.get("email"),
                "telephone_pays": r.get("telephone_pays"),
                "email_verifie": bool(r.get("email_verifie")),
                "email_methode": r.get("email_methode"),
                "score": r.get("score"),
                "total": r.get("total_questions"),
                "module": r.get("niveau_estime"),
                "date": date.isoformat() if hasattr(date, "isoformat") else date,
                "reponses": reponses if isinstance(reponses, list) else [],
            })
        return jsonify({"resultats": resultats}), 200
    except Exception as e:
        app.logger.error("Erreur SQL (admin_resultats) : %s", e)
        return jsonify({"error": "Erreur serveur : impossible de lire les résultats"}), 500
    finally:
        if conn is not None and conn.is_connected():
            conn.close()


def iso(valeur):
    return valeur.isoformat() if hasattr(valeur, "isoformat") else valeur


@app.route("/api/admin/apprenants", methods=["GET"])
def admin_apprenants():
    """Liste des fiches apprenants avec le resume de leurs tests."""
    if not ADMIN_CODE:
        return jsonify({"error": "Interface admin non configurée (ADMIN_CODE manquant)"}), 503
    if not admin_autorise():
        return jsonify({"error": "Code d'accès incorrect"}), 401

    recherche = (request.args.get("q") or "").strip()[:MAX_NOM]
    conditions, params = [], []
    code_recherche = normaliser_code(recherche)
    if code_recherche:
        conditions.append("a.code_apprenant = %s")
        params.append(code_recherche)
    elif recherche:
        motif = f"%{recherche.lower()}%"
        conditions.append(
            "(LOWER(CONCAT_WS(' ', a.prenom, a.nom)) LIKE %s OR LOWER(CONCAT_WS(' ', a.nom, a.prenom)) LIKE %s "
            "OR LOWER(COALESCE(a.email, '')) LIKE %s OR COALESCE(a.telephone, '') LIKE %s)"
        )
        params.extend([motif] * 4)
    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""

    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            f"""
            SELECT a.code_apprenant, a.prenom, a.nom, a.date_naissance, a.telephone, a.email,
                   a.date_inscription, a.telephone_pays, a.email_verifie, a.email_methode,
                   COUNT(r.code_apprenant) AS nb_tests,
                   ROUND(AVG(CASE WHEN r.total_questions > 0
                                  THEN r.score * 100 / r.total_questions END)) AS moyenne,
                   MAX(r.date_passage) AS dernier_test
            FROM apprenants a
            LEFT JOIN resultats_apprenants r ON r.code_apprenant = a.code_apprenant
            {where}
            GROUP BY a.code_apprenant, a.prenom, a.nom, a.date_naissance, a.telephone, a.email,
                     a.date_inscription, a.telephone_pays, a.email_verifie, a.email_methode
            ORDER BY a.date_inscription DESC
            LIMIT 2000
            """,
            tuple(params),
        )
        lignes = cursor.fetchall()
        cursor.close()
        apprenants = [{
            "code": l.get("code_apprenant"),
            "prenom": l.get("prenom"),
            "nom": l.get("nom"),
            "naissance": iso(l.get("date_naissance")),
            "telephone": l.get("telephone"),
            "email": l.get("email"),
            "telephone_pays": l.get("telephone_pays"),
            "email_verifie": bool(l.get("email_verifie")),
            "email_methode": l.get("email_methode"),
            "inscription": iso(l.get("date_inscription")),
            "nb_tests": int(l.get("nb_tests") or 0),
            "moyenne": int(l["moyenne"]) if l.get("moyenne") is not None else None,
            "dernier_test": iso(l.get("dernier_test")),
        } for l in lignes]
        return jsonify({"apprenants": apprenants}), 200
    except Exception as e:
        app.logger.error("Erreur SQL (admin_apprenants) : %s", e)
        return jsonify({"error": "Erreur serveur : impossible de lire les apprenants"}), 500
    finally:
        if conn is not None and conn.is_connected():
            conn.close()


@app.route("/api/admin/apprenants/<code>", methods=["DELETE"])
def admin_supprimer_apprenant(code):
    """Efface definitivement une fiche apprenant et tous ses resultats
    (ex : un apprenant qui demande la suppression de ses donnees)."""
    if not ADMIN_CODE:
        return jsonify({"error": "Interface admin non configurée (ADMIN_CODE manquant)"}), 503
    if not admin_autorise():
        return jsonify({"error": "Code d'accès incorrect"}), 401
    code = normaliser_code(code)
    if code is None:
        return jsonify({"error": "Fiche introuvable"}), 404

    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM resultats_apprenants WHERE code_apprenant = %s", (code,))
        nb_resultats = cursor.rowcount
        cursor.execute("DELETE FROM apprenants WHERE code_apprenant = %s", (code,))
        if cursor.rowcount == 0:
            conn.rollback()
            cursor.close()
            return jsonify({"error": "Fiche introuvable (déjà supprimée ?)"}), 404
        conn.commit()
        cursor.close()
        app.logger.info("Fiche apprenant supprimee depuis l'espace formateur")
        return jsonify({"ok": True, "resultats_supprimes": max(nb_resultats, 0)}), 200
    except Exception as e:
        if conn is not None:
            try:
                conn.rollback()
            except Exception:
                pass
        if getattr(e, "errno", None) == 1142:  # droit DELETE refuse par MySQL
            return jsonify({"error": "La base de données refuse la suppression : l'utilisateur MySQL "
                                     "n'a pas le droit DELETE sur les tables apprenants et "
                                     "resultats_apprenants (à ajouter dans Alwaysdata)"}), 403
        app.logger.error("Erreur SQL (admin_supprimer_apprenant) : %s", type(e).__name__)
        return jsonify({"error": "Erreur serveur : la fiche n'a pas pu être supprimée"}), 500
    finally:
        if conn is not None and conn.is_connected():
            conn.close()


if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG") == "1")
