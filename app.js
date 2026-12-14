(() => {
  const cards = window.ORACLE_CARDS || [];
  const stage = document.querySelector('.reading-stage');
  const spread = document.querySelector('#spread');
  const prompt = document.querySelector('#stage-prompt');
  const readingResult = document.querySelector('#reading-result');
  const readingActions = document.querySelector('#reading-actions');
  const shareButton = document.querySelector('#share-reading');
  const shareStatus = document.querySelector('#share-status');
  const reshuffle = document.querySelector('#reshuffle');
  const grid = document.querySelector('#deck-grid');
  let drawn = [];
  let animating = false;

  const escapeHTML = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  function renderReading() {
    const [root, current, opening] = drawn;
    const closings = [
      'Keep the first outcome provisional; let the next pass answer what this one makes visible.',
      'Take one move at a time, and let the work show you what deserves more attention.',
      'Give the idea room to change once it meets its material, context, or audience.',
      'You do not need to resolve every question now. Follow the one that becomes clearer as you work.'
    ];
    const key = [...root.letter, ...current.letter, ...opening.letter].reduce((total, letter) => total + letter.charCodeAt(0), 0);
    const advice = `Let ${root.word} set your starting point: ${root.guidance}. From there, ${current.guidance}, so you can ${opening.guidance}. ${closings[key % closings.length]}`;
    readingResult.innerHTML = `<h2>Your reading</h2><p class="reading-advice">${escapeHTML(advice)}</p>`;
  }

  function illustration(card, index) {
    const seed = card.letter.charCodeAt(0) * 43 + index * 19;
    const count = 8 + (seed % 9);
    const marks = Array.from({length: count}, (_, i) => {
      const x = 20 + ((seed * (i + 7) * 13) % 160);
      const y = 22 + ((seed * (i + 11) * 7) % 210);
      const size = 2 + ((seed + i * 5) % 7);
      const opacity = (0.23 + ((seed + i) % 6) * 0.09).toFixed(2);
      return i % 3 === 0
        ? `<circle cx="${x}" cy="${y}" r="${size}" fill="#e9ba5c" opacity="${opacity}"/>`
        : `<path d="M${x-8} ${y}h16 M${x} ${y-8}v16" stroke="#e9ba5c" stroke-width="1" opacity="${opacity}"/>`;
    }).join('');
    const motifs = [
      '<circle cx="100" cy="124" r="54"/><circle cx="100" cy="124" r="37"/><path d="M60 80l15 15m-6-25 13 14m58 94 22 22"/>',
      '<path d="M48 69h104v112H48zM62 82h76v12H62zm0 23h52v8H62zm0 27 61-28v13l-61 28z"/>',
      '<path d="M57 71v108m14-108v108m14-108v108m14-108v108m14-108v108m14-108v108m14-108v108M48 82h104M48 99h104m-104 17h104m-104 17h104m-104 17h104m-104 17h104"/>',
      '<path d="M45 100c23-43 75-48 111-15 22 20 8 51-12 56-22 7-35-15-23-29 11-12 29-4 26 8m-94 47c20-29 51-34 73-17 17 14 12 37-4 40-14 3-21-12-13-21"/>',
      '<path d="M68 82c0-10 8-18 18-18s18 8 18 18-8 18-18 18-18-8-18-18zm34 40c0-10 8-18 18-18s18 8 18 18-8 18-18 18-18-8-18-18zM67 164l55-58m-45 44h52m-26-26v52"/>',
      '<path d="M49 70h48v49H49zm54 0h48v49h-48zM49 125h48v54H49zm54 0h48v54h-48z"/><path d="M68 94l10-12 10 12-10 12zm53 55 8-12 8 12-8 11z"/>',
      '<path d="M49 68h102v111H49zm11 12h80v56H60zm0 67h80m-80 9h51"/><circle cx="100" cy="108" r="12"/>',
      '<path d="M55 69h90v112H55zm12 11h66v66H67zm17 91h32"/><path d="M83 111c0-11 8-19 17-19s17 8 17 19c0 9-7 13-13 17-3 2-4 5-4 9m0 10v2"/>',
      '<path d="M54 71h92v106H54zm11 11h70v55H65z"/><circle cx="100" cy="108" r="19"/><circle cx="100" cy="108" r="9"/><path d="M100 78v12m0 37v12M70 108h12m37 0h12"/>',
      '<circle cx="63" cy="88" r="9"/><circle cx="139" cy="82" r="9"/><circle cx="96" cy="127" r="9"/><circle cx="145" cy="165" r="9"/><circle cx="58" cy="174" r="9"/><path d="m72 91 56-7m-59 14 22 22m14 1 27-32m-31 45 38 27m-52-24-25 33m29-43h48"/>',
      '<circle cx="100" cy="125" r="42"/><circle cx="100" cy="125" r="25"/><circle cx="100" cy="125" r="5"/><path d="M100 83v-15m30 27 12-9m-4 39h15m-36 30 5 15m-45-7-6 15m-23-46H38m32-38L58 83"/>',
      '<path d="M65 99c8-25 27-29 35-7 8-22 27-18 35 7 8 27-22 46-35 61-13-15-43-34-35-61zm35-7v61m-34-40 34 12 34-12"/>',
      '<path d="M51 145c14-31 28-46 49-46s35 15 49 46M64 158c11-21 22-31 36-31s25 10 36 31M80 171c6-10 12-15 20-15s14 5 20 15"/><path d="M100 67v24m-38-9 17 18m59-18-17 18"/>',
      '<path d="M48 78h35v35H48zm42 0h29v29H90zm36 0h26v42h-26zM48 121h25v47H48zm32-4h45v25H80zm51 10h21v41h-21zM80 147h44v21H80z"/>',
      '<path d="M100 67c-43 0-55 48-21 55 29 6 45-26 25-35-16-7-28 10-18 18 7 6 17 1 17-6m-3 55c40 0 53-46 19-54"/><circle cx="100" cy="125" r="52"/>',
      '<path d="M52 75h96v100H52zm13 13h71v22H65zm0 35h48m-48 12h66m-66 12h40"/><path d="M123 137h18v25h-18z" fill="#e9ba5c" opacity=".3"/>',
      '<path d="M100 74c0-16 24-17 24-1 0 12-24 13-24 31m0 14v2"/><circle cx="100" cy="123" r="49"/><path d="m65 160 13-13 10 8 18-25 13 14 17-22"/>',
      '<path d="m51 91 31-22 24 32-31 22zm55-20 40 13-13 38-40-13zm-50 61 34-14 16 39-34 14zm52 0 38-13 16 42-38 13z"/>',
      '<circle cx="100" cy="125" r="4"/><circle cx="100" cy="125" r="18"/><circle cx="100" cy="125" r="34"/><circle cx="100" cy="125" r="52"/>',
      '<path d="M77 81h46l-7 25v44l15 18H69l15-18v-44zm8 31h30v25H85zM79 157h42"/><path d="M88 100h24"/>',
      '<path d="M52 80c30-21 66-20 96 0M52 111c30-21 66-20 96 0M52 142c30-21 66-20 96 0M52 173c30-21 66-20 96 0"/><path d="m91 81 18 16-18 16m17 0 18 16-18 16"/>',
      '<path d="M48 71h104v108H48zm13 13h78v79H61z"/><path d="M83 145c10-10 24-30 34-42 8-10 18-2 12 7l-23 40c-6 10-18 8-23-5z"/><circle cx="78" cy="99" r="7"/>',
      '<path d="M100 69v112M65 81l70 88M135 81l-70 88M48 125h104M56 99l88 52M144 99l-88 52"/><circle cx="100" cy="125" r="29"/><circle cx="100" cy="125" r="8"/>',
      '<circle cx="63" cy="90" r="7"/><circle cx="137" cy="90" r="7"/><circle cx="100" cy="145" r="7"/><circle cx="61" cy="165" r="7"/><circle cx="140" cy="165" r="7"/><path d="m70 92 60-1m-61 8 27 39m33-39-26 39m-5 14-35 10m43-10 35 11"/>',
      '<path d="M57 169c10-45 34-80 70-103m-12 2 14-7-3 16"/><path d="M54 178h93m-80-14 12-14 12 14m11-13 12-14 12 14"/>',
      '<circle cx="100" cy="125" r="48"/><circle cx="100" cy="125" r="34"/><path d="M100 77v96m-48-48h96m-82-34 68 68m0-68-68 68"/><circle cx="100" cy="125" r="10" fill="#e9ba5c" opacity=".35"/>'
    ];
    return `<svg viewBox="0 0 200 250" aria-hidden="true"><defs><pattern id="lines-${card.letter}" width="12" height="12" patternTransform="rotate(${seed%45})" patternUnits="userSpaceOnUse"><path d="M0 0v12" stroke="#d6a642" stroke-width=".5" opacity=".15"/></pattern></defs><rect width="200" height="250" fill="url(#lines-${card.letter})"/>${marks}<g fill="none" stroke="#edc76d" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".72">${motifs[index]}</g></svg>`;
  }

  function face(card) {
    const index = cards.indexOf(card);
    return `<span class="card-face"><span class="card-topline"><span>ORACLE LEXICON</span><span>${escapeHTML(card.letter)}</span></span><span class="card-illustration">${illustration(card, index)}<span class="card-letter-art">${escapeHTML(card.letter)}</span></span><span class="card-bottom"><span class="card-word">${escapeHTML(card.word)}</span></span><span class="card-description"><strong>${escapeHTML(card.word)}</strong>${card.paragraphs.map(text => `<p>${escapeHTML(text)}</p>`).join('')}</span></span>`;
  }

  function cardDescription(card) {
    return card.paragraphs.map(text => `<p>${escapeHTML(text)}</p>`).join('');
  }

  function buildDeck() {
    grid.innerHTML = cards.map(card => `<article class="mini-card" tabindex="0" aria-label="${escapeHTML(card.letter)} for ${escapeHTML(card.word)}. Focus or hover to read the description."><span class="mini-face"><span class="mini-letter">${escapeHTML(card.letter)}</span><span class="mini-word">${escapeHTML(card.word)}</span><span class="mini-art" aria-hidden="true">${escapeHTML(card.letter)}</span></span><span class="mini-note"><strong>${escapeHTML(card.word)}</strong>${cardDescription(card)}</span></article>`).join('');
  }

  function updateReadingState() {
    const revealed = spread.querySelectorAll('.oracle-card.is-revealed').length;
    if (revealed === 3) {
      prompt.textContent = '';
      readingActions.hidden = false;
      renderReading();
      readingResult.hidden = false;
      stage.classList.add('has-reading');
    } else {
      prompt.textContent = 'Choose a card to begin your reading';
      readingActions.hidden = true;
      readingResult.hidden = true;
      stage.classList.remove('has-reading');
    }
  }

  function setSpreadRevealed(reveal) {
    spread.querySelectorAll('.oracle-card').forEach((button, index) => {
      button.classList.toggle('is-revealed', reveal);
      button.classList.toggle('is-back', !reveal);
      button.classList.remove('awaiting-exit');
      const position = index === 0 ? 'Root' : index === 1 ? 'Current' : 'Opening';
      button.setAttribute('aria-label', reveal
        ? `Card ${drawn[index].word} revealed. Click any card to turn all three back over.`
        : `Reveal all three cards, beginning with ${position}.`);
    });
    updateReadingState();
  }

  function deal(selectedCards = null) {
    if (cards.length < 3) return;
    if (selectedCards?.length === 3) {
      drawn = selectedCards;
    } else {
      const pool = [...cards];
      drawn = [];
      while (drawn.length < 3) drawn.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }
    drawn.forEach((card, index) => {
      const button = spread.querySelector(`[data-position="${index}"] .oracle-card`);
      button.classList.remove('is-revealed');
      button.classList.add('is-back');
      button.setAttribute('aria-label', `Reveal ${index === 0 ? 'the Root' : index === 1 ? 'the Current' : 'the Opening'} card`);
      button.querySelector('.card-front').innerHTML = face(card);
    });
    updateReadingState();
  }

  function cardsFromURL() {
    const selection = new URLSearchParams(location.search).get('reading') || '';
    if (!/^[A-Z]{3}$/.test(selection)) return null;
    const chosen = [...selection].map(letter => cards.find(card => card.letter === letter));
    return chosen.every(Boolean) && new Set(chosen).size === 3 ? chosen : null;
  }

  async function shareCurrentReading() {
    const words = drawn.map(card => `${card.letter} · ${card.word}`).join(' / ');
    const advice = readingResult.querySelector('.reading-advice')?.textContent || '';
    const text = `Oracle Lexicon reading\n${words}\n\n${advice}`;
    const url = new URL(location.href);
    url.searchParams.set('reading', drawn.map(card => card.letter).join(''));
    const shareData = {title: 'Oracle Lexicon reading', text};
    if (location.protocol !== 'file:') shareData.url = url.href;

    try {
      if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
        await navigator.share(shareData);
        shareStatus.textContent = 'Reading shared.';
        window.setTimeout(() => { shareStatus.textContent = ''; }, 2400);
        return;
      }
      const copyText = location.protocol === 'file:' ? text : `${text}\n\n${url.href}`;
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(copyText);
      } else {
        const field = document.createElement('textarea');
        field.value = copyText;
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.append(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        if (!copied) throw new Error('Clipboard unavailable');
      }
      shareStatus.textContent = location.protocol === 'file:' ? 'Reading copied.' : 'Reading and link copied.';
    } catch (error) {
      if (error.name !== 'AbortError') shareStatus.textContent = 'Sharing is unavailable in this browser.';
    }
    window.setTimeout(() => { shareStatus.textContent = ''; }, 2400);
  }

  function shuffleAndLayAgain() {
    if (animating || drawn.length < 3) return;
    animating = true;
    reshuffle.disabled = true;
    shareStatus.textContent = '';
    stage.classList.remove('is-laying', 'is-shuffling', 'is-gathering');
    stage.classList.add('is-collecting');
    setSpreadRevealed(false);
    prompt.textContent = 'Gathering the cards…';
    window.setTimeout(() => {
      stage.classList.remove('is-collecting');
      stage.classList.add('is-gathering');
      window.setTimeout(() => {
        stage.classList.add('is-shuffling');
        prompt.textContent = 'Shuffling the deck…';
        window.setTimeout(() => {
          deal();
          stage.classList.remove('is-shuffling', 'is-gathering');
          stage.classList.add('is-laying');
          window.setTimeout(() => {
            stage.classList.remove('is-laying');
            reshuffle.disabled = false;
            animating = false;
          }, 300);
        }, 360);
      }, 120);
    }, 180);
  }

  buildDeck();
  spread.addEventListener('click', event => {
    const button = event.target.closest('.oracle-card');
    if (!button || animating) return;
    const allRevealed = spread.querySelectorAll('.oracle-card.is-revealed').length === 3;
    const reveal = !allRevealed;
    setSpreadRevealed(reveal);
    if (reveal) button.classList.add('awaiting-exit');
  });
  spread.querySelectorAll('.oracle-card').forEach(button => {
    button.addEventListener('pointerleave', () => button.classList.remove('awaiting-exit'));
    button.addEventListener('blur', () => button.classList.remove('awaiting-exit'));
  });
  reshuffle.addEventListener('click', shuffleAndLayAgain);
  shareButton.addEventListener('click', shareCurrentReading);
  deal(cardsFromURL());
})();
