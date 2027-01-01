/* 4개 국어. DICT의 한국어 문장을 화면에서 바꿉니다. 키의 #은 숫자, *은 아무 말이며 번역의 $1, $2가 그 자리입니다.
   app.js가 나중에 써 넣는 글도 지켜보다가 바꾸므로, 한국어 문구를 고치면 dict.js의 같은 문장도 함께 고쳐 주세요. */
const L10N=(()=>{
 const LANGS=['ko','en','ja','zh'],HTML={ko:'ko',en:'en',ja:'ja',zh:'zh-Hans'},ATTR=['placeholder','aria-label','aria-valuetext','alt','title'],SKIP='[data-ko],[translate=no],script,style',HAN=/[가-힣]/;
 const root=document.documentElement,key=root.dataset.site+':lang',src=new WeakMap(),missing=new Set();
 let lang='ko';try{lang=localStorage.getItem(key)||'ko'}catch{}if(!LANGS.includes(lang))lang='ko';
 const esc=s=>s.replace(/[.+?^${}()|[\]\\]/g,'\\$&'),pats=Object.keys(DICT).filter(k=>/[#*]/.test(k)).map(k=>[new RegExp('^'+esc(k).replace(/#/g,'([\\d.,:]+)').replace(/\*/g,'(.+?)')+'$'),DICT[k]]);
 function t(s){const i=LANGS.indexOf(lang)-1;if(i<0||!HAN.test(s))return s;const d=DICT[s];if(d)return d[i];for(const[r,v]of pats){const m=s.match(r);if(m)return v[i].replace(/\$(\d)/g,(_,n)=>t(m[n]))}missing.add(s);return s}
 const conv=s=>{const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/);return m[1]+t(m[2].replace(/\s+/g,' '))+m[3]};
 /* 원문을 기억해 두고 바꿉니다. now: 지금 값, put: 새 값 쓰기 */
 function swap(o,name,now,put){let r=src.get(o);if(!r)src.set(o,r={});let e=r[name];if(!e||e.out!==now){if(!HAN.test(now)){delete r[name];return}e=r[name]={ko:now}}e.out=lang==='ko'?e.ko:conv(e.ko);if(e.out!==now)put(e.out)}
 const text=n=>{if(!n.parentElement?.closest(SKIP))swap(n,'t',n.data,v=>n.data=v)};
 const attrs=el=>{if(!el.closest(SKIP))for(const a of ATTR){const v=el.getAttribute(a);if(v)swap(el,a,v,x=>el.setAttribute(a,x))}};
 function tree(n){if(n.nodeType===3)return text(n);if(n.nodeType!==1)return;attrs(n);const w=document.createTreeWalker(n,5);while(w.nextNode()){const c=w.currentNode;c.nodeType===3?text(c):attrs(c)}}
 const title=document.title,desc=document.querySelector('meta[name=description]'),dko=desc.content;
 function set(l,first){lang=l;if(!first)try{localStorage.setItem(key,l)}catch{}root.lang=HTML[l];document.title=t(title);desc.content=t(dko);tree(document.body);if(!first)dispatchEvent(new Event('langchange'))}
 const pick=document.querySelector('.lang');pick.value=lang;pick.onchange=()=>set(pick.value);set(lang,true);
 new MutationObserver(ms=>{if(lang==='ko')return;for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(tree);else if(m.type==='attributes')attrs(m.target);else text(m.target)}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
 return{t,missing,get lang(){return lang}}})();
