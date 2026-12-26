const starters=[
 ['NASA','https://www.nasa.gov/feed/','news'],
 ['Electronic Frontier Foundation','https://www.eff.org/rss/updates.xml','security'],
 ['Rust Blog','https://blog.rust-lang.org/feed.xml','dev'],
 ['freeCodeCamp','https://www.freecodecamp.org/news/rss/','dev'],
 ['Simon Willison','https://simonwillison.net/atom/everything/','ai']
]
const target=$('#target'),starter=$('#starter'),feedURL=$('#feedURL'),notice=$('#notice')
// Keep publisher text out of shared HTML and the smaller localStorage quota.
const incoming=new Map()
function articleStore(key,stories){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(storageKey+':reader',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('articles')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
   const db=request.result,tx=db.transaction('articles',stories?'readwrite':'readonly')
   const store=tx.objectStore('articles')
   tx.onabort=()=>reject(tx.error)
   if(stories){
    const keep=new Set([...stories,...Object.values(state.saved)].map(s=>s.textKey).filter(Boolean))
    const keys=store.getAllKeys()
    keys.onsuccess=()=>{for(const k of keys.result)if(!keep.has(k))store.delete(k)}
    for(const [id,text] of incoming)if(keep.has(id))store.put(text,id)
    tx.oncomplete=()=>resolve()
   }else{
    const read=store.get(key)
    tx.oncomplete=()=>resolve(read.result)
   }
   db.close()
  }
 })
}
function feedText(node){
 if(!node)return ''
 // Read inert markup as text only. Never attach a publisher's HTML to the page.
 const markup=node.children.length?new XMLSerializer().serializeToString(node):node.textContent
 if(!/<[a-z!/]|&(?:#\d+|\w+);/i.test(markup))return markup.trim()
 const box=document.createElement('template')
 box.innerHTML=markup
 for(const n of box.content.querySelectorAll('script,style,noscript,iframe,svg,form,object'))n.remove()
 for(const n of box.content.querySelectorAll('p,br,h1,h2,h3,h4,h5,h6,li,div,pre,blockquote,tr,section'))n.after('\n\n')
 return box.content.textContent.replace(/[ \t]+/g,' ').replace(/\s*\n\s*\n\s*/g,'\n\n').trim()
}
let busy=false
function action(text,handler,label=text){
 const b=el('button','',text);b.type='button';b.onclick=handler;b.title=label;b.setAttribute('aria-label',label);return b
}
function options(select,value){
 select.replaceChildren(...draft.sections.map(s=>new Option(s.name,s.id)))
 if(draft.sections.some(s=>s.id===value))select.value=value
}
function showDesk(id){
 draft.hidden=draft.hidden.filter(k=>k!==id)
 for(const check of document.querySelectorAll('#bucketList [type=checkbox]'))if(check.value===id)check.checked=true
}
function drawSections(){
 const list=$('#bucketList')
 list.replaceChildren()
 for(const [index,s] of draft.sections.entries()){
  const row=el('div','row'),check=el('input'),name=el('input')
  check.type='checkbox';check.value=s.id;check.checked=!draft.hidden.includes(s.id)
  check.setAttribute('aria-label','Show '+s.name)
  check.onchange=()=>{if(check.checked)showDesk(s.id);else draft.hidden.push(s.id)}
  name.type='text';name.value=s.name;name.maxLength=32;name.setAttribute('aria-label','Rename '+s.name)
  name.onchange=()=>{
   if(validName(name.value,s))s.name=name.value.trim()
   name.value=s.name
   syncPickers()
  }
  function move(offset){
   draft.sections.splice(index,1);draft.sections.splice(index+offset,0,s);drawSections()
  }
  const up=action('↑',()=>move(-1),'Move '+s.name+' up'),down=action('↓',()=>move(1),'Move '+s.name+' down')
  up.disabled=index===0;down.disabled=index===draft.sections.length-1
  const remove=action('×',()=>{
   const other=draft.sections.find(d=>d!==s&&!draft.hidden.includes(d.id))||draft.sections.find(d=>d!==s)
   const affected=[...draft.stories,...draft.feeds].filter(item=>item.section===s.id)
   if(affected.length&&!confirm(`Remove ${s.name} and move its stories and sources to ${other.name}?`))return
   for(const item of affected)item.section=other.id
   draft.sections.splice(index,1);draft.hidden=draft.hidden.filter(k=>k!==s.id)
   drawSections()
  },'Remove '+s.name)
  remove.disabled=draft.sections.length===1
  row.append(check,name,up,down,remove);list.append(row)
 }
 syncPickers()
}
function syncPickers(){
 for(const select of [target,$('#desk')])options(select,select.value)
 entries();drawFeeds()
}
function validName(value,current){
 const key=value.trim().toLowerCase()
 const taken=draft.sections.some(s=>s!==current&&s.name.toLowerCase()===key)
 const ok=key&&!taken&&!['front page','saved','all stories'].includes(key)
 $('#bucketNotice').textContent=ok?'':'Enter a unique section name.'
 return ok
}
$('#newBucket').onclick=()=>{
 const field=$('#bucketName')
 if(!validName(field.value))return
 const id='desk-'+crypto.randomUUID()
 draft.sections.push({id,name:field.value.trim(),custom:true});field.value=''
 drawSections();target.value=$('#desk').value=id
 $('#bucketNotice').textContent='Added. New feeds and stories will use this section.'
}
$('#manage').onclick=()=>{$('#buckets').open=true;$('#bucketName').focus()}
for(const [name,url] of starters)starter.add(new Option(name,url))
starter.onchange=()=>{
 feedURL.value=starter.value
 const preferred=starters.find(s=>s[1]===starter.value)?.[2]
 if(draft.sections.some(s=>s.id===preferred))target.value=preferred
}
feedURL.oninput=()=>{starter.value=''}
for(const [field,button] of [[feedURL,'#subscribe'],[$('#bucketName'),'#newBucket']]){
 field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$(button).click()}}
}
function drawFeeds(){
 const list=$('#feeds');list.replaceChildren()
 $('#refreshAll').hidden=!draft.feeds.some(f=>f.url)
 for(const f of draft.feeds){
  const row=el('div','row'),title=el('span','',f.name),pick=el('select')
  const count=draft.stories.filter(s=>s.feed===f.id).length
  title.append(el('small','',`${count} stories · ${f.url?new URL(f.url).hostname:'File import'}`))
  options(pick,f.section);pick.setAttribute('aria-label','Move '+f.name)
  pick.onchange=()=>{
   f.section=pick.value;showDesk(f.section)
   for(const s of draft.stories)if(s.feed===f.id)s.section=f.section
  }
  row.append(title,pick)
  if(f.url)row.append(action('Refresh',()=>loadFeeds([f]),'Refresh '+f.name))
  row.append(action('Remove',()=>{
   draft.feeds=draft.feeds.filter(i=>i!==f)
   draft.stories=draft.stories.filter(s=>s.feed!==f.id)
   notice.textContent='Removed from draft. Cancel to discard changes.';drawFeeds()
  },'Remove '+f.name))
  list.append(row)
 }
}
const maxBytes=4*1024*1024
async function readFeed(url){
 const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)})
 if(!response.ok)throw Error('HTTP '+response.status)
 const reader=response.body.getReader(),decoder=new TextDecoder()
 let total=0,text=''
 while(true){
  const {done,value}=await reader.read()
  if(done)break
  total+=value.length
  if(total>maxBytes){reader.cancel();throw Error('Feed exceeds 4 MB')}
  text+=decoder.decode(value,{stream:true})
 }
 return text+decoder.decode()
}
function parseFeed(text,f){
 // HTML samples inside a feed's CDATA are text, not XML declarations.
 const markup=text.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g,'')
 if(/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(markup))throw Error('Unsupported XML declarations')
 const doc=new DOMParser().parseFromString(text,'application/xml')
 if(doc.querySelector('parsererror'))throw Error('Invalid feed XML')
 const child=(node,key)=>Array.from(node.children).find(c=>c.localName===key)
 const plain=node=>(node?.textContent||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()
 const root=doc.documentElement,channel=child(root,'channel')||root
 const name=plain(child(channel,'title')).slice(0,90)||f.name
 const stories=[],seen=new Set()
 for(const entry of doc.querySelectorAll('item, entry')){
  const link=Array.from(entry.children).find(n=>n.localName==='link'&&(!n.hasAttribute('rel')||n.getAttribute('rel')==='alternate'))
  const raw=link?.getAttribute('href')||link?.textContent.trim()
  const title=plain(child(entry,'title')).slice(0,250)
  if(!title||!raw)continue
  let url
  try{url=new URL(raw,f.url||undefined)}catch{continue}
  if(!['https:','http:'].includes(url.protocol)||url.username||url.password||seen.has(url.href))continue
  seen.add(url.href)
  const summary=feedText(child(entry,'description')||child(entry,'summary'))
  const content=feedText(child(entry,'encoded')||Array.from(entry.children).find(n=>n.localName==='content'&&n.namespaceURI===entry.namespaceURI))
  const article=content||summary
  const about=(summary||article).replace(/\s+/g,' ').slice(0,500)
  const textKey=article?crypto.randomUUID():null
  if(textKey)incoming.set(textKey,article)
  stories.push({title,url:url.href,about,section:f.section,source:name,feed:f.id,textKey})
  if(stories.length===15)break
 }
 if(!stories.length)throw Error('No linked stories in this RSS or Atom feed')
 return {name,stories}
}
async function loadFeeds(feeds,file){
 if(busy)return
 busy=true
 const session=draft,results=[]
 const controls=[...form.querySelectorAll('input,select,button')].filter(b=>!b.disabled&&b.id!=='cancel')
 controls.forEach(b=>b.disabled=true)
 try{
  for(const f of feeds){
   if(session!==draft||!editor.open)break
   notice.textContent='Reading '+f.name+'…'
   try{
    if(file&&file.size>maxBytes)throw Error('Feed exceeds 4 MB')
    const parsed=parseFeed(await (file?file.text():readFeed(f.url)),f)
    if(session!==draft||!editor.open)break
    f.name=parsed.name
    if(!draft.feeds.includes(f)){draft.feeds.push(f);showDesk(f.section)}
    draft.stories=[...parsed.stories,...draft.stories.filter(s=>s.feed!==f.id)]
    draft.date=new Date().toLocaleDateString('sv-SE')
    results.push(`${f.name}: ${parsed.stories.length} ${parsed.stories.length===1?'story':'stories'}.`)
    feedURL.value=starter.value=''
   }catch(err){
    const message=err instanceof TypeError?'Browser request failed. Check the URL or import the feed file.':err.message
    results.push(`${f.name}: ${message}`)
   }
  }
 }finally{
  busy=false;controls.forEach(b=>b.disabled=false)
  if(session===draft){drawFeeds();notice.textContent=results.join(' ')}
 }
}
$('#subscribe').onclick=()=>{
 let url
 try{url=new URL(feedURL.value.trim())}catch{}
 if(!url||url.protocol!=='https:'||url.username||url.password){
  notice.textContent='Enter a public https:// RSS or Atom address.';return
 }
 url.hash=''
 if(draft.feeds.some(f=>f.url===url.href)){notice.textContent='Already added. Use Refresh or change its section below.';return}
 loadFeeds([{id:crypto.randomUUID(),url:url.href,name:url.hostname,section:target.value}])
}
$('#xml').onchange=e=>{
 const file=e.target.files[0]
 if(file)loadFeeds([{id:crypto.randomUUID(),name:file.name,section:target.value}],file)
 e.target.value=''
}
$('#refreshAll').onclick=()=>loadFeeds(draft.feeds.filter(f=>f.url))
$('#realNews').onclick=async()=>{
 const session=draft
 const feeds=starters.filter(([,url])=>!draft.feeds.some(f=>f.url===url)).map(([name,url,id])=>({
  name,url,id:crypto.randomUUID(),section:draft.sections.some(s=>s.id===id)?id:draft.sections[0].id
 }))
 await loadFeeds(feeds)
 if(session===draft&&editor.open&&draft.feeds.length){
  $('#clearDemo').click()
  notice.textContent+=' Select Apply changes to read your edition.'
 }
}
