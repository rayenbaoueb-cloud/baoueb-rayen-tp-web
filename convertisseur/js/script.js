/* ==========================================================================
   Convertisseur d'unités et de devises — Comportement JavaScript
   Quatre catégories : longueur, masse, température et devises.
   Les facteurs et taux sont regroupés dans l'objet CATEGORIES ci-dessous.
   ========================================================================== */

'use strict';

const CATEGORIES = {
    longueur: {
        libelle: 'Longueur',
        uniteReference: 'm',
        unites: [
            { code: 'mm', symbole: 'mm', libelle: 'Millimètre', facteur: 0.001 },
            { code: 'cm', symbole: 'cm', libelle: 'Centimètre', facteur: 0.01 },
            { code: 'm', symbole: 'm', libelle: 'Mètre', facteur: 1 },
            { code: 'km', symbole: 'km', libelle: 'Kilomètre', facteur: 1000 },
            { code: 'po', symbole: 'po', libelle: 'Pouce', facteur: 0.0254 },
            { code: 'pi', symbole: 'pi', libelle: 'Pied', facteur: 0.3048 },
            { code: 'mi', symbole: 'mi', libelle: 'Mile', facteur: 1609.344 }
        ]
    },
    masse: {
        libelle: 'Masse',
        uniteReference: 'kg',
        unites: [
            { code: 'mg', symbole: 'mg', libelle: 'Milligramme', facteur: 0.000001 },
            { code: 'g', symbole: 'g', libelle: 'Gramme', facteur: 0.001 },
            { code: 'kg', symbole: 'kg', libelle: 'Kilogramme', facteur: 1 },
            { code: 't', symbole: 't', libelle: 'Tonne', facteur: 1000 },
            { code: 'lb', symbole: 'lb', libelle: 'Livre', facteur: 0.45359237 },
            { code: 'oz', symbole: 'oz', libelle: 'Once', facteur: 0.028349523125 }
        ]
    },
    temperature: {
        libelle: 'Température',
        uniteReference: 'C',
        unites: [
            { code: 'C', symbole: '°C', libelle: 'Celsius' },
            { code: 'F', symbole: '°F', libelle: 'Fahrenheit' },
            { code: 'K', symbole: 'K', libelle: 'Kelvin' }
        ]
    },
    devises: {
        libelle: 'Devises',
        uniteReference: 'TND',
        // Taux indicatifs : nombre d'unités de la devise pour 1 TND.
        unites: [
            { code: 'TND', symbole: 'TND', libelle: 'Dinar tunisien', taux: 1 },
            { code: 'EUR', symbole: 'EUR', libelle: 'Euro', taux: 0.30 },
            { code: 'USD', symbole: 'USD', libelle: 'Dollar américain', taux: 0.33 },
            { code: 'GBP', symbole: 'GBP', libelle: 'Livre sterling', taux: 0.26 },
            { code: 'MAD', symbole: 'MAD', libelle: 'Dirham marocain', taux: 3.30 },
            { code: 'DZD', symbole: 'DZD', libelle: 'Dinar algérien', taux: 43.50 }
        ]
    }
};

const formulaire = document.getElementById('formulaire-conversion');
const selectCategorie = document.getElementById('categorie');
const champValeur = document.getElementById('valeur');
const selectSource = document.getElementById('unite-source');
const selectCible = document.getElementById('unite-cible');
const boutonInverser = document.getElementById('bouton-inverser');
const erreurValeur = document.getElementById('erreur-valeur');
const sortieResultat = document.getElementById('resultat');
const detailResultat = document.getElementById('detail-resultat');
const grilleTableaux = document.getElementById('grille-tableaux');

formulaire.addEventListener('submit', (evenement) => evenement.preventDefault());
selectCategorie.addEventListener('change', () => {
    remplirUnites();
    convertir();
});
champValeur.addEventListener('input', convertir);
selectSource.addEventListener('change', convertir);
selectCible.addEventListener('change', convertir);
boutonInverser.addEventListener('click', () => {
    const sourcePrecedente = selectSource.value;
    selectSource.value = selectCible.value;
    selectCible.value = sourcePrecedente;
    convertir();
});

