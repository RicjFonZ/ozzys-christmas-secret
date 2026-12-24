(() => {
'use strict';
const find = (q, root = document) => root.querySelector(q);
const book = find('#book');
const front = find('#cover');
const prev = find('#prev');
const progress = find('#progress');
const speaker = find('#audio');
const fx = find('#fx');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const svg = (name, cls = '') => '<svg class="' + cls + '" aria-hidden="true"><use href="#' + name + '"/></svg>';
const action = (label, icon = '', go = 'next', cls = 'cta') =>
  '<button class="' + cls + '" data-go="' + go + '" type="button">' + (icon ? svg(icon) : '') + label + '</button>';
const decor = '<span class="orn" aria-hidden="true"></span>';
const backdrop = '<div class="scenery" aria-hidden="true"></div>';
const imageSource = name => 'art/' + name + '.webp';

// The invitation never receives the attachment or the destination.
const present = {
  title: 'Um dia inteiro a dois',
  message: '<strong>Golden Rock</strong><br>Alambique Water Spa, Fundão<span class="promise">Desta vez, sou eu que vou atrás de ti.</span>',
  sign: 'Feliz Natal, mamá!'
};
const story = [
  { pic:'cover', step:0 },
  { pic:'janela', art:'poltrona-1', step:1, title:'É sobre o pai…', sound:'sesta',
    words:'Ele pediu-me um favor. Logo a mim, que tenho a missão mais importante desta casa.',
    next:'Que missão, Ozzy?', alt:'O Ozzy acorda na poltrona ao pé da janela.' },
  { pic:'vigia', art:'poltrona-1', step:1, title:'Tomar conta de ti, mamá!',
    words:'Tu levantas-te. Eu levanto as orelhas. Dás dois passos para a cozinha, olhas para trás e dizes…',
    next:'Fica, Ozzy. Já volto!', icon:'paw', alt:'O Ozzy olha para a janela e depois para a cozinha, de orelhas no ar.' },
  { pic:'contar', art:'poltrona-1', step:1, title:'Aguento três segundos.',
    words:'<span class="second"><b>Um…</b> Ainda te vejo daqui.</span>' +
          '<span class="second"><b>Dois…</b> Já só ouço os teus chinelos.</span>',
    next:'Trê… Espera por mim!', icon:'paw', alt:'O Ozzy tenta ficar na poltrona, atento aos passos da mamá.' },
  { pic:'cozinha', step:2, title:'Novo recorde, mamá!',
    words:'Hoje aguentei dois segundos.',
    aside:'Ontem arranquei logo no «fi» de «fica».',
    next:'E as dentadinhas?', alt:'A mamá olha para trás a sorrir. O Ozzy vai mesmo atrás dos chinelos dela.' },
  { pic:'manga', step:2, title:'São convites para brincar!',
    words:'Tu tens o telemóvel. Eu tenho os dentes. Cada um manda mensagens como pode.',
    next:'E quando estamos os três?', alt:'O Ozzy puxa de mansinho a manga da camisola azul da mamá, com uma bola aos pés.' },
  { pic:'familia', step:2, title:'Sabes do que gosto mais?',
    words:'De quando nos sentamos os três no sofá. Tu de um lado, o pai do outro e eu no meu lugar.',
    aside:'Mesmo no meio.', next:'E o favor do pai?', alt:'A família aconchegada no sofá, com o Ozzy entre a mamá e o pai.' },
  { pic:'segredo', step:3, who:'Pai', title:'Ó Ozzy, preciso da tua ajuda.',
    words:'Quero fazer uma surpresa à mamá. Pensei em levá-la a passear e a namorar um bocadinho…',
    next:'A que horas vamos?', alt:'O pai aproxima-se da orelha do Ozzy e conta-lhe um segredo.' },
  { pic:'segredo', step:3, who:'Pai', title:'Bem, Ozzy…',
    words:'Desta vez, queria ir a sós com a mamá.',
    next:'Só os dois?!', alt:'O Ozzy olha de lado para o pai, desconfiado.' },
  { pic:'espanto', step:3, title:'Como assim, só os dois?!',
    words:'E quem é que vai atrás da mamá o dia inteiro?',
    aside:'«Desta vez vou eu», disse o pai.', next:'E tu aceitaste?', alt:'O Ozzy de olhos arregalados e boca aberta.' },
  { pic:'proposta', art:'pose-0', step:4, who:'Pai', offer:1, title:'E se te der um nugete?',
    words:'O Ozzy nem levantou a cabeça.', aside:'«…»', next:'E dois?', alt:'O Ozzy de queixo nas patas, com ar de poucos amigos.' },
  { pic:'proposta', art:'pose-1', step:4, who:'Pai', offer:2, title:'Dois nugetes?',
    words:'Uma orelha levantou-se. A outra ainda estava a pensar.', aside:'«…»', next:'Três?', alt:'O Ozzy levanta as orelhas e olha para o pai.' },
  { pic:'proposta', art:'pose-2', step:4, offer:3, title:'Onde é que assino?',
    words:'Três nugetes e o meu lugar no sofá para sempre.', aside:'Mesmo no meio.', next:'Fechar o acordo', icon:'paw', alt:'O Ozzy lambe o focinho, de olhos bem abertos.' },
  { pic:'acordo', step:4, title:'Negócio fechado!', sound:'pata',
    words:'Dei a pata ao pai. Só que ele escondeu os meus três nugetes na sala. Ajudas-me, mamá?',
    next:'Vamos à procura', icon:'paw', alt:'O Ozzy dá a pata ao pai para fechar o negócio. Em cima da mesa, três nugetes.' },
  { pic:'jogo', step:5 },
  { pic:'pata', art:'pose-3', step:5, title:'Dá cá a pata, mamá!',
    words:'Toca na minha pata para selarmos o acordo.', alt:'O Ozzy estica a pata até ti.' },
  { pic:'carta', step:6, title:'Um acordo é um acordo.',
    words:'Esta carta é para ti, mamá. O pai escreveu. Eu lambi o envelope.',
    next:'Abrir a carta', icon:'post', alt:'O Ozzy traz na boca uma carta vermelha com uma patinha dourada no selo.' },
  { pic:'bilhete', step:6 },
  { pic:'spa', step:7, who:'Pai', title:present.title, words:present.message,
    aside:present.sign, next:'Nós os três', icon:'heart', alt:'A mamá e o pai de roupão, com uma chávena de chá junto à piscina do spa.' },
  { pic:'memoria', art:'familia', step:7, title:'O meu lugar preferido.',
    words:'Mesmo no meio de vocês os dois.', aside:'Feliz Natal, mamá!', next:'E o Ozzy?', icon:'paw', alt:'Os três juntos, no sofá de casa.' },
  { pic:'roupao', step:7, title:'Mamá…',
    words:'A que horas é que vocês voltam?<span class="friend">Tenho aqui um amigo à espera de uma massagem.</span>',
    aside:'Já está de roupão e tudo.', next:'Ver o presente', icon:'heart', alt:'O Ozzy num roupão enorme, com uma toalha na cabeça e uma rodela de pepino num olho.' }
];

const letter = '<section class="page letter" aria-labelledby="heading">' + backdrop +
  '<article class="paper"><div class="stamp" aria-hidden="true">' + svg('paw') + '</div>' +
    '<h2 id="heading" tabindex="-1">Mamá,</h2>' +
    '<p>Adoro a nossa vida a três. Até quando te tento dar um beijo e aparecem duas orelhas no meio.</p>' +
    '<p>Agora que és minha mulher, quero continuar a convidar-te para sair como quando começámos a namorar.</p>' +
    '<p>Neste Natal, pedi ao Ozzy um dia só para nós. Para rir contigo e nos esquecermos das horas.</p>' +
    '<p class="ask">Queres ir namorar comigo?</p>' +
    '<p class="sign">Amo-te, o pai ' + svg('heart') + '</p></article>' +
    action('Claro que sim!', 'heart') + '</section>';

const mail = '<div class="envelopeFx" aria-hidden="true"><div class="mail">' +
    '<div class="lid"></div><div class="notelet">Mamá</div><div class="pocket"></div>' +
    '<div class="wax">' + svg('paw') + '</div></div></div>';
const gameIndex = story.findIndex(s => s.pic === 'jogo');
const giftIndex = story.findIndex(s => s.pic === 'spa');
const found = new Set();
const images = new Map();
let busy = false, current = 0, page = front, playingCut = false, cutTimer = 0, unlockTimer = 0;
const art = src => {
  if (!images.has(src)) {
    const img = new Image();
    img.decoding = 'async';
    img.src = imageSource(src);
    images.set(src,img);
  }
  return images.get(src);
};
// Keep a short lookahead so the opening doesn't compete with the whole book on mobile.
const artworkSets = {
  cover:[], janela:['poltrona-0','poltrona-1','poltrona-2','poltrona-3'],
  contar:['corrida','sala'], jogo:['sala','pose-0','pose-1','pose-2','pose-3','familia'],
  bilhete:['familia']
};
const warmUp = () => {
  for (const scene of story.slice(current,current+3)) {
    (artworkSets[scene.pic] || [scene.art || scene.pic]).forEach(art);
  }
};
function showSound(active, enabled) {
  const label = active ? 'Desligar o som' : enabled ? 'Iniciar a música' : 'Ligar o som';
  playingSound = active;
  if (speaker.getAttribute('aria-label') === label) return;
  speaker.innerHTML = svg(active ? 'sound' : enabled ? 'ready' : 'muted');
  speaker.setAttribute('aria-pressed',String(enabled));
  speaker.setAttribute('aria-label',label);
}
// Remember the action the user saw, even if the tap itself unlocks Web Audio.
let playingSound = false, turnOn;
speaker.onpointerdown = () => { turnOn = !playingSound; };
speaker.onpointercancel = () => { turnOn = undefined; };
speaker.onclick = event => {
  soundtrack.setEnabled(event.detail && turnOn !== undefined ? turnOn : !playingSound);
  turnOn = undefined;
};
soundtrack.start(showSound);
function unlockMusic(event) {
  if (!speaker.contains(event.target)) soundtrack.interact();
}
document.addEventListener('touchend', unlockMusic, {capture:true, passive:true});
document.addEventListener('click', unlockMusic, true);
const chapters = find('#chapters');
const parts = [
  ['De orelhas no ar','Já experimentaste tocar no vidro da janela?'],
  ['Sempre atrás de ti','Há um íman em forma de coração no frigorífico…'],
  ['Ao ouvido do Ozzy','Três festinhas valem um beijinho.'],
  ['O negócio do ano','Experimenta coçar-me atrás da orelha.'],
  ['A caça aos nugetes','O comando do pai também muda de canal.'],
  ['Correio especial','Na carta até pus o meu selo.'],
  ['O nosso Natal','As fotografias também têm costas…']
].map(([label,tip],i)=>({label,tip,index:story.findIndex(scene=>scene.step===i+1)}));
const visited = new Set();
const gameStep=story[gameIndex].step;
progress.innerHTML = ('<i aria-hidden="true">'+svg('paw')+'</i>').repeat(parts.length)+'<span aria-hidden="true"></span>';
function updateControls() {
  const step = story[current].step;
  if(step)visited.add(step);
  else visited.clear();
  prev.hidden = progress.hidden = !step;
  progress.setAttribute('aria-label','Ver capítulos. Parte '+step+' de '+parts.length);
  [...progress.querySelectorAll('i')].forEach((el,i) => {
    el.classList.toggle('lit',i+1 < step);
    el.classList.toggle('here',i+1 === step);
  });
}
function openChapters() {
  if(!current || playingCut || page.classList.contains('opening') || chapters.open)return;
  const step=story[current].step;
  const list=find('ol',chapters);
  list.innerHTML=parts.map(({label,index},i)=>{
    const seen=visited.has(i+1) && (i+1<=gameStep || found.size===3 || voucher.testOnly);
    if(!seen)return '<li class="unread"><span>'+svg('paw')+'</span>Por descobrir</li>';
    const scene=story[index];
    const thumb=scene.pic==='jogo'?'sala':scene.art||scene.pic;
    return '<li><button type="button" data-part="'+(i+1)+'"'+(step===i+1?' aria-current="step"':'')+'>'+
      '<img alt="" src="'+imageSource(thumb)+'"><span>'+label+'</span>'+
      (step===i+1?svg('paw'):'<i aria-hidden="true"></i>')+'</button></li>';
  }).join('');
  find('.whisper',chapters).textContent=parts[step-1].tip;
  chapters.showModal();
  list.scrollTop=0;
  find('[aria-current]',chapters)?.scrollIntoView({block:'nearest'});
}
progress.onclick=openChapters;
chapters.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button){
    if(event.target===chapters){
      const r=chapters.getBoundingClientRect();
      if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)chapters.close();
    }
    return;
  }
  chapters.close();
  const part=Number(button.dataset.part);
  if(!visited.has(part))return;
  const index=parts[part-1].index;
  if(index!==current)change(index);
});
function details(pic) {
  if (pic === 'janela' || pic === 'vigia' || pic === 'contar') {
    let flakes = '';
    for (let i=0;i<34;i++) flakes += '<i style="left:'+(i*53%99)+'%;animation-delay:-'+(i*.97%7).toFixed(2)+'s;animation-duration:'+(3+i%5)+'.5s;opacity:'+(.35+i%7*.09).toFixed(2)+'"></i>';
    return '<div class="snow" aria-hidden="true">'+flakes+'</div>';
  }
  if (pic === 'espanto') return '<svg class="gasp-lines" viewBox="0 0 75 78" aria-hidden="true"><path d="M17 72Q7 49 14 35Q20 44 17 72M27 67Q32 24 48 10Q54 26 27 67M38 69Q51 46 69 47Q64 57 38 69"/></svg>';
  if (pic === 'spa' || pic === 'roupao') return '<div class="steam" aria-hidden="true"><i></i><i></i><i></i></div>';
  if (pic === 'carta') return '<button class="wax-seal" type="button" aria-label="Abrir pelo selo da carta" data-go="next"><i class="highlight"></i></button>';
  return '';
}
function sceneHTML(s) {
  const father = s.who === 'Pai';
  const soundMark = svg(father ? 'heart' : 'paw');
  const end = s.pic === 'roupao';
  const palm = s.pic === 'pata';
  return '<section class="page scene' + (palm ? ' palm' : '') + '" data-scene="' + s.pic + '" aria-labelledby="heading" style="--art:url(' + imageSource(s.art || s.pic) + ')">' +
    backdrop + '<div class="frame"><div class="shot">' +
    palco.artwork(s,details(s.pic)) + '</div></div>' +
    '<div class="dialogue"><div class="role">' + decor + soundMark + (s.who || 'Ozzy') + decor + '</div>' +
    (s.offer ? '<div class="offer" aria-hidden="true">'+svg('biscuit').repeat(s.offer)+'</div>' : '') +
    '<h2 id="heading" tabindex="-1">' + s.title + '</h2><p>' + s.words + '</p>' +
    (s.aside ? '<p class="reply"' + (end?' role="status"':'') + '>' + s.aside + '</p>' : '') +
    '<div class="actions">' + (palm ? action('Jogar outra vez','','searchAgain','simple') : action(s.next, s.icon, end ? 'gift' : 'next')) +
    (s.pic==='spa' ? '<div class="delivery" aria-live="polite"></div>' : '') +
    (end ? action('Voltar ao início','','reset','simple') : '') + '</div></div></section>';
}
function render(html, focus = true) {
  const old = page;
  const template = document.createElement('template');
  if (html) template.innerHTML = html;
  page = html ? template.content.firstElementChild : front;
  if (old === page) return;
  old.removeAttribute('aria-labelledby');
  const oldTitle = find('h2',old);
  if (oldTitle) oldTitle.removeAttribute('id');
  old.classList.add('gone');
  old.inert = true;
  page.classList.remove('gone');
  page.inert = false;
  page.classList.add('newPage');
  if (page === front) page.setAttribute('aria-labelledby','book-title');
  book.append(page);
  resume();
  if (focus) find('h1,h2',page)?.focus({preventScroll:true});
  setTimeout(() => { if (old !== page) old.remove(); },motion.matches ? 0 : 470);
}
function chase() {
  playingCut = true;
  soundtrack.cue('corrida');
  render('<section class="page chase" aria-label="O Ozzy corre atrás da mamá até à cozinha.">' + backdrop +
    '<div class="cut"><img src="art/sala.webp" alt="">' + palco.lights('sala') +
    '<div class="dash"><div class="runner"></div></div></div></section>',false);
  cutTimer=setTimeout(()=>change(current+1),1510);
}
function change(index) {
  if (index < 0 || index >= story.length) return;
  clearTimeout(unlockTimer);
  clearTimeout(cutTimer);
  playingCut = false;
  const forward = index > current;
  current = index;
  const scene = story[index];
  updateControls();
  soundtrack.scene(scene.pic);
  fx.replaceChildren();
  if (index === 0) {
    found.clear();
    render(null);
  } else if (index === gameIndex) {
    render(gameHTML());
    updateRoom();
  } else if (scene.pic === 'bilhete') {
    render(letter);
    if (forward && !motion.matches) {
      page.classList.add('opening');
      page.insertAdjacentHTML('beforeend',mail);
      const envelope = find('.envelopeFx',page);
      setTimeout(() => { envelope.parentElement?.classList.remove("opening"); envelope.remove(); },1800);
    }
  } else {
    render(sceneHTML(scene));
    if (scene.pic === 'contar' && forward && !motion.matches) {
      page.classList.add('counting');
      soundtrack.cue('contar');
    }
    if (scene.pic === 'spa') {
      voucher.mount(find('.delivery',page), svg('post'));
      voucher.photograph();
    }
    if (scene.pic === 'memoria') palco.portrait(page,voucher.photograph());
    if (scene.pic === 'espanto') soundtrack.effect('gasp');
    else if (scene.sound) soundtrack.cue(scene.sound);
    else if (scene.pic === 'spa' && forward) celebrate();
  }
  const warm = {vigia:['contar','corrida'],familia:['segredo'],espanto:['pata'],
    jogo:['nugete','pata'],carta:['carta'],bilhete:['spa'],spa:['memoria'],memoria:['fim']};
  if (warm[scene.pic]) soundtrack.prepare(...warm[scene.pic]);
  warmUp();
  busy = true;
  unlockTimer = setTimeout(() => {busy = false;}, scene.pic === 'bilhete' && forward && !motion.matches ? 1340 : 285);
}
function navigate(go) {
  if (busy) return;
  if (go === 'prev') return change(playingCut ? current : current - 1);
  if (playingCut) return;
  if (go === 'reset') return change(0);
  if (go === 'gift') return change(giftIndex);
  if (go === 'paw') return highFive();
  if (go === 'hint') return giveHint();
  if (go === 'searchAgain') {
    found.clear();
    return change(gameIndex);
  }
  if (go !== 'next') return;
  if (current === gameIndex && page.dataset.gameDone !== 'true') return;
  if (story[current].pic === 'pata') return highFive();
  if (story[current].pic === 'contar' && !motion.matches) {
    if (getComputedStyle(find('.actions',page)).visibility === 'hidden') return;
    return chase();
  }
  change(current+1);
}
prev.onclick = () => navigate('prev');
book.addEventListener('click', event => {
  if (event.target.closest('.pet') || event.target.closest('.gone')) return;
  const el = event.target.closest('[data-go]');
  if (el) return navigate(el.dataset.go);
  if (current === gameIndex) {
    const target = event.target.closest('.hotspot');
    if (target) trySpot(target);
    else if (!busy && event.target.closest('.hunt') && found.size < 3) {
      feedback('Aí só encontrei migalhas… Tenta outro sítio, mamá.');
      soundtrack.effect('no');
    }
    return;
  }
  if (current === 0 && event.target.closest('.keyart') && !event.target.closest('.pet')) {
    const rect = find('.keyart').getBoundingClientRect();
    const x = (event.clientX - rect.x)/rect.width, y = (event.clientY - rect.y)/rect.height;
    const portrait = matchMedia('(max-aspect-ratio: 1/1)').matches;
    if (portrait ? (y > .69 && y < .82) : (x > .43 && y > .79)) return navigate('next');
    if (portrait ? (y > .3 && y < .69) : (x > .43 && y > .03 && y < .79)) {
      spark(event.clientX,event.clientY,6,'heart');
    }
  }
});
document.addEventListener('keydown', e => {
  if (chapters.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if (e.key==='Escape') {
    const list=find('.groceries:not([hidden])',page);
    if(list)list.click();
    return;
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') soundtrack.play();
  if (e.key === 'ArrowLeft') navigate('prev');
  if (e.key === 'ArrowRight' && current < story.length-1) navigate('next');
});
palco.install(book,front,spark,motion);

// Leave the screen edges to the browser. A stroke on Ozzy is never a page turn.
function pageTurns(root,turn) {
  let drag=null;
  root.addEventListener('pointerdown',e=>{
    drag=null;
    if(e.isPrimary===false || e.button!==0 || e.clientX<24 || e.clientX>innerWidth-24)return;
    const scene=e.target.closest('.scene');
    if(!scene || e.target.closest('button,a,.delivery,.print,.gone') ||
       ['pata','roupao'].includes(scene.dataset.scene))return;
    drag={scene,id:e.pointerId,x:e.clientX,y:e.clientY};
  },{passive:true});
  root.addEventListener('pointercancel',()=>{drag=null;},{passive:true});
  root.addEventListener('pointerup',e=>{
    const d=drag;
    drag=null;
    if(!d || d.id!==e.pointerId || !d.scene.isConnected || d.scene.inert)return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(Math.abs(dx)<Math.max(58,Math.min(innerWidth*.16,110)) || Math.abs(dx)<Math.abs(dy)*1.8)return;
    turn(dx<0?'next':'prev');
  },{passive:true});
}
pageTurns(book,go=>{
  if(busy || playingCut || chapters.open)return;
  soundtrack.interact();
  const old=page;
  navigate(go);
  if(old!==page && !motion.matches)find('.dialogue',page)?.animate?.([
    {translate:(go==='next'?22:-22)+'px 0'},{translate:'0 0'}
  ],{duration:380,easing:'ease-out'});
});
art('poltrona-0');
art('poltrona-1');
if (document.readyState === 'complete') warmUp();
else window.addEventListener('load',warmUp,{once:true});

// Bounds expressed as a percentage of the square scene. They follow it when the screen rotates.
const spots = [
  ['plant','Planta no aparador',93.8,31,12.4,15,'Há duas coisas verdes no aparador. Uma delas não tem luzes…'],
  ['slippers','Chinelos vermelhos',23.5,79.7,21,14,'Lembras-te do que ouvi quando foste à cozinha?'],
  ['cushion','Almofada do Pai Natal',88.4,53,22.9,20.3,'Hoje há um senhor de barbas no sofá. E não é o pai.'],
  ['controller','Comando do pai',52,59,15,12,''],
  ['ball','Bola de ténis',65.7,80.8,13,12,'Atira! Atira! Espera… primeiro os nugetes.'],
  ['gift','Presente vermelho',38.9,46.6,12.8,11.7,'Esse tem laço. Os meus presentes costumam ter cheiro a frango.'],
  ['pine','Árvore de Natal',82.5,27.7,11.5,19,'Pedi um desejo à estrela. Não posso dizer qual é…'],
  ['television','Televisão',14.6,41.8,20.3,24.5,'Olha, mamá! Está a dar o meu filme preferido. Nós os três!'],
  ['records','Discos e guitarras',16.5,14.4,31,17,'Nos discos do pai, ele faz a guitarra e eu faço os coros. Auuuu!'],
  ['pictures','Quadros na parede',50.6,20,20.5,18.3,'Esta senhora viu tudo. Mas não diz uma palavra.'],
  ['lamp','Candeeiro',34.1,27.7,10,11.5,'Luz já temos. Falta o meu lanche!'],
  ['sofa','Almofadas do canto',64.3,39.7,16.3,12.6,'Aqui é bom para uma sesta. Espreita a almofada vermelha.']
].map(([id,label,x,y,w,h,comment],i) => ({id,label,x,y,w,h,comment,treasure:i<3}));
const hiding = spots.filter(s => s.treasure);
const channels=[
  ['family','Olha, mamá! Está a dar o meu filme preferido. Nós os três!'],
  ['weather','A meteorologia prevê chuva de nugetes. Finalmente, boas notícias!'],
  ['nap','Um documentário sobre animais selvagens. Olha, sou eu a dormir!']
];
function tune(room,button) {
  const tv=find('[data-at="television"]',room);
  if(button===tv && room.classList.contains('on-air')){
    room.classList.remove('on-air');
    tv.setAttribute('aria-pressed','false');
    return 'Pronto, acabou o filme. Agora, onde é que eu ia?';
  }
  const i=button===tv ? 0 : (channels.findIndex(([id])=>id===room.dataset.channel)+1 || 1)%channels.length;
  const [id,message]=channels[i];
  room.classList.add('on-air');
  room.dataset.channel=id;
  tv.setAttribute('aria-pressed','true');
  return message;
}
function gameHTML() {
  const targets = spots.map((s,i) =>
    '<button type="button" class="hotspot" ' + (s.id==='television'?'aria-pressed="false" ':'') + 'data-at="' + s.id + '" aria-label="' + s.label +
    '" style="left:' + s.x + '%;top:' + s.y + '%;width:' + s.w + '%;height:' + s.h + '%;--lag:-' + (i*3.47 % 4.2).toFixed(2) + 's">' +
    svg('star','glint') + '</button>').join('');
  return '<section class="page game" aria-labelledby="heading">' + backdrop +
    '<div class="game-header"><h2 id="heading" tabindex="-1">A caça aos nugetes</h2>' +
    '<div class="tally" role="img">' + ('<div class="slot">' + svg('biscuit') + '</div>').repeat(3) + '</div></div>' +
    '<div class="hunt" role="group" aria-label="Explorar a sala"><img src="art/sala.webp" alt="A nossa sala de Natal, com o sofá, a televisão e a mesa de centro.">' +
    '<i class="tv-screen" aria-hidden="true">'+svg('biscuit').repeat(5)+'</i><i class="lamp-light" aria-hidden="true"></i>' +
    '<span class="notes" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i></span>'+palco.lights('sala') + targets + '</div>' +
    '<div class="game-note"><div class="react"><img class="mood" alt="" src="art/pose-0.webp"><p id="response" role="status" aria-live="polite"></p></div><div id="options">' +
    action('Dá-me uma pista','tip','hint','simple') + '</div></div></section>';
}
function feedback(message) {
  const el = find('#response',page);
  if (!el) return;
  el.textContent = message;
  if (!motion.matches && el.animate) el.animate([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0px)'}],{duration:270,easing:'ease-out'});
}
function removeHint() {
  const hint = find('[aria-describedby="response"]',page);
  if (hint) {
    hint.classList.remove('focused');
    hint.removeAttribute('aria-describedby');
    const button = find('[data-go="hint"]',page);
    if (button) button.innerHTML = svg('tip') + 'Dá-me uma pista';
  }
}
function giveHint() {
  const next = hiding.find(s => !found.has(s.id));
  if (!next) return;
  const target = find('[data-at="' + next.id + '"]',page);
  if (!target.hasAttribute('aria-describedby')) {
    target.setAttribute('aria-describedby','response');
    feedback(next.comment);
    find('[data-go="hint"]',page).innerHTML = svg('paw') + 'Mostra-me onde';
  } else {
    target.classList.add('focused');
    feedback('Aqui, mamá! ' + ({plant:'Espreita o vaso ao lado da árvore.',slippers:'Vê dentro dos teus chinelos.',cushion:'Levanta a almofada do Pai Natal.'})[next.id]);
    target.focus({preventScroll:true});
  }
  soundtrack.effect('hint');
}
function updateRoom() {
  const size = found.size;
  if (page.dataset.gameDone === 'true') return;
  find('.tally',page).setAttribute('aria-label',size + ' de 3 nugetes encontrados');
  [...page.querySelectorAll('.slot')].forEach((el,i) => el.classList.toggle('won',i < size));
  for (const id of found) {
    const target = find('[data-at="' + id + '"]',page);
    if (!target || target.disabled) continue;
    target.disabled = true;
    target.classList.add('found');
    target.setAttribute('aria-label',target.getAttribute('aria-label') + ', nugete encontrado');
    target.innerHTML = '<span class="mark">' + svg('paw') + '</span>';
  }
  feedback([
    'O pai escondeu três nugetes. Toca nos objetos da sala para os procurares.',
    'Um! Sabia que o meu nariz não me enganava. Faltam dois.',
    'Já temos dois, mamá! Só falta um.',
    'Os três! És a minha humana preferida. Mas não digas nada ao pai.'
  ][size]);
  const mood=find('.mood',page);
  mood.src=imageSource('pose-'+size);
  if (size && !motion.matches) mood.animate?.([{transform:'scale(.85)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:420});
  if (size === 3) {
    page.dataset.gameDone = 'true';
    find('#options',page).innerHTML = action('Fica entre nós, Ozzy!', 'paw');
  }
}
function highFive() {
  if (found.size!==3 || page.dataset.scene!=='pata' || playingCut) return;
  playingCut=true;
  const paw=find('.high-five',page);
  const pt=middle(paw);
  page.classList.add('signed');
  paw.disabled=true;
  soundtrack.cue('pata');
  spark(pt.x,pt.y,14,'heart');
  find('h2',page).textContent='Combinado!';
  find('.dialogue p',page).textContent='O pai deixou-te uma coisa…';
  cutTimer=setTimeout(()=>change(current+1),motion.matches ? 50 : 1080);
}
function middle(element) {
  const rect = element.getBoundingClientRect();
  return {x:rect.x + rect.width/2,y:rect.y + rect.height/2};
}
function trySpot(el) {
  if (busy || el.disabled) return;
  const spot = spots.find(s => s.id === el.dataset.at);
  if (!spot || found.has(spot.id)) return;
  removeHint();
  const at = middle(el);
  if (!spot.treasure) {
    const room = find('.hunt',page);
    let message = spot.comment;
    if (spot.id === 'television' || spot.id === 'controller') {
      message=tune(room,el);
    } else if(spot.id==='records' || spot.id==='pine') {
      if(spot.id==='pine' && room.dataset.wish)message='Pronto, digo. Pedi um quarto nugete.';
      if(spot.id==='pine')room.dataset.wish='true';
      if(!motion.matches){
        const anim=spot.id==='pine'?'wishing':'singing';
        room.classList.remove(anim);
        void room.offsetWidth;
        room.classList.add(anim);
      }
    } else if (spot.id === 'lamp' && !motion.matches) {
      find('.lamp-light',room).animate?.([{opacity:0},{opacity:1,offset:.24},{opacity:0}],{duration:1250});
    }
    feedback(message);
    if (spot.id === 'ball') soundtrack.cue('bola');
    else if (!['television','controller','lamp','records','pine'].includes(spot.id)) soundtrack.effect('no');
    if (spot.id === 'ball') bounce(at);
    else spark(at.x,at.y,4,'star');
    return;
  }
  const pos = found.size;
  const target = middle(page.querySelectorAll('.slot')[pos]);
  found.add(spot.id);
  // Claim the spot on this tap. Flight and sparkles must not overwrite a later hint.
  updateRoom();
  soundtrack.cue('nugete');
  spark(at.x,at.y,11,'star');
  if (motion.matches || !fx.animate) return;
  const bone = document.createElement('span');
  bone.className = 'float-cookie';
  bone.innerHTML = svg('biscuit');
  bone.style.left = (at.x - 29) + 'px';
  bone.style.top = (at.y - 20) + 'px';
  fx.append(bone);
  const x = target.x-at.x, y = target.y-at.y;
  bone.animate([
    {transform:'scale(.42) rotate(-35deg)'},
    {transform:'translate(0,-29px) scale(1.48) rotate(-12deg)',offset:.31},
    {transform:'translate('+(x*.43+17)+'px,'+(y*.57-41)+'px) scale(1.13) rotate(9deg)',offset:.67},
    {transform:'translate('+x+'px,'+y+'px) scale(.71) rotate(-12deg)'}
  ],{duration:600,easing:'ease-in-out',fill:'forwards'}).onfinish = () => {
    bone.remove();
    if (page.contains(el)) spark(target.x,target.y,6,'star');
  };
}

function spark(x,y,count,kind) {
  if (motion.matches || !fx.animate) return;
  for (let i=0;i<count;i++) {
    const flake = document.createElement('span');
    const heart = kind === 'heart';
    const size = (heart ? 14 : 6) + Math.random() * 12;
    const theta = (i/count) * Math.PI*2;
    const radius = 30 + Math.random()*44;
    const dx = radius*Math.cos(theta), dy = heart ? -radius - 27 : radius*Math.sin(theta);
    const color = heart ? ['#ffb0ac','#ef4747','#ffe2d5'][i%3] : ['#ffd374','#fff4d8','#ffac49'][i%3];
    flake.className = 'fleck';
    flake.innerHTML = svg(kind);
    flake.style.cssText = 'left:'+(x-size/2)+'px;top:'+(y-size/2)+'px;width:'+size+'px;height:'+size+'px;color:'+color+';filter:drop-shadow(0 0 5px '+color+'70)';
    fx.append(flake);
    flake.animate([
      {transform:'scale(.1)',opacity:0},
      {transform:'translate('+dx*.5+'px,'+dy*.5+'px) scale(1.12) rotate(-13deg)',opacity:1,offset:.29},
      {transform:'translate('+dx+'px,'+dy+'px) scale(.36) rotate(29deg)',opacity:0}
    ],{duration:640 + Math.random()*340,easing:'ease-out',fill:'both'}).onfinish = () => flake.remove();
  }
}
function celebrate() {
  if (motion.matches) return;
  const host = page;
  [[.17,.23],[.81,.69],[.66,.35],[.27,.74]].forEach(([x,y],i) => {
    setTimeout(() => { if (page === host) spark(innerWidth*x,innerHeight*y,14,i===3?'heart':'star'); }, 220+i*230);
  });
}
function bounce(at) {
  if (motion.matches || !fx.animate) return;
  const ball = document.createElement('span');
  const radius = Math.max(9,find('.hunt').offsetWidth*.021);
  ball.style.cssText = 'position:absolute;left:' + (at.x-radius) + 'px;top:' + (at.y-radius) + 'px;width:' + 2*radius + 'px;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 30% 20%,#ffff98,#c7c32f 50%,#706313 90%);box-shadow:0 6px 11px #2c130b60';
  fx.append(ball);
  const keys = [];
  for (let frame=0;frame<=60;frame++) {
    const t = frame/60, u = t<.6 ? t/.6 : (t-.6)/.4;
    const height = t<.6 ? 6.8*radius : 2.95*radius;
    const y = -4*u*(1-u)*height;
    keys.push({transform:'translateY('+y+'px) rotate('+t*360+'deg)'});
  }
  ball.animate(keys,{duration:910}).onfinish = () => ball.remove();
}

// Luminous dust in two layers. Freeze it while the page is in the background.
const dust = find('#dust');
const ctx = dust.getContext('2d');
let particles = [], width, height, dpr, clock = 0, last = 0;
function fit() {
  width = dust.clientWidth; height = dust.clientHeight;
  dpr = Math.min(window.devicePixelRatio || 1,2);
  dust.width = Math.round(width * dpr); dust.height = Math.round(height * dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  particles = Array.from({length:Math.min(96,Math.round(20+width*height/21000))},(_,i) => ({
    x:Math.random()*width, y:Math.random()*height, phase:Math.random()*Math.PI*2,
    speed:4+Math.random()*11, radius:i%10===0 ? 2+Math.random()*3 : .5+Math.random()*1.28
  }));
}
function paint(now) {
  clock = requestAnimationFrame(paint);
  if (now-last < 32) return;
  last = now;
  const time = now*.001;
  ctx.clearRect(0,0,width,height);
  ctx.fillStyle = '#ffda82'; ctx.shadowColor = '#ffaa34';
  for (const p of particles) {
    const x = p.x + 14*Math.cos(time*.59+p.phase);
    const y = height - (p.y + time*p.speed) % height;
    const edge = x < width*.16 || x > width*.86 || y < height*.14 || y>height*.87;
    const brightness = (.45+.38*Math.sin(time*1.35+p.phase)) * (edge ? .93 : .31);
    ctx.globalAlpha = brightness * (p.radius > 2 ? .39 : .95);
    ctx.shadowBlur = p.radius*5;
    ctx.beginPath(); ctx.arc(x,y,p.radius,0,Math.PI*2); ctx.fill();
  }
}
function resume() {
  const still = current === gameIndex || ['bilhete','roupao'].includes(story[current].pic);
  if (document.hidden || motion.matches || still) {
    if (clock) cancelAnimationFrame(clock);
    clock = 0;
    ctx.clearRect(0,0,width,height);
  } else if (!clock) clock = requestAnimationFrame(paint);
}
fit(); resume();
if (window.ResizeObserver) new ResizeObserver(fit).observe(find('#stage'));
else addEventListener('resize', fit);
document.addEventListener('visibilitychange', resume);
motion.addEventListener?.('change',resume);
// Private test shortcut. The original printed link always opens the cover.
if (voucher.testOnly) change(story.findIndex(scene=>scene.pic==='spa'));
})();
