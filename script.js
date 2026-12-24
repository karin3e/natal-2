
const book=document.getElementById('book'), warning=document.getElementById('warning'), music=document.getElementById('music'), sound=document.getElementById('sound');
const pages=[...document.querySelectorAll('.page')];let current=0;
function showPage(n){current=Math.max(0,Math.min(pages.length-1,n));pages.forEach((p,i)=>p.classList.toggle('active',i===current));document.getElementById('prev').disabled=current===0;document.getElementById('next').disabled=current===pages.length-1;document.getElementById('counter').textContent=String(current+1).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0')}
document.getElementById('enter').addEventListener('click',()=>{warning.classList.add('hidden');sound.classList.remove('hidden');music.play().catch(()=>{sound.textContent='♫ Tocar música'});});
const openBookButton=document.getElementById('open');
function openBook(){book.classList.add('open');}
openBookButton.addEventListener('click',openBook);
openBookButton.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openBook();}});
document.getElementById('next').addEventListener('click',()=>showPage(current+1));document.getElementById('prev').addEventListener('click',()=>showPage(current-1));
sound.addEventListener('click',()=>{if(music.paused){music.play().then(()=>sound.textContent='♫ Pausar música').catch(()=>{});}else{music.pause();sound.textContent='♫ Tocar música';}});
document.querySelectorAll('.photos img').forEach(img=>img.addEventListener('click',()=>{document.getElementById('large').src=img.src;document.getElementById('lightbox').classList.add('show')}));
document.getElementById('closeLight').addEventListener('click',()=>document.getElementById('lightbox').classList.remove('show'));
document.getElementById('lightbox').addEventListener('click',e=>{if(e.target.id==='lightbox')e.currentTarget.classList.remove('show')});
