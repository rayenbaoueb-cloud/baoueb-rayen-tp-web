/* ==========================================================================
   Pierre–Feuille–Ciseaux — Comportement JavaScript
   Choix du joueur, tirage aléatoire de l'ordinateur, score, historique,
   condition de victoire (premier à 5 points) et réinitialisation.
   ========================================================================== */

'use strict';

const CHOIX = ['pierre', 'feuille', 'ciseaux'];
const LIBELLES = { pierre: 'Pierre', feuille: 'Feuille', ciseaux: 'Ciseaux' };
// Chaque clé bat la valeur associée.
const REGLES_VICTOIRE = { pierre: 'ciseaux', feuille: 'pierre', ciseaux: 'feuille' };
const POINTS_POUR_GAGNER = 5;

let scoreJoueur = 0;
let scoreOrdinateur = 0;
let historique = [];
let partieTerminee = false;

const boutonsChoix = document.querySelectorAll('.bouton-choix');
const boutonReinitialiser = document.getElementById('bouton-reinitialiser');
const carteJoueur = document.getElementById('carte-joueur');
const carteOrdinateur = document.getElementById('carte-ordinateur');
const affichageScoreJoueur = document.getElementById('score-joueur');
const affichageScoreOrdinateur = document.getElementById('score-ordinateur');
const panneauResultat = document.getElementById('resultat');
const verdict = document.getElementById('verdict');
const detailsManche = document.getElementById('details-manche');
const listeHistorique = document.getElementById('historique-liste');
const messageHistoriqueVide = document.getElementById('historique-vide');

boutonsChoix.forEach((bouton) => {
    bouton.addEventListener('click', () => jouerManche(bouton.dataset.choix));
});

boutonReinitialiser.addEventListener('click', reinitialiserPartie);

/* ---------- Logique du jeu ---------- */

function jouerManche(choixJoueur) {
    if (partieTerminee || !CHOIX.includes(choixJoueur)) {
        return;
    }

    const choixOrdinateur = CHOIX[Math.floor(Math.random() * CHOIX.length)];
    const issue = determinerIssue(choixJoueur, choixOrdinateur);

    if (issue === 'gagne') {
        scoreJoueur += 1;
    } else if (issue === 'perdu') {
        scoreOrdinateur += 1;
    }

    const numeroManche = historique.length + 1;
    historique.unshift({ numero: numeroManche, choixJoueur, choixOrdinateur, issue });

    if (scoreJoueur >= POINTS_POUR_GAGNER || scoreOrdinateur >= POINTS_POUR_GAGNER) {
        partieTerminee = true;
    }

    mettreAJourInterface(choixJoueur);
}

function determinerIssue(choixJoueur, choixOrdinateur) {
    if (choixJoueur === choixOrdinateur) {
        return 'egalite';
    }
    return REGLES_VICTOIRE[choixJoueur] === choixOrdinateur ? 'gagne' : 'perdu';
}

function reinitialiserPartie() {
    scoreJoueur = 0;
    scoreOrdinateur = 0;
    historique = [];
    partieTerminee = false;

    boutonsChoix.forEach((bouton) => {
        bouton.disabled = false;
        bouton.classList.remove('bouton-choix--selectionne');
    });

    affichageScoreJoueur.textContent = '0';
    affichageScoreOrdinateur.textContent = '0';
    carteJoueur.classList.remove('score--actif');
    carteOrdinateur.classList.remove('score--actif');

    panneauResultat.className = 'resultat';
    verdict.textContent = 'À vous de jouer !';
    detailsManche.textContent = 'Choisissez Pierre, Feuille ou Ciseaux pour lancer une manche.';

    listeHistorique.replaceChildren();
    messageHistoriqueVide.hidden = false;
}

/* ---------- Mise à jour de l'interface ---------- */

function mettreAJourInterface(choixJoueur) {
    const dernierTour = historique[0];

    affichageScoreJoueur.textContent = String(scoreJoueur);
    affichageScoreOrdinateur.textContent = String(scoreOrdinateur);

    carteJoueur.classList.toggle('score--actif', dernierTour.issue === 'gagne');
    carteOrdinateur.classList.toggle('score--actif', dernierTour.issue === 'perdu');

    boutonsChoix.forEach((bouton) => {
        bouton.classList.toggle('bouton-choix--selectionne', bouton.dataset.choix === choixJoueur);
        bouton.disabled = partieTerminee;
    });

    panneauResultat.className = 'resultat';
    if (partieTerminee) {
        const aGagne = scoreJoueur >= POINTS_POUR_GAGNER;
        panneauResultat.classList.add(aGagne ? 'resultat--gagne' : 'resultat--perdu');
        verdict.textContent = aGagne ? 'Vous remportez la partie !' : 'L’ordinateur remporte la partie !';
    } else if (dernierTour.issue === 'gagne') {
        panneauResultat.classList.add('resultat--gagne');
        verdict.textContent = 'Vous avez gagné cette manche !';
    } else if (dernierTour.issue === 'perdu') {
        panneauResultat.classList.add('resultat--perdu');
        verdict.textContent = 'Vous avez perdu cette manche…';
    } else {
        panneauResultat.classList.add('resultat--egalite');
        verdict.textContent = 'Égalité !';
    }

    detailsManche.textContent = `${LIBELLES[dernierTour.choixJoueur]} contre ${LIBELLES[dernierTour.choixOrdinateur]}`
        + ` — Manche n°${dernierTour.numero}`;

    // Relance l'animation CSS à chaque nouveau résultat.
    void panneauResultat.offsetWidth;
    panneauResultat.classList.add('resultat--anime');

    afficherHistorique();
}

function afficherHistorique() {
    listeHistorique.replaceChildren();
    const libellesIssue = { gagne: 'Gagné', perdu: 'Perdu', egalite: 'Égalité' };

    historique.forEach((tour) => {
        const ligne = document.createElement('li');
        ligne.className = `manche manche--${tour.issue}`;

        const numero = document.createElement('span');
        numero.className = 'manche__numero';
        numero.textContent = `Manche ${tour.numero}`;

        const choix = document.createElement('span');
        choix.textContent = `${LIBELLES[tour.choixJoueur]} vs ${LIBELLES[tour.choixOrdinateur]}`;

        const issue = document.createElement('span');
        issue.className = 'manche__issue';
        issue.textContent = libellesIssue[tour.issue];

        ligne.append(numero, choix, issue);
        listeHistorique.append(ligne);
    });

    messageHistoriqueVide.hidden = historique.length > 0;
}
