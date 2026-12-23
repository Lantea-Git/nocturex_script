// ==UserScript==
// @name         Newfag detecor
// @version      4.2.0
// @description  Affiche l'ancienneté des pseudos qui le cachent
// @author       NocturneX
// @match        *://www.jeuxvideo.com/profil/*?mode=infos
// @icon         http://image.noelshack.com/fichiers/2017/15/1491900495-7.png
// @downloadURL  https://raw.githubusercontent.com/Lantea-Git/nocturex_script/main/newfag_detector.user.js
// @updateURL    https://raw.githubusercontent.com/Lantea-Git/nocturex_script/main/newfag_detector.user.js
// @grant        none
// ==/UserScript==

(() => {
  if (document.querySelector('.img-erreur')) return;

  const searchAndDisplay = async (col) => {
    const alreadyDisplayed = [...col.querySelectorAll('.info-lib')].find((div) => div.textContent.trim() === 'Membre depuis :');
    if (alreadyDisplayed) return;

    const pseudoName = location.pathname.split('/').pop()?.toLowerCase();

    if (!pseudoName) {
      throw new Error('Impossible de récupérer le pseudo');
    }

    const newFagBloc = document.createElement('div');
    newFagBloc.classList.add('bloc-default-profil');
    newFagBloc.innerHTML = `
      <div class="bloc-default-profil-header">
        <h2>Newfag Detector</h2>
      </div>
      <div class="bloc-default-profil-body">
        <ul class="display-line-lib">
          <li>
            <div class="info-lib">Membre depuis :</div>
            <div class="info-value"></div>
          </li>
        </ul>
      </div>`;
      const colFirstBloc = col.firstElementChild;
      const colFirstBlocIsBadge = colFirstBloc?.querySelector('.hauts-faits');
      (colFirstBloc && !colFirstBlocIsBadge) ? colFirstBloc.after(newFagBloc) : col.prepend(newFagBloc);

    const updateBloc = (html) => (newFagBloc.querySelector('.info-value').innerHTML = html);

    const updateBlocError = (message) => updateBloc(`${message || 'La date de création du pseudo n\'a pas pu être estimée.'}`);

    updateBloc(`Newfag Detector cherche ...`);

    console.log('Newfag Detector: Requête le pseudo', pseudoName);
    let nbDays;
    try {
      const urlProfilApi = `https://api.jeuxvideo.com/profil/${pseudoName}.html?format=json`;
      const response = await fetch(urlProfilApi)
        .catch(() => new Promise(r => setTimeout(r, 3000))
        .then(() => fetch(urlProfilApi)));
      const profile = await response.json();
      nbDays = parseInt(profile.profileInfos?.age_alias);
      if (Number.isNaN(nbDays)) throw new Error('age_alias manquant ou invalide');
      console.log('Newfag Detector: Date trouvée', nbDays, 'jours pour le pseudo', pseudoName);
    } catch (e) {
      console.log('Newfag Detector: Erreur requête', e);
      updateBlocError();
      return;
    }

    const creationDate = new Date();
    creationDate.setDate(creationDate.getDate() - nbDays);

    const displayNumber = (number) => number.toLocaleString("de-DE");
    const displayDate = (date) => new Date(date)
     .toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

    updateBloc(`${displayDate(creationDate)} (${displayNumber(nbDays)} jours)`);

  };

  const alertDanger = document.querySelector('#page-profil .alert.alert-danger');
  if (alertDanger?.textContent.trim() === 'Le pseudo est banni.') {
    setTimeout(() => {
      const jvCdvBody = document.querySelector('.jvcdv-body') || alertDanger.parentNode;
      if (!jvCdvBody) return;

      let col = jvCdvBody.querySelector('.col-lg-6, .col-md-6');
      if (!col) {
        col = document.createElement('div');
        col.classList.add('col-lg-6');
        jvCdvBody.after(col);
      }

      searchAndDisplay(col);
    }, 2000);
    return;
  }

  searchAndDisplay(document.querySelector('#page-profil > .layout__content > .row > .col-lg-6'));
})();
