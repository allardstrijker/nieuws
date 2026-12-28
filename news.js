(() => {
  const links = [...document.querySelectorAll('.editions a[data-edition]')];
  const legacy = new URLSearchParams(location.search).get('editie');
  const old = links.find(a => a.dataset.edition === legacy);
  if (old) { location.replace(old.href); return; }
  const active = links.find(a=>a.hasAttribute('aria-current'));
  const editionNav = document.querySelector('.editions');
  if(active && editionNav && editionNav.scrollWidth > editionNav.clientWidth) editionNav.scrollLeft = active.offsetLeft - editionNav.offsetLeft;
  const sections = [...document.querySelectorAll('.edition')];
  const cards = sections.flatMap(s => [...s.querySelectorAll('article')]);
  const filterBox = document.getElementById('filters');
  const topicNav = document.getElementById('topics');
  const empty = document.getElementById('empty');
  const fields = [['tag','tags'],['sector','sector']]
    .map(([id,key]) => [document.getElementById(id),key]).filter(([el]) => el);
  function values(card,key) {
    return [...new Set((card.dataset[key] || '').split(/[ ,]+/).filter(Boolean).map(t=>t.replace(/_/g,' ').toLowerCase()))];
  }
  function display(v){return ['ai','hbo','mbo','wo','vo','po','vso'].includes(v) ? v.toUpperCase() : v.charAt(0).toUpperCase()+v.slice(1);}
  for(const [select,key] of fields) {
    const options = [...new Set(cards.flatMap(c=>values(c,key)))].sort((a,b)=>a.localeCompare(b,'nl'));
    for(const v of options)select.append(new Option(display(v),v));
  }
  const topicFirst = new Map();
  for(const [index,card] of cards.entries()) {
    card.classList.add('card');
    const cardId = card.id || 'artikel-'+(index+1);
    card.id = cardId;
    const chips=document.createElement('div');chips.className='chips';
    for(const key of (filterBox ? ['tags','sector'] : ['tags']))for(const v of values(card,key)){
      const select = fields.find(f=>f[1]===key)?.[0];
      const chip=document.createElement(select?'button':'span');chip.className='chip';chip.textContent=display(v);
      if(select){chip.type='button';chip.addEventListener('click',()=>{select.value=v;apply();});}
      chips.append(chip);
      if(key==='tags'&&!topicFirst.has(v))topicFirst.set(v,cardId);
    }
    if(chips.childElementCount)card.prepend(chips);
    for(const a of card.querySelectorAll('a[href]')){a.target='_blank';a.rel='noopener noreferrer';}
  }
  if(topicNav){
    for(const [topic,id] of [...topicFirst].sort(([a],[b])=>a.localeCompare(b,'nl'))){
      const a=document.createElement('a');a.textContent=display(topic);a.href='#'+id;topicNav.append(a);
    }
    topicNav.hidden=!topicNav.childElementCount;
  }
  function apply() {
    for(const card of cards)card.hidden=!fields.every(([select,key])=>!select.value||values(card,key).includes(select.value));
    for(const section of sections){
      const articles=[...section.querySelectorAll('article')];
      section.hidden=articles.length>0&&articles.every(a=>a.hidden);
    }
    empty.hidden=cards.some(c=>!c.hidden)||sections.some(s=>!s.hidden&&!s.querySelector('article'));
  }
  if(filterBox){
    for(const [select] of fields)select.addEventListener('change',apply);
    document.getElementById('reset').addEventListener('click',()=>{for(const [el] of fields)el.value='';apply();});
    filterBox.hidden=false;apply();
  }
})();
