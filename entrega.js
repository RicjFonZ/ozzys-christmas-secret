'use strict';
const voucher = (() => {
  const service='https://o-segredo-do-ozzy-natal.thoughtfultomato18.chatgpt.site';
  const invitation=location.hash.slice(1);
  const testOnly=new URLSearchParams(location.search).get('teste')==='1' && /^[A-Za-z0-9_-]{32}$/.test(invitation);
  async function request(phase) {
    if (testOnly && phase==='gift') return {state:'closed'};
      if (!/^[A-Za-z0-9_-]{32}$/.test(invitation)) return {state:'invalid'};
      const path=phase==='test'?'/prenda/testar':phase==='gift'?'/prenda/enviar':'/prenda/estado';
      const delivery=await fetch(service+path,{
        method:'POST',body:invitation,credentials:'omit',cache:'no-store',mode:'cors',
        redirect:'error',referrerPolicy:'origin',headers:{'Content-Type':'text/plain'}
      });
      return delivery.json();

  }
  let refresh;
  function mount(el, icon) {
    let busy=false, timer, rollover, cycle=0, last;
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
      clearTimeout(rollover);
      const test=s.phase==='test';
      if (testOnly && (s.phase==='gift' || s.state==='changed' || s.state==='closed')) {
        note('Os testes terminaram. Não foi enviado nenhum email.');
        return;
      }
      if (test && Number.isFinite(s.refreshIn)) {
        rollover=setTimeout(()=>update(),Math.max(500,s.refreshIn+100));
      }
      switch(s.state) {
        case 'ready':
        case 'retry':
          button(test ? 'Enviar teste por email' : 'Receber voucher por email',()=>update(s.phase));
          break;
        case 'setup':
          note('O pai ainda está a preparar o envio.');
          break;
        case 'pending':
          note('A confirmar o envio…');
          timer=setTimeout(()=>update(),2500);
          break;
        case 'sent':
          if (test) button('Teste enviado. Enviar outro?',()=>update('test'));
          else note('Já enviei o voucher, mamá! Se não o vires, espreita o spam.');
          break;
        case 'changed':
          button('Atualizar o convite',()=>update());
          break;
        case 'invalid': note('Abre o convite pelo código QR do pai para receberes o voucher.'); break;
        case 'locked': button('Atualizar o convite',()=>update()); break;
        case 'check':
          if (test) button('Sem confirmação. Repetir teste?',()=>update('test'));
          else note('Falta confirmar o envio. Espreita o teu email.');
          break;
        case 'rejected':
          note(test ? 'O teste não saiu. Tenta daqui a pouco.' : 'O email não saiu. Tenta daqui a pouco.');
          timer=setTimeout(()=>update(),60000);
          break;
        default: button('Verificar o envio',()=>update());
      }
    }
    async function update(phase) {
      if (!here() || busy) return;
      clearTimeout(timer);
      const n=++cycle;
      if (phase) {
        busy=true;
        button('A enviar…',null,true);
        clearTimeout(rollover);
      }
      try {
        const s=await request(phase);
        if (n===cycle && here()) {
          // A refresh of the test screen must not send anything or discard
          // confirmation of a successful test while this scene is visible.
          const keep=!phase && s.phase==='test' && s.state==='ready' && last==='sent';
          last=keep?'sent':s.state;
          draw({...s,state:last});
        }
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
  // The picture can only be opened with the printed invitation. This request
  // never invokes an email action and the token stays out of URLs and logs.
  let photo;
  async function photograph() {
    if (photo) return photo;
    if (testOnly || !/^[A-Za-z0-9_-]{32}$/.test(invitation)) return null;
    photo=(async()=>{
      const response=await fetch(service+'/prenda/fotografia',{
        method:'POST',body:invitation,credentials:'omit',cache:'no-store',mode:'cors',
        redirect:'error',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain'}
      });
      if (!response.ok || response.headers.get('Content-Type')!=='image/webp') return null;
      return URL.createObjectURL(await response.blob());
    })().catch(()=>null);
    const result=await photo;
    if (!result) photo=null;
    return result;
  }
  return {mount,testOnly,photograph};
})();