/* ---------- Remplissage des listes déroulantes ---------- */

function obtenirUnite(code, categorie) {
    return CATEGORIES[categorie].unites.find((unite) => unite.code === code);
}

function remplirUnites() {
    const categorie = selectCategorie.value;
    const unites = CATEGORIES[categorie].unites;

    [selectSource, selectCible].forEach((select) => {
        select.replaceChildren();
        unites.forEach((unite) => {
            const option = document.createElement('option');
            option.value = unite.code;
            option.textContent = `${unite.libelle} (${unite.symbole})`;
            select.append(option);
        });
    });

    selectSource.value = unites[0].code;
    selectCible.value = unites[1].code;
}

/* ---------- Conversion ---------- */

function convertir() {
    const categorie = selectCategorie.value;
    const texte = champValeur.value.trim().replace(/\s/g, '').replace(',', '.');
    const valeur = Number(texte);

    if (!texte) {
        afficherErreur('Veuillez saisir une valeur à convertir.');
        return;
    }
    if (!Number.isFinite(valeur)) {
        afficherErreur('Veuillez saisir un nombre valide (ex. 12,5).');
        return;
    }

    effacerErreur();

    const source = obtenirUnite(selectSource.value, categorie);
    const cible = obtenirUnite(selectCible.value, categorie);
    let resultat;

    if (categorie === 'temperature') {
        const enCelsius = versCelsius(valeur, source.code);
        resultat = depuisCelsius(enCelsius, cible.code);
    } else if (categorie === 'devises') {
        resultat = (valeur / source.taux) * cible.taux;
    } else {
        resultat = (valeur * source.facteur) / cible.facteur;
    }

    const resultatFormate = `${formaterNombre(resultat)} ${cible.symbole}`;
    sortieResultat.textContent = resultatFormate;
    detailResultat.textContent = `${formaterNombre(valeur)} ${source.symbole} = ${resultatFormate}`;
}

function versCelsius(valeur, code) {
    if (code === 'F') {
        return (valeur - 32) * 5 / 9;
    }
    if (code === 'K') {
        return valeur - 273.15;
    }
    return valeur;
}

function depuisCelsius(valeurEnCelsius, code) {
    if (code === 'F') {
        return valeurEnCelsius * 9 / 5 + 32;
    }
    if (code === 'K') {
        return valeurEnCelsius + 273.15;
    }
    return valeurEnCelsius;
}

/* ---------- Affichage lisible et gestion des erreurs ---------- */

function formaterNombre(nombre) {
    // toPrecision évite les artefacts flottants du type 0.30000000000000004.
    const propre = Number(nombre.toPrecision(12));
    if (propre !== 0 && Math.abs(propre) < 0.0001) {
        return propre.toExponential(3).replace('.', ',');
    }
    return propre.toLocaleString('fr-FR', { maximumFractionDigits: 6 });
}

function afficherErreur(message) {
    erreurValeur.textContent = message;
    champValeur.setAttribute('aria-invalid', 'true');
    sortieResultat.textContent = '—';
    detailResultat.textContent = 'Corrigez la valeur pour afficher le résultat.';
}

function effacerErreur() {
    erreurValeur.textContent = '';
    champValeur.removeAttribute('aria-invalid');
}

/* ---------- Récapitulatif des catégories ---------- */

function afficherTableaux() {
    grilleTableaux.replaceChildren();

    Object.values(CATEGORIES).forEach((categorie) => {
        const bloc = document.createElement('article');
        bloc.className = 'tableau-unites';

        const titre = document.createElement('h3');
        titre.textContent = categorie.libelle;

        const liste = document.createElement('p');
        liste.textContent = categorie.unites.map((unite) => unite.symbole).join(' · ');

        bloc.append(titre, liste);
        grilleTableaux.append(bloc);
    });
}

/* ---------- Initialisation ---------- */

afficherTableaux();
remplirUnites();
convertir();
