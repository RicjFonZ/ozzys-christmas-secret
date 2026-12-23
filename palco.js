/* The overlays are anchored to the paintings, including when a phone crops the frame. */
const palco = (() => {
  'use strict';
  const bulbMaps = {
    sala:[[83.7,20.7],[83.5,23],[82.4,25.3],[85.1,26],[80.4,28],[83,29.3],[86,30.4],[79.2,32.1],[82,32],[85,32.9],[87.6,33.1]],
    vertical:[[91.8,32.9],[92.4,35],[90.8,37],[94.4,38.2],[88.3,39.7],[93.5,41.1],[87.7,43],[97.1,42.7],[90.2,45.1],[96.3,46.6]],
    capa:[[94.6,6.7],[95.7,13.4],[93,18],[95.6,20.9],[92.7,24],[98.6,26.8],[92.2,30.4],[96.5,33.8],[92.8,37.1]],
    poltrona:[[95.1,3],[94.2,7.4],[92.6,10.8],[97,11],[94.8,14.4],[89.6,16]],
    familia:[[91,4],[91.6,8],[89.6,12.6],[94.7,13.7],[87.9,17.1],[91,18.3],[95.1,19.5],[88.4,22.6]],
    cozinha:[[10,8],[9.2,14],[11.3,19],[7.2,20.5],[12.9,22.7],[5.3,25.1],[10.5,27.7],[15,26.5],[9.1,33]],
    carta:[[91.6,4],[91,9],[94,12],[88.4,16.3],[93,18.6],[87.2,21.2],[95.7,24.5],[86,26.7],[92.6,28.5]]
  };
  function lights(key) {
    const points=bulbMaps[key];
    if(!points)return '';
    return '<span class="bulbs bulbs-'+key+'" aria-hidden="true">'+points.map(([x,y],i)=>
      '<i style="left:'+x+'%;top:'+y+'%;--phase:-'+(i*1.7%2.85).toFixed(2)+'s;--period:'+(2.6+i%4*.53)+'s"></i>').join('')+'</span>';
  }
  const paw='<svg viewBox="0 0 32 32" aria-hidden="true"><use href="#paw"/></svg>';
  const heart='<svg viewBox="0 0 32 32" aria-hidden="true"><use href="#heart"/></svg>';
  const pet=(box,caption=false,label='Fazer uma festinha ao Ozzy')=>'<button type="button" class="pet" aria-label="'+label+'" style="'+
    (box?'left:'+box[0]+'%;top:'+box[1]+'%;width:'+box[2]+'%;height:'+box[3]+'%':'')+'">'+
    (caption?'<span class="caress">'+heart+' Faz-me uma festinha</span>':'')+'</button>';
  function lids(x1,y1,x2,y2,w,angle) {
    return [[x1,y1],[x2,y2]].map(([x,y])=>'<i aria-hidden="true" class="lid-eye" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;--tilt:'+angle+'deg"></i>').join('');
  }
  // The eyes have their own brief glances, independent of the pointer.
  let serial=0;
  function eyes(){
    const id='pupil'+(++serial);
    return '<svg class="eyes" viewBox="0 0 623 623" aria-hidden="true"><defs>'+
      '<radialGradient id="'+id+'white"><stop stop-color="#fff5df"/><stop offset=".71" stop-color="#f8d9bf"/><stop offset="1" stop-color="#b07768"/></radialGradient>'+
      '<radialGradient id="'+id+'brown"><stop offset=".5" stop-color="#25110e"/><stop offset=".8" stop-color="#6b3112"/><stop offset="1" stop-color="#201115"/></radialGradient>'+
      '<clipPath id="'+id+'"><path d="M182 233 C186 211 214 199 228 218 C245 242 219 263 196 257 Q176 255 182 233 M363 253C373 230 408 249 410 270 C414 298 383 313 366 288 Q354 270 363 253"/></clipPath></defs>'+
      '<g class="look" clip-path="url(#'+id+')"><rect x="163" y="185" width="270" height="136" fill="url(#'+id+'white)"/>'+
      [[210,236],[382,273]].map(([x,y])=>'<g transform="translate('+x+' '+y+')"><g class="iris"><circle r="19.5" fill="url(#'+id+'brown)" stroke="#1b0e0a" stroke-width="2"/><circle r="13.8" fill="#100c11"/><circle r="5" cx="-5" cy="-9" fill="#b9ddff" opacity=".69"/><circle r="1.5" cx="3" cy="-12" fill="#fff5df"/></g></g>').join('')+
      '</g></svg>';
  }
  function chair(s){
    return '<div class="chair"><img class="still" src="art/poltrona-1.webp" alt="'+s.alt+'">'+
      '<img class="left-look" src="art/poltrona-2.webp" alt=""><img class="right-look" src="art/poltrona-3.webp" alt="">'+
      '<img class="sleeping" src="art/poltrona-0.webp" alt="">'+
      '<span class="awake">'+lids(45.46,29,59.45,28.7,4.35,-1)+'</span></div>'+
      lights('poltrona')+pet([33,6,42,38],s.pic==='janela');
  }
  function keepsake(picture) {
    const turn='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 6H2l4-4M2 6h13a7 7 0 1 1 0 14H9" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"/></svg>';
    return '<button type="button" class="print" aria-label="Virar a fotografia" aria-describedby="photo-caption">'+
      '<span class="print-fold">'+
        '<span class="print-face print-front">'+
          '<span class="snapshot">'+picture+'<span class="turn-tip">'+turn+'Vira a foto</span></span>'+
          '<span id="photo-caption">O nosso primeiro Natal de casados</span>'+
        '</span>'+
        '<span class="print-face print-back" aria-hidden="true">'+
          '<span class="scribble"><b>Fica entre nós, mamá…</b> '+
          '<span>Eu ia dizer que sim logo ao primeiro nugete.</span> '+
          '<span>Mas o pai continuou a falar.</span> '+
          '<b>Ozzy '+paw+'</b></span>'+
          '<span class="turn-tip">'+turn+'Ver foto</span>'+
        '</span>'+
      '</span></button><span class="photo-status" role="status"></span>';
  }
  function artwork(s,extra){
    const base=s.art||s.pic;
    const picture='<img class="still" src="art/'+base+'.webp" alt="'+s.alt+'">';
    if(s.pic==='memoria')return keepsake(picture);
    let detail='';
    const chairScene=s.art==='poltrona-1';
    if(s.pic==='espanto')detail=eyes()+lids(33.34,37.45,61.65,43.32,9.3,11)+pet([16,1,69,69]);
    if(s.pic==='manga')detail=pet([52,38,43,35])+'<button type="button" class="squeaky" aria-label="Apertar a bola do Ozzy"></button>';
    if(s.pic==='cozinha')detail=pet([22,43,29,27]);
    if(s.pic==='segredo')detail=pet([51,23,48,42]);
    if(s.pic==='familia')detail=pet([34,39,35,39]);
    if(s.pic==='acordo')detail=pet([2,10,46,43])+'<span class="signature" aria-hidden="true">'+paw+'<b>Ozzy</b></span>';
    if(s.pic==='proposta')detail=pet([12,3,77,65]);
    if(s.pic==='pata')detail='<button class="high-five" type="button" data-go="paw" aria-label="Dar a pata ao Ozzy"><span>'+paw+'</span></button>';
    if(s.pic==='roupao')detail='<span class="cucumber" aria-hidden="true"></span><span class="snores" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>'+pet([27,1,46,73],false,'Fazer uma massagem ao Ozzy');
    return '<div class="painting">'+(chairScene?chair(s):picture+lights(base)+detail)+extra+'</div>';
  }
  async function portrait(root,promise){
    // Both sides work immediately, even if the private photograph isn't available.
    const print=root.querySelector('.print');
    const front=print.querySelector('.print-front'), back=print.querySelector('.print-back');
    const status=root.querySelector('.photo-status');
    print.onclick=()=>{
      const turned=print.classList.toggle('turned');
      front.setAttribute('aria-hidden',String(turned));
      back.setAttribute('aria-hidden',String(!turned));
      print.setAttribute('aria-label',turned?'Voltar a ver a fotografia':'Virar a fotografia');
      if (turned) print.removeAttribute('aria-describedby');
      else print.setAttribute('aria-describedby','photo-caption');
      status.textContent=turned ? back.querySelector('.scribble').textContent : front.querySelector('#photo-caption').textContent;
    };
    const url=await promise;
    if(!url || !root.isConnected || root.inert)return;
    const photo=new Image();
    photo.className='real';
    photo.alt='A mamá, o pai e o Ozzy ao colo do pai.';
    photo.onload=()=>{
      if(!root.isConnected || root.inert)return;
      const frame=root.querySelector('.snapshot');
      frame.querySelector('.still').alt='';
      frame.append(photo);
    };
    photo.src=url;
  }
  function install(book,front,spark,motion) {
    const art=front.querySelector('.keyart');
    // Keep picture/source semantics intact and place controls above the picture.
    const wrap=document.createElement('div');
    wrap.className='keyart';
    art.replaceWith(wrap);
    art.className='painting-cover';
    wrap.append(art);
    wrap.insertAdjacentHTML('beforeend',lights('vertical')+lights('capa')+
      '<span class="eyes-portrait">'+lids(37.6,47.41,59.86,51.61,5.75,18)+'</span>'+
      '<span class="eyes-wide">'+lids(57.7,37.1,72.9,44.9,3.8,18)+'</span>'+pet(null));
    let lastStroke=0,lastPrint=0;
    function trace(e){
      if(motion.matches || e.target.closest('#controls,.delivery,.print'))return;
      const now=performance.now();
      if(now-lastPrint<90)return;
      lastPrint=now;
      const mark=document.createElement('span');
      mark.className='trail';
      mark.innerHTML=paw;
      mark.style.left=e.clientX+'px';
      mark.style.top=e.clientY+'px';
      mark.style.setProperty('--tilt',((e.clientX*3%52)-26)+'deg');
      document.getElementById('stage').append(mark);
      setTimeout(()=>mark.remove(),830);
    }
    function caress(button,x,y,hearts) {
      const area=button.parentElement;
      if(area.querySelector('.sleeping')) area.classList.add('awoken');
      area.classList.add('loved');
      const spa=area.closest('[data-scene="roupao"]');
      if (spa && getComputedStyle(spa.querySelector('.actions')).visibility!=='hidden') {
        const reply=spa.querySelector('.reply');
        const original=reply.dataset.original ||= reply.textContent;
        if (reply.textContent===original) reply.textContent='Aí mesmo, mamá…';
        clearTimeout(area.massage);
        area.massage=setTimeout(()=>{reply.textContent=original;},3200);
      }
      clearTimeout(area.calm);
      area.calm=setTimeout(()=>area.classList.remove('loved'),920);
      if(!motion.matches)spark(x,y,hearts,'heart');
    }
    function stroke(event) {
      if(!event.buttons || motion.matches)return;
      const pet=event.target.closest('.pet');
      if(pet && performance.now()-lastStroke>119){
        lastStroke=performance.now();
        caress(pet,event.clientX,event.clientY,2);
      }
    }
    book.addEventListener('pointerdown',e=>{trace(e);stroke(e);},{passive:true});
    book.addEventListener('pointermove',stroke,{passive:true});
    book.addEventListener('click',e=>{
      const button=e.target.closest('.pet,.squeaky');
      if(!button) return;
      const rect=button.getBoundingClientRect();
      const x=e.detail?e.clientX:rect.left+rect.width/2,y=e.detail?e.clientY:rect.top+rect.height/2;
      if(button.classList.contains('squeaky'))spark(x,y,6,'star');
      else caress(button,x,y,7);
    });
  }
  return {artwork,lights,install,portrait};
})();
