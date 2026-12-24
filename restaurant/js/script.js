/* ==========================================================================
   Dar Zitouna — Comportement JavaScript
   Fonctionnalités :
   1. Menu hamburger responsive (ouverture / fermeture)
   2. Validation du formulaire de réservation (nom, date, personnes)
   3. Surlignage du lien de navigation correspondant à la section visible
   ========================================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
    initialiserMenuHamburger();
    initialiserReservation();
    initialiserNavigationActive();
});

/* ---------- 1. Menu hamburger ---------- */

function initialiserMenuHamburger() {
    const bouton = document.getElementById('bouton-hamburger');
    const liste = document.getElementById('menu-navigation');

    const fermer = () => {
        liste.classList.remove('navigation__liste--ouverte');
        bouton.classList.remove('bouton-hamburger--ouvert');
        bouton.setAttribute('aria-expanded', 'false');
        bouton.setAttribute('aria-label', 'Ouvrir le menu');
    };

    bouton.addEventListener('click', () => {
        const ouvert = liste.classList.toggle('navigation__liste--ouverte');
        bouton.classList.toggle('bouton-hamburger--ouvert', ouvert);
        bouton.setAttribute('aria-expanded', String(ouvert));
        bouton.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
    });

    liste.addEventListener('click', (evenement) => {
        if (evenement.target.closest('a')) {
            fermer();
        }
    });

    document.addEventListener('keydown', (evenement) => {
        if (evenement.key === 'Escape') {
            fermer();
        }
    });

    document.addEventListener('click', (evenement) => {
        if (!liste.contains(evenement.target) && !bouton.contains(evenement.target)) {
            fermer();
        }
    });
}

/* ---------- 2. Formulaire de réservation ---------- */

function initialiserReservation() {
    const formulaire = document.getElementById('formulaire-reservation');
    const champNom = document.getElementById('reservation-nom');
    const champDate = document.getElementById('reservation-date');
    const champPersonnes = document.getElementById('reservation-personnes');
    const champService = document.getElementById('reservation-service');
    const statut = document.getElementById('statut-reservation');

    const aujourdHui = dateLocaleISO(new Date());
    champDate.min = aujourdHui;

    const champs = [
        {
            element: champNom,
            erreur: document.getElementById('erreur-nom'),
            valider: (valeur) => valeur.length >= 2
                ? ''
                : 'Veuillez indiquer un nom d’au moins 2 caractères.'
        },
        {
            element: champDate,
            erreur: document.getElementById('erreur-date'),
            valider: (valeur) => {
                if (!valeur) {
                    return 'Veuillez choisir une date.';
                }
                return valeur >= aujourdHui ? '' : 'La date doit être aujourd’hui ou ultérieure.';
            }
        },
        {
            element: champPersonnes,
            erreur: document.getElementById('erreur-personnes'),
            valider: (valeur) => {
                const nombre = Number(valeur);
                if (!valeur || !Number.isInteger(nombre)) {
                    return 'Veuillez saisir un nombre entier de personnes.';
                }
                return nombre >= 1 && nombre <= 20
                    ? ''
                    : 'La réservation est possible de 1 à 20 personnes.';
            }
        }
    ];

    function validerChamp(champ) {
        const message = champ.valider(champ.element.value.trim());
        champ.erreur.textContent = message;
        champ.element.setAttribute('aria-invalid', String(Boolean(message)));
        return message === '';
    }

    champs.forEach((champ) => {
        champ.element.addEventListener('blur', () => validerChamp(champ));
        champ.element.addEventListener('input', () => {
            if (champ.element.getAttribute('aria-invalid') === 'true') {
                validerChamp(champ);
            }
        });
    });

    formulaire.addEventListener('submit', (evenement) => {
        evenement.preventDefault();
        const resultats = champs.map(validerChamp);

        if (!resultats.every(Boolean)) {
            statut.textContent = '';
            champs.find((champ, index) => !resultats[index]).element.focus();
            return;
        }

        const dateFormatee = new Date(`${champDate.value}T12:00:00`).toLocaleDateString('fr-FR', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        });
        statut.textContent = `Réservation enregistrée pour ${champNom.value.trim()} : `
            + `${champPersonnes.value} personne(s), ${dateFormatee}, ${champService.value}.`;

        formulaire.reset();
        champPersonnes.value = '2';
        champDate.min = aujourdHui;
        champs.forEach((champ) => {
            champ.erreur.textContent = '';
            champ.element.removeAttribute('aria-invalid');
        });
    });
}

/* ---------- 3. Section active dans la navigation ---------- */

function initialiserNavigationActive() {
    const liens = document.querySelectorAll('.navigation__liste a[href^="#"]');
    const sections = Array.from(liens)
        .map((lien) => document.querySelector(lien.getAttribute('href')))
        .filter(Boolean);

    if (!('IntersectionObserver' in window)) {
        return;
    }

    const observateur = new IntersectionObserver((entrees) => {
        entrees.forEach((entree) => {
            if (!entree.isIntersecting) {
                return;
            }
            liens.forEach((lien) => {
                if (lien.getAttribute('href') === `#${entree.target.id}`) {
                    lien.setAttribute('aria-current', 'true');
                } else {
                    lien.removeAttribute('aria-current');
                }
            });
        });
    }, { rootMargin: '-25% 0px -60% 0px' });

    sections.forEach((section) => observateur.observe(section));
}

/* ---------- Utilitaire : date locale au format AAAA-MM-JJ ---------- */

function dateLocaleISO(date) {
    const annee = date.getFullYear();
    const mois = String(date.getMonth() + 1).padStart(2, '0');
    const jour = String(date.getDate()).padStart(2, '0');
    return `${annee}-${mois}-${jour}`;
}
