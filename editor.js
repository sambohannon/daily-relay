const defaults={name:'The Daily Relay',tagline:'Technology & Culture',color:'Rust',font:'classic',hidden:[]}
const colors={Rust:['#a83420','#ff896c'],Ocean:['#195789','#85caff'],Forest:['#176449','#81d5ae'],Plum:['#834272','#f2a4db'],Ink:['#222724','#eee9dc']}
const editor=$('#custom'),form=$('#settings'),headline=$('#headline'),address=$('#address')
const complete=structuredClone(issue)
const customFont=font=>font==='modern'?'Arial, sans-serif':"Georgia, FreeSerif, 'Times New Roman', serif"
const deskKeys=Object.keys(names).filter(k=>!['all','front','saved'].includes(k))
let draft
document.documentElement.style.setProperty('--serif',customFont(issue.font))
if(issue.name!==defaults.name)$('#home').textContent=issue.name
$('#tagline').textContent=issue.tagline
$('#edition').textContent=issue.stories.some(s=>s.sample)?'Sample edition':'Independent edition'
document.title=issue.name
$('footer span').textContent=$('dialog .kicker').textContent=issue.name
for(const [name,pair] of Object.entries(colors)){
 const b=el('button','dot')
 b.type='button';b.title=name;b.setAttribute('aria-label',name)
 b.style.background=pair[0];b.onclick=()=>{draft.color=name;preview()}
 $('#colors').append(b)
}
for(const k of deskKeys){
 const label=el('label','choice'),check=el('input')
 check.type='checkbox';check.value=k
 label.append(check,names[k]);$('#desks').append(label)
 $('#desk').add(new Option(names[k],k))
}
function preview(){
 $('#mini').textContent=$('#paperName').value
 $('#mini').style.fontFamily=customFont($('#type').value)
 $('#mini').style.borderColor=colors[draft.color][+state.dark]
 for(const b of $('#colors').children)b.setAttribute('aria-pressed',b.title===draft.color)
}
function entries(){
 $('#own').replaceChildren()
 $('#clearDemo').hidden=!draft.stories.some(s=>s.sample)
 for(const s of draft.stories.filter(s=>s.custom)){
  const row=el('div','row'),remove=el('button','','Remove')
  remove.type='button';remove.onclick=()=>{draft.stories=draft.stories.filter(i=>i!==s);entries()}
  row.append(el('p','',s.title),remove);$('#own').append(row)
 }
}
function fill(){
 $('#paperName').value=draft.name;$('#subtitle').value=draft.tagline;$('#type').value=draft.font
 for(const c of document.querySelectorAll('#desks input'))c.checked=!draft.hidden.includes(c.value)
 preview();entries()
}
$('#edit').onclick=()=>{
 draft=structuredClone(complete);form.reset();$('#composer').open=false
 headline.setCustomValidity('');address.setCustomValidity('')
 fill();editor.showModal()
}
$('#cancel').onclick=()=>editor.close()
$('#defaults').onclick=()=>{Object.assign(draft,structuredClone(defaults));fill()}
$('#clearDemo').onclick=()=>{draft.stories=draft.stories.filter(s=>!s.sample);entries()}
form.oninput=()=>{headline.setCustomValidity('');address.setCustomValidity('');preview()}
function add(){
 let url
 try{url=new URL(address.value)}catch{}
 if(!headline.value.trim()||!url||!['http:','https:'].includes(url.protocol)||url.username||url.password){
  $('#composer').open=true
  const field=headline.value.trim()?address:headline
  field.setCustomValidity(field===address?'Enter a public HTTP or HTTPS article link.':'Enter a headline.')
  field.reportValidity();return false
 }
 const section=$('#desk').value
 draft.stories=draft.stories.filter(s=>s.url!==url.href)
 draft.stories.unshift({title:headline.value.trim(),about:$('#summary').value.trim(),url:url.href,section,source:url.hostname,custom:true})
 draft.date=new Date().toLocaleDateString('sv-SE')
 $(`#desks input[value="${section}"]`).checked=true
 headline.value=address.value=$('#summary').value=''
 entries();return true
}
$('#insert').onclick=add
form.onsubmit=e=>{
 e.preventDefault()
 if((headline.value||address.value||$('#summary').value)&&!add())return
 draft.name=$('#paperName').value.trim()||defaults.name
 draft.tagline=$('#subtitle').value.trim()
 draft.font=$('#type').value
 draft.hidden=Array.from(document.querySelectorAll('#desks input:not(:checked)'),c=>c.value)
 if(e.submitter===$('#export')){
  const publish={...draft,stories:draft.stories.filter(s=>!draft.hidden.includes(s.section))}
  const raw=JSON.stringify(publish).replaceAll('<','\\u003c')
  const page=original.replace($('#issue').textContent,()=>raw)
  const a=el('a');a.download='newspaper.html';a.href=URL.createObjectURL(new Blob([page],{type:'text/html'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);return
 }
 try{localStorage.setItem(storageKey+':edition',JSON.stringify(draft));location.reload()}
 catch{alert('Browser storage is unavailable. Download HTML to keep your edition.')}
}
