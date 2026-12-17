import hmac
import json
import os
import re
import secrets
import threading
import time
from datetime import date, datetime, timedelta

from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector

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
        email VARCHAR(120) NULL,
        date_inscription DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (code_apprenant),
        KEY idx_apprenants_nom (nom)
    ) DEFAULT CHARSET=utf8mb4
"""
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
            cursor.execute(SQL_TABLE_APPRENANTS)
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
    # Code facultatif (anciennes versions du site), mais s'il est envoye il doit etre valide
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
        if not _base_prete:
            # Base pas encore preparee : on enregistre quand meme, a l'ancienne (sans code)
            cursor.execute(
                "INSERT INTO resultats_apprenants (nom_apprenant, score, total_questions, niveau_estime, reponses) "
                "VALUES (%s, %s, %s, %s, %s)",
                (nom, score, total, niveau, reponses_json),
            )
        else:
            if code is not None:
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
    email = data.get("email") or ""

    if prenom is None:
        return jsonify({"error": "Prénom invalide"}), 400
    if nom is None:
        return jsonify({"error": "Nom invalide"}), 400
    if naissance is None:
        return jsonify({"error": "Date de naissance invalide"}), 400
    if not isinstance(telephone, str) or not isinstance(email, str):
        return jsonify({"error": "Coordonnées invalides"}), 400
    telephone = telephone.strip()
    email = email.strip().lower()
    if telephone and (not TELEPHONE_RE.match(telephone) or sum(c.isdigit() for c in telephone) < 6):
        return jsonify({"error": "Numéro de téléphone invalide"}), 400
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
                    "INSERT INTO apprenants (code_apprenant, prenom, nom, date_naissance, telephone, email) "
                    "VALUES (%s, %s, %s, %s, %s, %s)",
                    (code, prenom, nom, naissance, telephone or None, email or None),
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
                   a.prenom, a.nom AS nom_famille, a.date_naissance, a.telephone, a.email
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
                   a.date_inscription,
                   COUNT(r.code_apprenant) AS nb_tests,
                   ROUND(AVG(CASE WHEN r.total_questions > 0
                                  THEN r.score * 100 / r.total_questions END)) AS moyenne,
                   MAX(r.date_passage) AS dernier_test
            FROM apprenants a
            LEFT JOIN resultats_apprenants r ON r.code_apprenant = a.code_apprenant
            {where}
            GROUP BY a.code_apprenant, a.prenom, a.nom, a.date_naissance, a.telephone, a.email,
                     a.date_inscription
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


if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG") == "1")
