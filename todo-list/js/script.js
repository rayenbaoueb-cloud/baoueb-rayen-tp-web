/* ==========================================================================
   To-Do List — Comportement JavaScript
   Fonctionnalités : ajout (bouton ou Entrée), validation des champs vides,
   bascule « terminée », suppression, compteur, filtres, édition inline et
   persistance dans localStorage.
   ========================================================================== */

'use strict';

const CLE_STOCKAGE = 'todo-list-taches';

let taches = chargerTaches();
let filtreActif = 'toutes';
let tacheEnEdition = null;

const formulaire = document.getElementById('formulaire-ajout');
const champTache = document.getElementById('champ-tache');
const listeTaches = document.getElementById('liste-taches');
const compteurTaches = document.getElementById('compteur-taches');
const messageVide = document.getElementById('message-vide');
const messageStatut = document.getElementById('message-statut');
const boutonNettoyer = document.getElementById('bouton-nettoyer');
const filtres = document.querySelectorAll('input[name="filtre"]');

formulaire.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    ajouterTache(champTache.value);
});

champTache.addEventListener('input', () => {
    if (champTache.getAttribute('aria-invalid') === 'true') {
        effacerStatut();
        champTache.removeAttribute('aria-invalid');
    }
});

filtres.forEach((radio) => {
    radio.addEventListener('change', () => {
        filtreActif = radio.value;
        rendu();
    });
});

boutonNettoyer.addEventListener('click', () => {
    const nombreSupprime = taches.filter((tache) => tache.terminee).length;
    taches = taches.filter((tache) => !tache.terminee);
    sauvegarderTaches();
    rendu();
    afficherStatut(
        nombreSupprime ? `${nombreSupprime} tâche(s) terminée(s) effacée(s).` : 'Aucune tâche terminée à effacer.',
        true
    );
});

/* ---------- Gestion des tâches ---------- */

function ajouterTache(valeur) {
    const texte = valeur.trim();

    if (!texte) {
        champTache.setAttribute('aria-invalid', 'true');
        afficherStatut('Veuillez saisir une tâche non vide.', false);
        champTache.focus();
        return;
    }

    const nouvelleTache = {
        id: genererIdentifiant(),
        texte: texte,
        terminee: false
    };

    taches.push(nouvelleTache);
    sauvegarderTaches();
    champTache.value = '';
    champTache.removeAttribute('aria-invalid');
    afficherStatut('Tâche ajoutée.', true);
    rendu();
    champTache.focus();
}

function basculerTache(id) {
    const tache = taches.find((element) => element.id === id);
    if (!tache) {
        return;
    }
    tache.terminee = !tache.terminee;
    sauvegarderTaches();
    rendu();
}

function supprimerTache(id) {
    taches = taches.filter((tache) => tache.id !== id);
    if (tacheEnEdition === id) {
        tacheEnEdition = null;
    }
    sauvegarderTaches();
    rendu();
    afficherStatut('Tâche supprimée.', true);
}

function enregistrerEdition(id, valeur) {
    const texte = valeur.trim();
    if (!texte) {
        afficherStatut('Une tâche ne peut pas être vide.', false);
        return;
    }

    const tache = taches.find((element) => element.id === id);
    if (tache) {
        tache.texte = texte;
        sauvegarderTaches();
    }
    tacheEnEdition = null;
    afficherStatut('Tâche modifiée.', true);
    rendu();
}

/* ---------- Rendu de l'interface ---------- */

function obtenirTachesFiltrees() {
    if (filtreActif === 'actives') {
        return taches.filter((tache) => !tache.terminee);
    }
    if (filtreActif === 'terminees') {
        return taches.filter((tache) => tache.terminee);
    }
    return taches;
}

function rendu() {
    const restantes = taches.filter((tache) => !tache.terminee).length;
    compteurTaches.textContent = `${restantes} tâche${restantes > 1 ? 's' : ''} restante${restantes > 1 ? 's' : ''}`;

    const listeAffichee = obtenirTachesFiltrees();
    listeTaches.replaceChildren();

    listeAffichee.forEach((tache) => {
        const element = tache.id === tacheEnEdition
            ? creerLigneEdition(tache)
            : creerLigneTache(tache);
        listeTaches.append(element);
    });

    messageVide.hidden = listeAffichee.length > 0;
    if (!messageVide.hidden) {
        messageVide.textContent = taches.length === 0
            ? 'Aucune tâche pour le moment. Ajoutez votre première tâche ci-dessus !'
            : 'Aucune tâche ne correspond à ce filtre.';
    }
}

