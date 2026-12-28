(() => {
  const links = [...document.querySelectorAll('.editions a[data-edition]')];
  const legacy = new URLSearchParams(location.search).get('editie');
  const old = links.find(a => a.dataset.edition === legacy);
  if (old) { location.replace(old.href); return; }
  const sections = [...document.querySelectorAll('.edition')];
  const cards = sections.flatMap(s => [...s.querySelectorAll('article')]);
  const filterBox = document.getElementById('filters');
  const search = document.getElementById('search');
  const count = document.getElementById('count');
  const empty = document.getElementById('empty');
  const fields = [['tag','tags'],['sector','sector'],['type','publicatietype']]
    .map(([id,key]) => [document.getElementById(id),key]).filter(([el]) => el);
  function values(card,key) {
    const raw = card.dataset[key] || '';
    const vals = key === 'publicatietype' ? [raw] : raw.split(/[ ,]+/);
    return [...new Set(vals.filter(Boolean).map(t=>t.replace(/_/g,' ').toLowerCase()))];
  }
  function display(v){return v==='ai' ? 'AI' : v.charAt(0).toUpperCase()+v.slice(1);}
  for(const [select,key] of fields) {
    const options = [...new Set(cards.flatMap(c=>values(c,key)))].sort((a,b)=>a.localeCompare(b,'nl'));
    for(const v of options)select.append(new Option(display(v),v));
  }
  for(const card of cards) {
    card.classList.add('card');
    const chips=document.createElement('div');chips.className='chips';
    for(const [select,key] of fields)for(const v of values(card,key)){
      const button=document.createElement('button');button.type='button';button.className='chip';button.textContent=display(v);
      button.addEventListener('click',()=>{select.value=v;apply();});
      chips.append(button);
    }
    if(chips.childElementCount)card.prepend(chips);
    for(const a of card.querySelectorAll('a[href]')){a.target='_blank';a.rel='noopener noreferrer';}
  }
  function apply() {
    const phrase=search.value.trim().toLocaleLowerCase('nl');
    let shown=0;
    for(const card of cards){
      const match=(!phrase||card.textContent.toLocaleLowerCase('nl').includes(phrase))&&fields.every(([select,key])=>!select.value||values(card,key).includes(select.value));
      card.hidden=!match;if(match)shown++;
    }
    for(const section of sections){
      const articles=[...section.querySelectorAll('article')];
      section.hidden=articles.length>0&&articles.every(a=>a.hidden);
    }
    count.textContent=shown+' '+(shown===1?'bericht':'berichten');
    empty.hidden=shown!==0||sections.some(s=>!s.hidden&&!s.querySelector('article'));
  }
  search.addEventListener('input',apply);
  for(const [select] of fields)select.addEventListener('change',apply);
  document.getElementById('reset').addEventListener('click',()=>{search.value='';for(const [el] of fields)el.value='';apply();});
  filterBox.hidden=false;apply();
})();
