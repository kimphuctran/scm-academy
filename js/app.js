(function(){'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const supported=['fr','en','vi','nl'],key='kpt-lab-language';
const requested=new URL(location.href).searchParams.get('lang');
let saved,legacy;
try{saved=localStorage.getItem(key);legacy=localStorage.getItem('scm-language');}catch{}
let lang=[requested,saved,legacy,'en'].find(code=>supported.includes(code)),page='home';
function remember(){
 try{localStorage.setItem(key,lang);localStorage.setItem('scm-language',lang);}catch{}
}
if(supported.includes(requested))remember();
const tr=v=>v&&typeof v==='object'?(v[lang]??v.en??v.fr??''):String(v??'');
const tx=(fr,en,vi,nl)=>tr({fr,en,vi,nl});
let toastTimer;const notify=s=>{const e=$('#toast');e.textContent=s;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),4500);};
function download(name,text,mime='text/plain;charset=utf-8'){const b=new Blob([text],{type:mime}),url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
const nav=[['home','⌂','Mon parcours','My learning path',"Lộ trình học", "Mijn leertraject"],['simulations','◫','Simulations','Simulations',"Mô phỏng", "Simulaties"],['rl','▧','IA & aide à la décision','RL decision support',"Học tăng cường và quyết định", "RL en beslissingen"],['practice','✎','Exercices','Practice',"Bài tập", "Oefenen"],['exam','◷','DS blancs','Mock exams',"Thi thử", "Proefexamens"],['progress','▥','Mes progrès','My progress',"Tiến độ", "Mijn voortgang"],['formulas','ƒ','Formules & méthode','Formulas & method',"Công thức và phương pháp", "Formules en methode"]];
function renderRL(root){
const url='research/bcrl/exercises/interactive_rl.html?lang='+lang;
const t=tr;
root.innerHTML=`<div class="page-heading"><div><h1>${esc(t({fr:'Apprentissage par renforcement et aide à la décision',en:'Reinforcement learning and decision support',vi:"Học tăng cường và hỗ trợ quyết định",nl:"Bekrachtigingsleren en beslissingsondersteuning"}))}</h1><p>${esc(t({fr:'Laboratoire BCRL : comparez vos commandes avec une politique de référence et les recommandations RL.',en:'BCRL laboratory: compare your orders with a reference policy and inspect RL recommendations.',vi:"Trong bài BCRL, hãy so sánh đơn đặt hàng của bạn với chính sách tham chiếu và xem khuyến nghị từ học tăng cường.",nl:"Vergelijk je bestellingen in het BCRL-practicum met een referentiebeleid en bekijk de RL-aanbevelingen."}))}</p></div><a class="btn btn-primary" href="${url}" target="_blank" rel="noopener">${esc(t({fr:'Ouvrir en plein écran',en:'Open full laboratory',vi:"Mở toàn bộ bài thực hành",nl:"Volledig practicum openen"}))}</a></div><iframe id="rl-laboratory" src="${url}" title="${esc(t({fr:'Laboratoire de simulation BCRL',en:'BCRL interactive simulation laboratory',vi:"Mô phỏng tương tác BCRL",nl:"Interactieve BCRL-simulatie"}))}" style="display:block;width:100%;height:1250px;border:1px solid var(--line);border-radius:12px;background:white" loading="eager"></iframe>`;
const frame=root.querySelector('#rl-laboratory');
frame.addEventListener('load',()=>{try{const doc=frame.contentDocument;if(doc){const fit=()=>{frame.style.height=Math.max(850,doc.body.scrollHeight+24)+'px';};fit();if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(()=>{if(!frame.isConnected){observer.disconnect();return;}fit();});observer.observe(doc.body);}}}catch(_){/* local-file browser isolation: the full-page link remains available */}});
}
function render(){document.documentElement.lang=lang;$('#language').value=lang;$('#navigation').innerHTML=nav.map(([id,icon,fr,en,vi,nl])=>`<button class="nav-btn ${page===id?'active':''}" data-page="${id}" ${page===id?'aria-current="page"':''}><span class="nav-icon" aria-hidden="true">${icon}</span>${esc(tx(fr,en,vi,nl))}</button>`).join('');document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>navigate(b.dataset.page));
document.title='SCM Academy — '+tx('Gestion de la chaîne logistique','Supply Chain Management','Quản trị chuỗi cung ứng','Ketenbeheer');
$('.skip-link').textContent=tx('Aller au contenu','Skip to content','Đến nội dung','Naar de inhoud');
$('#course-label').textContent=tx('SUPPLY CHAIN I · ATELIERS INTERACTIFS','SUPPLY CHAIN I · INTERACTIVE PRACTICE','CHUỖI CUNG ỨNG I · THỰC HÀNH TƯƠNG TÁC','SUPPLY CHAIN I · INTERACTIEF OEFENEN');
$('#course-badge').textContent='SCM Academy';
$('#navigation').setAttribute('aria-label',tx('Navigation principale','Main navigation','Điều hướng chính','Hoofdnavigatie'));
$('label[for="language"]').textContent=tx('Langue','Language','Ngôn ngữ','Taal');
$('#full-screen').title=tx('Plein écran','Full screen','Toàn màn hình','Volledig scherm');
$('#nav-label').textContent=tr({fr:'VOTRE ESPACE D’APPRENTISSAGE',en:'YOUR LEARNING SPACE',vi:"KHÔNG GIAN HỌC TẬP",nl:"JE LEEROMGEVING"});$('#offline-label').textContent=tr({fr:'Fonctionne hors ligne',en:'Works offline',vi:"Dùng được ngoại tuyến",nl:"Werkt offline"});$('#sidebar-tip').textContent=tr({fr:'Observer. Essayer. Comprendre. Recommencer avec d’autres données.',en:'Observe. Try. Understand. Repeat with new data.',vi:"Quan sát, thử nghiệm, tìm hiểu rồi lặp lại với dữ liệu khác.",nl:"Observeer, probeer en begrijp. Herhaal met andere gegevens."});$('#projection').textContent=tr({fr:'Projection',en:'Projector mode',vi:"Trình chiếu",nl:"Presentatiemodus"});$('#app-footer').textContent=tr({fr:'SCM · Laboratoire et entraînement · Calculer, vérifier, interpréter',en:'SCM · Interactive laboratory · Calculate, check, interpret',vi:"SCM · Thực hành tương tác · Tính toán, kiểm tra, diễn giải",nl:"SCM · Interactief practicum · Berekenen, controleren, interpreteren"});
const ctx={lang,bank:window.SCM_BANK,t:tr,navigate,notify,download,escape:esc};if(window.SCMLearning?.cleanup)window.SCMLearning.cleanup();if(page==='simulations')window.SCMSimulations.render($('#content'),ctx);else if(page==='rl')renderRL($('#content'));else window.SCMLearning.render(page,$('#content'),ctx);
try{if(window.google?.colab?.output)google.colab.output.setIframeHeight(1100,true);}catch(_){}
}
function navigate(next){page=next;render();window.scrollTo({top:0,behavior:'auto'});$('#content').focus({preventScroll:true});}
$('#language').onchange=e=>{if(!supported.includes(e.target.value))return;
 lang=e.target.value;remember();
 try{const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(history.state,'',url);}catch{}
 render();};$('#projection').onclick=()=>{document.documentElement.classList.toggle('projection');$('#projection').setAttribute('aria-pressed',document.documentElement.classList.contains('projection'));};$('#full-screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(_){notify(tr({fr:'Utiliser le mode Projection ou ouvrir le fichier HTML dans un onglet séparé.',en:'Use Projector mode or open the HTML file in its own tab.',vi:"Dùng chế độ trình chiếu hoặc mở tệp HTML ở thẻ riêng.",nl:"Gebruik de presentatiemodus of open het HTML-bestand in een apart tabblad."}));}};
window.SCMApp={navigate,render,getLanguage:()=>lang};render();
})();