function creerLigneTache(tache) {
    const ligne = document.createElement('li');
    ligne.className = tache.terminee ? 'tache tache--terminee' : 'tache';

    const label = document.createElement('label');
    label.className = 'tache__label';

    const caseACocher = document.createElement('input');
    caseACocher.className = 'tache__case';
    caseACocher.type = 'checkbox';
    caseACocher.checked = tache.terminee;
    caseACocher.addEventListener('change', () => basculerTache(tache.id));

    const texte = document.createElement('span');
    texte.className = 'tache__texte';
    texte.textContent = tache.texte;

    label.append(caseACocher, texte);

    const actions = document.createElement('div');
    actions.className = 'tache__actions';
    actions.append(
        creerBoutonAction('Modifier', 'bouton-action', () => {
            tacheEnEdition = tache.id;
            effacerStatut();
            rendu();
        }, `Modifier la tâche : ${tache.texte}`),
        creerBoutonAction('Supprimer', 'bouton-action bouton-action--supprimer', () => {
            supprimerTache(tache.id);
        }, `Supprimer la tâche : ${tache.texte}`)
    );

    ligne.append(label, actions);
    return ligne;
}

function creerLigneEdition(tache) {
    const ligne = document.createElement('li');
    ligne.className = 'tache';

    const champEdition = document.createElement('input');
    champEdition.className = 'tache__edition';
    champEdition.type = 'text';
    champEdition.value = tache.texte;
    champEdition.setAttribute('aria-label', 'Modifier le texte de la tâche');

    const enregistrer = () => enregistrerEdition(tache.id, champEdition.value);

    champEdition.addEventListener('keydown', (evenement) => {
        if (evenement.key === 'Enter') {
            evenement.preventDefault();
            enregistrer();
        } else if (evenement.key === 'Escape') {
            tacheEnEdition = null;
            effacerStatut();
            rendu();
        }
    });

    const actions = document.createElement('div');
    actions.className = 'tache__actions';
    actions.append(
        creerBoutonAction('Enregistrer', 'bouton-action bouton-action--enregistrer', enregistrer),
        creerBoutonAction('Annuler', 'bouton-action', () => {
            tacheEnEdition = null;
            effacerStatut();
            rendu();
        })
    );

    ligne.append(champEdition, actions);
    return ligne;
}

function creerBoutonAction(libelle, classe, gestionnaire, ariaLabel) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = classe;
    bouton.textContent = libelle;
    if (ariaLabel) {
        bouton.setAttribute('aria-label', ariaLabel);
    }
    bouton.addEventListener('click', gestionnaire);
    return bouton;
}

/* ---------- Statuts et stockage ---------- */

function afficherStatut(texte, estSucces) {
    messageStatut.textContent = texte;
    messageStatut.classList.toggle('message-statut--succes', estSucces);
}

function effacerStatut() {
    messageStatut.textContent = '';
    messageStatut.classList.remove('message-statut--succes');
}

function chargerTaches() {
    try {
        const donnees = JSON.parse(window.localStorage.getItem(CLE_STOCKAGE) || '[]');
        if (!Array.isArray(donnees)) {
            return [];
        }
        return donnees
            .filter((element) => element && typeof element.id === 'number'
                && typeof element.texte === 'string' && element.texte.trim() !== '')
            .map((element) => ({
                id: element.id,
                texte: element.texte,
                terminee: Boolean(element.terminee)
            }));
    } catch (erreur) {
        return [];
    }
}

function sauvegarderTaches() {
    try {
        window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
    } catch (erreur) {
        afficherStatut('Le stockage local est indisponible : les tâches ne seront pas conservées.', false);
    }
}

function genererIdentifiant() {
    return Date.now() + Math.floor(Math.random() * 1000);
}

/* ---------- Premier affichage ---------- */

rendu();
