'use strict';
const voucher = (() => {
  const service='https://o-segredo-do-ozzy-natal.thoughtfultomato18.chatgpt.site';
  const invitation=location.hash.slice(1);
  async function request(phase) {
      if (!/^[A-Za-z0-9_-]{32}$/.test(invitation)) return {state:'invalid'};
      const delivery=await fetch(service+(phase==='gift'?'/prenda/enviar':'/prenda/estado'),{
        method:'POST',body:invitation,credentials:'omit',cache:'no-store',mode:'cors',
        redirect:'error',referrerPolicy:'origin',headers:{'Content-Type':'text/plain'}
      });
      return delivery.json();

  }
  let refresh;
  function mount(el, icon) {
    let busy=false, timer, cycle=0;
    const here = () => el.isConnected && !el.closest('.gone');
    function note(text) {
      const label=document.createElement('span');
      label.className='note';
      label.innerHTML=icon;
      label.append(text);
      el.replaceChildren(label);
    }
    function button(text,run,wait=false) {
      const b=document.createElement('button');
      b.type='button';
      b.className='simple';
      b.innerHTML=icon;
      b.append(text);
      b.disabled=wait;
      b.onclick=run;
      el.replaceChildren(b);
    }
    function draw(s) {

      switch(s.state) {
        case 'ready':
        case 'retry':
          button('Receber voucher por email',()=>update(s.phase));
          break;
        case 'setup':
          note('O pai ainda está a preparar o envio.');
          break;
        case 'pending':
          note('A confirmar o envio…');
          timer=setTimeout(()=>update(),2500);
          break;
        case 'sent':
          note('Já enviei o voucher, mamá! Se não o vires, espreita o spam.');
          break;
        case 'changed':
          button('Atualizar o convite',()=>update());
          break;
        case 'invalid': note('Abre o convite pelo código QR do pai para receberes o voucher.'); break;
        case 'locked':
          note('Podes pedir o voucher a partir de 25 de dezembro.');
          timer=setTimeout(()=>{if(!document.hidden) update();},60000);
          break;
        case 'check': note('Falta confirmar o envio. Espreita o teu email.'); break;
        case 'rejected':
          note('O email não saiu. Tenta daqui a pouco.');
          timer=setTimeout(()=>update(),60000);
          break;
        case 'unavailable': note('O envio está temporariamente indisponível.'); break;
        default: button('Verificar o envio',()=>update());
      }
    }
    async function update(phase) {
      if (!here() || busy) return;
      clearTimeout(timer);
      const n=++cycle;
      if (phase) {busy=true;button('A enviar…',null,true);}
      try {
        const s=await request(phase);
        if (n===cycle && here()) draw(s);
      } catch {
        if (n===cycle && here()) button('Verificar o envio',()=>update());
      } finally {
        if (n===cycle) busy=false;
      }
    }
    refresh=()=>update();
    update();
  }
  document.addEventListener('visibilitychange',()=>{ if (!document.hidden) refresh?.(); });
  window.addEventListener('pageshow',e=>{ if (e.persisted) refresh?.(); });
  window.addEventListener('focus',()=>refresh?.());
  return {mount};
})();
