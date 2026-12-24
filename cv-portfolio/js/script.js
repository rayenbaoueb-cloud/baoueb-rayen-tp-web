/* ==========================================================================
   CV / Portfolio personnel — Comportement JavaScript
   Fonctionnalités :
   1. Mode sombre / clair avec mémorisation dans localStorage
   2. Menu de navigation adaptatif (mobile)
   3. Animation des barres de compétences au défilement
   4. Validation côté client du formulaire de contact
   5. Bouton « retour en haut » et surlignage de la section active
   ========================================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
    initialiserTheme();
    initialiserMenuMobile();
    initialiserCompetences();
    initialiserFormulaireContact();
    initialiserRetourEnHaut();
    initialiserNavigationActive();
});

/* ---------- 1. Mode sombre / clair ---------- */

const CLE_THEME = 'portfolio-theme';

function initialiserTheme() {
    const bouton = document.getElementById('bouton-theme');
    const html = document.documentElement;
    const themeEnregistre = lireStockage(CLE_THEME);
    const themeInitial = themeEnregistre ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

    appliquerTheme(themeInitial);

    bouton.addEventListener('click', () => {
        const nouveauTheme = html.dataset.theme === 'dark' ? 'light' : 'dark';
        appliquerTheme(nouveauTheme);
        ecrireStockage(CLE_THEME, nouveauTheme);
    });

    function appliquerTheme(theme) {
        const estSombre = theme === 'dark';
        html.dataset.theme = theme;
        bouton.setAttribute('aria-pressed', String(estSombre));
        bouton.setAttribute('aria-label', estSombre ? 'Activer le mode clair' : 'Activer le mode sombre');
        bouton.querySelector('.bouton-theme__icone').textContent = estSombre ? '☀' : '☾';
        bouton.querySelector('.bouton-theme__texte').textContent = estSombre ? 'Mode clair' : 'Mode sombre';
    }
}

/* ---------- 2. Menu mobile ---------- */

function initialiserMenuMobile() {
    const bouton = document.getElementById('bouton-menu');
    const liste = document.getElementById('menu-principal');

    const fermer = () => {
        liste.classList.remove('navigation__liste--ouverte');
        bouton.setAttribute('aria-expanded', 'false');
        bouton.setAttribute('aria-label', 'Ouvrir le menu');
    };

    bouton.addEventListener('click', () => {
        const ouvert = liste.classList.toggle('navigation__liste--ouverte');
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

/* ---------- 3. Animation des compétences ---------- */

function initialiserCompetences() {
    const liste = document.getElementById('competences-liste');
    const elements = liste.querySelectorAll('.competence');
    const reduitMouvement = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduitMouvement || !('IntersectionObserver' in window)) {
        return;
    }

    liste.classList.add('competences-animees');

    const observateur = new IntersectionObserver((entrees, observateurCourant) => {
        entrees.forEach((entree) => {
            if (entree.isIntersecting) {
                entree.target.classList.add('competence--visible');
                observateurCourant.unobserve(entree.target);
            }
        });
    }, { threshold: 0.3 });

    elements.forEach((element) => observateur.observe(element));
}

/* ---------- 4. Formulaire de contact ---------- */

function initialiserFormulaireContact() {
    const formulaire = document.getElementById('formulaire-contact');
    const statut = document.getElementById('statut-formulaire');
    const champs = [
        {
            element: document.getElementById('contact-nom'),
            erreur: document.getElementById('erreur-nom'),
            valider: (valeur) => valeur.length >= 2 ? '' : 'Veuillez saisir au moins 2 caractères.'
        },
        {
            element: document.getElementById('contact-email'),
            erreur: document.getElementById('erreur-email'),
            valider: (valeur) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valeur)
                ? ''
                : 'Veuillez saisir une adresse e-mail valide.'
        },
        {
            element: document.getElementById('contact-message'),
            erreur: document.getElementById('erreur-message'),
            valider: (valeur) => valeur.length >= 10
                ? ''
                : 'Votre message doit contenir au moins 10 caractères.'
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

        if (resultats.every(Boolean)) {
            statut.textContent = 'Message validé ! (démo locale : aucun e-mail n’est réellement envoyé)';
            formulaire.reset();
            champs.forEach((champ) => {
                champ.erreur.textContent = '';
                champ.element.removeAttribute('aria-invalid');
            });
        } else {
            statut.textContent = '';
            champs.find((champ, index) => !resultats[index]).element.focus();
        }
    });
}

/* ---------- 5. Retour en haut ---------- */

function initialiserRetourEnHaut() {
    const bouton = document.getElementById('bouton-haut');

    const mettreAJour = () => {
        bouton.classList.toggle('bouton-haut--visible', window.scrollY > 400);
    };

    window.addEventListener('scroll', mettreAJour, { passive: true });
    mettreAJour();

    bouton.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* ---------- 6. Lien de navigation actif ---------- */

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
                const actif = lien.getAttribute('href') === `#${entree.target.id}`;
                if (actif) {
                    lien.setAttribute('aria-current', 'true');
                } else {
                    lien.removeAttribute('aria-current');
                }
            });
        });
    }, { rootMargin: '-25% 0px -60% 0px' });

    sections.forEach((section) => observateur.observe(section));
}

/* ---------- Utilitaires de stockage (résistant au mode privé) ---------- */

function lireStockage(cle) {
    try {
        return window.localStorage.getItem(cle);
    } catch (erreur) {
        return null;
    }
}

function ecrireStockage(cle, valeur) {
    try {
        window.localStorage.setItem(cle, valeur);
    } catch (erreur) {
        // Le stockage est indisponible : le thème reste applicable pour la session.
    }
}
