// Set type once. Text stays in the DOM, so selection, find and reflow stay native.
(() => {
  const note = '.caption,figcaption,small.note,[role="doc-footnote"],[role="doc-endnote"],[role="note"],.footnotes,.footnote,.annotation';
  const set = '.brand,.old-bookmark h1,.section-heading h1,.section-heading h2,.month h2,.headline,.month li p,.vacant p,.connections h2,.editions h2,.editions h3,.feature h3,.feature p,.volumes strong,.entry-title,.cover h1,.intro p,aside h2,#content :is(p,li,h1,h2,h3,h4,h5,h6,th,td,strong,b),'+note;
  const exclude = 'svg,script,style,code,pre,kbd,samp,button,input,textarea,[aria-hidden="true"],.motion,.original-index,dialog,.teaser,.source-link';
  const root = document.body;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const queue=[];
  while(walker.nextNode()) {
    const text=walker.currentNode, host=text.parentElement;
    if(!text.data.trim() || !host.closest(set) || host.closest(exclude))continue;
    if(host.closest('#content a') && !host.closest(note+',strong,b'))continue;
    queue.push(text);
  }
  // The source text, never line numbers or screen coordinates, drives the press variation.
  function compose(text) {
    const host=text.parentElement;
    const heavy=host.closest('#content strong,#content b');
    const light=host.closest(note);
    const heading=host.closest('h1,h2,h3,h4,h5,h6,.brand,.entry-title,.headline,.volumes strong');
    let seed = 77363;
    for (let i=0;i<text.data.length;i++) seed=Math.imul(seed^text.data.charCodeAt(i),16777619);
    function next() {
      seed^=seed<<13; seed^=seed>>>17; seed^=seed<<5;
      return (seed>>>0)/4294967296;
    }
    const out=document.createDocumentFragment();
    const parts=text.data.match(/\p{Script=Han}[\uFE00-\uFE0F]?|[A-Za-z0-9]+|[^\p{Script=Han}A-Za-z0-9]+/gu)||[];
    for (const part of parts) {
      if(!/[\p{Script=Han}A-Za-z0-9]/u.test(part)){
        out.append(part);
        continue;
      }
      const roll=next();
      const level=heavy?5:light?1:heading?(roll<.29?3:4):roll<.22?2:roll<.73?3:4;
      const g=document.createElement('ink-g');
      g.className='l'+level+' shift'+Math.floor(next()*8);
      g.textContent=part;
      out.append(g);
    }
    if (host.matches('.brand,aside h2')) {
      const wrapper=document.createElement('ink-run');
      wrapper.className='type-run';
      wrapper.append(out);
      text.replaceWith(wrapper);
    } else text.replaceWith(out);
  }
  queue.forEach(compose);
  root.dataset.print='ready';
})();
