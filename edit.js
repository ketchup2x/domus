/* Domus Orphanage — 수정 화면들 (app.js 다음에 읽힘, 같은 이름들을 함께 씀)
   8) 패널 · 언어 전환   8-1) 이미지(크롭 · 줄이기 · 올리기)   8-2) 기록 수정(내용 · 이미지 · 테이프)
   8-3) 꾸미기(생김새 · 이미지 · 배치 · 카세트 · 템플릿/연동)   9) 계정(등록 · 내 고아 · 관리)   9-1) 관리자(공지 · 스크립트 · 페이지 디자인) */
'use strict';

/* ================= 8) 패널 ================= */
let panelEl = null, panelKeep = false;
let EDL = LANG; // 수정할 때 쓰는 언어
function closePanel(force){ if(!panelEl) return; if(panelKeep && !force) return; const c=panelEl._onClose; panelEl.remove(); panelEl=null; panelKeep=false; c&&c(); }
/* 오른쪽에 열리는 수정 패널. draw()가 HTML, bind(el,P)로 이벤트 연결, onSave가 있으면 저장 버튼.
   langs:true 이면 위에 '쓰는 언어' 전환이 생기고, 바꾸면 draw()를 다시 그림 */
function panel({title, sub='', body, draw, bind, onSave, onCancel, onClose, onRevert, saveLabel='저장', keep=false, clear=false, langs=false, stay=true, wide=false, snap=null, restore=null}){
  closePanel(true); panelKeep=keep;
  const w=document.createElement('div');
  const lang = () => langs ? `<span class="edl" role="group" aria-label="Writing language"><span>쓰는 언어</span>${[['en','English'],['ko','한국어']].map(([l,n])=>`<button type="button" data-edl="${l}" aria-pressed="${l===EDL}">${n}</button>`).join('')}</span>` : '';
  w.innerHTML=`<div class="ed-back${clear?' clear':''}"></div><aside class="ed${wide?' wide':''}" role="dialog" aria-label="${esc(title)}"><div class="ed-h"><b>${esc(title)}</b><span style="display:flex;gap:14px;align-items:baseline"><span style="color:#5C5C5C">${sub}</span><button class="lk" data-x aria-label="Close">닫기 ✕</button></span></div>
    ${langs?`<div class="ed-l">${lang()}<span class="help">English로 적은 글은 영어 화면(en), 한국어로 적은 글은 한국어 화면(ko)에 나옵니다. 한쪽이 비어 있으면 적힌 쪽 글이 보입니다.</span></div>`:''}
    <div class="ed-b"></div>${onSave?`<div class="ed-f"><span class="msg"></span>${snap?'<button class="lk" data-un title="방금 한 것 하나를 되돌립니다" disabled>↶ 되돌리기</button>':''}${onRevert?'<button class="lk" data-rv title="고친 것을 모두 되돌립니다 (마지막으로 저장한 상태)">처음으로</button>':''}<button class="btn ghost" data-c>${stay?'닫기':'취소'}</button><button class="btn" data-s>${esc(saveLabel)}</button></div>`:'<div class="ed-f"><span class="msg"></span></div>'}</aside>`;
  document.body.appendChild(w); panelEl=w; w._onClose=onClose;
  const b=$('.ed-b',w);
  const P = { el:$('.ed',w), body:b, orig:{}, ckOpen:null, msg:t=>{ const m=$('.msg',w); if(m) m.textContent=t||''; },
    redraw:h=>{ const y=b.scrollTop; b.innerHTML=h ?? (draw?draw():''); bind&&bind(b, P); colorKit(b, P); imgHints(b); b.scrollTop=y; } };
  w.addEventListener('change', e=>{ if(e.target.type==='color') pushRecent(e.target.value); }, true);
  /* 한 단계씩 되돌리기: 바꾸기 직전 상태를 쌓아 두고 하나씩 꺼냄 */
  const hist=[]; let lastT=0, lastEl=null; const unB=$('[data-un]',w);
  const upd = () => { if(unB) unB.disabled=!hist.length; };
  const push = () => { if(!snap) return; const v=JSON.stringify(snap()); if(hist[hist.length-1]===v) return; hist.push(v); if(hist.length>40) hist.shift(); upd(); };
  if(snap){
    b.addEventListener('input', e=>{ const now=Date.now(); if(e.target!==lastEl || now-lastT>800) push(); lastEl=e.target; lastT=now; }, true);
    b.addEventListener('click', e=>{ if(e.target.closest('button')) { lastEl=null; push(); } }, true);
    const onDesk = e => { if(panelEl!==w){ document.removeEventListener('pointerdown', onDesk, true); return; } if(e.target.closest?.('[data-mv],[data-stk]')){ lastEl=null; push(); } };
    document.addEventListener('pointerdown', onDesk, true);
    unB?.addEventListener('click', ()=>{ if(!hist.length) return; const v=hist.pop(); lastEl=null; restore(JSON.parse(v)); P.redraw(); upd(); P.msg('하나 되돌렸습니다.'); });
  }
  $('[data-rv]',w)?.addEventListener('click', ()=>{ push(); onRevert(P); P.redraw(); P.msg('마지막으로 저장한 상태로 돌아갔습니다.'); });
  const cancel = () => { onCancel&&onCancel(); closePanel(true); };
  $('[data-x]',w).onclick=cancel; $('.ed-back',w).onclick=cancel; $('[data-c]',w)?.addEventListener('click',cancel);
  const bindLang = () => $$('[data-edl]',w).forEach(x=>x.onclick=()=>{ EDL=x.dataset.edl; $('.ed-l',w).firstElementChild.outerHTML=lang(); bindLang(); P.redraw(); });
  bindLang();
  $('[data-s]',w)?.addEventListener('click', async e=>{ const btn=e.currentTarget; btn.disabled=true; P.msg('저장 중…');
    try { await onSave(b, P); if(stay && panelEl===w){ btn.disabled=false; const t=new Date(); P.msg(`저장했습니다 · ${pad(t.getHours())}:${pad(t.getMinutes())}`); toast('저장했습니다.'); } else { closePanel(true); toast('저장했습니다.'); } } catch(err){ console.error(err); P.msg(err.message||String(err)); btn.disabled=false; } });
  P.redraw(body ?? (draw?draw():''));
  return P;
}
/* 색 고르기 도우미: 색 칸 옆 ▾ 를 누르면 원래 색 · 최근에 고른 색 · 팔레트가 나옴 */
const RECENT_KEY = 'domus-recent-colours';
const recentCols = () => { try { return (JSON.parse(localStorage.getItem(RECENT_KEY)||'[]')||[]).filter(c=>safeColor(c)).slice(0,12); } catch(e){ return []; } };
const pushRecent = c => { c=String(c||'').toLowerCase(); if(!safeColor(c)) return; const a=[c,...recentCols().filter(x=>x!==c)].slice(0,12); try { localStorage.setItem(RECENT_KEY, JSON.stringify(a)); } catch(e){} };
const PALETTE = () => [...new Set(['#161616','#1C1C1C','#2C2C2C','#5C5C5C','#8E8E8C','#C6C6C6','#D9D9D6','#E9E9E6','#F4F4F1','#FAFAF8',
  '#B79E70','#7D8FA0','#6B2420','#83846F','#D6D3CB','#B5B8B6','#D5DADF','#DCE2E8','#8E2A20','#2B3E8C','#2F55B4','#22305F'].map(c=>c.toLowerCase()))];
const ckKey = inp => [...inp.attributes].filter(a=>a.name.startsWith('data-')&&a.name!=='data-kit').map(a=>a.name+'='+a.value).join('&');
function colorKit(root, P){
  $$('input[type=color]', root).forEach(inp=>{
    if(inp.dataset.kit) return; inp.dataset.kit='1';
    const id=ckKey(inp); if(!(id in P.orig)) P.orig[id]=inp.value;
    const b=document.createElement('button'); b.type='button'; b.className='ck-b'; b.textContent='▾'; b.title='원래 색 · 최근 색 · 팔레트'; b.setAttribute('aria-label','색 목록'); const wr=document.createElement('span'); wr.className='ck-w'; inp.parentNode.insertBefore(wr, inp); wr.append(inp, b);
    const open = () => { const row=inp.closest('.var')||wr.parentElement; const old=row.nextElementSibling; if(old?.classList.contains('ck')){ old.remove(); P.ckOpen=null; return; }
      $$('.ck',root).forEach(x=>x.remove()); P.ckOpen=id;
      const sw = (c,l='') => `<button type="button" data-ck="${c}" title="${l||c}" style="background:${c}"></button>`;
      const rec=recentCols();
      const d=document.createElement('div'); d.className='ck';
      d.innerHTML=`<span>원래</span>${sw(P.orig[id],'원래 색 '+P.orig[id])}<span>최근</span>${rec.map(c=>sw(c)).join('')||'<em>없음</em>'}<span>팔레트</span>${PALETTE().map(c=>sw(c)).join('')}`;
      row.after(d);
      d.onclick=e=>{ const c=e.target.dataset?.ck; if(!c) return; inp.value=c; pushRecent(c); inp.dispatchEvent(new Event('input',{bubbles:true})); inp.dispatchEvent(new Event('change',{bubbles:true})); };
    };
    b.onclick=open;
    if(P.ckOpen===id) open();
  });
}
/* 요소 이미지의 비율 · 권장 크기: 지금 화면에 그 요소가 있으면 재고, 없으면 기본 크기표 */
const IMG_SIZE = {seal:[60,60], folder:[580,390], 'folder-front':[580,376], 'folder-tab':[209,31], album:[860,1100], 'album-frame':[120,160],
  'rec-folder':[1194,800], 'rec-folder-tab':[246,34], 'rec-sheet':[540,764], 'rec-under1':[540,764], 'rec-under2':[540,764], 'rec-index':[128,48], 'rec-clip':[78,56],
  'rec-attach':[366,520], 'rec-print':[252,314], 'rec-print2':[196,236], 'rec-paperclip':[22,66], 'rec-tag':[60,156], 'rec-card':[330,196], 'rec-cassette':[248,158],
  'tape-sheet':[480,760], 'n-strip':[280,80], 'n-letter':[720,960]};
function imgSize(k){
  const el=document.querySelector(`#app [data-img="${k}"]`);
  if(el && el.offsetWidth>4 && el.offsetHeight>4){ const u=parseFloat(getComputedStyle(el.closest('.lay-desk')||document.body).getPropertyValue('--u'))||1; return [Math.round(el.offsetWidth/u), Math.round(el.offsetHeight/u)]; }
  return IMG_SIZE[k]||null;
}
const imgHintText = k => { const s=imgSize(k); if(!s) return ''; const g=(a,b)=>b?g(b,a%b):a, r=s[0]/s[1]; return `비율 ${r>=1?(r).toFixed(2)+' : 1':'1 : '+(1/r).toFixed(2)} · 권장 ${s[0]*2} × ${s[1]*2}px 이상`; };
function imgHints(root){ $$('[data-hint]',root).forEach(el=>{ el.textContent=imgHintText(el.dataset.hint); }); }
const aspectOf = k => { const s=imgSize(k); return s ? s[0]/s[1] : null; };
/* 이미 올린 이미지를 다시 자르기: 저장된 사본에서 다시 잘라 새로 올림(원본은 보관하지 않으므로 잘려 나간 부분은 되살릴 수 없음) */
function loadUrlImg(src){ return new Promise((res,rej)=>{ const im=new Image(); im.crossOrigin='anonymous'; im.onload=()=>res(im); im.onerror=()=>rej(new Error('이미지를 불러오지 못했습니다.')); im.src=src; }); }
async function recropImage(src, {aspect=null, title='다시 자르기', max=IMG_MAX, limit=IMG_LIMIT, thumb=false}={}){
  if(!safeSrc(src)) return null;
  const img=await loadUrlImg(src); const box=await cropUI(img,{aspect,title}); if(!box) return null;
  toast('올리는 중…');
  const out=await api.upload(auth.pw, await encode(img, box, max, limit));
  const th=thumb ? await api.upload(auth.pw, await encode(img, box, 360, live?60*1024:24*1024)) : '';
  return {src:out, th};
}
/* 두 언어 입력칸: 지금 쓰는 언어의 글을 보여 주고, 다른 언어의 글은 흐리게(placeholder) */
const LI = (v, attrs) => `<input type="text" ${attrs} value="${esc(LGet(v,EDL))}" placeholder="${esc(LOther(v,EDL))}">`;
const LT = (v, attrs, rows=3) => `<textarea ${attrs} rows="${rows}" placeholder="${esc(LOther(v,EDL))}">${esc(LGet(v,EDL))}</textarea>`;

/* 수정 창은 한국어로: 화면(기록)에 찍히는 영어 이름은 그대로 두고, 수정 창에서만 한국어로 보여 줌 */
const KO = {
  'Folder back':'폴더 뒷면','Folder front':'폴더 앞면',
  'Edit buttons':'수정 버튼 색',
  'Folder peek (hover)':'빼꼼 (마우스오버)','Registered image':'등록한 이미지','Decoration (sticker)':'장식 (스티커)','Record sheet':'서류','Extra upload':'추가 업로드',
  'Kind (left strip)':'종류 (왼쪽 띠)', 'Record form — pages, tabs, prints':'서식 — 페이지 레이아웃 · 인덱스 탭 · 두 번째 사진', 'Extra upload 2':'추가 업로드 2', 'Decoration 2':'장식 2', 'Decoration 3':'장식 3', 'Extra upload 3':'추가 업로드 3',
  /* 요소 이미지 */ 'Seal (header)':'인장 (헤더)','Folder body':'폴더 몸체','Folder tab':'폴더 탭','Album sheet':'앨범 종이','Album photo frame':'앨범 사진 테두리','Open folder':'펼친 폴더','Record sheet (front)':'기록지 (맨 앞)',
  'Sheet behind 1':'뒤 종이 1','Sheet behind 2':'뒤 종이 2','Index tab':'인덱스 탭','Binder clip':'바인더 집게','Attachment sheet':'첨부 종이','Photo print frame':'사진 인화지','Second print':'두 번째 사진','Paper clip':'종이 클립',
  'Hanging tag':'꼬리표','Index card':'색인 카드','Cassette (way to tapes)':'카세트 (테이프로 가는 길)','Cassette — selected':'카세트 — 고른 것','VHS — selected':'VHS — 고른 것','Mini cassette — selected':'미니 카세트 — 고른 것','CD — selected':'CD — 고른 것',
  'Cassette — in stack':'카세트 — 쌓인 것','VHS — in stack':'VHS — 쌓인 것','Mini cassette — in stack':'미니 카세트 — 쌓인 것','CD — in stack':'CD — 쌓인 것','Transcript sheet':'녹취록 종이','Notice strip':'공지 띠','Letter paper':'편지지','Script viewer panel':'스크립트 창',
  'Cassette design (image)':'카세트 디자인 (이미지)',
  /* 디자인 변수 */ 'Background':'배경','Ink':'글자','Muted text':'흐린 글자','Rules / lines':'선','Accent (stamps)':'강조 (도장)','Paper (main sheet)':'종이 (주 서류)','Interface':'화면 글꼴','Headings / labels':'제목 · 라벨','Typed values':'타자 값','Handwriting':'손글씨',
  'Printed form':'인쇄 양식','Reading text (scripts)':'읽는 글 (스크립트)','Title (gate)':'제목 (게이트)','Base text size':'기본 글자 크기','Object size (file page)':'물건 크기 (파일 페이지)',
  /* 페이지 */ 'All pages':'모든 페이지','Gate':'게이트','Access (sign in)':'로그인','Loading':'로딩','Wards':'파일 목록','File':'파일','Tapes':'테이프','Notices':'공지','Script':'스크립트',
  /* 고정 문구 */ 'Telephone':'전화','Cable':'전보','Town':'도시','Guardian':'보호자','Copy':'사본 표기','Subtitle':'부제','Footer left':'푸터 왼쪽','Footer right':'푸터 오른쪽','Signature':'서명','Signature title':'서명 직함',
  /* 꾸미기 */ 'Look — colours, pattern, type':'생김새 — 색 · 무늬 · 글꼴','Element images':'요소 이미지','Arrangement & stickers':'배치 · 스티커','Cassettes & tapes':'카세트 · 테이프',
  'none':'없음','lines':'줄','grid':'모눈','dots':'점','stripes':'사선','check':'체크','cross-hatch':'빗금 교차','own tile':'내 타일 이미지','Cassette':'카세트',
  /* 매체 · 섹션 */ 'VHS':'VHS','Mini cassette':'미니 카세트','CD':'CD',
  'IMAGE':'이미지','INFORMATION':'기본 정보','APPEARANCE':'외모','TRAITS':'특성','RELATIONSHIPS':'관계','SCHOOL':'학교','ORPHANAGE':'고아원','MEDICAL':'의료 기록','FEATS':'업적',
  'Stamp (e.g. MISSING) — also on the hanging tag':'도장 (예: MISSING) — 꼬리표에도 찍힘','Stamp — first line in bold':'도장 — 첫 줄은 굵게'
};
const K = t => KO[t] ?? t;
/* 기록 항목 이름 옆 한국어 설명 */
const GLOSS = {'case reference no.':'케이스 번호','name':'이름','sex / gender':'성별','date of birth':'생년월일','age':'나이','date of admission':'입소일','age upon admission':'입소 당시 나이','name of father':'아버지 이름','name of mother':'어머니 이름',
  'national insurance no.':'국민보험 번호','nhs number':'NHS 번호 (의료)','assets':'재산','height':'키','eye colour':'눈 색','skin tone':'피부색','hair colour':'머리색','build':'체격','distinguishing marks':'눈에 띄는 특징 (흉터 등)','trait':'특성',
  'guardian / caretaker':'보호자','mother':'어머니','father':'아버지','physician':'주치의','[name]':'[이름]','attendance':'출석','academic performance':'성적','behaviour in school':'학교 생활 태도','other':'기타',
  'guardian in charge':'담당 보호자','rent status':'집세 상태','current status':'현재 상태','last update':'최근 갱신','caretaker’s case notes':'보호자 기록 (가림)','diagnosis':'진단','general':'일반','mental / psychological':'정신 · 심리',
  'hospitalisation':'입원','external risk factors':'외부 위험 요인','doctor’s note':'의사 소견','note':'메모','feat':'업적'};
const gloss = k => { const e=String(isLV(k)?(k.en||''):(k||'')).trim().toLowerCase(); return GLOSS[e]||''; };
const twoClick = (el, label='한 번 더 누르면 삭제') => { if(el.dataset.sure) return true; el.dataset.sure=1; el.textContent=label; return false; };

/* ================= 8-1) 이미지: 고르기 → 자르기 → 줄이기 → 올리기 =================
   서버 부담을 줄이려고 올리기 전에 브라우저에서 줄임: 긴 변 1600px, 한 장 500KB 이하(webp). 원본은 보관하지 않음.
   체험 모드는 브라우저 저장 공간이 작아 1200px · 160KB */
