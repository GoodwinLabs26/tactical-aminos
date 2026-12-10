const chapters=document.querySelector('.mission-index');
chapters?.addEventListener('click',event=>{
 const button=event.target.closest('[data-about-chapter]');
 if(!button)return;
 const chapter=document.getElementById(button.dataset.aboutChapter);
 if(!chapter)return;
 chapter.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
 const heading=chapter.querySelector('h2');
 if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}
});
