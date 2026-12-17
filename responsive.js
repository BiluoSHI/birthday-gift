'use strict';
(() => {
  const game=document.querySelector('#game'),ui=document.querySelector('#interaction'),dock=document.querySelector('#mobile-actions');
  const portrait=matchMedia('(max-width: 760px) and (orientation: portrait)');
  const labels={
    'NEXT ▸':'NEXT · 查看体验结尾 ▸',
    'START，开始互动体验':'START · 开始体验 ♡',
    '‹':'‹ 上一套','›':'下一套 ›','READY ♡':'READY · 就是这一套 ♡',
    '蛋糕制作':'01 · 蛋糕制作 ▸',
    '扭蛋':'02 · 扭蛋 ▸',
    '拍立得爱':'03 · 拍立得爱 ▸',
    '许个愿吧':'04 · 许个愿吧 ▸',
    '大厨烹饪，点击品鉴':'大厨烹饪 · 点击品鉴 ▸',
    '叠一层蛋糕胚':'① 叠一层蛋糕胚','添加奶油':'② 添加奶油',
    '添加草莓':'③ 放上草莓','插上蜡烛':'④ 插上蜡烛',
    '完成蛋糕，返回菜单':'DONE · 蛋糕做好啦 ♡',
    '请先完成蛋糕的三步制作':'完成蛋糕后解锁 DONE',
    'TURN，抽取生日礼物':'TURN · 转动扭蛋机 ♡',
    'PRINT，开始打印六张回忆':'PRINT · 打印六张回忆 ♡','DONE ▸':'DONE · 完成 ▸'
  };
  let queued=false;
  function syncActions(){
    const page=game.dataset.page;ui.dataset.page=page;dock.dataset.page=page;
    dock.replaceChildren();if(!portrait.matches)return;
    for(const source of ui.querySelectorAll('button')){
      const raw=source.getAttribute('aria-label')||source.textContent;
      if(raw==='转动扭蛋机把手')continue;
      const b=document.createElement('button');b.className='mobile-action';
      b.textContent=page==='memory'&&raw==='‹'?'‹ 上一张':page==='memory'&&raw==='›'?'下一张 ›':labels[raw]||raw;
      b.disabled=source.disabled;b.setAttribute('aria-label',b.textContent);
      const pressed=source.getAttribute('aria-pressed');if(pressed==='true'||pressed==='false')b.setAttribute('aria-pressed',pressed);b.dataset.current=source.dataset.current||'';
      b.onclick=()=>{if(!source.disabled)source.click()};dock.append(b);
    }
  }
  function queueSync(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;syncActions()})}
  new MutationObserver(queueSync).observe(ui,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','aria-label'],characterData:true});
  let layoutFrame=0;
  function fit(){
    const small=portrait.matches;
    if(small){document.documentElement.style.removeProperty('--stage-width')}
    else{
      const viewport=window.visualViewport;
      const width=viewport?.width||document.documentElement.clientWidth;
      const height=viewport?.height||window.innerHeight;
      const header=document.querySelector('header'),footer=document.querySelector('footer');
      const chrome=header.getBoundingClientRect().height+footer.getBoundingClientRect().height;
      const style=getComputedStyle(document.body);
      const padding=(parseFloat(style.paddingTop)||0)+(parseFloat(style.paddingBottom)||0);
      const horizontal=(parseFloat(style.paddingLeft)||0)+(parseFloat(style.paddingRight)||0);
      const stage=Math.max(1,Math.min(1440,width-horizontal,(height-chrome-padding-4)*1670/941));
      document.documentElement.style.setProperty('--stage-width',stage+'px');
    }
    window.redrawBirthdayLetter?.();queueSync();
  }
  function requestFit(){cancelAnimationFrame(layoutFrame);layoutFrame=requestAnimationFrame(fit)}
  window.addEventListener('resize',requestFit);window.visualViewport?.addEventListener('resize',requestFit);
  if(portrait.addEventListener)portrait.addEventListener('change',requestFit);
  new ResizeObserver(requestFit).observe(document.querySelector('footer'));
  syncActions();requestFit();
})();