const IMG_MAX = live ? 1600 : 1200, IMG_LIMIT = live ? 500*1024 : 160*1024;
function pickFile(){ return new Promise(res=>{ const i=document.createElement('input'); i.type='file'; i.accept='image/png,image/jpeg,image/webp,image/gif'; i.onchange=()=>res(i.files[0]||null); i.addEventListener('cancel',()=>res(null)); i.click(); }); }
function loadImg(file){ return new Promise((res,rej)=>{ const u=URL.createObjectURL(file), im=new Image(); im.onload=()=>res(im); im.onerror=()=>{ URL.revokeObjectURL(u); rej(new Error('이미지를 읽을 수 없습니다.')); }; im.src=u; }); }
const toBlob = (c,type,q) => new Promise(r=>c.toBlob(r,type,q));
async function encode(img, box, max, limit){
  let k=Math.min(1, max/Math.max(box.w,box.h)); const bg=safeColor(box.bg);
  for(let round=0; round<6; round++){
    const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(box.w*k)); c.height=Math.max(1,Math.round(box.h*k));
    const g=c.getContext('2d'); if(bg){ g.fillStyle=bg; g.fillRect(0,0,c.width,c.height); }
    g.drawImage(img, box.x, box.y, box.w, box.h, 0, 0, c.width, c.height);
    /* 투명 배경은 webp(투명 지원)로, webp를 못 쓰는 브라우저에서는 png → 그래도 안 되면 흰 배경 jpeg */
    for(const q of [.9,.82,.74,.66,.58]){ let b=await toBlob(c,'image/webp',q); if(!b||b.type!=='image/webp') b=bg?await toBlob(c,'image/jpeg',q):await toBlob(c,'image/png'); if(b && b.size<=limit) return b; }
    k*=.8;
  }
  fail('이미지를 충분히 줄이지 못했습니다. 더 작은 이미지를 골라 주세요.');
}
/* 이미지 하나 받기: {src, th(작은 사본)} 또는 null(취소). aspect를 주면 그 비율로 자르기 시작 */
async function getImage({aspect=null, title='이미지 자르기', max=IMG_MAX, limit=IMG_LIMIT, thumb=false, file=null}={}){
  file = file || await pickFile(); if(!file) return null;
  if(!/^image\//.test(file.type)) { toast('이미지 파일만 올릴 수 있습니다.'); return null; }
  const img=await loadImg(file); const box=await cropUI(img, {aspect, title}); if(!box){ URL.revokeObjectURL(img.src); return null; }
  toast('올리는 중…');
  try { const src=await api.upload(auth.pw, await encode(img, box, max, limit));
    const th=thumb ? await api.upload(auth.pw, await encode(img, box, 360, live?60*1024:24*1024)) : '';
    return {src, th};
  } finally { URL.revokeObjectURL(img.src); }
}
/* 크롭 화면: 상자를 끌어 옮기고, 네 모서리로 크기 조절. 비율 버튼 */
function cropUI(img, {aspect=null, title='이미지 자르기'}={}){
  return new Promise(res=>{
    const W=img.naturalWidth, H=img.naturalHeight;
    const ratios=[...(aspect?[['맞춤',aspect]]:[]),['자유',null],['원본 비율',W/H],['1:1',1],['3:4',3/4],['4:3',4/3],['16:9',16/9]];
    let ratio=aspect||null;
    const w=document.createElement('div'); w.className='crop-back';
    w.innerHTML=`<div class="crop" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="crop-h"><b>${esc(title)}</b><span style="color:#8A8A8A">${W} × ${H}</span></div>
      <div class="crop-stage"><img alt="" draggable="false"><div class="crop-box" tabindex="0" aria-label="자를 부분"><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div></div>
      <div class="crop-r"><span>비율:</span>${ratios.map(([l,r],i)=>`<button type="button" data-r="${i}" aria-pressed="${r===ratio&&(i===0||!aspect||l==='맞춤')?'true':'false'}">${l}</button>`).join('')}</div>
      <div class="crop-r"><span>배경:</span><button type="button" data-bg="none" aria-pressed="true">투명 그대로</button><button type="button" data-bg="fill" aria-pressed="false">색 채우기</button><input type="color" data-bgc value="#F4F4F1" aria-label="배경 색" style="width:34px;height:22px;padding:0;border:1px solid #C6C6C6"><span style="color:#8A8A8A">배경을 지운 PNG는 '투명 그대로'로 두면 비친 채 올라갑니다.</span></div>
      <div class="crop-f"><span class="crop-size"></span><span style="flex:1"></span><button type="button" class="lk" data-all>전체 이미지</button><button type="button" class="btn ghost" data-c>취소</button><button type="button" class="btn" data-ok>이 부분 사용</button></div></div>`;
    document.body.appendChild(w);
    const st=$('.crop-stage',w), im=$('img',w), bx=$('.crop-box',w), sz=$('.crop-size',w);
    im.src=img.src; let bg=null;
    const showBg=()=>{ st.style.background = bg || 'repeating-conic-gradient(#D6D6D4 0 25%, #F2F2F0 0 50%) 0 0/16px 16px'; };
    showBg();
    $$('[data-bg]',w).forEach(b=>b.onclick=()=>{ bg = b.dataset.bg==='fill' ? $('[data-bgc]',w).value : null; $$('[data-bg]',w).forEach(x=>x.setAttribute('aria-pressed',x===b)); showBg(); });
    $('[data-bgc]',w).oninput=e=>{ bg=e.target.value; $$('[data-bg]',w).forEach(x=>x.setAttribute('aria-pressed',x.dataset.bg==='fill')); showBg(); };
    const s=Math.min(1, (Math.min(760,innerWidth-48))/W, Math.max(160,innerHeight-230)/H), dw=W*s, dh=H*s;
    st.style.width=dw+'px'; st.style.height=dh+'px'; im.style.width=dw+'px'; im.style.height=dh+'px';
    let r={x:0,y:0,w:dw,h:dh};
    const fitRatio=()=>{ if(!ratio) return; let ww=dw, hh=ww/ratio; if(hh>dh){ hh=dh; ww=hh*ratio; } r={x:(dw-ww)/2,y:(dh-hh)/2,w:ww,h:hh}; };
    const draw=()=>{ bx.style.left=r.x+'px'; bx.style.top=r.y+'px'; bx.style.width=r.w+'px'; bx.style.height=r.h+'px'; sz.textContent=`${Math.round(r.w/s)} × ${Math.round(r.h/s)} px`; };
    fitRatio(); draw();
    $$('[data-r]',w).forEach(b=>b.onclick=()=>{ ratio=ratios[+b.dataset.r][1]; $$('[data-r]',w).forEach(x=>x.setAttribute('aria-pressed',x===b)); if(ratio) fitRatio(); draw(); });
    $('[data-all]',w).onclick=()=>{ ratio=null; $$('[data-r]',w).forEach(x=>x.setAttribute('aria-pressed',ratios[+x.dataset.r][0]==='자유')); r={x:0,y:0,w:dw,h:dh}; draw(); };
    const MIN=16;
    bx.addEventListener('pointerdown',e=>{ e.preventDefault(); const h=e.target.dataset.h||'', sx=e.clientX, sy=e.clientY, o={...r};
      try { bx.setPointerCapture(e.pointerId); } catch(x){}
      const mv=ev=>{ const dx=ev.clientX-sx, dy=ev.clientY-sy;
        if(!h){ r.x=Math.max(0,Math.min(dw-o.w,o.x+dx)); r.y=Math.max(0,Math.min(dh-o.h,o.y+dy)); }
        else { const L=h.includes('w'), T=h.includes('n');
          let x1=L?o.x+dx:o.x, x2=L?o.x+o.w:o.x+o.w+dx, y1=T?o.y+dy:o.y, y2=T?o.y+o.h:o.y+o.h+dy;
          x1=Math.max(0,Math.min(x1,x2-MIN)); x2=Math.min(dw,Math.max(x2,x1+MIN)); y1=Math.max(0,Math.min(y1,y2-MIN)); y2=Math.min(dh,Math.max(y2,y1+MIN));
          if(ratio){ let ww=x2-x1, hh=ww/ratio; const maxH=T?y2:dh-y1; if(hh>maxH){ hh=maxH; ww=hh*ratio; if(L) x1=x2-ww; else x2=x1+ww; } if(T) y1=y2-hh; else y2=y1+hh; }
          r={x:x1,y:y1,w:x2-x1,h:y2-y1}; }
        draw(); };
      const up=()=>{ bx.removeEventListener('pointermove',mv); bx.removeEventListener('pointerup',up); bx.removeEventListener('pointercancel',up); };
      bx.addEventListener('pointermove',mv); bx.addEventListener('pointerup',up); bx.addEventListener('pointercancel',up); });
    bx.addEventListener('keydown',e=>{ const d={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key]; if(!d) return; e.preventDefault(); r.x=Math.max(0,Math.min(dw-r.w,r.x+d[0])); r.y=Math.max(0,Math.min(dh-r.h,r.y+d[1])); draw(); });
    const end=v=>{ w.remove(); document.removeEventListener('keydown',key); res(v); };
    const key=e=>{ if(e.key==='Escape') end(null); };
    document.addEventListener('keydown',key);
    $('[data-c]',w).onclick=()=>end(null);
    $('[data-ok]',w).onclick=()=>end({x:Math.round(r.x/s), y:Math.round(r.y/s), w:Math.max(1,Math.round(r.w/s)), h:Math.max(1,Math.round(r.h/s)), bg});
  });
}

/* ================= 8-2) 기록 수정 (자기 고아만) ================= */
async function savePc(p){
  await api.savePc(p.id, auth.pw, p.data); p.updated_at=new Date().toISOString(); sweepLater();
  const i=PCS.findIndex(x=>x.id===p.id); const d=p.data;
  if(i>=0){ PCS[i].data={...PCS[i].data, name:d.name, caseNo:d.caseNo, folderColor:d.folderColor, thumb:d.thumb, style:d.style||{}, link:d.link||{}}; PCS[i].updated_at=p.updated_at; }
}
/* 저장한 뒤 잠시 있다가, 안 쓰게 된 예전 이미지 파일을 서버에서 지움 */
let sweepT=0; const sweepLater = () => { clearTimeout(sweepT); sweepT=setTimeout(()=>{ if(auth?.pw) api.sweep(auth.pw).catch(e=>console.warn('sweep', e.message)); }, 2000); };
async function saveOwnerData(od){ await api.saveOwner(auth.pw, od); sweepLater(); OWNERS[meKey()]={...(OWNERS[meKey()]||{}), data:od}; }
const thumbOf = d => { const im=(d.images||[])[0]; return im ? (im.th||im.src||'') : ''; };

/* 기록 수정: [edit] 하나로 모든 페이지를 한 창에서 고침. 고치는 대로 왼쪽에 바로 보이고(p._dpv), 저장해야 남음.
   페이지마다 꾸미기 → 서식에서 고른 레이아웃에 맞는 칸(줄 · 사진 · 글 · 체크 · 칸 너비)이 나옴 */
const ROW_TYPES = [['r','항목'],['h','제목 줄'],['b','가림'],['c','체크']];
const IMG_RATIO = {IMG:332/388, L2:106/124, L3:368/276, L4:1, L8:124/166};
function editRecord(p){
  let saved=clone(p.data); const W={d:clone(p.data)}; p._dpv=W.d;
  const keysOf = () => { const d=W.d; if(!Array.isArray(d.pages)) d.pages=pageKeys(d); d.pageLabels=d.pageLabels||{}; return d.pages; };
  keysOf();
  let sel = secList(W.d)[recSec]?.[0] || keysOf()[0], adding=false, newName='', newLay='L1';
  let rt=0; const live=()=>{ cancelAnimationFrame(rt); rt=requestAnimationFrame(()=>{ p._dpv=W.d; drawFile(p); }); };
  const go = key => { sel=key; const i=secList(W.d).findIndex(s=>s[0]===key); if(i>=0) recSec=i; };
  const sec = key => { const d=W.d; d.sections=d.sections||{}; const s=d.sections[key]=d.sections[key]||{}; s.rows=s.rows||[]; return s; };
  const imgsOf = key => { if(key==='image'){ W.d.images=W.d.images||[]; return W.d.images; } const s=sec(key); s.imgs=s.imgs||[]; return s.imgs; };
  const form = () => { const d=W.d; d.style=d.style||{}; d.style.form=d.style.form||{}; d.style.form.pages=d.style.form.pages||{}; return d.style.form; };
  const esN = () => ({...p, _preview:undefined, data:W.d});
  const nameOfK = k => SEC_BASE[k] ? SEC_BASE[k].label : (String(W.d.pageLabels?.[k]||'').trim().toUpperCase()||'UNTITLED');
  const filled = k => k==='image' ? (W.d.images||[]).length>0 : ((secData(W.d,k).rows||[]).length>0 || !!secData(W.d,k).stamp || !!secData(W.d,k).text);
  const LINK_HELP = '<span style="color:#8A8A8A">링크: [보일 글자](https://주소) · 검게 가리기: ||글자||</span>';
  const rowsEd = (key, lay) => { const rows=sec(key).rows, types=ROW_TYPES.filter(t=>t[0]!=='c'||lay==='L7');
    const kl = lay==='L6' ? '날짜' : '항목 이름';
    return `<p class="help">${lay==='L6'?'줄마다 날짜 · 내용 · 이니셜을 적습니다. 제목 줄은 묶음 이름이 됩니다.':lay==='L7'?'제목 줄로 묶음을 만들고, 그 아래에 체크 줄을 넣습니다. 항목 · 가림 줄은 아래 표로 나옵니다.':lay==='L9'?'항목마다 칸 너비(한 줄 = 6칸)를 고릅니다. 제목 줄은 한 줄을 다 씁니다.':'항목 = 이름 · 값, 제목 줄 = 검은 제목 줄, 가림 = 검게 가린 칸.'} ${LINK_HELP}</p>
    ${rows.map((r,i)=>`<div class="rw"><div class="rw-h"><select data-r="${i}" data-f="t" aria-label="종류">${types.map(([v,n])=>`<option value="${v}" ${r.t===v?'selected':''}>${n}</option>`).join('')}</select>
        ${LI(r.k,`data-r="${i}" data-f="k" aria-label="${kl}" class="rw-k"`)}
        ${lay==='L6'&&r.t!=='h'?`<input type="text" class="rw-by" data-r="${i}" data-f="by" value="${esc(r.by||'')}" placeholder="이니셜" aria-label="이니셜 (BY)">`:''}
        ${lay==='L9'&&r.t!=='h'?`<select class="rw-span" data-r="${i}" data-f="span" aria-label="칸 너비">${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${(+r.span||2)===n?'selected':''}>${n}칸</option>`).join('')}</select>`:''}
        ${r.t==='c'?`<label class="rw-on"><input type="checkbox" data-r="${i}" data-f="on" ${r.on?'checked':''}> 체크</label>`:''}
        <span class="tools"><button data-m="${i}" data-d="-1" aria-label="Up">↑</button><button data-m="${i}" data-d="1" aria-label="Down">↓</button><button data-del="${i}" aria-label="Remove">✕</button></span></div>
      ${gloss(r.k)?`<small class="rw-g">${esc(gloss(r.k))}</small>`:''}
      ${r.t==='r'?LT(r.v,`data-r="${i}" data-f="v" aria-label="값" class="rw-v"`,1):''}</div>`).join('')}
    <button class="lk" data-addrow>+ 줄 추가</button>${lay==='L7'?' &nbsp; <button class="lk" data-addrow="c">+ 체크 줄</button>':''}`; };
  const imgList = key => { const ims=imgsOf(key);
    return `<p class="help">첫 번째 사진이 왼쪽 첨부(Attachment A)와 앨범 사진이 되고, 두 번째 사진부터 옆 낱장 사진에 놓입니다. 손글씨 메모와 날짜는 첫 번째 사진에만 보입니다. 최대 ${MAX_IMAGES}장.</p>
    ${ims.map((im,i)=>`<div class="item"><div class="item-h"><b>${pad(i+1)}</b><span class="tools"><button data-imv="${i}" data-d="-1" aria-label="Up">↑</button><button data-imv="${i}" data-d="1" aria-label="Down">↓</button><button data-idel="${i}" aria-label="Remove">✕</button></span></div>
      <div class="slot" style="border:0"><span class="thumb" style="background-image:url('${esc(safeSrc(im.th||im.src))}')"></span><div><label>설명</label>${LI(im.cap,`data-im="${i}" data-f="cap"`)}</div><span style="display:flex;flex-direction:column;gap:4px"><button class="lk" data-iup="${i}">바꾸기</button><button class="lk" data-irc="${i}">다시 자르기</button></span></div>
      ${i===0?`<div class="r2"><div><label>손글씨 메모</label>${LI(im.note,'data-im="0" data-f="note"')}</div><div><label>날짜</label><input type="text" data-im="0" data-f="date" data-plain value="${esc(L(im.date))}"></div></div>`:''}</div>`).join('')}
    ${ims.length<MAX_IMAGES?'<button class="lk" data-iup="-1">+ 이미지 추가</button>':''}`; };
  const imgSlots = (key, lay) => { const n=LAYOUT_IMGS[lay], ims=imgsOf(key);
    return `<p class="help">이 페이지의 사진 ${n}장. 올릴 때 칸 비율로 잘립니다.</p><div class="mini-slots">${Array.from({length:n},(_,i)=>{ const im=ims[i], src=im&&safeSrc(im.th||im.src);
      return `<div class="mini-slot"><span class="thumb" style="${src?`background-image:url('${esc(src)}')`:''}"></span><span style="font-size:10.5px;color:#8A8A8A">${pad(i+1)}</span>${im?LI(im.cap,`data-im="${i}" data-f="cap" aria-label="설명"`):''}
        <span class="acts"><button class="lk" data-iup="${i}">${im?'바꾸기':'올리기'}</button>${im?`<button class="lk" data-irc="${i}">다시 자르기</button><button class="lk" data-idel="${i}">지우기</button>`:''}</span></div>`; }).join('')}</div>`; };
  const stampEd = key => { const s=sec(key), src=safeSrc(s.stampImg);
    const note = key==='info' ? ' 글로 적은 도장은 꼬리표에도 찍힙니다.' : key==='orph' ? ' 글로 적으면 첫 줄은 굵게, 파란 도장으로 찍힙니다.' : '';
    return `<h5 style="margin-top:16px">도장</h5><p class="help">글로 적거나 이미지를 넣습니다. 이미지가 있으면 글 대신 이미지가 찍힙니다. 둘 다 비우면 도장이 없습니다.${note}</p>
      ${LT(s.stamp||'','data-stamp',2)}
      <div class="slot"><span class="thumb" style="${src?`background-image:url('${esc(src)}')`:''}"></span><span>도장 이미지<br><span style="color:#8A8A8A;font-size:10.5px">${src?'이미지 사용 중':'배경을 지운 PNG 권장'}</span></span>
        <span style="display:flex;flex-wrap:wrap;gap:4px 10px"><button class="lk" data-stup>${src?'바꾸기':'올리기'}</button>${src?'<button class="lk" data-strc>다시 자르기</button><button class="lk" data-strm>지우기</button>':''}</span></div>`; };
  const pageBody = (key, lay) => { const s=sec(key); let h='';
    if(key==='image') h+=imgList(key); else if(LAYOUT_IMGS[lay]) h+=imgSlots(key, lay);
    if(lay==='L5') h+=`<div class="r2"><div><label>제목 줄</label><input type="text" data-tx="title" value="${esc(s.title||'')}" placeholder="CARETAKER’S CASE NOTES"></div><div></div></div>`;
    if(lay==='L5'||lay==='L8') h+=`<label>글</label>${LT(s.text,'data-tx="text" data-l',10)}<p class="help">빈 줄로 문단을 나눕니다. ${LINK_HELP}</p>`;
    if(lay==='L5') h+=`<div class="r2"><div><label>적은 사람 (ENTERED BY)</label><input type="text" data-tx="by" value="${esc(s.by||'')}"></div><div><label>날짜</label><input type="text" data-tx="date" value="${esc(s.date||'')}"></div></div>`;
    if(lay!=='IMG' && lay!=='L5') h+=rowsEd(key, lay);
    return h + stampEd(key); };
  const draw = () => { const keys=keysOf(), es=effStyle(esN()), T=tabStyle(es), hidden=[...SECTIONS.map(x=>x[0]), ...Object.keys(W.d.pageLabels)].filter(k=>!keys.includes(k));
    if(!keys.includes(sel)) sel=keys[0];
    const i=keys.indexOf(sel), lay=pageLayout(es,sel), custom=!SEC_BASE[sel];
    return `<div class="r2"><div><label>이름 (폴더에 적힘)</label><input type="text" data-x="name" value="${esc(W.d.name||'')}"></div><div><label>케이스 번호</label><input type="text" data-x="caseNo" value="${esc(W.d.caseNo||'')}"></div></div>
    <div class="r2" style="margin-top:2px"><div><label>인덱스 탭 모양 (04-T)</label><select data-ftab>${TABSTYLES.map(([k,n,dsc])=>`<option value="${k}" ${k===T?'selected':''}>${k} ${n} — ${dsc}</option>`).join('')}</select></div><div></div></div>
    <h5 style="margin-top:16px">페이지 (${keys.length}/${MAX_PAGES})</h5>
    <div class="pchips" role="tablist">${keys.map((k,j)=>`<button type="button" role="tab" class="pchip" data-psel="${esc(k)}" aria-selected="${k===sel}"><small>${String.fromCharCode(65+j)}</small>${esc(nameOfK(k))}</button>`).join('')}${keys.length<MAX_PAGES?`<button type="button" class="pchip add" data-padd>+ 새 페이지</button>`:''}</div>
    ${adding?`<div class="pnew"><input type="text" id="pgNew" value="${esc(newName)}" placeholder="새 페이지 이름 (영어, 예: DIARY)" autocomplete="off"><select id="pgLay" aria-label="레이아웃">${LAYOUTS.map(l=>`<option value="${l[0]}" ${newLay===l[0]?'selected':''}>${l[0]} ${l[1]}</option>`).join('')}</select><button class="lk" data-pmake>만들기</button><button class="lk" data-pcancel>취소</button></div>`:''}
    ${hidden.length?`<div class="phid"><span>삭제한 페이지</span>${hidden.map(k=>`<span class="phid-i">${esc(nameOfK(k))}${filled(k)?' <em>· 내용 있음</em>':''} ${keys.length<MAX_PAGES?`<button class="lk" data-pr="${esc(k)}">다시 넣기</button>`:''} <button class="lk" data-px="${esc(k)}">${SEC_BASE[k]?'내용까지 지우기':'완전히 지우기'}</button></span>`).join('')}</div>`:''}
    <div class="ppage">
      <div class="ppage-h"><b>${String.fromCharCode(65+i)} · ${esc(nameOfK(sel))}</b>
        <span class="tools"><button data-pm="-1" aria-label="앞으로" title="앞으로">←</button><button data-pm="1" aria-label="뒤로" title="뒤로">→</button></span></div>
      <div class="r2">${custom?`<div><label>페이지 이름 (영어, 탭과 제목에 찍힘)</label><input type="text" data-pl value="${esc(W.d.pageLabels[sel]||'')}"></div>`:''}
        <div><label>레이아웃 (04-L)</label><select data-flay>${(sel==='image'?[['IMG','사진 4칸 (기본)']]:[]).concat(LAYOUTS.map(l=>[l[0],`${l[0]} ${l[1]}`])).map(([v,n])=>`<option value="${v}" ${lay===v?'selected':''}>${n}</option>`).join('')}</select></div>${custom?'':'<div></div>'}</div>
      <p class="help" style="margin-top:6px">${lay==='IMG'?'첨부 사진과 옆 낱장 사진 자리입니다.':esc((LAYOUTS.find(x=>x[0]===lay)||[])[2]||'')}. 레이아웃을 바꿔도 적어 둔 내용은 지워지지 않습니다.</p>
      ${pageBody(sel, lay)}
      ${keys.length>1?'<p style="margin-top:18px;text-align:right"><button class="lk" data-ph>이 페이지 삭제</button></p><p class="help" style="text-align:right">삭제한 페이지는 위 \'삭제한 페이지\'로 갑니다. 적어 둔 내용은 남아 있어 다시 넣을 수 있고, 완전히 지우려면 거기서 지웁니다.</p>':''}
    </div>`; };
  panel({title:'수정 — 기록', sub:esc(nameOf(p)), draw, langs:true, wide:true,
    snap:()=>({d:W.d, sel}), restore:v=>{ W.d=v.d; keysOf(); go(W.d.pages.includes(v.sel)?v.sel:W.d.pages[0]); live(); },
    bind:(b,P)=>{
      b.oninput=b.onchange=e=>{ const t=e.target, key=sel;
        if(t.id==='pgNew'){ newName=t.value; return; } if(t.id==='pgLay'){ newLay=t.value; return; }
        if(t.dataset.x!==undefined){ W.d[t.dataset.x]=t.value; }
        else if(t.dataset.ftab!==undefined){ form().tabs=t.value; }
        else if(t.dataset.flay!==undefined){ form().pages[key]=t.value; live(); P.redraw(); return; }
        else if(t.dataset.pl!==undefined){ W.d.pageLabels[key]=t.value; }
        else if(t.dataset.r!==undefined){ const r=sec(key).rows[+t.dataset.r], f=t.dataset.f; if(!r) return;
          if(f==='t'){ r.t=t.value; if(r.t==='c' && r.on===undefined) r.on=false; live(); P.redraw(); return; } else if(f==='on') r.on=t.checked; else if(f==='span') r.span=+t.value; else if(f==='by') r.by=t.value; else r[f]=LSet(r[f],EDL,t.value); }
        else if(t.dataset.im!==undefined){ const im=imgsOf(key)[+t.dataset.im]; if(!im) return; im[t.dataset.f] = t.dataset.plain!==undefined ? t.value : LSet(im[t.dataset.f],EDL,t.value); }
        else if(t.dataset.tx){ const s=sec(key); s[t.dataset.tx] = t.dataset.l!==undefined ? LSet(s[t.dataset.tx],EDL,t.value) : t.value; }
        else if(t.dataset.stamp!==undefined){ sec(key).stamp=LSet(sec(key).stamp,EDL,t.value); }
        else return;
        live(); };
      const re = () => { live(); P.redraw(); };
      $$('[data-psel]',b).forEach(x=>x.onclick=()=>{ go(x.dataset.psel); re(); });
      $('[data-padd]',b)?.addEventListener('click',()=>{ adding=true; P.redraw(); $('#pgNew',b)?.focus(); });
      $('[data-pcancel]',b)?.addEventListener('click',()=>{ adding=false; newName=''; P.redraw(); });
      const make = () => { const nm=newName.trim(), keys=keysOf(); if(!nm){ P.msg('페이지 이름을 입력하세요.'); return; } if(keys.length>=MAX_PAGES) return;
        let k; do { k='p'+Math.random().toString(36).slice(2,8); } while(W.d.pageLabels[k]!==undefined||SEC_BASE[k]);
        W.d.pageLabels[k]=nm; keys.push(k); form().pages[k]=newLay; adding=false; newName=''; P.msg(''); go(k); re(); };
      $('[data-pmake]',b)?.addEventListener('click',make);
      $('#pgNew',b)?.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); make(); } });
      $$('[data-pr]',b).forEach(x=>x.onclick=()=>{ const keys=keysOf(); if(keys.length<MAX_PAGES){ keys.push(x.dataset.pr); go(x.dataset.pr); } re(); });
      $$('[data-px]',b).forEach(x=>x.onclick=()=>{ if(!twoClick(x,'한 번 더 누르면 내용까지 지움')) return; delete W.d.pageLabels[x.dataset.px]; if(W.d.sections) delete W.d.sections[x.dataset.px]; re(); });
      $$('[data-pm]',b).forEach(x=>x.onclick=()=>{ const keys=keysOf(), i=keys.indexOf(sel), j=i+(+x.dataset.pm); if(j<0||j>=keys.length) return; [keys[i],keys[j]]=[keys[j],keys[i]]; go(sel); re(); });
      $('[data-ph]',b)?.addEventListener('click',e=>{ if(!twoClick(e.currentTarget,'한 번 더 누르면 삭제')) return; const keys=keysOf(); if(keys.length<2) return; const i=keys.indexOf(sel); keys.splice(i,1); go(keys[Math.max(0,i-1)]); re(); });
      $$('[data-addrow]',b).forEach(x=>x.onclick=()=>{ sec(sel).rows.push(x.dataset.addrow==='c'?{t:'c',k:'',on:false}:R('','')); re(); });
      $$('[data-m]',b).forEach(x=>x.onclick=()=>{ const rows=sec(sel).rows, i=+x.dataset.m, j=i+(+x.dataset.d); if(j<0||j>=rows.length) return; [rows[i],rows[j]]=[rows[j],rows[i]]; re(); });
      $$('[data-del]',b).forEach(x=>x.onclick=()=>{ sec(sel).rows.splice(+x.dataset.del,1); re(); });
      $$('[data-imv]',b).forEach(x=>x.onclick=()=>{ const ims=imgsOf(sel), i=+x.dataset.imv, j=i+(+x.dataset.d); if(j<0||j>=ims.length) return; [ims[i],ims[j]]=[ims[j],ims[i]]; if(sel==='image') W.d.thumb=thumbOf(W.d); re(); });
      $$('[data-idel]',b).forEach(x=>x.onclick=()=>{ const ims=imgsOf(sel); ims.splice(+x.dataset.idel,1); if(sel==='image') W.d.thumb=thumbOf(W.d); re(); });
      const ratio = key => key==='image' ? null : IMG_RATIO[pageLayout(effStyle(esN()),key)] || null;
      $$('[data-iup]',b).forEach(x=>x.onclick=async()=>{ const key=sel, i=+x.dataset.iup, ims=imgsOf(key);
        try { P.msg(''); const g=await getImage({aspect:key==='image'?(i===0||(i<0&&!ims.length)?230/269:null):ratio(key), thumb:true}); if(!g) return;
          if(i<0||!ims[i]) ims[i<0?ims.length:i]={src:g.src, th:g.th, cap:'', note:'', date:''}; else Object.assign(ims[i],{src:g.src, th:g.th});
          for(let q=0;q<ims.length;q++) if(!ims[q]) ims[q]={src:'',cap:''};
          if(key==='image') W.d.thumb=thumbOf(W.d); re(); } catch(e){ P.msg(e.message); } });
      $$('[data-irc]',b).forEach(x=>x.onclick=async()=>{ const key=sel, im=imgsOf(key)[+x.dataset.irc]; if(!im) return;
        try { const g=await recropImage(im.src,{aspect:ratio(key), thumb:true}); if(!g) return; Object.assign(im,{src:g.src, th:g.th}); if(key==='image') W.d.thumb=thumbOf(W.d); re(); } catch(e){ P.msg(e.message); } });
      $('[data-stup]',b)?.addEventListener('click',async()=>{ try { const g=await getImage({title:'도장 이미지'}); if(!g) return; sec(sel).stampImg=g.src; re(); } catch(e){ P.msg(e.message); } });
      $('[data-strc]',b)?.addEventListener('click',async()=>{ try { const g=await recropImage(sec(sel).stampImg,{title:'도장 이미지 다시 자르기'}); if(!g) return; sec(sel).stampImg=g.src; re(); } catch(e){ P.msg(e.message); } });
      $('[data-strm]',b)?.addEventListener('click',()=>{ delete sec(sel).stampImg; re(); });
    },
    onSave:async()=>{ const nd=clone(W.d); if(!(nd.pages||[]).length) fail('페이지가 하나는 있어야 합니다.');
      nd.name=String(nd.name||'').trim()||saved.name; nd.caseNo=String(nd.caseNo||'').trim(); nd.thumb=thumbOf(nd);
      nd.sections=nd.sections||{}; Object.keys(nd.sections).forEach(k=>{ if(!SEC_BASE[k] && (nd.pageLabels||{})[k]===undefined) delete nd.sections[k]; });
      const old=p.data; p.data=nd; try { await savePc(p); } catch(e){ p.data=old; throw e; } saved=clone(nd); W.d=clone(nd); live(); },
    onRevert:()=>{ W.d=clone(saved); keysOf(); if(!W.d.pages.includes(sel)) sel=W.d.pages[0]; go(sel); live(); },
    onCancel:()=>{ delete p._dpv; drawFile(p); },
    onClose:()=>{ if(p._dpv){ delete p._dpv; drawFile(p); } }
  });
  live();
}
/* 섹션 항목 (예전 창 — 지금은 editRecord를 씀) */
function editSection(p, k){
  const SC=secList(p.data)[k], key=SC[0]; const sd=clone(secData(p.data,key)); sd.rows=sd.rows||[];
  const extra = key==='info' ? {name:p.data.name||'', caseNo:p.data.caseNo||''} : null;
  const draw=()=>`${extra?`<h5>폴더에 적히는 것</h5><div class="r2"><div><label>이름</label><input type="text" data-x="name" value="${esc(extra.name)}"></div><div><label>케이스 번호</label><input type="text" data-x="caseNo" value="${esc(extra.caseNo)}"></div></div>`:''}
    <h5>${esc(SC[2])}</h5><p class="help">줄마다 종류를 고릅니다. 항목 = 이름·값, 제목 줄 = 검은 제목 줄, 가림 = 검게 가린 칸. 항목 이름(영어)은 기록에 그대로 찍히고, 아래 회색 글씨는 설명입니다.<br>값에서 ||글자|| 는 검게 가려지고, [ 로 시작하면 빈칸처럼 회색으로 보입니다.</p>
    ${sd.rows.map((r,i)=>`<div class="rowed"><select data-r="${i}" data-f="t"><option value="r" ${r.t==='r'?'selected':''}>항목</option><option value="h" ${r.t==='h'?'selected':''}>제목 줄</option><option value="b" ${r.t==='b'?'selected':''}>가림</option></select>
      <span class="kcell">${LI(r.k,`data-r="${i}" data-f="k" aria-label="항목 이름"`)}${gloss(r.k)?`<small>${esc(gloss(r.k))}</small>`:''}</span>${r.t!=='r'?'<textarea disabled placeholder="—" aria-label="값"></textarea>':LT(r.v,`data-r="${i}" data-f="v" aria-label="값"`,1)}
      <span class="tools"><button data-m="${i}" data-d="-1" aria-label="Up">↑</button><button data-m="${i}" data-d="1" aria-label="Down">↓</button><button data-del="${i}" aria-label="Remove">✕</button></span></div>`).join('')}
    <button class="lk" data-add>+ 줄 추가</button>
    ${STAMPED[key]?`<h5>도장</h5><p class="help">${K(STAMPED[key])}. 비워 두면 도장이 찍히지 않습니다.</p>${LT(sd.stamp||'','data-stamp',3)}`:''}`;
  panel({title:'수정 — '+K(SC[1]), sub:esc(nameOf(p)), draw, langs:true,
    bind:(b,P)=>{
      b.oninput=b.onchange=e=>{ const t=e.target; if(t.dataset.r!==undefined){ const r=sd.rows[+t.dataset.r], f=t.dataset.f; if(f==='t'){ r.t=t.value; P.redraw(); } else r[f]=LSet(r[f],EDL,t.value); }
        else if(t.dataset.x) extra[t.dataset.x]=t.value; else if(t.dataset.stamp!==undefined) sd.stamp=LSet(sd.stamp,EDL,t.value); };
      $$('[data-m]',b).forEach(x=>x.onclick=()=>{ const i=+x.dataset.m, j=i+(+x.dataset.d); if(j<0||j>=sd.rows.length) return; [sd.rows[i],sd.rows[j]]=[sd.rows[j],sd.rows[i]]; P.redraw(); });
      $$('[data-del]',b).forEach(x=>x.onclick=()=>{ sd.rows.splice(+x.dataset.del,1); P.redraw(); });
      $('[data-add]',b).onclick=()=>{ sd.rows.push(R('','')); P.redraw(); $$('.rowed input',b).pop()?.focus(); };
    },
    onSave:async()=>{ const nd=clone(p.data); nd.sections=nd.sections||{}; nd.sections[key]=sd; if(extra){ nd.name=extra.name.trim()||nd.name; nd.caseNo=extra.caseNo.trim(); }
      const old=p.data; p.data=nd; try { await savePc(p); } catch(e){ p.data=old; throw e; } drawFile(p); }});
}
/* 이미지: [replace image]·[add image]는 바로 파일 선택(→ 크롭), IMAGE 섹션의 [edit]은 목록 수정 */
const MAX_IMAGES = 12;
async function quickImage(p, mode){
  const ims=p.data.images||[]; if(mode==='add' && ims.length>=MAX_IMAGES){ toast(`이미지는 ${MAX_IMAGES}장까지 넣을 수 있습니다.`); return; }
  try { const g=await getImage({aspect: mode==='replace'||!ims.length ? 230/269 : PRINTS[printStyle(effStyle(p))][1], title: mode==='replace'?'이미지 바꾸기':'이미지 추가', thumb:true}); if(!g) return;
    const nd=clone(p.data); nd.images=nd.images||[];
    if(mode==='replace' && nd.images.length) Object.assign(nd.images[0],{src:g.src, th:g.th}); else nd.images.push({src:g.src, th:g.th, cap:nd.images.length?'':'ON ADMISSION', note:'', date:''});
    nd.thumb=thumbOf(nd); const old=p.data; p.data=nd; try { await savePc(p); } catch(e){ p.data=old; throw e; }
    toast('저장했습니다.'); drawFile(p);
  } catch(err){ console.error(err); toast(err.message||'이미지를 올리지 못했습니다.'); }
}
function editImages(p){
  const ims=clone(p.data.images||[]);
  const draw=()=>`<p class="help">첫 번째 사진이 왼쪽 첨부(Attachment A)와 앨범 사진이 되고, 두 번째 사진이 그 옆 인화지에 놓입니다. 손글씨 메모와 날짜는 첫 번째 사진에만 보입니다. 최대 ${MAX_IMAGES}장.</p>
    ${ims.map((im,i)=>`<div class="item"><div class="item-h"><b>${pad(i+1)}</b><span class="tools"><button data-m="${i}" data-d="-1" aria-label="Up">↑</button><button data-m="${i}" data-d="1" aria-label="Down">↓</button><button data-del="${i}" aria-label="Remove">✕</button></span></div>
      <div class="slot" style="border:0"><span class="thumb" style="background-image:url('${esc(safeSrc(im.th||im.src))}')"></span><div><label>설명</label>${LI(im.cap,`data-i="${i}" data-f="cap"`)}</div><button class="lk" data-rep="${i}">바꾸기</button></div>
      ${i===0?`<div class="r2"><div><label>손글씨 메모</label>${LI(im.note,'data-i="0" data-f="note"')}</div><div><label>날짜</label><input type="text" data-i="0" data-f="date" value="${esc(L(im.date))}"></div></div>`:''}</div>`).join('')}
    ${ims.length<MAX_IMAGES?'<button class="lk" data-new>+ 이미지 추가</button>':''}`;
  panel({title:'수정 — 이미지', sub:esc(nameOf(p)), draw, langs:true,
    bind:(b,P)=>{
      b.oninput=e=>{ const t=e.target; if(t.dataset.i!==undefined){ const im=ims[+t.dataset.i]; im[t.dataset.f]= t.dataset.f==='date' ? t.value : LSet(im[t.dataset.f],EDL,t.value); } };
      $$('[data-m]',b).forEach(x=>x.onclick=()=>{ const i=+x.dataset.m, j=i+(+x.dataset.d); if(j<0||j>=ims.length) return; [ims[i],ims[j]]=[ims[j],ims[i]]; P.redraw(); });
      $$('[data-del]',b).forEach(x=>x.onclick=()=>{ ims.splice(+x.dataset.del,1); P.redraw(); });
      const up = async i => { try { P.msg(''); const g=await getImage({aspect:i===0?230/269:null, thumb:true}); if(!g) return; if(i<0) ims.push({src:g.src,th:g.th,cap:'',note:'',date:''}); else Object.assign(ims[i],{src:g.src,th:g.th}); P.redraw(); } catch(e){ P.msg(e.message); } };
      $$('[data-rep]',b).forEach(x=>x.onclick=()=>up(+x.dataset.rep));
      $('[data-new]',b)?.addEventListener('click',()=>up(-1));
    },
    onSave:async()=>{ const nd=clone(p.data); nd.images=ims; nd.thumb=thumbOf(nd); const old=p.data; p.data=nd; try { await savePc(p); } catch(e){ p.data=old; throw e; } drawFile(p); }});
}
/* 테이프(서사): 제목 · 날짜 · 매체 · 도장 · 색 · 녹취 내용 + 테이프마다 라벨 색 · 글꼴 · 디자인 이미지 · 스티커 */
const fontSelect = (attrs, cur, none='(기본)') => `<select ${attrs}><option value="">${none}</option>${Object.keys(FONTS).map(f=>`<option ${f===cur?'selected':''}>${f}</option>`).join('')}</select>`;
const MAX_TAPES = 24;
function editTapes(p){
  let saved=clone(p.data.tapes||[]); const tapes=clone(saved); let open=tapeSel;
  let rt=0; const live=()=>{ cancelAnimationFrame(rt); rt=requestAnimationFrame(()=>{ p.data.tapes=clone(tapes); if(open>=0) tapeSel=open; drawTapes(p); }); };
  const lines = t => (t.lines||[]).map(l=>(l.time?l.time+' ':'')+LGet(l.text,EDL)).join('\n');
  const draw=()=>`<p class="help">매체(VHS · 카세트 · 미니카세트 · CD)에 따라 테이프 모양이 바뀝니다. 녹취 내용은 한 줄에 하나씩 "00:00 내용" 형식으로 씁니다. ||글자|| 는 검게 가려집니다. 고른 테이프 하나만 크게 보입니다.</p>
    ${tapes.map((t,i)=>`<div class="item"><div class="item-h"><button class="lk" data-o="${i}" style="text-decoration:none;color:#161616"><b>${pad(i+1)}</b> ${esc(L(t.title)||'Untitled')} <span style="color:#8A8A8A">${esc(K(MEDIA[t.medium]?.[0]||''))}</span></button><span class="tools"><button data-m="${i}" data-d="-1" aria-label="Up">↑</button><button data-m="${i}" data-d="1" aria-label="Down">↓</button><button data-del="${i}" aria-label="Remove">✕</button></span></div>
      ${open===i?`<div class="r2"><div><label>제목</label>${LI(t.title,`data-i="${i}" data-f="title" data-l`)}</div><div><label>날짜</label><input type="text" data-i="${i}" data-f="date" value="${esc(L(t.date))}"></div></div>
      <div class="r2"><div><label>매체</label><select data-i="${i}" data-f="medium">${Object.entries(MEDIA).map(([k,v])=>`<option value="${k}" ${t.medium===k?'selected':''}>${K(v[0])}</option>`).join('')}</select></div><div><label>도장</label>${LI(t.stamp,`data-i="${i}" data-f="stamp" data-l`)}</div></div>
      <label>몸체 색</label><div class="sw">${['#1E1E1E','#E9E9E6','#2B2D31','#8E8E8C','#D9D9D6'].map(c=>`<button type="button" data-bc="${i}" data-k="body" data-c="${c}" class="${c===tapeBody(t,i)?'on':''}" style="background:${c}" aria-label="${c}"></button>`).join('')}<input type="color" data-i="${i}" data-f="body" value="${tapeBody(t,i)}" aria-label="Custom colour"></div>
      <div class="r2"><div><label>라벨 색</label><span style="display:flex;gap:8px;align-items:center"><input type="color" data-i="${i}" data-f="lc" value="${safeColor(t.lc)||'#F4F4F2'}">${t.lc?`<button class="lk" data-clr="${i}" data-k="lc">되돌리기</button>`:''}</span></div><div><label>제목 글꼴</label>${fontSelect(`data-i="${i}" data-f="font"`, t.font)}</div></div>
      <label>테이프 디자인 (이미지)</label><div class="slot" style="border:0"><span class="thumb" style="${safeSrc(t.img)?`background-image:url('${esc(t.img)}')`:''}"></span><span style="color:#8A8A8A;font-size:10.5px">${t.img?'이미지 사용 중 — 기본 모양은 숨겨짐':'기본 모양'}</span><span style="display:flex;gap:10px"><button class="lk" data-timg="${i}">${t.img?'바꾸기':'올리기'}</button>${t.img?`<button class="lk" data-clr="${i}" data-k="img">지우기</button>`:''}</span></div>
      <label>테이프 위 스티커</label>${stkEditor(t.stk, `data-ts="${i}"`)}
      <label>녹취 내용</label><textarea data-tr="${i}" rows="7" placeholder="${esc((t.lines||[]).map(l=>(l.time?l.time+' ':'')+LOther(l.text,EDL)).join('\n'))}">${esc(lines(t))}</textarea>`:''}</div>`).join('')}
    ${tapes.length<MAX_TAPES?'<button class="lk" data-add>+ 녹음 추가</button>':''}`;
  panel({title:'수정 — 녹음', sub:esc(nameOf(p)), draw:()=>{ live(); return draw(); }, langs:true,
    bind:(b,P)=>{
      b.oninput=b.onchange=e=>{ const t=e.target;
        if(t.dataset.i!==undefined){ const tp=tapes[+t.dataset.i], f=t.dataset.f; tp[f]= t.dataset.l!==undefined ? LSet(tp[f],EDL,t.value) : t.value; if(f==='medium'||f==='font') P.redraw(); }
        else if(t.dataset.tr!==undefined){ const tp=tapes[+t.dataset.tr], old=tp.lines||[];
          tp.lines=t.value.split('\n').filter(l=>l.trim()).map((l,j)=>{ const m=l.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.*)$/); const time=m?m[1]:'', text=m?m[2]:l; return {time, text:LSet(old[j]?.text??'',EDL,text)}; }); }
        else if(t.dataset.ts!==undefined) stkInput(tapes[+t.dataset.ts], t); live(); };
      $$('[data-o]',b).forEach(x=>x.onclick=()=>{ open=open===+x.dataset.o?-1:+x.dataset.o; live(); P.redraw(); });
      $$('[data-bc]',b).forEach(x=>x.onclick=()=>{ tapes[+x.dataset.bc].body=x.dataset.c; P.redraw(); });
      $$('[data-clr]',b).forEach(x=>x.onclick=()=>{ delete tapes[+x.dataset.clr][x.dataset.k]; P.redraw(); });
      $$('[data-timg]',b).forEach(x=>x.onclick=async()=>{ try { const g=await getImage({title:'테이프 디자인', max:1200}); if(g){ tapes[+x.dataset.timg].img=g.src; P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-ts-up]',b).forEach(x=>x.onclick=async()=>{ const tp=tapes[+x.closest('[data-tsw]').dataset.tsw]; try { const g=await getImage({title:'스티커', max:800, limit:Math.min(IMG_LIMIT,300*1024)}); if(g){ tp.stk={src:g.src,x:70,y:30,w:30,r:0}; P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-ts-rm]',b).forEach(x=>x.onclick=()=>{ delete tapes[+x.closest('[data-tsw]').dataset.tsw].stk; P.redraw(); });
      $$('[data-m]',b).forEach(x=>x.onclick=()=>{ const i=+x.dataset.m, j=i+(+x.dataset.d); if(j<0||j>=tapes.length) return; [tapes[i],tapes[j]]=[tapes[j],tapes[i]]; open=j; P.redraw(); });
      $$('[data-del]',b).forEach(x=>x.onclick=()=>{ if(!twoClick(x,'?')) return; tapes.splice(+x.dataset.del,1); open=-1; P.redraw(); });
      $('[data-add]',b)?.addEventListener('click',()=>{ tapes.push({title:'Untitled', date:'[DATE]', medium:'cas', stamp:'', body:'', lines:[{time:'00:00',text:'[not yet recorded]'}]}); open=tapes.length-1; P.redraw(); });
    },
    onSave:async()=>{ const nd=clone(p.data); nd.tapes=clone(tapes); await api.savePc(p.id, auth.pw, nd); sweepLater(); p.data=nd; saved=clone(tapes); if(open>=0) tapeSel=open; drawTapes(p); },
    onRevert:()=>{ tapes.splice(0, tapes.length, ...clone(saved)); open=Math.min(open, tapes.length-1); live(); },
    onCancel:()=>{ p.data.tapes=clone(saved); drawTapes(p); }});
}
/* 테이프 · 카세트 위 스티커 하나 (위치 · 크기는 %) */
function stkEditor(s, attr){
  const key=attr.match(/"(\d+|cas)"/)?.[1]??'';
  if(!s||!safeSrc(s.src)) return `<div data-tsw="${key}"><button class="lk" data-ts-up>+ 스티커 추가</button></div>`;
  const sl=(f,l,min,max,v)=>`<div class="var"><span>${l}</span><input type="range" ${attr} data-sf="${f}" min="${min}" max="${max}" step="1" value="${v}"><span style="width:34px;text-align:right">${v}</span></div>`;
  return `<div data-tsw="${key}"><div class="slot" style="border:0"><span class="thumb" style="background-image:url('${esc(s.src)}')"></span><span></span><span style="display:flex;gap:10px"><button class="lk" data-ts-up>바꾸기</button><button class="lk" data-ts-rm>지우기</button></span></div>
    ${sl('x','가로 위치 (%)',-10,110,num(s.x,60,-20,120))}${sl('y','세로 위치 (%)',-10,110,num(s.y,20,-20,120))}${sl('w','크기 (%)',4,120,num(s.w,30,4,120))}${sl('r','회전 (°)',-180,180,num(s.r,0,-180,180))}</div>`;
}
const stkInput = (holder, t) => { if(!holder.stk) return; holder.stk[t.dataset.sf]=+t.value; if(t.nextElementSibling) t.nextElementSibling.textContent=t.value; };

/* ================= 8-3) 꾸미기 (자기 고아) =================
   고치는 동안 p._preview 에 작업본을 두고 화면에 바로 보여 줌. 저장하면 고아 기록(또는 연동된 부분은 등록자 데이터)에 씀 */
const LOOK_COLOURS = [['folder','폴더'],['index','인덱스 탭'],['label','폴더 탭 이름표'],['paper','기록지 · 녹취록 종이'],['attach','첨부 종이'],['card','색인 카드'],['under1','뒤 종이 1'],['under2','뒤 종이 2'],['tag','꼬리표'],['accent','도장 (빨강)'],['stamp2','도장 (파랑, 고아원)'],['ink','손글씨 잉크']];
const LOOK_DEF = {folder:'#B5B8B6',index:'#D5DADF',label:'#F6F6F4',paper:'#F4F4F1',attach:'#F2F2EF',card:'#FAFAF8',under1:'#E4E4E1',under2:'#DCE2E8',tag:'#E8E8E5',accent:'#8E2A20',stamp2:'#2B3E8C',ink:'#1C1C1C'};
const LOOK_FONTS = [['fType','f-type','타자 값'],['fHand','f-hand','손글씨'],['fNarrow','f-narrow','제목 · 라벨'],['fForm','f-form','인쇄 양식']];
let custTab = 'look';
function customise(p){
  const work = effStyle(p); for(const [g] of STYLE_GROUPS) work[g]=work[g]||{};
  if(!work.look.folder && p.data.folderColor) work.look.folder=p.data.folderColor;
  if(!work.look.index && p.data.indexColor) work.look.index=p.data.indexColor;
  const links = clone(p.data.link||{}); const shared = clone(ownerData(p.owner).shared||{});
  const before = clone(work);
  p._preview = work;
  const look=()=>work.look, lay=()=>{ work.layout.pos=work.layout.pos||{}; work.layout.stickers=work.layout.stickers||[]; return work.layout; }, cas=()=>{ work.tape.cas=work.tape.cas||{}; return work.tape.cas; };
  const show = () => drawFile(p);
  const F = () => { work.form=work.form||{}; return work.form; };
  const tabs = () => `<div class="tabs">${[['form','사진 · 탭'],['look','생김새'],['images','이미지'],['arrange','배치'],['deco','장식'],['tape','카세트'],['peek','빼꼼'],['tpl','템플릿 · 연동']].map(([k,l])=>`<button class="${k===custTab?'on':''}" data-tab="${k}">${l}</button>`).join('')}</div>`;
  const colRow = ([k,l]) => { const v=safeColor(look()[k]); return `<div class="var${v?' set':''}"><span>${l}</span><input type="color" data-lc="${k}" value="${v||LOOK_DEF[k]}">${v?`<button class="lk" data-lr="${k}">되돌리기</button>`:'<span class="lk" style="text-decoration:none;color:#B0B0B0">—</span>'}</div>`; };
  const imgSlot = (k,label) => { const src=safeSrc(work.images[k]); return `<div class="slot"><span class="thumb" style="${src?`background-image:url('${esc(src)}')`:''}"></span><span>${esc(K(label))}<br><span style="color:#8A8A8A;font-size:10.5px">${src?'이미지 사용 중':IMG(k)?'관리자 이미지':'기본 모양'}</span><br><span style="color:#8A8A8A;font-size:10px" data-hint="${esc(k)}"></span></span><span style="display:flex;flex-wrap:wrap;gap:4px 10px"><button class="lk" data-up="${k}">${src?'바꾸기':'올리기'}</button>${src?`<button class="lk" data-rc="${k}">다시 자르기</button><button class="lk" data-rm="${k}">지우기</button>`:''}</span></div>`; };
  const linked = g => links[g] ? '<p class="help" style="color:#161616">↔ 연동됨: 여기서 바꾸면 이 설정을 연동한 내 다른 고아들도 함께 바뀝니다.</p>' : '';
  const IDX_BLOCK = () => { const L=lay(); return `<h5>인덱스 탭 크기 · 위치</h5><p class="help">크기와 탭마다 기울기 · 가로 위치를 바꿉니다. 가로 위치는 클수록 오른쪽으로 더 나옵니다. 긴 이름은 탭 안에 맞게 글자가 작아집니다. 바꾸지 않은 값은 관리자 기본값을 따릅니다.</p>
      ${IDX_SZ.map(([k,l,,lo,hi,st])=>{ const v=idxSize(work)[k], set=(L.tabSize||{})[k]!==undefined; return `<div class="var${set?' set':''}"><span>${l}</span><input type="range" data-tsz="${k}" min="${lo}" max="${hi}" step="${st}" value="${v}"><span>${v}</span></div>`; }).join('')}
      <div style="display:flex;gap:14px;margin:6px 0 6px"><button class="lk" data-tbmix>↻ 무작위로 섞기</button>${Object.keys(L.tabs||{}).length||Object.keys(L.tabSize||{}).length?'<button class="lk" data-tbreset>모두 되돌리기</button>':''}</div>
      ${secList(p.data).map((x,k)=>{ const a=tabAdj(work,k), set=!!(L.tabs||{})[k]; return `<div class="item"><div class="item-h"><span>${pad(k+1)} ${esc(x[1])}</span>${set?`<button class="lk" data-tbr="${k}">되돌리기</button>`:''}</div>
        <div class="var"><span>기울기</span><input type="range" data-tabr="${k}" min="-15" max="15" step=".5" value="${a.r}"><span>${a.r}°</span></div>
        <div class="var"><span>가로 위치</span><input type="range" data-tabx="${k}" min="-20" max="60" step="1" value="${a.x}"><span>${a.x}</span></div></div>`; }).join('')}`; };
  const bodies = {
    form: () => { const T=tabStyle(work), PS=printStyle(work);
      return `${linked('form')}<p class="help">페이지 레이아웃 · 인덱스 탭 모양 · 도장은 [edit]에서 바꿉니다.</p>
      ${IDX_BLOCK()}
      <h5>두 번째 사진 모양</h5><p class="help">첨부 사진 옆에 놓이는 낱장 사진입니다 (04-P). 증명사진 띠는 2~5번째, 필름 띠는 2~4번째 사진을 씁니다. [add image]로 올릴 때 이 모양의 비율로 잘립니다.</p>
      <div class="opt-list">${Object.entries(PRINTS).map(([k,[n]])=>`<button type="button" class="opt" data-fprt="${k}" aria-pressed="${k===PS}"><b>${k}</b><span>${n}</span></button>`).join('')}</div>`; },
    look: () => { const l=look(); return `${linked('look')}<h5>색</h5><p class="help">이 고아의 폴더 · 종이 · 도장 색입니다. 되돌리기를 누르면 기본 디자인 색으로 돌아갑니다.</p>${LOOK_COLOURS.map(colRow).join('')}
      <h5>폴더 무늬</h5><div class="var"><span>무늬</span><select data-lp="pattern">${PATTERNS.map(([k,n])=>`<option value="${k}" ${k===(l.pattern||'none')?'selected':''}>${K(n)}</option>`).join('')}</select><span></span></div>
      ${(l.pattern||'none')!=='none'?`${l.pattern!=='image'?`${l.pattern==='check'?(()=>{ const ls=patLines(l); return `<p class="help">선마다 색 · 진하기 · 두께 · 간격 · 방향을 따로 정합니다. 겹치는 곳은 더 진해집니다. 최대 ${PAT_LINES_MAX}개.</p>${ls.map((ln,i)=>`<div class="item"><div class="item-h"><b>선 ${i+1}</b>${ls.length>1?`<button class="lk" data-pldel="${i}">빼기</button>`:''}</div>
          <div class="var"><span>색</span><input type="color" data-pln="${i}" data-plf="c" value="${safeColor(ln.c)||'#000000'}"><span></span></div>
          <div class="var"><span>진하기</span><input type="range" data-pln="${i}" data-plf="a" min="2" max="100" value="${num(ln.a,18,0,100)}"><span>${num(ln.a,18,0,100)}%</span></div>
          <div class="var"><span>두께</span><input type="range" data-pln="${i}" data-plf="w" min="1" max="80" value="${num(ln.w,6,0,400)}"><span>${num(ln.w,6,0,400)}px</span></div>
          <div class="var"><span>간격</span><input type="range" data-pln="${i}" data-plf="g" min="0" max="160" value="${num(ln.g,18,0,800)}"><span>${num(ln.g,18,0,800)}px</span></div>
          <div class="var"><span>방향</span><input type="range" data-pln="${i}" data-plf="d" min="-90" max="90" value="${num(ln.d,0,-180,180)}"><span>${num(ln.d,0,-180,180)}°</span></div></div>`).join('')}${ls.length<PAT_LINES_MAX?'<button class="lk" data-pladd>+ 선 추가</button>':''}`; })():`<div class="var"><span>무늬 색</span><input type="color" data-lp="patColor" value="${safeColor(l.patColor)||'#000000'}"><span></span></div>
        <div class="var"><span>진하기</span><input type="range" data-lp="patAlpha" min="2" max="80" value="${num(l.patAlpha,18,0,100)}"><span>${num(l.patAlpha,18,0,100)}%</span></div>`}
        <div class="var"><span>기울기</span><input type="range" data-lp="patTilt" min="-90" max="90" value="${num(l.patTilt,0,-90,90)}"><span>${num(l.patTilt,0,-90,90)}°</span></div>`:
        `<div class="slot"><span class="thumb" style="${safeSrc(l.patImg)?`background-image:url('${esc(l.patImg)}')`:''}"></span><span>타일 이미지<br><span style="color:#8A8A8A;font-size:10.5px">폴더 전체에 반복됩니다</span></span><button class="lk" data-pimg>${l.patImg?'바꾸기':'올리기'}</button></div>`}
        <div class="var"><span>크기</span><input type="range" data-lp="patSize" min="6" max="160" value="${num(l.patSize,24,6,160)}"><span>${num(l.patSize,24,6,160)}px</span></div>`:''}
      <h5>글꼴</h5>${LOOK_FONTS.map(([k,role,n])=>`<div class="var${l[k]?' set':''}"><span>${n}</span>${fontSelect(`data-lf="${k}"`, l[k])}<span></span></div>`).join('')}`; },
    images: () => `${linked('images')}<p class="help">배경을 지운 PNG를 올리면 그 요소가 이미지로 바뀝니다(이 고아에만). 폴더 · 인덱스는 위에서 고른 색이 이미지에 곱해집니다. 올리기 전에 자를 수 있습니다.</p>
      <h5>파일 페이지</h5>${IMGS.filter(x=>x[1]==='file').map(x=>imgSlot(x[0],x[2])).join('')}
      <h5>파일 목록</h5>${IMGS.filter(x=>x[1]==='wards'&&WARD_IMGS.has(x[0])).map(x=>imgSlot(x[0],x[2])).join('')}
      <h5>테이프 페이지</h5>${IMGS.filter(x=>x[1]==='tapes').map(x=>imgSlot(x[0],x[2])).join('')}`,
    arrange: () => { const L=lay(), sel=arrange?.sel||'';
      return `${linked('layout')}<p class="help">왼쪽 책상 위의 물건을 끌어서 옮기거나, 아래 목록에서 골라 위치 · 회전을 숫자로 바꿉니다. 배치는 넓은 화면(데스크톱)에서 보입니다.</p>
      <h5>물건</h5>${Object.keys(MV).map(k=>{ const q=mvPos(work,k), on=sel===k; return `<div class="item${on?' on':''}"><div class="item-h"><button class="lk" data-sel="${k}" style="text-decoration:none;color:#161616">${on?'▾ ':'▸ '}${K(MV_NAMES[k])}</button><span style="display:flex;gap:10px">${L.pos[k]?`<button class="lk" data-pr="${k}">되돌리기</button>`:''}</span></div>
        ${on?`<div class="var"><span>가로 위치</span><input type="range" data-mvx="${k}" min="-200" max="1300" step="1" value="${q.x}"><span>${q.x}</span></div>
        <div class="var"><span>세로 위치</span><input type="range" data-mvy="${k}" min="-100" max="1050" step="1" value="${q.y}"><span>${q.y}</span></div>
        <div class="var"><span>회전</span><input type="range" data-rot="${k}" min="-180" max="180" step=".5" value="${q.r}"><span>${q.r}°</span></div>`:''}</div>`; }).join('')}
      ${Object.keys(L.pos).length?'<p style="margin-top:14px"><button class="lk" data-lreset>물건 배치 모두 되돌리기</button></p>':''}`; },
    deco: () => { const L=lay(), sel=arrange?.sel||'';
      return `${linked('layout')}<h5>장식 (${L.stickers.length}/${MAX_STICKERS})</h5><p class="help">장식은 책상 위에 얹는 이미지입니다. 배경을 지운 PNG를 올리거나 기본 장식을 고른 뒤, 왼쪽에서 끌어서 놓습니다.</p>
      <div style="display:flex;flex-wrap:wrap;gap:6px 14px;margin:6px 0 10px">${L.stickers.length<MAX_STICKERS?`<button class="lk" data-sadd>+ 이미지 올리기</button><button class="lk" data-sid>+ 신분증 첨부</button>${Object.entries(DECO).map(([k,d])=>`<button class="lk" data-sdeco="${k}">+ ${d[0]}</button>`).join('')}`:'<span class="help">최대 개수입니다.</span>'}</div>
      ${L.stickers.map((s,i)=>{ const on=sel==='stk:'+i, dk=DECO[s.kind]&&!safeSrc(s.src); return `<div class="item${on?' on':''}"><div class="item-h"><button class="lk" data-sel="stk:${i}" style="text-decoration:none;color:#161616;display:flex;gap:8px;align-items:center">${dk?`<span class="thumb" style="width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;font-size:9px">${DECO[s.kind][0].slice(0,2)}</span>`:`<span class="thumb" style="width:28px;height:28px;background-image:url('${esc(safeSrc(s.src))}')"></span>`}${on?'▾ ':'▸ '}${dk?DECO[s.kind][0]:(s.kind==='idcard'?'신분증 ':'장식 ')+pad(i+1)}</button><span class="tools">${dk?'':`<button data-src="${i}" aria-label="다시 자르기" title="다시 자르기" style="width:auto;padding:0 4px;font-size:10px">자르기</button>`}<button data-sd="${i}" aria-label="Remove">✕</button></span></div>
        ${on?`<div class="var"><span>가로 위치</span><input type="range" data-ss="${i}" data-k="x" min="-200" max="1300" value="${num(s.x,500,-200,1300)}"><span>${num(s.x,500,-200,1300)}</span></div>
        <div class="var"><span>세로 위치</span><input type="range" data-ss="${i}" data-k="y" min="-100" max="1050" value="${num(s.y,400,-100,1050)}"><span>${num(s.y,400,-100,1050)}</span></div>
        <div class="var"><span>크기</span><input type="range" data-ss="${i}" data-k="w" min="6" max="700" value="${num(s.w,120,6,900)}"><span>${num(s.w,120,6,900)}</span></div>
        <div class="var"><span>회전</span><input type="range" data-ss="${i}" data-k="r" min="-180" max="180" value="${num(s.r,0,-180,180)}"><span>${num(s.r,0,-180,180)}°</span></div>
        <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-sb="${i}" ${s.back?'checked':''}> 서류 뒤로</label>
        <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-sfl="${i}" ${s.flip?'checked':''}> 좌우 뒤집기</label>`:''}</div>`; }).join('')}`; },
    tape: () => { const c=cas(), t=work.tape; return `${linked('tape')}<h5>파일 페이지의 카세트</h5>
      <label>라벨 글자</label>${LI(c.text,'data-ct="text"')}<p class="help">비워 두면 이름이 들어갑니다.</p>
      <div class="var"><span>라벨 글자 크기</span><input type="range" data-cn="size" min="10" max="60" step="1" value="${num(c.size,21,8,72)}"><span>${num(c.size,21,8,72)}</span></div><p class="help">글자가 커서 라벨 선을 넘어가도 잘리지 않습니다.</p>
      <label>작은 글씨</label>${LI(c.sub,'data-ct="sub"')}
      <div class="r2"><div><label>라벨 글꼴</label>${fontSelect('data-cf="font"', c.font)}</div><div><label>색</label><span style="display:flex;gap:8px;align-items:center">라벨 <input type="color" data-cc="lc" value="${safeColor(c.lc)||'#F2F2EF'}"> 몸체 <input type="color" data-cc="body" value="${safeColor(c.body)||'#1B1B1B'}"></span></div></div>
      ${imgSlot('rec-cassette','Cassette design (image)')}
      <label>카세트 위 스티커</label>${stkEditor(c.stk,'data-ts="cas"')}
      <h5>테이프 페이지 — 기본값</h5><p class="help">모든 테이프의 기본값입니다. 테이프마다 따로 바꾸려면 테이프 페이지의 [edit]에서 고르세요.</p>
      <div class="r2"><div><label>라벨 글꼴</label>${fontSelect('data-tf="font"', t.font)}</div><div><label>라벨 색</label><span style="display:flex;gap:8px;align-items:center"><input type="color" data-tc="lc" value="${safeColor(t.lc)||'#F4F4F2'}">${t.lc?'<button class="lk" data-tcr>되돌리기</button>':''}</span></div></div>`; },
    peek: () => { const sel=peekItems(work), full=sel.length>=PEEK_MAX, img=safeSrc(work.peek.img), idx=Math.max(0,ordered().findIndex(x=>x.id===p.id));
      const HINT={photo:'첫 번째 사진',deco:'아래에서 고른 장식 · 꼬리표',deco2:'아래에서 고른 장식 · 꼬리표',deco3:'아래에서 고른 장식 · 꼬리표',doc:'기록지',cassette:'파일 페이지의 카세트',upload:'아래에서 따로 올린 이미지',upload2:'아래에서 따로 올린 이미지',upload3:'아래에서 따로 올린 이미지'};
      return `${linked('peek')}<p class="help">파일 목록에서 이 고아 폴더에 마우스를 올리면 안에서 빼꼼 나오는 것입니다. 최대 ${PEEK_MAX}개까지 고르고, 여러 개면 부채꼴로 나옵니다. 고른 순서대로 왼쪽부터 놓입니다.</p>
      <div class="pk-demo" aria-hidden="true"><div class="fd pk-open">${folderInner(p, idx, work)}</div></div>
      <h5>위치</h5><div style="display:flex;flex-wrap:wrap;gap:6px 14px;margin:4px 0 6px">${Object.keys(PEEK_POS).map(k=>`<button class="lk" data-pkpos="${k}" style="${peekPos(work)===k?'color:#161616;font-weight:600;text-decoration:none':''}">${peekPos(work)===k?'▸ ':''}${k} ${PEEK_NAMES[k]}</button>`).join('')}<button class="lk" data-pkmix>↻ 다시 섞기</button></div><p class="help">폴더마다 이름 탭 자리가 달라서, 탭을 덜 가리도록 배치가 좌우로 옮겨지거나 뒤집힙니다. 고아마다 조금씩 다르게 흐트러지고, 마음에 안 들면 '다시 섞기'를 누르세요.</p>
      <h5>나오는 것 (${sel.length}/${PEEK_MAX})</h5>
      ${PEEK_KINDS.map(([k,n])=>{ const on=sel.includes(k); return `<label style="display:flex;gap:8px;align-items:baseline;margin:6px 0;${!on&&full?'opacity:.45':''}"><input type="checkbox" data-pk="${k}" ${on?'checked':''} ${!on&&full?'disabled':''}> ${K(n)}${on?` <b style="font-weight:600">${sel.indexOf(k)+1}</b>`:''} <span style="color:#8A8A8A;font-size:10.5px">${HINT[k]}</span></label>`; }).join('')}
      ${['deco','deco2','deco3'].filter(k=>sel.includes(k)).map(k=>{ const n=PEEK_DECO[k], list=stickers(work), ds=(work.peek.decoSel||[])[n], cur=ds==='tag'?'tag':ds!==undefined&&ds!==null&&ds!==''?+ds:(list[n]?n:'tag');
        return `<div class="var"><span>${K(PEEK_KINDS.find(x=>x[0]===k)[1])} — 어느 장식</span><select data-pkd="${n}"><option value="tag" ${cur==='tag'?'selected':''}>꼬리표</option>${list.map((st,i)=>`<option value="${i}" ${cur===i?'selected':''}>${st.kind==='idcard'?'신분증':DECO[st.kind]&&!safeSrc(st.src)?DECO[st.kind][0]:'장식'} ${pad(i+1)}</option>`).join('')}</select><span></span></div>`; }).join('')}
      ${['upload','upload2','upload3'].filter(k=>sel.includes(k)).map(k=>{ const f=PEEK_IMG[k], im=safeSrc(work.peek[f]); return `<div class="slot"><span class="thumb" style="${im?`background-image:url('${esc(im)}')`:''}"></span><span>${K(PEEK_KINDS.find(x=>x[0]===k)[1])}<br><span style="color:#8A8A8A;font-size:10.5px">${im?'이미지 사용 중':'배경을 지운 PNG 권장'}</span></span><span style="display:flex;flex-wrap:wrap;gap:4px 10px"><button class="lk" data-pkup="${f}">${im?'바꾸기':'올리기'}</button>${im?`<button class="lk" data-pkrc="${f}">다시 자르기</button><button class="lk" data-pkrm="${f}">지우기</button>`:''}</span></div>`; }).join('')}`; },
    tpl: () => { const od=ownerData(p.owner), list=od.templates||[];
      return `<h5>내 다른 고아와 연동</h5><p class="help">켜 둔 부분은 내가 등록한 다른 고아들과 같은 설정을 씁니다. 연동을 켜면 이미 연동해 둔 설정이 있으면 그것을 따르고, 없으면 이 고아의 설정이 기준이 됩니다.</p>
        ${STYLE_GROUPS.map(([g,n])=>`<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" data-link="${g}" ${links[g]?'checked':''}> ${K(n)}</label>`).join('')}
        <h5>템플릿</h5><p class="help">지금 꾸민 모양(생김새 · 이미지 · 배치 · 카세트)을 템플릿으로 저장해 두고, 다른 고아의 꾸미기에서 불러올 수 있습니다. 템플릿은 바로 저장됩니다.</p>
        ${list.map((t,i)=>`<div class="item"><div class="item-h"><b>${esc(t.name||'Template '+(i+1))}</b><span style="display:flex;gap:12px"><button class="lk" data-tap="${i}">여기에 적용</button><button class="lk" data-tdel="${i}">삭제</button></span></div><span style="color:#8A8A8A;font-size:10.5px">${esc(fmtDay(t.at))}</span></div>`).join('')||'<p class="help">저장된 템플릿이 없습니다.</p>'}
        <div class="r2" style="align-items:end"><div><label>템플릿 이름</label><input type="text" id="tplName" placeholder="예: 회색 폴더"></div><div style="padding-bottom:4px"><button class="btn ghost" data-tsave>템플릿으로 저장</button></div></div>`; }
  };
  const draw = () => tabs()+`<div style="padding-top:14px">${bodies[custTab]()}</div>`;
  const setArr = () => { if(custTab==='arrange'||custTab==='deco'){ if(!arrange||arrange.id!==p.id) arrange={id:p.id, sel:null}; } else arrange=null; };
  const P = panel({title:'꾸미기 — '+nameOf(p), sub:'이 고아', draw, clear:true, langs:true, saveLabel:'저장',
    snap:()=>({w:work, l:links}), restore:v=>{ Object.keys(work).forEach(k=>delete work[k]); Object.assign(work, v.w); Object.keys(links).forEach(k=>delete links[k]); Object.assign(links, v.l||{}); p._preview=work; show(); },
    bind:(b,P)=>{
      $('.ed-b',P.el.parentNode).style.padding='0 20px 24px';
      $$('[data-tab]',b).forEach(x=>x.onclick=()=>{ custTab=x.dataset.tab; setArr(); show(); P.redraw(); });
      b.oninput=b.onchange=e=>{ const t=e.target, d=t.dataset;
        if(d.lc){ look()[d.lc]=t.value; show(); }
        else if(d.pln!==undefined){ const L=look(); L.patLines=clone(patLines(L)); const ln=L.patLines[+d.pln]; if(!ln) return; ln[d.plf]= t.type==='range' ? +t.value : t.value; if(t.type==='range') t.closest('.var').lastElementChild.textContent=t.value+({a:'%',d:'°'}[d.plf]||'px'); show(); }
        else if(d.lp){ look()[d.lp]= t.type==='range' ? +t.value : t.value; if(t.type==='range') t.closest('.var').lastElementChild.textContent=t.value+(d.lp==='patSize'?'px':d.lp==='patTilt'?'°':'%'); show(); if(t.tagName==='SELECT'||e.type==='change') P.redraw(); }
        else if(d.lf!==undefined){ if(t.value) look()[d.lf]=t.value; else delete look()[d.lf]; show(); P.redraw(); }
        else if(d.tabr!==undefined||d.tabx!==undefined){ const k=d.tabr??d.tabx, L=lay(); L.tabs=L.tabs||{}; L.tabs[k]={...tabAdj(work,+k), [d.tabr!==undefined?'r':'x']:+t.value}; t.nextElementSibling.textContent=t.value+(d.tabr!==undefined?'°':''); show(); if(e.type==='change') P.redraw(); }
        else if(d.tsz){ const L=lay(); L.tabSize=L.tabSize||{}; L.tabSize[d.tsz]=+t.value; t.nextElementSibling.textContent=t.value; show(); if(e.type==='change') P.redraw(); }
        else if(d.rot){ const k=d.rot, q=mvPos(work,k); lay().pos[k]={x:q.x,y:q.y,r:+t.value}; t.closest('.var').lastElementChild.textContent=t.value+'°'; show(); }
        else if(d.mvx||d.mvy){ const k=d.mvx||d.mvy, q=mvPos(work,k); lay().pos[k]={x:d.mvx?+t.value:q.x, y:d.mvy?+t.value:q.y, r:q.r}; t.closest('.var').lastElementChild.textContent=t.value; show(); if(e.type==='change') P.redraw(); }
        else if(d.flay){ const f=F(); f.pages=f.pages||{}; if(d.flay==='image'&&t.value==='IMG') delete f.pages.image; else f.pages[d.flay]=t.value; const i=secList(p.data).findIndex(x=>x[0]===d.flay); if(i>=0) recSec=i; show(); }
        else if(d.cn){ cas()[d.cn]=+t.value; t.closest('.var').lastElementChild.textContent=t.value; show(); }
        else if(d.ss!==undefined){ const s=lay().stickers[+d.ss]; s[d.k]=+t.value; t.closest('.var').lastElementChild.textContent=t.value+(d.k==='r'?'°':''); show(); }
        else if(d.sb!==undefined){ lay().stickers[+d.sb].back=t.checked; show(); }
        else if(d.sfl!==undefined){ lay().stickers[+d.sfl].flip=t.checked; show(); }
        else if(d.ct){ cas()[d.ct]=LSet(cas()[d.ct],EDL,t.value); show(); }
        else if(d.cf){ if(t.value) cas().font=t.value; else delete cas().font; show(); }
        else if(d.cc){ cas()[d.cc]=t.value; show(); }
        else if(d.tf){ if(t.value) work.tape.font=t.value; else delete work.tape.font; }
        else if(d.tc){ work.tape.lc=t.value; }
        else if(d.ts!==undefined){ stkInput(cas(), t); show(); }
        else if(d.pkd!==undefined){ const a=(work.peek.decoSel||[]).slice(); a[+d.pkd]=t.value==='tag'?'tag':+t.value; work.peek.decoSel=a; show(); }
        else if(d.pk){ const cur=peekItems(work).filter(k=>k!==d.pk); if(t.checked&&cur.length<PEEK_MAX) cur.push(d.pk); work.peek.items=cur; P.redraw(); }
        else if(d.link){ const g=d.link; links[g]=t.checked; if(!t.checked) delete links[g]; else if(shared[g]) { work[g]=clone(shared[g]); } show(); P.redraw(); } };
      const demo=$('.pk-demo',b); if(demo) applyImgs(demo);
      $$('[data-pkup]',b).forEach(x=>x.onclick=async()=>{ try { const g=await getImage({title:'빼꼼 — 추가 이미지', max:900, limit:Math.min(IMG_LIMIT,300*1024)}); if(g){ work.peek[x.dataset.pkup]=g.src; P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-pkrc]',b).forEach(x=>x.onclick=async()=>{ try { const g=await recropImage(work.peek[x.dataset.pkrc],{title:'빼꼼 — 다시 자르기', max:900, limit:Math.min(IMG_LIMIT,300*1024)}); if(g){ work.peek[x.dataset.pkrc]=g.src; P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-pkpos]',b).forEach(x=>x.onclick=()=>{ work.peek.pos=x.dataset.pkpos; P.redraw(); });
      $('[data-pkmix]',b)?.addEventListener('click',()=>{ work.peek.seed=Math.floor(Math.random()*4294967295); P.redraw(); });
      $$('[data-pkrm]',b).forEach(x=>x.onclick=()=>{ delete work.peek[x.dataset.pkrm]; P.redraw(); });
      $$('[data-lr]',b).forEach(x=>x.onclick=()=>{ delete look()[x.dataset.lr]; show(); P.redraw(); });
      $('[data-pladd]',b)?.addEventListener('click',()=>{ const L=look(); L.patLines=clone(patLines(L)); if(L.patLines.length>=PAT_LINES_MAX) return; const last=L.patLines[L.patLines.length-1]||{}; L.patLines.push({c:last.c||'#000000', a:num(last.a,18,0,100), w:num(last.w,6,0,400), g:num(last.g,18,0,800), d:45}); show(); P.redraw(); });
      $$('[data-pldel]',b).forEach(x=>x.onclick=()=>{ const L=look(); L.patLines=clone(patLines(L)); L.patLines.splice(+x.dataset.pldel,1); show(); P.redraw(); });
      $('[data-pimg]',b)?.addEventListener('click',async()=>{ try { const g=await getImage({title:'무늬 타일', aspect:1, max:600, limit:Math.min(IMG_LIMIT,200*1024)}); if(g){ look().patImg=g.src; show(); P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-up]',b).forEach(x=>x.onclick=async()=>{ try { const g=await getImage({title:'이미지 — '+K((IMGS.find(i=>i[0]===x.dataset.up)||[])[2]), aspect:aspectOf(x.dataset.up), max:1600}); if(g){ work.images[x.dataset.up]=g.src; show(); P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-rm]',b).forEach(x=>x.onclick=()=>{ delete work.images[x.dataset.rm]; show(); P.redraw(); });
      $$('[data-ftab]',b).forEach(x=>x.onclick=()=>{ F().tabs=x.dataset.ftab; show(); P.redraw(); });
      $$('[data-fprt]',b).forEach(x=>x.onclick=()=>{ F().print=x.dataset.fprt; show(); P.redraw(); });
      $$('[data-sdeco]',b).forEach(x=>x.onclick=()=>{ const L=lay(), d=DECO[x.dataset.sdeco]; L.stickers.push({kind:x.dataset.sdeco, x:520+L.stickers.length*14, y:380+L.stickers.length*14, w:d[2], r:0}); arrange.sel='stk:'+(L.stickers.length-1); show(); P.redraw(); });
      $$('[data-src]',b).forEach(x=>x.onclick=async()=>{ const s=lay().stickers[+x.dataset.src]; try { const g=await recropImage(s.src,{title:'장식 — 다시 자르기', max:900, limit:Math.min(IMG_LIMIT,300*1024)}); if(g){ s.src=g.src; show(); P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-rc]',b).forEach(x=>x.onclick=async()=>{ try { const g=await recropImage(work.images[x.dataset.rc],{title:'다시 자르기 — '+K((IMGS.find(i=>i[0]===x.dataset.rc)||[])[2]), aspect:aspectOf(x.dataset.rc)}); if(g){ work.images[x.dataset.rc]=g.src; show(); P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-sel]',b).forEach(x=>x.onclick=()=>{ arrange.sel=arrange.sel===x.dataset.sel?null:x.dataset.sel; show(); P.redraw(); });
      $$('[data-pr]',b).forEach(x=>x.onclick=()=>{ delete lay().pos[x.dataset.pr]; show(); P.redraw(); });
      $$('[data-sd]',b).forEach(x=>x.onclick=()=>{ lay().stickers.splice(+x.dataset.sd,1); arrange.sel=null; show(); P.redraw(); });
      $('[data-sid]',b)?.addEventListener('click',async()=>{ try { const g=await getImage({title:'신분증 (카드 비율 85.6 : 54)', aspect:85.6/54, max:900, limit:Math.min(IMG_LIMIT,300*1024)}); if(!g) return; const L=lay(); L.stickers.push({kind:'idcard', src:g.src, x:300+L.stickers.length*14, y:600+L.stickers.length*14, w:200, r:-4}); arrange.sel='stk:'+(L.stickers.length-1); show(); P.redraw(); } catch(e){ P.msg(e.message); } });
      $('[data-sadd]',b)?.addEventListener('click',async()=>{ try { const g=await getImage({title:'스티커', max:900, limit:Math.min(IMG_LIMIT,300*1024)}); if(!g) return; const L=lay(); L.stickers.push({src:g.src, x:480+L.stickers.length*14, y:360+L.stickers.length*14, w:150, r:0}); arrange.sel='stk:'+(L.stickers.length-1); show(); P.redraw(); } catch(e){ P.msg(e.message); } });
      $$('[data-tbr]',b).forEach(x=>x.onclick=()=>{ delete lay().tabs?.[x.dataset.tbr]; show(); P.redraw(); });
      $('[data-tbreset]',b)?.addEventListener('click',()=>{ delete lay().tabs; delete lay().tabSize; show(); P.redraw(); });
      $('[data-tbmix]',b)?.addEventListener('click',()=>{ const L=lay(), R=(a,b)=>a+Math.random()*(b-a); L.tabs={}; secList(p.data).forEach((x,k)=>{ L.tabs[k]={x:Math.round(R(-4,14)), r:Math.round(R(-3,3)*2)/2}; }); show(); P.redraw(); });
      $('[data-lreset]',b)?.addEventListener('click',e=>{ if(!twoClick(e.currentTarget,'한 번 더 누르면 되돌림')) return; lay().pos={}; show(); P.redraw(); });
      $('[data-tcr]',b)?.addEventListener('click',()=>{ delete work.tape.lc; P.redraw(); });
      $$('[data-ts-up]',b).forEach(x=>x.onclick=async()=>{ try { const g=await getImage({title:'스티커', max:800, limit:Math.min(IMG_LIMIT,300*1024)}); if(g){ cas().stk={src:g.src,x:72,y:30,w:28,r:0}; show(); P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-ts-rm]',b).forEach(x=>x.onclick=()=>{ delete cas().stk; show(); P.redraw(); });
      $('[data-tsave]',b)?.addEventListener('click',async()=>{ const od=clone(ownerData(p.owner)); od.templates=od.templates||[]; if(od.templates.length>=20){ P.msg('템플릿은 20개까지 저장할 수 있습니다.'); return; }
        od.templates.push({name:$('#tplName',b).value.trim()||nameOf(p), at:new Date().toISOString(), style:clone(work)}); P.msg('템플릿 저장 중…');
        try { await saveOwnerData(od); P.msg('템플릿을 저장했습니다.'); P.redraw(); } catch(e){ P.msg(e.message); } });
      $$('[data-tap]',b).forEach(x=>x.onclick=()=>{ const t=(ownerData(p.owner).templates||[])[+x.dataset.tap]; if(!t) return; for(const [g] of STYLE_GROUPS) work[g]=clone(t.style?.[g]||{}); show(); P.msg('템플릿을 적용했습니다. 남기려면 저장을 누르세요.'); P.redraw(); });
      $$('[data-tdel]',b).forEach(x=>x.onclick=async()=>{ if(!twoClick(x)) return; const od=clone(ownerData(p.owner)); od.templates.splice(+x.dataset.tdel,1); try { await saveOwnerData(od); P.redraw(); } catch(e){ P.msg(e.message); } });
    },
    onSave:async()=>{
      const nd=clone(p.data); nd.style=nd.style||{}; const od=clone(ownerData(p.owner)); od.shared=od.shared||{}; let ownerDirty=false;
      for(const [g] of STYLE_GROUPS){ nd.style[g]=clone(work[g]); if(links[g]){ if(JSON.stringify(od.shared[g])!==JSON.stringify(work[g])){ od.shared[g]=clone(work[g]); ownerDirty=true; } } }
      nd.link=links; if(work.look.folder) nd.folderColor=work.look.folder; if(work.look.index) nd.indexColor=work.look.index;
      const old=p.data; p.data=nd;
      try { await savePc(p); if(ownerDirty) await saveOwnerData(od); } catch(e){ p.data=old; throw e; }
      p._preview=work; drawFile(p); },
    onRevert:()=>{ delete p._preview; const sv=effStyle(p); for(const [g] of STYLE_GROUPS) work[g]=sv[g]||{}; Object.keys(links).forEach(k=>delete links[k]); Object.assign(links, clone(p.data.link||{})); p._preview=work; show(); },
    onCancel:()=>{ delete p._preview; arrange=null; onArrange=null; drawFile(p); },
    onClose:()=>{ if(p._preview){ delete p._preview; arrange=null; onArrange=null; } }
  });
  onArrange = () => P.redraw();
  setArr(); show();
}

/* ================= 9) 계정 =================
   게스트: 고아 + 비밀번호 등록 → 그 비밀번호가 '등록자'(화면에는 ADMIN). 등록자: 자기 고아 추가 · 삭제 · 비밀번호 변경.
   관리자: 모든 고아 순서 · 삭제, 등록자 목록 · 삭제 · 비밀번호 새로 정하기(원래 비밀번호는 알 수 없음), 자기 고아 등록(비밀번호 없이) */
async function refreshData(){ [PCS, OWNERS] = await Promise.all([api.list(), api.owners()]); if(page==='wards') pages.wards(); }
const ownerLabel = o => { if(o==='admin') return 'admin'; const ids=Object.keys(OWNERS).filter(k=>k!=='admin').sort((a,b)=>String(OWNERS[a].created_at).localeCompare(String(OWNERS[b].created_at))); const i=ids.indexOf(o); return 'B-'+pad(i<0?0:i+1); };
const wardRow = (p,extra='') => `<div class="item"><div class="item-h"><a href="#file/${esc(p.id)}" style="color:#161616"><b>${esc(nameOf(p))}</b> <span style="color:#8A8A8A">${esc(p.data.caseNo||'')}</span></a><span style="display:flex;gap:12px">${extra}<button class="lk" data-pdel="${esc(p.id)}">삭제</button></span></div></div>`;
function openRegister(){
  const f={name:'',caseNo:'',pw:'',pw2:''};
  panel({title:'고아 등록', saveLabel:'등록', stay:false,
    body:`<p class="help">고아 기록을 하나 만들고, 그 기록을 고칠 비밀번호를 정합니다.</p>
      <p class="help">이 비밀번호로 로그인하면 화면에 ADMIN으로 표시되고, <b>내가 등록한 고아만</b> 내용 · 이미지를 고치고 꾸밀 수 있습니다. 고아를 더 등록하려면 이 비밀번호로 로그인한 채 [my wards]에서 추가하세요.</p>
      <p class="help">비밀번호는 암호로만 보관되어 관리자도 볼 수 없습니다. 잊으면 관리자에게 새 비밀번호를 정해 달라고 하세요.</p>
      <div class="r2"><div><label>이름</label><input type="text" data-f="name" placeholder="Den Hill" autocomplete="off"></div><div><label>케이스 번호</label><input type="text" data-f="caseNo" placeholder="D0-714-H" autocomplete="off"></div></div>
      <div class="r2"><div><label>비밀번호 (4자 이상)</label><input type="password" data-f="pw" autocomplete="new-password"></div><div><label>비밀번호 한 번 더</label><input type="password" data-f="pw2" autocomplete="new-password"></div></div>`,
    bind:b=>{ b.oninput=e=>{ if(e.target.dataset.f) f[e.target.dataset.f]=e.target.value; }; },
    onSave:async()=>{ const nm=f.name.trim(); if(!nm) fail('이름을 입력하세요.'); if(f.pw.length<4) fail(ERR.short); if(f.pw!==f.pw2) fail('두 비밀번호가 다릅니다.');
      const r=await api.register(f.pw, newWard(nm, f.caseNo.trim()));
      auth={role:'owner', id:r.owner, pw:f.pw}; entered=true; saveAuth(); await refreshData(); location.hash='#file/'+r.id; }});
}
async function openMine(){
  try { await refreshData(); } catch(e){}
  const draw=()=>{ const mine=myWards(); return `<h5>내 고아 (${mine.length})</h5><p class="help">내가 등록한 고아들입니다. 고아 파일을 열면 [customise] · [edit]로 꾸미고 고칠 수 있습니다.</p>
    ${mine.map(p=>wardRow(p)).join('')||'<p class="help">등록한 고아가 없습니다.</p>'}
    <h5>고아 추가</h5><p class="help">같은 비밀번호로 고칩니다. 비밀번호를 새로 정할 필요가 없습니다.</p>
    <div class="r2"><div><label>이름</label><input type="text" id="nwName" autocomplete="off"></div><div><label>케이스 번호</label><input type="text" id="nwCase" autocomplete="off"></div></div><p style="margin-top:8px"><button class="btn" id="nwGo">추가</button></p>
    ${isAdmin()?'':`<h5>내 비밀번호</h5><div class="r2"><div><label>새 비밀번호</label><input type="password" id="npw" autocomplete="new-password"></div><div><label>한 번 더</label><input type="password" id="npw2" autocomplete="new-password"></div></div><p style="margin-top:8px"><button class="btn ghost" id="npGo">바꾸기</button></p>`}`; };
  panel({title:'내 고아', sub:'관리자', draw, bind:(b,P)=>bindWardActions(b,P)});
}
function bindWardActions(b,P){
  const go = async (fn, ok) => { P.msg('처리 중…'); try { await fn(); await refreshData(); P.msg(ok); P.redraw(); } catch(e){ P.msg(e.message); } };
  $$('[data-pdel]',b).forEach(x=>x.onclick=()=>{ if(!twoClick(x)) return; go(()=>api.deletePc(auth.pw,x.dataset.pdel).then(sweepLater), '삭제했습니다.'); });
  $('#nwGo',b)?.addEventListener('click',()=>{ const nm=$('#nwName',b).value.trim(), cs=$('#nwCase',b).value.trim(); if(!nm){ P.msg('이름을 입력하세요.'); return; }
    go(async()=>{ const id=await api.createPc(auth.pw,newWard(nm,cs)); toast('고아를 추가했습니다.'); return id; }, '고아를 추가했습니다.'); });
  $('#npGo',b)?.addEventListener('click',()=>{ const a=$('#npw',b).value, c=$('#npw2',b).value; if(a!==c){ P.msg('두 비밀번호가 다릅니다.'); return; }
    go(async()=>{ await api.setOwnerPw(auth.pw, auth.id, a); auth.pw=a; saveAuth(); }, '비밀번호를 바꿨습니다.'); });
}
/* 열 때마다 서버에서 고아 · 등록자 목록을 새로 받아 옴 (그 사이 게스트가 등록한 계정도 보이게) */
async function openManage(){
  try { await refreshData(); } catch(e){}
  const draw=()=>{ const all=ordered(), mine=all.filter(p=>(p.owner||'admin')==='admin'), owners=Object.keys(OWNERS).filter(k=>k!=='admin').sort((a,b)=>String(OWNERS[a].created_at).localeCompare(String(OWNERS[b].created_at)));
    return `<h5>목록 순서 (${all.length})</h5><p class="help">목록에 놓이는 순서입니다. 관리자는 등록자의 고아를 지울 수 있지만, 내용은 등록한 사람만 고칩니다.</p>
      ${all.map((p,i)=>`<div class="item"><div class="item-h"><a href="#file/${esc(p.id)}" style="color:#161616"><b>${pad(i+1,3)} · ${esc(nameOf(p))}</b> <span style="color:#8A8A8A">${esc(ownerLabel(p.owner||'admin'))}</span></a><span class="tools"><button data-sort="${i}" data-d="-1" aria-label="Up">↑</button><button data-sort="${i}" data-d="1" aria-label="Down">↓</button><button data-pdel="${esc(p.id)}" aria-label="Delete" title="delete">✕</button></span></div></div>`).join('')||'<p class="help">고아가 없습니다.</p>'}
      <h5>내 고아 (admin) · ${mine.length}</h5><p class="help">관리자 고아는 비밀번호 없이, 관리자 로그인으로 고치고 꾸밉니다.</p>
      <div class="r2"><div><label>이름</label><input type="text" id="nwName" autocomplete="off"></div><div><label>케이스 번호</label><input type="text" id="nwCase" autocomplete="off"></div></div><p style="margin-top:8px"><button class="btn" id="nwGo">추가</button></p>
      <h5>게스트가 등록한 계정 (${owners.length})</h5><p class="help">게스트가 등록한 계정입니다. 비밀번호는 볼 수 없고, 새로 정해 줄 수만 있습니다. 계정을 지우면 그 계정의 고아도 모두 지워집니다.</p>
      ${owners.map(o=>{ const ws=all.filter(p=>p.owner===o); return `<div class="item"><div class="item-h"><b>${esc(ownerLabel(o))}</b><span style="color:#8A8A8A">${esc(fmtDay(OWNERS[o].created_at))} 등록 · 고아 ${ws.length}</span></div>
        <div style="margin:4px 0 6px">${ws.map(p=>`<a href="#file/${esc(p.id)}" style="color:#161616;text-decoration:underline">${esc(nameOf(p))}</a>`).join(' · ')||'<span style="color:#8A8A8A">고아 없음</span>'}</div>
        <div class="r2" style="align-items:end"><div><label>이 계정의 새 비밀번호</label><input type="password" data-opw="${esc(o)}" autocomplete="new-password"></div><div style="display:flex;gap:12px;padding-bottom:6px"><button class="lk" data-oset="${esc(o)}">비밀번호 새로 정하기</button><button class="lk" data-odel="${esc(o)}">계정 삭제</button></div></div></div>`; }).join('')||'<p class="help">아직 없습니다.</p>'}
      <h5>관리자 비밀번호</h5><input type="password" id="adPw" autocomplete="new-password" placeholder="새 관리자 비밀번호"><p style="margin-top:8px"><button class="btn ghost" id="adGo">바꾸기</button></p>`; };
  panel({title:'고아 관리', sub:'관리자', draw, bind:(b,P)=>{
    bindWardActions(b,P);
    const go = async (fn, ok) => { P.msg('처리 중…'); try { await fn(); await refreshData(); P.msg(ok); P.redraw(); } catch(e){ P.msg(e.message); } };
    $$('[data-sort]',b).forEach(x=>x.onclick=()=>{ const list=ordered(), i=+x.dataset.sort, j=i+(+x.dataset.d); if(j<0||j>=list.length) return;
      go(async()=>{ const a=list[i], c=list[j], sa=a.sort, sc=c.sort===sa?sa+(j>i?1:-1):c.sort; await api.setSort(auth.pw,a.id,sc); await api.setSort(auth.pw,c.id,sa); }, '순서를 바꿨습니다.'); });
    $$('[data-oset]',b).forEach(x=>x.onclick=()=>{ const o=x.dataset.oset, np=$(`[data-opw="${o}"]`,b).value; if(!np){ P.msg('새 비밀번호를 입력하세요.'); return; } go(()=>api.setOwnerPw(auth.pw,o,np), '새 비밀번호를 정했습니다. 등록자에게 알려 주세요.'); });
    $$('[data-odel]',b).forEach(x=>x.onclick=()=>{ if(!twoClick(x,'한 번 더 누르면 계정과 고아 모두 삭제')) return; go(()=>api.deleteOwner(auth.pw,x.dataset.odel).then(sweepLater), '계정을 삭제했습니다.'); });
    $('#adGo',b)?.addEventListener('click',()=>{ const np=$('#adPw',b).value; if(!np) return; go(async()=>{ await api.setAdminPw(auth.pw,np); auth.pw=np; saveAuth(); }, '관리자 비밀번호를 바꿨습니다.'); });
  }});
}

/* ================= 9-1) 관리자: 공지 · 스크립트 · 페이지 디자인 ================= */
async function saveSettings(){ const nd=clone(S); delete nd._updated; await api.saveSettings(auth.pw, nd); sweepLater(); }
function editNotices(){
  const list=clone(noticesRaw()); let i=Math.min(noticeSel,list.length-1);
  const F=[['kind','종류 (왼쪽 띠)'],['ref','문서 번호'],['dateShort','날짜 (띠)'],['date','날짜 (편지)'],['subject','제목'],['salutation','첫인사'],['stamp','도장']];
  const draw=()=>{ const c=list[i]; return `<div class="sw" style="gap:4px 10px">${list.map((n,k)=>`<button class="lk" data-pick="${k}" style="width:auto;height:auto;border:0;${k===i?'color:#161616;font-weight:600':''}">${k+1}</button>`).join('')}<button class="lk" data-add style="width:auto;height:auto;border:0">+ 새로</button></div>
    ${c?`${F.map(([k,l])=>`<label>${l}</label>${LI(c[k],`data-f="${k}"`)}`).join('')}
    <label>본문</label><p class="help">빈 줄로 문단을 나눕니다.</p>${LT(c.body,'data-f="body"',7)}
    <label>항목 목록</label><p class="help">한 줄에 하나, "항목 | 값". 비워 두면 표시하지 않습니다.</p>${LT(c.fields,'data-f="fields"',5)}
    <p style="margin-top:14px"><button class="lk" data-del>이 공지 삭제</button></p>`:'<p class="help">공지가 없습니다.</p>'}`; };
  panel({title:'수정 — 공지', draw, langs:true,
    bind:(b,P)=>{ b.oninput=e=>{ const t=e.target; if(t.dataset.f) list[i][t.dataset.f]=LSet(list[i][t.dataset.f],EDL,t.value); };
      $$('[data-pick]',b).forEach(x=>x.onclick=()=>{ i=+x.dataset.pick; P.redraw(); });
      $('[data-add]',b).onclick=()=>{ list.push({kind:'Notice',ref:'[REF]',dateShort:'[DATE]',date:'[DATE]',subject:'[SUBJECT]',salutation:'To all wards,',body:'[Body.]',fields:'',stamp:''}); i=list.length-1; P.redraw(); };
      $('[data-del]',b)?.addEventListener('click',e=>{ if(!twoClick(e.currentTarget)) return; list.splice(i,1); i=Math.max(0,i-1); P.redraw(); }); },
    onSave:async()=>{ const old=S.notices; S.notices=list; try { await saveSettings(); } catch(e){ S.notices=old; throw e; } noticeSel=i; pages.notices(); }});
}
/* 스크립트 글 파일(.txt · .md) ↔ NPC 항목. 머리 줄(NPC: · Role: · Location: · Source: · Last edit:), Profile: 다음 줄들,
   == 묶음 이름, ## 사건 제목, 그 아래 Where: · When: · Needs: · Passage: (있으면), 나머지는 본문(쓰는 법은 수정 창과 같음) */
const SCRIPT_SAMPLE = `NPC: ROBIN
Role: [role]
Location: Domus Orphanage
Source: DoL (vanilla) 0.5.13.8
Last edit: [date]

Profile:
[Who this NPC is.]

[More paragraphs.]

== FIRST MEETING
## [Event title]
Where: [location]
When: [time]
Needs: [condition]
Passage: [passage name]

[Narration.]

ROBIN: [line]
IF [condition]
[The passage reads differently here.]
> [choice] -> E02

== RECURRING
## [Event title]
[Full text of the event.]`;
function parseScriptText(txt){
  const L=String(txt).replace(/\r\n?/g,'\n').split('\n'), c={name:'',role:'',place:'',edit:'',source:'',relations:'',profile:'',events:[]};
  const HEAD={npc:'name',name:'name',role:'role',location:'place',place:'place',source:'source','last edit':'edit',edit:'edit'};
  let mode='head', group='', ev=null, buf=[];
  const flush=()=>{ const t=buf.join('\n').replace(/^\n+|\n+$/g,''); buf=[];
    if(mode==='relations') c.relations=t; else if(mode==='profile') c.profile=t; else if(mode==='event'&&ev) ev.text=t; };
  for(const raw of L){ const l=raw.replace(/\s+$/,''); let m;
    if((m=l.match(/^==\s*(.+?)\s*=*$/))){ flush(); group=m[1].toUpperCase(); mode='none'; continue; }
    if((m=l.match(/^##\s*(.+)$/))){ flush(); ev={group:group||'EVENTS',title:m[1].trim(),where:'',when:'',needs:'',passage:'',text:''}; c.events.push(ev); mode='event'; continue; }
    if(mode==='event' && ev && !buf.length && (m=l.match(/^(where|when|needs|passage)\s*:\s*(.*)$/i))){ ev[m[1].toLowerCase()]=m[2]; continue; }
    if((mode==='head'||mode==='relations'||mode==='profile') && (m=l.match(/^(relations|profile)\s*:\s*(.*)$/i))){ flush(); mode=m[1].toLowerCase(); if(m[2]) buf.push(m[2]); continue; }
    if(mode==='head'){ if((m=l.match(/^([A-Za-z ]+?)\s*:\s*(.*)$/)) && HEAD[m[1].toLowerCase()]){ c[HEAD[m[1].toLowerCase()]]=m[2]; } continue; }
    if(mode==='none') continue;
    buf.push(l); }
  flush();
  return c;
}
function scriptToText(c, lang){ const g=v=>isLV(v)?String(v[lang]??''):String(v??''); let out=`NPC: ${g(c.name)}\nRole: ${g(c.role)}\nLocation: ${g(c.place)}\nSource: ${g(c.source)}\nLast edit: ${g(c.edit)}\n\nProfile:\n${g(c.profile)}\n`;
  let grp=null; (c.events||[]).forEach(e=>{ const gr=g(e.group)||'EVENTS'; if(gr!==grp){ out+=`\n== ${gr}\n`; grp=gr; }
    out+=`## ${g(e.title)}\n`+['where','when','needs','passage'].filter(k=>g(e[k])).map(k=>k[0].toUpperCase()+k.slice(1)+': '+g(e[k])+'\n').join('')+`\n${g(e.text)}\n\n`; });
  return out.replace(/\n{3,}/g,'\n\n'); }

