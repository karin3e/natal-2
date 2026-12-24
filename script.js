(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const templates = [...document.querySelectorAll('.page-template')];
  const media = matchMedia('(max-width:719px)');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const music = $('music');
  const reader = $('reader');
  const cover = $('coverStage');
  const slots = [$('leftSlot'), $('rightSlot')];
  let current = 0;
  let opened = false;
  let opening = false;
  let flipping = false;
  let timer = null;
  let lastFocus = null;
  let giftOpened = false;

  function decorate() {
    for (let i = 0; i < 38; i++) {
      const flake = document.createElement('span');
      flake.className = 'snowflake';
      flake.textContent = i % 5 === 0 ? '✧' : '•';
      const style = flake.style;
      style.setProperty('--left', (Math.random()*100).toFixed(2)+'%');
      style.setProperty('--size', (3+Math.random()*9).toFixed(1)+'px');
      style.setProperty('--opacity', (.2+Math.random()*.45).toFixed(2));
      style.setProperty('--duration', (12+Math.random()*15).toFixed(2)+'s');
      style.setProperty('--delay', (-Math.random()*24).toFixed(2)+'s');
      style.setProperty('--drift', (-50+Math.random()*100).toFixed(0)+'px');
      $('snow').append(flake);
    }
    const lights = document.querySelector('.lights');
    for(let i=0;i<24;i++){
      const bulb=document.createElement('i');
      bulb.style.setProperty('--light',['#e2bd7e','#a489ed','#82a7e1','#e9deab'][i%4]);
      bulb.style.setProperty('--rot',(i%2===0?-12:12)+'deg');
      bulb.style.setProperty('--lag',(-i*.23)+'s');
      lights.append(bulb);
    }
  }

  function syncSound() {
    const paused=music.paused;
    $('sound').textContent=paused?'♫ Tocar música':'Ⅱ Pausar música';
    $('sound').setAttribute('aria-pressed',String(!paused));
  }

  function playMusic() {
    // Called synchronously from a real click, which is required by Safari/iOS.
    music.play().catch(syncSound);
  }

  function enter() {
    $('warning').hidden=true;
    $('experience').removeAttribute('inert');
    playMusic();
    $('open').focus({preventScroll:true});
  }

  music.addEventListener('play', syncSound);
  music.addEventListener('pause', syncSound);
  music.addEventListener('error', syncSound);
  $('sound').addEventListener('click',()=>{
    if(music.paused) playMusic(); else music.pause();
  });
  $('enter').addEventListener('click', enter);

  const step = () => media.matches ? 1 : 2;
  function normalized(index) {
    const n = Math.min(templates.length-1, Math.max(0,index));
    return media.matches ? n : n - n%2;
  }

  function pageNode(index) {
    return templates[index]?.content.cloneNode(true).firstElementChild || document.createElement('article');
  }

  function pauseVideos(){
    slots.forEach(slot=>slot.querySelectorAll('video').forEach(video=>video.pause()));
  }
  function startVisibleVideos(){
    if(!opened || reader.hidden || document.hidden) return;
    slots.forEach((slot,i)=>{
      if(media.matches && i===1) return;
      slot.querySelectorAll('video').forEach(video=>{
        video.defaultMuted=true; video.muted=true;
        video.play().catch(()=>{});
      });
    });
  }

  function updateGift(){
    const gift=$('giftButton');
    if(!gift) return;
    gift.classList.toggle('open',giftOpened);
    gift.setAttribute('aria-expanded',String(giftOpened));
    $('giftHint').hidden=giftOpened;
    $('giftMessage').hidden=!giftOpened;
  }

  function render(index){
    pauseVideos();
    current=normalized(index);
    slots[0].replaceChildren(pageNode(current));
    slots[1].replaceChildren(...(!media.matches && current+1<templates.length?[pageNode(current+1)]:[]));
    updateGift();
    updateNavigation();
  }

  function updateNavigation(){
    const end=Math.min(current+step(),templates.length);
    $('counter').textContent=(media.matches?String(current+1):`${current+1}–${end}`)+` / ${templates.length}`;
    $('progressFill').style.width=100*end/templates.length+'%';
    $('prev').disabled=flipping||current===0;
    $('next').disabled=flipping||end===templates.length;
  }

  function openBook(){
    if(opened||opening) return;
    opening=true;
    $('open').disabled=true;
    cover.classList.add('opening');
    const show = () => {
      opened=true;opening=false;cover.hidden=true;cover.classList.remove('opening');
      $('open').disabled=false;
      reader.hidden=false;
      render(0);
      $('next').focus({preventScroll:true});
      startVisibleVideos();
    };
    setTimeout(show,reduce.matches?0:650);
  }

  function finishFlip(){
    clearTimeout(timer);
    $('turnLayer').replaceChildren();
    flipping=false;
    updateNavigation();
    startVisibleVideos();
  }

  // Build an inert paper face: video animation uses its existing poster only,
  // and cloned buttons cannot intercept clicks or retain duplicate IDs.
  function paperFace(page, back=false){
    const face=document.createElement('div');
    face.className='flip-face'+(back?' back':'');
    const clone=page.cloneNode(true);
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    clone.querySelectorAll('video').forEach(video=>{
      const img=document.createElement('img');
      img.src=video.poster;
      img.alt='';
      img.style.cssText='width:100%;height:100%;object-fit:contain;display:block';
      video.replaceWith(img);
    });
    clone.querySelectorAll('button').forEach(btn=>btn.tabIndex=-1);
    clone.setAttribute('inert','');
    face.append(clone);
    return face;
  }

  function navigate(index){
    if(!opened||flipping||!$('lightbox').hidden)return;
    const target=normalized(index);
    if(target===current)return;
    const forward=target>current;
    if(reduce.matches){render(target);startVisibleVideos();return;}
    const oldSlot=media.matches?slots[0]:slots[forward?1:0];
    const oldPage=oldSlot.firstElementChild;
    if(!oldPage){render(target);startVisibleVideos();return;}
    const front=paperFace(oldPage);
    const sheet=document.createElement('div');
    sheet.className='flip-sheet '+(forward?'forward':'backward');
    sheet.append(front);
    if(!media.matches){
      const backIndex=target+(forward?0:1);
      sheet.append(paperFace(pageNode(backIndex),true));
    }
    flipping=true;
    render(target);
    $('turnLayer').replaceChildren(sheet);
    timer=setTimeout(finishFlip,media.matches?565:715);
  }
  $('open').addEventListener('click',openBook);
  $('prev').addEventListener('click',()=>navigate(current-step()));
  $('next').addEventListener('click',()=>navigate(current+step()));
  $('backCover').addEventListener('click',()=>{
    clearTimeout(timer);flipping=false;$('turnLayer').replaceChildren();
    pauseVideos();opened=false;reader.hidden=true;cover.hidden=false;
    $('open').focus({preventScroll:true});
  });

  function showPhoto(button){
    lastFocus=button;
    $('large').src=button.dataset.photo;
    $('lightbox').hidden=false;
    $('experience').setAttribute('inert','');
    $('closeLight').focus({preventScroll:true});
  }
  function closePhoto(){
    $('lightbox').hidden=true;
    $('large').removeAttribute('src');
    $('experience').removeAttribute('inert');
    lastFocus?.focus({preventScroll:true});
  }
  $('book').addEventListener('click',event=>{
    const photo=event.target.closest('button[data-photo]');
    if(photo){showPhoto(photo);return;}
    if(event.target.closest('#giftButton')){
      giftOpened=!giftOpened;
      updateGift();
    }
  });
  $('closeLight').addEventListener('click',closePhoto);
  $('lightbox').addEventListener('click',event=>{if(event.target===$('lightbox'))closePhoto();});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!$('lightbox').hidden){closePhoto();return;}
    if(!opened||!$('lightbox').hidden||event.target.closest('video,input,textarea'))return;
    if(event.key==='ArrowLeft'){event.preventDefault();navigate(current-step());}
    if(event.key==='ArrowRight'){event.preventDefault();navigate(current+step());}
  });

  // Swipe on the paper itself, without stealing video controls or photo taps.
  let touch=null;
  $('spread').addEventListener('touchstart',event=>{
    if(event.touches.length!==1||event.target.closest('button,video')){touch=null;return;}
    const t=event.touches[0];touch={x:t.clientX,y:t.clientY};
  },{passive:true});
  $('spread').addEventListener('touchend',event=>{
    if(!touch)return;
    const t=event.changedTouches[0];
    const dx=t.clientX-touch.x,dy=t.clientY-touch.y;
    touch=null;
    if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.7)navigate(current+(dx<0?step():-step()));
  },{passive:true});
  $('spread').addEventListener('touchcancel',()=>touch=null,{passive:true});

  function resize(){
    if(!opened)return;
    clearTimeout(timer);flipping=false;$('turnLayer').replaceChildren();
    render(current);startVisibleVideos();
  }
  if(media.addEventListener)media.addEventListener('change',resize);
  else media.addListener(resize);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)pauseVideos();else startVisibleVideos();
  });
  decorate();
  syncSound();
})();
