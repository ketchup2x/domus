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
    ${langs?`<div class="ed-l">${lang()}<span class="help">English 칸은 영어 화면에, 한국어 칸은 한국어 화면에 표시됩니다. 한쪽을 비우면 다른 언어 내용이 표시됩니다.</span></div>`:''}
    <div class="ed-b"></div>${onSave?`<div class="ed-f"><span class="msg"></span>${snap?'<button class="lk" data-un title="마지막 작업 취소" disabled>↶ 되돌리기</button>':''}${onRevert?'<button class="lk" data-rv title="마지막 저장 상태로 되돌리기">처음으로</button>':''}<button class="btn ghost" data-c>${stay?'닫기':'취소'}</button><button class="btn" data-s>${esc(saveLabel)}</button></div>`:'<div class="ed-f"><span class="msg"></span></div>'}</aside>`;
  document.body.appendChild(w); panelEl=w; w._onClose=onClose;
  const b=$('.ed-b',w);
  const P = { el:$('.ed',w), body:b, orig:{}, ckOpen:null, msg:t=>{ const m=$('.msg',w); if(m) m.textContent=t||''; },
    redraw:h=>{ const y=b.scrollTop; b.innerHTML=h ?? (draw?draw():''); bind&&bind(b, P); colorKit(b, P); rangeKit(b); imgHints(b); b.scrollTop=y; } };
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
    unB?.addEventListener('click', ()=>{ if(!hist.length) return; const v=hist.pop(); lastEl=null; restore(JSON.parse(v)); P.redraw(); upd(); P.msg('실행을 취소했습니다.'); });
  }
  $('[data-rv]',w)?.addEventListener('click', ()=>{ push(); onRevert(P); P.redraw(); P.msg('마지막 저장 상태로 되돌렸습니다.'); });
  const cancel = () => { onCancel&&onCancel(); closePanel(true); };
  $('[data-x]',w).onclick=cancel; $('.ed-back',w).onclick=cancel; $('[data-c]',w)?.addEventListener('click',cancel);
  const bindLang = () => $$('[data-edl]',w).forEach(x=>x.onclick=()=>{ EDL=x.dataset.edl; $('.ed-l',w).firstElementChild.outerHTML=lang(); bindLang(); P.redraw(); });
  bindLang();
  $('[data-s]',w)?.addEventListener('click', async e=>{ const btn=e.currentTarget; btn.disabled=true; P.msg('저장 중…');
    try { await onSave(b, P); if(stay && panelEl===w){ btn.disabled=false; const t=new Date(); P.msg(`저장했습니다 · ${pad(t.getHours())}:${pad(t.getMinutes())}`); toast('저장했습니다.'); } else { closePanel(true); toast('저장했습니다.'); } } catch(err){ console.error(err); P.msg(err.message||String(err)); btn.disabled=false; } });
  P.redraw(body ?? (draw?draw():''));
  return P;
}
/* 슬라이더 옆 값: 눌러서 숫자를 바로 입력 (Enter 또는 칸을 벗어나면 적용, ↑↓ 한 칸, Shift+↑↓ 열 칸) */
function rangeKit(root){
  $$('input[type=range]', root).forEach(r=>{ const s=r.nextElementSibling; if(!s || s.tagName!=='SPAN' || s.dataset.rk) return;
    s.dataset.rk='1'; s.classList.add('rk'); s.contentEditable='true'; s.spellcheck=false; s.inputMode='decimal'; s.setAttribute('role','spinbutton'); s.setAttribute('aria-label','값 입력'); s.title='눌러서 숫자 입력';
    const fire = ch => { r.dispatchEvent(new Event('input',{bubbles:true})); if(ch) r.dispatchEvent(new Event('change',{bubbles:true})); };
    const apply = () => { const v=parseFloat(String(s.textContent).replace(',','.').replace(/[^0-9.+-]/g,'')); if(isNaN(v)){ fire(false); return; } const st=r.step; r.step='any'; r.value=Math.min(+r.max,Math.max(+r.min,v)); fire(true); r.step=st; };
    s.addEventListener('keydown', ev=>{ if(ev.key==='Enter'){ ev.preventDefault(); s.blur(); }
      else if(ev.key==='ArrowUp'||ev.key==='ArrowDown'){ ev.preventDefault(); const st=(+r.step||1)*(ev.shiftKey?10:1); r.value=Math.min(+r.max,Math.max(+r.min,+r.value+(ev.key==='ArrowUp'?st:-st))); fire(false); } });
    s.addEventListener('blur', apply);
    s.addEventListener('focus', ()=>{ const sel=getSelection(), rg=document.createRange(); rg.selectNodeContents(s); sel.removeAllRanges(); sel.addRange(rg); });
  });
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
    const b=document.createElement('button'); b.type='button'; b.className='ck-b'; b.textContent='▾'; b.title='원래 색, 최근 색, 팔레트'; b.setAttribute('aria-label','색 목록'); const wr=document.createElement('span'); wr.className='ck-w'; inp.parentNode.insertBefore(wr, inp); wr.append(inp, b);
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
const imgHintText = k => { const s=imgSize(k); if(!s) return ''; return specText(s[0]/s[1], {rec:[s[0]*2,s[1]*2]}); };
function imgHints(root){ $$('[data-hint]',root).forEach(el=>{ el.textContent=imgHintText(el.dataset.hint); }); }
const aspectOf = k => { const s=imgSize(k); return s ? s[0]/s[1] : null; };
/* 올리는 칸 안내: 비율 · 권장 크기 · 쓰이는 곳. 자르는 화면에서는 views를 점선으로 그려 실제로 보이는 부분을 보여 줌 */
const ratioTxt = r => { if(!r) return '비율 자유'; const n=[[1,1],[3,4],[4,3],[4,5],[5,4],[16,9],[3,1],[3,2],[2,3],[85.6,54],[35,45],[230,269],[332,388],[176,196],[228,168],[86,64],[190,206],[88,60],[106,124],[124,166],[30,19],[22,14],[33,19],[236,212]].find(([a,b])=>Math.abs(a/b-r)<.0004);
  return n ? `비율 ${n[0]} : ${n[1]}` : r>=1 ? `비율 ${r.toFixed(2)} : 1` : `비율 1 : ${(1/r).toFixed(2)}`; };
const recFor = (r, long=600) => r ? (r>=1 ? [long, Math.round(long/r)] : [Math.round(long*r), long]) : null;
const specText = (aspect, sp={}) => [ratioTxt(aspect), sp.rec?`${sp.rec[0]} × ${sp.rec[1]}px 이상 권장`:sp.long?`긴 변 ${sp.long}px 이상 권장`:'', sp.note||''].filter(Boolean).join(' · ');
const specOf = o => specText(o.aspect, o.spec);
const keySpec = (k, label) => { const a=aspectOf(k), z=imgSize(k); return {aspect:a, spec:{views:a?[{l:label||'칸',r:a}]:[], rec:z?[z[0]*2,z[1]*2]:null, note:'칸 크기에 맞춰 늘어남'}}; };
const STK_SPEC = {aspect:null, spec:{long:600, note:'배경이 투명한 PNG 권장'}};
const stkName = st => st.kind==='idcard' ? '신분증' : st.kind==='frame' ? '프레임 사진' : DECO[st.kind]&&!safeSrc(st.src) ? DECO[st.kind][0] : '이미지';
const frameSpec = P => { const r=PRINTS[frameKey(P)][1]; return {aspect:r, spec:{views:[{l:'프레임 사진 영역',r}], rec:recFor(r)}}; };
let framePick = null;   /* 프레임 장식 사진 고르기: {i:-1(새로)|번호, P} */
const STAMP_SPEC = {aspect:null, spec:{long:400, note:'배경이 투명한 PNG 권장'}};
const ID_SPEC = {aspect:85.6/54, spec:{views:[{l:'신분증',r:85.6/54,round:.045}], rec:[600,379], note:'모서리 둥글게 처리'}};
const TILE_SPEC = {aspect:1, spec:{views:[{l:'타일 1개',r:1}], rec:[300,300], note:'폴더 전체에 반복'}};
const TAPE_PX = {cas:[300,190], mini:[220,140], vhs:[330,190], cd:[236,212]};
const tapeSpec = m => { const z=TAPE_PX[m]||TAPE_PX.cas, r=z[0]/z[1]; return {aspect:r, spec:{views:[{l:'테이프 겉면',r}], rec:[z[0]*2,z[1]*2], note:'테이프 전체를 덮음'}}; };
const GRID_V = {l:'이미지 페이지 칸', r:332/388};
/* 이미지 페이지 사진 i번(0부터): 첫 장 = 첨부 A · 앨범 · 이미지 페이지, 두 번째(띠 모양은 여러 장) = 낱장 사진 · 이미지 페이지 */
function photoSpec(es, i){
  const P=printStyle(es), pr=PRINTS[P], nPrint=P==='P5'?4:P==='P7'?3:1;
  if(i===0) return {aspect:230/269, spec:{views:[{l:'첨부 A',r:230/269},{l:'앨범 사진',r:3/4,py:.3},GRID_V], rec:[690,807], note:'첨부 A, 앨범, 이미지 페이지에 사용'}};
  if(i<=nPrint) return {aspect:pr[1], spec:{views:[{l:'낱장 사진',r:pr[1]},GRID_V], rec:recFor(pr[1]), note:`낱장 사진(${pr[0]}), 이미지 페이지에 사용`}};
  return {aspect:332/388, spec:{views:[GRID_V], rec:[664,776], note:'이미지 페이지에만 사용'}};
}
const photoSpecHelp = es => { const P=printStyle(es), nPrint=P==='P5'?4:P==='P7'?3:1;
  return `<p class="help spec">1번: ${esc(specOf(photoSpec(es,0)))}<br>${nPrint>1?`2~${nPrint+1}번`:'2번'}: ${esc(specOf(photoSpec(es,1)))}<br>${nPrint+2}번부터: ${esc(specOf(photoSpec(es,nPrint+1)))}<br>자르기 화면의 점선 안쪽이 실제로 보이는 영역입니다.</p>`; };
/* 이미 올린 이미지를 다시 자르기: 저장된 사본에서 다시 잘라 새로 올림(원본은 보관하지 않으므로 잘려 나간 부분은 되살릴 수 없음) */
function loadUrlImg(src){ return new Promise((res,rej)=>{ const im=new Image(); im.crossOrigin='anonymous'; im.onload=()=>res(im); im.onerror=()=>rej(new Error('이미지를 불러오지 못했습니다.')); im.src=src; }); }
async function recropImage(src, {aspect=null, title='다시 자르기', max=IMG_MAX, limit=IMG_LIMIT, thumb=false, spec=null}={}){
  if(!safeSrc(src)) return null;
  const img=await loadUrlImg(src); const box=await cropUI(img,{aspect,title,spec,max}); if(!box) return null;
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
  'Folder peek (hover)':'빼꼼 (마우스 오버)','Registered image':'등록한 이미지','Decoration (sticker)':'장식','Record sheet':'서류','Extra upload':'추가 이미지 1',
  'Kind (left strip)':'분류 (왼쪽 띠)', 'Record form — pages, tabs, prints':'서식 (레이아웃, 인덱스 탭, 두 번째 사진)', 'Extra upload 2':'추가 이미지 2', 'Decoration 2':'장식 2', 'Decoration 3':'장식 3', 'Extra upload 3':'추가 이미지 3',
  /* 요소 이미지 */ 'Seal (header)':'상단 인장','Folder body':'폴더 몸체','Folder tab':'폴더 탭','Album sheet':'앨범 종이','Album photo frame':'앨범 사진 테두리','Open folder':'펼친 폴더','Record sheet (front)':'기록지 (첫 장)',
  'Sheet behind 1':'뒤 종이 1','Sheet behind 2':'뒤 종이 2','Index tab':'인덱스 탭','Binder clip':'바인더 집게','Attachment sheet':'첨부용 종이','Photo print frame':'사진 인화지','Second print':'두 번째 사진','Paper clip':'종이 클립',
  'Hanging tag':'태그','Index card':'색인 카드','Cassette (way to tapes)':'카세트 (테이프 페이지 링크)','Cassette — selected':'카세트 (선택됨)','VHS — selected':'VHS (선택됨)','Mini cassette — selected':'미니 카세트 (선택됨)','CD — selected':'CD (선택됨)',
  'Cassette — in stack':'카세트 (목록)','VHS — in stack':'VHS (목록)','Mini cassette — in stack':'미니 카세트 (목록)','CD — in stack':'CD (목록)','Transcript sheet':'녹취록 종이','Notice strip':'공지 띠','Letter paper':'편지지','Script viewer panel':'스크립트 창',
  'Cassette design (image)':'카세트 이미지',
  /* 디자인 변수 */ 'Background':'배경','Ink':'글자','Muted text':'보조 글자','Rules / lines':'선','Accent (stamps)':'강조색 (도장)','Paper (main sheet)':'종이 (기본 서류)','Interface':'기본 글꼴','Headings / labels':'제목, 라벨','Typed values':'기재 내용','Handwriting':'손글씨',
  'Printed form':'양식','Reading text (scripts)':'본문 (스크립트)','Title (gate)':'제목 (게이트)','Base text size':'기본 글자 크기','Object size (file page)':'요소 크기 (파일 페이지)',
  /* 페이지 */ 'All pages':'모든 페이지','Gate':'게이트','Access (sign in)':'로그인','Loading':'로딩','Wards':'파일 목록','File':'파일','Tapes':'테이프','Notices':'공지','Script':'스크립트',
  /* 고정 문구 */ 'Telephone':'전화','Cable':'전보','Town':'도시','Guardian':'보호자','Copy':'사본 표기','Subtitle':'부제','Footer left':'하단 왼쪽','Footer right':'하단 오른쪽','Signature':'서명','Signature title':'서명 직함',
  /* 꾸미기 */ 'Look — colours, pattern, type':'스타일 (색, 무늬, 글꼴)','Element images':'요소 이미지','Arrangement & stickers':'배치, 장식','Cassettes & tapes':'카세트, 테이프',
  'none':'없음','lines':'줄','grid':'모눈','dots':'점','stripes':'사선','check':'체크','cross-hatch':'교차 사선','own tile':'이미지 타일','Cassette':'카세트',
  /* 매체 · 섹션 */ 'VHS':'VHS','Mini cassette':'미니 카세트','CD':'CD',
  'IMAGE':'이미지','INFORMATION':'기본 정보','APPEARANCE':'외모','TRAITS':'특성','RELATIONSHIPS':'관계','SCHOOL':'학교','ORPHANAGE':'고아원','MEDICAL':'의료 기록','FEATS':'업적',
  'Stamp (e.g. MISSING) — also on the hanging tag':'도장 (예: MISSING, 태그에도 표시)','Stamp — first line in bold':'도장 (첫 줄 굵게)'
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
  fail('이미지 용량을 줄이지 못했습니다. 더 작은 이미지를 선택하세요.');
}
/* 이미지 하나 받기: {src, th(작은 사본)} 또는 null(취소). aspect를 주면 그 비율로 자르기 시작 */
async function getImage({aspect=null, title='이미지 자르기', max=IMG_MAX, limit=IMG_LIMIT, thumb=false, file=null, spec=null}={}){
  file = file || await pickFile(); if(!file) return null;
  if(!/^image\//.test(file.type)) { toast('이미지 파일만 올릴 수 있습니다.'); return null; }
  const img=await loadImg(file); const box=await cropUI(img, {aspect, title, spec, max}); if(!box){ URL.revokeObjectURL(img.src); return null; }
  toast('올리는 중…');
  try { const src=await api.upload(auth.pw, await encode(img, box, max, limit));
    const th=thumb ? await api.upload(auth.pw, await encode(img, box, 360, live?60*1024:24*1024)) : '';
    return {src, th};
  } finally { URL.revokeObjectURL(img.src); }
}
/* 크롭 화면: 상자를 끌어 옮기고, 네 모서리로 크기 조절. 비율 버튼 */
function cropUI(img, {aspect=null, title='이미지 자르기', spec=null, max=IMG_MAX}={}){
  const views=(spec&&spec.views)||[];
  return new Promise(res=>{
    const W=img.naturalWidth, H=img.naturalHeight;
    const ratios=[...(aspect?[['칸 비율',aspect]]:[]),['자유',null],['원본 비율',W/H],['1:1',1],['3:4',3/4],['4:3',4/3],['16:9',16/9]];
    let ratio=aspect||null;
    const w=document.createElement('div'); w.className='crop-back';
    w.innerHTML=`<div class="crop" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="crop-h"><b>${esc(title)}</b><span style="color:#8A8A8A">원본 ${W} × ${H}px</span></div>
      ${spec?`<div class="crop-spec">${esc(specText(aspect,spec))}${views.length?`<br><span class="crop-leg">점선 안쪽이 실제로 보이는 영역입니다${views.length>1?' ('+views.map(v=>esc(v.l)).join(' · ')+')':''}.</span>`:''}</div>`:''}
      <div class="crop-stage"><img alt="" draggable="false"><div class="crop-box" tabindex="0" aria-label="자르기 영역">${views.map((v,i)=>`<b class="crop-view" data-v="${i}"><em style="top:${i*17}px">${esc(v.l)}</em></b>`).join('')}<i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div></div>
      <div class="crop-r"><span>비율:</span>${ratios.map(([l,r],i)=>`<button type="button" data-r="${i}" aria-pressed="${r===ratio&&(i===0||!aspect||l==='칸 비율')?'true':'false'}">${l}</button>`).join('')}</div>
      <div class="crop-r"><span>배경:</span><button type="button" data-bg="none" aria-pressed="true">투명 유지</button><button type="button" data-bg="fill" aria-pressed="false">색 채우기</button><input type="color" data-bgc value="#F4F4F1" aria-label="배경 색" style="width:34px;height:22px;padding:0;border:1px solid #C6C6C6"></div>
      <div class="crop-f"><span class="crop-size"></span><span style="flex:1"></span><button type="button" class="lk" data-all>전체 선택</button><button type="button" class="btn ghost" data-c>취소</button><button type="button" class="btn" data-ok>적용</button></div></div>`;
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
    const draw=()=>{ bx.style.left=r.x+'px'; bx.style.top=r.y+'px'; bx.style.width=r.w+'px'; bx.style.height=r.h+'px'; const cw=Math.round(r.w/s), ch=Math.round(r.h/s), k=Math.min(1,max/Math.max(cw,ch)), ow=Math.round(cw*k), oh=Math.round(ch*k), rc=spec&&spec.rec, lg=spec&&spec.long;
      const small = rc ? (ow<rc[0]*.97 && oh<rc[1]*.97) : lg ? Math.max(ow,oh)<lg*.97 : false;
      sz.innerHTML=`선택 영역 ${cw} × ${ch}px${k<1?` (저장 시 ${ow} × ${oh}px)`:''}${small?' <b style="color:#B4442E">권장 크기보다 작아 흐리게 보일 수 있습니다</b>':''}`;
      views.forEach((v,i)=>{ const el=bx.querySelector(`[data-v="${i}"]`), R=r.w/r.h; let vw=r.w, vh=r.h, x=0, y=0;
        if(v.r<R){ vw=r.h*v.r; x=(r.w-vw)*(v.px??.5); } else { vh=r.w/v.r; y=(r.h-vh)*(v.py??.5); }
        Object.assign(el.style,{left:x+'px',top:y+'px',width:vw+'px',height:vh+'px',borderRadius:v.round?(v.round*vw)+'px':''}); }); };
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
const pageSpecOf = (es, key, i) => { if(key==='image') return photoSpec(es, i); const lay=pageLayout(es,key), r=IMG_RATIO[lay]||null;
  return {aspect:r, spec:{views:r?[{l:'페이지 사진 칸',r}]:[], rec:recFor(r, lay==='L3'?800:lay==='L4'?400:500)}}; };
function editRecord(p){
  let saved=clone(p.data); const W={d:clone(p.data)}; p._dpv=W.d;
  const keysOf = () => { const d=W.d; if(!Array.isArray(d.pages)) d.pages=pageKeys(d); d.pageLabels=d.pageLabels||{}; return d.pages; };
  keysOf();
  let sel = secList(W.d)[recSec]?.[0] || keysOf()[0], adding=false, newName='', newLay='L1';
  let rt=0; const live=()=>{ cancelAnimationFrame(rt); rt=requestAnimationFrame(()=>{ p._dpv=W.d; drawFile(p); requestAnimationFrame(markCut); }); };
  /* 데스크톱 종이에서 아래로 넘쳐 스크롤해야 보이는 줄, 레이아웃이 표시하지 않는 줄을 편집 창에 표시 */
  const markCut = () => { const box=document.querySelector('.ed .rw')?.closest('.ed')||document; const rws=$$('.rw[data-ri]',box); if(!rws.length) return;
    const body=$$('article[data-img=rec-sheet] .sh-body').find(x=>x.offsetParent && getComputedStyle(x).overflowY==='auto');
    const bb=body?.getBoundingClientRect(), shown=new Set(), cut=new Set();
    if(body) $$('[data-ri]',body).forEach(el=>{ const i=+el.dataset.ri; shown.add(i); if(el.getBoundingClientRect().bottom > bb.top + body.clientHeight + 1) cut.add(i); });
    const first = cut.size ? Math.min(...cut) : -1;
    rws.forEach(rw=>{ const i=+rw.dataset.ri; rw.classList.toggle('cut', cut.has(i)); rw.classList.toggle('nosee', !!body && !shown.has(i));
      const mk=rw.previousElementSibling?.classList.contains('rw-cut') ? rw.previousElementSibling : null; if(mk && i!==first) mk.remove(); if(i===first && !mk) rw.insertAdjacentHTML('beforebegin','<p class="rw-cut">여기부터는 종이 안에서 스크롤해야 보입니다</p>'); }); };
  const go = key => { sel=key; const i=secList(W.d).findIndex(s=>s[0]===key); if(i>=0) recSec=i; };
  const sec = key => { const d=W.d; d.sections=d.sections||{}; const s=d.sections[key]=d.sections[key]||{}; s.rows=s.rows||[]; return s; };
  const imgsOf = key => { if(key==='image'){ W.d.images=W.d.images||[]; return W.d.images; } const s=sec(key); s.imgs=s.imgs||[]; return s.imgs; };
  const form = () => { const d=W.d; d.style=d.style||{}; d.style.form=d.style.form||{}; d.style.form.pages=d.style.form.pages||{}; return d.style.form; };
  const esN = () => ({...p, _preview:undefined, data:W.d});
  const nameOfK = k => SEC_BASE[k] ? SEC_BASE[k].label : (String(W.d.pageLabels?.[k]||'').trim().toUpperCase()||'UNTITLED');
  const filled = k => k==='image' ? (W.d.images||[]).length>0 : ((secData(W.d,k).rows||[]).length>0 || !!secData(W.d,k).stamp || !!secData(W.d,k).text);
  const LINK_HELP = '<span style="color:#8A8A8A">링크 [표시할 글자](https://주소), 검은 가림 ||글자||</span>';
  const rowsEd = (key, lay) => { const rows=sec(key).rows, types=ROW_TYPES.filter(t=>t[0]!=='c'||lay==='L7');
    const kl = lay==='L6' ? '날짜' : '항목 이름';
    return `<p class="help">${lay==='L6'?'제목 줄은 날짜 묶음의 이름으로 표시됩니다.':lay==='L7'?'제목 줄 아래에 체크 줄을 넣어 묶습니다. 항목 줄과 가림 줄은 아래 표에 표시됩니다.':lay==='L9'?'한 줄은 6칸입니다. 제목 줄은 한 줄 전체를 차지합니다.':'제목 줄은 검은 띠로, 가림 줄은 검게 가린 칸으로 표시됩니다.'} ${LINK_HELP}</p>
    ${rows.map((r,i)=>`<div class="rw" data-ri="${i}"><div class="rw-h"><span class="rw-n">${pad(i+1)}</span><select data-r="${i}" data-f="t" aria-label="종류">${types.map(([v,n])=>`<option value="${v}" ${r.t===v?'selected':''}>${n}</option>`).join('')}</select>
        ${LI(r.k,`data-r="${i}" data-f="k" aria-label="${kl}" class="rw-k"`)}
        ${lay==='L6'&&r.t!=='h'?`<input type="text" class="rw-by" data-r="${i}" data-f="by" value="${esc(r.by||'')}" placeholder="이니셜" aria-label="이니셜 (BY)">`:''}
        ${lay==='L9'&&r.t!=='h'?`<select class="rw-span" data-r="${i}" data-f="span" aria-label="칸 너비">${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${(+r.span||2)===n?'selected':''}>${n}칸</option>`).join('')}</select>`:''}
        ${r.t==='c'?`<label class="rw-on"><input type="checkbox" data-r="${i}" data-f="on" ${r.on?'checked':''}> 체크</label>`:''}
        <span class="tools"><button data-m="${i}" data-d="-1" aria-label="Up">↑</button><button data-m="${i}" data-d="1" aria-label="Down">↓</button><button data-del="${i}" aria-label="Remove">✕</button></span></div>
      ${gloss(r.k)?`<small class="rw-g">${esc(gloss(r.k))}</small>`:''}
      ${r.t==='r'?LT(r.v,`data-r="${i}" data-f="v" aria-label="값" class="rw-v"`,1):''}</div>`).join('')}
    <button class="lk" data-addrow>+ 줄 추가</button>${lay==='L7'?' &nbsp; <button class="lk" data-addrow="c">+ 체크 줄</button>':''}`; };
  const imgList = key => { const ims=imgsOf(key);
    return `<p class="help">손글씨 메모와 날짜는 첫 번째 사진에만 표시됩니다. 최대 ${MAX_IMAGES}장.</p>${photoSpecHelp(effStyle(esN()))}
    ${ims.map((im,i)=>`<div class="item"><div class="item-h"><b>${pad(i+1)}</b><span class="tools"><button data-imv="${i}" data-d="-1" aria-label="Up">↑</button><button data-imv="${i}" data-d="1" aria-label="Down">↓</button><button data-idel="${i}" aria-label="Remove">✕</button></span></div>
      <div class="slot" style="border:0"><span class="thumb" style="background-image:url('${esc(safeSrc(im.th||im.src))}')"></span><div><label>설명</label>${LI(im.cap,`data-im="${i}" data-f="cap"`)}</div><span style="display:flex;flex-direction:column;gap:4px"><button class="lk" data-iup="${i}">바꾸기</button><button class="lk" data-irc="${i}">다시 자르기</button></span></div>
      ${i===0?`<div class="r2"><div><label>손글씨 메모</label>${LI(im.note,'data-im="0" data-f="note"')}</div><div><label>날짜</label><input type="text" data-im="0" data-f="date" data-plain value="${esc(L(im.date))}"></div></div>`:''}</div>`).join('')}
    ${ims.length<MAX_IMAGES?'<button class="lk" data-iup="-1">+ 이미지 추가</button>':''}`; };
  const imgSlots = (key, lay) => { const n=LAYOUT_IMGS[lay], ims=imgsOf(key);
    return `<p class="help">사진 ${n}장</p><p class="help spec">${esc(specOf(pageSpecOf(effStyle(esN()),key,0)))}</p><div class="mini-slots">${Array.from({length:n},(_,i)=>{ const im=ims[i], src=im&&safeSrc(im.th||im.src);
      return `<div class="mini-slot"><span class="thumb" style="${src?`background-image:url('${esc(src)}')`:''}"></span><span style="font-size:10.5px;color:#8A8A8A">${pad(i+1)}</span>${im?LI(im.cap,`data-im="${i}" data-f="cap" aria-label="설명"`):''}
        <span class="acts"><button class="lk" data-iup="${i}">${im?'바꾸기':'올리기'}</button>${im?`<button class="lk" data-irc="${i}">다시 자르기</button><button class="lk" data-idel="${i}">지우기</button>`:''}</span></div>`; }).join('')}</div>`; };
  const stampEd = key => { const s=sec(key), src=safeSrc(s.stampImg);
    const note = key==='info' ? ' 글자 도장은 태그에도 표시됩니다.' : key==='orph' ? ' 글자 도장은 파란색으로, 첫 줄은 굵게 표시됩니다.' : '';
    return `<h5 style="margin-top:16px">도장</h5><p class="help">글자 또는 이미지로 넣습니다. 둘 다 있으면 이미지가 표시됩니다.${note}</p>
      ${LT(s.stamp||'','data-stamp',2)}
      <div class="slot"><span class="thumb" style="${src?`background-image:url('${esc(src)}')`:''}"></span><span>도장 이미지<br><span class="spec">${src?'이미지 사용 중 · ':''}${esc(specOf(STAMP_SPEC))}</span></span>
        <span style="display:flex;flex-wrap:wrap;gap:4px 10px"><button class="lk" data-stup>${src?'바꾸기':'올리기'}</button>${src?'<button class="lk" data-strc>다시 자르기</button><button class="lk" data-strm>지우기</button>':''}</span></div>`; };
  const pageBody = (key, lay) => { const s=sec(key); let h='';
    if(key==='image') h+=imgList(key); else if(LAYOUT_IMGS[lay]) h+=imgSlots(key, lay);
    if(lay==='L5') h+=`<div class="r2"><div><label>제목 줄</label><input type="text" data-tx="title" value="${esc(s.title||'')}" placeholder="CARETAKER’S CASE NOTES"></div><div></div></div>`;
    if(lay==='L5'||lay==='L8') h+=`<label>글</label>${LT(s.text,'data-tx="text" data-l',10)}<p class="help">빈 줄을 넣으면 문단이 나뉩니다. ${LINK_HELP}</p>`;
    if(lay==='L5') h+=`<div class="r2"><div><label>작성자 (ENTERED BY)</label><input type="text" data-tx="by" value="${esc(s.by||'')}"></div><div><label>날짜</label><input type="text" data-tx="date" value="${esc(s.date||'')}"></div></div>`;
    if(lay!=='IMG' && lay!=='L5') h+=rowsEd(key, lay);
    return h + stampEd(key); };
  const draw = () => { const keys=keysOf(), es=effStyle(esN()), T=tabStyle(es), hidden=[...SECTIONS.map(x=>x[0]), ...Object.keys(W.d.pageLabels)].filter(k=>!keys.includes(k));
    if(!keys.includes(sel)) sel=keys[0];
    const i=keys.indexOf(sel), lay=pageLayout(es,sel), custom=!SEC_BASE[sel];
    return `<div class="r2"><div><label>이름 (폴더에 표시)</label><input type="text" data-x="name" value="${esc(W.d.name||'')}"></div><div><label>케이스 번호</label><input type="text" data-x="caseNo" value="${esc(W.d.caseNo||'')}"></div></div>
    <div class="r2" style="margin-top:2px"><div><label>인덱스 탭 모양</label><select data-ftab>${TABSTYLES.map(([k,n,dsc])=>`<option value="${k}" ${k===T?'selected':''}>${n} — ${dsc}</option>`).join('')}</select></div><div></div></div>
    <h5 style="margin-top:16px">페이지 (${keys.length}/${MAX_PAGES})</h5>
    <div class="pchips" role="tablist">${keys.map((k,j)=>`<button type="button" role="tab" class="pchip" data-psel="${esc(k)}" aria-selected="${k===sel}"><small>${String.fromCharCode(65+j)}</small>${esc(nameOfK(k))}</button>`).join('')}${keys.length<MAX_PAGES?`<button type="button" class="pchip add" data-padd>+ 새 페이지</button>`:''}</div><p class="help" style="margin-top:4px">페이지 칸을 끌어서 순서 변경</p>
    ${adding?`<div class="pnew"><input type="text" id="pgNew" value="${esc(newName)}" placeholder="새 페이지 이름 (영어, 예: DIARY)" autocomplete="off"><select id="pgLay" aria-label="레이아웃">${LAYOUTS.map(l=>`<option value="${l[0]}" ${newLay===l[0]?'selected':''}>${l[1]}</option>`).join('')}</select><button class="lk" data-pmake>추가</button><button class="lk" data-pcancel>취소</button></div>`:''}
    ${hidden.length?`<div class="phid"><span>삭제한 페이지</span>${hidden.map(k=>`<span class="phid-i">${esc(nameOfK(k))}${filled(k)?' <em>· 내용 있음</em>':''} ${keys.length<MAX_PAGES?`<button class="lk" data-pr="${esc(k)}">복원</button>`:''} <button class="lk" data-px="${esc(k)}">${SEC_BASE[k]?'내용까지 지우기':'완전히 지우기'}</button></span>`).join('')}</div>`:''}
    <div class="ppage">
      <div class="ppage-h"><b>${String.fromCharCode(65+i)} · ${esc(nameOfK(sel))}</b>
        <span class="tools"><button data-pm="-1" aria-label="이전 페이지" title="이전 페이지" ${i<1?'disabled':''}>←</button><button data-pm="1" aria-label="다음 페이지" title="다음 페이지" ${i>=keys.length-1?'disabled':''}>→</button></span></div>
      <div class="r2">${custom?`<div><label>페이지 이름 (영어, 탭과 제목에 표시)</label><input type="text" data-pl value="${esc(W.d.pageLabels[sel]||'')}"></div>`:''}
        <div><label>레이아웃</label><select data-flay>${(sel==='image'?[['IMG','사진 4칸 (기본)']]:[]).concat(LAYOUTS.map(l=>[l[0],l[1]])).map(([v,n])=>`<option value="${v}" ${lay===v?'selected':''}>${n}</option>`).join('')}</select></div>${custom?'':'<div></div>'}</div>
      <p class="help" style="margin-top:6px">${lay==='IMG'?'첨부 사진과 낱장 사진이 들어가는 페이지입니다.':esc((LAYOUTS.find(x=>x[0]===lay)||[])[2]||'')}. 레이아웃을 바꿔도 입력한 내용은 유지됩니다.</p>
      ${pageBody(sel, lay)}
      ${keys.length>1?'<p style="margin-top:18px;text-align:right"><button class="lk" data-ph>이 페이지 삭제</button></p><p class="help" style="text-align:right">삭제한 페이지는 위 \'삭제한 페이지\'로 옮겨지며, 그곳에서 복원하거나 완전히 삭제할 수 있습니다.</p>':''}
    </div>`; };
  panel({title:'기록 수정', sub:esc(nameOf(p)), draw, langs:true, wide:true,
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
      chipDrag(b, '[data-psel]', x=>x.dataset.psel, (a,c)=>{ const keys=keysOf(), ia=keys.indexOf(a), ic=keys.indexOf(c); if(ia<0||ic<0) return; keys.splice(ia,1); keys.splice(ic,0,a); go(a); re(); });
      $('[data-padd]',b)?.addEventListener('click',()=>{ adding=true; P.redraw(); $('#pgNew',b)?.focus(); });
      $('[data-pcancel]',b)?.addEventListener('click',()=>{ adding=false; newName=''; P.redraw(); });
      const make = () => { const nm=newName.trim(), keys=keysOf(); if(!nm){ P.msg('페이지 이름을 입력하세요.'); return; } if(keys.length>=MAX_PAGES) return;
        let k; do { k='p'+Math.random().toString(36).slice(2,8); } while(W.d.pageLabels[k]!==undefined||SEC_BASE[k]);
        W.d.pageLabels[k]=nm; keys.push(k); form().pages[k]=newLay; adding=false; newName=''; P.msg(''); go(k); re(); };
      $('[data-pmake]',b)?.addEventListener('click',make);
      $('#pgNew',b)?.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); make(); } });
      $$('[data-pr]',b).forEach(x=>x.onclick=()=>{ const keys=keysOf(); if(keys.length<MAX_PAGES){ keys.push(x.dataset.pr); go(x.dataset.pr); } re(); });
      $$('[data-px]',b).forEach(x=>x.onclick=()=>{ if(!twoClick(x,'한 번 더 누르면 완전히 삭제')) return; delete W.d.pageLabels[x.dataset.px]; if(W.d.sections) delete W.d.sections[x.dataset.px]; re(); });
      $$('[data-pm]',b).forEach(x=>x.onclick=()=>{ const keys=keysOf(), i=keys.indexOf(sel), j=i+(+x.dataset.pm); if(j<0||j>=keys.length) return; go(keys[j]); re(); });
      $('[data-ph]',b)?.addEventListener('click',e=>{ if(!twoClick(e.currentTarget,'한 번 더 누르면 삭제')) return; const keys=keysOf(); if(keys.length<2) return; const i=keys.indexOf(sel); keys.splice(i,1); go(keys[Math.max(0,i-1)]); re(); });
      $$('[data-addrow]',b).forEach(x=>x.onclick=()=>{ sec(sel).rows.push(x.dataset.addrow==='c'?{t:'c',k:'',on:false}:R('','')); re(); });
      $$('[data-m]',b).forEach(x=>x.onclick=()=>{ const rows=sec(sel).rows, i=+x.dataset.m, j=i+(+x.dataset.d); if(j<0||j>=rows.length) return; [rows[i],rows[j]]=[rows[j],rows[i]]; re(); });
      $$('[data-del]',b).forEach(x=>x.onclick=()=>{ sec(sel).rows.splice(+x.dataset.del,1); re(); });
      $$('[data-imv]',b).forEach(x=>x.onclick=()=>{ const ims=imgsOf(sel), i=+x.dataset.imv, j=i+(+x.dataset.d); if(j<0||j>=ims.length) return; [ims[i],ims[j]]=[ims[j],ims[i]]; if(sel==='image') W.d.thumb=thumbOf(W.d); re(); });
      $$('[data-idel]',b).forEach(x=>x.onclick=()=>{ const ims=imgsOf(sel); ims.splice(+x.dataset.idel,1); if(sel==='image') W.d.thumb=thumbOf(W.d); re(); });
      const pageSpec = (key,i) => pageSpecOf(effStyle(esN()), key, i);
      $$('[data-iup]',b).forEach(x=>x.onclick=async()=>{ const key=sel, i=+x.dataset.iup, ims=imgsOf(key);
        try { P.msg(''); const g=await getImage({...pageSpec(key, i<0?ims.length:i), thumb:true}); if(!g) return;
          if(i<0||!ims[i]) ims[i<0?ims.length:i]={src:g.src, th:g.th, cap:'', note:'', date:''}; else Object.assign(ims[i],{src:g.src, th:g.th});
          for(let q=0;q<ims.length;q++) if(!ims[q]) ims[q]={src:'',cap:''};
          if(key==='image') W.d.thumb=thumbOf(W.d); re(); } catch(e){ P.msg(e.message); } });
      $$('[data-irc]',b).forEach(x=>x.onclick=async()=>{ const key=sel, im=imgsOf(key)[+x.dataset.irc]; if(!im) return;
        try { const g=await recropImage(im.src,{...pageSpec(key, +x.dataset.irc), thumb:true}); if(!g) return; Object.assign(im,{src:g.src, th:g.th}); if(key==='image') W.d.thumb=thumbOf(W.d); re(); } catch(e){ P.msg(e.message); } });
      $('[data-stup]',b)?.addEventListener('click',async()=>{ try { const g=await getImage({title:'도장 이미지', ...STAMP_SPEC}); if(!g) return; sec(sel).stampImg=g.src; re(); } catch(e){ P.msg(e.message); } });
      $('[data-strc]',b)?.addEventListener('click',async()=>{ try { const g=await recropImage(sec(sel).stampImg,{title:'도장 이미지 다시 자르기', ...STAMP_SPEC}); if(!g) return; sec(sel).stampImg=g.src; re(); } catch(e){ P.msg(e.message); } });
      $('[data-strm]',b)?.addEventListener('click',()=>{ delete sec(sel).stampImg; re(); });
    },
    onSave:async()=>{ const nd=clone(W.d); if(!(nd.pages||[]).length) fail('페이지는 하나 이상 있어야 합니다.');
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
  const draw=()=>`${extra?`<h5>폴더 표시 정보</h5><div class="r2"><div><label>이름</label><input type="text" data-x="name" value="${esc(extra.name)}"></div><div><label>케이스 번호</label><input type="text" data-x="caseNo" value="${esc(extra.caseNo)}"></div></div>`:''}
    <h5>${esc(SC[2])}</h5><p class="help">제목 줄은 검은 띠로, 가림 줄은 검게 가린 칸으로 표시됩니다. 항목 이름 아래 회색 글씨는 설명입니다.<br>값에 ||글자||를 쓰면 검게 가려지고, [ 로 시작하면 회색 빈칸으로 표시됩니다.</p>
    ${sd.rows.map((r,i)=>`<div class="rowed"><select data-r="${i}" data-f="t"><option value="r" ${r.t==='r'?'selected':''}>항목</option><option value="h" ${r.t==='h'?'selected':''}>제목 줄</option><option value="b" ${r.t==='b'?'selected':''}>가림</option></select>
      <span class="kcell">${LI(r.k,`data-r="${i}" data-f="k" aria-label="항목 이름"`)}${gloss(r.k)?`<small>${esc(gloss(r.k))}</small>`:''}</span>${r.t!=='r'?'<textarea disabled placeholder="—" aria-label="값"></textarea>':LT(r.v,`data-r="${i}" data-f="v" aria-label="값"`,1)}
      <span class="tools"><button data-m="${i}" data-d="-1" aria-label="Up">↑</button><button data-m="${i}" data-d="1" aria-label="Down">↓</button><button data-del="${i}" aria-label="Remove">✕</button></span></div>`).join('')}
    <button class="lk" data-add>+ 줄 추가</button>
    ${STAMPED[key]?`<h5>도장</h5><p class="help">${K(STAMPED[key])}. 비워 두면 표시되지 않습니다.</p>${LT(sd.stamp||'','data-stamp',3)}`:''}`;
  panel({title:K(SC[1])+' 수정', sub:esc(nameOf(p)), draw, langs:true,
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
/* 책상에서 바로 바꾸기: replace = 첫 번째 사진(첨부 A), print = 두 번째 사진(낱장 사진) */
async function quickImage(p, mode){
  const idx = mode==='print' ? 1 : 0;
  try { const g=await getImage({...photoSpec(effStyle(p), idx), title: idx ? '낱장 사진' : '첨부 A 사진', thumb:true}); if(!g) return;
    const nd=clone(p.data); nd.images=nd.images||[];
    if(nd.images[idx]) Object.assign(nd.images[idx],{src:g.src, th:g.th});
    else { while(nd.images.length<idx) nd.images.push({src:'', cap:''}); nd.images[idx]={src:g.src, th:g.th, cap:idx?'':'ON ADMISSION', note:'', date:''}; }
    nd.thumb=thumbOf(nd); const old=p.data; p.data=nd; try { await savePc(p); } catch(e){ p.data=old; throw e; }
    toast('저장했습니다.'); drawFile(p);
  } catch(err){ console.error(err); toast(err.message||'이미지를 올리지 못했습니다.'); }
}
/* 테이프(서사): 제목 · 날짜 · 매체 · 도장 · 색 · 녹취 내용 + 테이프마다 라벨 색 · 글꼴 · 디자인 이미지 · 스티커 */
const fontSelect = (attrs, cur, none='(기본)') => `<select ${attrs}><option value="">${none}</option>${Object.keys(FONTS).map(f=>`<option ${f===cur?'selected':''}>${f}</option>`).join('')}</select>`;
const MAX_TAPES = 24;
function editTapes(p){
  let saved=clone(p.data.tapes||[]); const tapes=clone(saved); let open=tapeSel;
  let rt=0; const live=()=>{ cancelAnimationFrame(rt); rt=requestAnimationFrame(()=>{ p.data.tapes=clone(tapes); if(open>=0) tapeSel=open; drawTapes(p); }); };
  const lines = t => (t.lines||[]).map(l=>(l.time?l.time+' ':'')+LGet(l.text,EDL)).join('\n');
  const draw=()=>`<p class="help">녹취 내용은 한 줄에 하나씩 "00:00 내용" 형식으로 입력합니다. ||글자||는 검게 가려집니다.</p>
    ${tapes.map((t,i)=>`<div class="item"><div class="item-h"><button class="lk" data-o="${i}" style="text-decoration:none;color:#161616"><b>${pad(i+1)}</b> ${esc(L(t.title)||'Untitled')} <span style="color:#8A8A8A">${esc(K(MEDIA[t.medium]?.[0]||''))}</span></button><span class="tools"><button data-m="${i}" data-d="-1" aria-label="Up">↑</button><button data-m="${i}" data-d="1" aria-label="Down">↓</button><button data-del="${i}" aria-label="Remove">✕</button></span></div>
      ${open===i?`<div class="r2"><div><label>제목</label>${LI(t.title,`data-i="${i}" data-f="title" data-l`)}</div><div><label>날짜</label><input type="text" data-i="${i}" data-f="date" value="${esc(L(t.date))}"></div></div>
      <div class="r2"><div><label>매체</label><select data-i="${i}" data-f="medium">${Object.entries(MEDIA).map(([k,v])=>`<option value="${k}" ${t.medium===k?'selected':''}>${K(v[0])}</option>`).join('')}</select></div><div><label>도장</label>${LI(t.stamp,`data-i="${i}" data-f="stamp" data-l`)}</div></div>
      <label>몸체 색</label><div class="sw">${['#1E1E1E','#E9E9E6','#2B2D31','#8E8E8C','#D9D9D6'].map(c=>`<button type="button" data-bc="${i}" data-k="body" data-c="${c}" class="${c===tapeBody(t,i)?'on':''}" style="background:${c}" aria-label="${c}"></button>`).join('')}<input type="color" data-i="${i}" data-f="body" value="${tapeBody(t,i)}" aria-label="Custom colour"></div>
      <div class="r2"><div><label>라벨 색</label><span style="display:flex;gap:8px;align-items:center"><input type="color" data-i="${i}" data-f="lc" value="${safeColor(t.lc)||'#F4F4F2'}">${t.lc?`<button class="lk" data-clr="${i}" data-k="lc">되돌리기</button>`:''}</span></div><div><label>제목 글꼴</label>${fontSelect(`data-i="${i}" data-f="font"`, t.font)}</div></div>
      <label>테이프 이미지</label><div class="slot" style="border:0"><span class="thumb" style="${safeSrc(t.img)?`background-image:url('${esc(t.img)}')`:''}"></span><span class="spec">${t.img?'이미지 사용 중':'기본 모양'}<br>${esc(specOf(tapeSpec(t.medium)))}</span><span style="display:flex;gap:10px"><button class="lk" data-timg="${i}">${t.img?'바꾸기':'올리기'}</button>${t.img?`<button class="lk" data-clr="${i}" data-k="img">지우기</button>`:''}</span></div>
      <label>테이프 위 스티커</label>${stkEditor(t.stk, `data-ts="${i}"`)}
      <label>녹취 내용</label><textarea data-tr="${i}" rows="7" placeholder="${esc((t.lines||[]).map(l=>(l.time?l.time+' ':'')+LOther(l.text,EDL)).join('\n'))}">${esc(lines(t))}</textarea>`:''}</div>`).join('')}
    ${tapes.length<MAX_TAPES?'<button class="lk" data-add>+ 녹음 추가</button>':''}`;
  panel({title:'녹음 수정', sub:esc(nameOf(p)), draw:()=>{ live(); return draw(); }, langs:true,
    bind:(b,P)=>{
      b.oninput=b.onchange=e=>{ const t=e.target;
        if(t.dataset.i!==undefined){ const tp=tapes[+t.dataset.i], f=t.dataset.f; tp[f]= t.dataset.l!==undefined ? LSet(tp[f],EDL,t.value) : t.value; if(f==='medium'||f==='font') P.redraw(); }
        else if(t.dataset.tr!==undefined){ const tp=tapes[+t.dataset.tr], old=tp.lines||[];
          tp.lines=t.value.split('\n').filter(l=>l.trim()).map((l,j)=>{ const m=l.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.*)$/); const time=m?m[1]:'', text=m?m[2]:l; return {time, text:LSet(old[j]?.text??'',EDL,text)}; }); }
        else if(t.dataset.ts!==undefined) stkInput(tapes[+t.dataset.ts], t); live(); };
      $$('[data-o]',b).forEach(x=>x.onclick=()=>{ open=open===+x.dataset.o?-1:+x.dataset.o; live(); P.redraw(); });
      $$('[data-bc]',b).forEach(x=>x.onclick=()=>{ tapes[+x.dataset.bc].body=x.dataset.c; P.redraw(); });
      $$('[data-clr]',b).forEach(x=>x.onclick=()=>{ delete tapes[+x.dataset.clr][x.dataset.k]; P.redraw(); });
      $$('[data-timg]',b).forEach(x=>x.onclick=async()=>{ try { const g=await getImage({title:'테이프 디자인', max:1200, ...tapeSpec(tapes[+x.dataset.timg].medium)}); if(g){ tapes[+x.dataset.timg].img=g.src; P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-ts-up]',b).forEach(x=>x.onclick=async()=>{ const tp=tapes[+x.closest('[data-tsw]').dataset.tsw]; try { const g=await getImage({title:'스티커', max:800, limit:Math.min(IMG_LIMIT,300*1024), ...STK_SPEC}); if(g){ tp.stk={src:g.src,x:70,y:30,w:30,r:0}; P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-ts-rm]',b).forEach(x=>x.onclick=()=>{ delete tapes[+x.closest('[data-tsw]').dataset.tsw].stk; P.redraw(); });
      $$('[data-m]',b).forEach(x=>x.onclick=()=>{ const i=+x.dataset.m, j=i+(+x.dataset.d); if(j<0||j>=tapes.length) return; [tapes[i],tapes[j]]=[tapes[j],tapes[i]]; open=j; P.redraw(); });
      $$('[data-del]',b).forEach(x=>x.onclick=()=>{ if(!twoClick(x,'?')) return; tapes.splice(+x.dataset.del,1); open=-1; P.redraw(); });
      $('[data-add]',b)?.addEventListener('click',()=>{ tapes.push({title:'Untitled', date:'[DATE]', medium:'cas', stamp:'', body:'', lines:[{time:'00:00',text:'[not yet recorded]'}]}); open=tapes.length-1; P.redraw(); });
    },
    onSave:async()=>{ const nd=clone(p.data); nd.tapes=clone(tapes); await api.savePc(p.id, auth.pw, nd); sweepLater(); p.data=nd; saved=clone(tapes); if(open>=0) tapeSel=open; drawTapes(p); },
    onRevert:()=>{ tapes.splice(0, tapes.length, ...clone(saved)); open=Math.min(open, tapes.length-1); live(); },
    snap:()=>({t:tapes, o:open}), restore:v=>{ tapes.splice(0, tapes.length, ...v.t); open=Math.min(v.o, tapes.length-1); live(); },
    onCancel:()=>{ p.data.tapes=clone(saved); drawTapes(p); }});
}
/* 테이프 · 카세트 위 스티커 하나 (위치 · 크기는 %) */
function stkEditor(s, attr){
  const key=attr.match(/"(\d+|cas)"/)?.[1]??'';
  if(!s||!safeSrc(s.src)) return `<div data-tsw="${key}"><button class="lk" data-ts-up>+ 스티커 추가</button> <span class="spec">${esc(specOf(STK_SPEC))}</span></div>`;
  const sl=(f,l,min,max,v)=>`<div class="var"><span>${l}</span><input type="range" ${attr} data-sf="${f}" min="${min}" max="${max}" step="1" value="${v}"><span style="width:34px;text-align:right">${v}</span></div>`;
  return `<div data-tsw="${key}"><div class="slot" style="border:0"><span class="thumb" style="background-image:url('${esc(s.src)}')"></span><span></span><span style="display:flex;gap:10px"><button class="lk" data-ts-up>바꾸기</button><button class="lk" data-ts-rm>지우기</button></span></div>
    ${sl('x','가로 위치 (%)',-10,110,num(s.x,60,-20,120))}${sl('y','세로 위치 (%)',-10,110,num(s.y,20,-20,120))}${sl('w','크기 (%)',4,120,num(s.w,30,4,120))}${sl('r','회전 (°)',-180,180,num(s.r,0,-180,180))}</div>`;
}
const stkInput = (holder, t) => { if(!holder.stk) return; holder.stk[t.dataset.sf]=+t.value; if(t.nextElementSibling) t.nextElementSibling.textContent=t.value; };

/* ================= 8-3) 꾸미기 (자기 고아) =================
   고치는 동안 p._preview 에 작업본을 두고 화면에 바로 보여 줌. 저장하면 고아 기록(또는 연동된 부분은 등록자 데이터)에 씀 */
const LOOK_COLOURS = [['folder','폴더'],['index','인덱스 탭'],['index2','인덱스 탭 두 번째 묶음'],['index3','인덱스 탭 세 번째 묶음'],['label','폴더 탭 라벨'],['paper','기록지, 녹취록 종이'],['attach','첨부용 종이'],['card','색인 카드'],['under1','뒤 종이 1'],['under2','뒤 종이 2'],['tag','태그'],['accent','도장 (빨간색)'],['stamp2','도장 (파란색, 고아원)'],['ink','손글씨 색']];
const LOOK_DEF = {folder:'#B5B8B6',index:'#D5DADF',index2:'#D2DCD3',index3:'#DED3DC',label:'#F6F6F4',paper:'#F4F4F1',attach:'#F2F2EF',card:'#FAFAF8',under1:'#E4E4E1',under2:'#DCE2E8',tag:'#E8E8E5',accent:'#8E2A20',stamp2:'#2B3E8C',ink:'#1C1C1C'};
const LOOK_FONTS = [['fType','f-type','기재 내용'],['fHand','f-hand','손글씨'],['fNarrow','f-narrow','제목, 라벨'],['fForm','f-form','양식']];
let custTab = 'file', custEl = 'print2';
const LAYER_NAMES = {attach:'첨부용 종이', print2:'두 번째 사진', tag:'태그', card:'색인 카드', cassette:'카세트'};
/* 파일 페이지 요소: mv=옮길 수 있는 물건 키, img=교체 이미지, col=색, fe=글꼴 적용 대상(data-img) */
const EL_LIST = [['print2','두 번째 사진'],['index','인덱스 탭'],['tag','태그'],['card','색인 카드'],['cassette','카세트'],['attach','첨부용 종이'],['sheet','기록지'],['under','뒤 종이'],['clip','바인더 클립']];
const ELS = {
  print2:{mv:'print2', img:['rec-print2'], fe:'rec-print2'},
  index:{img:['rec-index'], col:['index','index2','index3'], fe:'rec-index'},
  tag:{mv:'tag', img:['rec-tag'], col:['tag'], fe:'rec-tag'},
  card:{mv:'card', img:['rec-card'], col:['card'], fe:'rec-card'},
  cassette:{mv:'cassette'},
  attach:{mv:'attach', img:['rec-attach','rec-print','rec-paperclip'], col:['attach'], fe:'rec-attach'},
  sheet:{img:['rec-sheet'], col:['paper'], fe:'rec-sheet'},
  under:{img:['rec-under1','rec-under2'], col:['under1','under2']},
  clip:{mv:'clip', img:['rec-clip']}
};
const FE_NAMES = {'f-type':'기재 내용','f-hand':'손글씨','f-narrow':'제목, 라벨','f-form':'양식','f-mono':'본문'};
/* 요소 안 글자에 실제로 쓰인 글꼴 역할만 고름 (버튼 제외) */
const feRoles = key => { const el=document.querySelector(`[data-img="${key}"]`); if(!el) return [];
  const keep=el.style.cssText; FE_ROLES.forEach(r=>el.style.removeProperty('--'+r)); /* 이 요소에 지정한 글꼴을 잠시 빼고 원래 역할을 찾음 */
  const cs=getComputedStyle(el), roleOf={}; FE_ROLES.forEach(r=>roleOf[r]=firstFam(cs.getPropertyValue('--'+r)));
  const used=new Set(), walk=n=>{ for(const c of n.childNodes){ if(c.nodeType===3 && c.textContent.trim()){ const f=firstFam(getComputedStyle(n).fontFamily); FE_ROLES.forEach(r=>{ if(roleOf[r] && roleOf[r]===f) used.add(r); }); } else if(c.nodeType===1 && !c.matches('button,.mk')) walk(c); } };
  walk(el); el.style.cssText=keep; return FE_ROLES.filter(r=>used.has(r)); };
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
  const tabs = () => `<div class="tabs">${[['folder','폴더'],['file','파일 페이지'],['look','서류 색·글꼴'],['deco','장식'],['layer','레이어'],['peek','빼꼼'],['tpl','템플릿, 연동']].map(([k,l])=>`<button class="${k===custTab?'on':''}" data-tab="${k}">${l}</button>`).join('')}</div>`;
  const colRow = ([k,l]) => { const v=safeColor(look()[k]); return `<div class="var${v?' set':''}"><span>${l}</span><input type="color" data-lc="${k}" value="${v||LOOK_DEF[k]}">${v?`<button class="lk" data-lr="${k}">되돌리기</button>`:'<span class="lk" style="text-decoration:none;color:#B0B0B0">—</span>'}</div>`; };
  const imgSlot = (k,label) => { const src=safeSrc(work.images[k]); return `<div class="slot"><span class="thumb" style="${src?`background-image:url('${esc(src)}')`:''}"></span><span>${esc(K(label))}<br><span style="color:#8A8A8A;font-size:10.5px">${src?'이미지 사용 중':IMG(k)?'관리자 지정 이미지':'기본 모양'}</span><br><span style="color:#8A8A8A;font-size:10px" data-hint="${esc(k)}"></span></span><span style="display:flex;flex-wrap:wrap;gap:4px 10px"><button class="lk" data-up="${k}">${src?'바꾸기':'올리기'}</button>${src?`<button class="lk" data-rc="${k}">다시 자르기</button><button class="lk" data-rm="${k}">지우기</button>`:''}</span></div>`; };
  const linked = g => links[g] ? '<p class="help" style="color:#161616">↔ 연동 중: 연동된 다른 캐릭터에도 함께 적용됩니다.</p>' : '';
  const IDX_BLOCK = () => { const L=lay(); return `<h5>인덱스 탭 크기, 위치</h5><p class="help">가로 위치 값이 클수록 탭이 오른쪽으로 나옵니다. 바꾸지 않은 값은 관리자 기본값을 따릅니다. 오른쪽 숫자를 누르면 값을 직접 입력할 수 있습니다.</p>
      ${IDX_SZ.map(([k,l,,lo,hi,st])=>{ const v=idxSize(work)[k], set=(L.tabSize||{})[k]!==undefined; return `<div class="var${set?' set':''}"><span>${l}</span><input type="range" data-tsz="${k}" min="${lo}" max="${hi}" step="${st}" value="${v}"><span>${v}</span></div>`; }).join('')}
      <div style="display:flex;gap:14px;margin:6px 0 6px"><button class="lk" data-tbmix>↻ 무작위 배치</button>${Object.keys(L.tabs||{}).length||Object.keys(L.tabSize||{}).length?'<button class="lk" data-tbreset>모두 초기화</button>':''}</div>
      ${secList(p.data).map((x,k)=>{ const a=tabAdj(work,k), set=!!(L.tabs||{})[k]; return `<div class="item"><div class="item-h"><span>${pad(k+1)} ${esc(x[1])}</span>${set?`<button class="lk" data-tbr="${k}">되돌리기</button>`:''}</div>
        <div class="var"><span>기울기</span><input type="range" data-tabr="${k}" min="-15" max="15" step=".5" value="${a.r}"><span>${a.r}°</span></div>
        <div class="var"><span>가로 위치</span><input type="range" data-tabx="${k}" min="-20" max="60" step="1" value="${a.x}"><span>${a.x}</span></div></div>`; }).join('')}`; };
  const linkNote = gs => { const on=gs.filter(g=>links[g]); return on.length ? '<p class="help" style="color:#161616">↔ 연동 중인 설정이 있습니다. 연동된 설정은 다른 캐릭터에도 함께 적용됩니다.</p>' : ''; };
  const colBlock = ks => { const rows=LOOK_COLOURS.filter(c=>ks.includes(c[0])); return rows.length ? `<h5>색</h5>${rows.map(colRow).join('')}` : ''; };
  const imgBlock = (ks, title='이미지 교체') => { const it=ks.map(k=>IMGS.find(x=>x[0]===k)).filter(Boolean); if(!it.length) return '';
    return `<h5>${title}</h5><p class="help">올린 이미지가 이 요소를 대체합니다.${it.some(x=>x[3])?' 지정한 색이 이미지에 곱하기로 입혀집니다.':''}</p>${it.map(x=>imgSlot(x[0],x[2])).join('')}`; };
  const feBlock = key => { const roles=feRoles(key), m=(look().fe||{})[key]||{}; if(!roles.length) return '';
    return `<h5>글꼴</h5><p class="help">이 요소에만 적용됩니다. (기본)은 서류 색·글꼴 탭의 글꼴을 따릅니다.</p>${roles.map(r=>`<div class="var${m[r]?' set':''}"><span>${FE_NAMES[r]}</span>${fontSelect(`data-fe="${key}" data-fer="${r}"`, m[r])}<span></span></div>`).join('')}`; };
  const mvBlock = k => { const L=lay(), q=mvPos(work,k);
    return `<h5>위치, 회전</h5><p class="help">왼쪽 화면에서 끌어 옮길 수도 있습니다. 데스크톱 화면에만 적용됩니다.</p>
      <div class="var"><span>가로 위치</span><input type="range" data-mvx="${k}" min="-200" max="1300" step="1" value="${q.x}"><span>${q.x}</span></div>
      <div class="var"><span>세로 위치</span><input type="range" data-mvy="${k}" min="-100" max="1050" step="1" value="${q.y}"><span>${q.y}</span></div>
      <div class="var"><span>회전</span><input type="range" data-rot="${k}" min="-180" max="180" step=".5" value="${q.r}"><span>${q.r}°</span></div>
      ${L.pos[k]?`<button class="lk" data-pr="${k}">위치 되돌리기</button>`:''}`; };
  const bodies = {
    folder: () => { const l=look(); return `${linkNote(['look','images'])}${colBlock(['folder','label'])}
      <h5>폴더 무늬</h5><div class="var"><span>무늬</span><select data-lp="pattern">${PATTERNS.map(([k,n])=>`<option value="${k}" ${k===(l.pattern||'none')?'selected':''}>${K(n)}</option>`).join('')}</select><span></span></div>
      ${(l.pattern||'none')!=='none'?`${l.pattern!=='image'?`${l.pattern==='check'?(()=>{ const ls=patLines(l); return `<p class="help">같은 방향의 선은 시작 위치를 다르게 해야 겹치지 않습니다. 최대 ${PAT_LINES_MAX}개.</p>${ls.map((ln,i)=>`<div class="item"><div class="item-h"><b>선 ${i+1}</b>${ls.length>1?`<button class="lk" data-pldel="${i}">빼기</button>`:''}</div>
          <div class="var"><span>색</span><input type="color" data-pln="${i}" data-plf="c" value="${safeColor(ln.c)||'#000000'}"><span></span></div>
          <div class="var"><span>진하기</span><input type="range" data-pln="${i}" data-plf="a" min="2" max="100" value="${num(ln.a,18,0,100)}"><span>${num(ln.a,18,0,100)}%</span></div>
          <div class="var"><span>두께</span><input type="range" data-pln="${i}" data-plf="w" min="1" max="80" value="${num(ln.w,6,0,400)}"><span>${num(ln.w,6,0,400)}px</span></div>
          <div class="var"><span>간격</span><input type="range" data-pln="${i}" data-plf="g" min="0" max="160" value="${num(ln.g,18,0,800)}"><span>${num(ln.g,18,0,800)}px</span></div>
          <div class="var"><span>시작 위치</span><input type="range" data-pln="${i}" data-plf="o" min="0" max="${Math.max(1,num(ln.w,6,0,400)+num(ln.g,18,0,800))}" value="${num(ln.o,0,-800,800)}"><span>${num(ln.o,0,-800,800)}px</span></div>
          <div class="var"><span>방향</span><input type="range" data-pln="${i}" data-plf="d" min="-90" max="90" value="${num(ln.d,0,-180,180)}"><span>${num(ln.d,0,-180,180)}°</span></div></div>`).join('')}${ls.length<PAT_LINES_MAX?'<button class="lk" data-pladd>+ 선 추가</button>':''}`; })():`<div class="var"><span>무늬 색</span><input type="color" data-lp="patColor" value="${safeColor(l.patColor)||'#000000'}"><span></span></div>
        <div class="var"><span>진하기</span><input type="range" data-lp="patAlpha" min="2" max="80" value="${num(l.patAlpha,18,0,100)}"><span>${num(l.patAlpha,18,0,100)}%</span></div>`}
        <div class="var"><span>기울기</span><input type="range" data-lp="patTilt" min="-90" max="90" value="${num(l.patTilt,0,-90,90)}"><span>${num(l.patTilt,0,-90,90)}°</span></div>`:
        `<div class="slot"><span class="thumb" style="${safeSrc(l.patImg)?`background-image:url('${esc(l.patImg)}')`:''}"></span><span>타일 이미지<br><span class="spec">${esc(specOf(TILE_SPEC))}</span></span><button class="lk" data-pimg>${l.patImg?'바꾸기':'올리기'}</button></div>`}
        <div class="var"><span>크기</span><input type="range" data-lp="patSize" min="6" max="160" value="${num(l.patSize,24,6,160)}"><span>${num(l.patSize,24,6,160)}px</span></div>`:''}
      ${feBlock('rec-folder-tab')}
      ${imgBlock(['rec-folder','rec-folder-tab'],'이미지 교체 (파일 페이지)')}
      ${imgBlock(IMGS.filter(x=>x[1]==='wards'&&WARD_IMGS.has(x[0])).map(x=>x[0]),'이미지 교체 (파일 목록)')}`; },
    file: () => { if(arrange?.sel && MV[arrange.sel]){ const e=Object.keys(ELS).find(k=>ELS[k].mv===arrange.sel); if(e) custEl=e; }
      if(!ELS[custEl]) custEl='print2'; const E=ELS[custEl], T=tabStyle(work), PS=printStyle(work), c=cas(), t=work.tape; let h='';
      if(custEl==='print2') h+=`<h5>프레임</h5><p class="help">첨부 사진 옆 낱장 사진입니다. 증명사진 띠는 2~5번째, 필름 띠는 2~4번째 사진을 사용합니다.</p>
        <div class="opt-list">${Object.entries(PRINTS).map(([k,[n]])=>`<button type="button" class="opt" data-fprt="${k}" aria-pressed="${k===PS}"><span>${n}</span></button>`).join('')}</div>`;
      if(custEl==='index') h+=`<h5>모양</h5><div class="opt-list">${TABSTYLES.map(([k,n])=>`<button type="button" class="opt" data-ftab="${k}" aria-pressed="${k===T}"><span>${n}</span></button>`).join('')}</div>`+IDX_BLOCK();
      if(E.mv) h+=mvBlock(E.mv);
      if(custEl==='cassette') h+=`<div class="var${c.scale?' set':''}"><span>크기</span><input type="range" data-cn="scale" min="40" max="250" step="1" value="${num(c.scale,100,40,250)}"><span>${num(c.scale,100,40,250)}%</span></div>
      <h5>라벨</h5>
      <label>라벨 문구</label>${LI(c.text,'data-ct="text"')}<p class="help">비워 두면 이름이 표시됩니다.</p>
      <div class="var"><span>라벨 글자 크기</span><input type="range" data-cn="size" min="10" max="60" step="1" value="${num(c.size,21,8,72)}"><span>${num(c.size,21,8,72)}</span></div>
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-cfit ${c.fit?'checked':''}> 글자 크기에 맞춰 구분선 이동</label><p class="help">끄면 글자가 커져도 구분선은 그대로이고, 글자가 라벨 밖으로 넘어갑니다.</p>
      <label>보조 문구</label>${LI(c.sub,'data-ct="sub"')}
      <div class="r2"><div><label>라벨 글꼴</label>${fontSelect('data-cf="font"', c.font)}</div><div><label>색</label><span style="display:flex;gap:8px;align-items:center">라벨 <input type="color" data-cc="lc" value="${safeColor(c.lc)||'#F2F2EF'}"> 몸체 <input type="color" data-cc="body" value="${safeColor(c.body)||'#1B1B1B'}"></span></div></div>
      <label>카세트 위 스티커</label>${stkEditor(c.stk,'data-ts="cas"')}
      <h5>테이프 페이지 기본값</h5><p class="help">모든 테이프에 적용됩니다. 테이프별 설정은 테이프 페이지의 [edit]에서 합니다.</p>
      <div class="r2"><div><label>라벨 글꼴</label>${fontSelect('data-tf="font"', t.font)}</div><div><label>라벨 색</label><span style="display:flex;gap:8px;align-items:center"><input type="color" data-tc="lc" value="${safeColor(t.lc)||'#F4F4F2'}">${t.lc?'<button class="lk" data-tcr>되돌리기</button>':''}</span></div></div>`+imgBlock(['rec-cassette'])+imgBlock(IMGS.filter(x=>x[1]==='tapes').map(x=>x[0]),'이미지 교체 (테이프 페이지)');
      if(E.col) h+=colBlock(E.col);
      if(E.fe) h+=feBlock(E.fe);
      if(E.img) h+=imgBlock(E.img);
      return `${linkNote(['form','look','images','layout','tape'])}<div class="pchips" role="tablist" aria-label="요소">${EL_LIST.map(([k,n])=>`<button type="button" role="tab" class="pchip" data-el="${k}" aria-selected="${k===custEl}">${n}</button>`).join('')}</div>${h}
      ${Object.keys(lay().pos).length?'<p style="margin-top:18px"><button class="lk" data-lreset>모든 요소 위치 초기화</button></p>':''}`; },
    layer: () => { const L=lay(), row=(x,back,n,len)=>{ const nm=x.s?`${stkName(x.s)}${DECO[x.s.kind]&&!safeSrc(x.s.src)?'':' '+pad(x.i+1)}`:LAYER_NAMES[x.k];
        const th=x.s?(DECO[x.s.kind]&&!safeSrc(x.s.src)?`<span class="thumb" style="width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;font-size:9px">${DECO[x.s.kind][0].slice(0,2)}</span>`:`<span class="thumb" style="width:28px;height:28px;background-image:url('${esc(safeSrc(x.s.src))}')"></span>`):'';
        return `<div class="item"><div class="item-h"><span style="display:flex;gap:8px;align-items:center;min-height:28px">${th}${esc(nm)}</span><span class="tools"><button data-ly="${x.k}" data-lyb="${back?1:0}" data-dir="1" aria-label="앞으로" title="앞으로" ${n===0?'disabled':''}>↑</button><button data-ly="${x.k}" data-lyb="${back?1:0}" data-dir="-1" aria-label="뒤로" title="뒤로" ${n===len-1?'disabled':''}>↓</button></span></div></div>`; };
      const list = back => { const it=layerItems(work,back).reverse(); return it.map((x,n)=>row(x,back,n,it.length)).join(''); };
      const anyBack = layerItems(work,true).length, set = L.z || L.stickers.some(s=>s.z!==undefined);
      return `${linked('layout')}<h5>서류 앞</h5><p class="help">위에 있을수록 앞에 놓입니다. 장식은 하나씩 순서를 바꿀 수 있습니다.</p>${list(false)}
      ${anyBack?`<h5>서류 뒤</h5><p class="help">장식 탭에서 서류 뒤로 보낸 장식입니다.</p>${list(true)}`:''}
      ${set?'<p style="margin-top:14px"><button class="lk" data-lyreset>순서 초기화</button></p>':''}`; },
    look: () => { const l=look(); return `${linkNote(['look'])}${colBlock(['accent','stamp2','ink'])}
      <h5>기본 글꼴</h5><p class="help">모든 요소에 적용됩니다. 요소별 글꼴은 파일 페이지 탭에서 바꿉니다.</p>${LOOK_FONTS.map(([k,role,n])=>`<div class="var${l[k]?' set':''}"><span>${n}</span>${fontSelect(`data-lf="${k}"`, l[k])}<span></span></div>`).join('')}`; },
    deco: () => { const L=lay(), sel=arrange?.sel||'';
      const framePicker = i => { const P=frameKey(i<0?framePick.P:L.stickers[i]?.P), seen=new Set(), pics=[];
        (p.data.images||[]).forEach((im,k)=>{ const u=safeSrc(im?.src); if(u&&!seen.has(u)){ seen.add(u); pics.push([u, safeSrc(im.th)||u, `사진 ${k+1}`]); } });
        L.stickers.forEach((st,k)=>{ const u=safeSrc(st.src); if(u&&!seen.has(u)&&st.kind!=='frame'){ seen.add(u); pics.push([u,u,`장식 ${pad(k+1)}`]); } });
        ['img','img2','img3'].forEach((f,k)=>{ const u=safeSrc(work.peek?.[f]); if(u&&!seen.has(u)){ seen.add(u); pics.push([u,u,`빼꼼 ${k+1}`]); } });
        return `<div class="fpick">${i<0?`<label>프레임 모양</label><select data-fpp>${Object.entries(PRINTS).map(([k,v])=>`<option value="${k}" ${P===k?'selected':''}>${v[0]}</option>`).join('')}</select>`:''}
          <label>사진 선택</label><div class="fpick-g">${pics.map(([u,t,l])=>`<button type="button" data-fsrc="${esc(u)}" title="${esc(l)}"><span class="thumb" style="background-image:url('${esc(t)}')"></span><small>${esc(l)}</small></button>`).join('')}<button type="button" data-fup><span class="thumb fpick-new">+</span><small>업로드</small></button></div>
          <p class="help spec">업로드: ${esc(specOf(frameSpec(P)))}</p>${i<0?'<button class="lk" data-fcancel>취소</button>':''}</div>`; };
      return `${linked('layout')}<h5>장식 (${L.stickers.length}/${MAX_STICKERS})</h5><p class="help">추가한 장식은 왼쪽 화면에서 끌어 배치합니다.</p>
      ${L.stickers.length<MAX_STICKERS?`<div class="addgrp"><span>이미지</span><span><button class="lk" data-sadd>+ 이미지</button><button class="lk" data-sid>+ 신분증</button><button class="lk" data-fnew>+ 프레임 사진</button></span></div>
      <div class="addgrp"><span>기본 장식</span><span>${Object.entries(DECO).map(([k,d])=>`<button class="lk" data-sdeco="${k}">+ ${d[0]}</button>`).join('')}</span></div>
      <p class="help spec">이미지: ${esc(specOf(STK_SPEC))}<br>신분증: ${esc(specOf(ID_SPEC))}<br>프레임 사진: 두 번째 사진의 프레임 모양에 사진을 넣습니다.</p>`:'<p class="help">장식은 최대 '+MAX_STICKERS+'개입니다.</p>'}
      ${framePick&&framePick.i<0?framePicker(-1):''}
      ${L.stickers.map((s,i)=>{ const on=sel==='stk:'+i, dk=DECO[s.kind]&&!safeSrc(s.src); return `<div class="item${on?' on':''}"><div class="item-h"><button class="lk" data-sel="stk:${i}" style="text-decoration:none;color:#161616;display:flex;gap:8px;align-items:center">${dk?`<span class="thumb" style="width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;font-size:9px">${DECO[s.kind][0].slice(0,2)}</span>`:`<span class="thumb" style="width:28px;height:28px;background-image:url('${esc(safeSrc(s.src))}')"></span>`}${on?'▾ ':'▸ '}${stkName(s)}${dk?'':' '+pad(i+1)}</button><span class="tools">${dk?'':`<button data-src="${i}" aria-label="다시 자르기" title="다시 자르기" style="width:auto;padding:0 4px;font-size:10px">다시 자르기</button>`}<button data-sd="${i}" aria-label="Remove">✕</button></span></div>
        ${on&&s.kind==='frame'?`<div class="r2"><div><label>프레임 모양</label><select data-sfp="${i}">${Object.entries(PRINTS).map(([k,v])=>`<option value="${k}" ${frameKey(s.P)===k?'selected':''}>${v[0]}</option>`).join('')}</select></div><div><label>사진</label><button class="lk" data-fchg="${i}">${framePick&&framePick.i===i?'닫기':'사진 교체'}</button></div></div>${framePick&&framePick.i===i?framePicker(i):''}`:''}
        ${on?`<div class="var"><span>가로 위치</span><input type="range" data-ss="${i}" data-k="x" min="-200" max="1300" value="${num(s.x,500,-200,1300)}"><span>${num(s.x,500,-200,1300)}</span></div>
        <div class="var"><span>세로 위치</span><input type="range" data-ss="${i}" data-k="y" min="-100" max="1050" value="${num(s.y,400,-100,1050)}"><span>${num(s.y,400,-100,1050)}</span></div>
        <div class="var"><span>크기</span><input type="range" data-ss="${i}" data-k="w" min="6" max="700" value="${num(s.w,120,6,900)}"><span>${num(s.w,120,6,900)}</span></div>
        <div class="var"><span>회전</span><input type="range" data-ss="${i}" data-k="r" min="-180" max="180" value="${num(s.r,0,-180,180)}"><span>${num(s.r,0,-180,180)}°</span></div>
        <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-sb="${i}" ${s.back?'checked':''}> 서류 뒤로 보내기</label>
        <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-sfl="${i}" ${s.flip?'checked':''}> 좌우 반전</label>`:''}</div>`; }).join('')}`; },
    peek: () => { const sel=peekItems(work), full=sel.length>=PEEK_MAX, img=safeSrc(work.peek.img), idx=Math.max(0,ordered().findIndex(x=>x.id===p.id));
      const HINT={photo:'첫 번째 사진',deco:'아래에서 선택',deco2:'아래에서 선택',deco3:'아래에서 선택',doc:'기록지',cassette:'파일 페이지의 카세트',upload:'아래에서 업로드',upload2:'아래에서 업로드',upload3:'아래에서 업로드'};
      return `${linked('peek')}<p class="help">파일 목록에서 폴더에 마우스를 올리면 나타납니다. 최대 ${PEEK_MAX}개이며, 선택한 순서대로 왼쪽부터 놓입니다.</p>
      <div class="pk-demo" aria-hidden="true"><div class="fd pk-open">${folderInner(p, idx, work)}</div></div>
      <h5>위치</h5><div style="display:flex;flex-wrap:wrap;gap:6px 14px;margin:4px 0 6px">${Object.keys(PEEK_POS).map(k=>`<button class="lk" data-pkpos="${k}" style="${peekPos(work)===k?'color:#161616;font-weight:600;text-decoration:none':''}">${peekPos(work)===k?'▸ ':''}${PEEK_NAMES[k]}</button>`).join('')}<button class="lk" data-pkmix>↻ 다시 섞기</button></div><p class="help">배치가 마음에 들지 않으면 '다시 섞기'를 누르세요.</p>
      <h5>항목 (${sel.length}/${PEEK_MAX})</h5>
      ${PEEK_KINDS.map(([k,n])=>{ const on=sel.includes(k); return `<label style="display:flex;gap:8px;align-items:baseline;margin:6px 0;${!on&&full?'opacity:.45':''}"><input type="checkbox" data-pk="${k}" ${on?'checked':''} ${!on&&full?'disabled':''}> ${K(n)}${on?` <b style="font-weight:600">${sel.indexOf(k)+1}</b>`:''} <span style="color:#8A8A8A;font-size:10.5px">${HINT[k]}</span></label>`; }).join('')}
      ${['deco','deco2','deco3'].filter(k=>sel.includes(k)).map(k=>{ const n=PEEK_DECO[k], list=stickers(work), ds=(work.peek.decoSel||[])[n], cur=ds==='tag'?'tag':ds!==undefined&&ds!==null&&ds!==''?+ds:(list[n]?n:'tag');
        return `<div class="var"><span>${K(PEEK_KINDS.find(x=>x[0]===k)[1])} 선택</span><select data-pkd="${n}"><option value="tag" ${cur==='tag'?'selected':''}>태그</option>${list.map((st,i)=>`<option value="${i}" ${cur===i?'selected':''}>${stkName(st)} ${pad(i+1)}</option>`).join('')}</select><span></span></div>`; }).join('')}
      ${['upload','upload2','upload3'].filter(k=>sel.includes(k)).map(k=>{ const f=PEEK_IMG[k], im=safeSrc(work.peek[f]); return `<div class="slot"><span class="thumb" style="${im?`background-image:url('${esc(im)}')`:''}"></span><span>${K(PEEK_KINDS.find(x=>x[0]===k)[1])}<br><span class="spec">${im?'이미지 사용 중 · ':''}${esc(specOf(STK_SPEC))}</span></span><span style="display:flex;flex-wrap:wrap;gap:4px 10px"><button class="lk" data-pkup="${f}">${im?'바꾸기':'올리기'}</button>${im?`<button class="lk" data-pkrc="${f}">다시 자르기</button><button class="lk" data-pkrm="${f}">지우기</button>`:''}</span></div>`; }).join('')}`; },
    tpl: () => { const od=ownerData(p.owner), list=od.templates||[];
      return `<h5>다른 캐릭터와 연동</h5><p class="help">켠 항목은 내 다른 캐릭터와 설정을 공유합니다. 공유 중인 설정이 없으면 지금 캐릭터의 설정을 기준으로 합니다.</p>
        ${STYLE_GROUPS.map(([g,n])=>`<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" data-link="${g}" ${links[g]?'checked':''}> ${K(n)}</label>`).join('')}
        <h5>템플릿</h5><p class="help">현재 꾸미기(스타일, 이미지, 배치, 카세트)를 템플릿으로 저장해 다른 캐릭터에 적용할 수 있습니다.</p>
        ${list.map((t,i)=>`<div class="item"><div class="item-h"><b>${esc(t.name||'Template '+(i+1))}</b><span style="display:flex;gap:12px"><button class="lk" data-tap="${i}">적용</button><button class="lk" data-tdel="${i}">삭제</button></span></div><span style="color:#8A8A8A;font-size:10.5px">${esc(fmtDay(t.at))}</span></div>`).join('')||'<p class="help">저장된 템플릿이 없습니다.</p>'}
        <div class="r2" style="align-items:end"><div><label>템플릿 이름</label><input type="text" id="tplName" placeholder="예: 회색 폴더"></div><div style="padding-bottom:4px"><button class="btn ghost" data-tsave>템플릿으로 저장</button></div></div>`; }
  };
  const draw = () => tabs()+`<div style="padding-top:14px">${bodies[custTab]()}</div>`;
  const setArr = () => { if(custTab==='file'||custTab==='deco'){ if(!arrange||arrange.id!==p.id) arrange={id:p.id, sel:custTab==='file'?(ELS[custEl]?.mv||null):null}; } else arrange=null; };
  const P = panel({title:'꾸미기 — '+nameOf(p), draw, clear:true, langs:true, saveLabel:'저장',
    snap:()=>({w:work, l:links}), restore:v=>{ Object.keys(work).forEach(k=>delete work[k]); Object.assign(work, v.w); Object.keys(links).forEach(k=>delete links[k]); Object.assign(links, v.l||{}); p._preview=work; show(); },
    bind:(b,P)=>{
      $('.ed-b',P.el.parentNode).style.padding='0 20px 24px';
      $$('[data-tab]',b).forEach(x=>x.onclick=()=>{ custTab=x.dataset.tab; setArr(); show(); P.redraw(); });
      $$('[data-el]',b).forEach(x=>x.onclick=()=>{ custEl=x.dataset.el; if(arrange) arrange.sel=ELS[custEl].mv||null; show(); P.redraw(); });
      b.oninput=b.onchange=e=>{ const t=e.target, d=t.dataset;
        if(d.fe){ const L=look(); L.fe=L.fe||{}; const m=L.fe[d.fe]=L.fe[d.fe]||{}; if(t.value) m[d.fer]=t.value; else delete m[d.fer]; if(!Object.keys(m).length) delete L.fe[d.fe]; t.closest('.var')?.classList.toggle('set',!!t.value); show(); }
        else if(d.lc){ look()[d.lc]=t.value; show(); }
        else if(d.pln!==undefined){ const L=look(); L.patLines=clone(patLines(L)); const ln=L.patLines[+d.pln]; if(!ln) return; ln[d.plf]= t.type==='range' ? +t.value : t.value; if(t.type==='range') t.closest('.var').lastElementChild.textContent=t.value+({a:'%',d:'°'}[d.plf]||'px'); show(); if(e.type==='change'&&(d.plf==='w'||d.plf==='g')) P.redraw(); }
        else if(d.lp){ look()[d.lp]= t.type==='range' ? +t.value : t.value; if(t.type==='range') t.closest('.var').lastElementChild.textContent=t.value+(d.lp==='patSize'?'px':d.lp==='patTilt'?'°':'%'); show(); if(t.tagName==='SELECT'||e.type==='change') P.redraw(); }
        else if(d.lf!==undefined){ if(t.value) look()[d.lf]=t.value; else delete look()[d.lf]; show(); P.redraw(); }
        else if(d.tabr!==undefined||d.tabx!==undefined){ const k=d.tabr??d.tabx, L=lay(); L.tabs=L.tabs||{}; L.tabs[k]={...tabAdj(work,+k), [d.tabr!==undefined?'r':'x']:+t.value}; t.nextElementSibling.textContent=t.value+(d.tabr!==undefined?'°':''); show(); if(e.type==='change') P.redraw(); }
        else if(d.tsz){ const L=lay(); L.tabSize=L.tabSize||{}; L.tabSize[d.tsz]=+t.value; t.nextElementSibling.textContent=t.value; show(); if(e.type==='change') P.redraw(); }
        else if(d.rot){ const k=d.rot, q=mvPos(work,k); lay().pos[k]={x:q.x,y:q.y,r:+t.value}; t.closest('.var').lastElementChild.textContent=t.value+'°'; show(); }
        else if(d.mvx||d.mvy){ const k=d.mvx||d.mvy, q=mvPos(work,k); lay().pos[k]={x:d.mvx?+t.value:q.x, y:d.mvy?+t.value:q.y, r:q.r}; t.closest('.var').lastElementChild.textContent=t.value; show(); if(e.type==='change') P.redraw(); }
        else if(d.flay){ const f=F(); f.pages=f.pages||{}; if(d.flay==='image'&&t.value==='IMG') delete f.pages.image; else f.pages[d.flay]=t.value; const i=secList(p.data).findIndex(x=>x[0]===d.flay); if(i>=0) recSec=i; show(); }
        else if(d.cn){ cas()[d.cn]=+t.value; t.closest('.var').lastElementChild.textContent=t.value+(d.cn==='scale'?'%':''); show(); }
        else if(d.cfit!==undefined){ if(t.checked) cas().fit=true; else delete cas().fit; show(); }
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
      $$('[data-pkup]',b).forEach(x=>x.onclick=async()=>{ try { const g=await getImage({title:'빼꼼 이미지', max:900, limit:Math.min(IMG_LIMIT,300*1024), ...STK_SPEC}); if(g){ work.peek[x.dataset.pkup]=g.src; P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-pkrc]',b).forEach(x=>x.onclick=async()=>{ try { const g=await recropImage(work.peek[x.dataset.pkrc],{title:'빼꼼 이미지 다시 자르기', max:900, limit:Math.min(IMG_LIMIT,300*1024), ...STK_SPEC}); if(g){ work.peek[x.dataset.pkrc]=g.src; P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-pkpos]',b).forEach(x=>x.onclick=()=>{ work.peek.pos=x.dataset.pkpos; P.redraw(); });
      $('[data-pkmix]',b)?.addEventListener('click',()=>{ work.peek.seed=Math.floor(Math.random()*4294967295); P.redraw(); });
      $$('[data-pkrm]',b).forEach(x=>x.onclick=()=>{ delete work.peek[x.dataset.pkrm]; P.redraw(); });
      $$('[data-lr]',b).forEach(x=>x.onclick=()=>{ delete look()[x.dataset.lr]; show(); P.redraw(); });
      $('[data-pladd]',b)?.addEventListener('click',()=>{ const L=look(); L.patLines=clone(patLines(L)); if(L.patLines.length>=PAT_LINES_MAX) return; const last=L.patLines[L.patLines.length-1]||{}; L.patLines.push({c:last.c||'#000000', a:num(last.a,18,0,100), w:num(last.w,6,0,400), g:num(last.g,18,0,800), d:45}); show(); P.redraw(); });
      $$('[data-pldel]',b).forEach(x=>x.onclick=()=>{ const L=look(); L.patLines=clone(patLines(L)); L.patLines.splice(+x.dataset.pldel,1); show(); P.redraw(); });
      $('[data-pimg]',b)?.addEventListener('click',async()=>{ try { const g=await getImage({title:'무늬 타일', max:600, limit:Math.min(IMG_LIMIT,200*1024), ...TILE_SPEC}); if(g){ look().patImg=g.src; show(); P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-up]',b).forEach(x=>x.onclick=async()=>{ try { const nm=K((IMGS.find(i=>i[0]===x.dataset.up)||[])[2]); const g=await getImage({title:'이미지 — '+nm, max:1600, ...keySpec(x.dataset.up, nm)}); if(g){ work.images[x.dataset.up]=g.src; show(); P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-rm]',b).forEach(x=>x.onclick=()=>{ delete work.images[x.dataset.rm]; show(); P.redraw(); });
      $$('[data-ftab]',b).forEach(x=>x.onclick=()=>{ F().tabs=x.dataset.ftab; show(); P.redraw(); });
      $$('[data-fprt]',b).forEach(x=>x.onclick=()=>{ F().print=x.dataset.fprt; show(); P.redraw(); });
      $$('[data-sdeco]',b).forEach(x=>x.onclick=()=>{ const L=lay(), d=DECO[x.dataset.sdeco]; L.stickers.push({kind:x.dataset.sdeco, x:520+L.stickers.length*14, y:380+L.stickers.length*14, w:d[2], r:0}); arrange.sel='stk:'+(L.stickers.length-1); show(); P.redraw(); });
      $$('[data-src]',b).forEach(x=>x.onclick=async()=>{ const s=lay().stickers[+x.dataset.src]; try { const g=await recropImage(s.src,{title:'장식 이미지 다시 자르기', max:900, limit:Math.min(IMG_LIMIT,300*1024), ...(s.kind==='idcard'?ID_SPEC:s.kind==='frame'?frameSpec(s.P):STK_SPEC)}); if(g){ s.src=g.src; show(); P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-rc]',b).forEach(x=>x.onclick=async()=>{ try { const g=await recropImage(work.images[x.dataset.rc],{title:'다시 자르기 — '+K((IMGS.find(i=>i[0]===x.dataset.rc)||[])[2]), ...keySpec(x.dataset.rc, K((IMGS.find(i=>i[0]===x.dataset.rc)||[])[2]))}); if(g){ work.images[x.dataset.rc]=g.src; show(); P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-sel]',b).forEach(x=>x.onclick=()=>{ arrange.sel=arrange.sel===x.dataset.sel?null:x.dataset.sel; show(); P.redraw(); });
      $$('[data-pr]',b).forEach(x=>x.onclick=()=>{ delete lay().pos[x.dataset.pr]; show(); P.redraw(); });
      $$('[data-sd]',b).forEach(x=>x.onclick=()=>{ lay().stickers.splice(+x.dataset.sd,1); arrange.sel=null; show(); P.redraw(); });
      $('[data-sid]',b)?.addEventListener('click',async()=>{ try { const g=await getImage({title:'신분증', max:900, limit:Math.min(IMG_LIMIT,300*1024), ...ID_SPEC}); if(!g) return; const L=lay(); L.stickers.push({kind:'idcard', src:g.src, x:300+L.stickers.length*14, y:600+L.stickers.length*14, w:200, r:-4}); arrange.sel='stk:'+(L.stickers.length-1); show(); P.redraw(); } catch(e){ P.msg(e.message); } });
      const putFrame = src => { const L=lay(); if(framePick.i<0){ const FP=frameKey(framePick.P); L.stickers.push({kind:'frame', P:FP, src, x:420+L.stickers.length*14, y:420+L.stickers.length*14, w:FRAME_SZ[FP][0], r:-3}); arrange.sel='stk:'+(L.stickers.length-1); } else if(L.stickers[framePick.i]) L.stickers[framePick.i].src=src; framePick=null; show(); P.redraw(); };
      $('[data-fnew]',b)?.addEventListener('click',()=>{ framePick={i:-1, P:printStyle(work)}; P.redraw(); });
      $('[data-fcancel]',b)?.addEventListener('click',()=>{ framePick=null; P.redraw(); });
      $('[data-fpp]',b)?.addEventListener('change',e=>{ framePick.P=e.target.value; P.redraw(); });
      $$('[data-fchg]',b).forEach(x=>x.onclick=()=>{ const i=+x.dataset.fchg; framePick=framePick&&framePick.i===i?null:{i}; P.redraw(); });
      $$('[data-sfp]',b).forEach(x=>x.onchange=()=>{ const st=lay().stickers[+x.dataset.sfp], o=FRAME_SZ[frameKey(st.P)][0], k=num(st.w,o,6,900)/o; st.P=x.value; st.w=Math.round(FRAME_SZ[frameKey(st.P)][0]*k); show(); P.redraw(); });
      $$('[data-fsrc]',b).forEach(x=>x.onclick=()=>putFrame(x.dataset.fsrc));
      $('[data-fup]',b)?.addEventListener('click',async()=>{ try { const FP=frameKey(framePick.i<0?framePick.P:lay().stickers[framePick.i]?.P); const g=await getImage({title:'프레임 사진', max:1200, ...frameSpec(FP)}); if(g) putFrame(g.src); } catch(e){ P.msg(e.message); } });
      $('[data-sadd]',b)?.addEventListener('click',async()=>{ try { const g=await getImage({title:'장식 이미지', max:900, limit:Math.min(IMG_LIMIT,300*1024), ...STK_SPEC}); if(!g) return; const L=lay(); L.stickers.push({src:g.src, x:480+L.stickers.length*14, y:360+L.stickers.length*14, w:150, r:0}); arrange.sel='stk:'+(L.stickers.length-1); show(); P.redraw(); } catch(e){ P.msg(e.message); } });
      $$('[data-ly]',b).forEach(x=>x.onclick=()=>{ const it=layerItems(work, x.dataset.lyb==='1'), a=it.findIndex(y=>y.k===x.dataset.ly), j=a+(+x.dataset.dir); if(a<0||j<0||j>=it.length) return;
        [it[a],it[j]]=[it[j],it[a]]; const L=lay(); L.z=L.z||{}; it.forEach((y,n)=>{ if(y.s) y.s.z=n+1; else L.z[y.k]=n+1; }); show(); P.redraw(); });
      $('[data-lyreset]',b)?.addEventListener('click',()=>{ const L=lay(); delete L.z; L.stickers.forEach(s=>delete s.z); show(); P.redraw(); });
      $$('[data-tbr]',b).forEach(x=>x.onclick=()=>{ delete lay().tabs?.[x.dataset.tbr]; show(); P.redraw(); });
      $('[data-tbreset]',b)?.addEventListener('click',()=>{ delete lay().tabs; delete lay().tabSize; show(); P.redraw(); });
      $('[data-tbmix]',b)?.addEventListener('click',()=>{ const L=lay(), R=(a,b)=>a+Math.random()*(b-a); L.tabs={}; secList(p.data).forEach((x,k)=>{ L.tabs[k]={x:Math.round(R(-4,14)), r:Math.round(R(-3,3)*2)/2}; }); show(); P.redraw(); });
      $('[data-lreset]',b)?.addEventListener('click',e=>{ if(!twoClick(e.currentTarget,'한 번 더 누르면 되돌림')) return; lay().pos={}; show(); P.redraw(); });
      $('[data-tcr]',b)?.addEventListener('click',()=>{ delete work.tape.lc; P.redraw(); });
      $$('[data-ts-up]',b).forEach(x=>x.onclick=async()=>{ try { const g=await getImage({title:'스티커', max:800, limit:Math.min(IMG_LIMIT,300*1024), ...STK_SPEC}); if(g){ cas().stk={src:g.src,x:72,y:30,w:28,r:0}; show(); P.redraw(); } } catch(e){ P.msg(e.message); } });
      $$('[data-ts-rm]',b).forEach(x=>x.onclick=()=>{ delete cas().stk; show(); P.redraw(); });
      $('[data-tsave]',b)?.addEventListener('click',async()=>{ const od=clone(ownerData(p.owner)); od.templates=od.templates||[]; if(od.templates.length>=20){ P.msg('템플릿은 20개까지 저장할 수 있습니다.'); return; }
        od.templates.push({name:$('#tplName',b).value.trim()||nameOf(p), at:new Date().toISOString(), style:clone(work)}); P.msg('템플릿 저장 중…');
        try { await saveOwnerData(od); P.msg('템플릿을 저장했습니다.'); P.redraw(); } catch(e){ P.msg(e.message); } });
      $$('[data-tap]',b).forEach(x=>x.onclick=()=>{ const t=(ownerData(p.owner).templates||[])[+x.dataset.tap]; if(!t) return; for(const [g] of STYLE_GROUPS) work[g]=clone(t.style?.[g]||{}); show(); P.msg('템플릿을 적용했습니다. 저장해야 반영됩니다.'); P.redraw(); });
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
const visSel = (attr, priv) => `<select ${attr} aria-label="공개 설정"><option value="0" ${priv?'':'selected'}>전체 공개</option><option value="1" ${priv?'selected':''}>나만 보기</option></select>`;
const withVis = (data, priv) => priv ? {...data, _private:true} : data;
const wardRow = (p,extra='') => `<div class="item"><div class="item-h"><a href="#file/${esc(p.id)}" style="color:#161616"><b>${esc(nameOf(p))}</b> <span style="color:#8A8A8A">${esc(p.data.caseNo||'')}</span></a><span style="display:flex;align-items:center;gap:12px">${extra}${(p.owner||'admin')===meKey()?visSel(`data-pvis="${esc(p.id)}" class="pvis"`, p.private):''}<button class="lk" data-pdel="${esc(p.id)}">삭제</button></span></div></div>`;
function openRegister(){
  const f={name:'',caseNo:'',pw:'',pw2:'',vis:'0'};
  panel({title:'캐릭터 등록', saveLabel:'등록', stay:false,
    body:`<p class="help">캐릭터 기록을 만들고 수정용 비밀번호를 정합니다.</p>
      <p class="help">이 비밀번호로 로그인하면 <b>내가 등록한 캐릭터만</b> 수정할 수 있습니다. 캐릭터 추가는 로그인 후 [my wards]에서 합니다.</p>
      <p class="help">비밀번호는 암호화되어 관리자도 볼 수 없습니다. 잊어버린 경우 관리자에게 재설정을 요청하세요.</p>
      <div class="r2"><div><label>이름</label><input type="text" data-f="name" placeholder="Den Hill" autocomplete="off"></div><div><label>케이스 번호</label><input type="text" data-f="caseNo" placeholder="D0-714-H" autocomplete="off"></div></div>
      <div class="r2"><div><label>비밀번호 (4자 이상)</label><input type="password" data-f="pw" autocomplete="new-password"></div><div><label>비밀번호 확인</label><input type="password" data-f="pw2" autocomplete="new-password"></div></div>
      <div class="r2"><div><label>공개 설정</label>${visSel('data-f="vis"', false)}</div><div></div></div><p class="help">나만 보기는 이 비밀번호로 로그인했을 때만 목록과 파일이 보입니다. 나중에 [my wards]에서 바꿀 수 있습니다.</p>`,
    bind:b=>{ b.oninput=b.onchange=e=>{ if(e.target.dataset.f) f[e.target.dataset.f]=e.target.value; }; },
    onSave:async()=>{ const nm=f.name.trim(); if(!nm) fail('이름을 입력하세요.'); if(f.pw.length<4) fail(ERR.short); if(f.pw!==f.pw2) fail('비밀번호가 일치하지 않습니다.');
      const r=await api.register(f.pw, withVis(newWard(nm, f.caseNo.trim()), f.vis==='1'));
      auth={role:'owner', id:r.owner, pw:f.pw}; entered=true; saveAuth(); await refreshData(); location.hash='#file/'+r.id; }});
}
async function openMine(){
  try { await refreshData(); } catch(e){}
  const draw=()=>{ const mine=myWards(); return `<h5>내 캐릭터 (${mine.length})</h5>
    ${mine.map(p=>wardRow(p)).join('')||'<p class="help">등록한 캐릭터가 없습니다.</p>'}
    <h5>캐릭터 추가</h5><p class="help">현재 비밀번호로 함께 관리됩니다.</p>
    <div class="r2"><div><label>이름</label><input type="text" id="nwName" autocomplete="off"></div><div><label>케이스 번호</label><input type="text" id="nwCase" autocomplete="off"></div></div><div class="r2"><div><label>공개 설정</label>${visSel('id="nwVis"', false)}</div><div></div></div><p style="margin-top:8px"><button class="btn" id="nwGo">추가</button></p>
    ${isAdmin()?'':`<h5>내 비밀번호</h5><div class="r2"><div><label>새 비밀번호</label><input type="password" id="npw" autocomplete="new-password"></div><div><label>비밀번호 확인</label><input type="password" id="npw2" autocomplete="new-password"></div></div><p style="margin-top:8px"><button class="btn ghost" id="npGo">바꾸기</button></p>`}`; };
  panel({title:'내 캐릭터', sub:'관리자', draw, bind:(b,P)=>bindWardActions(b,P)});
}
function bindWardActions(b,P){
  const go = async (fn, ok) => { P.msg('처리 중…'); try { await fn(); await refreshData(); P.msg(ok); P.redraw(); } catch(e){ P.msg(e.message); } };
  $$('[data-pdel]',b).forEach(x=>x.onclick=()=>{ if(!twoClick(x)) return; go(()=>api.deletePc(auth.pw,x.dataset.pdel).then(sweepLater), '삭제했습니다.'); });
  $$('[data-pvis]',b).forEach(x=>x.onchange=()=>{ const v=x.value==='1'; go(()=>api.setPrivate(auth.pw,x.dataset.pvis,v), v?'나만 보기로 바꿨습니다.':'전체 공개로 바꿨습니다.'); });
  $('#nwGo',b)?.addEventListener('click',()=>{ const nm=$('#nwName',b).value.trim(), cs=$('#nwCase',b).value.trim(); if(!nm){ P.msg('이름을 입력하세요.'); return; }
    go(async()=>{ const id=await api.createPc(auth.pw,withVis(newWard(nm,cs), $('#nwVis',b)?.value==='1')); toast('캐릭터를 추가했습니다.'); return id; }, '캐릭터를 추가했습니다.'); });
  $('#npGo',b)?.addEventListener('click',()=>{ const a=$('#npw',b).value, c=$('#npw2',b).value; if(a!==c){ P.msg('비밀번호가 일치하지 않습니다.'); return; }
    go(async()=>{ await api.setOwnerPw(auth.pw, auth.id, a); auth.pw=a; saveAuth(); }, '비밀번호를 바꿨습니다.'); });
}
/* 열 때마다 서버에서 고아 · 등록자 목록을 새로 받아 옴 (그 사이 게스트가 등록한 계정도 보이게) */
async function openManage(){
  try { await refreshData(); } catch(e){}
  const draw=()=>{ const all=ordered(), mine=all.filter(p=>(p.owner||'admin')==='admin'), owners=Object.keys(OWNERS).filter(k=>k!=='admin').sort((a,b)=>String(OWNERS[a].created_at).localeCompare(String(OWNERS[b].created_at)));
    return `<h5>목록 순서 (${all.length})</h5><p class="help">파일 목록에 표시되는 순서입니다. 등록자의 캐릭터는 삭제만 할 수 있습니다.</p>
      ${all.map((p,i)=>`<div class="item"><div class="item-h"><a href="#file/${esc(p.id)}" style="color:#161616"><b>${pad(i+1,3)} · ${esc(nameOf(p))}</b> <span style="color:#8A8A8A">${esc(ownerLabel(p.owner||'admin'))}${p.private?', 나만 보기':''}</span></a><span class="tools">${(p.owner||'admin')==='admin'?visSel(`data-pvis="${esc(p.id)}" class="pvis"`, p.private):''}<button data-sort="${i}" data-d="-1" aria-label="Up">↑</button><button data-sort="${i}" data-d="1" aria-label="Down">↓</button><button data-pdel="${esc(p.id)}" aria-label="Delete" title="delete">✕</button></span></div></div>`).join('')||'<p class="help">캐릭터가 없습니다.</p>'}
      <h5>내 캐릭터 (admin) · ${mine.length}</h5>
      <div class="r2"><div><label>이름</label><input type="text" id="nwName" autocomplete="off"></div><div><label>케이스 번호</label><input type="text" id="nwCase" autocomplete="off"></div></div><div class="r2"><div><label>공개 설정</label>${visSel('id="nwVis"', false)}</div><div></div></div><p style="margin-top:8px"><button class="btn" id="nwGo">추가</button></p>
      <h5>게스트가 등록한 계정 (${owners.length})</h5><p class="help">비밀번호는 확인할 수 없고 재설정만 가능합니다. 계정을 삭제하면 해당 캐릭터도 모두 삭제됩니다.</p>
      ${owners.map(o=>{ const ws=all.filter(p=>p.owner===o); return `<div class="item"><div class="item-h"><b>${esc(ownerLabel(o))}</b><span style="color:#8A8A8A">${esc(fmtDay(OWNERS[o].created_at))} 등록, 캐릭터 ${ws.length}</span></div>
        <label style="display:flex;gap:6px;align-items:center;margin:4px 0"><input type="checkbox" data-osc="${esc(o)}" ${(S.scriptAccess||[]).includes(o)?'checked':''}> 스크립트·Q&amp;A 열람 허용</label>
        <div style="margin:4px 0 6px">${ws.map(p=>`<a href="#file/${esc(p.id)}" style="color:#161616;text-decoration:underline">${esc(nameOf(p))}</a>`).join(' · ')||'<span style="color:#8A8A8A">캐릭터 없음</span>'}</div>
        <div class="r2" style="align-items:end"><div><label>새 비밀번호</label><input type="password" data-opw="${esc(o)}" autocomplete="new-password"></div><div style="display:flex;gap:12px;padding-bottom:6px"><button class="lk" data-oset="${esc(o)}">비밀번호 재설정</button><button class="lk" data-odel="${esc(o)}">계정 삭제</button></div></div></div>`; }).join('')||'<p class="help">아직 없습니다.</p>'}
      <h5>관리자 비밀번호</h5><input type="password" id="adPw" autocomplete="new-password" placeholder="새 관리자 비밀번호"><p style="margin-top:8px"><button class="btn ghost" id="adGo">바꾸기</button></p>`; };
  panel({title:'캐릭터 관리', sub:'관리자', draw, bind:(b,P)=>{
    bindWardActions(b,P);
    const go = async (fn, ok) => { P.msg('처리 중…'); try { await fn(); await refreshData(); P.msg(ok); P.redraw(); } catch(e){ P.msg(e.message); } };
    $$('[data-sort]',b).forEach(x=>x.onclick=()=>{ const list=ordered(), i=+x.dataset.sort, j=i+(+x.dataset.d); if(j<0||j>=list.length) return;
      go(async()=>{ const a=list[i], c=list[j], sa=a.sort, sc=c.sort===sa?sa+(j>i?1:-1):c.sort; await api.setSort(auth.pw,a.id,sc); await api.setSort(auth.pw,c.id,sa); }, '순서를 바꿨습니다.'); });
    $$('[data-osc]',b).forEach(x=>x.onchange=()=>{ const o=x.dataset.osc, old=S.scriptAccess; const l=new Set(old||[]); x.checked?l.add(o):l.delete(o); S.scriptAccess=[...l];
      go(async()=>{ try { await saveSettings(); } catch(e){ S.scriptAccess=old; throw e; } }, x.checked?'스크립트·Q&A 열람을 허용했습니다.':'스크립트·Q&A 열람 허용을 해제했습니다.'); });
    $$('[data-oset]',b).forEach(x=>x.onclick=()=>{ const o=x.dataset.oset, np=$(`[data-opw="${o}"]`,b).value; if(!np){ P.msg('새 비밀번호를 입력하세요.'); return; } go(()=>api.setOwnerPw(auth.pw,o,np), '비밀번호를 재설정했습니다. 등록자에게 알려 주세요.'); });
    $$('[data-odel]',b).forEach(x=>x.onclick=()=>{ if(!twoClick(x,'한 번 더 누르면 계정과 캐릭터 모두 삭제')) return; go(()=>api.deleteOwner(auth.pw,x.dataset.odel).then(sweepLater), '계정을 삭제했습니다.'); });
    $('#adGo',b)?.addEventListener('click',()=>{ const np=$('#adPw',b).value; if(!np) return; go(async()=>{ await api.setAdminPw(auth.pw,np); auth.pw=np; saveAuth(); }, '관리자 비밀번호를 바꿨습니다.'); });
  }});
}

/* ================= 9-1) 관리자: 공지 · 스크립트 · 페이지 디자인 ================= */
async function saveSettings(){ const nd=clone(S); delete nd._updated; await api.saveSettings(auth.pw, nd); sweepLater(); }
/* 칩을 끌어서 순서 바꾸기 (모바일은 ← → 버튼) */
function chipDrag(box, sel, keyOf, move){ let from=null;
  $$(sel,box).forEach(x=>{ x.draggable=true; x.style.cursor='grab';
    x.ondragstart=e=>{ from=keyOf(x); e.dataTransfer.effectAllowed='move'; try{ e.dataTransfer.setData('text/plain',''); }catch(_){} };
    x.ondragover=e=>{ if(from!==null) e.preventDefault(); };
    x.ondrop=e=>{ e.preventDefault(); const to=keyOf(x); if(from!==null && to!==from) move(from,to); from=null; };
    x.ondragend=()=>{ from=null; }; }); }
function editNotices(){
  const list=clone(noticesRaw()); let i=Math.min(noticeSel,list.length-1);
  const F=[['kind','분류 (왼쪽 띠)'],['ref','문서 번호'],['dateShort','날짜 (띠)'],['date','날짜 (편지)'],['subject','제목'],['salutation','인사말'],['stamp','도장']];
  const draw=()=>{ const c=list[i]; return `<div class="sw" style="gap:4px 10px">${list.map((n,k)=>`<button class="lk" data-pick="${k}" style="width:auto;height:auto;border:0;${k===i?'color:#161616;font-weight:600':''}">${k+1}</button>`).join('')}<button class="lk" data-add style="width:auto;height:auto;border:0">+ 새 공지</button></div>${list.length>1?'<p class="help" style="margin-top:4px">번호를 끌어서 순서 변경</p>':''}
    ${c?`<label>종이 색</label><span style="display:flex;gap:8px;align-items:center"><input type="color" data-npap value="${safeColor(c.paper)||'#F4F4F2'}" aria-label="종이 색">${c.paper?'<button class="lk" data-nclr>기본 색으로</button>':''}</span>
    ${F.map(([k,l])=>`<label>${l}</label>${LI(c[k],`data-f="${k}"`)}`).join('')}
    <label>본문</label><p class="help">빈 줄을 넣으면 문단이 나뉩니다.</p>${LT(c.body,'data-f="body"',7)}
    <label>항목 목록</label><p class="help">한 줄에 하나씩 "항목 | 값" 형식으로 입력합니다.</p>${LT(c.fields,'data-f="fields"',5)}
    <p style="margin-top:14px"><button class="lk" data-del>이 공지 삭제</button></p>`:'<p class="help">공지가 없습니다.</p>'}`; };
  let savedN=S.notices, rt=0;
  const live = () => { cancelAnimationFrame(rt); rt=requestAnimationFrame(()=>{ S.notices=list; noticeSel=Math.max(0,i); if(page==='notices') pages.notices(); }); };
  panel({title:'공지 수정', draw:()=>{ live(); return draw(); }, langs:true,
    bind:(b,P)=>{ b.oninput=e=>{ const t=e.target; if(t.dataset.f){ list[i][t.dataset.f]=LSet(list[i][t.dataset.f],EDL,t.value); live(); } else if(t.dataset.npap!==undefined){ list[i].paper=t.value; live(); } };
      b.onchange=e=>{ if(e.target.dataset.npap!==undefined) P.redraw(); };
      $('[data-nclr]',b)?.addEventListener('click',()=>{ delete list[i].paper; P.redraw(); });
      $$('[data-pick]',b).forEach(x=>x.onclick=()=>{ i=+x.dataset.pick; P.redraw(); });
      const nmove=(a,c)=>{ if(c<0||c>=list.length||a===c) return; const [it]=list.splice(a,1); list.splice(c,0,it); i=c; P.redraw(); };
      chipDrag(b, '[data-pick]', x=>+x.dataset.pick, nmove);
      $('[data-add]',b).onclick=()=>{ list.push({kind:'Notice',ref:'[REF]',dateShort:'[DATE]',date:'[DATE]',subject:'[SUBJECT]',salutation:'To all wards,',body:'[Body.]',fields:'',stamp:''}); i=list.length-1; P.redraw(); };
      $('[data-del]',b)?.addEventListener('click',e=>{ if(!twoClick(e.currentTarget)) return; list.splice(i,1); i=Math.max(0,i-1); P.redraw(); }); },
    onSave:async()=>{ S.notices=list; try { await saveSettings(); } catch(e){ S.notices=savedN; throw e; } savedN=clone(list); noticeSel=i; pages.notices(); },
    snap:()=>({l:list, i}), restore:v=>{ list.splice(0, list.length, ...v.l); i=Math.min(v.i, list.length-1); live(); },
    onRevert:()=>{ list.splice(0, list.length, ...clone(savedN||[])); i=Math.min(Math.max(i,0), list.length-1); live(); },
    onCancel:()=>{ S.notices=savedN; if(page==='notices') pages.notices(); },
    onClose:()=>{ if(S.notices===list && JSON.stringify(list)!==JSON.stringify(savedN)){ S.notices=savedN; if(page==='notices') pages.notices(); } }});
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
  const tabs=()=>`<div class="tabs">${PAGES.map(([k,l])=>`<button class="${k===tab?'on':''}" data-tab="${k}">${K(l)}</button>`).join('')}<button data-manage>캐릭터, 비밀번호 관리 →</button></div>`;
  const varRow=v=>{ const [k,type,label,def,unit,min,max,step]=v, own=D().vars[tab]?.[k] ?? (type==='font'?D().vars[tab]?.['k-'+k]:undefined), val=varOf(tab,k);
    const ctl = type==='color' ? `<input type="color" data-v="${k}" value="${safeColor(val)||def}">`
      : type==='font' ? `<span class="fpair"><select data-v="${k}" aria-label="영어">${Object.keys(FONTS).map(f=>`<option ${f===val?'selected':''}>${f}</option>`).join('')}</select><select data-ko="${k}" aria-label="한국어">${KO_FONTS.map(f=>`<option ${f===koOf(tab,k)?'selected':''}>${f}</option>`).join('')}</select></span>`
      : `<span style="display:flex;gap:6px;align-items:center"><input type="range" data-v="${k}" min="${min}" max="${max}" step="${step}" value="${val}" style="width:120px"><span style="width:44px;text-align:right">${val}${unit}</span></span>`;
    return `<div class="var${own!==undefined?' set':''}"><span>${esc(K(label))}</span>${ctl}${own!==undefined?`<button class="lk" data-reset="${k}" title="${tab==='common'?'기본값으로':'모든 페이지 값 사용'}">되돌리기</button>`:'<span class="lk" style="text-decoration:none;color:#B0B0B0">—</span>'}</div>`; };
  const slot=(k,label)=>{ const src=IMG(k); return `<div class="slot"><span class="thumb" style="${src?`background-image:url('${esc(src)}')`:''}"></span><span>${esc(K(label))}<br><span style="color:#8A8A8A;font-size:10.5px">${src?'이미지 사용 중':'기본 모양'}</span><br><span style="color:#8A8A8A;font-size:10px" data-hint="${esc(k)}"></span></span><span style="display:flex;gap:10px"><button class="lk" data-up="${k}">${src?'바꾸기':'올리기'}</button>${src?`<button class="lk" data-rm="${k}">지우기</button>`:''}</span></div>`; };
  const draw=()=>{ const slots=IMGS.filter(x=>x[1]===tab), texts=TEXTS.filter(x=>x[1]===tab), tagged=UI_TEXT.filter(x=>x[0].split(' ').includes(tab)), uis=tagged.filter(x=>x[0].split(' ')[0]===tab), shared=tagged.filter(x=>x[0].split(' ')[0]!==tab);
    return tabs()+`<div style="padding-top:14px">${tab==='common'?'<p class="help">모든 페이지에 적용됩니다. 페이지별로 바꾼 값(굵게 표시)과 등록자의 꾸미기가 우선합니다.</p>':`<p class="help">이 페이지에만 적용됩니다.${tab==='loading'?' <button class="lk" data-preview>로딩 화면 보기</button>':''}</p>`}
      <h5>색</h5>${VARS.filter(v=>v[1]==='color').map(varRow).join('')}
      <h5>글꼴</h5><p class="help">왼쪽은 영어, 오른쪽은 한국어 글꼴입니다.</p>${VARS.filter(v=>v[1]==='font').map(varRow).join('')}
      <h5>크기</h5>${VARS.filter(v=>v[1]==='size'&&(v[0]!=='scale'||tab==='file'||tab==='common')).map(varRow).join('')}
      <h5>이미지</h5><p class="help">올린 이미지가 해당 요소를 대체합니다. 색을 지정하는 요소는 그 색이 이미지에 곱하기로 입혀집니다.</p>
      ${tab==='file'?(()=>{ const I=D().idx||{}; return `<h5>인덱스 탭 (기본값)</h5><p class="help">모든 파일 페이지에 적용되는 기본값입니다. 캐릭터별 꾸미기 설정이 우선합니다.</p>
        ${IDX_SZ.map(([k,l,def,lo,hi,st])=>{ const v=num(I[k],def,lo,hi); return `<div class="var${I[k]!==undefined?' set':''}"><span>${l}</span><input type="range" data-isz="${k}" min="${lo}" max="${hi}" step="${st}" value="${v}"><span>${v}</span></div>`; }).join('')}
        <div style="display:flex;gap:14px;margin:6px 0"><button class="lk" data-itmix>↻ 무작위 배치</button>${Object.keys(I).length?'<button class="lk" data-itreset>모두 초기화</button>':''}</div>
        ${SECTIONS.map((x,k)=>{ const a=tabAdj({},k); return `<div class="item"><div class="item-h"><span>${pad(k+1)} ${esc(x[1])}</span></div>
          <div class="var"><span>기울기</span><input type="range" data-itr="${k}" min="-15" max="15" step=".5" value="${a.r}"><span>${a.r}°</span></div>
          <div class="var"><span>가로 위치</span><input type="range" data-itx="${k}" min="-20" max="60" step="1" value="${a.x}"><span>${a.x}</span></div></div>`; }).join('')}`; })():''}
      ${slot(tab==='common'?'bg':'bg@'+tab, tab==='common'?'배경 질감':'배경 질감 (이 페이지만)')}${slots.map(x=>slot(x[0],x[2])).join('')}
      ${texts.length||tagged.length?`<h5>화면 글자 (${texts.length+tagged.length})</h5><p class="help">왼쪽은 영어 화면, 오른쪽은 한국어 화면에 표시됩니다. 한국어 칸을 비우면 영어가 표시됩니다. {n}처럼 중괄호로 묶인 부분은 숫자나 이름으로 바뀌므로 그대로 두세요.</p>
        <div class="r2" style="margin-bottom:2px"><span class="help" style="margin:0">en</span><span class="help" style="margin:0">ko</span></div>
        ${texts.map(([k,,l,def])=>{ const v=D().texts[k]??def; return `<label style="margin-top:8px">${esc(K(l))}</label><div class="r2" style="margin:2px 0 5px"><input type="text" data-tx="${k}" data-tl="en" value="${esc(LGet(v,'en'))}" placeholder="${esc(def||'(비어 있음)')}"><input type="text" data-tx="${k}" data-tl="ko" value="${esc(LGet(v,'ko'))}" placeholder="(비우면 영어)"></div>`; }).join('')}
        ${texts.length&&uis.length?'<div style="height:8px"></div>':''}
        ${tab==='common'?`<h5>설정 옮기기</h5><p class="help">디자인, 화면 글자, 공지, 스크립트를 파일로 내보내거나 가져옵니다. 캐릭터 기록은 포함되지 않으며, 가져오면 현재 설정을 덮어씁니다.</p>
        <div style="display:flex;gap:14px"><button class="lk" data-exp>내보내기</button><button class="lk" data-imp>가져오기</button></div><div data-xbox style="margin-top:8px"></div>`:''}
        ${[uis,shared].map((g,j)=>g.length?`${j&&uis.length+texts.length?'<p class="help" style="margin-top:14px">공통 글자 (모든 페이지에 적용)</p>':''}${g.map(([,en])=>{ const o=D().ui[en]||{}; return `<div class="r2" style="margin:5px 0"><input type="text" data-ui="${esc(en)}" data-ul="en" value="${esc(o.en||'')}" placeholder="${esc(en)}"><input type="text" data-ui="${esc(en)}" data-ul="ko" value="${esc(o.ko!=null?o.ko:(UI_KO[en]||''))}" placeholder="(비우면 영어)"></div>`; }).join('')}`:'').join('')}`:''}</div>`; };
  const liveUp=()=>{ dirty=true; loadFonts(); refreshFrame(); };
  panel({title:'페이지 디자인', sub:'관리자', draw, keep:true, clear:true, saveLabel:'디자인 저장',
    bind:(b,P)=>{
      $('.ed-b',P.el.parentNode).style.padding='0 20px 24px';
      $$('[data-tab]',b).forEach(x=>x.onclick=()=>{ tab=x.dataset.tab; P.redraw(); goDesignPage(tab); });
      $('[data-manage]',b).onclick=()=>{ if(dirty){ P.msg('먼저 디자인을 저장하거나 취소하세요.'); return; } closePanel(true); openManage(); };
      $$('[data-v]',b).forEach(x=>{ x.oninput=()=>{ const v=D().vars; v[tab]=v[tab]||{}; const def=VARS.find(q=>q[0]===x.dataset.v); v[tab][x.dataset.v]=def[1]==='size'?+x.value:x.value; liveUp(); if(def[1]==='size') x.nextElementSibling.textContent=x.value+def[4]; };
        x.onchange=()=>P.redraw(); });
      $$('[data-ko]',b).forEach(x=>{ x.oninput=()=>{ const v=D().vars; v[tab]=v[tab]||{}; v[tab]['k-'+x.dataset.ko]=x.value; liveUp(); }; x.onchange=()=>P.redraw(); });
      $$('[data-reset]',b).forEach(x=>x.onclick=()=>{ delete D().vars[tab][x.dataset.reset]; delete D().vars[tab]['k-'+x.dataset.reset]; liveUp(); P.redraw(); });
      $$('[data-up]',b).forEach(x=>x.onclick=async()=>{ try { const bgK=x.dataset.up.startsWith('bg'); const g=await getImage({title:'이미지 — '+K(x.dataset.up), max:bgK?2000:IMG_MAX, ...(bgK?{aspect:null, spec:{long:1920, note:'화면 크기에 따라 가장자리가 잘림'}}:keySpec(x.dataset.up, K(x.dataset.up)))}); if(!g) return; D().images[x.dataset.up]=g.src; liveUp(); P.redraw(); } catch(e){ P.msg(e.message); } });
      $$('[data-rm]',b).forEach(x=>x.onclick=()=>{ delete D().images[x.dataset.rm]; liveUp(); P.redraw(); });
      $$('[data-tx]',b).forEach(x=>x.onchange=()=>{ const k=x.dataset.tx, def=(TEXTS.find(t=>t[0]===k)||[])[3]??'', T0=D().texts; const cur=T0[k]??def; let v={en:LGet(cur,'en'), ko:LGet(cur,'ko')}; v[x.dataset.tl]=x.value.trim(); /* 고친 값이 기본값을 덮음. 비워도 기본값으로 돌아가지 않음 */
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
        const box=$('[data-xbox]',b); box.innerHTML=`<p class="help">파일이 다운로드되지 않으면 아래 내용을 모두 복사해 따로 보관하세요.</p><textarea rows="5" readonly style="width:100%;font-size:11px">${esc(json)}</textarea><button class="lk" data-copy>모두 복사</button>`;
        $('[data-copy]',box).onclick=async()=>{ const t=$('textarea',box); t.select(); try { await navigator.clipboard.writeText(json); P.msg('복사했습니다.'); } catch(e){ try { document.execCommand('copy'); P.msg('복사했습니다.'); } catch(x){ P.msg('직접 선택해서 복사하세요.'); } } };
        try { const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([json],{type:'application/json'})); a.download='domus-settings-'+new Date().toISOString().slice(0,10)+'.json'; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1000); } catch(e){} });
      $('[data-imp]',b)?.addEventListener('click',()=>{ const box=$('[data-xbox]',b);
        box.innerHTML=`<p class="help">내보낸 파일을 선택하거나 복사한 내용을 붙여 넣으세요.</p><input type="file" accept=".json,application/json" data-ifile><textarea rows="4" data-itext style="width:100%;margin-top:6px;font-size:11px" placeholder="여기에 붙여 넣기"></textarea><button class="btn" data-igo style="margin-top:6px">가져와서 저장</button>`;
        $('[data-ifile]',box).onchange=async e=>{ const f=e.target.files[0]; if(f) $('[data-itext]',box).value=await f.text(); };
        $('[data-igo]',box).onclick=async e=>{ let o; try { o=JSON.parse($('[data-itext]',box).value); } catch(x){ P.msg('파일 내용을 읽지 못했습니다.'); return; }
          if(!o || o.domus!=='settings' || !o.settings || typeof o.settings!=='object'){ P.msg('Domus 설정 파일이 아닙니다.'); return; }
          if(!twoClick(e.currentTarget,'한 번 더 누르면 지금 설정을 덮어씀')) return;
          try { S=o.settings; D(); loadFonts(); await saveSettings(); dirty=false; P.msg('가져와서 저장했습니다.'); route(true); P.redraw(); } catch(x){ P.msg(x.message); } }; });
      $$('[data-ui]',b).forEach(x=>x.onchange=()=>{ const ui=D().ui, en=x.dataset.ui, o={...(ui[en]||{})}; o[x.dataset.ul]=x.value.trim(); /* 비워도 그대로 저장 */
        if(Object.keys(o).length) ui[en]=o; else delete ui[en]; dirty=true; route(true); });
    },
    onSave:async()=>{ await saveSettings(); dirty=false; backup=clone(D()); },
    onRevert:()=>{ S.design=clone(backup); dirty=false; loadFonts(); route(true); },
    snap:()=>({d:D()}), restore:v=>{ S.design=v.d; dirty=true; loadFonts(); route(true); },
    onCancel:()=>{ if(dirty){ S.design=backup; loadFonts(); route(true); } },
    onClose:()=>{ if(loadHold){ loadHold=false; if(page==='loading') route(); } }});
}

/* ================= 스크립트 쓰기 페이지 (관리자): 블로그 글쓰기처럼 넓은 화면에서 NPC 하나를 쓰고 고침 =================
   #write/new = 새 NPC, #write/3 = 4번째 NPC 고치기. 저장하기 전까지는 작업본(writeWork)에만 있음 */
/* ----- 스크립트 쓰기 -----
   #write/new · #write/n  : NPC 정보(이름, 역할, 프로필)와 그 NPC의 스크립트 목록(순서, 묶음, 삭제)
   #write/n/new · #write/n/아이디 : 스크립트 한 편(제목, 개요, 등장인물, 조건 등 + 장면과 선택지). 한 편씩 따로 저장 */
const SCENE_ENDS = [['next','다음 장면으로'],['pick','하나 고르기'],['all','모두 보기'],['cond','조건별 결과'],['end','끝']];
const RES_SIGNS = ['+++','++','+','-','--','---'];
const scrTags = () => { const t=S.scriptTags||{}; return {cond:[...(t.cond||[])], res:[...(t.res||[])], cast:[...(t.cast||[])], qa:[...(t.qa||[])]}; };
const parseCond = v => { v=String(v||'').trim().replace(/^\[|\]$/g,'').trim(); if(!v) return null; let m=v.match(/^(.+?)\s*:\s*(.+)$/); if(m) return {n:m[1].trim(), v:m[2].trim()};
  m=v.match(/^(.+?)\s+([<>≤≥=]?\s*\d[\w%+-]*)$/); if(m) return {n:m[1].trim(), v:m[2].replace(/\s+/g,'')}; return {n:v}; };
const parseRes = (v, sig='+') => { v=String(v||'').trim(); if(!v) return []; const out=[]; let m;
  const re=/([+-]{1,3})\s*([A-Za-z][\w'’ .]*?)(?=\s+[+-]|\s*$)|([A-Za-z][\w'’ .]*?)\s*([+-]{1,3})(?=\s|$)/g;
  while((m=re.exec(v))){ if(m[1]) out.push({n:m[2].trim(), s:m[1]}); else out.push({n:m[3].trim(), s:m[4]}); }
  return out.length ? out : [{n:v, s:sig}]; };
/* 글 붙여넣기 형식 → 머리 칸 + 장면 */
const SCENE_SAMPLE = `Title: Whitney at the gate
Group: FIRST MEETING
Summary: Whitney turns up at the orphanage and wants a tour.
Cast: Whitney, Bailey
Where: Domus Orphanage
Needs: Whitney love 10+

# 1 (모두 보기)
Whitney leans on the gate. "So this is where you live?"
> Show the kitchen → 2
> [Defiant] Tell her to leave (+Rage -Love) → 3
→ 4

# 2
WHITNEY: Is that all you eat?
→ 1

# 3 (조건별 결과)
You stand in the way.
? [Athletics: Challenging] → 4
? [Athletics: Easy] (++Rage) → 4

# 4
Bailey's door opens.
→ @Bailey's office`;
function parseScenes(txt){
  const head={}, scenes=[]; let cur=null, buf=[];
  const HK={title:'title','제목':'title',group:'grp','묶음':'grp',summary:'summary','개요':'summary',cast:'chars','등장인물':'chars',where:'where','장소':'where',when:'when','시간':'when',needs:'needs','조건':'needs',passage:'passage',id:'sid',place:'place',lead:'lead',mentioned:'ment',order:'gord',event:'ev',since:'since',updated:'upd',removed:'rem',hist:'hist',koseen:'koseen',kinds:'kinds'};
  const ENDK={'다음 장면으로':'next','next':'next','하나 고르기':'pick','pick':'pick','모두 보기':'all','all':'all','조건별 결과':'cond','조건':'cond','cond':'cond','끝':'end','end':'end'};
  const target = t => { t=String(t||'').trim(); if(!t || /^(끝|end)$/i.test(t)) return {to:''}; if(t[0]==='@') return {to:'@', toName:t.slice(1).trim()}; if(t[0]==='!') return {to:'!', toName:t.slice(1).trim()}; return {to:t.replace(/^#\s*/,'')}; };
  const flush = () => { if(cur) cur.text=buf.join('\n').replace(/^\n+|\n+$/g,''); buf=[]; };
  const parts = l => { let rest=l, cond=[], res=[], m; const arrow=rest.match(/\s*(?:→|->)\s*([^→]*)$/); let tg={to:''}; if(arrow){ tg=target(arrow[1]); rest=rest.slice(0,arrow.index); }
    while((m=rest.match(/^\s*(?:\[([^\]]+)\]|⟦([^⟧]*)⟧)/))){ const c=m[2]!=null?{code:m[2].trim()}:parseCond(m[1]); if(c) cond.push(c); rest=rest.slice(m[0].length); }
    while((m=rest.match(/\s*\(([^()]*[+-][^()]*)\)\s*$/))){ res=parseRes(m[1]).concat(res); rest=rest.slice(0,m.index); }
    return {text:rest.trim(), cond, res, ...tg}; };
  for(const raw of String(txt).replace(/\r\n?/g,'\n').split('\n')){ const l=raw.replace(/\s+$/,''); let m;
    if((m=l.match(/^#\s*([^\s(]+)\s*(.*?)\s*(?:\(([^)]+)\))?\s*$/))){ flush(); cur={id:m[1], title:m[2]||'', text:'', end:'', choices:[], outs:[], next:''}; if(m[3]&&ENDK[m[3].trim()]) cur.end=ENDK[m[3].trim()]; scenes.push(cur); continue; }
    if(!cur && !scenes.length && (m=l.match(/^([A-Za-z가-힣]+)\s*:\s*(.*)$/)) && HK[m[1].toLowerCase()]){ const k=HK[m[1].toLowerCase()]; if(k==='hist'){ try { const v=JSON.parse(m[2]); if(Array.isArray(v)) head.hist=v; } catch(e){} continue; } head[k]= (k==='chars'||k==='ment') ? m[2].split(/[,，]/).map(x=>x.trim()).filter(Boolean) : m[2].trim(); continue; }
    if(!cur && l.trim()){ cur={id:'1', title:'', text:'', end:'', choices:[], outs:[], next:''}; scenes.push(cur); }
    if(!cur) continue;
    if((m=l.match(/^>\s*(.*)$/))){ const p=parts(m[1]); cur.choices.push({text:p.text, cond:p.cond, res:p.res, to:p.to, toName:p.toName||''}); continue; }
    if((m=l.match(/^\?\s*(.*)$/))){ const p=parts(m[1]); cur.outs.push({cond:p.cond, res:p.res, to:p.to, toName:p.toName||''}); continue; }
    if((m=l.match(/^(?:→|->)\s*(.*)$/))){ const t=target(m[1]); cur.next=t.to; cur.nextName=t.toName||''; continue; }
    buf.push(l); }
  flush();
  scenes.forEach(sc=>{ if(!sc.end) sc.end = sc.choices.length ? 'pick' : sc.outs.length ? 'cond' : sc.next ? 'next' : 'end'; });
  return {head, scenes};
}
function scenesToText(row, lang){ const g=v=>isLV(v)?String(v[lang]??''):lang==='en'?String(v??''):LGet(v,lang), /* 한 언어만 있는 글(문자열)은 그 언어일 때만 */ h=row.head||{}, out=[];
  [['Title',g(h.title)],['Group',row.grp||''],['Summary',g(h.summary)],['Cast',(h.chars||[]).join(', ')],['Where',g(h.where)],['When',g(h.when)],['Needs',g(h.needs)],['Passage',g(h.passage)]].forEach(([k,v])=>{ if(String(v).trim()) out.push(`${k}: ${v}`); });
  const tg=(to,name)=> !to ? '끝' : to[0]==='@' ? '@'+(name||'') : to[0]==='!' ? '!'+(name||'') : to;
  (row.body?.scenes||[]).forEach(sc=>{ const end=sceneEnd(sc); out.push('', `# ${sc.id}${sc.title?' '+g(sc.title):''}${end==='all'||end==='cond'?` (${end==='all'?'모두 보기':'조건별 결과'})`:''}`); if(g(sc.text)) out.push(g(sc.text));
    if(end==='pick'||end==='all') (sc.choices||[]).forEach(c=>out.push(`> ${(c.cond||[]).map(x=>condSrc(x)+' ').join('')}${g(c.text)}${(c.res||[]).length?' ('+c.res.map(resTxt).join(' ')+')':''} → ${tg(c.to,c.toName)}`));
    if(end==='cond') (sc.outs||[]).forEach(c=>out.push(`? ${(c.cond||[]).map(x=>condSrc(x)+' ').join('')}${(c.res||[]).length?'('+c.res.map(resTxt).join(' ')+') ':''}→ ${tg(c.to,c.toName)}`));
    if((end==='next'||end==='all') && sc.next) out.push(`→ ${tg(sc.next,sc.nextName)}`); });
  return out.join('\n').trim(); }

/* ===== 스크립트 내보내기: 저장된 글 → 붙여넣기 양식(올릴 때와 같은 글). 번역해서 그대로 올리면 한국어 칸만 채워짐 ===== */
function scrExportText(rows, lang='en'){ const g=v=>isLV(v)?String(v[lang]??v.en??''):String(v??''); let lastNpc=null;
  return rows.map(r=>{ const h=r.head||{}, out=[];
    if(!h.place){ const n=npcsRaw().find(x=>x.id===r.npc), nm=n?String(L(n.name,'en')||''):''; if(nm && nm!==lastNpc){ out.push('NPC: '+nm); lastNpc=nm; } }
    [['ID',r.id||''],['Title',g(h.title)],['Place',h.place||''],['Group',r.grp||''],['Order',h.gord!=null?String(h.gord):''],['Summary',g(h.summary)],['Cast',(h.chars||[]).join(', ')],['Lead',h.lead||''],['Mentioned',(h.ment||[]).join(', ')],['Event',h.ev||''],['Where',g(h.where)],['When',g(h.when)],['Needs',g(h.needs)],['Passage',g(h.passage)],['Since',h.since||''],['Updated',h.upd||''],['Removed',h.rem||''],['Kinds',h.kinds||'']]
      .forEach(([k,v])=>{ if(String(v).trim()) out.push(`${k}: ${v}`); });
    return out.join('\n')+'\n\n'+scenesToText({...r, grp:'', head:{}}, lang); }).join('\n\n=====\n\n')+'\n'; }
const hasKoText = r => (r.body?.scenes||[]).some(x=>String(LGet(x.text,'ko')||'').trim());
async function scrExport(ids, name){ ids=[...new Set(ids)]; if(!ids.length){ toast('내보낼 스크립트가 없습니다.'); return; }
  let koOnly=false, rows=null, busy=false, xl='en';
  const fname = () => `${String(name||'scripts').replace(/[^\w가-힣-]+/g,'_')}_${xl}_${new Date().toISOString().slice(0,10)}.md`;
  panel({title:'스크립트 내보내기', sub:`${ids.length}편`, draw:()=>{ const list=rows?rows.filter(r=>!koOnly||!hasKoText(r)):null;
      return `<p class="help">올릴 때 쓰는 붙여넣기 양식(영어)입니다. 번역한 파일을 쓰는 언어 '한국어'로 업로드하면 같은 스크립트의 한국어 칸만 채워지고 영어는 그대로 남습니다. ID 줄, 장면(#) 수, 선택지(&gt;) 수는 바꾸지 마세요.</p>
      <div style="display:flex;gap:14px;align-items:center;margin:8px 0"><label>언어 <select data-xl><option value="en" ${xl==='en'?'selected':''}>English</option><option value="ko" ${xl==='ko'?'selected':''}>한국어</option></select></label>
      <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-xko ${koOnly?'checked':''}> 한국어가 없는 것만</label></div>
      <p class="help">업데이트 도구에서 비교할 때는 English와 한국어 파일을 둘 다 받아 두세요. 한국어 파일 이름에는 _ko_가 붙습니다.</p>
      ${!rows?`<p class="help">불러오는 중… <span data-xn>0</span> / ${ids.length}</p>`:`<p class="help">${list.length}편</p>
      <div style="display:flex;gap:14px;margin:6px 0"><button type="button" class="lk" data-xdl>파일로 받기</button><button type="button" class="lk" data-xcp>모두 복사</button></div>
      <textarea readonly rows="14" style="width:100%;font-size:11px" data-xt>${esc(list.length>300?scrExportText(list.slice(0,300),xl)+'\n…(나머지는 파일로 받기)':scrExportText(list,xl))}</textarea>`}`; },
    bind:(b,P)=>{
      $('[data-xko]',b).onchange=e=>{ koOnly=e.target.checked; P.redraw(); };
      $('[data-xl]',b).onchange=e=>{ xl=e.target.value; P.redraw(); };
      if(!rows && !busy){ busy=true; const got={}; let i=0;
        pool(ids, 6, async id=>{ const r=SCR.full[id]||await api.scriptGet(id); if(r){ got[id]=r; SCR.full[id]=r; } i++; const x=document.querySelector('[data-xn]'); if(x) x.textContent=i; })
          .then(()=>{ rows=ids.map(id=>got[id]).filter(Boolean); P.redraw(); }); }
      const txt=()=>scrExportText(rows.filter(r=>!koOnly||!hasKoText(r)), xl);
      $('[data-xdl]',b)?.addEventListener('click',()=>{ try { const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([txt()],{type:'text/markdown'})); a.download=fname(); document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1000); P.msg('파일을 받았습니다. 안 받아졌으면 [모두 복사]를 쓰세요.'); } catch(e){ P.msg('파일로 받지 못했습니다. [모두 복사]를 쓰세요.'); } });
      $('[data-xcp]',b)?.addEventListener('click',async()=>{ try { await navigator.clipboard.writeText(txt()); P.msg('복사했습니다.'); } catch(e){ const t=$('[data-xt]',b); t.select(); try { document.execCommand('copy'); P.msg('복사했습니다.'); } catch(x){ P.msg('복사하지 못했습니다.'); } } }); }});
}
document.addEventListener('click', async e=>{ const t=e.target; if(!t.closest) return; let x;
  if(t.closest('[data-nexpsel],[data-sexpn]') && !SCR.idx){ try { SCR.idx=await api.scriptIndex(); } catch(er){ SCR.idx=[]; } }
  if((x=t.closest('[data-sexp]'))){ const id=x.dataset.sexp, r=SCR.full[id]||(SCR.idx||[]).find(y=>y.id===id); scrExport([id], r?L(r.head?.title??r.title,'en'):'script'); return; }
  if(t.closest('[data-nexpsel]') && NW){ const ns=NW.list.filter(n=>NW.sel.has(n._k)&&n.id).map(n=>npcsRaw().find(x=>x.id===n.id)).filter(Boolean); scrExport(ns.flatMap(r=>idxForNpc(r).map(e=>e._id)).filter(Boolean), ns.length===1?L(ns[0].name,'en'):`${ns.length} NPCs`); return; }
  if((x=t.closest('[data-sexpn]'))){ const raw=npcsRaw()[+x.dataset.sexpn]; if(!raw) return; scrExport(idxForNpc(raw).map(e=>e._id).filter(Boolean), L(raw.name,'en')); } });

let writeWork = null; // NPC: {key, k, c, rows, order}  스크립트: {key, k, row}
/* NPC 여러 명을 고친 뒤 한 번에 저장: 저장 안 한 NPC 작업을 번호별로 보관 */
const WD = {};
const isNpcW = W => !!W && String(W.key||'').startsWith('npc:') && W.base!==undefined;
const wdDirty = W => isNpcW(W) && mgrSig(W)!==W.base;
const wdStash = () => { const W=writeWork; if(!isNpcW(W)) return; if(wdDirty(W)) WD[W.key]=W; else delete WD[W.key]; };
const wdList = () => { wdStash(); return Object.values(WD); };
window.addEventListener('beforeunload', e=>{ if(wdList().length || scrDirty()){ e.preventDefault(); e.returnValue=''; } });
/* 예전 버그로 한쪽 언어 칸에 첫 글자만 남은 값({en:'W', ko:'WINTER'}) 찾아 고치기 */
const lvFix = v => { if(!isLV(v)||v.en==null||v.ko==null) return null; const e=String(v.en), k=String(v.ko), up=x=>x.toUpperCase();
  if(e.length===1 && k.length>1 && up(k).startsWith(up(e))) return {ko:k}; if(k.length===1 && e.length>1 && up(e).startsWith(up(k))) return {en:e}; return null; };
const npcFixes = () => { let n=0; const l=clone(npcsRaw()).map(c=>{ for(const f of Object.keys(c)){ const x=lvFix(c[f]); if(x){ c[f]=x; n++; } } return c; }); return {n, l}; };
const blankNpc = () => ({name:'',role:'',place:'',edit:'',source:'',relations:'',profile:'',events:[]});
const newNpcId = () => 'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const writeMsg = (f, t) => { const m=$('.wr-msg',f); if(!m) return; m.textContent=t; clearTimeout(writeMsg.t); writeMsg.t=setTimeout(()=>{ m.textContent=''; },5000); };
const growTA = t => { t.style.height='auto'; t.style.height=(t.scrollHeight+2)+'px'; };
const wrLang = () => `<span class="edl" role="group" aria-label="쓰는 언어"><span>쓰는 언어</span>${[['en','English'],['ko','한국어']].map(([l,n])=>`<button type="button" data-wl="${l}" aria-pressed="${l===EDL}">${n}</button>`).join('')}</span>`;
/* 예전 형식(설정 안 events) → 스크립트 한 편씩 */
const legacyRow = (npc, e, ord) => ({id:null, npc, grp:L(e.group,'en')||'EVENTS', ord, head:{title:e.title||'', where:e.where||'', when:e.when||'', needs:e.needs||'', passage:e.passage||'', summary:'', chars:[]}, body:{scenes:[{id:'1', title:'', text:e.text||'', end:'end', choices:[], outs:[], next:''}]}, links:[]});
const findText = (row, npcName) => { const vals=[]; const add=v=>{ if(isLV(v)) Object.values(v).forEach(x=>vals.push(x)); else if(Array.isArray(v)) v.forEach(add); else if(v!=null && typeof v!=='object') vals.push(v); };
  const h=row.head||{}; [npcName,row.grp,h.title,h.summary,h.chars,h.where,h.when,h.needs,h.passage].forEach(add);
  (row.body?.scenes||[]).forEach(sc=>{ add(sc.title); add(sc.text); [...(sc.choices||[]),...(sc.outs||[])].forEach(c=>{ add(c.text); (c.cond||[]).forEach(x=>add(condTxt(x))); (c.res||[]).forEach(x=>add(resTxt(x))); }); });
  return vals.map(String).join('\n').toLowerCase(); };
const linksOf = row => { const s=new Set(); (row.body?.scenes||[]).forEach(sc=>{ [sc.next, ...(sc.choices||[]).map(c=>c.to), ...(sc.outs||[]).map(c=>c.to)].forEach(t=>{ if(t && t[0]==='@' && t.length>1) s.add(t.slice(1)); }); }); return [...s]; };

pages.write = async (id, sub) => {
  if(!isAdmin()){ toLogin(); return; }
  if(id==='bulk') return writeBulk();
  if(id==='npc') return writeNpcs();
  if(id==='set'){ history.replaceState(null,'','#write/s'); return writeTable(); } /* 보기 설정은 스크립트 페이지 [settings]에서 (보면서 고침) */
  if(id==='qa') return writeQaTab();
  if(id==='terms') return writeTerms();
  if(id==='s'||id==='console'||id===undefined||id==='') return writeTable();
  /* NPC 정보 수정은 콘솔 NPC 탭에서 (따로 있던 NPC 수정 화면 대신) */
  const toNpcTab = k => { if(!NW) nwStart(); const n=npcsRaw()[k], key=n&&(n.id||('r'+k)); if(key && NW.list.some(x=>x._k===key)){ NW.cur=key; NW.open.add(key); } history.replaceState(null,'','#write/npc'); return writeNpcs(); };
  if(id==='n') return toNpcTab(npcsRaw()[+sub]?+sub:(scriptSel>=0?scriptSel:0));
  /* 예전 묶음·Q&A 화면 주소는 콘솔 탭으로 */
  if(id==='g'){ history.replaceState(null,'','#write/s'); return writeTable(); }
  if(id==='q'){ history.replaceState(null,'','#write/qa'); return writeQaTab(); }
  if(false){ const l=npcsRaw(); if(sub==='new' || !l.length) return writeNpc(-1,'n'); const kk=l[+sub]?+sub:(scriptSel>=0&&l[scriptSel]?scriptSel:0); return writeNpc(kk,id); }
  const list=npcsRaw(), k=(id==='new'||id===undefined||id===''||isNaN(+id)||!list[+id]) ? -1 : +id;
  if(k>=0 && sub && sub.startsWith('qa-')) return writeQa(k, sub.slice(3));
  if(k>=0 && sub) return writeScript(k, sub);
  return toNpcTab(k);
};

/* 여러 편 한 번에: ===== 로 나눈 블록마다 스크립트(# 장면) 또는 Q&A(Q:). NPC: 줄은 다음 블록에도 이어짐 */

/* 붙여넣기 업로드 본체: 붙여넣기 화면과 탐색기 + 가 같이 씀 */
async function bulkRun(W, items, newN, msg){ W.hold=[]; const todo=items.filter(x=>x.ok&&(x.npc||x.place||x.kind==='qa')&&x.act!=='skip'); let firstSid=null, done=0; const fail=[];
      { const strip=({events, ...y})=>y, used=[...new Set(todo.map(x=>x.npc))];
        if(newN.length || npcsRaw().some(x=>!x.id && used.some(nm=>sameName(x,nm)))){ const l=npcsRaw().map(x=>(!x.id && used.some(nm=>sameName(x,nm)))?{...x, id:newNpcId()}:x).map(strip); newN.forEach(nm=>l.push(strip({...blankNpc(), id:newNpcId(), name:LSet('',EDL,nm)}))); const old=S.npcs; S.npcs=l; try { await saveSettings(); } catch(x){ S.npcs=old; throw x; } } }
      const list=npcsRaw(), npcOf=nm=>list.find(x=>sameName(x,nm));
      const cache={}, rowsOf=(id,kind)=>{ const key=kind+':'+id; if(!cache[key]) cache[key]=kind==='qa'?api.qaList(id).catch(()=>[]):api.scriptList(id).catch(()=>[]); return cache[key]; }; /* 동시에 불러도 한 번만 받음 */
      const t=scrTags(); let dirty=false; const addT=(arr,v)=>{ v=String(v||'').trim(); if(v && !arr.some(x=>x.toLowerCase()===v.toLowerCase())){ arr.push(v); dirty=true; } };
      const low = v => String(v||'').trim().toLowerCase(), shapeFail=[];
      /* 6편씩 동시에 저장 (차례로 보내면 수백 편에 몇 분). 순번은 저장 전에 목록에 먼저 넣어 겹치지 않게 */
      await pool(todo, 6, async it=>{ const n=it.place?{id:'place:'+it.place, name:it.place}:(npcOf(it.npc)||(it.kind==='qa'?{id:'', name:''}:null)); if(!n || (!n.id && it.kind!=='qa')){ fail.push(it.n); return; }
        try {
          const rows=await rowsOf(n.id, it.kind), last=rows[rows.length-1];
          if(it.kind==='script'){ const p=it.p, h={title:'',summary:'',where:'',when:'',needs:'',passage:'',chars:[]};
            for(const kk of ['title','summary','where','when','needs','passage']) if(p.head[kk]!==undefined) h[kk]=LSet('',EDL,p.head[kk]);
            if(p.head.chars) h.chars=p.head.chars;
            /* 게임 버전 기록 (업데이트 도구가 넣음): 처음 나온 버전 · 마지막으로 바뀐 버전 · 빠진 버전 · 바뀐 줄 */
            for(const kk of ['since','upd','rem','kinds']) if(p.head[kk]) h[kk]=String(p.head[kk]);
            if(Array.isArray(p.head.hist)) h.hist=p.head.hist;
            if(it.place){ h.place=it.place; if(p.head.lead) h.lead=p.head.lead; if(p.head.ment) h.ment=p.head.ment; if(p.head.ev) h.ev=String(p.head.ev); if(p.head.gord!==undefined && p.head.gord!=='') h.gord=/=/.test(String(p.head.gord))?String(p.head.gord):+p.head.gord; }
            const same=it.act==='new'?null:it.act==='over'?(rows.find(r=>r.id===it.target)||it.moved||null):W.over?(rows.find(r=>p.head.passage && low(L(r.head?.passage,'en'))===low(p.head.passage)) || rows.find(r=>low(L(r.head?.title,'en'))===low(p.head.title) || low(L(r.head?.title,'ko'))===low(p.head.title))):null;
            let merged=false, body={scenes:p.scenes.map(x=>({...x, title:x.title?LSet('',EDL,x.title):'', text:LSet('',EDL,x.text), choices:x.choices.map(c=>({...c, text:LSet('',EDL,c.text)}))}))};
            if(same){ /* 같은 스크립트를 다른 언어로 올리면 그 언어 칸만 채우고 나머지 언어는 그대로 둠 */
              const old=(await api.scriptGet(same.id).catch(()=>null))||{}, os=old.body?.scenes||[], ns=p.scenes, oh=old.head||same.head||{};
              /* 빠진 스크립트 표시만 (본문 없이 ID·Removed 줄): 글은 그대로 두고 표시만 붙임 */
              if(!ns.length){ if(!p.head.rem || !old.id){ fail.push(it.n); return; } const row={...old, head:{...oh, rem:String(p.head.rem)}}; row.links=linksOf(row); row.find=findText(row, L(n.name)); await api.saveScript(auth.pw, row); scrDrop(n.id); done++; return; }
              const shape=os.length===ns.length && os.every((o,i)=>(o.choices||[]).length===(ns[i].choices||[]).length);
              const has=(o,lg)=>!!(LGet(o.text,lg)||(o.choices||[]).some(c=>LGet(c.text,lg))||(o.title&&LGet(o.title,lg)));
              const other=EDL==='en'?'ko':'en';
              if(shape && EDL!=='en' && W.koMode!=='file'){ /* 사이트의 한국어가 올릴 글과 다르면 (내보낸 뒤 사이트에서 고쳤으면) 먼저 물음 */
                const diff=os.reduce((a,o,i)=>{ const x=ns[i]; const vis=x=>String(x||'').replace(/⟦[^⟧]*⟧/g,'').replace(/\s+/g,' ').trim(), d=(t,v)=>{ const c=LGet(t,EDL); return c && v && vis(c)!==vis(v); }; /* 조건 코드는 게임 따라 바뀌므로 보이는 글만 비교 */ return a+(d(o.text,x.text)?1:0)+(o.choices||[]).filter((c,j)=>d(c.text,x.choices[j].text)).length; },0);
                if(diff && !W.koMode && !(p.head.koseen && koSeen(os,EDL)===p.head.koseen)){ (W.hold=W.hold||[]).push({it, why:'kodiff', n:diff, title:p.head.title}); return; } }
              if(!shape && EDL==='en' && os.some(o=>has(o,'ko')) && !W.koLoss){ (W.hold=W.hold||[]).push({it, why:'koloss', n:os.filter(o=>has(o,'ko')).length, title:p.head.title}); return; }
              if(shape){ const keepSite=EDL!=='en' && W.koMode==='site', put=(t,v)=>keepSite && LGet(t,EDL) ? t : LSet(t||'',EDL,v);
                /* 영어로 올리면 조건·결과·이어질 곳도 새 글 것으로 (게임이 바뀐 것 반영), 다른 언어 칸은 그대로 */
                body={scenes:os.map((o,i)=>{ const x=ns[i]; const base=EDL==='en'?{...x}:{...o}; return {...base, title:x.title?put(o.title||'',x.title):(o.title||''), text:put(o.text||'',x.text), choices:(EDL==='en'?x.choices:(o.choices||[])).map((c,j)=>({...c, text:put((o.choices||[])[j]?.text||'',x.choices[j].text)}))}; })};
                for(const kk of ['title','summary','where','when','needs']) if(p.head[kk]!==undefined){ h[kk]=oh[kk]||''; if(!(EDL!=='en' && low(p.head[kk])===low(LGet(oh[kk],'en')))) h[kk]=keepSite&&LGet(oh[kk],EDL)?oh[kk]:LSet(oh[kk]||'',EDL,p.head[kk]); }
                if(oh.passage && !(EDL==='en' && p.head.passage)) h.passage=oh.passage;
                /* 분류(나오는 NPC·장소·순서·event): 영어로 다시 올리면 새 글 것, 다른 언어면 그대로 */
                for(const kk of ['chars','lead','ment','gord','ev','place','kinds']) if(oh[kk]!==undefined && !(EDL==='en' && p.head[kk]!==undefined)) h[kk]=oh[kk];
                merged=true; }
              else if(EDL!=='en'){ shapeFail.push(p.head.title); return; }
              else { /* 구조가 바뀐 영어 (한국어 없거나 찹이 확인함): 다른 언어 칸은 장면 글이 같은 것만 옮김 */
                const pool=new Map(); os.forEach(o=>{ const k=String(LGet(o.text,'en')||'').trim(); if(k && has(o,other) && !pool.has(k)) pool.set(k,o); });
                body.scenes.forEach((x,i)=>{ const o=pool.get(String(ns[i].text||'').trim()); if(!o) return; x.text=LSet(x.text,other,LGet(o.text,other)); if(o.title) x.title=LSet(x.title||'',other,LGet(o.title,other)); if((o.choices||[]).length===x.choices.length) x.choices.forEach((c,j)=>{ c.text=LSet(c.text,other,LGet(o.choices[j].text,other)); }); });
                for(const kk of ['title','summary','where','when','needs']) if(oh[kk] && LGet(oh[kk],other)) h[kk]=LSet(h[kk]||'',other,LGet(oh[kk],other)); }
              /* 버전 기록은 쌓음: 지난 버전들의 바뀐 줄 + 이번 것 */
              if(oh.since && !h.since) h.since=oh.since; if(oh.upd && !h.upd) h.upd=oh.upd; if(oh.rem && !p.head.rem && !h.rem && !(EDL==='en')) h.rem=oh.rem;
              if(Array.isArray(oh.hist)){ const k=x=>JSON.stringify([x.v,x.s,x.o,x.n]); const seen=new Set((h.hist||[]).map(k)); h.hist=[...oh.hist.filter(x=>!seen.has(k(x))), ...(h.hist||[])]; if(!h.hist.length) delete h.hist; } }
            const row={id:same?same.id:null, npc:n.id, grp:merged&&!(EDL==='en'&&p.head.grp)?same.grp:(it.place?(p.head.grp||''):(p.head.grp||same?.grp||last?.grp||'EVENTS')).toUpperCase(), ord:same?same.ord:(last?last.ord:0)+1, head:h,
              body, links:[]};
            row.links=linksOf(row); row.find=findText(row, L(n.name));
            row.body.scenes.forEach(x=>[...(x.choices||[]),...(x.outs||[])].forEach(c=>{ (c.cond||[]).forEach(z=>addT(t.cond,z.n)); (c.res||[]).forEach(z=>addT(t.res,z.n)); })); (h.chars||[]).forEach(z=>addT(t.cast,z));
            if(!same) rows.push(row); const id=await api.saveScript(auth.pw, row); row.id=id; scrDrop(n.id); if(same?.npc && same.npc!==n.id) scrDrop(same.npc); firstSid=firstSid||id; }
          else { const p=it.p, lg=it.lang||EDL, h={tags:p.head.tags||[]}; for(const kk of ['date','credit','ref']) if(p.head[kk]) h[kk]=p.head[kk];
            const same=it.act==='new'?null:it.act==='over'?(rows.find(r=>r.id===it.target)||null):(W.over&&h.ref)?rows.find(r=>r.head?.ref===h.ref):null, os=same?.body?.steps||[], keep=os.length===p.steps.length;
            const row={id:same?same.id:null, npc:n.id, grp:(p.head.grp||same?.grp||last?.grp||'').toUpperCase(), ord:same?same.ord:(last?last.ord:0)+1, head:same?{...same.head, ...h}:h,
              body:{steps:p.steps.map((x,i)=>{ let q=LSet(keep?os[i].q||'':'',lg,x.q), a=LSet(keep?os[i].a||'':'',lg,x.a); if(x.kq) q=LSet(q,'ko',x.kq); if(x.ka) a=LSet(a,'ko',x.ka); return {q,a}; })}};
            row.find=qaFindText(row, n.name); (row.head.tags||[]).forEach(v=>addT(t.qa,v));
            if(!same) rows.push(row); const id=await api.saveQa(auth.pw, row); row.id=id; qaDrop(n.id);
            /* 예전 방식(NPC마다 따로 저장)으로 들어간 같은 글은 지움 */
            if(same && h.ref){ for(const d of rows.filter(r=>r!==same && r.id && r.head?.ref===h.ref)){ await api.deleteQa(auth.pw, d.id).catch(()=>{}); rows.splice(rows.indexOf(d),1); } } }
          done++;
        } catch(x){ console.warn(x); fail.push(it.n); }
        if(done%5===0) msg(`업로드 중… ${done} / ${todo.length}`); });
      if(dirty){ const old=S.scriptTags; S.scriptTags=t; try { await saveSettings(); } catch(x){ S.scriptTags=old; console.warn(x); } }
      return {done, fail, shapeFail, firstSid, hold:W.hold}; }
/* 업데이트 도구가 내보내기 때 본 한국어 묶음의 지문. 사이트 한국어가 그대로면 같은 값 → 차이는 게임 변경 때문이니 묻지 않음 */
const koVis = x => String(x||'').replace(/⟦[^⟧]*⟧/g,'').replace(/\s+/g,' ').trim();
const fnv = t => { let h=0x811c9dc5; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,0x01000193)>>>0; } return h; };
const koSeen = (scenes, lg) => { const set=new Set(); (scenes||[]).forEach(o=>{ [o.text, ...(o.choices||[]).map(c=>c.text)].forEach(t=>{ const v=koVis(LGet(t,lg)); if(v) set.add(v); }); }); let h=0; set.forEach(v=>{ h=(h+fnv(v))>>>0; }); return h.toString(16); };
/* 올리다 멈춘 글: 한국어가 지워지거나(구조 바뀐 영어) 사이트 한국어와 다를 때. 찹이 고르면 그 글만 다시 올림 */
function bulkHoldUI(f, W, hold, msg){ let hb=$('.bk-hold',f); if(!hb){ hb=document.createElement('div'); hb.className='bk-hold'; $('.wr-msg',f)?.after(hb); }
  const loss=hold.filter(x=>x.why==='koloss'), diff=hold.filter(x=>x.why==='kodiff'), names=l=>l.slice(0,8).map(x=>'‘'+esc(x.title)+'’').join(', ')+(l.length>8?' …':'');
  hb.innerHTML=(loss.length?`<div class="bk-hit bk-open"><p><b>한국어가 있는데 장면 구조가 바뀐 글 ${loss.length}편은 올리지 않았습니다.</b> ${names(loss)}</p>
      <p class="wr-help">그대로 올리면 영어 장면 글이 같은 곳만 한국어가 남고, 나머지 장면의 한국어는 빠집니다. 업데이트 도구가 만든 한국어 파일을 이어서 올리면 다시 채워집니다.</p>
      <button type="button" class="btn ghost" data-hgo="loss">이 ${loss.length}편도 올리기</button></div>`:'')
    +(diff.length?`<div class="bk-hit bk-open"><p><b>사이트의 한국어가 올릴 파일과 다른 글 ${diff.length}편은 올리지 않았습니다.</b> ${names(diff)}</p>
      <p class="wr-help">내보낸 뒤 사이트에서 한국어를 고쳤을 수 있습니다.</p>
      <button type="button" class="btn ghost" data-hgo="site">사이트 한국어 유지, 빈 칸만 채우기</button> <button type="button" class="btn ghost" data-hgo="file">파일 한국어로 덮기</button></div>`:'');
  $$('[data-hgo]',hb).forEach(b=>b.onclick=async()=>{ const k=b.dataset.hgo, l=(k==='loss'?loss:diff).map(x=>x.it); $$('[data-hgo]',hb).forEach(x=>x.disabled=true);
    const r=await bulkRun({...W, koLoss:k==='loss'||W.koLoss, koMode:k==='loss'?W.koMode:k}, l, [], msg).catch(e=>({done:0, fail:[e.message], shapeFail:[], hold:[]}));
    const rest=hold.filter(x=>!l.includes(x.it)).concat(r.hold||[]); msg(`${r.done}편 더 올렸습니다.${r.fail.length?` 실패 ${r.fail.length}편`:''}`); if(rest.length) bulkHoldUI(f, W, rest, msg); else hb.innerHTML=''; }); }

/* 올리기 전 확인: 같은 NPC에 같은 제목 · 비슷한 제목(띄어쓰기·기호·철자 조금 다름)이 있는지, 올리는 글끼리 겹치는지.
   찾은 글마다 it.hit = {kind:'same'|'like', rows:[{id,title,grp}], dup}, it.act = 'over'|'new'|'skip' (고르기 전 null), it.target = 덮어쓸 id */
const tNorm = v => String(v||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const tGrams = s => { const g=new Map(); for(let i=0;i<s.length-1;i++){ const k=s.slice(i,i+2); g.set(k,(g.get(k)||0)+1); } return g; };
const tSim = (a, b) => { if(!a||!b) return 0; if(a===b) return 1; if(a.length<2||b.length<2) return 0; const A=tGrams(a), B=tGrams(b); let n=0; A.forEach((v,k)=>{ n+=Math.min(v,B.get(k)||0); }); return 2*n/(a.length+b.length-2); };
const itTitle = it => it.kind==='qa' ? String(it.p.steps[0]?.q||'').split('\n')[0] : String(it.p.head.title||'');
async function bulkCheck(items){
  const list=npcsRaw(), cache={}, low=v=>String(v||'').trim().toLowerCase();
  const rowsOf=(id,kind)=>{ const key=kind+':'+id; if(!cache[key]) cache[key]=(kind==='qa'?api.qaList(id):api.scriptList(id)).catch(()=>[]); return cache[key]; };
  const seen={};
  for(const it of items){ it.hit=null; it.act=null; it.target=null; if(!it.ok || !(it.npc||it.place)) continue;
    const n=it.place?{id:'place:'+it.place}:list.find(x=>sameName(x,it.npc)), t=itTitle(it), nt=tNorm(t), key=(n?.id||it.npc||it.place)+'|'+it.kind+'|'+nt;
    const dup=seen[key]; seen[key]=seen[key]||it.n;
    const rows=n?.id ? await rowsOf(n.id, it.kind) : [];
    /* 내보낸 파일(ID 줄)을 다시 올리면 묻지 않고 그 스크립트의 지금 언어 칸만 채움 */
    if(it.kind==='script' && it.p.head.sid && rows.some(r=>r.id===it.p.head.sid)){ it.act='over'; it.target=it.p.head.sid; continue; }
    /* 게임에서 장소·NPC가 바뀐 글: ID로 찾아 그 글을 옮김 (새로 하나 더 만들지 않음) */
    if(it.kind==='script' && it.p.head.sid){ const g=await api.scriptGet(it.p.head.sid).catch(()=>null); if(g){ it.act='over'; it.target=g.id; it.moved=g; continue; } }
    const rt=r=>it.kind==='qa'?String(L(r.body?.steps?.[0]?.q,'en')||'').split('\n')[0]:String(L(r.head?.title,'en')||''), rtk=r=>it.kind==='qa'?LGet(r.body?.steps?.[0]?.q,'ko'):LGet(r.head?.title,'ko');
    const same=rows.filter(r=>(it.kind==='script' && it.p.head.passage && low(L(r.head?.passage,'en'))===low(it.p.head.passage)) || low(rt(r))===low(t) || (rtk(r) && low(rtk(r))===low(t)));
    const like=same.length?[]:rows.filter(r=>{ const a=tNorm(rt(r)); return a===nt || tSim(a,nt)>=0.85; });
    const pick=same.length?same:like;
    if(pick.length || dup) it.hit={kind:same.length?'same':pick.length?'like':'dup', dup, rows:pick.slice(0,5).map(r=>({id:r.id, title:rt(r), grp:r.grp||'', row:r}))};
  }
  return items.filter(x=>x.hit);
}
/* 비교: 지금 있는 글과 올릴 글을 줄 단위로 (같은 줄은 흐리게, 빠진 줄 / 새 줄 표시) */
const itLines = it => it.kind==='qa' ? it.p.steps.flatMap(x=>['Q: '+x.q, 'A: '+x.a]).join('\n').split('\n')
  : [it.p.head.summary?'Summary: '+it.p.head.summary:'', ...it.p.scenes.flatMap(x=>['# '+x.id, ...String(x.text||'').split('\n'), ...(x.choices||[]).map(c=>'> '+c.text)])].filter(Boolean);
const rowLines = (r, kind, lg) => kind==='qa' ? (r.body?.steps||[]).flatMap(x=>['Q: '+LGet(x.q,lg), 'A: '+LGet(x.a,lg)]).join('\n').split('\n')
  : [LGet(r.head?.summary,lg)?'Summary: '+LGet(r.head?.summary,lg):'', ...(r.body?.scenes||[]).flatMap(x=>['# '+x.id, ...String(LGet(x.text,lg)||'').split('\n'), ...(x.choices||[]).map(c=>'> '+LGet(c.text,lg))])].filter(Boolean);
function lineDiff(a, b){ const n=a.length, m=b.length; if(n*m>400000) return null; const d=Array.from({length:n+1},()=>new Uint16Array(m+1));
  for(let i=n-1;i>=0;i--) for(let j=m-1;j>=0;j--) d[i][j]=a[i].trim()===b[j].trim()?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);
  const out=[]; let i=0,j=0; while(i<n&&j<m){ if(a[i].trim()===b[j].trim()){ out.push([0,a[i]]); i++; j++; } else if(d[i+1][j]>=d[i][j+1]) out.push([-1,a[i++]]); else out.push([1,b[j++]]); }
  while(i<n) out.push([-1,a[i++]]); while(j<m) out.push([1,b[j++]]); return out; }
async function bulkDiffHTML(it, target, lg){ let r=it.hit.rows.find(x=>x.id===target)?.row; if(!r) return '';
  if(it.kind==='script'){ r=(await api.scriptGet(target).catch(()=>null))||r; }
  const a=rowLines(r, it.kind, lg), b=itLines(it), df=lineDiff(a,b);
  if(!df) return '<p class="mute">글이 길어 줄 비교는 생략합니다.</p>';
  const ch=df.filter(x=>x[0]).length;
  return `<div class="bk-df"><p class="mute">${ch?`다른 줄 ${ch}개 · <span class="bk-o">− 지금 있는 글에만</span> · <span class="bk-n">+ 올릴 글에만</span>`:'내용이 같습니다.'}</p>${df.map(([k,s])=>`<div class="${k<0?'bk-o':k>0?'bk-n':'bk-s'}">${k<0?'−':k>0?'+':'&nbsp;'} ${esc(s)||'&nbsp;'}</div>`).join('')}</div>`; }
/* 탐색기 + : TEXT 칸에서 바로 쓰거나 파일로 올림 (붙여넣기 양식 그대로, NPC·묶음은 보던 것으로 채움) */
const scrNewForm = (npcName, grp, qa) => `<div class="si-ed"><span class="si-msg mute" role="status"></span>
  <div class="mute" style="margin-bottom:6px">NPC ${esc(npcName)}${grp?' · 묶음 '+esc(grp):''}</div>
  <textarea class="wr-ta" data-sntxt rows="18" style="width:100%" placeholder="${qa?esc(QA_SAMPLE):'붙여넣기 양식 그대로 입력하거나 파일을 끌어다 놓습니다.'}"></textarea>
  <label class="lk" style="display:inline-block;margin-top:8px;cursor:pointer">파일 불러오기<input type="file" data-snfile accept=".md,.txt,text/plain" multiple hidden></label></div>`;
function scrNewBind(f, npcName, grp, close){
  const ta=$('[data-sntxt]',f), m=$('.si-msg',f), say=t=>{ if(m) m.textContent=t; };
  const addFiles = async fl => { const ts=[]; for(const x of fl) ts.push(await x.text()); if(!ts.length) return; ta.value=(ta.value.trim()?ta.value.replace(/\s+$/,'')+'\n=====\n':'')+ts.map(t=>t.trim()).join('\n=====\n'); say(`${ts.length}개 파일을 불러왔습니다.`); };
  $('[data-snfile]',f)?.addEventListener('change',e=>addFiles([...e.target.files]));
  ta.addEventListener('dragover',e=>e.preventDefault()); ta.addEventListener('drop',e=>{ if(!e.dataTransfer?.files?.length) return; e.preventDefault(); addFiles([...e.dataTransfer.files]); });
  $('[data-sncancel]',f)?.addEventListener('click',()=>{ if(scrAsk()) close(); });
  $('[data-snup]',f)?.addEventListener('click',async e=>{ const b=e.currentTarget; let txt=ta.value; if(!txt.trim()){ say('입력한 내용이 없습니다.'); return; }
    if(!/^\s*(NPC|Place)\s*:/mi.test(txt)) txt='NPC: '+npcName+'\n'+txt;
    const items=bulkParse(txt); items.forEach(it=>{ if(it.p && grp && !it.p.head.grp) it.p.head.grp=grp; });
    if(!items.some(x=>x.ok&&(x.npc||x.place))){ say('읽을 수 있는 글이 없습니다. 스크립트는 제목과 장면, Q&A는 Q:와 A: 줄이 있는지 확인하세요.'); return; }
    b.disabled=true; say('제목 확인 중…');
    const hits=await bulkCheck(items).catch(()=>[]);
    if(hits.length){ b.disabled=false; if(m){ m.innerHTML=`같거나 비슷한 제목이 있어 올리지 않았습니다: ${hits.slice(0,5).map(x=>'‘'+esc(itTitle(x))+'’').join(', ')}${hits.length>5?' …':''} <button type="button" class="lk" data-sngo>올리기 화면에서 비교하고 고르기</button>`;
        $('[data-sngo]',m).onclick=()=>{ scrClose(); writeWork={key:'bulk', txt, items:null, over:true, busy:false, needRead:true}; location.hash='#write/bulk'; }; } return; }
    say('업로드 중…');
    try { const r=await bulkRun({over:true}, items, [], say);
      const t=`${r.done}편 업로드했습니다.${r.fail.length?` 실패 ${r.fail.length}편`:''}${r.shapeFail.length?` 영문과 구조가 달라 저장하지 않은 것 ${r.shapeFail.length}편`:''}${r.hold.length?` 한국어 확인이 필요해 올리지 않은 것 ${r.hold.length}편 (콘솔의 올리기 화면에서 올리세요)`:''}`;
      if(!r.fail.length && !r.shapeFail.length && !r.hold.length){ close(true); if(r.firstSid) await goScript(r.firstSid); setTimeout(()=>toast(t),300); } else { b.disabled=false; say(t); } }
    catch(x){ b.disabled=false; say(x.message); } });
}

function bulkParse(txt){
  const blocks=String(txt).replace(/\r\n?/g,'\n').split(/^={5,}\s*$/m); let npc=''; const out=[];
  blocks.forEach((b,bi)=>{ if(!b.trim()) return; const m=b.match(/^\s*NPC\s*:\s*(.+)$/mi); if(m) npc=m[1].trim();
    const body=b.replace(/^\s*NPC\s*:.*$/mi,'');
    const isQa=/^\s*(Q|질문)\s*\d*\s*:/mi.test(body) && !/^#\s*\S/m.test(body);
    if(isQa){ const p=parseQa(body); out.push({n:bi+1, npc, kind:'qa', p, title:String(p.steps[0]?.q||'').split('\n')[0], ok:p.steps.length>0}); }
    else { const p=parseScenes(body), place=String(p.head.place||'').trim(); out.push({n:bi+1, npc:place?'':npc, place, kind:'script', p, title:p.head.title||'', ok:!!(p.head.title&&p.scenes.length) || !!(p.head.rem&&p.head.sid&&!p.scenes.length)}); } });
  return out; }
/* Q&A 보관소 json(dolqa 형식) → Q&A 블록. 변환은 브라우저 안에서만 */
const DQ_TAG = {'其他NPC':'Other NPC'};
const dqTag = t => { t=String(t||'').trim(); if(DQ_TAG[t]) return DQ_TAG[t]; return t.replace(/^[^\x00-\x7F]+\s*/,'').trim() || t; };
const dqPosts = arr => (Array.isArray(arr)?arr:[]).filter(p=>p && Array.isArray(p.qa||p.qna_list) && !p.is_private).map(p=>({
  tags:[...new Set((p.tags||[]).map(dqTag).filter(Boolean))], grp:String(p.version||'').trim(), date:String(p.reply_time||'').trim(), credit:String(p.credit||p.credit_text||'').trim(), ref:String(p.id||''),
  steps:(p.qa||p.qna_list).map(x=>({q:String(x.q??x.en_q??'').trim(), a:String(x.a??x.en_a??'').trim(), kq:String(x.ko_q??'').trim(), ka:String(x.ko_a??'').trim()})).filter(x=>x.q||x.a||x.kq||x.ka) }));
/* 보관소 글 하나 = Q&A 하나. 주인은 태그 중 사이트에 있는 첫 NPC(없으면 비움), 나머지 NPC는 태그로 보임 */
function dqItems(posts){ const l=npcsRaw(); return posts.map((p,i)=>({n:i+1, npc:p.tags.find(t=>l.some(x=>sameName(x,t)))||'', kind:'qa', lang:'en', p:{head:{grp:p.grp, tags:p.tags, date:p.date, credit:p.credit, ref:p.ref}, steps:p.steps}, title:String(p.steps[0]?.q||'').split('\n')[0], ok:p.steps.length>0})); }
const dqTagList = posts => { const c={}; posts.forEach(p=>p.tags.forEach(t=>c[t]=(c[t]||0)+1)); return Object.entries(c).sort((a,b)=>b[1]-a[1]); };
/* 기본 체크: 파일의 글을 모두 덮는 최소 NPC (Bailey·Eden 파일이면 둘만) */
const dqCover = (posts, ok) => { let rest=posts.filter(p=>p.tags.some(ok)); const pick=[]; while(rest.length && pick.length<6){ const t=dqTagList(rest).map(x=>x[0]).find(t=>ok(t)&&!pick.includes(t)); if(!t) break; pick.push(t); rest=rest.filter(p=>!p.tags.includes(t)); } return pick; };
const bulkAll = W => W.txt.trim()?bulkParse(W.txt):null;  /* 스크립트 글만. Q&A 보관소 json은 따로(W.dq) */
const sameName = (x, nm) => [L(x.name,'en'),L(x.name,'ko')].some(v=>String(v||'').trim().toLowerCase()===String(nm||'').trim().toLowerCase());
function writeBulk(){
  const W = (writeWork && writeWork.key==='bulk') ? writeWork : (writeWork={key:'bulk', txt:'', items:null, over:true, busy:false});
  const npcs=npcsRaw();
  const items=W.items||[], bad=items.filter(x=>!x.ok||(!x.npc&&!x.place)), newN=[...new Set(items.filter(x=>x.npc&&!x.place&&!npcs.some(n=>sameName(n,x.npc))).map(x=>x.npc))];
  const big=W.txt.length>1500000;
  const hits=items.filter(x=>x.hit), open=hits.filter(x=>!x.act), nSame=hits.filter(x=>x.hit.kind==='same').length, nLike=hits.filter(x=>x.hit.kind==='like').length, nDup=hits.filter(x=>x.hit.dup).length;
  const KIND={same:'같은 제목 있음', like:'비슷한 제목 있음', dup:'올리는 글끼리 제목 겹침'};
  const hitRow = (x, i) => !x.hit ? '' : `<div class="bk-hit${x.act?'':' bk-open'}"><span class="bk-k">${KIND[x.hit.kind]}</span>${x.hit.rows.map(r=>` ‘${esc(r.title)}’${r.grp?` <span class="mute">${esc(r.grp)}</span>`:''}`).join(',')}${x.hit.dup?` <span class="mute">· ${x.hit.dup}번과 같은 제목</span>`:''}
      <select data-bact="${i}" aria-label="처리"><option value="">고르기</option>${x.hit.rows.map(r=>`<option value="over:${esc(r.id)}" ${x.act==='over'&&x.target===r.id?'selected':''}>덮어쓰기${x.hit.rows.length>1?': '+esc(r.title):''}</option>`).join('')}<option value="new" ${x.act==='new'?'selected':''}>따로 추가</option><option value="skip" ${x.act==='skip'?'selected':''}>건너뛰기</option></select>
      ${x.hit.rows.length?`<button type="button" class="lk" data-bdiff="${i}">비교</button>`:''}<div data-bdf="${i}"></div></div>`;
  const allBtns = (k, lab) => `<span class="bk-all">${lab} 모두: ${k!=='dup'?`<button type="button" class="lk" data-ball="${k}|over">덮어쓰기</button> · `:''}<button type="button" class="lk" data-ball="${k}|new">따로 추가</button> · <button type="button" class="lk" data-ball="${k}|skip">건너뛰기</button></span>`;
  const f = wrMount('up','script','wr-page', `${header('script')}<main class="mainw">
    <div class="crumb"><span><a href="#${viewNow}" data-wback>← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">${TT(P_SCRIPTS)}UPLOAD\\</span></span>${wrLang()}</div>
    <div class="wr">
      ${mgrNav(-2,true)}
      <p class="wr-help">스크립트와 Q&amp;A를 여러 편 한 번에 넣습니다. 편마다 <b>=====</b> 줄로 나누고, 첫 편에 <b>NPC:</b> 줄을 씁니다. NPC: 줄은 다음 NPC: 줄이 나올 때까지 이어집니다. 지금 쓰는 언어(${EDL==='ko'?'한국어':'English'}) 칸에 들어갑니다.</p>
      <label class="wr-help"><input type="file" data-bfile accept=".md,.txt,.json,text/plain,application/json" multiple> 파일에서 불러오기 (여러 개 가능, Q&amp;A 보관소 .json도 가능)</label>
      ${W.dq?`<div class="wr-help">Q&amp;A 보관소 파일: 글 ${W.dq.length}개 <button type="button" class="btn ghost" data-dqclr>비우기</button><p class="wr-help">글마다 한 번만 저장하고, 태그에 있는 NPC의 Q&amp;A에 모두 보입니다. 아직 없는 NPC는 나중에 그 NPC를 만들면 보입니다. 같은 글을 다시 올리면 덮어씁니다.</p><p><b>넣을 Q&amp;A ${W.dq.length}편</b> <span class="mute">아래 [모두 업로드]로 올라갑니다.</span></p></div>`:''}
      ${big?`<p class="wr-help">불러온 글: ${(W.txt.length/1e6).toFixed(1)}MB (너무 길어 화면에는 안 띄움) <button type="button" class="btn ghost" data-bclr>비우기</button></p>`:`<textarea class="wr-ta" data-btxt rows="14" style="overflow:auto;max-height:50vh" placeholder="NPC: Bailey&#10;Title: …&#10;# 1&#10;…&#10;=====&#10;Title: …">${esc(W.txt)}</textarea>`}
      ${W.items?`<h3 class="wr-h">읽은 결과: 스크립트 ${items.filter(x=>x.kind==='script').length}편, Q&amp;A ${items.filter(x=>x.kind==='qa').length}편</h3>
        ${newN.length?`<p class="wr-help">없는 NPC라 새로 만듭니다: ${newN.map(esc).join(', ')}</p>`:''}
        ${W.checking?'<p class="wr-help">같은 제목이 있는지 확인 중…</p>':hits.length?`<div class="bk-sum"><p><b>먼저 고를 것 ${open.length}편</b> <span class="mute">같은 제목 ${nSame} · 비슷한 제목 ${nLike}${nDup?` · 올리는 글끼리 겹침 ${nDup}`:''}</span></p><p class="wr-help">글마다 덮어쓰기 / 따로 추가 / 건너뛰기를 고릅니다. [비교]로 지금 있는 글과 무엇이 다른지 볼 수 있습니다. 덮어쓰기는 지금 쓰는 언어(${EDL==='ko'?'한국어':'English'}) 칸만 바꿉니다.</p>${nSame?allBtns('same','같은 제목'):''}${nLike?allBtns('like','비슷한 제목'):''}${hits.some(x=>x.hit.kind==='dup')?allBtns('dup','겹치는 제목'):''}</div>`:''}
        ${bad.length?`<p class="wr-help" style="color:var(--accent)">저장하지 않는 블록 ${bad.length}개: ${bad.slice(0,30).map(x=>`${x.n}번(${!x.npc&&!x.place?'NPC·장소 없음':x.kind==='qa'?'질문 없음':'제목이나 # 장면 없음'})`).join(', ')}${bad.length>30?' …':''}</p>`:''}
        <div class="wr-help" style="max-height:40vh;overflow:auto;border-top:1px solid var(--line)">${items.map(x=>`<div style="display:grid;grid-template-columns:5ch 14ch 5ch minmax(0,1fr) auto;gap:8px;padding:3px 0;border-bottom:1px dotted var(--line)${x.ok&&(x.npc||x.place)?'':';opacity:.5'}"><span>${x.n}</span><span>${esc(x.place?'@'+x.place:(x.npc||'—'))}</span><span>${x.kind==='qa'?'Q&amp;A':''}</span><span>${esc(x.title||'(제목 없음)')}</span><span>${x.kind==='script'?x.p.scenes.length+'장면':x.p.steps.length+'문답'}</span></div>${hitRow(x, items.indexOf(x))}`).join('')}</div>`:''}
    </div>
    <div class="wr-bar"><span class="wr-msg" role="status"></span><button type="button" class="btn ghost" data-bread>읽어 보기</button><button type="button" class="btn" data-bsave ${((W.items&&items.length>bad.length)||(W.dq||[]).length)&&!W.busy&&!W.checking&&!open.length?'':'disabled'} ${open.length?`title="같거나 비슷한 제목 ${open.length}편을 먼저 고르세요"`:''}>모두 업로드</button></div></main>`);
  const msg = t => writeMsg(f,t);
  mgrNavBind(f, ()=>!!W.txt.trim());
  $('[data-wback]',f).onclick=e=>{ e.preventDefault(); writeWork=null; location.hash='#'+viewNow; };
  $('[data-btxt]',f)?.addEventListener('input',e=>{ W.txt=e.target.value; W.items=null; });
  $('[data-bclr]',f)?.addEventListener('click',()=>{ W.txt=''; W.items=null; writeBulk(); });
  $('[data-dqclr]',f)?.addEventListener('click',()=>{ W.dq=null; W.dqPick=null; writeBulk(); });
  $$('[data-dqt]',f).forEach(b=>b.onchange=()=>{ const t=b.dataset.dqt; W.dqPick=b.checked?[...W.dqPick,t]:W.dqPick.filter(x=>x!==t); writeBulk(); });
  /* 같은/비슷한 제목: 하나씩 또는 한꺼번에 고르기, 비교 */
  const readCheck = async () => { W.checking=true; writeBulk(); try { await bulkCheck(W.items||[]); } catch(x){ console.warn(x); } W.checking=false; if(writeWork===W) writeBulk(); };
  const setAct = (x, v) => { if(!v){ x.act=null; x.target=null; } else if(v.startsWith('over:')){ x.act='over'; x.target=v.slice(5); } else { x.act=v; x.target=null; } };
  $$('[data-bact]',f).forEach(sl=>sl.onchange=()=>{ const x=items[+sl.dataset.bact]; setAct(x, sl.value); sl.closest('.bk-hit').classList.toggle('bk-open', !x.act);
    const left=items.filter(y=>y.hit&&!y.act).length, sb=$('[data-bsave]',f), sm=$('.bk-sum b',f); if(sm) sm.textContent=`먼저 고를 것 ${left}편`; if(sb){ sb.disabled=!!left||W.busy; sb.title=left?`같거나 비슷한 제목 ${left}편을 먼저 고르세요`:''; } });
  $$('[data-ball]',f).forEach(b=>b.onclick=()=>{ const [k,v]=b.dataset.ball.split('|'); items.filter(x=>x.hit&&x.hit.kind===k).forEach(x=>setAct(x, v==='over'?(x.hit.rows.length===1?'over:'+x.hit.rows[0].id:x.act==='over'?'over:'+x.target:''):v)); writeBulk(); });
  $$('[data-bdiff]',f).forEach(b=>b.onclick=async()=>{ const i=+b.dataset.bdiff, x=items[i], box=$(`[data-bdf="${i}"]`,f); if(box.innerHTML){ box.innerHTML=''; return; }
    box.innerHTML='<p class="mute">불러오는 중…</p>'; box.innerHTML=await bulkDiffHTML(x, x.act==='over'?x.target:x.hit.rows[0].id, EDL); });
  if(W.needRead && W.txt.trim()){ W.needRead=false; W.items=bulkAll(W); readCheck(); return; }
  $$('[data-wl]',f).forEach(b=>b.onclick=()=>{ EDL=b.dataset.wl; writeBulk(); });
  $('[data-bfile]',f).onchange=async e=>{ const fs=[...e.target.files]; let ts=await Promise.all(fs.map(x=>x.text()));
    const js=ts.map(t=>{ if(!/^\s*\[/.test(t)) return null; try { const d=dqPosts(JSON.parse(t)); return d.length?d:null; } catch(x){ return null; } });
    if(js.some(Boolean)){ W.dq=(W.dq||[]).concat(...js.filter(Boolean)); if(!W.dqPick) W.dqPick=dqCover(W.dq, t=>npcs.some(n=>sameName(n,t))); ts=ts.filter((t,i)=>!js[i]); }
    if(!ts.length){ writeBulk(); return; } W.txt=(W.txt.trim()?W.txt.replace(/\s+$/,'')+'\n=====\n':'')+ts.map(t=>t.trim()).join('\n=====\n'); W.items=bulkAll(W); readCheck(); };
  $('[data-bread]',f).onclick=()=>{ if($('[data-btxt]',f)) W.txt=$('[data-btxt]',f).value; if(!W.txt.trim()&&!W.dq){ msg('붙여넣을 글이 없습니다.'); return; } W.items=bulkAll(W); readCheck(); };
  /* 모두 업로드: 붙여넣은 스크립트와 체크한 Q&A 보관소 글을 한 번에 */
  $('[data-bsave]',f).onclick=async e=>{ const btn=e.currentTarget, qi=dqItems(W.dq||[]), all=[...items.filter(x=>x.ok&&(x.npc||x.place)&&x.act!=='skip'), ...qi]; if(items.some(x=>x.hit&&!x.act)){ msg('같거나 비슷한 제목을 먼저 고르세요.'); return; } if(!all.length){ msg('올릴 글이 없습니다.'); return; }
    const nSkip=items.filter(x=>x.act==='skip').length, nOver=items.filter(x=>x.act==='over').length;
    const nn=newN; /* Q&A 태그로는 NPC를 새로 만들지 않음 */
    W.busy=true; btn.disabled=true; msg(`업로드 중… 0 / ${all.length}`);
    try { const {done, fail, shapeFail, firstSid, hold}=await bulkRun(W, all, nn, msg); if(hold.length) bulkHoldUI(f, W, hold, msg); if(qi.length){ Object.keys(QA.list).forEach(x=>delete QA.list[x]); QA.counts=null; QA.find={}; }
      const upMsg=`${done}편 업로드했습니다.${nOver?` (덮어쓴 것 ${nOver}편)`:''}${nSkip?` 건너뛴 것 ${nSkip}편.`:''}${fail.length?` 실패 ${fail.length}편: ${fail.slice(0,20).join(', ')}번`:''}${shapeFail.length?` 장면이나 선택지 수가 영문과 달라 저장하지 않은 것 ${shapeFail.length}편: ${shapeFail.slice(0,10).join(', ')}`:''}`;
      msg(upMsg+(hold.length?` 확인할 것 ${hold.length}편은 아래에서 고르세요.`:'')); if(!fail.length && !shapeFail.length && !hold.length){ if(firstSid){ writeWork=null; await goScript(firstSid); setTimeout(()=>toast(upMsg),300); }
        else if(qi.length){ const j=npcsRaw().findIndex(n=>sameName(n,qi[0].npc)); writeWork=null; if(qaDrop && npcsRaw()[j]?.id) qaDrop(npcsRaw()[j].id); location.hash='#qa/'+Math.max(0,j); setTimeout(()=>toast(upMsg),300); } }
    } catch(x){ msg(x.message); } finally { W.busy=false; btn.disabled=false; } };
  $('[data-dqsave]',f)?.addEventListener('click',async e=>{ const btn=e.currentTarget, qi=dqItems(W.dq||[],W.dqPick||[]); if(!qi.length) return;
    const nn=[...new Set(qi.map(x=>x.npc).filter(nm=>!npcsRaw().some(n=>sameName(n,nm))))];
    W.busy=true; btn.disabled=true;
    try { const {done, fail}=await bulkRun(W, qi, nn, msg); msg(`Q&A ${done}편 업로드했습니다.${fail.length?` 실패 ${fail.length}편`:''}`); }
    catch(x){ msg(x.message); } finally { W.busy=false; btn.disabled=false; } });
}
/* 스크립트 콘솔 한 화면: 위 NPC 줄(NPC들 · + 새 NPC · 붙여넣기), 고른 NPC의 정보, 스크립트(묶음별·여러 편 선택·순서·묶음 이름), Q&A. 저장 하나로 */
const mgrNav = (k, bulk, mode='n', cur=false) => bulk ? '' : `<div class="wr-links mg-nav">${npcsRaw().map((n,j)=>`<a class="lk${j===k?' on':''}" href="#write/${mode}/${j}" data-mgo>${esc(L((WD['npc:'+j]&&j!==k)?WD['npc:'+j].c.name:n.name)||'—')}${(j===k?cur:WD['npc:'+j])?' <span class="mg-dot" title="저장 안 함">•</span>':''}</a>`).join('')}${mode==='n'?`<a class="lk${k<0?' on':''}" href="#write/new" data-mgo>+ 새 NPC</a>`:''}</div>`;
const mgrSig = W => JSON.stringify([W.c, (W.rows||[]).map(r=>r.id+'|'+r.grp), (W.qas||[]).map(r=>r.id+'|'+r.grp)]);
function mgrNavBind(f, dirty){ $$('[data-mgo]',f).forEach(a=>a.onclick=e=>{ e.preventDefault(); if(a.classList.contains('on')) return; if(isNpcW(writeWork)) wdStash(); else if(dirty() && !twoClick(a,'저장 안 한 변경 버리기')) return; writeWork=null; location.hash=a.getAttribute('href'); }); }
/* NPC별 보기 설정(gmap 옮긴 묶음, gorder 묶음 순서, sorder 묶음 안 순서)을 적용한 이 NPC의 스크립트 전부 */
const npcRows = c => { const ks=nameKeys(c), gm=c.gmap||{}, out=[];
  (SCR.idx||[]).forEach(r0=>{ const app=(c.id&&r0.npc===c.id)||(r0.chars||[]).some(x=>ks.includes(low(x))), men=!app&&(r0.ment||[]).some(x=>ks.includes(low(x))); if(!app&&!men) return;
    const base=String(perNpc(r0.grp,ks)||(placeKey(r0.npc)?OTHER_G:'EVENTS')).toUpperCase(), g=gm[r0.id]||base;
    out.push({id:r0.id, _id:r0.id, title:r0.title, base, grp:g, group:g, _gord:perNpc(r0.gord,ks), _ord:r0.ord||0, ment:men, ev:!!r0.ev}); });
  return foldGroups(out, c); };
const grpOrder = rows => [...new Set(rows.map(r=>r.grp))];
const byGroups = (order, rows) => order.flatMap(g=>rows.filter(r=>r.grp===g));
const npcView = (c, rows) => { const gm={}, so={}, go=grpOrder(rows); rows.forEach(r=>{ if(r.grp!==r.base) gm[r.id]=r.grp; });
  go.forEach(x=>{ const rs=rows.filter(r=>r.grp===x), cur=rs.map(r=>r.id), def=rs.slice().sort((a,b)=>a._ord-b._ord).map(r=>r.id); if(cur.join()!==def.join()) so[x]=cur; });
  if(Object.keys(gm).length) c.gmap=gm; else delete c.gmap; if(Object.keys(so).length) c.sorder=so; else delete c.sorder; if(go.length) c.gorder=go; else delete c.gorder; };
/* 탐색기에서 묶음 이름 바꾸기: 이 NPC 보기 설정만 바뀜 */
async function scrGroupRename(k, map, order){
  if(!SCR.idx) SCR.idx=await api.scriptIndex();
  const c=clone(npcsRaw()[k]), rows=npcRows(c); rows.forEach(r=>{ if(map[r.grp]) r.grp=map[r.grp]; }); (c.events||[]).forEach(e=>{ const g=String(L(e.group,'en')||'EVENTS').toUpperCase(); if(map[g]) e.group=LSet(e.group,'en',map[g]); });
  let go=grpOrder(rows); if(order){ const o2=order.map(g=>map[g]||g).filter((g,i,a)=>a.indexOf(g)===i); go=[...o2.filter(g=>go.includes(g)), ...go.filter(g=>!o2.includes(g))]; } npcView(c, byGroups(go,rows));
  const l=clone(npcsRaw()); l[k]=c; const old=S.npcs; S.npcs=l;
  try { await saveSettings(); } catch(x){ S.npcs=old; throw x; } if(c.id) scrDrop(c.id); }
/* 탐색기에서 본문 고치기: 제목, 장면 지문, 선택지·결과 문구를 영어/한국어 칸으로 */
/* 탐색기 PROFILE edit: 역할 · 장소 · 프로필 (영어/한국어). 이름은 콘솔 NPC 탭에서 */
const prInlineForm = n => { const two=(key,v,rows)=>rows?`<div style="display:grid;gap:4px;margin:4px 0 10px"><textarea class="wr-ta" data-pr="${key}|en" rows="${rows}" placeholder="English">${esc(LGet(v,'en'))}</textarea><textarea class="wr-ta" data-pr="${key}|ko" rows="${rows}" placeholder="한국어">${esc(LGet(v,'ko'))}</textarea></div>`
    : `<div style="display:grid;gap:4px;margin:4px 0 10px"><input type="text" class="b-in" data-pr="${key}|en" value="${esc(LGet(v,'en'))}" placeholder="English"><input type="text" class="b-in" data-pr="${key}|ko" value="${esc(LGet(v,'ko'))}" placeholder="한국어"></div>`;
  return `<div class="si-ed"><span class="si-msg mute" role="status"></span>${WD['npc:'+npcsRaw().indexOf(n)]?'<p class="mute">콘솔에서 이 NPC를 고치다 저장하지 않은 내용이 있습니다. 여기서 저장하면 그 내용은 버려집니다.</p>':''}
    <div class="mute">역할</div>${two('role',n.role)}<div class="mute">장소</div>${two('place',n.place)}<div class="mute">프로필</div>${two('profile',n.profile,Math.min(16,Math.max(5,String(LGet(n.profile,'en')).split('\n').length+1)))}</div>`; };
function prInlineBind(f, k, done){
  $('[data-prcancel]',f)?.addEventListener('click',()=>{ if(scrAsk()) done(); });
  $('[data-prsave]',f)?.addEventListener('click',async e=>{ const b=e.currentTarget, m=$('.si-msg',f); b.disabled=true; m.textContent='저장 중…';
    const old=S.npcs, l=clone(npcsRaw()), n=l[k];
    $$('[data-pr]',f).forEach(x=>{ const [key,lang]=x.dataset.pr.split('|'); n[key]=LSet(n[key],lang,x.value); });
    S.npcs=l; try { await saveSettings(); delete WD['npc:'+k]; if(writeWork?.key==='npc:'+k) writeWork=null; done(); toast('저장했습니다.'); } catch(x){ S.npcs=old; b.disabled=false; m.textContent=x.message||'저장하지 못했습니다.'; } }); }
/* 탐색기 Q&A edit: 묶음 · 태그 · 질문/답 (영어/한국어) */
const qaInlineForm = row => { const st=row.body?.steps||[], h=row.head||{};
  const two=(key,v)=>{ const r=Math.min(12,Math.max(2,String(LGet(v,'en')).split('\n').length+1)); return `<div style="display:grid;gap:4px;margin:4px 0 10px"><textarea class="wr-ta" data-qi="${key}|en" rows="${r}" placeholder="English">${esc(LGet(v,'en'))}</textarea><textarea class="wr-ta" data-qi="${key}|ko" rows="${r}" placeholder="한국어">${esc(LGet(v,'ko'))}</textarea></div>`; };
  return `<div class="si-ed"><span class="si-msg mute" role="status"></span>
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;margin-bottom:10px"><label><span class="mute">묶음</span><input type="text" class="b-in" data-qh="grp" value="${esc(row.grp||'')}" style="width:100%"></label><label><span class="mute">태그 (쉼표로 나눔)</span><input type="text" class="b-in" data-qh="tags" value="${esc((h.tags||[]).join(', '))}" style="width:100%"></label></div>
    ${st.map((x,i)=>`<div style="border-top:1px solid var(--line);padding-top:8px"><div class="mute">질문 ${i+1}</div>${two('q|'+i,x.q)}<div class="mute">답 ${i+1}</div>${two('a|'+i,x.a)}</div>`).join('')}</div>`; };
function qaInlineBind(f, row0, npcName, done){
  $('[data-qcancel]',f)?.addEventListener('click',()=>{ if(scrAsk()) done(); });
  $('[data-qsave]',f)?.addEventListener('click',async e=>{ const b=e.currentTarget, m=$('.si-msg',f); b.disabled=true; m.textContent='저장 중…';
    try { const row=clone(row0); row.head=row.head||{}; const st=row.body?.steps||[];
      $$('[data-qi]',f).forEach(x=>{ const [key,i,lang]=x.dataset.qi.split('|'); if(st[+i]) st[+i][key]=LSet(st[+i][key],lang,x.value); });
      row.grp=String($('[data-qh=grp]',f).value||'').trim()||row.grp;
      const tags=String($('[data-qh=tags]',f).value||'').split(/[,，]/).map(x=>x.trim()).filter(Boolean), tagsOld=JSON.stringify(row.head.tags||[]); row.head.tags=tags;
      row.find=qaFindText(row, npcName); await api.saveQa(auth.pw, row);
      Object.keys(QA.list).forEach(qaDrop); if(JSON.stringify(tags)!==tagsOld){ QA.counts=null;
        const t=S.scriptTags=S.scriptTags||{}; t.qa=t.qa||[]; const add=tags.filter(x=>!t.qa.some(y=>String(y).toLowerCase()===x.toLowerCase())); if(add.length){ t.qa.push(...add); try { await saveSettings(); } catch(x){ console.warn(x); } } }
      done(); toast('저장했습니다.'); } catch(x){ b.disabled=false; m.textContent=x.message||'저장하지 못했습니다.'; } }); }
const scrInlineForm = row => { const sc=row.body?.scenes||[];
  const two = (key, v, rows) => rows ? `<div style="display:grid;gap:4px;margin:4px 0 10px"><textarea class="wr-ta" data-si="${key}|en" rows="${rows}" placeholder="English">${esc(LGet(v,'en'))}</textarea><textarea class="wr-ta" data-si="${key}|ko" rows="${rows}" placeholder="한국어">${esc(LGet(v,'ko'))}</textarea></div>`
    : `<div style="display:grid;gap:4px;margin:4px 0 10px"><input type="text" class="b-in" data-si="${key}|en" value="${esc(LGet(v,'en'))}" placeholder="English"><input type="text" class="b-in" data-si="${key}|ko" value="${esc(LGet(v,'ko'))}" placeholder="한국어"></div>`;
  return `<div class="si-ed"><span class="si-msg mute" role="status"></span><div class="mute">제목</div>${two('t', row.head?.title)}
    ${sc.map((x,i)=>`<div style="border-top:1px solid var(--line);padding-top:8px"><div class="mute">장면 ${esc(x.id)}${x.title?' · '+esc(L(x.title)):''}</div>${two('s|'+i, x.text, Math.min(14, Math.max(3, String(LGet(x.text,'en')).split('\n').length+1)))}
      ${[...(x.choices||[]),...(x.outs||[])].map((o,j)=>`<div class="mute">${j<(x.choices||[]).length?'선택지':'결과'} ${j+1}</div>${two('c|'+i+'|'+j, o.text)}`).join('')}</div>`).join('')}</div>`; };
function scrInlineBind(f, sid, npcName, done){
  $('[data-sicancel]',f)?.addEventListener('click',()=>{ if(scrAsk()) done(); });
  $('[data-sisave]',f)?.addEventListener('click',async e=>{ const b=e.currentTarget, m=$('.si-msg',f); b.disabled=true; m.textContent='저장 중…';
    try { const row=clone(SCR.full[sid]), t0=JSON.stringify(row.head?.title);
      $$('[data-si]',f).forEach(x=>{ const p=x.dataset.si.split('|'), lang=p.pop(), sc=row.body?.scenes||[]; let o, key='text';
        if(p[0]==='t'){ o=row.head=row.head||{}; key='title'; } else if(p[0]==='s') o=sc[+p[1]]; else { const z=sc[+p[1]]; o=[...(z.choices||[]),...(z.outs||[])][+p[2]]; }
        if(o) o[key]=LSet(o[key], lang, x.value); });
      row.find=findText(row, npcName); await api.saveScript(auth.pw, row); SCR.full[sid]=row;
      if(JSON.stringify(row.head?.title)!==t0) scrDrop(row.npc);
      done(); } catch(x){ b.disabled=false; m.textContent=x.message||'저장하지 못했습니다.'; } }); }
async function writeNpc(k, mode='n'){
  if(k<0) mode='n'; const list=npcsRaw(), isNew=k<0, key='npc:'+(isNew?'new':String(k));
  if(!writeWork || writeWork.key!==key){ wdStash(); const c=isNew?blankNpc():clone(list[k]); writeWork=WD[key]||{key, k, c, rows:null, sel:new Set(), last:null, ren:null, open:new Set(), qopen:false}; }
  const W=writeWork, c=W.c; c.events=c.events||[]; W.sel=W.sel||new Set(); W.open=W.open||new Set();
  if(!isNew && !W.rows){ if(!SCR.idx){ try { SCR.idx=await api.scriptIndex(); } catch(e){ SCR.idx=[]; } } if(writeWork!==W) return; W.rows=npcRows(c); }
  if(!isNew && c.id && !W.qas && mode==='q'){ try { W.qas=await api.qaHeads(c.id); } catch(e){ W.qas=[]; } W.qorder=W.qas.map(r=>r.id+'|'+r.grp).join(','); if(W.base!==undefined){ const b=JSON.parse(W.base); b[2]=W.qas.map(r=>r.id+'|'+r.grp); W.base=JSON.stringify(b); } }
  if(writeWork!==W) return;
  if(W.base===undefined) W.base=mgrSig(W);
  const others=Object.values(WD).filter(x=>x!==W);
  const rows=W.rows||[], qas=W.qas||[], dirty=()=>mgrSig(W)!==W.base, n=W.sel.size;
  const g = v => LGet(v, EDL), ph = v => LOther(v, EDL);
  const inp = (f, label) => `<label class="wr-f"><span>${label}</span><input type="text" data-w="${f}" value="${esc(g(c[f]))}" placeholder="${esc(ph(c[f]))}"></label>`;
  const order=grpOrder(rows);
  const back = '#'+viewNow+(isNew?'':'/'+k);
  const row = (r, j) => `<div class="wr-li cs${W.sel.has(r.id)?' on':''}"><input type="checkbox" data-cc="${esc(r.id)}" ${W.sel.has(r.id)?'checked':''} aria-label="선택"><b>${evId(c.events.length+j)}</b>
      <span style="min-width:0"><a href="#write/${k}/${esc(r.id)}" class="wr-lt" data-wopen>${esc(L(r.title)||'(제목 없음)')}</a>${r.ment?' <span class="ev-tg ev-m">mentioned</span>':''}${r.ev?' <span class="ev-tg ev-e">event</span>':''}</span>
      <span class="wr-tools"><button type="button" data-rm="${esc(r.id)}" data-d="-1" title="위로">↑</button><button type="button" data-rm="${esc(r.id)}" data-d="1" title="아래로">↓</button><a class="wr-ed" href="#write/${k}/${esc(r.id)}" data-wopen>수정</a></span></div>`;
  const group = (gn, gi) => { const rs=rows.filter(r=>r.grp===gn), all=rs.every(r=>W.sel.has(r.id));
    return `<div class="cs-gh"><input type="checkbox" data-cga="${gi}" ${all?'checked':''} aria-label="묶음 전체 선택">
      ${W.ren===gn?`<input type="text" class="wr-grp" data-cgn value="${esc(gn)}" aria-label="묶음 이름"><button type="button" class="lk" data-cgok>확인</button><button type="button" class="lk" data-cgno>취소</button>`:`<h4 class="cs-gt" data-cgo="${gi}" role="button" style="cursor:pointer">${W.open.has(gn)?'▾':'▸'} ${esc(gn)} <span class="cs-n">(${rs.length})</span></h4>`}
      <span class="wr-tools"><button type="button" data-cgm="${gi}" data-d="-1" title="묶음 위로">↑</button><button type="button" data-cgm="${gi}" data-d="1" title="묶음 아래로">↓</button><button type="button" data-cgr="${gi}">이름 바꾸기</button></span></div>
      ${W.open.has(gn)?rs.map(r=>row(r, rows.indexOf(r))).join(''):''}`; };
  const qrow = (r, j) => `<div class="wr-li"><b>${qaId(j)}</b><input type="text" class="wr-grp" data-qg="${j}" value="${esc(r.grp)}" list="wrQGroups" aria-label="묶음">
      <span class="wr-q"><a href="#write/${k}/qa-${esc(r.id)}" class="wr-lt" data-wopen>${esc(String(L(r.body?.steps?.[0]?.q)||'').split('\n')[0]||'(질문 없음)')}</a> <span class="ev-tg">${esc(r.head?.date||'')}${(r.body?.steps||[]).some(s=>LGet(s.q,'ko')||LGet(s.a,'ko'))?' · KO':''}</span></span>
      <span class="wr-tools"><button type="button" data-qm="${j}" data-d="-1" title="위로">↑</button><button type="button" data-qm="${j}" data-d="1" title="아래로">↓</button><button type="button" data-qdel="${j}" title="삭제">✕</button></span></div>`;
  const QP=50, qpn=Math.max(1,Math.ceil(qas.length/QP)), qp=W.qpg=Math.min(Math.max(0,W.qpg||0),qpn-1);
  const qPager = qpn>1 ? `<div class="ct-pg"><button type="button" class="lk" data-qpg="-1" ${qp?'':'disabled'}>‹ 이전</button><span>${qp+1} / ${qpn}</span><button type="button" class="lk" data-qpg="1" ${qp<qpn-1?'':'disabled'}>다음 ›</button></div>` : '';
  const old = (e, j) => `<div class="wr-li old"><b>${evId(j)}</b><span>${esc(L(e.group))}</span><span class="wr-lt">${esc(L(e.title)||'(제목 없음)')}</span><span class="wr-tools"><button type="button" data-odel="${j}" title="삭제">✕</button></span></div>`;
  const f = wrMount('n','script','wr-page', `${header('script')}<main class="mainw">
    <div class="crumb"><span><a href="${back}" data-wback>← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">${TT(P_SCRIPTS)}CONSOLE\\${({g:'GROUPS',q:'Q&A',n:'NPC'})[mode]}\\${isNew?'NEW':esc(String(L(c.name)||'').replace(/\s+/g,'-'))}\\</span></span>${mode==='n'?wrLang():''}</div>
    <div class="wr">
      ${mgrNav(k,false,mode,dirty())}
      ${mode!=='n'?'':`<details class="wr-info" open><summary class="wr-h">NPC 정보</summary>
      <p class="wr-help">지금 <b>${EDL==='ko'?'한국어':'English'}</b> 칸을 쓰고 있습니다. 흐린 글자는 다른 언어로 쓴 내용입니다.</p>
      <input type="text" class="wr-title" data-w="name" value="${esc(g(c.name))}" placeholder="${esc(ph(c.name)||'NPC NAME')}" aria-label="NPC 이름">
      <div class="wr-row">${inp('role','역할')}${inp('place','장소')}${inp('source','출처 (예: DoL (vanilla) 0.5.13.8)')}${inp('edit','마지막 수정')}</div>
      <h3 class="wr-h">프로필</h3><textarea class="wr-ta" data-w="profile" rows="8" placeholder="${esc(ph(c.profile))}">${esc(g(c.profile))}</textarea></details>`}
      ${isNew?'<p class="wr-help" style="margin-top:12px">NPC를 먼저 저장하면 스크립트와 Q&A를 추가할 수 있습니다.</p>':`
      ${mode!=='g'?'':`<div class="cs-h"><h3 class="wr-h">스크립트 (${rows.length+c.events.length})</h3>${c.id?`<a class="lk" href="#write/${k}/new" data-wopen>+ 새 스크립트</a>`:''}</div>
      ${c.events.length?`<p class="wr-help">아래 ${c.events.length}편은 예전 형식입니다. 저장하면 한 편씩 따로 저장되고, 그다음부터 장면과 선택지를 나눠 쓸 수 있습니다.</p>${c.events.map(old).join('')}`:''}
      ${order.map(group).join('')}`}
      ${mode==='q'&&!c.id?'<p class="wr-help">NPC를 먼저 저장하면 Q&A를 추가할 수 있습니다.</p>':''}${c.id&&mode==='q'?`<div class="cs-h"><h3 class="wr-h">Q&A (${qas.length})</h3><a class="lk" href="#write/${k}/qa-new" data-wopen>+ 새 Q&A</a></div>
      ${qPager}${qas.slice(qp*QP,(qp+1)*QP).map((r,i)=>qrow(r,qp*QP+i)).join('')}${qpn>1?qPager:''}
      <datalist id="wrQGroups">${[...new Set(qas.map(r=>r.grp).filter(Boolean))].map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`:''}`}
    </div>
    <div class="wr-bar">${n?`<span class="cs-sel">${n}편 선택</span>
      <select data-cmv aria-label="묶음 옮기기"><option value="">묶음 옮기기</option>${order.map((x,gi)=>`<option value="${gi}">${esc(x)}</option>`).join('')}<option value="+">+ 새 묶음</option></select>
      <button type="button" class="lk" data-cend="-1">맨 위로</button><button type="button" class="lk" data-cend="1">맨 아래로</button>
      <button type="button" class="lk cs-del" data-cdel>삭제</button><button type="button" class="lk" data-cclr>선택 해제</button>`:''}
      <span class="wr-msg" role="status"></span>${mode==='n'&&!isNew?'<button type="button" class="lk" data-nmv="-1">앞으로</button><button type="button" class="lk" data-nmv="1">뒤로</button>':''}${isNew||n||mode!=='n'?'':'<button type="button" class="lk" data-wdel>이 NPC 삭제</button>'}${mode==='n'&&!others.length&&!dirty()&&npcFixes().n?`<button type="button" class="lk" data-lvfix>첫 글자만 남은 칸 고치기 (${npcFixes().n})</button>`:''}${others.length?`<span class="wr-msg mute">저장 안 한 NPC: ${others.map(x=>esc(L(x.c.name)||'새 NPC')).join(', ')}</span>`:''}<button type="button" class="btn ghost" data-wcancel>취소</button><button type="button" class="btn" data-wsave>${others.length?'모두 저장':'저장'}</button></div>
    </main>`);
  const msg = t => writeMsg(f,t);
  const redraw = () => { const y=window.scrollY; writeNpc(k, mode).then(()=>window.scrollTo(0,y)); };
  const setRows = a => { W.rows=a; redraw(); };
  mgrNavBind(f, dirty);
  const info=$('.wr-info',f); info?.addEventListener('toggle',()=>{ W.infoOpen=info.open; $$('.wr-ta',f).forEach(growTA); });
  $$('.wr-ta',f).forEach(growTA);
  f.addEventListener('input', e => { const t=e.target, d=t.dataset;
    if(d.w) c[d.w]=LSet(c[d.w],EDL,t.value);
    else if(d.qg!==undefined){ qas[+d.qg].grp=t.value.trim().toUpperCase(); }
    if(t.tagName==='TEXTAREA') growTA(t); });
  $$('[data-wl]',f).forEach(b=>b.onclick=()=>{ EDL=b.dataset.wl; redraw(); });
  $$('[data-wopen]',f).forEach(a=>a.onclick=()=>wdStash());
  $('[data-lvfix]',f)?.addEventListener('click',async()=>{ const {n:cnt,l}=npcFixes(), old=S.npcs; S.npcs=l; msg('저장 중…');
    try { await saveSettings(); writeWork=null; redraw(); setTimeout(()=>writeMsg(document,`${cnt}곳 고쳤습니다.`),60); } catch(x){ S.npcs=old; msg(x.message); } });
  $$('[data-qpg]',f).forEach(b=>b.onclick=()=>{ W.qpg=qp+(+b.dataset.qpg); redraw(); });
  /* 스크립트: 선택 */
  $$('[data-cc]',f).forEach(x=>x.onclick=e=>{ const id=x.dataset.cc, ids=byGroups(order,rows).map(r=>r.id);
    if(e.shiftKey && W.last && ids.includes(W.last)){ const a=ids.indexOf(W.last), b=ids.indexOf(id); ids.slice(Math.min(a,b),Math.max(a,b)+1).forEach(v=>W.sel.add(v)); }
    else x.checked?W.sel.add(id):W.sel.delete(id);
    W.last=id; redraw(); });
  $$('[data-cga]',f).forEach(x=>x.onclick=()=>{ rows.filter(r=>r.grp===order[+x.dataset.cga]).forEach(r=>x.checked?W.sel.add(r.id):W.sel.delete(r.id)); redraw(); });
  $('[data-cclr]',f)?.addEventListener('click',()=>{ W.sel.clear(); redraw(); });
  /* 스크립트: 순서 */
  $$('[data-rm]',f).forEach(b=>b.onclick=()=>{ const j=rows.findIndex(r=>r.id===b.dataset.rm), d=+b.dataset.d; let t=j+d; while(t>=0&&t<rows.length&&rows[t].grp!==rows[j].grp) t+=d; if(t<0||t>=rows.length) return; const a=rows.slice(); [a[j],a[t]]=[a[t],a[j]]; setRows(a); });
  $$('[data-cgm]',f).forEach(b=>b.onclick=()=>{ const j=+b.dataset.cgm, t=j+(+b.dataset.d); if(t<0||t>=order.length) return; const o=order.slice(); [o[j],o[t]]=[o[t],o[j]]; W.ren=null; setRows(byGroups(o,rows)); });
  $$('[data-cend]',f).forEach(b=>b.onclick=()=>{ const top=b.dataset.cend==='-1'; setRows(order.flatMap(x=>{ const rs=rows.filter(r=>r.grp===x), s=rs.filter(r=>W.sel.has(r.id)), o=rs.filter(r=>!W.sel.has(r.id)); return top?[...s,...o]:[...o,...s]; })); });
  $('[data-cmv]',f)?.addEventListener('change',e=>{ const v=e.target.value; if(v==='') return; let to;
    if(v==='+'){ to='NEW'; let s=2; while(order.includes(to)) to='NEW '+(s++); W.ren=to; } else to=order[+v];
    const s=rows.filter(r=>W.sel.has(r.id)), o=rows.filter(r=>!W.sel.has(r.id)); s.forEach(r=>r.grp=to); W.open.add(to);
    const o2=grpOrder(o); if(!o2.includes(to)) o2.push(to); setRows(byGroups(o2,[...o,...s])); });
  /* NPC 순서 */
  $$('[data-nmv]',f).forEach(b=>b.onclick=async()=>{ if(dirty()||others.length){ msg('먼저 저장하거나 취소하세요.'); return; } const t=k+(+b.dataset.nmv), l=clone(npcsRaw()); if(t<0||t>=l.length) return;
    [l[k],l[t]]=[l[t],l[k]]; const old=S.npcs; S.npcs=l; try { await saveSettings(); scriptSel=t; writeWork=null; location.hash='#write/n/'+t; } catch(x){ S.npcs=old; msg(x.message); } });
  /* 묶음 펼치기: 연 묶음만 목록을 그림 (스크롤 짧게) */
  $$('[data-cgo]',f).forEach(h=>h.onclick=()=>{ const g=order[+h.dataset.cgo]; W.open.has(g)?W.open.delete(g):W.open.add(g); redraw(); });
  $('[data-qo]',f)?.addEventListener('click',()=>{ W.qopen=!W.qopen; redraw(); });
  /* 묶음 이름 */
  $$('[data-cgr]',f).forEach(b=>b.onclick=()=>{ W.ren=order[+b.dataset.cgr]; redraw(); setTimeout(()=>{ const x=$('[data-cgn]'); if(x){ x.focus(); x.select(); } },0); });
  const rename=()=>{ const v=String($('[data-cgn]',f)?.value||'').trim().toUpperCase(), from=W.ren; if(!v){ msg('묶음 이름을 입력하세요.'); return; }
    rows.forEach(r=>{ if(r.grp===from) r.grp=v; }); if(W.open.delete(from)) W.open.add(v); W.ren=null; setRows(byGroups(grpOrder(rows),rows)); };
  $('[data-cgok]',f)?.addEventListener('click',rename);
  $('[data-cgno]',f)?.addEventListener('click',()=>{ W.ren=null; redraw(); });
  $('[data-cgn]',f)?.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); rename(); } if(e.key==='Escape'){ W.ren=null; redraw(); } });
  /* 스크립트: 삭제 (바로 지움) */
  $('[data-cdel]',f)?.addEventListener('click',async e=>{ if(!twoClick(e.currentTarget,`한 번 더 누르면 ${n}편 삭제 (다른 NPC에서도 지워짐)`)) return;
    const was=dirty(); let done=0; const p=rows.filter(r=>W.sel.has(r.id));
    try { for(const r of p){ await api.deleteScript(auth.pw, r.id); done++; } } catch(x){ msg(x.message); }
    const gone=new Set(p.slice(0,done).map(r=>r.id)); W.rows=rows.filter(r=>!gone.has(r.id)); W.sel.clear();
    if(!was) W.base=mgrSig(W); SCR.idx=null; SCR.counts=null; if(c.id) scrDrop(c.id); redraw(); });
  /* Q&A */
  $$('[data-qm]',f).forEach(b=>b.onclick=()=>{ const j=+b.dataset.qm, t=j+(+b.dataset.d); if(t<0||t>=qas.length) return; [qas[j],qas[t]]=[qas[t],qas[j]]; redraw(); });
  $$('[data-qdel]',f).forEach(b=>b.onclick=async()=>{ if(!twoClick(b,'한 번 더 누르면 삭제')) return; const r=qas[+b.dataset.qdel];
    try { await api.deleteQa(auth.pw, r.id); qas.splice(+b.dataset.qdel,1); W.qorder=qas.map(r=>r.id+'|'+r.grp).join(','); qaDrop(c.id); redraw(); } catch(x){ msg(x.message); } });
  $$('[data-odel]',f).forEach(b=>b.onclick=()=>{ if(!twoClick(b,'한 번 더')) return; c.events.splice(+b.dataset.odel,1); redraw(); });
  const leave = to => { writeWork=null; location.hash=to; };
  $('[data-wcancel]',f).onclick=()=>{ delete WD[key]; if(isNew){ leave(back); return; } writeWork=null; redraw(); };
  $('[data-wback]',f).onclick=e=>{ e.preventDefault(); if((dirty()||others.length) && !twoClick(e.currentTarget,'저장 안 한 변경 모두 버리기')) return; Object.keys(WD).forEach(x=>delete WD[x]); leave(back); };
  $('[data-wdel]',f)?.addEventListener('click',async e=>{ if(others.length){ msg('다른 NPC를 먼저 저장하거나 취소하세요.'); return; } if(!twoClick(e.currentTarget,'한 번 더 누르면 NPC와 스크립트 모두 삭제')) return;
    const l=clone(npcsRaw()); const gone=l.splice(k,1)[0]; const old=S.npcs; S.npcs=l;
    try { if(gone?.id) await api.deleteNpcScripts(auth.pw, gone.id); await saveSettings(); if(gone?.id){ scrDrop(gone.id); qaDrop(gone.id); } scriptSel=Math.max(0,k-1); leave('#write/n/'+(l.length?scriptSel:'new')); } catch(x){ S.npcs=old; msg(x.message); } });
  $('[data-wsave]',f).onclick=async e=>{ const ws=[W, ...others];
    const bad=ws.find(x=>!String(L(x.c.name)||'').trim()); if(bad){ if(bad!==W){ msg('이름 없는 NPC가 있습니다.'); return; } W.infoOpen=true; if(info) info.open=true; msg('NPC 이름을 입력하세요.'); return; }
    const btn=e.currentTarget; btn.disabled=true; msg('저장 중…');
    try {
      const l=clone(npcsRaw()); let at=k;
      for(const x of ws){ const sv=await npcPrep(x); if(x.k<0){ l.push(sv); if(x===W) at=l.length-1; } else l[x.k]=sv; }
      const old=S.npcs; S.npcs=l; try { await saveSettings(); } catch(x){ S.npcs=old; throw x; }
      ws.forEach(x=>{ scrDrop(x.c.id); x.base=mgrSig(x); delete WD[x.key]; }); scriptSel=at; scriptEv=0;
      if(isNew){ writeWork=null; location.hash='#write/n/'+at; } else redraw();
      setTimeout(()=>writeMsg(document,ws.length>1?`NPC ${ws.length}명 저장했습니다.`:'저장했습니다.'),60);
    } catch(x){ msg(x.message); } finally { btn.disabled=false; } };
}
/* NPC 하나 저장 준비: 예전 형식 사건 따로 저장, 묶음·순서 보기 설정, Q&A 순서. 설정에 넣을 NPC를 돌려줌 */
async function npcPrep(W){ const c=W.c, qas=W.qas||[]; c.events=c.events||[];
  if(!c.id) c.id=newNpcId();
  const rows=W.rows||[];
  if(c.events.length){ const base=rows.length; for(let j=0;j<c.events.length;j++){ const r=legacyRow(c.id, c.events[j], base+j+1); r.find=findText(r, L(c.name)); r.id=await api.saveScript(auth.pw, r); const g=String(r.grp||'EVENTS').toUpperCase(); rows.push({id:r.id, _id:r.id, title:r.head?.title, base:g, grp:g, group:g, _ord:r.ord||0}); } c.events=[]; W.rows=rows; SCR.idx=null; }
  if(W.rows) npcView(c, rows);
  const qo=qas.map(r=>r.id+'|'+r.grp).join(','); if(qo!==W.qorder && qas.length){ await api.orderQa(auth.pw, qas.map(r=>r.id), qas.map(r=>r.grp||'')); W.qorder=qo; qaDrop(c.id); }
  const save={...c}; delete save.events; return save; }

/* ===== 콘솔 NPC 탭: NPC 전체를 한 화면에서. 보기 A 창 · B 목록+상세 · C 시트 (localStorage domus-console-view).
   고친 내용은 NW에 모았다가 [저장] 한 번 (순서 · 삭제 · 새 NPC 포함) ===== */
let CV = (()=>{ try { return localStorage.getItem('domus-console-view')||'a'; } catch(e){ return 'a'; } })();
let NW = null;
const NF = ['name','role','place','source','edit','profile'];
const NF_LAB = {name:'NAME', role:'ROLE', place:'LOCATION', source:'SOURCE', edit:'LAST EDIT', profile:'PROFILE'};
const nwKey = n => n._k;
const nwBase = k => NW.base.find(b=>b._k===k);
const nwSame = (a, b) => ['en','ko'].every(l=>String(LGet(a??'',l)??'').trim()===String(LGet(b??'',l)??'').trim());
const nwChanged = n => { const b=nwBase(n._k); if(!b) return true; return NF.some(f=>!nwSame(n[f],b[f])); };
const nwFieldChg = (n, f) => { const b=nwBase(n._k); return !b || !nwSame(n[f],b[f]); };
const nwOrderChg = () => NW.list.filter(n=>!NW.del.has(n._k)).map(n=>n._k).join('|') !== NW.base.map(b=>b._k).join('|');
/* 콘솔 수정 화면(스크립트·Q&A)에서 저장 안 한 변경 */
const wwDirty = () => !!(writeWork && writeWork.row && writeWork.saved!=null && JSON.stringify(writeWork.row)!==writeWork.saved);
function conDirty(){ return tmDirty() || wwDirty() || (!!SETD && SETD.dirty && location.hash==='#write/set') || (!!NW && (NW.del.size>0 || nwOrderChg() || NW.list.some(nwChanged))) || $$('.cx-detail [data-si], .cx-detail [data-qi], .cx-detail [data-qh]').some(x=>x.value!==x.defaultValue); }
function conDrop(){ TM.ui={}; TM.ck={}; NW=null; SETD=null; if(writeWork && writeWork.row) writeWork=null; }
const nwStart = () => { const l=clone(npcsRaw()).map((n,i)=>({...n, _k:n.id||('r'+i)})); NW={list:l, base:clone(l), del:new Set(), sel:new Set(), open:new Set(), cur:l[0]?._k||null}; };
const conView = () => `<span class="cx-views" role="group" aria-label="보기">${[['a','A'],['b','B'],['c','C']].map(([v,t])=>`<button type="button" data-cv="${v}" aria-pressed="${v===CV}" title="${({a:'창',b:'목록 + 상세',c:'시트'})[v]}">${t}</button>`).join('')}</span>`;
async function writeNpcs(){
  if(!NW) nwStart();
  if(!SCR.counts) api.scriptCounts().then(c=>{ SCR.counts=c||{}; if(location.hash.startsWith('#write/npc')) writeNpcs(); }).catch(()=>{ SCR.counts={}; });
  if(!QA.counts) api.qaCounts().then(c=>{ QA.counts=c||{}; if(location.hash.startsWith('#write/npc')) writeNpcs(); }).catch(()=>{ QA.counts={}; });
  const W=NW, live=W.list.filter(n=>!W.del.has(n._k)), chg=W.list.filter(n=>!W.del.has(n._k)&&nwChanged(n)), dels=W.list.filter(n=>W.del.has(n._k));
  const g = v => LGet(v, EDL), ph = v => LOther(v, EDL);
  const sc = n => n.id && SCR.counts ? (SCR.counts[n.id]||0) : '–', qc = n => n.id && QA.counts ? (QA.counts[n.id]||0) : '–';
  const nm = n => esc(g(n.name)||ph(n.name)||'(이름 없음)');
  const cell = (n, f, cls='') => `<input type="text" class="cx-in${nwFieldChg(n,f)?' chg':''} ${cls}" data-nf="${f}" data-nk="${esc(n._k)}" value="${esc(g(n[f]))}" placeholder="${esc(ph(n[f]))}" aria-label="${NF_LAB[f]}">`;
  const two = (n, f, rows) => ['en','ko'].map(l=>rows?`<textarea class="cx-ta${nwFieldChg(n,f)?' chg':''}" data-nf="${f}" data-nl="${l}" data-nk="${esc(n._k)}" rows="${rows}" placeholder="${l==='en'?'English':'한국어'}">${esc(LGet(n[f],l))}</textarea>`
      :`<input type="text" class="cx-in${nwFieldChg(n,f)?' chg':''}${l==='ko'?' ko':''}" data-nf="${f}" data-nl="${l}" data-nk="${esc(n._k)}" value="${esc(LGet(n[f],l))}" placeholder="${l==='en'?'English':'한국어'}">`).join('');
  const nIdx = n => n.id ? npcsRaw().findIndex(x=>x.id===n.id) : -1, ex = n => nIdx(n)>=0 ? `<button type="button" class="lk" data-sexpn="${nIdx(n)}">내보내기</button>` : '';
  const num = n => pad(W.list.filter(x=>!W.del.has(x._k)).indexOf(n)+1, 3);
  let body='';
  if(CV==='b'){
    const cur=live.find(n=>n._k===W.cur)||live[0]; if(cur) W.cur=cur._k; const ci=cur?npcsRaw().findIndex(x=>x.id&&x.id===cur.id):-1;
    body = `<div class="cx-split"><div class="cx-side"><h5>NPC · ${live.length}</h5><div class="cx-list">${live.map(n=>`<button type="button" class="cx-li${n._k===W.cur?' on':''}" data-ncur="${esc(n._k)}" data-drag="${esc(n._k)}"><span><span class="cx-dr" title="끌어서 순서 바꾸기">⋮⋮</span> ${nm(n)}${nwChanged(n)?' <span class="mg-dot">•</span>':''}</span><span>${sc(n)}</span></button>`).join('')}</div>
        <button type="button" class="lk cx-add" data-nadd>+ NPC</button>${dels.length?`<p class="cx-del">삭제 예정: ${dels.map(nm).join(', ')} <button type="button" class="lk" data-nundel>취소</button></p>`:''}</div>
      <div class="cx-detail">${cur?`<div class="cx-h1">${nm(cur)}</div><div class="cx-sub">${num(cur)} · 스크립트 ${sc(cur)} · Q&amp;A ${qc(cur)}${ci>=0?` · <a href="#script/${ci}" class="u">탐색기에서 보기</a>`:''}</div>
        <div class="cx-grid">${['name','role','place','source','edit'].map(f=>`<label class="cx-f"><span>${NF_LAB[f]}</span>${two(cur,f)}</label>`).join('')}</div>
        <label class="cx-f"><span>PROFILE · EN / KO</span>${two(cur,'profile',7)}</label>
        <p class="cx-dact">${ex(cur)}${ex(cur)?' · ':''}<button type="button" class="lk cs-del" data-ndel="${esc(cur._k)}">이 NPC 삭제</button> <span class="mute">스크립트와 Q&amp;A도 함께 지워집니다 (저장할 때).</span></p>`:'<p class="mute">NPC가 없습니다.</p>'}</div></div>`;
  } else {
    const isC=CV==='c';
    const head = `<tr>${isC?`<th class="cx-ck"><input type="checkbox" data-nall ${live.length&&live.every(n=>W.sel.has(n._k))?'checked':''} aria-label="모두 선택"></th>`:'<th class="cx-dr"></th>'}<th class="cx-n">#</th><th>NAME</th><th>ROLE</th><th>LOCATION</th>${isC?'<th>PROFILE</th>':'<th>SOURCE</th>'}<th class="cx-num">SCRIPTS</th><th class="cx-num">Q&amp;A</th>${isC?'':'<th></th>'}</tr>`;
    const row = n => { const op=W.open.has(n._k);
      return `<tr class="${W.sel.has(n._k)?'sel':''}" data-drag="${esc(n._k)}">${isC?`<td class="cx-ck"><input type="checkbox" data-nsel="${esc(n._k)}" ${W.sel.has(n._k)?'checked':''} aria-label="선택"></td>`:`<td class="cx-dr" title="끌어서 순서 바꾸기">⋮⋮</td>`}
        <td class="cx-n">${num(n)}</td><td>${cell(n,'name','b')}</td><td>${cell(n,'role')}</td><td>${cell(n,'place')}</td><td>${isC?cell(n,'profile'):cell(n,'source')}</td><td class="cx-num">${sc(n)}</td><td class="cx-num">${qc(n)}</td>
        ${isC?'':`<td class="cx-act"><button type="button" class="lk" data-nopen="${esc(n._k)}">profile ${op?'▾':'▸'}</button> ${ex(n)} <button type="button" class="lk" data-ndel="${esc(n._k)}" title="삭제">✕</button></td>`}</tr>
        ${!isC&&op?`<tr class="cx-pro"><td></td><td colspan="8"><div class="cx-f"><span>PROFILE · EN / KO</span>${two(n,'profile',5)}</div></td></tr>`:''}`; };
    body = `<div class="cx-tablewrap"><table class="cx-t">${head}${live.map(row).join('')}<tr class="cx-new"><td></td><td colspan="8"><button type="button" class="lk" data-nadd>+ 새 NPC</button></td></tr></table></div>
      ${dels.length?`<p class="cx-del">삭제 예정: ${dels.map(nm).join(', ')} <button type="button" class="lk" data-nundel>취소</button></p>`:''}`;
  }
  const sel=[...W.sel].filter(k=>live.some(n=>n._k===k));
  const ord=nwOrderChg(), n=chg.length+dels.length+(ord?1:0);
  const bar = `<div class="cx-foot">${CV==='c'&&sel.length?`<span>${sel.length}명 선택: <button type="button" class="lk" data-nmv="-1">위로</button> · <button type="button" class="lk" data-nmv="1">아래로</button> · <button type="button" class="lk" data-nexpsel>내보내기</button> · <button type="button" class="lk cs-del" data-nseldel>삭제</button></span>`:''}
    <span class="cx-state">${n?[chg.length?`고친 NPC ${chg.length}명: ${chg.slice(0,6).map(nm).join(' · ')}${chg.length>6?' …':''}`:'', ord?'순서 바뀜':'', dels.length?`삭제 ${dels.length}명`:''].filter(Boolean).join(' · '):'바뀐 것 없음'}</span>
    <span class="wr-msg" role="status"></span><button type="button" class="lk" data-nrev ${n?'':'disabled'}>되돌리기</button><button type="button" class="btn" data-nsave ${n?'':'disabled'}>저장</button></div>`;
  const f = wrMount('n','script','wr-page', `${header('script')}<main class="mainw">
    <div class="crumb"><span><a href="#script" data-wback>← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">${TT(P_SCRIPTS)}CONSOLE\\NPC\\</span></span>${CV==='b'?'':wrLang()}</div>
    <div class="cx cx-${CV}">${conHead('n', `NPC · ${live.length} entries`, n?`EDITING · ${n} changed`:'READ / EDIT')}${body}${bar}</div></main>`);
  const msg = t => writeMsg(f,t), redraw = () => { const y=window.scrollY; writeNpcs().then(()=>window.scrollTo(0,y)); };
  conHeadBind(f, redraw);
  $$('[data-wl]',f).forEach(b=>b.onclick=()=>{ EDL=b.dataset.wl; redraw(); });
  const byK = k => W.list.find(x=>x._k===k);
  f.addEventListener('input', e=>{ const t=e.target, d=t.dataset; if(!d.nf) return; const nn=byK(d.nk); if(!nn) return;
    nn[d.nf]=LSet(nn[d.nf], d.nl||EDL, t.value); $$(`[data-nk="${CSS.escape(d.nk)}"][data-nf="${d.nf}"]`,f).forEach(x=>x.classList.toggle('chg', nwFieldChg(nn,d.nf)));
    const st=$('.cx-state',f), c2=W.list.filter(x=>!W.del.has(x._k)&&nwChanged(x)), m=c2.length+W.list.filter(x=>W.del.has(x._k)).length+(nwOrderChg()?1:0);
    if(st) st.textContent=m?`고친 NPC ${c2.length}명${c2.length?': '+c2.slice(0,6).map(x=>LGet(x.name,EDL)||LOther(x.name,EDL)||'(이름 없음)').join(' · '):''}`:'바뀐 것 없음';
    $('[data-nsave]',f).disabled=!m; $('[data-nrev]',f).disabled=!m; });
  $$('[data-ncur]',f).forEach(b=>b.onclick=()=>{ W.cur=b.dataset.ncur; redraw(); });
  $$('[data-nopen]',f).forEach(b=>b.onclick=()=>{ const k=b.dataset.nopen; W.open.has(k)?W.open.delete(k):W.open.add(k); redraw(); });
  $$('[data-nsel]',f).forEach(b=>b.onchange=()=>{ const k=b.dataset.nsel; b.checked?W.sel.add(k):W.sel.delete(k); redraw(); });
  $('[data-nall]',f)?.addEventListener('change',e=>{ if(e.target.checked) live.forEach(n=>W.sel.add(n._k)); else W.sel.clear(); redraw(); });
  $$('[data-ndel]',f).forEach(b=>b.onclick=()=>{ const k=b.dataset.ndel, nn=byK(k); if(nn && nn.id && !twoClick(b,'한 번 더: 삭제 예정으로')) return; if(nn && !nwBase(k)) W.list=W.list.filter(x=>x._k!==k); else W.del.add(k); W.sel.delete(k); redraw(); });
  $('[data-nseldel]',f)?.addEventListener('click',e=>{ if(!twoClick(e.currentTarget,`한 번 더: ${sel.length}명 삭제 예정으로`)) return; sel.forEach(k=>{ if(!nwBase(k)) W.list=W.list.filter(x=>x._k!==k); else W.del.add(k); }); W.sel.clear(); redraw(); });
  $$('[data-nundel]',f).forEach(b=>b.onclick=()=>{ W.del.clear(); redraw(); });
  $$('[data-nadd]',f).forEach(b=>b.onclick=()=>{ const nn={...blankNpc(), _k:'new'+Date.now().toString(36)}; W.list.push(nn); W.cur=nn._k; redraw(); setTimeout(()=>{ const x=$(`[data-nk="${nn._k}"][data-nf="name"]`); x?.focus(); },0); });
  $$('[data-nmv]',f).forEach(b=>b.onclick=()=>{ const d=+b.dataset.nmv, l=W.list, idx=l.map((x,i)=>W.sel.has(x._k)?i:-1).filter(i=>i>=0); if(d>0) idx.reverse();
    idx.forEach(i=>{ const j=i+d; if(j<0||j>=l.length||W.sel.has(l[j]._k)) return; [l[i],l[j]]=[l[j],l[i]]; }); redraw(); });
  /* 끌어서 순서 바꾸기 (A 표 · B 목록) */
  if(CV!=='c'){ let from=null; const move=(a,b)=>{ const l=W.list, i=l.findIndex(x=>x._k===a), j=l.findIndex(x=>x._k===b); if(i<0||j<0||i===j) return; const [m]=l.splice(i,1); l.splice(j,0,m); redraw(); };
    $$('[data-drag]',f).forEach(r=>{ const h=$('.cx-dr',r); if(!h) return; h.draggable=true;
      h.ondragstart=e=>{ from=r.dataset.drag; e.dataTransfer.effectAllowed='move'; try{ e.dataTransfer.setData('text/plain',''); }catch(_){} };
      r.ondragover=e=>{ if(from) e.preventDefault(); }; r.ondrop=e=>{ e.preventDefault(); if(from) move(from, r.dataset.drag); from=null; }; }); }
  $('[data-nrev]',f).onclick=e=>{ if(!twoClick(e.currentTarget,'한 번 더: 모두 되돌리기')) return; NW=null; writeNpcs(); };
  $('[data-nsave]',f).onclick=async e=>{ const b=e.currentTarget; b.disabled=true; msg('저장 중…');
    const old=S.npcs, gone=W.base.filter(x=>W.del.has(x._k)&&x.id), out=W.list.filter(x=>!W.del.has(x._k)).map(({_k,...x})=>{ if(!x.id) x.id=newNpcId(); return x; });
    if(out.some(x=>!String(LGet(x.name,'en')||LGet(x.name,'ko')).trim())){ b.disabled=false; msg('이름이 빈 NPC가 있습니다.'); return; }
    S.npcs=out; try { await saveSettings(); for(const x of gone){ await api.deleteNpcScripts(auth.pw, x.id); scrDrop(x.id); qaDrop(x.id); } if(gone.length){ SCR.counts=null; QA.counts=null; }
      Object.keys(WD).forEach(k=>delete WD[k]); writeWork=null; NW=null; await writeNpcs(); setTimeout(()=>writeMsg(document,'저장했습니다.'),60); }
    catch(x){ S.npcs=old; b.disabled=false; msg(x.message||'저장하지 못했습니다.'); } };
}
/* ===== 콘솔 Q&A 탭: NPC 하나씩 (그 NPC 주인 글 + 태그로 언급된 글). 보기 A 창 · B 목록+상세 · C 시트 =====
   한 NPC 것만 받음(전체를 한꺼번에 받지 않음). 여러 개 골라 태그 붙이기/빼기 · 묶음 옮기기 · 삭제 */
const CQ = {npc:'', q:'', grp:'', pg:0, per:50, sel:new Set(), cur:null};
async function writeQaTab(){
  const npcL=npcsRaw().map((m,j)=>({m,j})).filter(x=>x.m.id);
  if(!npcL.length){ mount('script','wr-page', `${header('script')}<main class="mainw"><p class="wr-help">NPC를 먼저 저장하세요.</p></main>`); return; }
  if(!npcL.some(x=>x.m.id===CQ.npc)) CQ.npc=(npcsRaw()[scriptSel]?.id && npcL.some(x=>x.m.id===npcsRaw()[scriptSel].id)) ? npcsRaw()[scriptSel].id : npcL[0].m.id;
  const nObj=npcL.find(x=>x.m.id===CQ.npc), nk=nObj.j, nName=L(nObj.m.name)||'';
  if(!QA.list[CQ.npc]){ mount('script','wr-page', `${header('script')}<main class="mainw"><div class="cx cx-${CV}">${conHead('q','Q&amp;A','')}<p class="wr-help cx-pad">불러오는 중…</p></div></main>`); try { QA.list[CQ.npc]=await api.qaList(CQ.npc); } catch(e){ QA.list[CQ.npc]=[]; } }
  const rows=QA.list[CQ.npc]||[], low=v=>String(v||'').trim().toLowerCase(), q1=r=>String(L(r.body?.steps?.[0]?.q)||'').split('\n')[0];
  const grps=[...new Set(rows.map(r=>r.grp||''))].filter(Boolean);
  let all=rows; if(CQ.grp) all=all.filter(r=>(r.grp||'')===CQ.grp); if(CQ.q){ const k=low(CQ.q); all=all.filter(r=>(r.body?.steps||[]).some(s=>low(L(s.q)).includes(k)||low(L(s.a)).includes(k))||(r.head?.tags||[]).some(t=>low(t).includes(k))); }
  const pn=Math.max(1,Math.ceil(all.length/CQ.per)); CQ.pg=Math.min(Math.max(0,CQ.pg),pn-1);
  const view=all.slice(CQ.pg*CQ.per,(CQ.pg+1)*CQ.per), n=[...CQ.sel].filter(id=>rows.some(r=>r.id===id)).length;
  const ko=r=>(r.body?.steps||[]).some(s=>LGet(s.q,'ko')||LGet(s.a,'ko'));
  const allck=`<input type="checkbox" data-qall ${view.length&&view.every(r=>CQ.sel.has(r.id))?'checked':''} aria-label="이 쪽 전체 선택">`;
  const row = (r, i) => { const on=CQ.sel.has(r.id), num=qaId(rows.indexOf(r)), tg=(r.head?.tags||[]).join(', ');
    if(CV==='b') return `<button type="button" class="cx-li${CQ.cur===r.id?' on':''}" data-qcur="${esc(r.id)}"><span style="min-width:0"><input type="checkbox" data-qs="${esc(r.id)}" ${on?'checked':''} aria-label="선택"> ${esc(q1(r)||'(질문 없음)')}</span><span class="mute">${esc(r.grp||'')}</span></button>`;
    return `<tr class="${on?'sel':''}"><td class="cx-ck"><input type="checkbox" data-qs="${esc(r.id)}" ${on?'checked':''} aria-label="선택"></td><td class="cx-n">${num}</td>
      <td>${esc(q1(r)||'(질문 없음)')}${(r.body?.steps||[]).length>1?` <span class="mute">+${r.body.steps.length-1}</span>`:''}${r.npc!==CQ.npc?' <span class="ev-tg">tag</span>':''}</td><td>${esc(tg)}</td><td>${esc(r.grp||'')}</td><td class="mute">${esc(r.head?.date||'')}${ko(r)?' · KO':''}</td>
      <td class="cx-act"><a class="lk" href="#write/${nk}/qa-${esc(r.id)}">수정</a> · <button type="button" class="lk" data-qgo="${esc(r.id)}">보기</button> · <button type="button" class="lk" data-qdel1="${esc(r.id)}">삭제</button></td></tr>`; };
  if(CV==='b' && (!CQ.cur || !rows.some(r=>r.id===CQ.cur)) && view[0]) CQ.cur=view[0].id;
  const cur = CV==='b' ? rows.find(r=>r.id===CQ.cur) : null;
  const detail = !cur ? '<p class="mute">왼쪽에서 Q&amp;A를 고르세요.</p>' : `<div class="cx-h1">${esc(q1(cur)||'(질문 없음)')}</div><div class="cx-sub">${qaId(rows.indexOf(cur))} · ${cur.head?.date?esc(cur.head.date)+' · ':''}<button type="button" class="lk" data-qgo="${esc(cur.id)}">Q&amp;A 페이지에서 보기</button> · <a class="lk" href="#write/${nk}/qa-${esc(cur.id)}">질문 추가·순서 고치기</a></div>
    ${qaInlineForm(cur)}<p class="cx-dact"><button type="button" class="btn" data-qsave>저장</button> <button type="button" class="lk" data-qcancel>되돌리기</button> <button type="button" class="lk cs-del" data-qdel1="${esc(cur.id)}">이 Q&amp;A 삭제</button></p>`;
  const sel=(k,ph,opts,v)=>`<select data-cqf="${k}" aria-label="${ph}">${ph?`<option value="">${ph}</option>`:''}${opts.map(([x,t])=>`<option value="${esc(x)}" ${x===v?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
  const bar=`<div class="ct-bar"><input type="search" class="b-in" data-cqq value="${esc(CQ.q)}" placeholder="질문·답·태그 검색" aria-label="검색">${sel('npc','',npcL.map(x=>[x.m.id,L(x.m.name)||'—']),CQ.npc)}${sel('grp','묶음 전체',grps.map(g=>[g,g]),CQ.grp)}<span class="mute">${all.length}개</span></div>`;
  const pager=pn>1?`<div class="ct-pg"><button type="button" class="lk" data-cqpg="-1" ${CQ.pg?'':'disabled'}>‹ 이전</button><span>${CQ.pg+1} / ${pn}</span><button type="button" class="lk" data-cqpg="1" ${CQ.pg<pn-1?'':'disabled'}>다음 ›</button></div>`:'';
  const foot=`<div class="cx-foot">${n?`<span class="cs-sel">${n}개 선택</span>
    <input type="text" class="b-in" data-cqtag list="cqTags" placeholder="태그" aria-label="태그" style="width:12ch;flex:0 0 auto"><datalist id="cqTags">${(scrTags().qa||[]).map(t=>`<option value="${esc(t)}">`).join('')}</datalist><button type="button" class="lk" data-cqt="+">태그 붙이기</button><button type="button" class="lk" data-cqt="-">태그 빼기</button>
    <input type="text" class="b-in" data-cqmv list="cqG" placeholder="묶음" aria-label="묶음" style="width:10ch;flex:0 0 auto"><datalist id="cqG">${grps.map(g=>`<option value="${esc(g)}">`).join('')}</datalist><button type="button" class="lk" data-cqmvok>묶음 옮기기</button>
    <button type="button" class="lk cs-del" data-cqdel>삭제</button><button type="button" class="lk" data-cqclr>선택 해제</button>`:'<span class="cx-state">체크해서 여러 개에 태그를 붙이거나 묶음을 옮길 수 있습니다.</span>'}<a class="lk" href="#write/${nk}/qa-new">+ 새 Q&amp;A</a><span class="wr-msg" role="status"></span></div>`;
  const f = mount('script','wr-page', `${header('script')}<main class="mainw">
    <div class="crumb"><span><a href="#qa/${nk}" data-wback>← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">${TT(P_SCRIPTS)}CONSOLE\\Q&amp;A\\${esc(nName.replace(/\s+/g,'-'))}\\</span></span></div>
    <div class="cx cx-${CV}">${conHead('q', `Q&amp;A · ${esc(nName)} · ${rows.length}`, n?`${n} selected`:'')}<div class="cx-pad">${bar}</div>
      ${CV==='b'?`<div class="cx-split"><div class="cx-side"><h5>${allck} ${all.length}개</h5><div class="cx-list">${view.map(row).join('')||'<p class="mute">해당하는 Q&amp;A가 없습니다.</p>'}</div>${pager}</div><div class="cx-detail">${detail}</div></div>`
        :`<div class="cx-tablewrap"><table class="cx-t"><tr><th class="cx-ck">${allck}</th><th class="cx-n">#</th><th>QUESTION</th><th>TAGS</th><th>GROUP</th><th>DATE</th><th></th></tr>${view.map(row).join('')}</table>${view.length?'':'<p class="wr-help cx-pad">해당하는 Q&amp;A가 없습니다.</p>'}</div>${pager?`<div class="cx-pad">${pager}</div>`:''}`}
      ${foot}</div></main>`);
  const msg=t=>writeMsg(f,t), again=()=>{ const y=window.scrollY; writeQaTab().then(()=>window.scrollTo(0,y)); };
  conHeadBind(f, again);
  let qT; $('[data-cqq]',f).addEventListener('input',e=>{ clearTimeout(qT); const v=e.target.value; qT=setTimeout(()=>{ CQ.q=v; CQ.pg=0; writeQaTab().then(()=>{ const x=$('[data-cqq]'); if(x){ x.focus(); x.setSelectionRange(x.value.length,x.value.length); } }); },300); });
  $$('[data-cqf]',f).forEach(s=>s.onchange=()=>{ if(conDirty() && !confirm('저장하지 않은 내용이 있습니다. 버릴까요?')){ s.value=CQ[s.dataset.cqf]; return; } CQ[s.dataset.cqf]=s.value; if(s.dataset.cqf==='npc'){ CQ.grp=''; CQ.sel.clear(); CQ.cur=null; } CQ.pg=0; again(); });
  $$('[data-cqpg]',f).forEach(b=>b.onclick=()=>{ CQ.pg+=+b.dataset.cqpg; again(); });
  $$('[data-qs]',f).forEach(x=>x.onclick=e=>{ e.stopPropagation(); x.checked?CQ.sel.add(x.dataset.qs):CQ.sel.delete(x.dataset.qs); again(); });
  $('[data-qall]',f)?.addEventListener('click',e=>{ view.forEach(r=>e.target.checked?CQ.sel.add(r.id):CQ.sel.delete(r.id)); again(); });
  $('[data-cqclr]',f)?.addEventListener('click',()=>{ CQ.sel.clear(); again(); });
  $$('[data-qcur]',f).forEach(b=>b.onclick=e=>{ if(e.target.matches('input')) return; if(conDirty() && !confirm('저장하지 않은 내용이 있습니다. 버릴까요?')) return; CQ.cur=b.dataset.qcur; again(); });
  $$('[data-qgo]',f).forEach(b=>b.onclick=()=>{ if(!scrLeave()) return; goQa(b.dataset.qgo); });
  if(cur) qaInlineBind(f, cur, nName, ()=>{ again(); });
  const refresh = () => { Object.keys(QA.list).forEach(qaDrop); QA.counts=null; };
  $$('[data-qdel1]',f).forEach(b=>b.onclick=async()=>{ if(!twoClick(b,'한 번 더 누르면 삭제')) return; try { await api.deleteQa(auth.pw,b.dataset.qdel1); CQ.sel.delete(b.dataset.qdel1); refresh(); again(); } catch(x){ msg(x.message); } });
  $('[data-cqdel]',f)?.addEventListener('click',async e=>{ if(!twoClick(e.currentTarget,`한 번 더 누르면 ${n}개 삭제`)) return; const ids=[...CQ.sel]; msg('삭제 중…');
    const done=await pool(ids, 8, async id=>{ await api.deleteQa(auth.pw,id); }); CQ.sel.clear(); refresh(); await writeQaTab(); writeMsg(document,`${done}개 삭제했습니다.`); });
  const each = async (fn, label) => { const ids=[...CQ.sel], rs=rows.filter(r=>ids.includes(r.id)); let done=0; msg(label);
    await pool(rs, 6, async r0=>{ const r=clone(r0); if(fn(r)===false) return; r.find=qaFindText(r, nName); await api.saveQa(auth.pw, r); done++; });
    CQ.sel.clear(); refresh(); await writeQaTab(); writeMsg(document,`${done}개 바꿨습니다.`); };
  $$('[data-cqt]',f).forEach(b=>b.onclick=async()=>{ const t=String($('[data-cqtag]',f).value||'').trim(); if(!t){ msg('태그를 입력하세요.'); return; } const add=b.dataset.cqt==='+';
    if(add){ const T=S.scriptTags=S.scriptTags||{}; T.qa=T.qa||[]; if(!T.qa.some(x=>low(x)===low(t))){ T.qa.push(t); try { await saveSettings(); } catch(x){ console.warn(x); } } }
    each(r=>{ const h=r.head=r.head||{}, tg=h.tags||[], has=tg.some(x=>low(x)===low(t)); if(add===has) return false; h.tags=add?[...tg,t]:tg.filter(x=>low(x)!==low(t)); }, add?'태그 붙이는 중…':'태그 빼는 중…'); });
  $('[data-cqmvok]',f)?.addEventListener('click',()=>{ const g=String($('[data-cqmv]',f).value||'').trim().toUpperCase(); if(!g){ msg('묶음 이름을 입력하세요.'); return; } each(r=>{ if(r.grp===g) return false; r.grp=g; }, '옮기는 중…'); });
}
/* 콘솔 머리: 제목줄 · 탭 · 보기 고르기 · 올리기 (세 보기 모두 같은 마크업, 모양은 .cx-a/.cx-b/.cx-c) */
const conHead = (t, info, state) => { const K=scriptSel>=0&&npcsRaw()[scriptSel]?scriptSel:0;
  return `<div class="cx-bar"><span>RCS CONSOLE</span><span>${info}</span><span>${state}</span></div>
  <div class="cx-tabs">${[['s','SCRIPTS','#write/s'],['q','Q&amp;A','#write/qa'],['n','NPC','#write/npc'],['t','TERMS','#write/terms']].map(([x,lab,h])=>`<a class="cx-tab${x===t?' on':''}" href="${h}" data-mgo>${lab}</a>`).join('')}<span class="cx-sp"></span>${conView()}<a class="cx-tab cx-up${t==='up'?' on':''}" href="#write/bulk" data-mgo>+ upload</a></div>`; };
document.addEventListener('click', e=>{ const v=e.target.closest?.('.cx-tabs [data-cv]'); if(v){ CV=v.dataset.cv; try { localStorage.setItem('domus-console-view',CV); } catch(x){} const y=window.scrollY; Promise.resolve(route(true)).then(()=>window.scrollTo(0,y)); return; }
  if(e.target.closest?.('.cx-tabs [data-act=edit-script]')) editScriptSettings(); });
function conHeadBind(f, redraw){
  $$('.cx-tabs [data-mgo]',f).forEach(a=>a.onclick=e=>{ e.preventDefault(); if(a.classList.contains('on')) return; if(!scrLeave()) return; writeWork=null; location.hash=a.getAttribute('href'); });
}
/* 수정·올리기 화면도 콘솔 틀(A·B·C) 안에: 그린 뒤 .wr 를 콘솔 창으로 감쌈 */
const wrMount = (t, ...a) => { const f=mount(...a); const w=f&&$('.wr',f); if(w && !w.closest('.cx')){ const box=document.createElement('div'); box.className=`cx cx-${CV} cx-ed`;
  box.innerHTML=conHead(t, t==='up'?'UPLOAD':'EDIT', ''); w.parentNode.insertBefore(box,w); const pad=document.createElement('div'); pad.className='cx-pad'; box.appendChild(pad); pad.appendChild(w); conHeadBind(box); } const bx=f&&$('.cx-ed',f), cx=f&&$('.cx',f), el=f&&$('.edl',f); if(cx&&el&&!el.closest('.cx')){ const tb=$('.cx-tabs',cx), sp=tb&&$('.cx-sp',tb); if(sp) sp.after(el); } const bar=bx&&$('.wr-bar',f); if(bar&&!bar.closest('.cx')) $('.cx-pad',bx).appendChild(bar); return f; };
/* 콘솔 위 탭: 스크립트(전체 표) · 묶음 · Q&A · NPC */
const conTabs = (t, k) => conHead(t==='g'?'s':t, '', '');
/* 콘솔 · 스크립트 탭: 전체 스크립트를 한 표로. 탐색기와 같은 제목 목록만 쓰고, 한 쪽(기본 50편)씩만 그림 */
let CT = {q:'', npc:'', place:'', grp:'', ev:'', per:50, pg:0, sel:new Set(), last:null};
const ctGrpRaw = r => String(r.grp||'').replace(/^[^=|]*=\s*/,'').split('|')[0].trim().toUpperCase();
/* 여러 요청을 8개씩 동시에 보냄 (한 편씩 차례로 보내면 수백 편에 몇 분 걸림) */
const pool = async (arr, n, fn) => { let i=0, ok=0; const run=async()=>{ while(i<arr.length){ const x=arr[i++]; try { await fn(x); ok++; } catch(e){ console.warn(e); } } }; await Promise.all(Array.from({length:Math.min(n,arr.length)},run)); return ok; };
const ctDrop = ids => { SCR.idx=null; SCR.counts=null; SCR.find={}; SCR.from={}; Object.keys(SCR.list).forEach(x=>delete SCR.list[x]); ids.forEach(id=>delete SCR.full[id]); };
async function writeTable(){
  if(!SCR.idx){ try { SCR.idx=await api.scriptIndex(); } catch(e){ SCR.idx=[]; } }
  const npcL=npcsRaw(), byId=new Map(npcL.map((m,j)=>[m.id,j]));
  const nk = CT.npc!=='' && npcL[+CT.npc] ? +CT.npc : -1, nc = nk>=0 ? npcL[nk] : null;
  const vrows = nc ? npcRows(nc) : [], vg = nc ? new Map(vrows.map(r=>[r.id,r])) : null, grps = nc ? grpOrder(vrows) : [];
  const places = [...new Set(SCR.idx.filter(r=>placeKey(r.npc)).map(r=>r.npc))].sort();
  const owner = r => { if(byId.has(r.npc)) return byId.get(r.npc); const c=(r.chars||[]).map(low); return npcL.findIndex(m=>nameKeys(m).some(x=>c.includes(x))); };
  const q = low(CT.q);
  let all = SCR.idx.map(r=>{ const v=vg&&vg.get(r.id), o=npcL[byId.get(r.npc)]; return {r, v, title:String(L(r.title)||''), pl:placeKey(r.npc)?placeName(r.npc):String(L(r.where)||''), who:o?String(L(o.name)||''):'', grp:v?v.grp:ctGrpRaw(r)}; });
  if(nc) all=all.filter(x=>x.v);
  if(CT.place) all=all.filter(x=>x.r.npc===CT.place);
  if(nc && CT.grp) all=all.filter(x=>x.grp===CT.grp);
  if(CT.ev==='ev') all=all.filter(x=>x.r.ev); else if(CT.ev==='ment') all=all.filter(x=>x.v&&x.v.ment);
  if(q) all=all.filter(x=>low(x.title).includes(q));
  if(nc) all.sort((a,b)=>vrows.indexOf(a.v)-vrows.indexOf(b.v));
  const pn=Math.max(1,Math.ceil(all.length/CT.per)); if(CT.pg>=pn) CT.pg=pn-1; if(CT.pg<0) CT.pg=0;
  const view=all.slice(CT.pg*CT.per,(CT.pg+1)*CT.per), n=CT.sel.size;
  const row = x => { const r=x.r, on=CT.sel.has(r.id), ow=owner(r), cast=[x.who,...(r.chars||[])].filter(Boolean).filter((v,i,a)=>a.findIndex(y=>String(y).trim().toLowerCase()===String(v).trim().toLowerCase())===i);
    const tg=`${x.v&&x.v.ment?' <span class="ev-tg ev-m">mentioned</span>':''}${r.ev?' <span class="ev-tg ev-e">event</span>':''}`, who=`${esc(cast.slice(0,2).join(', '))}${cast.length>2?' +'+(cast.length-2):''}`;
    if(CV==='b') return `<button type="button" class="cx-li${CT.cur===r.id?' on':''}" data-tcur="${esc(r.id)}"><span style="min-width:0"><input type="checkbox" data-ts="${esc(r.id)}" ${on?'checked':''} aria-label="선택"> ${esc(x.title||'(제목 없음)')}${tg}</span><span class="mute">${esc(x.grp)}</span></button>`;
    return `<tr class="${on?'sel':''}"><td class="cx-ck"><input type="checkbox" data-ts="${esc(r.id)}" ${on?'checked':''} aria-label="선택"></td>
      <td><span class="wr-lt">${esc(x.title||'(제목 없음)')}</span>${tg}</td><td>${who}</td><td>${esc(x.pl)}</td><td>${esc(x.grp)}</td>
      <td class="cx-act">${ow>=0?`<a class="lk" href="#write/${ow}/${esc(r.id)}">수정</a> · `:''}<button type="button" class="lk" data-tgo="${esc(r.id)}">보기</button> · <button type="button" class="lk" data-sexp="${esc(r.id)}">내보내기</button> · <button type="button" class="lk" data-tdel="${esc(r.id)}">삭제</button></td></tr>`; };
  const sel = (f, ph, opts, cur) => `<select data-tf="${f}" aria-label="${ph}"><option value="">${ph}</option>${opts.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(cur)?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
  const bar = `<div class="ct-bar"><input type="search" class="b-in" data-tq value="${esc(CT.q)}" placeholder="제목 검색" aria-label="제목 검색">
    ${sel('npc','NPC 전체',npcL.map((m,j)=>[j,L(m.name)||'—']),CT.npc)}${sel('place','장소 전체',places.map(p=>[p,placeName(p)]),CT.place)}
    ${nc?sel('grp','묶음 전체',grps.map(g=>[g,g]),CT.grp):''}${sel('ev','표시 전체',[['ev','event'],...(nc?[['ment','mentioned']]:[])],CT.ev)}<span class="mute">${all.length}편</span></div>`;
  const allck = `<input type="checkbox" data-tall ${view.length&&view.every(x=>CT.sel.has(x.r.id))?'checked':''} aria-label="이 쪽 전체 선택">`;
  const head = `<tr><th class="cx-ck">${allck}</th><th>TITLE</th><th>NPC</th><th>LOCATION</th><th>GROUP</th><th></th></tr>`;
  /* B: 왼쪽 목록 + 오른쪽에서 바로 고치기 (제목·장면 지문·선택지, 영어/한국어) */
  if(CV==='b' && !CT.cur && view[0]) CT.cur=view[0].r.id;
  const curRow = CV==='b' && CT.cur ? (SCR.full[CT.cur] || (await api.scriptGet(CT.cur).catch(()=>null))) : null; if(curRow) SCR.full[CT.cur]=curRow;
  const curX = curRow ? all.find(x=>x.r.id===curRow.id) || {title:String(L(curRow.head?.title)||''), grp:curRow.grp, pl:'', who:''} : null, curOw = curRow ? owner(curRow) : -1;
  const detail = !curRow ? '<p class="mute">왼쪽에서 스크립트를 고르세요.</p>' : `<div class="cx-h1">${esc(curX.title||'(제목 없음)')}</div>
    <div class="cx-sub">${esc(curX.who||'')}${curX.pl?' · '+esc(curX.pl):''} · ${esc(curX.grp||'')} · <button type="button" class="lk" data-tgo="${esc(curRow.id)}">탐색기에서 보기</button>${curOw>=0?` · <a class="lk" href="#write/${curOw}/${esc(curRow.id)}">장면 구조 고치기</a>`:''}</div>
    ${scrInlineForm(curRow)}<p class="cx-dact"><button type="button" class="btn" data-sisave>저장</button> <button type="button" class="lk" data-sicancel>되돌리기</button> <button type="button" class="lk" data-sexp="${esc(curRow.id)}">내보내기</button> <button type="button" class="lk cs-del" data-tdel="${esc(curRow.id)}">이 스크립트 삭제</button></p>`;
  const pager = `<div class="ct-pg"><button type="button" class="lk" data-tpg="-1" ${CT.pg?'':'disabled'}>‹ 이전</button><span>${CT.pg+1} / ${pn}</span><button type="button" class="lk" data-tpg="1" ${CT.pg<pn-1?'':'disabled'}>다음 ›</button>
    <select data-tper aria-label="한 쪽에 볼 편 수">${[20,50,100].map(v=>`<option value="${v}" ${v===CT.per?'selected':''}>${v}편씩</option>`).join('')}</select></div>`;
  const bulk = `<div class="cx-foot">${n?`<span class="cs-sel">${n}편 선택</span>
    ${nc?`<input type="text" class="b-in" data-tmv list="ctG" placeholder="묶음 이름" aria-label="옮길 묶음" style="width:14ch;flex:0 0 auto"><datalist id="ctG">${grps.map(g=>`<option value="${esc(g)}">`).join('')}</datalist><button type="button" class="lk" data-tmvok>묶음 옮기기</button>`:'<span class="mute">묶음은 NPC를 고르면 옮길 수 있습니다.</span>'}
    <select data-tcast aria-label="NPC 붙이기, 빼기"><option value="">NPC 붙이기, 빼기</option>${npcL.map((m,j)=>`<option value="+${j}">+ ${esc(L(m.name)||'—')}</option><option value="-${j}">− ${esc(L(m.name)||'—')}</option>`).join('')}</select>
    ${places.length?`<select data-tplace aria-label="장소 옮기기"><option value="">장소 옮기기</option>${places.map(p=>`<option value="${esc(p)}">${esc(placeName(p))}</option>`).join('')}</select>`:''}
    ${n<all.length?`<button type="button" class="lk" data-tallres>${all.length}편 모두 선택</button>`:''}<button type="button" class="lk cs-del" data-tdelsel>삭제</button><button type="button" class="lk" data-tclr>선택 해제</button>`:'<span class="cx-state">체크해서 여러 편을 한꺼번에 옮기거나 지울 수 있습니다.</span>'}<button type="button" class="lk" data-texp>${n?`${n}편 내보내기`:`${all.length}편 모두 내보내기`}</button>${n?'':`<a class="lk" href="#write/${nk>=0?nk:Math.max(0,scriptSel)}/new">+ 새 스크립트</a>`}<span class="wr-msg" role="status"></span></div>`;
  const f = mount('script','wr-page', `${header('script')}<main class="mainw">
    <div class="crumb"><span><a href="#${viewNow}">← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">${TT(P_SCRIPTS)}CONSOLE\\SCRIPTS\\</span></span></div>
    <div class="cx cx-${CV}">${conHead('s', `SCRIPTS · ${all.length}`, n?`${n} selected`:'')}<div class="cx-pad">${bar}</div>
      ${CV==='b'?`<div class="cx-split"><div class="cx-side"><h5>${allck} ${all.length}편</h5><div class="cx-list">${view.map(row).join('')||'<p class="mute">해당하는 스크립트가 없습니다.</p>'}</div>${pn>1?pager:''}</div><div class="cx-detail">${detail}</div></div>`
        :`<div class="cx-tablewrap"><table class="cx-t">${head}${view.map(row).join('')}</table>${view.length?'':'<p class="wr-help cx-pad">해당하는 스크립트가 없습니다.</p>'}</div>${pn>1||all.length>20?`<div class="cx-pad">${pager}</div>`:''}`}
      ${bulk}</div></main>`);
  const msg = t => writeMsg(f,t), again = (top) => { const y=window.scrollY; writeTable().then(()=>window.scrollTo(0,top?0:y)); };
  $('[data-texp]',f)?.addEventListener('click',()=>{ const ids=n?[...CT.sel]:all.map(x=>x.r.id); scrExport(ids, n?'selected':(nc?L(nc.name,'en'):'all')); });
  conHeadBind(f, again);
  $$('[data-tcur]',f).forEach(b=>b.onclick=e=>{ if(e.target.matches('input')) return; if(conDirty() && !confirm('저장하지 않은 내용이 있습니다. 버릴까요?')) return; CT.cur=b.dataset.tcur; again(); });
  if(curRow) scrInlineBind(f, curRow.id, curX.who||'', ()=>{ again(); });
  let qT; $('[data-tq]',f).addEventListener('input',e=>{ clearTimeout(qT); const v=e.target.value; qT=setTimeout(()=>{ CT.q=v; CT.pg=0; writeTable().then(()=>{ const x=$('[data-tq]'); if(x){ x.focus(); x.setSelectionRange(x.value.length,x.value.length); } }); },300); });
  $$('[data-tf]',f).forEach(s=>s.onchange=()=>{ const k=s.dataset.tf; CT[k]=s.value; if(k==='npc'){ CT.grp=''; if(CT.ev==='ment') CT.ev=''; } CT.pg=0; CT.sel.clear(); again(); });
  $$('[data-tpg]',f).forEach(b=>b.onclick=()=>{ CT.pg+=+b.dataset.tpg; again(true); });
  $('[data-tper]',f)?.addEventListener('change',e=>{ CT.per=+e.target.value; CT.pg=0; again(true); });
  $$('[data-ts]',f).forEach(x=>x.onclick=e=>{ const id=x.dataset.ts, ids=view.map(v=>v.r.id);
    if(e.shiftKey && CT.last && ids.includes(CT.last)){ const a=ids.indexOf(CT.last), b=ids.indexOf(id); ids.slice(Math.min(a,b),Math.max(a,b)+1).forEach(v=>CT.sel.add(v)); }
    else x.checked?CT.sel.add(id):CT.sel.delete(id); CT.last=id; again(); });
  $('[data-tall]',f)?.addEventListener('click',e=>{ view.forEach(v=>e.target.checked?CT.sel.add(v.r.id):CT.sel.delete(v.r.id)); again(); });
  $('[data-tclr]',f)?.addEventListener('click',()=>{ CT.sel.clear(); again(); });
  $('[data-tallres]',f)?.addEventListener('click',()=>{ all.forEach(x=>CT.sel.add(x.r.id)); again(); });
  $$('[data-tgo]',f).forEach(b=>b.onclick=()=>goScript(b.dataset.tgo));
  $$('[data-tdel]',f).forEach(b=>b.onclick=async()=>{ if(!twoClick(b,'한 번 더 누르면 삭제')) return; const id=b.dataset.tdel;
    try { await api.deleteScript(auth.pw,id); CT.sel.delete(id); ctDrop([id]); again(); } catch(x){ msg(x.message); } });
  $('[data-tdelsel]',f)?.addEventListener('click',async e=>{ if(!twoClick(e.currentTarget,`한 번 더 누르면 ${n}편 삭제`)) return; const ids=[...CT.sel]; let done=0, prog=0;
    e.currentTarget.disabled=true; msg(`삭제 중… 0 / ${ids.length}`);
    done=await pool(ids, 8, async id=>{ await api.deleteScript(auth.pw,id); if(++prog%10===0) msg(`삭제 중… ${prog} / ${ids.length}`); });
    ctDrop(ids); CT.sel.clear(); await writeTable(); writeMsg(document,`${done}편 삭제했습니다.`); });
  /* 여러 편의 NPC·장소 바꾸기: 한 편씩 받아서 다시 저장 */
  const eachRow = async (fn, label) => { const ids=[...CT.sel]; let done=0, skip=0;
    await pool(ids, 8, async id=>{ try { const row=await api.scriptGet(id); if(!row || fn(row)===false){ skip++; return; }
        const own=npcL.find(m=>m.id===row.npc); row.find=findText(row, own?L(own.name):''); await api.saveScript(auth.pw,row); done++; if(done%10===0) msg(`${label} ${done} / ${ids.length}`); }
      catch(x){ console.warn(x); skip++; } });
    ctDrop(ids); CT.sel.clear(); await writeTable(); writeMsg(document,`${done}편 바꿨습니다.${skip?` ${skip}편은 그대로입니다.`:''}`); };
  $('[data-tcast]',f)?.addEventListener('change',e=>{ const v=e.target.value; if(!v) return; const m=npcL[+v.slice(1)], add=v[0]==='+', nm=L(m.name,'en')||L(m.name), mk=nameKeys(m), has=a=>(a||[]).some(x=>mk.includes(low(x)));
    msg('바꾸는 중…'); eachRow(row=>{ const h=row.head=row.head||{};
      if(add){ if(row.npc===m.id || has(h.chars)) return false; h.chars=[...(h.chars||[]), nm]; if(has(h.ment)) h.ment=h.ment.filter(x=>!mk.includes(low(x))); }
      else { if(row.npc===m.id || (!has(h.chars) && !has(h.ment))) return false; h.chars=(h.chars||[]).filter(x=>!mk.includes(low(x))); if(h.ment) h.ment=h.ment.filter(x=>!mk.includes(low(x))); } }, '바꾸는 중…'); });
  $('[data-tplace]',f)?.addEventListener('change',e=>{ const p=e.target.value; if(!p) return; msg('옮기는 중…');
    eachRow(row=>{ if(!placeKey(row.npc) || row.npc===p) return false; row.npc=p; row.head=row.head||{}; row.head.place=p.slice(6); }, '옮기는 중…'); });
  $('[data-tmvok]',f)?.addEventListener('click',async()=>{ const to=String($('[data-tmv]',f)?.value||'').trim().toUpperCase(); if(!to){ msg('묶음 이름을 입력하세요.'); return; }
    const c=clone(npcL[nk]), rows=npcRows(c), s=rows.filter(r=>CT.sel.has(r.id)), o=rows.filter(r=>!CT.sel.has(r.id)); s.forEach(r=>r.grp=to);
    const go=grpOrder(o); if(!go.includes(to)) go.push(to); npcView(c, byGroups(go,[...o,...s]));
    const l=clone(npcsRaw()); l[nk]=c; const old=S.npcs; S.npcs=l;
    try { await saveSettings(); } catch(x){ S.npcs=old; msg(x.message); return; }
    if(c.id) scrDrop(c.id); CT.sel.clear(); await writeTable(); writeMsg(document,`${s.length}편을 ${to} 묶음으로 옮겼습니다.`); });
}

/* 스크립트 한 편 */
async function writeScript(k, sid){
  const n=npcsRaw()[k]; if(!n.id){ location.hash='#write/'+k; return; }
  const key=k+'/'+sid;
  if(!writeWork || writeWork.key!==key){
    let row=null;
    if(sid==='new'){ let rows=[]; try { rows=await api.scriptList(n.id); } catch(e){}
      const last=rows[rows.length-1]; row={id:null, npc:n.id, grp:scrNewGrp||(last?last.grp:'FIRST MEETING'), ord:(last?last.ord:0)+1, head:{title:'',summary:'',chars:[],where:'',when:'',needs:'',passage:''}, body:{scenes:[{id:'1',title:'',text:'',end:'end',choices:[],outs:[],next:''}]}, links:[]}; }
    else { try { row=await api.scriptGet(sid); } catch(e){ console.error(e); } if(!row){ toast('스크립트를 찾지 못했습니다.'); location.hash='#write/'+k; return; } }
    row.head=row.head||{}; row.body=row.body||{}; row.body.scenes=row.body.scenes||[]; if(!row.body.scenes.length) row.body.scenes.push({id:'1',title:'',text:'',end:'end',choices:[],outs:[],next:''});
    scrNewGrp=null; writeWork={key, k, row, pick:null, saved:JSON.stringify(row)};
  }
  const W=writeWork, row=W.row, h=row.head, sc=row.body.scenes, tags=scrTags();
  const g = v => LGet(v, EDL), ph = v => LOther(v, EDL);
  const inp = (f, label) => `<label class="wr-f"><span>${label}</span><input type="text" data-h="${f}" value="${esc(g(h[f]))}" placeholder="${esc(ph(h[f]))}"></label>`;
  const back='#write/s';
  const sceneName = (j) => `장면 ${pad(j+1)}${g(sc[j].title)?' · '+g(sc[j].title):''}`;
  const targetSel = (path, to, name) => { const known=!to || to[0]==='@' || to[0]==='!' || sc.some(x=>x.id===to);
    return `<select class="wr-to" data-to="${path}" aria-label="이어질 곳"><option value="" ${!to?'selected':''}>끝</option>${sc.map((x,j)=>`<option value="${esc(x.id)}" ${to===x.id?'selected':''}>${esc(sceneName(j))}</option>`).join('')}
      ${to&&to[0]==='!'?`<option value="!" selected>상황에 따라: ${esc(name||'')}</option>`:''}${to&&to[0]==='@'?`<option value="${esc(to)}" selected>${to.length>1?'다른 스크립트':(name?'아직 없음':'고르지 않음')}: ${esc(name||'')}</option>`:''}${known?'':`<option value="${esc(to)}" selected>(지운 장면)</option>`}<option value="@pick">다른 스크립트 고르기…</option></select>`; };
  const picker = path => W.pick && W.pick.path===path ? `<div class="wr-pick"><input type="search" data-pq placeholder="스크립트 제목, NPC, 내용으로 찾기" value="${esc(W.pick.q||'')}"><div class="wr-pick-r">${(W.pick.res||[]).map(r=>`<button type="button" data-pr="${esc(r.id)}" data-pn="${esc(fromName(r))}">${esc(fromName(r))}</button>`).join('')||`<span class="wr-help">${W.pick.q?(W.pick.busy?'찾는 중…':'결과 없음'):'두 글자 이상 입력하세요.'}</span>`}</div><button type="button" class="lk" data-pcancel>닫기</button></div>` : '';
  const chips = (path, arr, kind) => `<div class="wr-tags">${arr.map((x,i)=>`<span class="wr-chip ${kind}">${esc(kind==='res'?resTxt(x):condTxt(x))}<button type="button" data-trm="${path}|${i}" aria-label="빼기">×</button></span>`).join('')}
      <input type="text" class="wr-tin" data-tin="${path}" list="dl-${kind}" placeholder="${kind==='res'?'결과 (예: Rage)':kind==='cast'?'등장인물':'조건 (예: Defiant, Athletics: Challenging)'}">${kind==='res'?`<select class="wr-sig" data-tsig="${path}" aria-label="세기">${RES_SIGNS.map(x=>`<option ${x==='+'?'selected':''}>${x}</option>`).join('')}</select>`:''}</div>`;
  const choiceRow = (si, ci, c, kind) => { const p=`${kind}:${si}:${ci}`;
    return `<div class="wr-ch"><div class="wr-ch-h"><span class="wr-n">${kind==='c'?pad(ci+1):'조건 '+pad(ci+1)}</span>${kind==='c'?`<input type="text" class="wr-ct" data-ct="${si}:${ci}" value="${esc(g(c.text))}" placeholder="${esc(ph(c.text)||'선택지 문구')}">`:'<span></span>'}${targetSel(p,c.to,c.toName)}
        <span class="wr-tools"><button type="button" data-cm="${p}" data-d="-1" title="위로">↑</button><button type="button" data-cm="${p}" data-d="1" title="아래로">↓</button><button type="button" data-cdel="${p}" title="삭제">✕</button></span></div>
      <div class="wr-ch-t"><span class="wr-lab">조건</span>${chips(p+':cond', c.cond||[], 'cond')}<span class="wr-lab">결과</span>${chips(p+':res', c.res||[], 'res')}</div>${picker(p)}</div>`; };
  const sceneHTML = (x, si) => { const end=sceneEnd(x);
    return `<section class="wr-sc" id="wsc-${si}"><div class="wr-evh"><b>장면 ${pad(si+1)}</b><input type="text" data-st="${si}" value="${esc(g(x.title))}" placeholder="장면 이름 (선택)" aria-label="장면 이름"><span></span>
        <span class="wr-tools"><button type="button" data-sm="${si}" data-d="-1" title="위로">↑</button><button type="button" data-sm="${si}" data-d="1" title="아래로">↓</button><button type="button" data-sdel="${si}" title="삭제">✕</button></span></div>
      <textarea class="wr-ta" data-sx="${si}" rows="5" placeholder="${esc(ph(x.text)||'본문')}">${esc(g(x.text))}</textarea>
      <div class="wr-end"><label class="wr-f"><span>끝나는 방식</span><select data-se="${si}">${SCENE_ENDS.map(([v,l])=>`<option value="${v}" ${end===v?'selected':''}>${l}</option>`).join('')}</select></label>
        ${end==='next'||end==='all'?`<label class="wr-f"><span>${end==='all'?'다 본 뒤 이어질 곳':'이어질 곳'}</span>${targetSel('n:'+si, x.next, x.nextName)}</label>`:''}</div>
      ${end==='next'||end==='all'?picker('n:'+si):''}
      ${end==='pick'||end==='all'?`<div class="wr-chs">${(x.choices||[]).map((c,ci)=>choiceRow(si,ci,c,'c')).join('')}<button type="button" class="lk" data-cadd="c:${si}">+ 선택지 추가</button></div>`:''}
      ${end==='cond'?`<div class="wr-chs">${(x.outs||[]).map((c,ci)=>choiceRow(si,ci,c,'o')).join('')}<button type="button" class="lk" data-cadd="o:${si}">+ 조건 추가</button></div>`:''}
    </section>`; };
  const groups=[...new Set(['FIRST MEETING','RECURRING','CONDITIONAL','DIALOGUE POOL','OUTCOMES', row.grp].filter(Boolean))];
  const castNames=[...new Set([...tags.cast, ...npcsRaw().map(x=>L(x.name,'en')).filter(Boolean)])];
  const f = wrMount('s','script','wr-page', `${header('script')}<main class="mainw">
    <div class="crumb"><span><a href="${back}" data-wback>← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">${TT(P_SCRIPTS)}${esc(String(L(n.name)||'').replace(/\s+/g,'-'))}\\${row.id?'WRITE':'NEW'}\\</span></span>${wrLang()}</div>
    <div class="wr">
      <details class="wr-drop" ${W.pasteOpen?'open':''} data-paste><summary>글 붙여넣기</summary>
        <p class="wr-help">아래 형식으로 쓴 글을 붙여넣고 [칸 채우기]를 누르면 위의 칸과 장면이 채워집니다. 지금 쓰는 언어(${EDL==='ko'?'한국어':'English'}) 칸에 들어갑니다.<br># 장면, &gt; 선택지, ? 조건별 결과, [ ] 조건, ( ) 결과, → 이어질 곳(장면 번호, @스크립트 제목, 끝)</p>
        <textarea class="wr-ta" data-pastebox rows="8" placeholder="${esc(SCENE_SAMPLE)}"></textarea>
        <span class="wr-links"><button type="button" class="lk" data-pfill>칸 채우기</button><button type="button" class="lk" data-psample>형식 예시 넣기</button><button type="button" class="lk" data-pexport>지금 내용을 글로 보기</button></span></details>
      <div class="wr-row" style="margin-top:14px"><label class="wr-f"><span>묶음</span><input type="text" data-grp value="${esc(row.grp||'')}" list="wrGroups"></label><span></span></div>
      <input type="text" class="wr-title" data-h="title" value="${esc(g(h.title))}" placeholder="${esc(ph(h.title)||'스크립트 제목')}" aria-label="제목">
      <h3 class="wr-h">개요</h3><textarea class="wr-ta" data-h="summary" rows="3" placeholder="${esc(ph(h.summary)||'어떤 사건인지 짧게')}">${esc(g(h.summary))}</textarea>
      <h3 class="wr-h">등장인물</h3>${chips('cast', (h.chars||[]).map(x=>({n:x})), 'cast')}
      <div class="wr-meta" style="margin-top:12px">${inp('where','장소')}${inp('when','시간')}${inp('needs','볼 수 있는 조건')}${inp('passage','패시지 (게임 장면 이름)')}</div>
      <h3 class="wr-h">장면 (${sc.length})</h3>
      <p class="wr-help">보는 화면에는 지금 장면과 선택지만 나오고, 이전 선택지로 돌아가 다른 선택지도 볼 수 있습니다.</p>
      ${sc.map(sceneHTML).join('')}
      <button type="button" class="lk wr-add" data-sadd>+ 장면 추가</button>
      <datalist id="wrGroups">${groups.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
      <datalist id="dl-cond">${tags.cond.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
      <datalist id="dl-res">${tags.res.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
      <datalist id="dl-cast">${castNames.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    </div>
    <div class="wr-bar"><span class="wr-msg" role="status"></span>${row.id?'<button type="button" class="lk" data-wdel>이 스크립트 삭제</button>':''}<button type="button" class="btn ghost" data-wcancel>취소</button><button type="button" class="btn" data-wsave>${row.id?'저장':'업로드'}</button></div>
    </main>`);
  const msg = t => writeMsg(f,t);
  const redraw = (focus) => { const y=window.scrollY; writeScript(k, sid).then(()=>{ window.scrollTo(0,y); if(focus){ const el=document.querySelector(focus); el?.focus(); } }); };
  $$('.wr-ta',f).forEach(growTA);
  const at = p => { const [kind,si,ci]=p.split(':'); const x=sc[+si]; if(kind==='n') return {x, o:x}; return {x, o:(kind==='c'?x.choices:x.outs)[+ci], arr:kind==='c'?x.choices:x.outs, ci:+ci}; };
  f.addEventListener('input', e => { const t=e.target, d=t.dataset;
    if(d.h) h[d.h]=LSet(h[d.h],EDL,t.value);
    else if(d.grp!==undefined) row.grp=t.value.trim().toUpperCase();
    else if(d.st!==undefined) sc[+d.st].title=LSet(sc[+d.st].title,EDL,t.value);
    else if(d.sx!==undefined) sc[+d.sx].text=LSet(sc[+d.sx].text,EDL,t.value);
    else if(d.ct!==undefined){ const [si,ci]=d.ct.split(':').map(Number); const c=sc[si].choices[ci]; c.text=LSet(c.text,EDL,t.value); }
    else if(d.pq!==undefined){ W.pick.q=t.value; clearTimeout(W.pick.t); W.pick.t=setTimeout(async()=>{ const q=W.pick?.q?.trim(); if(!q||q.length<2) return; W.pick.busy=1; try { W.pick.res=(await api.scriptFind(q)).filter(r=>r.id!==row.id); } catch(x){ W.pick.res=[]; } W.pick.busy=0; redraw('[data-pq]'); }, 300); }
    if(t.tagName==='TEXTAREA') growTA(t); });
  f.addEventListener('change', e => { const t=e.target, d=t.dataset;
    if(d.se!==undefined){ const x=sc[+d.se]; x.end=t.value; x.choices=x.choices||[]; x.outs=x.outs||[]; if((x.end==='pick'||x.end==='all')&&!x.choices.length) x.choices.push({text:'',cond:[],res:[],to:''}); if(x.end==='cond'&&!x.outs.length) x.outs.push({cond:[],res:[],to:''}); redraw(); }
    else if(d.to!==undefined){ const {x,o}=at(d.to), isN=d.to[0]==='n'; if(t.value==='@pick'){ W.pick={path:d.to, q:'', res:[]}; redraw('[data-pq]'); return; }
      if(isN){ x.next=t.value; x.nextName=''; } else { o.to=t.value; o.toName=''; } }
    else if(d.tin!==undefined){ addTag(d.tin, t.value); } });
  const addTag = (path, v) => { v=String(v||'').trim(); if(!v) return;
    if(path==='cast'){ h.chars=h.chars||[]; v.split(/[,，]/).map(x=>x.trim()).filter(Boolean).forEach(x=>{ if(!h.chars.includes(x)) h.chars.push(x); }); redraw(`[data-tin="cast"]`); return; }
    const parts=path.split(':'), field=parts.pop(), {o}=at(parts.join(':')); o[field]=o[field]||[];
    if(field==='cond'){ const c=parseCond(v); if(c) o.cond.push(c); }
    else { const sig=$(`[data-tsig="${path}"]`,f)?.value||'+'; parseRes(v,sig).forEach(r=>o.res.push(r)); }
    redraw(`[data-tin="${path}"]`); };
  $$('[data-tin]',f).forEach(i=>i.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); addTag(i.dataset.tin, i.value); } }));
  $$('[data-trm]',f).forEach(b=>b.onclick=()=>{ const [path,i]=b.dataset.trm.split('|'); if(path==='cast'){ h.chars.splice(+i,1); } else { const parts=path.split(':'), field=parts.pop(), {o}=at(parts.join(':')); o[field].splice(+i,1); } redraw(); });
  $$('[data-pr]',f).forEach(b=>b.onclick=()=>{ const {x,o}=at(W.pick.path); if(W.pick.path[0]==='n'){ x.next='@'+b.dataset.pr; x.nextName=b.dataset.pn; } else { o.to='@'+b.dataset.pr; o.toName=b.dataset.pn; } W.pick=null; redraw(); });
  $('[data-pcancel]',f)?.addEventListener('click',()=>{ W.pick=null; redraw(); });
  $$('[data-wl]',f).forEach(b=>b.onclick=()=>{ EDL=b.dataset.wl; redraw(); });
  $('[data-sadd]',f).onclick=()=>{ const ids=new Set(sc.map(x=>x.id)); let i=sc.length+1; while(ids.has(String(i))) i++; const prev=sc[sc.length-1]; sc.push({id:String(i),title:'',text:'',end:'end',choices:[],outs:[],next:''});
    if(prev && sceneEnd(prev)==='end'){ prev.end='next'; prev.next=String(i); } redraw(`#wsc-${sc.length-1} textarea`); };
  $$('[data-sm]',f).forEach(b=>b.onclick=()=>{ const j=+b.dataset.sm, t=j+(+b.dataset.d); if(t<0||t>=sc.length) return; [sc[j],sc[t]]=[sc[t],sc[j]]; redraw(); });
  $$('[data-sdel]',f).forEach(b=>b.onclick=()=>{ if(sc.length<2) return; if(!twoClick(b,'한 번 더')) return; const gone=sc.splice(+b.dataset.sdel,1)[0];
    sc.forEach(x=>{ if(x.next===gone.id) x.next=''; [...(x.choices||[]),...(x.outs||[])].forEach(c=>{ if(c.to===gone.id) c.to=''; }); }); redraw(); });
  $$('[data-cadd]',f).forEach(b=>b.onclick=()=>{ const [kind,si]=b.dataset.cadd.split(':'); const x=sc[+si]; if(kind==='c'){ x.choices.push({text:'',cond:[],res:[],to:''}); redraw(`[data-ct="${si}:${x.choices.length-1}"]`); } else { x.outs.push({cond:[],res:[],to:''}); redraw(); } });
  $$('[data-cm]',f).forEach(b=>b.onclick=()=>{ const {arr,ci}=at(b.dataset.cm), t=ci+(+b.dataset.d); if(t<0||t>=arr.length) return; [arr[ci],arr[t]]=[arr[t],arr[ci]]; redraw(); });
  $$('[data-cdel]',f).forEach(b=>b.onclick=()=>{ const {arr,ci}=at(b.dataset.cdel); arr.splice(ci,1); redraw(); });
  $('[data-paste]',f).addEventListener('toggle',e=>{ W.pasteOpen=e.currentTarget.open; });
  $('[data-psample]',f).onclick=()=>{ const t=$('[data-pastebox]',f); t.value=SCENE_SAMPLE; growTA(t); };
  $('[data-pexport]',f).onclick=()=>{ const t=$('[data-pastebox]',f); t.value=scenesToText(row,EDL); growTA(t); };
  $('[data-pfill]',f).onclick=e=>{ const txt=$('[data-pastebox]',f).value; if(!txt.trim()){ msg('붙여넣을 글이 없습니다.'); return; }
    const filled=sc.some(x=>g(x.text).trim()||(x.choices||[]).length); if(filled && !twoClick(e.currentTarget,'지금 장면을 바꿉니다. 한 번 더 누르세요')) return;
    const p=parseScenes(txt); if(!p.scenes.length){ msg('장면을 찾지 못했습니다. # 1 처럼 장면을 시작하세요.'); return; }
    for(const kk of ['title','summary','where','when','needs','passage']) if(p.head[kk]!==undefined) h[kk]=LSet(h[kk],EDL,p.head[kk]);
    if(p.head.chars) h.chars=p.head.chars; if(p.head.grp) row.grp=p.head.grp.toUpperCase();
    row.body.scenes=p.scenes.map(x=>({...x, title:x.title?LSet('',EDL,x.title):'', text:LSet('',EDL,x.text), choices:x.choices.map(c=>({...c, text:LSet('',EDL,c.text)}))}));
    W.pasteOpen=false; redraw(); setTimeout(()=>{ const m=$('.wr-msg'); if(m) m.textContent='칸을 채웠습니다. 확인 후 저장하세요.'; },30); };
  const leave = to => { writeWork=null; location.hash=to; };
  $('[data-wcancel]',f).onclick=()=>leave(back);
  $('[data-wback]',f).onclick=e=>{ e.preventDefault(); if(wwDirty() && !confirm('저장하지 않은 내용이 있습니다. 버릴까요?')) return; leave(back); };
  $('[data-wdel]',f)?.addEventListener('click',async e=>{ if(!twoClick(e.currentTarget,'한 번 더 누르면 삭제')) return; try { await api.deleteScript(auth.pw,row.id); scrDrop(n.id); leave(back); } catch(x){ msg(x.message); } });
  $('[data-wsave]',f).onclick=async e=>{ const btn=e.currentTarget;
    if(!String(L(h.title)||'').trim()){ msg('제목을 입력하세요.'); return; }
    /* 붙여넣기로 들어온 @제목은 제목이 정확히 같은 스크립트 하나로 연결 */
    const loose=[]; sc.forEach((x,si)=>{ if(x.next==='@') loose.push({o:x, f:'next', nf:'nextName', si}); [...(x.choices||[]),...(x.outs||[])].forEach(c=>{ if(c.to==='@') loose.push({o:c, f:'to', nf:'toName', si}); }); });
    btn.disabled=true; msg('저장 중…');
    try {
      for(const l of loose){ const name=String(l.o[l.nf]||'').trim().toLowerCase(); const hits=name?(await api.scriptFind(name)).filter(r=>String(L(r.head?.title,'en')||'').trim().toLowerCase()===name || String(L(r.head?.title,'ko')||'').trim().toLowerCase()===name):[];
        if(hits.length===1){ l.o[l.f]='@'+hits[0].id; l.o[l.nf]=fromName(hits[0]); } }
      const left=loose.filter(l=>l.o[l.f]==='@'), noName=left.filter(l=>!String(l.o[l.nf]||'').trim()); if(noName.length){ const m=`장면 ${[...new Set(noName.map(l=>pad(l.si+1)))].join(', ')}: 이어질 스크립트를 골라 주세요.`; redraw(); setTimeout(()=>{ const el=$('.wr-msg'); if(el) el.textContent=m; },60); return; }
      const waitMsg = left.length ? ` 장면 ${[...new Set(left.map(l=>pad(l.si+1)))].join(', ')}의 이어질 스크립트는 아직 없습니다. 같은 제목으로 저장하면 이어집니다.` : '';
      row.links=linksOf(row); row.find=findText(row, L(n.name));
      const t=scrTags(); let dirty=false; const addT=(arr,v)=>{ v=String(v||'').trim(); if(v && !arr.some(x=>x.toLowerCase()===v.toLowerCase())){ arr.push(v); dirty=true; } };
      sc.forEach(x=>[...(x.choices||[]),...(x.outs||[])].forEach(c=>{ (c.cond||[]).forEach(z=>addT(t.cond,z.n)); (c.res||[]).forEach(z=>addT(t.res,z.n)); })); (h.chars||[]).forEach(z=>addT(t.cast,z));
      const newId=await api.saveScript(auth.pw, row); const wasNew=!row.id; row.id=newId; W.saved=JSON.stringify(row);
      if(dirty){ const old=S.scriptTags; S.scriptTags=t; try { await saveSettings(); } catch(x){ S.scriptTags=old; console.warn(x); } }
      scrDrop(n.id); delete SCR.full[newId]; msg('저장했습니다.'+waitMsg);
      if(wasNew){ writeWork=null; await goScript(newId); setTimeout(()=>toast('업로드했습니다.'+waitMsg),300); return; }
      if(wasNew){ sid=newId; writeWork.key=k+'/'+newId; history.replaceState(null,'','#write/'+k+'/'+newId); redraw(); setTimeout(()=>{ const el=$('.wr-msg'); if(el) writeMsg(el.closest('.wr-page')||document,'저장했습니다.'+waitMsg); },30); }
    } catch(x){ msg(x.message); } finally { btn.disabled=false; } };
}

/* Q&A 한 편: 질문 → 답, 이어지는 질문은 차례대로 */
const QA_SAMPLE = `Group: [GROUP]
Tags: [NPC], [NPC]
Q: [question]
A: [answer]
Q: [follow-up question]
A: [answer]`;
function parseQa(txt){
  const head={}, steps=[]; let cur=null, field=null;
  const HK={group:'grp','묶음':'grp',tags:'tags','태그':'tags'};
  for(const raw of String(txt).replace(/\r\n?/g,'\n').split('\n')){ const l=raw.replace(/\s+$/,''); let m;
    if((m=l.match(/^(?:Q|질문)\s*\d*\s*:\s?(.*)$/i))){ cur={q:m[1], a:''}; steps.push(cur); field='q'; continue; }
    if((m=l.match(/^(?:A|답)\s*\d*\s*:\s?(.*)$/i))){ if(!cur){ cur={q:'', a:''}; steps.push(cur); } cur.a = cur.a ? cur.a+'\n'+m[1] : m[1]; field='a'; continue; }
    if(!cur && (m=l.match(/^([A-Za-z가-힣]+)\s*:\s*(.*)$/)) && HK[m[1].toLowerCase()]){ const key=HK[m[1].toLowerCase()]; head[key] = key==='tags' ? m[2].split(/[,，]/).map(x=>x.trim()).filter(Boolean) : m[2].trim(); continue; }
    if(cur && field) cur[field] += '\n'+l; }
  steps.forEach(x=>{ x.q=x.q.replace(/^\n+|\n+$/g,''); x.a=x.a.replace(/^\n+|\n+$/g,''); });
  return {head, steps};
}
function qaToText(row, lang){ const g=v=>isLV(v)?String(v[lang]??''):String(v??''), out=[];
  if(row.grp) out.push('Group: '+row.grp); if((row.head?.tags||[]).length) out.push('Tags: '+row.head.tags.join(', '));
  (row.body?.steps||[]).forEach(x=>{ out.push('Q: '+g(x.q)); out.push('A: '+g(x.a)); });
  return out.join('\n'); }
const qaFindText = (row, npcName) => { const vals=[]; const add=v=>{ if(isLV(v)) Object.values(v).forEach(x=>vals.push(x)); else if(Array.isArray(v)) v.forEach(add); else if(v!=null && typeof v!=='object') vals.push(v); };
  [npcName, row.grp, row.head?.tags].forEach(add); (row.body?.steps||[]).forEach(x=>{ add(x.q); add(x.a); }); return vals.map(String).join('\n').toLowerCase(); };
async function writeQa(k, qid){
  const n=npcsRaw()[k]; if(!n.id){ location.hash='#write/'+k; return; }
  const key='qa/'+k+'/'+qid;
  if(!writeWork || writeWork.key!==key){
    let rows=[]; try { rows=await api.qaList(n.id); } catch(e){}
    let row;
    if(qid==='new'){ const last=rows[rows.length-1]; row={id:null, npc:n.id, grp:last?last.grp:'', ord:(last?last.ord:0)+1, head:{tags:[]}, body:{steps:[{q:'',a:''}]}}; }
    else { row=rows.find(r=>r.id===qid); if(!row){ toast('Q&A를 찾지 못했습니다.'); location.hash='#write/'+k; return; } row=clone(row); }
    row.head=row.head||{}; row.head.tags=row.head.tags||[]; row.body=row.body||{}; row.body.steps=row.body.steps||[]; if(!row.body.steps.length) row.body.steps.push({q:'',a:''});
    writeWork={key, k, row, saved:JSON.stringify(row), groups:[...new Set(rows.map(r=>r.grp).filter(Boolean))]};
  }
  const W=writeWork, row=W.row, h=row.head, st=row.body.steps, tags=scrTags();
  const g = v => LGet(v, EDL), ph = v => LOther(v, EDL);
  const back='#write/qa';
  const tagNames=[...new Set([...tags.qa, ...npcsRaw().map(x=>L(x.name,'en')).filter(Boolean)])];
  const stepHTML = (x, si) => `<section class="wr-sc" id="wqa-${si}"><div class="wr-evh wr-qh"><b>질문 ${pad(si+1)}</b><span></span>
      <span class="wr-tools"><button type="button" data-qsm="${si}" data-d="-1" title="위로">↑</button><button type="button" data-qsm="${si}" data-d="1" title="아래로">↓</button><button type="button" data-qsdel="${si}" title="삭제">✕</button></span></div>
      <textarea class="wr-ta" data-qq="${si}" rows="2" placeholder="${esc(ph(x.q)||'질문')}" aria-label="질문">${esc(g(x.q))}</textarea>
      <textarea class="wr-ta" data-qa="${si}" rows="4" placeholder="${esc(ph(x.a)||'답')}" aria-label="답">${esc(g(x.a))}</textarea></section>`;
  const f = wrMount('q','script','wr-page', `${header('script')}<main class="mainw">
    <div class="crumb"><span><a href="${back}" data-wback>← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">${TT(P_QA)}${esc(String(L(n.name)||'').replace(/\s+/g,'-'))}\\${row.id?'WRITE':'NEW'}\\</span></span>${wrLang()}</div>
    <div class="wr">
      <details class="wr-drop" ${W.pasteOpen?'open':''} data-paste><summary>글 붙여넣기</summary>
        <p class="wr-help">아래 형식으로 쓴 글을 붙여넣고 [칸 채우기]를 누르면 칸이 채워집니다. 지금 쓰는 언어(${EDL==='ko'?'한국어':'English'}) 칸에 들어갑니다.<br>Q: 질문, A: 답. Q:가 다시 나오면 이어지는 질문입니다.</p>
        <textarea class="wr-ta" data-pastebox rows="6" placeholder="${esc(QA_SAMPLE)}"></textarea>
        <span class="wr-links"><button type="button" class="lk" data-pfill>칸 채우기</button><button type="button" class="lk" data-psample>형식 예시 넣기</button><button type="button" class="lk" data-pexport>지금 내용을 글로 보기</button></span></details>
      <div class="wr-row" style="margin-top:14px"><label class="wr-f"><span>묶음</span><input type="text" data-grp value="${esc(row.grp||'')}" list="wrQGroups"></label><span></span></div>
      <h3 class="wr-h">태그</h3><div class="wr-tags">${h.tags.map((x,i)=>`<span class="wr-chip cast">${esc(x)}<button type="button" data-qtrm="${i}" aria-label="빼기">×</button></span>`).join('')}<input type="text" class="wr-tin" data-qtin list="dl-qa" placeholder="태그 (예: NPC 이름)"></div>
      <h3 class="wr-h">질문 (${st.length})</h3>
      <p class="wr-help">질문이 여러 개면 위에서부터 차례로 이어집니다.</p>
      ${st.map(stepHTML).join('')}
      <button type="button" class="lk wr-add" data-qsadd>+ 이어지는 질문</button>
      <datalist id="wrQGroups">${W.groups.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
      <datalist id="dl-qa">${tagNames.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    </div>
    <div class="wr-bar"><span class="wr-msg" role="status"></span>${row.id?'<button type="button" class="lk" data-wdel>이 Q&A 삭제</button>':''}<button type="button" class="btn ghost" data-wcancel>취소</button><button type="button" class="btn" data-wsave>저장</button></div>
    </main>`);
  const msg = t => writeMsg(f,t);
  const redraw = focus => { const y=window.scrollY; writeQa(k, qid).then(()=>{ window.scrollTo(0,y); if(focus) document.querySelector(focus)?.focus(); }); };
  $$('.wr-ta',f).forEach(growTA);
  f.addEventListener('input', e => { const t=e.target, d=t.dataset;
    if(d.grp!==undefined) row.grp=t.value.trim().toUpperCase();
    else if(d.qq!==undefined) st[+d.qq].q=LSet(st[+d.qq].q,EDL,t.value);
    else if(d.qa!==undefined) st[+d.qa].a=LSet(st[+d.qa].a,EDL,t.value);
    if(t.tagName==='TEXTAREA') growTA(t); });
  const addTag = v => { String(v||'').split(/[,，]/).map(x=>x.trim()).filter(Boolean).forEach(x=>{ if(!h.tags.some(y=>y.toLowerCase()===x.toLowerCase())) h.tags.push(x); }); redraw('[data-qtin]'); };
  const tin=$('[data-qtin]',f); tin.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); addTag(tin.value); } }); tin.addEventListener('change',()=>{ if(tin.value.trim()) addTag(tin.value); });
  $$('[data-qtrm]',f).forEach(b=>b.onclick=()=>{ h.tags.splice(+b.dataset.qtrm,1); redraw(); });
  $$('[data-wl]',f).forEach(b=>b.onclick=()=>{ EDL=b.dataset.wl; redraw(); });
  $('[data-qsadd]',f).onclick=()=>{ st.push({q:'',a:''}); redraw(`#wqa-${st.length-1} textarea`); };
  $$('[data-qsm]',f).forEach(b=>b.onclick=()=>{ const j=+b.dataset.qsm, t=j+(+b.dataset.d); if(t<0||t>=st.length) return; [st[j],st[t]]=[st[t],st[j]]; redraw(); });
  $$('[data-qsdel]',f).forEach(b=>b.onclick=()=>{ if(st.length<2) return; if(!twoClick(b,'한 번 더')) return; st.splice(+b.dataset.qsdel,1); redraw(); });
  $('[data-paste]',f).addEventListener('toggle',e=>{ W.pasteOpen=e.currentTarget.open; });
  $('[data-psample]',f).onclick=()=>{ const t=$('[data-pastebox]',f); t.value=QA_SAMPLE; growTA(t); };
  $('[data-pexport]',f).onclick=()=>{ const t=$('[data-pastebox]',f); t.value=qaToText(row,EDL); growTA(t); };
  $('[data-pfill]',f).onclick=e=>{ const txt=$('[data-pastebox]',f).value; if(!txt.trim()){ msg('붙여넣을 글이 없습니다.'); return; }
    const filled=st.some(x=>g(x.q).trim()||g(x.a).trim()); if(filled && !twoClick(e.currentTarget,'지금 질문을 바꿉니다. 한 번 더 누르세요')) return;
    const p=parseQa(txt); if(!p.steps.length){ msg('질문을 찾지 못했습니다. Q: 로 시작하세요.'); return; }
    if(p.head.grp) row.grp=p.head.grp.toUpperCase(); if(p.head.tags) h.tags=p.head.tags;
    row.body.steps=p.steps.map(x=>({q:LSet('',EDL,x.q), a:LSet('',EDL,x.a)}));
    W.pasteOpen=false; redraw(); setTimeout(()=>{ const m=$('.wr-msg'); if(m) m.textContent='칸을 채웠습니다. 확인 후 저장하세요.'; },30); };
  const leave = to => { writeWork=null; location.hash=to; };
  $('[data-wcancel]',f).onclick=()=>leave(back);
  $('[data-wback]',f).onclick=e=>{ e.preventDefault(); if(wwDirty() && !confirm('저장하지 않은 내용이 있습니다. 버릴까요?')) return; leave(back); };
  $('[data-wdel]',f)?.addEventListener('click',async e=>{ if(!twoClick(e.currentTarget,'한 번 더 누르면 삭제')) return; try { await api.deleteQa(auth.pw,row.id); qaDrop(n.id); leave(back); } catch(x){ msg(x.message); } });
  $('[data-wsave]',f).onclick=async e=>{ const btn=e.currentTarget;
    const has = v => !!(LGet(v,'en').trim() || LGet(v,'ko').trim());
    if(!has(st[0].q)){ msg('첫 질문을 입력하세요.'); return; }
    row.body.steps=st.filter((x,i)=>i===0||has(x.q)||has(x.a));
    btn.disabled=true; msg('저장 중…');
    try {
      row.find=qaFindText(row, n.name);
      const t=scrTags(); let dirty=false; h.tags.forEach(v=>{ if(!t.qa.some(x=>x.toLowerCase()===v.toLowerCase())){ t.qa.push(v); dirty=true; } });
      const newId=await api.saveQa(auth.pw, row); const wasNew=!row.id; row.id=newId; W.saved=JSON.stringify(row);
      if(dirty){ const old=S.scriptTags; S.scriptTags=t; try { await saveSettings(); } catch(x){ S.scriptTags=old; console.warn(x); } }
      qaDrop(n.id); scriptSel=k;
      if(wasNew){ qid=newId; writeWork.key='qa/'+k+'/'+newId; history.replaceState(null,'','#write/'+k+'/qa-'+newId); }
      redraw(); setTimeout(()=>{ const m=$('.wr-msg'); if(m) m.textContent='저장했습니다.'; },60);
    } catch(x){ msg(x.message); } finally { btn.disabled=false; } };
}

/* 스크립트 형식 설정만 (사이드바) */
function scrSetDef(after, live){ const was=[S.scriptFormat,S.scriptSwitch];
  let fmtDef=SCRIPT_FORMATS.some(x=>x[0]===S.scriptFormat)?S.scriptFormat:'explorer', swOn=S.scriptSwitch!==false; const tg=scrTags();
  const TL=[['cond','조건'],['res','결과'],['cast','등장인물'],['qa','Q&A 태그']];
  const tagList = ([k,n]) => `<h5>${n} (${tg[k].length})</h5>${tg[k].length?tg[k].map((x,i)=>`<div class="var"><input type="text" data-tg="${k}:${i}" value="${esc(x)}" aria-label="${n} 이름"><span></span><button class="lk" data-tgdel="${k}:${i}">지우기</button></div>`).join(''):`<p class="help">아직 없습니다. ${k==='qa'?'Q&A':'스크립트'}를 쓰면서 입력하면 추가됩니다.</p>`}
    <div class="var"><input type="text" data-tgnew="${k}" placeholder="새 ${n}" aria-label="새 ${n}"><span></span><button class="lk" data-tgadd="${k}">추가</button></div>`;
  return {title:'스크립트 설정', sub:'관리자', onCancel:()=>{ if(live){ [S.scriptFormat,S.scriptSwitch]=was; pages[viewNow](scriptSel); } }, draw:()=>`<h5>형식</h5><p class="help">기본 형식과 형식 선택 칸 표시 여부를 정합니다(관리자에게는 항상 표시).</p>
    <div class="r2"><div><label>기본 형식</label><select data-set="fmt">${SCRIPT_FORMATS.map(([k])=>`<option value="${k}" ${k===fmtDef?'selected':''}>${esc(fmtLabel(k))}</option>`).join('')}</select></div><div><label>형식 선택 칸</label><select data-set="sw"><option value="1" ${swOn?'selected':''}>모두에게 표시</option><option value="0" ${swOn?'':'selected'}>숨김 (관리자만 표시)</option></select></div></div>
    <p class="help" style="margin-top:18px">스크립트와 Q&A를 쓸 때 고르는 목록입니다. 여기서 고친 이름은 앞으로 고를 때 쓰이고, 이미 저장한 글에는 반영되지 않습니다.</p>
    ${TL.map(tagList).join('')}`,
    bind:(b,P)=>{ b.onchange=e=>{ const t=e.target; if(t.dataset.set==='fmt'){ fmtDef=t.value; if(live){ S.scriptFormat=fmtDef; pages[viewNow](scriptSel); } } else if(t.dataset.set==='sw'){ swOn=t.value==='1'; if(live){ S.scriptSwitch=swOn; pages[viewNow](scriptSel); } } else if(t.dataset.tg){ const [k,i]=t.dataset.tg.split(':'); const v=t.value.trim(); if(v) tg[k][+i]=v; else { tg[k].splice(+i,1); P.redraw(); } } };
      $$('[data-tgdel]',b).forEach(x=>x.onclick=()=>{ const [k,i]=x.dataset.tgdel.split(':'); tg[k].splice(+i,1); P.redraw(); });
      const add = k => { const inp=$(`[data-tgnew="${k}"]`,b); const v=inp.value.trim(); if(v && !tg[k].some(x=>x.toLowerCase()===v.toLowerCase())) tg[k].push(v); P.redraw(); $(`[data-tgnew="${k}"]`,b)?.focus(); };
      $$('[data-tgadd]',b).forEach(x=>x.onclick=()=>add(x.dataset.tgadd));
      $$('[data-tgnew]',b).forEach(x=>x.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); add(x.dataset.tgnew); } }); },
    onSave:async()=>{ const old=[S.scriptFormat,S.scriptSwitch,S.scriptTags]; S.scriptFormat=fmtDef; S.scriptSwitch=swOn; S.scriptTags={cond:[...new Set(tg.cond)], res:[...new Set(tg.res)], cast:[...new Set(tg.cast)], qa:[...new Set(tg.qa)]};
      try { await saveSettings(); } catch(e){ [S.scriptFormat,S.scriptSwitch,S.scriptTags]=old; throw e; } (after||(()=>pages[viewNow](scriptSel)))(); }};
}
function editScriptSettings(){ panel(scrSetDef(null, true)); }


/* 콘솔 · SETTINGS 탭: 옆 패널과 같은 내용을 콘솔 안에서. 고친 뒤 [저장] 한 번 */
let SETD=null;
function writeSetTab(){
  if(!SETD) SETD={def:scrSetDef(()=>{ SETD=null; writeSetTab(); writeMsg(document,'저장했습니다.'); }), dirty:false};
  const D=SETD.def;
  const f=wrMount('n','script','wr-page', `${header('script')}<main class="mainw">
    <div class="crumb"><span><a href="#script" data-wback>← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">${TT(P_SCRIPTS)}CONSOLE\\SETTINGS\\</span></span></div>
    <div class="cx cx-${CV}">${conHead('set','SETTINGS',SETD.dirty?'• 저장 안 함':'')}<div class="cx-pad cx-set">${D.draw()}</div>
    <div class="cx-foot"><span class="cx-state">조건·결과·등장인물·Q&amp;A 태그 목록과 스크립트 형식</span><button type="button" class="btn" data-setsave>저장</button><button type="button" class="lk" data-setundo>되돌리기</button><span class="wr-msg" role="status"></span></div></div></main>`);
  conHeadBind(f, writeSetTab);
  const body=$('.cx-set',f), mark=()=>{ if(!SETD.dirty){ SETD.dirty=true; const st=$('.cx-bar span:last-child',f); if(st) st.textContent='• 저장 안 함'; } };
  D.bind(body,{redraw:()=>{ SETD.dirty=true; writeSetTab(); }});
  body.addEventListener('input',mark); body.addEventListener('change',mark);
  $('[data-setsave]',f).onclick=async()=>{ try { await D.onSave(); } catch(e){ writeMsg(f,e.message||'저장하지 못했습니다.'); } };
  $('[data-setundo]',f).onclick=e=>{ if(!SETD.dirty) return; if(!twoClick(e.currentTarget,'한 번 더 누르면 되돌리기')) return; SETD=null; writeSetTab(); };
}
/* ================= 개인 파일 페이지 구성 =================
   인덱스 탭(페이지)을 빼거나 넣고 순서를 바꿈. 뺀 페이지의 내용은 지워지지 않고 '뺀 페이지'에 남음 */
/* [pages]는 [edit] 창으로 합쳐짐 */
function editPages(p){ editRecord(p); }

/* 관리자에게만 화면 오류를 알림 (공개 사이트에서 원인 찾기용) */
window.addEventListener("error", e=>{ try { if(isAdmin()) toast("오류: "+(e.message||"")); } catch(x){} });
window.addEventListener("unhandledrejection", e=>{ try { if(isAdmin()) toast("오류: "+((e.reason&&e.reason.message)||e.reason||"")); } catch(x){} });

/* ===== 콘솔 TERMS 탭: 스크립트 용어와 조건 풀이 (화면 꾸밈이 아니라 값) =====
   용어 → S.design.ui[영어]={en,ko} (화면 글자와 같은 자리, T()가 읽음)
   조건 풀이 → S.condKo[조건 코드]='풀이' (cond.js condK가 먼저 봄, 비우면 원래 풀이) */
const TM = {sec:'t', q:'', f:'', pg:0, per:50, ui:{}, ck:{}, ex:null};
const tmDirty = () => Object.keys(TM.ui).length>0 || Object.keys(TM.ck).length>0;
let TM_LIST = null;
const tmLoadList = () => TM_LIST || (TM_LIST = new Promise(ok=>{ if(window.COND_LIST) return ok();
  const v=(document.querySelector('script[src*="cond.js"]')?.src.match(/\?v=[^&]+/)||[''])[0];
  const el=document.createElement('script'); el.src='cond-list.js'+v; el.onload=ok; el.onerror=()=>{ console.warn('load fail cond-list.js'); ok(); }; document.head.appendChild(el); }));
/* 풀이에 변수 이름·코드가 남아 있으면 '풀이 못 함' */
const tmRaw = t => /\$[A-Za-z_]|(?<![\w-])[a-z_]\w*\(|\b(?:gte|lte|gt|lt|isnot|neq|eq)\b|\[_|\bV\./.test(String(t||''));
const tmFootHTML = () => { const n=Object.keys(TM.ui).length+Object.keys(TM.ck).length;
  return n?`<span class="cs-sel">${n}개 고침</span><button type="button" class="btn" data-tmsave>저장</button><button type="button" class="lk" data-tmundo>되돌리기</button><span class="wr-msg" role="status"></span>`
    :'<span class="cx-state">고친 값은 저장 한 번으로 모두 반영됩니다.</span><span class="wr-msg" role="status"></span>'; };
async function writeTerms(){
  const sec=TM.sec, ui=(S.design&&S.design.ui)||{};
  const tabs=`<span class="tm-sec" role="group" aria-label="종류">${[['t','스크립트 용어'],['c','조건 풀이']].map(([k,t])=>`<button type="button" class="lk${k===sec?' on':''}" data-tmsec="${k}" aria-pressed="${k===sec}">${t}</button>`).join('')}</span>`;
  const page = (head, body, info, bar, pager) => mount('script','wr-page', `${header('script')}<main class="mainw">
    <div class="crumb"><span><a href="#script" data-wback>← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">${TT(P_SCRIPTS)}CONSOLE\\TERMS\\</span></span></div>
    <div class="cx cx-${CV}">${conHead('t', info, '')}<div class="cx-pad">${bar}</div>
      <div class="cx-tablewrap"><table class="cx-t tm-t">${head}${body}</table></div>${pager?`<div class="cx-pad">${pager}</div>`:''}<div class="cx-foot">${tmFootHTML()}</div></div></main>`);
  let f;
  if(sec==='t'){
    const base=(en,l)=>{ const o=ui[en]||{}; return l==='en'?(o.en||''):(o.ko!=null?o.ko:(UI_KO[en]||'')); };
    const cur=(en,l)=>{ const d=TM.ui[en]; return d&&d[l]!=null?d[l]:base(en,l); };
    const q=TM.q.trim().toLowerCase(), hit=en=>!q||[en,cur(en,'en'),cur(en,'ko')].some(v=>String(v).toLowerCase().includes(q));
    const body=TERM_GROUPS.map(([g,l])=>{ const rows=l.filter(hit); return rows.length?`<tr class="tm-g"><th colspan="3">${esc(g)}</th></tr>`+rows.map(en=>`<tr class="${TM.ui[en]?'sel':''}"><td class="tm-k">${esc(en)}</td><td><input type="text" class="tm-in" data-tmu="${esc(en)}" data-l="en" value="${esc(cur(en,'en'))}" placeholder="${esc(en)}" aria-label="영어"></td><td><input type="text" class="tm-in" data-tmu="${esc(en)}" data-l="ko" value="${esc(cur(en,'ko'))}" placeholder="(비우면 영어)" aria-label="한국어"></td></tr>`).join(''):''; }).join('');
    const bar=`<div class="ct-bar">${tabs}<input type="search" class="b-in" data-tmq value="${esc(TM.q)}" placeholder="용어 검색" aria-label="검색"></div>`;
    f=page(`<tr><th>기본</th><th>ENGLISH</th><th>한국어</th></tr>`, body||'<tr><td colspan="3" class="mute">해당하는 용어가 없습니다.</td></tr>', 'TERMS', bar, ''); f.querySelectorAll('table').forEach(t=>t.setAttribute('data-noui','')); /* 기본·ENGLISH 칸이 화면 글자 자동 바꾸기로 한국어가 되지 않게 */
    $$('[data-tmu]',f).forEach(x=>x.oninput=()=>{ const en=x.dataset.tmu, d={...(TM.ui[en]||{})}; d[x.dataset.l]=x.value.trim();
      if(['en','ko'].every(l=>d[l]==null||d[l]===base(en,l))) delete TM.ui[en]; else TM.ui[en]=d;
      x.closest('tr').classList.toggle('sel',!!TM.ui[en]); tmFoot(f); });
  } else {
    if(!window.COND_LIST){ page('', '<tr><td class="mute">불러오는 중…</td></tr>', 'TERMS', `<div class="ct-bar">${tabs}</div>`, '');
      await Promise.all([tmLoadList(), window.condLoad?condLoad():0]); if(location.hash!=='#write/terms'||TM.sec!=='c') return; }
    const L0=window.COND_LIST||[], ov=S.condKo||{}, k0=c=>{ try { return condK0(c); } catch(e){ return c; } };
    if((TM.q.trim()||TM.f) && !TM.ex){ TM.ex=new Map(); L0.forEach(([c])=>TM.ex.set(c,k0(c))); }
    const ex=c=>TM.ex?TM.ex.get(c):k0(c), now=c=>TM.ck[c]!=null?TM.ck[c]:(ov[c]||'');
    const q=TM.q.trim().toLowerCase();
    let all=L0; if(TM.f==='raw') all=all.filter(([c])=>!now(c)&&tmRaw(ex(c))); else if(TM.f==='mine') all=all.filter(([c])=>now(c));
    if(q) all=all.filter(([c])=>c.toLowerCase().includes(q)||String(ex(c)).toLowerCase().includes(q)||now(c).toLowerCase().includes(q));
    const pn=Math.max(1,Math.ceil(all.length/TM.per)); TM.pg=Math.min(Math.max(0,TM.pg),pn-1);
    const view=all.slice(TM.pg*TM.per,(TM.pg+1)*TM.per);
    const body=view.map(([c,n])=>{ const e=ex(c); return `<tr class="${TM.ck[c]!=null?'sel':''}"><td class="cx-n">${n}</td><td><code class="tm-code">${esc(c)}</code></td><td class="tm-ex${tmRaw(e)?' tm-raw':''}">${esc(e)}</td><td class="tm-ed"><textarea class="tm-in" rows="1" data-tmc="${esc(c)}" placeholder="(비우면 지금 풀이)" aria-label="고친 풀이">${esc(now(c))}</textarea></td></tr>`; }).join('');
    const sel=`<select data-tmf aria-label="보기">${[['','전체'],['raw','풀이 못 한 것'],['mine','고친 것']].map(([v,t])=>`<option value="${v}" ${v===TM.f?'selected':''}>${t}</option>`).join('')}</select>`;
    const bar=`<div class="ct-bar">${tabs}<input type="search" class="b-in" data-tmq value="${esc(TM.q)}" placeholder="조건·풀이 검색" aria-label="검색">${sel}<span class="mute">${all.length}개</span></div>`;
    const pager=pn>1?`<div class="ct-pg"><button type="button" class="lk" data-tmpg="-1" ${TM.pg?'':'disabled'}>‹ 이전</button><span>${TM.pg+1} / ${pn}</span><button type="button" class="lk" data-tmpg="1" ${TM.pg<pn-1?'':'disabled'}>다음 ›</button></div>`:'';
    f=page(`<tr><th class="cx-n" title="스크립트에 나온 횟수">#</th><th>CONDITION</th><th>지금 풀이</th><th>고친 풀이</th></tr>`, body||'<tr><td colspan="4" class="mute">해당하는 조건이 없습니다.</td></tr>', `TERMS · ${L0.length} conditions`, bar, pager);
    $$('[data-tmc]',f).forEach(x=>{ const fit=()=>{ x.style.height='auto'; x.style.height=x.scrollHeight+'px'; }; fit();
      x.oninput=()=>{ fit(); const c=x.dataset.tmc, v=x.value.trim(); if(v===(ov[c]||'')) delete TM.ck[c]; else TM.ck[c]=v; x.closest('tr').classList.toggle('sel',TM.ck[c]!=null); tmFoot(f); }; });
    $('[data-tmf]',f).onchange=e=>{ TM.f=e.target.value; TM.pg=0; writeTerms(); };
    $$('[data-tmpg]',f).forEach(b=>b.onclick=()=>{ TM.pg+=+b.dataset.tmpg; writeTerms().then(()=>window.scrollTo(0,0)); });
  }
  conHeadBind(f);
  $('[data-wback]',f).onclick=e=>{ e.preventDefault(); if(tmDirty() && !confirm('저장하지 않은 내용이 있습니다. 버릴까요?')) return; TM.ui={}; TM.ck={}; location.hash='#script'; };
  $$('[data-tmsec]',f).forEach(b=>b.onclick=()=>{ if(TM.sec===b.dataset.tmsec) return; TM.sec=b.dataset.tmsec; TM.q=''; TM.pg=0; writeTerms(); });
  let qT; $('[data-tmq]',f)?.addEventListener('input',e=>{ clearTimeout(qT); const v=e.target.value; qT=setTimeout(()=>{ TM.q=v; TM.pg=0; writeTerms().then(()=>{ const x=$('[data-tmq]'); if(x){ x.focus(); x.setSelectionRange(x.value.length,x.value.length); } }); },300); });
  tmBind(f);
}
/* 저장 줄만 다시 그림 (입력 중 포커스 유지) */
function tmFoot(f){ const ft=$('.cx-foot',f); if(!ft) return; ft.innerHTML=tmFootHTML(); tmBind(f); }
function tmBind(f){
  const sv=$('[data-tmsave]',f); if(sv) sv.onclick=async()=>{ sv.disabled=true;
    const ui0=clone(S.design?.ui||{}), ck0=clone(S.condKo||{});
    S.design=S.design||{}; S.design.ui=S.design.ui||{}; Object.entries(TM.ui).forEach(([en,d])=>{ const o={...(S.design.ui[en]||{}), ...d}; if(o.en==='') delete o.en; /* 영어 칸을 비우면 기본 영어 */ if(Object.keys(o).length) S.design.ui[en]=o; else delete S.design.ui[en]; });
    S.condKo=S.condKo||{}; Object.entries(TM.ck).forEach(([c,v])=>{ if(v) S.condKo[c]=v; else delete S.condKo[c]; });
    try { await saveSettings(); TM.ui={}; TM.ck={}; TM.ex=null; await writeTerms(); toast('저장했습니다.'); }
    catch(e){ S.design.ui=ui0; S.condKo=ck0; sv.disabled=false; writeMsg(f,'저장하지 못했습니다: '+(e.message||e)); } };
  const un=$('[data-tmundo]',f); if(un) un.onclick=()=>{ TM.ui={}; TM.ck={}; writeTerms(); };
}
