(() => {
 const section=document.querySelector('#process');
 if(!section)return;
 const visual=section.querySelector('.process-visual');
 const steps=[...section.querySelectorAll('.process-step')];
 const buttons=steps.map(s=>s.querySelector('button'));
 let current=0, manualUntil=0;
 function activate(i){
  if(i===current)return;
  current=i;visual.dataset.stage=String(i);
  visual.querySelector('.process-visual-number').textContent=String(i+1).padStart(2,'0');
  visual.querySelector('.process-visual-label').textContent=steps[i].dataset.label;
  steps.forEach((s,j)=>{s.classList.toggle('active',i===j);buttons[j].setAttribute('aria-pressed',String(i===j));});
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{manualUntil=Date.now()+1400;activate(i);}));
 let pending=false;
 function onScroll(){
  if(pending)return;
  pending=true;requestAnimationFrame(()=>{
   pending=false;
   const box=section.getBoundingClientRect();
   if(box.bottom<0||box.top>innerHeight)return;
   const first=steps[0].getBoundingClientRect().top;
   const last=steps[steps.length-1].getBoundingClientRect().top;
   const progress=Math.max(0,Math.min(1,(innerHeight*.45-first)/Math.max(1,last-first)));
   visual.style.setProperty('--scroll-progress',progress.toFixed(3));
   if(Date.now()<manualUntil)return;
   const line=innerHeight*.45;
   let selected=0;
   steps.forEach((s,i)=>{if(s.getBoundingClientRect().top<=line)selected=i;});
   activate(selected);
  });
 }
 window.addEventListener('scroll',onScroll,{passive:true});
 window.addEventListener('resize',onScroll);
 onScroll();
})();