/* 페이지 디자인(관리자 A): 꾸미기를 하지 않은 고아에 적용되는 기본 디자인. 페이지별 탭(색 · 글꼴 · 크기 · 이미지 · 문구) */
/* 페이지 디자인 창에서 탭을 고르면 그 페이지로 이동해 바로 보면서 고침 (창은 열린 채로) */
function goDesignPage(tab){
  const w=(curFile&&PCS.find(x=>x.id===curFile.id))||ordered()[0];
  const h={gate:'#', access:'#access', wards:'#wards', notices:'#notices', script:'#script', file:w?'#file/'+w.id:null, tapes:w?'#tapes/'+w.id:null}[tab];
  loadHold = tab==='loading';
  if(tab==='loading'){ showLoading(); return; }
  if(h!=null && location.hash!==h && !(h==='#'&&location.hash==='')) location.hash=h;
  else if(page==='loading') route(true);
}
function openDesign(startTab){
  let backup=clone(D()); let tab=startTab || (PAGES.some(x=>x[0]===page)?page:'common'); let dirty=false;
  const tabs=()=>`<div class="tabs">${PAGES.map(([k,l])=>`<button class="${k===tab?'on':''}" data-tab="${k}">${K(l)}</button>`).join('')}<button data-manage>고아 · 비밀번호 →</button></div>`;
  const varRow=v=>{ const [k,type,label,def,unit,min,max,step]=v, own=D().vars[tab]?.[k], val=varOf(tab,k);
    const ctl = type==='color' ? `<input type="color" data-v="${k}" value="${safeColor(val)||def}">`
      : type==='font' ? `<select data-v="${k}">${Object.keys(FONTS).map(f=>`<option ${f===val?'selected':''}>${f}</option>`).join('')}</select>`
      : `<span style="display:flex;gap:6px;align-items:center"><input type="range" data-v="${k}" min="${min}" max="${max}" step="${step}" value="${val}" style="width:120px"><span style="width:44px;text-align:right">${val}${unit}</span></span>`;
    return `<div class="var${own!==undefined?' set':''}"><span>${esc(K(label))}</span>${ctl}${own!==undefined?`<button class="lk" data-reset="${k}" title="${tab==='common'?'기본값으로':'All pages 값을 따름'}">되돌리기</button>`:'<span class="lk" style="text-decoration:none;color:#B0B0B0">—</span>'}</div>`; };
  const slot=(k,label)=>{ const src=IMG(k); return `<div class="slot"><span class="thumb" style="${src?`background-image:url('${esc(src)}')`:''}"></span><span>${esc(K(label))}<br><span style="color:#8A8A8A;font-size:10.5px">${src?'이미지 사용 중':'기본 모양'}</span><br><span style="color:#8A8A8A;font-size:10px" data-hint="${esc(k)}"></span></span><span style="display:flex;gap:10px"><button class="lk" data-up="${k}">${src?'바꾸기':'올리기'}</button>${src?`<button class="lk" data-rm="${k}">지우기</button>`:''}</span></div>`; };
  const draw=()=>{ const slots=IMGS.filter(x=>x[1]===tab), texts=TEXTS.filter(x=>x[1]===tab), tagged=UI_TEXT.filter(x=>x[0].split(' ').includes(tab)), uis=tagged.filter(x=>x[0].split(' ')[0]===tab), shared=tagged.filter(x=>x[0].split(' ')[0]!==tab);
    return tabs()+`<div style="padding-top:14px">${tab==='common'?'<p class="help">여기서 바꾼 값은 모든 페이지에 적용됩니다. 각 페이지 탭에서 따로 바꾼 값(굵게 표시)이 있으면 그 페이지에서는 그 값이 우선합니다. 고아마다 등록자가 꾸민 부분은 그 꾸미기가 우선합니다.</p>':`<p class="help">이 페이지에만 적용됩니다. 되돌리기를 누르면 모든 페이지 값을 따릅니다.${tab==='loading'?' <button class="lk" data-preview>로딩 화면 보기</button>':''}</p>`}
      <h5>색</h5>${VARS.filter(v=>v[1]==='color').map(varRow).join('')}
      <h5>글꼴</h5>${VARS.filter(v=>v[1]==='font').map(varRow).join('')}
      <h5>크기</h5>${VARS.filter(v=>v[1]==='size'&&(v[0]!=='scale'||tab==='file'||tab==='common')).map(varRow).join('')}
      <h5>이미지</h5><p class="help">배경을 지운 PNG를 올리면 그 요소가 이미지로 바뀝니다. 폴더 · 인덱스처럼 색을 고르는 요소는 이미지 위에 그 색이 곱해집니다. 올리기 전에 자를 수 있습니다.</p>
      ${tab==='file'?(()=>{ const I=D().idx||{}; return `<h5>인덱스 탭 (기본값)</h5><p class="help">모든 고아 파일 페이지의 인덱스 탭 기본값입니다. 고아마다 꾸미기 → 배치에서 따로 바꾼 값이 있으면 그 값이 우선합니다.</p>
        ${IDX_SZ.map(([k,l,def,lo,hi,st])=>{ const v=num(I[k],def,lo,hi); return `<div class="var${I[k]!==undefined?' set':''}"><span>${l}</span><input type="range" data-isz="${k}" min="${lo}" max="${hi}" step="${st}" value="${v}"><span>${v}</span></div>`; }).join('')}
        <div style="display:flex;gap:14px;margin:6px 0"><button class="lk" data-itmix>↻ 무작위로 섞기</button>${Object.keys(I).length?'<button class="lk" data-itreset>모두 되돌리기</button>':''}</div>
        ${SECTIONS.map((x,k)=>{ const a=tabAdj({},k); return `<div class="item"><div class="item-h"><span>${pad(k+1)} ${esc(x[1])}</span></div>
          <div class="var"><span>기울기</span><input type="range" data-itr="${k}" min="-15" max="15" step=".5" value="${a.r}"><span>${a.r}°</span></div>
          <div class="var"><span>가로 위치</span><input type="range" data-itx="${k}" min="-20" max="60" step="1" value="${a.x}"><span>${a.x}</span></div></div>`; }).join('')}`; })():''}
      ${slot(tab==='common'?'bg':'bg@'+tab, tab==='common'?'배경 질감':'배경 질감 (이 페이지만)')}${slots.map(x=>slot(x[0],x[2])).join('')}
      ${texts.length||tagged.length?`<h5>화면 글자 (${texts.length+tagged.length})</h5><p class="help">이 페이지에 보이는 글자입니다. 왼쪽은 영어 화면, 오른쪽은 한국어 화면(ko)에 보입니다. 한국어 칸을 비워 두면 ko 화면에서도 영어가 그대로 보입니다. {n}처럼 중괄호로 묶인 자리에는 숫자 · 이름이 들어가니 그대로 두고 앞뒤 글자만 고치세요.</p>
        <div class="r2" style="margin-bottom:2px"><span class="help" style="margin:0">en</span><span class="help" style="margin:0">ko</span></div>
        ${texts.map(([k,,l,def])=>{ const v=D().texts[k]??def; return `<label style="margin-top:8px">${esc(K(l))}</label><div class="r2" style="margin:2px 0 5px"><input type="text" data-tx="${k}" data-tl="en" value="${esc(LGet(v,'en'))}" placeholder="${esc(def||'(비어 있음)')}"><input type="text" data-tx="${k}" data-tl="ko" value="${esc(LGet(v,'ko'))}" placeholder="(비우면 영어)"></div>`; }).join('')}
        ${texts.length&&uis.length?'<div style="height:8px"></div>':''}
        ${tab==='common'?`<h5>설정 옮기기</h5><p class="help">디자인 · 화면 글자 · 공지 · 스크립트를 파일 하나로 내보내고, 다른 곳(예: 공개한 사이트)에서 가져옵니다. 고아 기록은 들어가지 않습니다. 가져오면 지금 설정을 모두 덮어씁니다.</p>
        <div style="display:flex;gap:14px"><button class="lk" data-exp>내보내기</button><button class="lk" data-imp>가져오기</button></div><div data-xbox style="margin-top:8px"></div>`:''}
        ${[uis,shared].map((g,j)=>g.length?`${j&&uis.length+texts.length?'<p class="help" style="margin-top:14px">다른 페이지에도 나오는 글자 (여기서 고치면 모든 페이지에서 바뀝니다)</p>':''}${g.map(([,en])=>{ const o=D().ui[en]||{}; return `<div class="r2" style="margin:5px 0"><input type="text" data-ui="${esc(en)}" data-ul="en" value="${esc(o.en||'')}" placeholder="${esc(en)}"><input type="text" data-ui="${esc(en)}" data-ul="ko" value="${esc(o.ko||'')}" placeholder="(비우면 영어)"></div>`; }).join('')}`:'').join('')}`:''}</div>`; };
  const liveUp=()=>{ dirty=true; loadFonts(); refreshFrame(); };
  panel({title:'페이지 디자인', sub:'관리자', draw, keep:true, clear:true, saveLabel:'디자인 저장',
    bind:(b,P)=>{
      $('.ed-b',P.el.parentNode).style.padding='0 20px 24px';
      $$('[data-tab]',b).forEach(x=>x.onclick=()=>{ tab=x.dataset.tab; P.redraw(); goDesignPage(tab); });
      $('[data-manage]',b).onclick=()=>{ if(dirty){ P.msg('먼저 디자인을 저장하거나 취소하세요.'); return; } closePanel(true); openManage(); };
      $$('[data-v]',b).forEach(x=>{ x.oninput=()=>{ const v=D().vars; v[tab]=v[tab]||{}; const def=VARS.find(q=>q[0]===x.dataset.v); v[tab][x.dataset.v]=def[1]==='size'?+x.value:x.value; liveUp(); if(def[1]==='size') x.nextElementSibling.textContent=x.value+def[4]; };
        x.onchange=()=>P.redraw(); });
      $$('[data-reset]',b).forEach(x=>x.onclick=()=>{ delete D().vars[tab][x.dataset.reset]; liveUp(); P.redraw(); });
      $$('[data-up]',b).forEach(x=>x.onclick=async()=>{ try { const g=await getImage({title:'이미지 — '+K(x.dataset.up), aspect:x.dataset.up.startsWith('bg')?null:aspectOf(x.dataset.up), max:x.dataset.up.startsWith('bg')?2000:IMG_MAX}); if(!g) return; D().images[x.dataset.up]=g.src; liveUp(); P.redraw(); } catch(e){ P.msg(e.message); } });
      $$('[data-rm]',b).forEach(x=>x.onclick=()=>{ delete D().images[x.dataset.rm]; liveUp(); P.redraw(); });
      $$('[data-tx]',b).forEach(x=>x.onchange=()=>{ const k=x.dataset.tx, def=(TEXTS.find(t=>t[0]===k)||[])[3]??'', T0=D().texts; let v=LSet(T0[k]??def, x.dataset.tl, x.value.trim());
        /* 영어 칸을 비우면 기본 영어로 */ if(x.dataset.tl==='en' && !x.value.trim()){ const ko=LGet(T0[k]??def,'ko'); v = ko ? (def?{en:def,ko}:ko) : def; }
        if(v===def) delete T0[k]; else T0[k]=v; dirty=true; route(true); });
      $('[data-preview]',b)?.addEventListener('click',()=>showLoading());
      const idxD=()=>{ const d=D(); d.idx=d.idx||{}; return d.idx; };
      $$('[data-isz]',b).forEach(x=>{ x.oninput=()=>{ x.nextElementSibling.textContent=x.value; }; x.onchange=()=>{ idxD()[x.dataset.isz]=+x.value; dirty=true; route(true); P.redraw(); }; });
      $$('[data-itr],[data-itx]',b).forEach(x=>{ const r=x.dataset.itr!==undefined; x.oninput=()=>{ x.nextElementSibling.textContent=x.value+(r?'°':''); };
        x.onchange=()=>{ const k=r?x.dataset.itr:x.dataset.itx, I=idxD(); I.tabs=I.tabs||{}; I.tabs[k]={...tabAdj({},+k), [r?'r':'x']:+x.value}; dirty=true; route(true); P.redraw(); }; });
      $('[data-itmix]',b)?.addEventListener('click',()=>{ const I=idxD(), R=(a,c)=>a+Math.random()*(c-a); I.tabs={}; SECTIONS.forEach((x,k)=>{ I.tabs[k]={x:Math.round(R(-4,14)), r:Math.round(R(-3,3)*2)/2}; }); dirty=true; route(true); P.redraw(); });
      $('[data-itreset]',b)?.addEventListener('click',()=>{ delete D().idx; dirty=true; route(true); P.redraw(); });
      $('[data-exp]',b)?.addEventListener('click',()=>{ if(dirty){ P.msg('먼저 디자인을 저장하세요.'); return; }
        const nd=clone(S); delete nd._updated; const json=JSON.stringify({domus:'settings', v:1, at:new Date().toISOString(), settings:nd});
        const box=$('[data-xbox]',b); box.innerHTML=`<p class="help">파일이 내려받아지지 않으면 아래 글을 전부 복사해서 메모장 등에 붙여 두세요.</p><textarea rows="5" readonly style="width:100%;font-size:11px">${esc(json)}</textarea><button class="lk" data-copy>전부 복사</button>`;
        $('[data-copy]',box).onclick=async()=>{ const t=$('textarea',box); t.select(); try { await navigator.clipboard.writeText(json); P.msg('복사했습니다.'); } catch(e){ try { document.execCommand('copy'); P.msg('복사했습니다.'); } catch(x){ P.msg('직접 선택해서 복사하세요.'); } } };
        try { const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([json],{type:'application/json'})); a.download='domus-settings-'+new Date().toISOString().slice(0,10)+'.json'; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1000); } catch(e){} });
      $('[data-imp]',b)?.addEventListener('click',()=>{ const box=$('[data-xbox]',b);
        box.innerHTML=`<p class="help">내보낸 파일을 고르거나, 복사해 둔 글을 붙여 넣으세요.</p><input type="file" accept=".json,application/json" data-ifile><textarea rows="4" data-itext style="width:100%;margin-top:6px;font-size:11px" placeholder="여기에 붙여 넣기"></textarea><button class="btn" data-igo style="margin-top:6px">가져와서 저장</button>`;
        $('[data-ifile]',box).onchange=async e=>{ const f=e.target.files[0]; if(f) $('[data-itext]',box).value=await f.text(); };
        $('[data-igo]',box).onclick=async e=>{ let o; try { o=JSON.parse($('[data-itext]',box).value); } catch(x){ P.msg('파일 내용을 읽지 못했습니다.'); return; }
          if(!o || o.domus!=='settings' || !o.settings || typeof o.settings!=='object'){ P.msg('Domus 설정 파일이 아닙니다.'); return; }
          if(!twoClick(e.currentTarget,'한 번 더 누르면 지금 설정을 덮어씀')) return;
          try { S=o.settings; D(); loadFonts(); await saveSettings(); dirty=false; P.msg('가져와서 저장했습니다.'); route(true); P.redraw(); } catch(x){ P.msg(x.message); } }; });
      $$('[data-ui]',b).forEach(x=>x.onchange=()=>{ const ui=D().ui, en=x.dataset.ui, o={...(ui[en]||{})}; const v=x.value.trim(); if(v) o[x.dataset.ul]=v; else delete o[x.dataset.ul];
        if(Object.keys(o).length) ui[en]=o; else delete ui[en]; dirty=true; route(true); });
    },
    onSave:async()=>{ await saveSettings(); dirty=false; backup=clone(D()); },
    onRevert:()=>{ S.design=clone(backup); dirty=false; loadFonts(); route(true); },
    onCancel:()=>{ if(dirty){ S.design=backup; loadFonts(); route(true); } },
    onClose:()=>{ if(loadHold){ loadHold=false; if(page==='loading') route(); } }});
}

/* ================= 스크립트 쓰기 페이지 (관리자): 블로그 글쓰기처럼 넓은 화면에서 NPC 하나를 쓰고 고침 =================
   #write/new = 새 NPC, #write/3 = 4번째 NPC 고치기. 저장하기 전까지는 작업본(writeWork)에만 있음 */
let writeWork = null; // {key, k, c}
const blankNpc = () => ({name:'',role:'',place:'',edit:'',source:'',relations:'',profile:'',events:[]});
pages.write = (id) => {
  if(!isAdmin()){ toLogin(); return; }
  const list = npcsRaw(), isNew = id==='new' || id===undefined || id==='' || isNaN(+id) || !list[+id], k = isNew ? -1 : +id, key = isNew ? 'new' : String(k);
  if(!writeWork || writeWork.key!==key) writeWork = {key, k, c: isNew ? blankNpc() : clone(list[k])};
  const c = writeWork.c; c.events = c.events || [];
  const g = v => LGet(v, EDL), ph = v => LOther(v, EDL);
  const inp = (f, label, cls='') => `<label class="wr-f ${cls}"><span>${label}</span><input type="text" data-w="${f}" value="${esc(g(c[f]))}" placeholder="${esc(ph(c[f]))}"></label>`;
  const area = (attr, v, rows, placeholder='') => `<textarea class="wr-ta" ${attr} rows="${rows}" placeholder="${esc(ph(v)||placeholder)}">${esc(g(v))}</textarea>`;
  const groups = [...new Set(c.events.map(e=>L(e.group)).concat(['FIRST MEETING','RECURRING','CONDITIONAL','DIALOGUE POOL','OUTCOMES']))];
  const evHTML = (e, j) => `<section class="wr-ev" id="wev-${j}">
    <div class="wr-evh"><b>${evId(j)}</b><input type="text" class="wr-grp" data-e="${j}" data-ef="group" data-plain value="${esc(L(e.group))}" list="wrGroups" placeholder="묶음" aria-label="묶음">
      <input type="text" class="wr-evt" data-e="${j}" data-ef="title" value="${esc(g(e.title))}" placeholder="${esc(ph(e.title)||'사건 제목')}" aria-label="사건 제목">
      <span class="wr-tools"><button type="button" data-mv="${j}" data-d="-1" title="위로">↑</button><button type="button" data-mv="${j}" data-d="1" title="아래로">↓</button><button type="button" data-rmev="${j}" title="삭제">✕</button></span></div>
    <div class="wr-meta">${[['where','장소'],['when','때'],['needs','조건'],['passage','패시지 (게임 속 장면 이름)']].map(([f,l])=>`<label class="wr-f"><span>${l}</span><input type="text" data-e="${j}" data-ef="${f}" value="${esc(g(e[f]))}" placeholder="${esc(ph(e[f]))}"></label>`).join('')}</div>
    ${area(`data-e="${j}" data-ef="text"`, e.text, 10, '본문')}</section>`;
  const back = isNew ? '#script' : '#script/'+k;
  const f = mount('script','wr-page', `${header('script')}<main class="mainw">
    <div class="crumb"><span><a href="${back}" data-wback>← back</a>&nbsp;&nbsp;&nbsp;${TT(P_SCRIPTS)}${isNew?'NEW':esc(String(L(c.name)||'').replace(/\s+/g,'-'))}\\WRITE\\</span>
      <span class="edl" role="group" aria-label="Writing language"><span>쓰는 언어</span>${[['en','English'],['ko','한국어']].map(([l,n])=>`<button type="button" data-wl="${l}" aria-pressed="${l===EDL}">${n}</button>`).join('')}</span></div>
    <div class="wr">
      <div class="wr-drop" data-drop><span>글 파일(.txt · .md)을 여기에 끌어다 놓으면 아래 내용이 그 파일로 채워집니다.</span>
        <span class="wr-links"><label class="lk">파일 고르기<input type="file" accept=".txt,.md,text/plain,text/markdown" data-wfile hidden></label><button type="button" class="lk" data-wsample>양식 보기</button><button type="button" class="lk" data-wtext>지금 내용을 글로 보기</button></span>
        <div data-wbox></div></div>
      <p class="wr-help">${isNew?'새 NPC':'NPC 고치기'} · 지금 <b>${EDL==='ko'?'한국어':'English'}</b> 칸을 쓰는 중입니다. 다른 언어 칸에 쓴 글은 흐리게 보입니다. 비워 두면 그 언어 화면에서도 다른 언어 글이 보입니다.</p>
      <input type="text" class="wr-title" data-w="name" value="${esc(g(c.name))}" placeholder="${esc(ph(c.name)||'NPC NAME')}" aria-label="NPC 이름">
      <div class="wr-row">${inp('role','역할')}${inp('place','장소')}${inp('source','출처 (예: DoL (vanilla) 0.5.13.8)')}${inp('edit','마지막 수정')}</div>
      <h3 class="wr-h">프로필</h3>${area('data-w="profile"', c.profile, 8)}
      <h3 class="wr-h">사건 (${c.events.length})</h3>
      <details class="wr-help"><summary>본문 쓰는 법</summary>빈 줄 = 문단 나눔 · <b>BAILEY: 대사</b> = 대사 줄 · <b>IF 조건</b> 다음 줄 = 조건 상자 · <b>&gt; 선택지 -&gt; E05</b> = 선택지(사건 번호로 이동) · [ 로 시작 = 빈칸(회색) · ||글자|| = 가림. 묶음이 같은 사건끼리 묶입니다.</details>
      ${c.events.map(evHTML).join('')}
      <datalist id="wrGroups">${groups.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
      <button type="button" class="lk wr-add" data-addev>+ 사건 추가</button>
    </div>
    <div class="wr-bar"><span class="wr-msg" role="status"></span>${isNew?'':'<button type="button" class="lk" data-wdel>이 NPC 삭제</button>'}<button type="button" class="btn ghost" data-wcancel>취소</button><button type="button" class="btn" data-wsave>저장</button></div>
    </main>`);
  const msg = t => { const m=$('.wr-msg',f); m.textContent=t; clearTimeout(msg.t); msg.t=setTimeout(()=>{ m.textContent=''; },4000); };
  const redraw = () => { const y=window.scrollY; pages.write(id); window.scrollTo(0,y); };
  const grow = t => { t.style.height='auto'; t.style.height=(t.scrollHeight+2)+'px'; };
  $$('.wr-ta',f).forEach(grow);
  f.addEventListener('input', e => { const t=e.target, d=t.dataset;
    if(d.w) c[d.w]=LSet(c[d.w],EDL,t.value);
    else if(d.e!==undefined){ const ev=c.events[+d.e]; ev[d.ef] = d.plain!==undefined ? t.value : LSet(ev[d.ef],EDL,t.value); }
    if(t.tagName==='TEXTAREA') grow(t); });
  $$('[data-wl]',f).forEach(b=>b.onclick=()=>{ EDL=b.dataset.wl; redraw(); });
  $('[data-addev]',f).onclick=()=>{ const last=c.events[c.events.length-1]; c.events.push({group:last?last.group:'FIRST MEETING',title:'',where:'',when:'',needs:'',passage:'',text:''}); redraw(); setTimeout(()=>{ const el=document.getElementById('wev-'+(c.events.length-1)); el?.scrollIntoView({behavior:'smooth',block:'center'}); el?.querySelector('.wr-evt')?.focus(); },50); };
  $$('[data-mv]',f).forEach(b=>b.onclick=()=>{ const j=+b.dataset.mv, t=j+(+b.dataset.d); if(t<0||t>=c.events.length) return; [c.events[j],c.events[t]]=[c.events[t],c.events[j]]; redraw(); });
  $$('[data-rmev]',f).forEach(b=>b.onclick=()=>{ if(!twoClick(b,'한 번 더')) return; c.events.splice(+b.dataset.rmev,1); redraw(); });
  /* 글 파일 → 지금 쓰는 언어 칸 */
  const fill = (txt, name) => { const p=parseScriptText(txt); if(!p.name && !L(c.name)) p.name=String(name||'').replace(/\.[^.]+$/,'').toUpperCase();
    for(const x of ['name','role','place','edit','source','relations','profile']) if(p[x]!=='') c[x]=LSet(c[x],EDL,p[x]);
    const old=c.events; c.events=p.events.map((e,j)=>{ const o={...(old[j]||{})}; for(const x of ['title','where','when','needs','passage','text']) o[x]=LSet(o[x]??'',EDL,e[x]); o.group=e.group; return o; });
    redraw(); setTimeout(()=>{ const m=$('.wr-msg'); if(m) m.textContent='파일 내용을 넣었습니다. 확인하고 저장하세요.'; },30); };
  const readOne = async file => { if(!file) return; if(file.size>2*1024*1024){ msg('2MB보다 큰 파일은 올릴 수 없습니다.'); return; } fill(await file.text(), file.name); };
  $('[data-wfile]',f).onchange=e=>readOne(e.target.files[0]);
  const dz=$('[data-drop]',f);
  dz.addEventListener('dragover',e=>{ e.preventDefault(); dz.classList.add('on'); });
  dz.addEventListener('dragleave',()=>dz.classList.remove('on'));
  dz.addEventListener('drop',e=>{ e.preventDefault(); dz.classList.remove('on'); readOne(e.dataTransfer.files[0]); });
  $('[data-wsample]',f).onclick=()=>{ $('[data-wbox]',f).innerHTML=`<textarea class="wr-ta" rows="16" readonly>${esc(SCRIPT_SAMPLE)}</textarea>`; };
  $('[data-wtext]',f).onclick=()=>{ $('[data-wbox]',f).innerHTML=`<textarea class="wr-ta" rows="16" readonly>${esc(scriptToText(c,EDL))}</textarea>`; grow($('[data-wbox] textarea',f)); };
  const leave = to => { writeWork=null; location.hash=to; };
  $('[data-wcancel]',f).onclick=()=>leave(back);
  $('[data-wback]',f).onclick=e=>{ e.preventDefault(); leave(back); };
  $('[data-wdel]',f)?.addEventListener('click',async e=>{ if(!twoClick(e.currentTarget,'한 번 더 누르면 삭제')) return;
    const l=clone(npcsRaw()); l.splice(k,1); const old=S.npcs; S.npcs=l; try { await saveSettings(); scriptSel=Math.max(0,k-1); leave('#script'); } catch(x){ S.npcs=old; msg(x.message); } });
  $('[data-wsave]',f).onclick=async()=>{ if(!String(L(c.name)||'').trim()){ msg('NPC 이름을 넣어 주세요.'); return; }
    const l=clone(npcsRaw()); let at=k; if(isNew){ l.push(c); at=l.length-1; } else l[k]=c;
    const old=S.npcs; S.npcs=l; try { await saveSettings(); scriptSel=at; scriptEv=0; leave('#script/'+at); toast('저장했습니다.'); } catch(x){ S.npcs=old; msg(x.message); } };
};
/* 스크립트 형식 설정만 (사이드바) */
function editScriptSettings(){
  let fmtDef=S.scriptFormat||'viewer', swOn=S.scriptSwitch!==false;
  panel({title:'스크립트 설정', sub:'관리자', draw:()=>`<h5>형식</h5><p class="help">같은 내용을 네 가지 형식으로 볼 수 있습니다. 기본 형식을 정하고, 전환 칸을 숨길 수 있습니다(관리자에게는 계속 보입니다). NPC 추가와 스크립트 쓰기는 스크립트 페이지의 [+ new NPC] · [write]에서 합니다.</p>
    <div class="r2"><div><label>기본 형식</label><select data-set="fmt">${SCRIPT_FORMATS.map(([k])=>`<option value="${k}" ${k===fmtDef?'selected':''}>${esc(fmtLabel(k))}</option>`).join('')}</select></div><div><label>형식 고르기 칸</label><select data-set="sw"><option value="1" ${swOn?'selected':''}>모두에게 보이기</option><option value="0" ${swOn?'':'selected'}>숨기기 (관리자만)</option></select></div></div>`,
    bind:(b)=>{ b.onchange=e=>{ const t=e.target; if(t.dataset.set==='fmt') fmtDef=t.value; else if(t.dataset.set==='sw') swOn=t.value==='1'; }; },
    onSave:async()=>{ const old=[S.scriptFormat,S.scriptSwitch]; S.scriptFormat=fmtDef; S.scriptSwitch=swOn; try { await saveSettings(); } catch(e){ [S.scriptFormat,S.scriptSwitch]=old; throw e; } pages.script(scriptSel); }});
}

/* ================= 개인 파일 페이지 구성 =================
   인덱스 탭(페이지)을 빼거나 넣고 순서를 바꿈. 뺀 페이지의 내용은 지워지지 않고 '뺀 페이지'에 남음 */
/* [pages]는 [edit] 창으로 합쳐짐 */
function editPages(p){ editRecord(p); }
