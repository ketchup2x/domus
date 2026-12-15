/* Domus Orphanage — 동작 코드
   1) 기본값  2) 데이터 연결  3) 공용 도구 · 언어  4) 로그인  5) 디자인 · 꾸미기 적용  6) 공통 틀
   7) 화면(pages)  10) 길 안내   (8 수정 패널 · 9 관리자 패널은 edit.js)
   화면 배치는 7) pages 안의 각 함수에 있고, 수정 화면(패널 · 꾸미기 · 계정 · 크롭)은 edit.js에 있습니다.
   두 파일은 같은 이름들을 함께 씁니다(index.html에서 app.js 다음에 edit.js). */
'use strict';

/* ================= 1) 기본값 ================= */
/* 관리자 패널에서 고를 수 있는 글꼴. 값이 null이면 컴퓨터 기본 글꼴(따로 불러오지 않음) */
const FONTS = {
  'IBM Plex Mono':'wght@400;500;600', 'IBM Plex Sans':'ital,wght@0,400;0,600;1,400', 'Archivo Narrow':'wght@500;600;700', 'Courier Prime':'ital,wght@0,400;0,700;1,400', 'Caveat':'wght@500;700',
  'DM Mono':'wght@400;500', 'Space Mono':'wght@400;700', 'JetBrains Mono':'wght@400;600', 'Roboto Mono':'wght@400;600', 'Special Elite':'', 'Cutive Mono':'',
  'Roboto Condensed':'wght@400;700', 'Barlow Condensed':'wght@500;700', 'Oswald':'wght@500;700', 'Instrument Sans':'wght@400;600', 'Inter':'wght@400;600',
  'Garamond':null, 'EB Garamond':'ital,wght@0,400;0,700;1,400', 'Libre Baskerville':'ital,wght@0,400;0,700;1,400', 'Playfair Display':'wght@400;700',
  'La Belle Aurore':'', 'Rock Salt':'', 'Homemade Apple':'', 'Reenie Beanie':'', 'Nothing You Could Do':'',
  'Arial':null, 'Helvetica':null, 'Georgia':null, 'Times New Roman':null, 'Courier New':null,
  'IBM Plex Sans KR':'wght@400;600', 'Nanum Gothic Coding':'wght@400;700', 'Nanum Myeongjo':'wght@400;700', 'Nanum Pen Script':'', 'Gowun Dodum':'', 'Gaegu':'wght@400;700',
  'Noto Sans KR':'wght@400;700', 'Noto Serif KR':'wght@400;700', 'Nanum Gothic':'wght@400;700', 'Gothic A1':'wght@400;700', 'Gowun Batang':'wght@400;700', 'Hahmlet':'wght@400;700',
  'Song Myung':'', 'Do Hyeon':'', 'Jua':'', 'Sunflower':'wght@300;500;700', 'Nanum Brush Script':'', 'Hi Melody':'', 'Gamja Flower':'', 'Yeon Sung':''
};
/* 한국어 글꼴로 고를 수 있는 것 (한글이 있는 글꼴만) */
const KO_FONTS = ['Pretendard Variable','IBM Plex Sans KR','Noto Sans KR','Nanum Gothic','Gothic A1','Gowun Dodum','Sunflower','Nanum Gothic Coding','Noto Serif KR','Nanum Myeongjo','Gowun Batang','Hahmlet','Song Myung','Do Hyeon','Jua','Nanum Pen Script','Nanum Brush Script','Gaegu','Hi Melody','Gamja Flower','Yeon Sung'];
/* 한글이 나올 때 대신 쓰는 글꼴(영문 글꼴에 한글이 없으므로). 구글 폰트가 한글이 있는 페이지에서만 내려받음 */
const KR = {'f-mono':'Pretendard Variable','f-type':'Pretendard Variable','f-hand':'Nanum Pen Script','f-narrow':'Pretendard Variable','f-form':'Pretendard Variable','f-read':'Pretendard Variable','f-title':'Nanum Myeongjo'};
/* 디자인 변수: [키, 종류, 이름, 기본값, (크기 단위, 최소, 최대, 간격)] */
const VARS = [
  ['bg','color','Background','#EBEBEA'], ['ink','color','Ink','#161616'], ['muted','color','Muted text','#5C5C5C'],
  ['line','color','Rules / lines','#C6C6C6'], ['accent','color','Accent (stamps)','#8E2A20'], ['act','color','Edit buttons','#2F55B4'], ['paper','color','Paper (main sheet)','#F4F4F1'],
  ['hl','color','Highlight (game changes)','#FFF4C2'], ['hl2','color','Highlight (changed words)','#FFD84D'], ['vtag','color','Version tag (entries)','#8a6a00'],
  ['f-mono','font','Interface','IBM Plex Mono'], ['f-narrow','font','Headings / labels','Archivo Narrow'], ['f-type','font','Typed values','Courier Prime'],
  ['f-hand','font','Handwriting','Caveat'], ['f-form','font','Printed form','Arial'], ['f-read','font','Reading text (scripts)','IBM Plex Sans'], ['f-title','font','Title (gate)','Garamond'],
  ['fs','size','Base text size',11,'px',9,16,.5], ['scale','size','Object size (file page)',100,'%',60,100,1]
];
const GENERIC = {'f-mono':'monospace','f-narrow':'sans-serif','f-type':'monospace','f-hand':'cursive','f-form':'sans-serif','f-read':'sans-serif','f-title':'serif'};
const PAGES = [['common','All pages'],['gate','Gate'],['access','Access (sign in)'],['loading','Loading'],['wards','Wards'],['file','File'],['tapes','Tapes'],['notices','Notices'],['script','Script']];
const PAGE_DEFAULTS = {file:{bg:'#EEEEEC'}, tapes:{paper:'#F6F6F4'}, notices:{paper:'#F6F6F4'}, script:{paper:'#F4F4F2'}};
/* 이미지로 바꿀 수 있는 요소: [키, 페이지, 이름, PC 색을 곱할지] */
const IMGS = [
  ['seal','common','Seal (header)'],
  ['folder','wards','Folder back',1], ['folder-front','wards','Folder front',1], ['folder-tab','wards','Folder tab',1], ['album','wards','Album sheet'], ['album-frame','wards','Album photo frame'],
  ['rec-folder','file','Open folder',1], ['rec-folder-tab','file','Folder tab',1], ['rec-sheet','file','Record sheet (front)'],
  ['rec-under1','file','Sheet behind 1'], ['rec-under2','file','Sheet behind 2'], ['rec-index','file','Index tab',1], ['rec-clip','file','Binder clip'],
  ['rec-attach','file','Attachment sheet'], ['rec-print','file','Photo print frame'], ['rec-print2','file','Second print'], ['rec-paperclip','file','Paper clip'],
  ['rec-tag','file','Hanging tag'], ['rec-card','file','Index card'], ['rec-cassette','file','Cassette (way to tapes)'],
  ['tape-cas','tapes','Cassette — selected'], ['tape-vhs','tapes','VHS — selected'], ['tape-mini','tapes','Mini cassette — selected'], ['tape-cd','tapes','CD — selected'],
  ['row-cas','tapes','Cassette — in stack'], ['row-vhs','tapes','VHS — in stack'], ['row-mini','tapes','Mini cassette — in stack'], ['row-cd','tapes','CD — in stack'],
  ['tape-sheet','tapes','Transcript sheet'], ['n-strip','notices','Notice strip'], ['n-letter','notices','Letter paper'], ['s-panel','script','Script viewer panel']
];
/* 바꿀 수 있는 고정 문구: [키, 페이지, 이름, 기본값] */
const TEXTS = [
  ['phone','common','Telephone','+44 (0)1632 960 ###'], ['cable','common','Cable','DOMUS'], ['town','common','Town','DoL TOWN'],
  ['guardian','common','Guardian','Bailey'], ['terminal','common','Copy','RCS · TERMINAL 03'],
  ['gate-title','gate','Title','Domus Orphanage'], ['gate-sub','gate','Subtitle','RECORDS CONTROL SYSTEM'],
  ['gate-ft','gate','Footer left','authorised access only'], ['gate-ft2','gate','Footer right',''],
  ['address','access','Footer left','DOMUS ORPHANAGE · 24, DOMUS STREET, DoL TOWN, UK'], ['gate-ref','access','Footer right','ref. RCS / 000'],
  ['loading-ft','loading','Footer left','do not remove files from the drawer'],
  ['wards-addr','wards','Footer right','24 Domus Street, DoL Town, UK'],
  ['tapes-ft','tapes','Footer left',"recordings are kept with the ward's file"],
  ['notices-ft','notices','Footer left','notices are removed from the board after thirty days'], ['office','notices','Footer right','office of the registered manager'],
  ['sign','notices','Signature','Bailey'], ['sign-role','notices','Signature title','Registered Manager'],
  ['script-ft','script','Footer left','']
];
const SECTIONS = [['image','IMAGE','A · IMAGE'],['info','INFORMATION','B · INFORMATION'],['appearance','APPEARANCE','C · APPEARANCE'],['traits','TRAITS','D · TRAITS'],
  ['rel','RELATIONSHIPS','E · RELATIONSHIPS'],['school','SCHOOL','F · SCHOOL'],['orph','ORPHANAGE','G · ORPHANAGE'],['med','MEDICAL','H · MEDICAL RECORD'],['feats','FEATS','I · FEATS']];
/* 개인 파일 페이지(인덱스 탭) 목록. 고아마다 d.pages(키 순서)로 줄이거나 늘림. 없으면 기본 9장.
   새 페이지는 키 'p'+무작위, 이름은 d.pageLabels[키]. 페이지를 빼도 내용(d.sections)은 남아서 다시 넣으면 돌아옴.
   글자(A·B·C…)는 놓인 순서대로 붙음 */
const MAX_PAGES = 12;
const SEC_BASE = Object.fromEntries(SECTIONS.map(x=>[x[0],{label:x[1], title:x[2].replace(/^[A-Z] · /,'')}]));
const pageKeys = d => { const L=d.pageLabels||{}; const ks=Array.isArray(d.pages)?d.pages.filter(k=>SEC_BASE[k]||L[k]!==undefined):SECTIONS.map(x=>x[0]); return [...new Set(ks)].slice(0,MAX_PAGES); };
const pageLabel = (d,k) => SEC_BASE[k] ? SEC_BASE[k].label : (String((d.pageLabels||{})[k]||'').trim().toUpperCase()||'UNTITLED');
const secList = d => pageKeys(d).map((k,i)=>[k, pageLabel(d,k), String.fromCharCode(65+i)+' · '+(SEC_BASE[k]?SEC_BASE[k].title:pageLabel(d,k))]);
const STAMPED = {info:'Stamp (e.g. MISSING) — also on the hanging tag', orph:'Stamp — first line in bold'};
const MEDIA = {cas:['Cassette','cassettes','C-60'], vhs:['VHS','videotapes','VHS'], mini:['Mini cassette','mini cassettes','MC-60'], cd:['CD','discs','CD']};
const FOLDER_COLORS = ['#B79E70','#7D8FA0','#6B2420','#83846F','#D6D3CB','#2C2C2C'];
const FOLDER_SWATCH = [...new Set(['#B5B8B6','#8E9AA6','#6B2420','#2E2E2E',...FOLDER_COLORS])];
const INDEX_SWATCH = ['#D5DADF','#C9CCC4','#B9A9A0','#E3E3E0'];
const TAPE_BODIES = ['#1E1E1E','#E9E9E6','#2B2D31','#8E8E8C','#1E1E1E','#D9D9D6','#2B2D31','#E9E9E6'];

const R = (k,v) => ({t:'r',k,v}), H = k => ({t:'h',k,v:''}), B = k => ({t:'b',k,v:''}), ph = k => R(k,'['+k.toLowerCase()+']');
function newWard(name, caseNo){ return { name, caseNo, folderColor:'', indexColor:'', images:[], thumb:'', tapes:[], sections:{
  info:{stamp:'', rows:[R('Case reference no.',caseNo||'[case no.]'),R('Name',name),ph('Sex / gender'),ph('Date of birth'),ph('Age'),ph('Date of admission'),ph('Age upon admission'),ph('Name of father'),ph('Name of mother')]},
  appearance:{rows:[ph('Height'),ph('Eye colour'),ph('Skin tone'),ph('Hair colour'),ph('Build'),ph('Distinguishing marks')]},
  traits:{rows:[ph('Trait'),ph('Trait'),ph('Trait')]},
  rel:{rows:[R('Guardian / caretaker','Bailey'),R('[Name]','[relationship]')]},
  school:{rows:[ph('Attendance'),ph('Academic performance'),ph('Behaviour in school'),ph('Other')]},
  orph:{stamp:'', rows:[R('Guardian in charge','Bailey'),ph('Rent status'),ph('Current status'),B('Caretaker’s case notes')]},
  med:{rows:[H('DIAGNOSIS'),ph('General'),ph('Mental / psychological'),H('DOCTOR’S NOTE'),R('Note','[doctor’s note]')]},
  feats:{rows:[ph('Feat'),ph('Feat')]} } }; }

const TL = (title,date,lead,stamp,body,medium='cas') => ({title,date,medium,stamp,body,lines:[{time:'00:00',text:lead},{time:'02:14',text:"[Write this chapter's transcript here.]"},{time:'05:40',text:'||recording damaged — inaudible||'}]});
/* 체험 모드 예시: 디자인 시안의 Den Hill */
const DEMO_PCS = [{id:'demo-den', sort:1, owner:'admin', updated_at:'2026-11-27T03:55:00Z', data:{
  name:'Den Hill', caseNo:'D0-714-H', folderColor:'#B5B8B6', indexColor:'#D5DADF', thumb:'img/den.png',
  images:[{src:'img/den.png', cap:'ON ADMISSION', note:'Den, on admission', date:'2008 . 12 . 09'}],
  sections:{
    info:{stamp:'MISSING', rows:[R('Case reference no.','D0-714-H'),R('Name','Den Hill'),R('Sex / gender','Intersex'),R('Date of birth','02 Oct 01'),R('Age','18+ / Adult'),
      R('Date of admission','12 Dec 09'),R('Age upon admission','6'),R('Name of father','Unknown'),R('Name of mother','Catherine Denver'),
      R('National Insurance no.','DH 71 49 88 A'),R('NHS number','493 082 1943'),R('Assets','2023 Husqvarna FE350 R')]},
    appearance:{rows:[R('Height','178 cm (5′10″)'),R('Eye colour','Hazel'),R('Skin tone','Tanned'),R('Hair colour','Natural ash blonde'),R('Build','Athletic'),
      R('Distinguishing marks','Surgical scars present on the chest due to repeated tissue removals and alterations.')]},
    traits:{rows:[ph('Trait'),ph('Trait'),ph('Trait'),ph('Trait')]},
    rel:{rows:[R('Guardian / caretaker','Bailey'),R('Mother','Catherine Denver'),R('Father','Unknown'),R('Physician','Dr. Harper'),R('[Name]','[relationship]')]},
    school:{rows:[R('Attendance','Critical risk of academic failure due to chronic truancy.'),R('Academic performance','Perfect records in Mathematics, English, History.'),
      R('Behaviour in school','Defiant but not problematic. Frequent physical altercations. Wilful uniform non-compliance.'),R('Other','Museum assistance.')]},
    orph:{stamp:'DISCHARGED UPON ATTAINING MAJORITY\nAuthority: Child Welfare Act, as amended.\nStatus: Independent Living / Protection Terminated.',
      rows:[R('Guardian in charge','Bailey'),R('Rent status','Default'),R('Current status','Missing'),R('Last update','2023.07.23 08:42:56'),B('Caretaker’s case notes')]},
    med:{rows:[H('DIAGNOSIS'),R('General','High physical stamina. Abnormal pain tolerance.'),R('Mental / psychological','Severe insomnia. Severe hallucinations.'),
      R('Hospitalisation','Involuntarily committed to psychiatric care under Dr. Harper. Absconded prematurely from the asylum.'),R('External risk factors','Highly self-destructive.'),
      H('DOCTOR’S NOTE'),R('Note','[doctor’s note]')]},
    feats:{rows:[ph('Feat'),ph('Feat'),ph('Feat')]}
  },
  tapes:[TL('Admission','12.12.09','Admitted to Domus at age six.','FILED','#1E1E1E'), TL('Truancy','[DATE]','Perfect marks. Almost never in class.','FILED','#E9E9E6'),
    TL('Museum','[DATE]','Listed under etc.: museum assistance.','FILED','#2B2D31'), TL('Dr. Harper','[DATE]','Severe insomnia. Severe hallucinations.','RESTRICTED','#8E8E8C'),
    TL('The Asylum','[DATE]','Committed to psychiatric care.','RESTRICTED','#1E1E1E'), TL('Absconded','[DATE]','Left the asylum before discharge.','FILED','#D9D9D6'),
    TL('Missing','23.07.23','Status changed to MISSING, 08:42:56.','OPEN','#2B2D31'),
    {title:'—', date:'unused', medium:'cas', stamp:'UNUSED', body:'#E9E9E6', lines:[{time:'00:00',text:'Nothing recorded on this tape.'}]}]
}}];
/* 체험판 테스트용 더미 고아 (실제 사이트에는 들어가지 않음: 체험 모드에서만 씀) */
const DUMMY_NAMES = ['Ada Marsh','Bram Cole','Clara Finch','Dorian Vale','Edie Shaw','Felix Grey','Greta Lowe','Hugo Penn','Iris Hale','Jasper Wren','Kit Barrow','Lena Frost','Milo Reeve',
  'Nell Carver','Otto Lark','Pippa Stone','Quinn Ashby','Rory Blythe','Sadie Holt','Theo Marsh','Una Pike','Vince Crane','Willa Dune','Xander Hollis','Yara Fenn','Zeke Rowan'];
const DUMMY_PEEKS = [['doc'],['photo','doc'],['doc','cassette','photo'],['deco'],['cassette'],['photo','cassette'],['doc','deco']];
const DEMO_ALL = DEMO_PCS.concat(DUMMY_NAMES.map((n,i)=>{ const w=n.split(' '), c=`${w[0][0]}${(i+3)%10}-${String(120+i*31).slice(-3)}-${w[1][0]}`;
  const d=newWard(n,c); d.folderColor=FOLDER_SWATCH[i%FOLDER_SWATCH.length]; d.dummy=true; d.style={peek:{items:DUMMY_PEEKS[i%DUMMY_PEEKS.length], pos:String(1+i%5)}};
  return {id:'demo-x'+String(i+2).padStart(2,'0'), sort:i+2, owner:'admin', updated_at:'2026-11-28T06:00:00Z', data:d}; }));
/* 공지 기본 내용 (관리자가 고쳐 저장하면 그 내용으로 바뀜). 스크립트 기본 내용은 7) 화면의 스크립트 부분에 */
const DEFAULT_NOTICES = [
  {kind:'Missing ward', ref:'N-0714 / D0-714-H', dateShort:'23.07.23', date:'23 July 2023', subject:'NOTICE OF MISSING WARD', salutation:'To all staff,',
   body:'The ward named below has been recorded as missing as of 08:42, 23 July 2023.\n\nThe ward absconded prematurely from psychiatric care under Dr. Harper. Any information is to be reported to this office.',
   fields:'Name | Den Hill\nCase ref. | D0-714-H\nHeight | 178 cm (5′10″)\nHair | natural ash blonde\nEyes | hazel', stamp:'FILED'},
  {kind:'Circular', ref:'C-[###]', dateShort:'[DATE]', date:'[DATE]', subject:'CIRCULAR — [SUBJECT]', salutation:'To all staff,', body:'[Body of the circular.]', fields:'', stamp:'ISSUED'},
  {kind:'House rules', ref:'R-[###]', dateShort:'[DATE]', date:'[DATE]', subject:'HOUSE RULES', salutation:'To all wards,', body:'[Introduce the rules.]', fields:'1. | [rule]\n2. | [rule]\n3. | [rule]', stamp:'POSTED'},
  {kind:'Memorandum', ref:'M-[###]', dateShort:'[DATE]', date:'[DATE]', subject:'MEMORANDUM — [SUBJECT]', salutation:'To: [NAME]', body:'[Body of the memo.]', fields:'', stamp:'READ'},
  {kind:'Incident report', ref:'I-[###]', dateShort:'[DATE]', date:'[DATE]', subject:'INCIDENT REPORT', salutation:'Re: [WARD / CASE REF.]', body:'[What happened, where and when.]', fields:'Date | [DATE]\nLocation | [PLACE]\nReported by | [NAME]', stamp:'LOGGED'},
  {kind:'Statement of rent', ref:'P-[###] / D0-714-H', dateShort:'[DATE]', date:'[DATE]', subject:'STATEMENT OF RENT', salutation:'To: Den Hill', body:'[Amount and due date.]', fields:'Case ref. | D0-714-H\nRent status | Default', stamp:'OVERDUE'}
];
/* ================= 2) 데이터 연결 ================= */
const CFG = window.CONFIG || {};
const live = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
let sb = null;
if (live) { try { sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY); } catch(e){ console.error(e); } }
const clone = o => JSON.parse(JSON.stringify(o));
const fail = m => { throw new Error(m); };
const ERR = {denied:'비밀번호가 맞지 않거나 권한이 없습니다.', duplicate:'이미 다른 곳에서 쓰는 비밀번호입니다. 다른 비밀번호를 정해 주세요.',
  short:'비밀번호는 4자 이상으로 정해 주세요.', busy:'지금 등록이 많습니다. 잠시 뒤 다시 해 주세요.', limit:'한도를 넘었습니다(캐릭터 30명, 30분에 이미지 120장). 잠시 뒤 다시 해 주세요.',
  'too large':'내용이 너무 큽니다. 글이 지나치게 길지 않은지 확인하세요.', 'bad type':'올릴 수 없는 형식입니다.'};
const errMsg = m => { m=String(m||''); const k=Object.keys(ERR).find(k=>m.includes(k)); return k?ERR[k]:m; };

/* 체험 모드: 이 브라우저(localStorage)에만 저장. 관리자 비밀번호 admin (Den Hill은 관리자 고아) */
const demo = {
  mem:null,
  load(){ if(this.mem) return this.mem; try { this.mem = JSON.parse(localStorage.getItem('domus-demo-v7')||'null'); } catch(e){}
    if(!this.mem) this.mem = {settings:{}, pcs:clone(DEMO_ALL), owners:{admin:{data:{},created_at:'2026-11-20T00:00:00Z'}}, pw:{admin:'admin'}};
    return this.mem; },
  save(){ try { localStorage.setItem('domus-demo-v7', JSON.stringify(this.mem)); } catch(e){ toast('브라우저 저장 공간이 가득 찼습니다(체험 모드). 이미지를 줄이거나 지워 주세요.'); } },
  who(pw){ const s=this.load(); return pw ? Object.keys(s.pw).find(k=>s.pw[k]===pw) : undefined; },
  caller(pw){ const k=this.who(pw); if(!k) fail(ERR.denied); return k; },
  admin(pw){ if(this.who(pw)!=='admin') fail(ERR.denied); },
  taken(pw, except){ const k=this.who(pw); if(k && k!==except) fail(ERR.duplicate); },
  short(pw){ if(String(pw||'').length<4) fail(ERR.short); },
  nextSort(){ return Math.max(0,...this.mem.pcs.map(p=>p.sort))+1; },
  scr(){ const m=this.load(); m.scripts=m.scripts||[]; return m.scripts; },
  sees(p){ if(!p.private) return true; const k=auth?.pw ? demo.who(auth.pw) : null; return !!k && (k===p.owner || k==='admin'); },
  newPc(id,owner,data){ const d=clone(data), priv=!!d._private; delete d._private; return {id,sort:demo.nextSort(),owner,private:priv,data:d,updated_at:new Date().toISOString()}; },
  qa(){ const m=this.load(); m.qa=m.qa||[]; return m.qa; }
};

const api = live ? {
  async settings(){ const {data,error}=await sb.from('settings').select('data').eq('id',1).maybeSingle(); if(error) throw error; return data?.data||{}; },
  /* 목록에는 무거운 본문을 빼고 필요한 것만 가져옴 */
  async list(){ const {data,error}=await sb.from('pcs').select('id,sort,owner,updated_at,name:data->name,caseNo:data->caseNo,folderColor:data->folderColor,thumb:data->thumb,style:data->style,link:data->link').order('sort'); if(error) throw error;
    const row = (r,priv) => ({id:r.id,sort:r.sort,owner:r.owner,updated_at:r.updated_at,private:!!priv,data:{name:r.name||'',caseNo:r.caseNo||'',folderColor:r.folderColor||'',thumb:r.thumb||'',style:r.style||{},link:r.link||{}}});
    const out=data.map(r=>row(r,false));
    /* 나만 보기 파일: 등록한 사람(관리자는 전부)에게만 서버가 따로 내려 줌 */
    if(auth?.pw){ const {data:mine,error:e2}=await sb.rpc('private_pcs',{pw:auth.pw}); if(!e2 && Array.isArray(mine)) mine.forEach(r=>{ if(!out.some(x=>x.id===r.id)) out.push(row(r,true)); }); }
    return out.sort((a,b)=>a.sort-b.sort); },
  async owners(){ const {data,error}=await sb.from('owners').select('id,created_at,data'); if(error) throw error; const o={}; data.forEach(r=>o[r.id]={data:r.data||{},created_at:r.created_at}); return o; },
  async get(id){ const {data,error}=await sb.from('pcs').select('id,sort,owner,updated_at,data').eq('id',id).maybeSingle(); if(error) throw error;
    if(!data && auth?.pw){ const {data:p,error:e2}=await sb.rpc('private_pc',{pw:auth.pw,p_pc:id}); if(!e2 && p) return p; }
    return data; },
  async rpc(fn,args){ DATA_T=0; const {data,error}=await sb.rpc(fn,args); DATA_T=0; if(error) fail(errMsg(error.message)); return data; },
  login(pw){ return this.rpc('login',{pw}); },
  register(pw,data){ return this.rpc('register_owner',{new_pw:pw,new_data:data}); },
  createPc(pw,data){ return this.rpc('create_pc',{pw,new_data:data}); },
  savePc(id,pw,data){ return this.rpc('save_pc',{p_pc:id,pw,new_data:data}); },
  saveOwner(pw,data){ return this.rpc('save_owner',{pw,new_data:data}); },
  saveSettings(pw,data){ return this.rpc('save_settings',{pw,new_data:data}); },
  deletePc(pw,id){ return this.rpc('delete_pc',{pw,p_pc:id}); },
  deleteOwner(pw,o){ return this.rpc('delete_owner',{pw,p_owner:o}); },
  setOwnerPw(pw,o,np){ return this.rpc('set_owner_password',{pw,p_owner:o,new_pw:np}); },
  setAdminPw(pw,np){ return this.rpc('change_admin_password',{pw,new_pw:np}); },
  setSort(pw,id,sort){ return this.rpc('set_pc_sort',{pw,p_pc:id,new_sort:sort}); },
  setPrivate(pw,id,v){ return this.rpc('set_pc_private',{pw,p_pc:id,p_private:!!v}); },
  /* 이미지 한 장 올리기: 비밀번호 확인 → 한 번 쓰는 파일 이름 받기 → 그 이름으로 저장소에 올림 */
  async upload(pw, blob){ const ext=blob.type==='image/png'?'png':blob.type==='image/jpeg'?'jpg':'webp'; const path=await this.rpc('begin_upload',{pw,ext});
    const {error}=await sb.storage.from('assets').upload(path, blob, {contentType:blob.type, upsert:false, cacheControl:'31536000'}); if(error) fail('이미지를 올리지 못했습니다: '+error.message);
    return sb.storage.from('assets').getPublicUrl(path).data.publicUrl; },
  /* 청소: 어디에도 안 쓰이는 예전 이미지 파일을 지움 (서버가 고른 것만) */
  async sweep(pw){ const paths=await this.rpc('begin_sweep',{pw}); if(paths?.length){ const {error}=await sb.storage.from('assets').remove(paths); if(error) console.warn('sweep', error.message); } },
  /* 스크립트: 한 편씩 따로 저장. 목록은 제목 등 가벼운 부분만, 본문(body)은 열 때 */
  async scriptCounts(){ const {data,error}=await sb.rpc('script_counts'); if(error) throw error; return data||{}; },
  async scriptList(npc){ const {data,error}=await sb.from('scripts').select('id,npc,grp,ord,head,links').eq('npc',npc).order('ord'); if(error) throw error; return data||[]; },
  async scriptFull(npc){ const {data,error}=await sb.from('scripts').select('id,npc,grp,ord,head,body,links').eq('npc',npc).order('ord'); if(error) throw error; return data||[]; },
  async scriptIndex(){ const out=[]; for(let a=0;;a+=1000){ const {data,error}=await sb.from('scripts').select('id,npc,grp,ord,title:head->title,chars:head->chars,ment:head->ment,lead:head->lead,gord:head->gord,where:head->where,ev:head->ev,since:head->since,upd:head->upd,rem:head->rem,kinds:head->kinds').order('ord').order('id').range(a,a+999); if(error) throw error; out.push(...(data||[])); if(!data||data.length<1000) break; } return out; },
  async scriptGet(id){ const {data,error}=await sb.from('scripts').select('id,npc,grp,ord,head,body,links').eq('id',id).maybeSingle(); if(error) throw error; return data; },
  async scriptFind(q){ const k=String(q).toLowerCase().replace(/[\\%_]/g,m=>'\\'+m); const {data,error}=await sb.from('scripts').select('id,npc,grp,ord,head').ilike('find','%'+k+'%').order('npc').order('ord').limit(200); if(error) throw error; return data||[]; },
  async scriptFrom(id){ const {data,error}=await sb.from('scripts').select('id,npc,grp,ord,head').contains('links',[id]).limit(50); if(error) throw error; return data||[]; },
  saveScript(pw,r){ return this.rpc('save_script',{pw,p_id:r.id||null,p_npc:r.npc,p_grp:r.grp||'',p_ord:r.ord||0,p_head:r.head||{},p_body:r.body||{},p_links:r.links||[],p_find:r.find||''}); },
  orderScripts(pw,ids,grps){ return this.rpc('order_scripts',{pw,p_ids:ids,p_grps:grps}); },
  deleteScript(pw,id){ return this.rpc('delete_script',{pw,p_id:id}); },
  deleteNpcScripts(pw,npc){ return this.rpc('delete_npc_scripts',{pw,p_npc:npc}); },
  /* Q&A는 한 번만 저장하고 언급된 NPC는 태그(head.tags)로: NPC 화면에는 주인 NPC이거나 태그에 이름이 있는 글이 다 보임 */
  async qaCounts(){ return qaCountBy(await sbAll(()=>sb.from('qas').select('npc,tags:head->tags'))); },
  async qaList(npc){ const sel='id,npc,grp,ord,head,body', m=new Map();
    const rs=await Promise.all([sbAll(()=>sb.from('qas').select(sel).eq('npc',npc||'').order('ord')), ...qaNames(npc).map(x=>sbAll(()=>sb.from('qas').select(sel).contains('head',{tags:[x]}).order('ord')))]);
    rs.forEach(a=>a.forEach(r=>m.set(r.id,r))); return [...m.values()].sort((a,b)=>a.ord-b.ord); },
  /* 콘솔 목록용: 답변 본문은 빼고 첫 질문·날짜만 */
  async qaHeads(npc){ const sel='id,npc,grp,ord,date:head->date,q:body->steps->0->q', m=new Map();
    const rs=await Promise.all([sbAll(()=>sb.from('qas').select(sel).eq('npc',npc||'').order('ord')), ...qaNames(npc).map(x=>sbAll(()=>sb.from('qas').select(sel).contains('head',{tags:[x]}).order('ord')))]);
    rs.forEach(a=>a.forEach(r=>m.set(r.id,{id:r.id,npc:r.npc,grp:r.grp,ord:r.ord,head:{date:r.date},body:{steps:[{q:r.q}]}}))); return [...m.values()].sort((a,b)=>a.ord-b.ord); },
  async qaFind(q){ const k=String(q).toLowerCase().replace(/[\\%_]/g,m=>'\\'+m); const {data,error}=await sb.from('qas').select('id,npc,grp,ord,head,body').ilike('find','%'+k+'%').order('npc').order('ord').limit(200); if(error) throw error; return data||[]; },
  saveQa(pw,r){ return this.rpc('save_qa',{pw,p_id:r.id||null,p_npc:r.npc,p_grp:r.grp||'',p_ord:r.ord||0,p_head:r.head||{},p_body:r.body||{},p_find:r.find||''}); },
  orderQa(pw,ids,grps){ return this.rpc('order_qa',{pw,p_ids:ids,p_grps:grps}); },
  deleteQa(pw,id){ return this.rpc('delete_qa',{pw,p_id:id}); }
} : {
  async settings(){ return clone(demo.load().settings); },
  async list(){ return clone(demo.load().pcs.filter(demo.sees)).sort((a,b)=>a.sort-b.sort); },
  async owners(){ return clone(demo.load().owners); },
  async get(id){ return clone(demo.load().pcs.find(p=>p.id===id && demo.sees(p))||null); },
  async setPrivate(pw,id,v){ const k=demo.caller(pw); const p=demo.mem.pcs.find(p=>p.id===id); if(!p||p.owner!==k) fail(ERR.denied); p.private=!!v; demo.save(); },
  async login(pw){ const k=demo.who(pw); if(!k) return null; return k==='admin'?{role:'admin',id:'admin'}:{role:'owner',id:k}; },
  async register(pw,data){ demo.load(); demo.short(pw); demo.taken(pw,''); const o='own-'+Date.now().toString(36), id='demo-'+Date.now().toString(36);
    demo.mem.owners[o]={data:{},created_at:new Date().toISOString()}; demo.mem.pw[o]=pw; demo.mem.pcs.push(demo.newPc(id,o,data)); demo.save(); return {owner:o,id}; },
  async createPc(pw,data){ const k=demo.caller(pw); const id='demo-'+Date.now().toString(36); demo.mem.pcs.push(demo.newPc(id,k,data)); demo.save(); return id; },
  async savePc(id,pw,data){ const k=demo.caller(pw); const p=demo.mem.pcs.find(p=>p.id===id); if(!p||p.owner!==k) fail(ERR.denied); p.data=clone(data); p.updated_at=new Date().toISOString(); demo.save(); },
  async saveOwner(pw,data){ const k=demo.caller(pw); demo.mem.owners[k]={...(demo.mem.owners[k]||{created_at:new Date().toISOString()}), data:clone(data)}; demo.save(); },
  async saveSettings(pw,data){ demo.admin(pw); demo.mem.settings=clone(data); demo.save(); },
  async deletePc(pw,id){ const k=demo.caller(pw); const p=demo.mem.pcs.find(p=>p.id===id); if(!p||(p.owner!==k&&k!=='admin')) fail(ERR.denied); demo.mem.pcs=demo.mem.pcs.filter(x=>x.id!==id); demo.save(); },
  async deleteOwner(pw,o){ demo.admin(pw); if(o==='admin') fail(ERR.denied); demo.mem.pcs=demo.mem.pcs.filter(p=>p.owner!==o); delete demo.mem.owners[o]; delete demo.mem.pw[o]; demo.save(); },
  async setOwnerPw(pw,o,np){ const k=demo.caller(pw); if(o==='admin'||!(k==='admin'||k===o)||!demo.mem.owners[o]) fail(ERR.denied); demo.short(np); demo.taken(np,o); demo.mem.pw[o]=np; demo.save(); },
  async setAdminPw(pw,np){ demo.admin(pw); demo.short(np); demo.taken(np,'admin'); demo.mem.pw.admin=np; demo.save(); },
  async setSort(pw,id,sort){ demo.admin(pw); demo.mem.pcs.find(p=>p.id===id).sort=sort; demo.save(); },
  async sweep(){},
  async scriptCounts(){ const o={}; demo.scr().forEach(r=>o[r.npc]=(o[r.npc]||0)+1); return o; },
  async scriptList(npc){ return clone(demo.scr().filter(r=>r.npc===npc).sort((a,b)=>a.ord-b.ord).map(({body,find,...r})=>r)); },
  async scriptFull(npc){ return clone(demo.scr().filter(r=>r.npc===npc).sort((a,b)=>a.ord-b.ord).map(({find,...r})=>r)); },
  async scriptIndex(){ return clone(demo.scr().slice().sort((a,b)=>a.ord-b.ord).map(r=>({id:r.id,npc:r.npc,grp:r.grp,ord:r.ord,title:r.head?.title,chars:r.head?.chars,ment:r.head?.ment,lead:r.head?.lead,gord:r.head?.gord,where:r.head?.where,ev:r.head?.ev,since:r.head?.since,upd:r.head?.upd,rem:r.head?.rem,kinds:r.head?.kinds}))); },
  async scriptGet(id){ const r=demo.scr().find(r=>r.id===id); if(!r) return null; const {find,...x}=r; return clone(x); },
  async scriptFind(q){ q=String(q).toLowerCase(); return clone(demo.scr().filter(r=>r.find.includes(q)).sort((a,b)=>a.npc<b.npc?-1:a.npc>b.npc?1:a.ord-b.ord).slice(0,200).map(({body,find,...r})=>r)); },
  async scriptFrom(id){ return clone(demo.scr().filter(r=>(r.links||[]).includes(id)).slice(0,50).map(({body,find,...r})=>r)); },
  async saveScript(pw,r){ demo.admin(pw); const a=demo.scr(); const id=r.id||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,8));
    const row={id, npc:r.npc, grp:r.grp||'', ord:r.ord||0, head:clone(r.head||{}), body:clone(r.body||{}), links:[...(r.links||[])], find:String(r.find||'').toLowerCase(), updated_at:new Date().toISOString()};
    const i=a.findIndex(x=>x.id===id); if(i>=0) a[i]=row; else a.push(row); demo.save(); return id; },
  async orderScripts(pw,ids,grps){ demo.admin(pw); ids.forEach((id,i)=>{ const r=demo.scr().find(x=>x.id===id); if(r){ r.ord=i+1; if(grps&&grps[i]!=null) r.grp=grps[i]; } }); demo.save(); },
  async deleteScript(pw,id){ demo.admin(pw); demo.mem.scripts=demo.scr().filter(r=>r.id!==id); demo.save(); },
  async deleteNpcScripts(pw,npc){ demo.admin(pw); demo.mem.scripts=demo.scr().filter(r=>r.npc!==npc); demo.mem.qa=demo.qa().filter(r=>r.npc!==npc); demo.save(); },
  async qaCounts(){ return qaCountBy(demo.qa().map(r=>({npc:r.npc, tags:r.head?.tags}))); },
  async qaHeads(npc){ return this.qaList(npc); },
  async qaList(npc){ const n=npcsRaw().find(x=>x.id===npc), ks=n?nameKeys(n):[]; return clone(demo.qa().filter(r=>r.npc===npc || (r.head?.tags||[]).some(t=>ks.includes(String(t).trim().toLowerCase()))).sort((a,b)=>a.ord-b.ord).map(({find,...r})=>r)); },
  async qaFind(q){ q=String(q).toLowerCase(); return clone(demo.qa().filter(r=>r.find.includes(q)).sort((a,b)=>a.npc<b.npc?-1:a.npc>b.npc?1:a.ord-b.ord).slice(0,200).map(({find,...r})=>r)); },
  async saveQa(pw,r){ demo.admin(pw); const a=demo.qa(); const id=r.id||('q'+Date.now().toString(36)+Math.random().toString(36).slice(2,8));
    const row={id, npc:r.npc, grp:r.grp||'', ord:r.ord||0, head:clone(r.head||{}), body:clone(r.body||{}), find:String(r.find||'').toLowerCase(), updated_at:new Date().toISOString()};
    const i=a.findIndex(x=>x.id===id); if(i>=0) a[i]=row; else a.push(row); demo.save(); return id; },
  async orderQa(pw,ids,grps){ demo.admin(pw); ids.forEach((id,i)=>{ const r=demo.qa().find(x=>x.id===id); if(r){ r.ord=i+1; if(grps&&grps[i]!=null) r.grp=grps[i]; } }); demo.save(); },
  async deleteQa(pw,id){ demo.admin(pw); demo.mem.qa=demo.qa().filter(r=>r.id!==id); demo.save(); },
  async upload(pw, blob){ demo.caller(pw); return await new Promise((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(fr.result); fr.onerror=rej; fr.readAsDataURL(blob); }); }
};

/* ================= 3) 공용 도구 ================= */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* 값 표시: ||글자|| 는 검게 가린 글자, [ 로 시작하면 빈칸(회색) */
const LINK_RE = /\[([^\]\n]+?)\]\((https:\/\/[^\s)]+|#[\w\/.-]+)\)/g;
const linkify = h => h.replace(LINK_RE, (m,t,u)=>`<a class="tl" href="${u}"${u[0]==='#'?'':' target="_blank" rel="noopener noreferrer"'}>${t}</a>`);
const fmt = v => { const s=String(v??''); const h=linkify(esc(s).replace(/\|\|(.+?)\|\|/g,'<span class="redact">$1</span>')); return s.trim().startsWith('[') && !/^\[[^\]\n]+\]\(/.test(s.trim()) ? `<span style="color:#5C5C5C">${h}</span>` : h; };
const U = n => `calc(${n} * var(--u))`;
const pad = (n,l=2) => String(n).padStart(l,'0');
const safeColor = c => /^#[0-9a-f]{3,8}$/i.test(c||'') ? c : '';
const safeSrc = u => (typeof u==='string' && (/^data:image\//.test(u) || /^https:\/\//.test(u) || /^img\/[\w.-]+$/.test(u))) ? u : '';
const num = (v,d,lo,hi) => { v=+v; if(!isFinite(v)) v=d; return Math.max(lo,Math.min(hi,v)); };
let S = {}, PCS = [], OWNERS = {}, page = '', cleanups = [];
/* 폰: 맨 위에서 아래로 끌면 머리(.hd)가 끈 만큼 내려오고, 손을 떼면 접힘 */
(()=>{ const mq=matchMedia('(max-width:560px)'); let y0=null, H=0, hd=null;
  addEventListener('touchstart',e=>{ y0=null; if(!mq.matches||scrollY>0||e.touches.length>1) return; hd=document.querySelector('.frame .hd'); if(!hd) return; y0=e.touches[0].clientY; H=hd.scrollHeight; },{passive:true});
  addEventListener('touchmove',e=>{ if(y0==null||!hd) return; const d=e.touches[0].clientY-y0; hd.classList.add('drag'); hd.style.setProperty('--pull', Math.max(0,Math.min(H, d*.6))+'px'); },{passive:true});
  const end=()=>{ if(!hd) return; hd.classList.remove('drag'); hd.style.removeProperty('--pull'); y0=null; };
  addEventListener('touchend',end,{passive:true}); addEventListener('touchcancel',end,{passive:true});
})();
function toast(m){ const t=document.createElement('div'); t.className='toast'; t.textContent=m; document.body.appendChild(t); setTimeout(()=>t.remove(),2800); }
const nameOf = p => p?.data?.name || 'Unnamed';
const surname = n => { const w=String(n||'').trim().split(/\s+/); return w.length>1 ? w[w.length-1] : w[0]||''; };
const shortName = n => { const w=String(n||'').trim().split(/\s+/); return w.length>1 ? `${w[w.length-1].toUpperCase()}, ${w[0][0].toUpperCase()}.` : String(n||'').toUpperCase(); };
const fileName = n => { const w=String(n||'').trim().split(/\s+/); return w.length>1 ? `${w[w.length-1].toUpperCase()}, ${w.slice(0,-1).join(' ')}` : String(n||''); };
const secData = (d,key) => (d.sections && d.sections[key]) || {rows:[]};
/* 고정 문구도 {en,ko} 가능: 디자인 창에서 쓰는 언어를 ko로 바꿔 입력 */
const txt = k => esc(L(S.design?.texts?.[k] ?? (TEXTS.find(t=>t[0]===k)||[])[3] ?? ''));
/* 스크립트 본문 꾸밈: {He/She} 성별 낱말, {red: 글} {sway: 글} 글자 꾸밈, 줄 끝 | ++ Respect / (+Rage -Love) 결과 */
const TXT_DECO = ['red','green','blue','purple','pink','teal','gold','grey','gray','bold','italic','sway','jitter','spiral','lewd','lblue','orange','tangerine','yellow','brown','forest-green','black','meek','brat','sub','def','narration','wraith','wraith-flicker','witch','witch-gone','witchbloom','tentacle','fading','erase-from-history','small-description','description','title','white'];
const RES_TAIL = /((?:\s*\|\s*[+-](?:\s*[+-]){0,2}\s*[A-Za-z][^|<\n]*?)+)\s*$/;
const resLine = s => (String(s).match(/[+-]{1,3}\s*[A-Za-z][\w'’ .]*?(?=\s+[+-]|\s*$)/g)||[]).map(x=>resBadges(x)).join('');
const resBadges = s => s.split('|').map(x=>x.trim()).filter(Boolean).map(x=>{ const m=x.match(/^([+-](?:\s*[+-]){0,2})\s*(.+)$/); return m?`<span class="rs" data-s="${m[1].replace(/\s+/g,'')[0]}">${m[1].replace(/\s+/g,'')} ${m[2]}</span>`:''; }).join('');
/* 글 안 갈래: {? 말 ⟨조건⟩ | 말 ⟨조건⟩ | 나머지} 조건별, {~ a | b} 무작위, {= 이름} 공통 문구. 중첩 가능 */
const inlineSplit = s => { const out=[]; let d=0, cur=''; for(const ch of s){ if(ch==='{') d++; else if(ch==='}') d--; if(ch==='|' && d===0){ out.push(cur); cur=''; continue; } cur+=ch; } out.push(cur); return out; };
const inlineOpt = s => { const m=s.match(/^([\s\S]*?)\s*⟨([^⟩]*)⟩\s*$/); return m?{t:m[1].trim(), c:m[2].trim()}:{t:s.trim(), c:''}; };
function inlineAlts(h, mode){ let out='', i=0;
  while(i<h.length){ const j=h.indexOf('{',i); if(j<0){ out+=h.slice(i); break; }
    const k=h[j+1]; if(k!=='?' && k!=='~' && k!=='='){ out+=h.slice(i,j+1); i=j+1; continue; }
    let d=0, e=j; for(; e<h.length; e++){ if(h[e]==='{') d++; else if(h[e]==='}'){ d--; if(!d) break; } } if(e>=h.length){ out+=h.slice(i); break; }
    out+=h.slice(i,j); const inner=h.slice(j+2,e).trim(); i=e+1;
    if(k==='='){ out+= mode==='plain' ? `[${inner}]` : `<span class="ch ch-p" tabindex="0" data-phr="${inner}"><span class="ch-v">${esc(T('shared text'))}</span><span class="ch-l"><span class="ch-i mute">…</span></span></span>`; continue; }
    const opts=inlineSplit(inner).map(inlineOpt).map(o=>({t:inlineAlts(o.t,mode), c:o.c}));
    if(mode==='plain'){ out+='['+opts.map(o=>o.t+(o.c?' ('+o.c+')':'')).join(' / ')+']'; continue; }
    const tag = k==='~' ? T('one at random') : '';
    out+=`<span class="ch${k==='~'?' ch-r':''}" tabindex="0"><span class="ch-v">${opts[0]?.t||''}</span><span class="ch-n">${opts.length}</span><span class="ch-l">${tag?`<span class="ch-h">${esc(tag)}</span>`:''}${opts.map(o=>`<span class="ch-i">${o.c?`<span class="ch-c">${o.c}</span>`:(k==='?'?`<span class="ch-c">${esc(T('otherwise'))}</span>`:'')}<span>${o.t||'—'}</span></span>`).join('')}</span></span>`; }
  return out; }
/* 성별 낱말 {He/She}: 위 보기에서 he · she · they · he/she 중 고름 (they는 대명사만 바꾸고 나머지는 둘 다 보여 줌) */
/* 주인공(PC) 쪽 {*boy/girl}과 NPC 쪽 {He/She}를 따로 고름. 로그인한 사람만 이 브라우저에 기억, 게스트는 새로 열면 처음으로 */
const PRON = {pc:null, npc:null};
const pronNow = (w='npc') => { if(PRON[w]==null && auth){ try { PRON[w]=localStorage.getItem('domus-script-pron-'+w); } catch(e){} } return ['he','she','they'].includes(PRON[w])?PRON[w]:'both'; };
const pronSet = (w,v) => { PRON[w]=v; if(auth){ try { localStorage.setItem('domus-script-pron-'+w,v); } catch(e){} } };
/* 한국어 줄의 3인칭 대명사는 성별 없이 「그」로 통일: {그녀/그}·{그/그녀} → 그, 줄 안에 남은 영어 틀 {he/she} → 그, {his/her} → 그의 */
const KO_PRON = {he:'그',him:'그',his:'그의',himself:'자신',"he's":'그는',hers:'그의 것'};
const koPron = (a,b) => { const x=String(a).trim(), y=String(b).trim();
  if(/[가-힣]/.test(x+y)){ const n=t=>t.replace('그녀','그'); return n(x)===n(y) ? n(x) : null; }
  const k=KO_PRON[x.toLowerCase().replace(/&#0?39;|&#x27;|&apos;|’/g,"'")]; return k||null; };
const THEY = {he:'they',his:'their',him:'them',himself:'themselves',"he's":"they're",hers:'theirs'};
const pronPick = (a,b,w) => { const p=pronNow(w); if(p==='he') return a; if(p==='she') return b;
  if(p==='they'){ const t=THEY[a.toLowerCase().replace(/&#0?39;|&#x27;|&apos;|’/g,"'")]; if(t) return a[0]===a[0].toUpperCase()?t[0].toUpperCase()+t.slice(1):t; }
  return a+'/'+b; };
const SL = h => window.sceneLinks ? sceneLinks(h) : h;
const rich = v => { let h=SL(inlineAlts(condFill(fmt(v),1))); if(h.includes('\u2063')) h=chgHTML(h);
  h=h.split('\n').map(l=>{ const ko=/[가-힣]/.test(l.replace(/<[^>]*>/g,'')); return l.replace(/\{(\*?)([^{}:\n<>\/*]{1,40})\/([^{}:\n<>]{1,40})\}/g,(m0,s,a,b)=>{ const k=ko?koPron(a,b):null; return k!=null?k:`<span class="alt${s?' alt-pc':''}" title="${s?'PC · ':''}${a}/${b}">${pronPick(a,b,s?'pc':'npc')}</span>`; }); }).join('\n');
  for(let k=0;k<2;k++) h=h.replace(/\{([a-z][a-z -]{1,30}):\s*([^{}]*?)\}/g,(m0,ks,t)=>{ const cl=ks.toLowerCase().split(/\s+/).filter(Boolean); return cl.every(x=>/^[a-z][a-z-]*$/.test(x)) ? `<span class="${cl.map(x=>TXT_DECO.includes(x)?'dx-'+(x==='gray'?'grey':x):'dx-unk').join(' ')}">${t}</span>` : m0; });
  h=h.split('\n').map(l=>{ let m=l.match(RES_TAIL); if(m && m.index>0) return l.slice(0,m.index)+resBadges(m[1]);
    m=l.match(/\s*\(((?:\s*[+-]{1,3}\s*[A-Za-z][\w'’ .]*?)+)\)\s*$/); if(m && m.index>0) return l.slice(0,m.index)+m[1].trim().split(/\s+(?=[+-])/).map(x=>resBadges(x.replace(/^([+-]+)/,'$1 '))).join('');
    return l; }).join('\n');
  return h; };
/* 꾸밈 기호를 뺀 글 (터미널 등 글자만 쓰는 곳) */
const plainRich = v => inlineAlts(String(v??''),'plain').replace(/\{([a-z][a-z -]{1,30}):\s*([^{}]*?)\}/g,(m0,ks,t)=>ks.split(/\s+/).every(x=>/^[a-z][a-z-]*$/.test(x))?t:m0).replace(/\{([^{}:\n]{1,40}\/[^{}:\n]{1,40})\}/g,'$1');
/* NEEDS: 조건마다 한 줄. 쉼표·세미콜론·줄바꿈으로 나누고(괄호·따옴표 안은 그대로), 끝의 (… , …)는 아래 줄로 */
const splitTop = s => { const out=[]; let cur='', dep=0, q=false; for(const ch of String(s)){ if('(（[「『“'.includes(ch)) dep++; else if(')）]」』”'.includes(ch)) dep=Math.max(0,dep-1); else if(ch==='"') q=!q;
    if(!dep && !q && /[,;\n，]/.test(ch)){ if(cur.trim()) out.push(cur.trim()); cur=''; continue; } cur+=ch; } if(cur.trim()) out.push(cur.trim()); return out; };
const needsList = v => splitTop(condFill(v)).map(t=>{ const m=t.match(/^(.*?)\s*[(（]([^()（）]*)[)）]\s*$/); if(m && /[,，;]/.test(m[2])) return {t:m[1]||'', sub:splitTop(m[2])}; return {t, sub:[]}; });
const needsHTML = v => `<ul class="nd">${needsList(v).map(x=>`<li>${x.t?SL(esc(x.t)):''}${x.sub.length?`<ul>${x.sub.map(y=>`<li>${SL(esc(y))}</li>`).join('')}</ul>`:''}</li>`).join('')}</ul>`;
const needsLines = v => { const out=[]; needsList(v).forEach(x=>{ if(x.t) out.push('- '+x.t); x.sub.forEach(y=>out.push((x.t?'    · ':'- ')+y)); }); return out; };
const fmtMod = s => { const d=new Date(s); if(isNaN(d)) return '—'; const M=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  return `${pad(d.getUTCDate())} ${M[d.getUTCMonth()]} ${d.getUTCFullYear()} · ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} GMT`; };
const fmtDay = s => { const d=new Date(s); if(isNaN(d)) return '—'; return `${pad(d.getDate())} ${['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getMonth()]} ${d.getFullYear()}`; };
const lastMod = () => fmtMod(PCS.reduce((m,p)=>p.updated_at>m?p.updated_at:m, S._updated||''));
const ordered = () => PCS.slice().sort((a,b)=>a.sort-b.sort);
const findCase = c => PCS.find(p=>(p.data.caseNo||'').toLowerCase()===String(c).toLowerCase());

/* ----- 한국어 / 영어 내용 -----
   글 하나는 그냥 글자이거나 {en:'…', ko:'…'}. 고르는 언어로 적힌 게 없으면 적힌 쪽을 보여 줌.
   화면의 고정 문구(UI)는 바꾸지 않고, 고아 기록 · 공지 · 스크립트 같은 '내용'에만 적용 */
let LANG = 'en';
try { LANG = localStorage.getItem('domus-lang') || ((navigator.language||'').toLowerCase().startsWith('ko') ? 'ko' : 'en'); } catch(e){}
if(LANG!=='ko' && LANG!=='en') LANG='en';
const isLV = v => !!v && typeof v==='object' && !Array.isArray(v) && Object.keys(v).length>0 && Object.keys(v).every(k=>k==='en'||k==='ko');
const hasKo = s => /[ㄱ-ㆎ가-힣]/.test(String(s||''));
const L = (v, lang=LANG) => isLV(v) ? String(v[lang] || v[lang==='ko'?'en':'ko'] || '') : v;
const loc = o => isLV(o) ? L(o) : Array.isArray(o) ? o.map(loc) : (o && typeof o==='object') ? Object.fromEntries(Object.entries(o).map(([k,v])=>[k,loc(v)])) : o;
/* 수정 화면용: 지금 쓰는 언어(edit)의 글 / 다른 언어의 글 / 고쳐 넣기 */
const LGet = (v, lang) => isLV(v) ? String(v[lang]??'') : (v==null||v==='' ? '' : ((hasKo(v)?'ko':'en')===lang || !otherLangOK(v) ? String(v) : ''));
const otherLangOK = v => /[A-Za-z가-힣]/.test(String(v)); // 숫자·기호만 있는 값은 두 언어 공통
const LOther = (v, lang) => { const o=lang==='ko'?'en':'ko'; if(isLV(v)) return String(v[o]??''); return LGet(v,lang)==='' ? String(v??'') : ''; };
/* 글자만 보고 언어를 알 수 없는 값(한국어 칸에 영문, 영어 칸에 한글)은 {언어:값}으로 남김 — 안 그러면 다음 글자를 칠 때 첫 글자가 다른 언어 칸으로 넘어감 */
const LOne = (lang, val) => (val!=='' && otherLangOK(val) && (hasKo(val)?'ko':'en')!==lang) ? {[lang]:val} : val;
function LSet(old, lang, val){
  if(!isLV(old)){ const s=old==null?'':String(old); if(s===''||!otherLangOK(s)) return LOne(lang,val); const base=hasKo(s)?'ko':'en'; if(base===lang) return LOne(lang,val); if(val==='') return s; return {[base]:s,[lang]:val}; }
  const n={...old}; if(val==='') delete n[lang]; else n[lang]=val; const ks=Object.keys(n); return ks.length===0 ? '' : ks.length===1 ? LOne(ks[0], n[ks[0]]) : n;
}

/* ================= 화면 글자 (en / ko) =================
   [페이지, 영어(기본)]. 한국어는 기본값 없음: 관리자가 페이지 디자인 창의 '화면 글자'에서 둘 다 고칠 수 있음(S.design.ui).
   화면에 그려진 글자 중 이 목록과 똑같은 것을 골라 바꿈 → 화면 코드는 영어 그대로 두고 번역만 얹음 */
const UI_TEXT = [
  ['common gate access loading wards file tapes notices script','Telephone:'],['common gate access loading wards file tapes notices script','Cable:'],['common gate access loading wards file tapes notices script','Guardian:'],['common gate access loading wards file tapes notices script','LAST MODIFIED'],['common gate access loading wards file tapes notices script','CLASSIFICATION'],['common gate access loading wards file tapes notices script','SECURED'],
  ['common gate access loading wards file tapes notices script','ACCESS'],['common gate access wards file','NOT SIGNED IN'],['common gate access loading wards file tapes notices script','ADMIN'],['common gate access wards','GUEST'],['common gate access wards file','log in'],['common gate access loading wards file tapes notices script','log out'],
  ['common gate access loading','COPY'],['common wards file tapes notices script','wards'],['common wards file tapes notices script','notices'],['common wards file tapes notices script','scripts'],['common access wards file tapes notices script','← back'],['common file tapes notices script','edit'],
  ['common gate access loading wards file tapes notices script','page design — colour · type · size · images'],['gate','access'],['gate access','enter as guest'],['access','ward records'],['access','sign in'],['access','signed in'],
  ['access','password'],['access','Password'],['access','admin'],['access','guest'],['access','records · design'],['access script','read only'],
  ['access gate','continue'],['access','checking…'],['access','access denied — check the password'],['loading','loading records'],['loading','mount archive volume'],['loading','verify terminal'],
  ['loading','index ward folders'],['loading','decrypt sealed notes'],['loading','check out last file'],['loading','ok'],['loading','open index'],['wards','manage wards'],
  ['wards','my wards'],['wards','register a ward'],['wards','view:'],['wards','folders'],['wards','album'],['wards','the drawer is empty.'],
  ['wards','DOMUS ORPHANAGE — WARD PHOTOGRAPHS / DRAWER A'],['wards','SHEET 01'],['wards','PHOTOGRAPHS TAKEN ON ADMISSION. NOT TO BE REMOVED FROM THIS SHEET.'],['wards file','WARD CARE RECORD'],['file','customise'],['file','IMAGE'],
  ['file','INFORMATION'],['file','APPEARANCE'],['file','TRAITS'],['file','RELATIONSHIPS'],['file','SCHOOL'],['file','ORPHANAGE'],
  ['file','MEDICAL'],['file','FEATS'],['file','A · IMAGE'],['file','B · INFORMATION'],['file','C · APPEARANCE'],['file','D · TRAITS'],
  ['file','E · RELATIONSHIPS'],['file','F · SCHOOL'],['file','G · ORPHANAGE'],['file','H · MEDICAL RECORD'],['file','I · FEATS'],['file','RESIDENTIAL CHILD CARE FACILITY'],
  ['file','FORM WC-2 (REV. 03)'],['file','CONFIDENTIAL — WHEN COMPLETED'],['file','ATTACHMENT A — IMAGE'],['file','PHOTOGRAPH ON ADMISSION'],['file','replace image'],['file','add image'],
  ['file','image 02'],['file','B . school reports'],['file','C . medical correspondence'],['file','sealed'],['tapes','select a recording'],['tapes','TRANSCRIPT OF RECORDING'],
  ['tapes','FORM AR-4'],['tapes','TAPE'],['tapes','SIDE'],['tapes','DATE'],['tapes','FILE'],['tapes','TIME'],
  ['tapes','CONTENT'],['tapes','recording damaged — inaudible'],['tapes','TRANSCRIBED BY ________'],['notices','OFFICE OF THE REGISTERED MANAGER'],['notices','no notices on file'],['script','format:'],
  ['script','viewer'],['script','register'],['script','explorer'],['script','terminal'],['script','NPC INDEX'],['script','READ ONLY'],
  ['script','ROLE'],['script','LOCATION'],['script','LAST EDIT'],['script','PROFILE'],['script','RELATIONS'],['script','CHOICES'],
  ['script','NPC SCRIPT'],['script','REGISTER'],['script','One entry per character. Each entry holds the full script — every event, line and branch — in a single document you read top to bottom.'],['script','FIND A NAME OR PLACE'],['script','ENTRIES'],['script','WRITTEN'],
  ['script','not yet'],['script','find:'],['script','in: all entries'],['script','entry text only — read it in the text pane.'],['script','RCS SCRIPT EXPLORER'],['script','not written'],
  ['script','close search'],['script','no hits.'],['script','DATA SET'],['script','MEMBERS'],['script','UPDATED'],['script','STATUS'],
  ['common wards file notices','DOMUS ORPHANAGE'],['common gate access loading wards file tapes notices script','DOMUS ORPHANAGE · DOL TOWN · RCS ·'],['common wards','\\\\DOMUS\\RECORDS\\WARDS\\'],['access loading wards tapes notices script','{n} ward'],['access wards','{n} wards'],['loading','file {n}/{total}'],
  ['wards','DRAWER-{d}'],['wards','drawer {d} of {last}'],['wards','drawer {d}'],['wards loading tapes notices','{n} file'],['wards loading','{n} files'],['wards','drawer {d} of {last} · {n} folders · scroll'],
  ['wards','drawer {d} · {n} folders · scroll'],['wards','drawer {d} · keep scrolling for drawer {next} ↓'],['wards','↑ scroll up for drawer {prev} · drawer {d}'],['wards','{id} · open file ↵'],['wards file','VIDEO CASSETTE · SP'],['file','{n} sections'],['file','No. {id} / Maintained in accordance with the official guidelines for residential care records.'],['file','Section {n} / {total}'],
  ['file','ATTACHMENTS — {id}'],['file','A . images ({n})'],['file','D . media — recordings ({n})'],['tapes','{n} cassettes'],['tapes','{n} videotapes'],['tapes','{n} mini cassettes'],
  ['tapes','{n} discs'],['tapes file','{n} recordings'],['tapes','no recordings'],['tapes','AUDIO'],['tapes','AUDIO — {id}'],['tapes','box {n} of {total}'],
  ['tapes','box {n}'],['tapes','nothing recorded yet'],['notices','\\\\DOMUS\\NOTICES\\'],['notices','{n} on file'],['notices','24, Domus Street, DoL Town'],['script','\\\\DOMUS\\RECORDS\\SCRIPTS\\'],
  ['script','npc scripts · {n} entries'],['script','explorer · {n} entries'],['script','npc scripts · {n} data sets'],['script','entry {no} · {n} events · read in full'],['script','data set {name} · {n} members'],['script','NOTES'],
  ['script','Source: {x}'],['script','RCS / SCRIPT VIEWER — {no} / {name}'],['script','NPC'],['script','END OF ENTRY · {no}'],['script','{n} LINES'],['script','{n} events'],
  ['script','ENTRY {no}'],['script','CONTENTS'],['script','↑ top of entry'],['script','EVENTS'],['script','entry text'],['script','requires {x}'],
  ['script','passage {x}'],['script','IF'],['script','{n} HITS'],['script','TEXT · {id}'],['script','{n} lines'],['script','WHERE'],
  ['script','WHEN'],['script','NEEDS'],['script','PASSAGE'],['script','RCS SCRIPT EXPLORER — SEARCH'],['script','RCS  DOMUS RECORDS CONTROL SYSTEM'],['script','SCRIPT LIBRARY · VOL DOM001'],
  ['script','TERM 04 · {who} · {time}'],['script','COMMAND ===>'],['script','SCROLL ===>'],['script','PAGE'],['script','CSR'],['script','ROW {n} OF {total}'],
  ['script','Line commands:  B Browse   F Find   P Print'],['script','OPEN'],['script','EMPTY'],['script','END OF DATA SET LIST'],['script','One data set per NPC. Each member is one event, stored in full and read with BROWSE.'],['script','RCS0021I  {n} DATA SETS LISTED.'],
  ['script','RCS0404E  {x} NOT FOUND.'],['script','RCS0001I  TYPE A NAME OR ROW NUMBER, THEN ENTER. F3 EXIT.'],['script','END OF EVENT {id}'],['script','BROWSE  {name}'],['script','LINE {n}  COL 001 080'],['script','MEMBERS  {n}'],
  ['script','TOP OF MEMBER {id}'],['script','BOTTOM OF MEMBER {id}'],['script','F11 continues with {id} — the whole data set reads straight through.'],['script','END OF DATA SET.'],['script','RCS0051I  MEMBER {id} · {n} LINES · BROWSE.'],['script','F1=HELP'],
  ['script','F3=EXIT'],['script','F5=FIND'],['script','F5=RFIND'],['script','F7=UP'],['script','F8=DOWN'],['script','F10=PREV MEMBER'],
  ['script','F11=NEXT MEMBER'],['script','F12=CANCEL'],
  ['script','← previous choice'],['script','continue'],['script','see every choice to continue'],['script','END'],['script','CAST'],['script','FROM'],
  ['script','loading…'],['script','scene {n}'],['script','another script'],['script','not written yet'],['script','Moved to linked script'],['script','CONTINUED FROM'],['script','one at random'],['script','otherwise'],['script','plays here, then comes back'],['script','find in all scripts'],['script','no results'],['script','{n} results'],
  ['script','view:'],['script','scripts'],['script','Q&A'],['script','\\\\DOMUS\\RECORDS\\QA\\'],['script','find in all Q&A'],['script','TAGS'],
  ['script','no Q&A yet'],['script','{n} linked'],['script','Q&A · {n} entries'],['script','npc Q&A · {n} data sets'],['script','RCS Q&A EXPLORER'],['script','RCS Q&A EXPLORER — SEARCH'],
  ['script','Q&A LIBRARY · VOL DOM002'],['script','One data set per NPC. Each member is one question with its follow-ups.'],['script','END OF QUESTION {id}'],
  ['script','filter'],['script','FILTER'],['script','SEARCH IN'],['script','titles and text'],['script','titles only'],['script','any of them'],['script','all of them'],['script','reset'],['script','close'],
  ['script','(no line here)'],['script','new choice'],['script','something changes further down this path'],['script','leads to an encounter'],['script','leads to a chase'],['script','leads to an ending'],['script','the game decides where this goes'],['script','encounter'],['script','chase'],['script','ending'],['script','this scene again'],['script','back to where you were'],['script','depends on the situation'],['script','added in {v}'],['script','edited in {v}'],['script','rewritten in {v}'],['script','punctuation changed in {v}'],['script','a line was removed here in {v}'],['script','click to see the earlier text'],['script','click to compare with the English'],['script','English changed in {v} · click to see'],['script','title changed in {v}'],['script','before: {x}'],['script','dark / light'],['script','TEXT PANE'],['script','LIGHT'],['script','DARK'],['script','Paper'],['script','White'],['script','Latte'],['script','Dim'],['script','Black'],['script','Slate'],['script','Zenburn'],['script','Monokai'],['script','Whole window'],['script','view'],['script','show'],['script','English now'],['script','before'],['script','before {v}'],['script','changed in {v}'],['script','earlier versions ({n})'],['script','new {v}'],['script','removed from the game in {v}'],['script','removed {v}'],['script','shared text'],['script','updated {v}'],['script','{n} scene(s) removed in {v}'],['script','now'],['script','removed'],['script','by'],['script','you'],['script','npc'],['script','changes'],['script','PLACE'],['script','all'],['script','appears'],['script','mentioned'],['script','latest'],['script','hide'],
  ['script','ACCESS RESTRICTED'],['script','show NPCs'],['script','SHOW NPCS'],['script','show all']
];
/* 스크립트 용어: 화면 꾸밈이 아니라 값이라 콘솔 TERMS 탭에서 고침 (페이지 디자인 화면 글자에는 안 나옴) */
const TERM_GROUPS = [
  ['흐름', ['← previous choice','continue','see every choice to continue','END','IF','otherwise','one at random','scene {n}','another script','not written yet','plays here, then comes back','(no line here)','shared text']],
  ['선택지가 이어지는 곳', ['encounter','chase','ending','this scene again','back to where you were','depends on the situation','new choice','something changes further down this path','leads to an encounter','leads to a chase','leads to an ending','the game decides where this goes']],
  ['글 칸 보기', ['dark / light','TEXT PANE','LIGHT','DARK','Paper','White','Latte','Dim','Black','Slate','Zenburn','Monokai','Whole window']],
  ['바뀐 곳 표시', ['added in {v}','edited in {v}','rewritten in {v}','punctuation changed in {v}','a line was removed here in {v}','title changed in {v}','English changed in {v} · click to see','{n} scene(s) removed in {v}','removed from the game in {v}','new {v}','updated {v}','changed in {v}','removed {v}','before {v}','before: {x}','before','English now','click to see the earlier text','click to compare with the English']]];
{ const k=new Set(TERM_GROUPS.flatMap(g=>g[1])); UI_TEXT.forEach(x=>{ if(k.has(x[1])) x[0]='terms'; }); }
/* 콘솔 TERMS 탭에서 고친 조건 풀이 (cond.js condK가 먼저 봄) */
window.condOvr = c => { const o=S.condKo&&S.condKo[c]; return o||''; };
/* 한국어 기본값 (화면 글자에서 고치면 그 값이 우선) */
const UI_KO = {
  /* 2026-12-14 스크립트·Q&A 탐색기 화면 글자 한국어 (다른 페이지 한국어는 관리자가 직접 넣음) */
  "format:":"형식:","viewer":"뷰어","register":"명부","explorer":"탐색기","terminal":"단말기","One entry per character. Each entry holds the full script — every event, line and branch — in a single document you read top to bottom.":"캐릭터마다 한 항목입니다. 항목 하나에 모든 이벤트, 대사, 갈래가 담긴 스크립트 전체가 한 문서로 들어 있어 위에서 아래로 읽습니다.","not yet":"아직 없음","find:":"검색:","in: all entries":"범위: 전체","entry text only — read it in the text pane.":"본문만 있음 — 글 칸에서 읽으세요.","not written":"아직 없음","close search":"검색 닫기","no hits.":"결과 없음","↑ top of entry":"↑ 맨 위로","requires {x}":"조건: {x}","One data set per NPC. Each member is one event, stored in full and read with BROWSE.":"NPC마다 데이터 세트 하나입니다. 멤버 하나가 이벤트 하나이며, 전체가 저장되어 있어 BROWSE로 읽습니다.","F11 continues with {id} — the whole data set reads straight through.":"F11을 누르면 {id}로 이어집니다 — 데이터 세트 전체를 끝까지 읽을 수 있습니다.","loading…":"불러오는 중…","find in all scripts":"전체 스크립트에서 검색","no results":"결과 없음","{n} results":"{n}건","find in all Q&A":"전체 Q&A에서 검색","no Q&A yet":"아직 Q&A 없음","{n} linked":"연결 {n}개","One data set per NPC. Each member is one question with its follow-ups.":"NPC마다 데이터 세트 하나입니다. 멤버 하나가 질문 하나와 그 뒤 이어지는 질문입니다.","earlier versions ({n})":"이전 버전 ({n})","now":"지금","removed":"삭제됨","by":"기준","you":"PC","npc":"NPC","changes":"변경","all":"전체","appears":"등장","mentioned":"언급","latest":"최신","hide":"숨기기","view":"보기","show":"표시",
  'dark / light':'어둡게 / 밝게','Whole window':'창 전체','Moved to linked script':'연결된 스크립트로 이동','CONTINUED FROM':'이전 스크립트','TEXT PANE':'테마','LIGHT':'밝게','DARK':'어둡게','Paper':'기본','White':'흰색','Dim':'회색','Black':'검정','Slate':'청회색','← previous choice':'← 이전 선택지','continue':'계속','see every choice to continue':'선택지를 모두 보면 이어집니다','END':'끝','IF':'조건','otherwise':'그 밖의 경우','one at random':'무작위로 하나','scene {n}':'{n}번 장면','another script':'다른 스크립트','not written yet':'아직 없음','plays here, then comes back':'여기서 보고 돌아옴','(no line here)':'(이 줄 없음)','shared text':'공통 글',
  'encounter':'인카운터','chase':'추격','ending':'엔딩','this scene again':'이 장면 다시','back to where you were':'원래 있던 곳으로','depends on the situation':'상황에 따라 다름','new choice':'새 선택지','something changes further down this path':'이 길 뒤쪽에 바뀐 곳이 있음','leads to an encounter':'인카운터로 이어짐','leads to a chase':'추격으로 이어짐','leads to an ending':'엔딩으로 이어짐','the game decides where this goes':'갈 곳은 게임이 정함',
  'added in {v}':'{v} 추가','edited in {v}':'{v} 수정','rewritten in {v}':'{v} 새로 씀','punctuation changed in {v}':'{v} 문장 부호 수정','a line was removed here in {v}':'{v} 이 자리 줄 삭제','title changed in {v}':'{v} 제목 변경','English changed in {v} · click to see':'{v} 영어 변경 · 눌러서 보기','{n} scene(s) removed in {v}':'{v} 장면 {n}개 삭제','removed from the game in {v}':'{v} 게임에서 삭제','new {v}':'{v} 신규','updated {v}':'{v} 업데이트','changed in {v}':'{v} 변경','removed {v}':'{v} 삭제','before {v}':'{v} 이전','before: {x}':'이전: {x}','before':'이전','English now':'지금 영어','click to see the earlier text':'눌러서 이전 글 보기','click to compare with the English':'눌러서 영어와 비교',
  'filter':'필터','FILTER':'필터','SEARCH IN':'검색 범위','titles and text':'제목 + 본문','titles only':'제목','any of them':'하나라도 포함','all of them':'모두 포함','reset':'초기화','close':'닫기',
  'ACCESS RESTRICTED':'열람 권한 없음','show NPCs':'NPC 필터','SHOW NPCS':'NPC 필터','show all':'전체 보기'};
const uiEdits = () => S.design?.ui || {};
/* 영어 원문 하나를 지금 언어로 */
/* 한국어: 관리자가 넣은 값이 먼저, 없으면 기본 한국어(UI_KO), 그것도 없으면 영어 */
function T(en){ const o=uiEdits()[en], E=o&&o.en!=null?o.en:en; if(LANG==='ko'){ if(o&&o.ko!=null) return o.ko||E; return UI_KO[en]||E; } return E; }
/* 숫자 · 이름이 들어가는 글자: {n} 같은 자리에 값을 넣음. 값은 넘기기 전에 esc 해 둠. raw=1이면 textContent용(이스케이프 안 함) */
function TT(en, v={}, raw){ const t=raw?T(en):esc(T(en)); return t.replace(/\{(\w+)\}/g,(m,k)=>k in v?String(v[k]):m); }
const P_WARDS='\\\\DOMUS\\RECORDS\\WARDS\\', P_SCRIPTS='\\\\DOMUS\\RECORDS\\SCRIPTS\\', P_QA='\\\\DOMUS\\RECORDS\\QA\\', P_NOTICES='\\\\DOMUS\\NOTICES\\';
const UI_SET = new Set(UI_TEXT.map(x=>x[1]));
function trUI(t){
  if(UI_SET.has(t)) return T(t);
  let m=t.match(/^\[(.+)\]$/); if(m && UI_SET.has(m[1])) return '['+T(m[1])+']';
  m=t.match(/^(.+?) ↵$/); if(m && UI_SET.has(m[1])) return T(m[1])+' ↵';
  return t;
}
function translateUI(node){
  if(LANG!=='ko' && !Object.keys(uiEdits()).length) return; /* 한국어 화면이면 기본 한국어(UI_KO)도 바꿈 */
  const one = n => { if(n.parentElement?.closest('[data-noui]')) return; const raw=n.nodeValue, t=raw.replace(/\s+/g,' ').trim(); if(!t||!/[A-Za-z]/.test(t)) return; const r=trUI(t); if(r!==t) n.nodeValue=raw.match(/^\s*/)[0]+r+raw.match(/\s*$/)[0]; };
  if(node.nodeType===3){ one(node); return; } if(node.nodeType!==1) return;
  const w=document.createTreeWalker(node, NodeFilter.SHOW_TEXT); let n; while(n=w.nextNode()) one(n);
  [node, ...node.querySelectorAll('[placeholder]')].forEach(el=>{ const ph=el.getAttribute?.('placeholder'); if(ph && !el.closest?.('[data-noui]')){ const r=trUI(ph); if(r!==ph) el.setAttribute('placeholder',r); } });
}
/* ================= 4) 로그인 ================= */
/* 비밀번호 하나로 관리자(A) 또는 등록자(B)를 판별. 화면에는 둘 다 ADMIN으로 보이고, 고칠 수 있는 범위만 다름.
   이 탭을 닫기 전까지 유지 */
let auth = null; // {role:'admin'|'owner', id, pw}
let entered = false; // 게스트로 들어왔는지
try { auth = JSON.parse(sessionStorage.getItem('domus-auth')||'null'); entered = sessionStorage.getItem('domus-entered')==='1'; } catch(e){}
if(auth && auth.role!=='admin' && auth.role!=='owner') auth = null; // v3 세션 정리
const saveAuth = () => { try { auth ? sessionStorage.setItem('domus-auth', JSON.stringify(auth)) : sessionStorage.removeItem('domus-auth'); sessionStorage.setItem('domus-entered', entered?'1':''); } catch(e){} };
const isAdmin = () => auth?.role==='admin';
const meKey = () => auth ? (isAdmin() ? 'admin' : auth.id) : null;
const canEdit = p => !!auth && !!p && (p.owner||'admin') === meKey();
const myWards = () => ordered().filter(p=>(p.owner||'admin')===meKey());
const accessLine = () => auth ? 'ADMIN' : entered ? 'GUEST' : 'NOT SIGNED IN';
function logout(){ auth=null; entered=true; saveAuth(); closePanel(true); arrange=null; route(); }
/* 로그인 화면으로: 끝나면 돌아올 곳을 기억 */
function toLogin(){ const h=location.hash; try { sessionStorage.setItem('domus-return', /^#(access|loading)?$/.test(h)||h==='' ? '' : h); } catch(e){} location.hash='#access'; }
const takeReturn = () => { let r=''; try { r=sessionStorage.getItem('domus-return')||''; sessionStorage.removeItem('domus-return'); } catch(e){} return r; };
const peekReturn = () => { try { return sessionStorage.getItem('domus-return')||''; } catch(e){ return ''; } };

/* ================= 5) 디자인 적용 ================= */
function D(){ S.design = S.design || {}; S.design.vars = S.design.vars || {}; S.design.images = S.design.images || {}; S.design.texts = S.design.texts || {}; S.design.ui = S.design.ui || {};
  /* 예전 형식 이름(07 viewer · A register …)에 넣어 둔 글자는 새 이름(viewer …)으로 옮김. 앞의 번호 · 글자는 화면이 붙임 */
  const ui=S.design.ui; [['07 viewer','viewer'],['A register','register'],['B explorer','explorer'],['C terminal','terminal']].forEach(([o,n])=>{ if(!ui[o]) return; if(!ui[n]){ const v={}; for(const l in ui[o]) v[l]=String(ui[o][l]).replace(/^\S+\s+/,''); ui[n]=v; } delete ui[o]; });
  return S.design; }
const VDEF = k => VARS.find(v=>v[0]===k)[3];
const varOf = (pg,k) => { const v=D().vars; return v[pg]?.[k] ?? v.common?.[k] ?? PAGE_DEFAULTS[pg]?.[k] ?? VDEF(k); };
const IMG = k => safeSrc(D().images[k]);
/* 한국어 글꼴: 페이지 디자인의 vars['k-역할'] (페이지 값 → 모든 페이지 값 → 기본 KR) */
const koOf = (pg, role) => { const v=D().vars, f=v[pg]?.['k-'+role] ?? v.common?.['k-'+role]; return KO_FONTS.includes(f) ? f : KR[role]; };
function fontStack(name, role, pg){ if(!(name in FONTS)) name=VDEF(role); return `'${name}','${koOf(pg||page||'common', role)||'IBM Plex Sans KR'}',${GENERIC[role]}`; }
const wardFonts = new Set();
function loadFonts(){
  const used=new Set([...Object.values(KR), ...wardFonts]);
  for(const [pg] of PAGES) for(const v of VARS) if(v[1]==='font'){ used.add(varOf(pg,v[0])); used.add(koOf(pg,v[0])); }
  const fam=[...used].filter(f=>f in FONTS && FONTS[f]!==null).sort().map(f=>'family='+f.replace(/ /g,'+')+(FONTS[f]?':'+FONTS[f]:''));
  const url='https://fonts.googleapis.com/css2?'+fam.join('&')+'&display=swap';
  const l=$('#font-link'); if(l && l.href!==url) l.href=url;
}
function applyFrame(el, pg){
  for(const v of VARS){ const val=varOf(pg,v[0]);
    if(v[1]==='color') el.style.setProperty('--'+v[0], safeColor(val)||v[3]);
    else if(v[1]==='font'){ el.style.setProperty('--'+v[0], fontStack(val,v[0],pg)); document.body.style.setProperty('--'+v[0], fontStack(val,v[0],pg)); } /* body: 떠 있는 창(테마 목록 등)도 한국어 글꼴로 */
    else if(v[0]==='fs') el.style.setProperty('--fs', (+val||11)+'px');
    else if(v[0]==='scale') el.style.setProperty('--scale', ((+val||100)/100).toFixed(2)); }
  const bg=IMG('bg@'+pg)||IMG('bg'); el.style.backgroundImage = bg?`url("${bg}")`:'';
  document.body.style.background = safeColor(varOf(pg,'bg'))||'#EBEBEA';
  applyImgs(el);
}
/* 요소 이미지: data-src(그 고아만의 이미지) → 이 페이지 고아의 꾸미기 이미지 → 관리자 기본 이미지 */
let pageImgs = {}, lastHash = null;
/* 라벨 글자가 칸보다 길거나 글꼴이 크면 잘리지 않게 글자 크기를 줄임 */
function fitText(root){
  $$('[data-fit]', root).forEach(el=>{ if(el.dataset.fs0===undefined) el.dataset.fs0=el.style.fontSize||''; el.style.fontSize=el.dataset.fs0;
    let fs=parseFloat(getComputedStyle(el).fontSize)||12; const min=fs*.5;
    while(el.scrollWidth>el.clientWidth+1 && fs>min){ fs-=.5; el.style.fontSize=fs+'px'; } });
}
const fitSoon = root => { requestAnimationFrame(()=>fitText(root)); try { document.fonts.ready.then(()=>fitText(root)); } catch(e){} };
function applyImgs(root){ fitSoon(root);
  $$('[data-img]', root).forEach(el=>{ const k=el.dataset.img, src=safeSrc(el.dataset.src)||(WARD_IMGS.has(k)&&safeSrc(pageImgs[k]))||IMG(k);
    el.classList.toggle('has-img', !!src); el.style.backgroundImage = src?`url("${src}")`:(el.dataset.pat||''); el.style.backgroundSize = src?'':(el.dataset.pats||''); });
}

/* ----- 고아별 꾸미기 (등록자 B · 관리자 자기 고아) -----
   data.style = { look{색 · 무늬 · 글꼴}, images{요소 이미지}, layout{pos{요소:{x,y,r}}, stickers[]}, tape{cas{…}, font, lc} }
   data.link = { look:true, … } 이면 그 부분은 등록자의 다른 고아와 함께 씀(owners.data.shared) */
const STYLE_GROUPS = [['form','Record form — pages, tabs, prints'],['look','Look — colours, pattern, type'],['images','Element images'],['layout','Arrangement & stickers'],['tape','Cassettes & tapes'],['peek','Folder peek (hover)']];
const WARD_IMGS = new Set(IMGS.filter(x=>['wards','file','tapes'].includes(x[1]) && x[0]!=='album').map(x=>x[0]));
const ownerData = o => OWNERS[o||'admin']?.data || {};
function effStyle(p){
  if(p?._preview) return p._preview;
  const s=p?.data?.style||{}, ln=p?.data?.link||{}, sh=ownerData(p?.owner).shared||{}, out={};
  for(const [g] of STYLE_GROUPS) out[g] = clone((ln[g] && sh[g]) ? sh[g] : (s[g]||{}));
  return out;
}
const lookOf = p => effStyle(p).look||{};
const fcolor = (p,i=0) => safeColor(lookOf(p).folder) || safeColor(p?.data?.folderColor) || FOLDER_COLORS[i % FOLDER_COLORS.length];
const icolor = p => safeColor(lookOf(p).index) || safeColor(p?.data?.indexColor) || '#D5DADF';
/* 폴더 무늬: CSS로 그린 무늬 또는 올린 타일 이미지 */
const PATTERNS = [['none','none'],['lines','lines'],['grid','grid'],['dots','dots'],['stripes','stripes'],['check','check'],['cross','cross-hatch'],['image','own tile']];
/* 체크 선: 선마다 색 c · 진하기 a(%) · 두께 w · 간격 g(px) · 방향 d(°). 최대 4개. 예전 값(patColor/patColor2/patWidth)은 선 2개로 읽음 */
const PAT_LINES_MAX = 4;
const patLines = l => { if(Array.isArray(l.patLines) && l.patLines.length) return l.patLines.slice(0,PAT_LINES_MAX);
  const s=num(l.patSize,24,6,160), w=Math.max(1,Math.round(s*num(l.patWidth,40,5,95)/100)), a=num(l.patAlpha,18,0,100);
  return [{c:l.patColor||'#000000',a,w,g:Math.max(0,s-w),d:0},{c:l.patColor2||l.patColor||'#000000',a,w,g:Math.max(0,s-w),d:90}]; };
/* 무늬는 SVG로 그림(기울기 · 선마다 다른 설정이 되도록). 크기가 없는 SVG라 폴더 전체를 덮고 이음새가 없음 */
function patternBG(look, z=n=>n+'px'){
  const t=look.pattern||'none'; if(t==='none') return null;
  if(t==='image'){ const u=safeSrc(look.patImg), S2=z(num(look.patSize,24,6,160)); return u?{img:`url("${u}")`, size:`${S2} ${S2}`}:null; }
  const a=num(look.patAlpha,18,0,100)/100, s=num(look.patSize,24,6,160), tilt=num(look.patTilt,0,-90,90), S1=Math.max(1,s/12);
  const col = c => safeColor(c)||'#000000', c1=col(look.patColor);
  let id=0; const defs=[], fills=[];
  const pat = (w,h,rot,inner) => { const k='p'+(id++); defs.push(`<pattern id="${k}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})">${inner}</pattern>`); fills.push(`<rect width="100%" height="100%" fill="url(#${k})"/>`); };
  const bar = (w,h,c,al,y=0) => `<rect y="${y}" width="${w}" height="${h}" fill="${c}" fill-opacity="${al}"/>`;
  if(t==='lines') pat(s,s,tilt,bar(s,S1,c1,a));
  else if(t==='grid'){ pat(s,s,tilt,bar(s,S1,c1,a)); pat(s,s,tilt+90,bar(s,S1,c1,a)); }
  else if(t==='dots'){ const r=Math.max(1.2,s/8); pat(s,s,tilt,`<circle cx="${s/2}" cy="${s/2}" r="${r}" fill="${c1}" fill-opacity="${a}"/>`); }
  else if(t==='stripes') pat(s,s,tilt+45,bar(s,s/3,c1,a));
  else if(t==='cross'){ pat(s/2,s/2,tilt+45,bar(s/2,S1,c1,a)); pat(s/2,s/2,tilt-45,bar(s/2,S1,c1,a)); }
  else if(t==='check'){ const k=s/24; patLines(look).forEach(ln=>{ const w=Math.max(.5,num(ln.w,6,0,400)*k), g=Math.max(0,num(ln.g,18,0,800)*k), P=Math.max(1,w+g), o=((num(ln.o,0,-800,800)*k)%P+P)%P, al=num(ln.a,18,0,100)/100, c=col(ln.c); pat(P,P,tilt+num(ln.d,0,-180,180),bar(P,w,c,al,o)+(o+w>P?bar(P,o+w-P,c,al,0):'')); }); }
  else return null;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg"><defs>${defs.join('')}</defs>${fills.join('')}</svg>`;
  return {img:`url("data:image/svg+xml,${encodeURIComponent(svg)}")`, size:'auto'};
}
/* 무늬는 data-pat(그림) · data-pats(크기)로 넣고, 요소 이미지가 있으면 이미지가 이김(applyImgs) */
const patAttr = (look,z) => { const b=patternBG(look,z); return b?` data-pat="${esc(b.img)}" data-pats="${esc(b.size)}"`:''; };
/* 고아 화면 감싸개에 넣는 변수: 용지색 · 글꼴 · 도장색 · 손글씨 잉크 */
function lookVars(look){
  const v=[]; const c=(k,n)=>{ const x=safeColor(look[k]); if(x) v.push(`${n}:${x}`); }; const f=(k,role)=>{ if(look[k] && look[k] in FONTS){ v.push(`--${role}:${fontStack(look[k],role)}`); } };
  c('paper','--paper'); c('attach','--att'); c('card','--card'); c('under1','--und1'); c('under2','--und2'); c('accent','--accent'); c('ink','--hink'); c('label','--lbl'); c('tag','--tag'); c('stamp2','--stamp2');
  f('fType','f-type'); f('fHand','f-hand'); f('fNarrow','f-narrow'); f('fForm','f-form');
  return v.join(';');
}
function noteFonts(st){ const add=f=>{ if(f && f in FONTS && FONTS[f]!==null) wardFonts.add(f); }; const l=st.look||{}; ['fType','fHand','fNarrow','fForm'].forEach(k=>add(l[k])); Object.values(l.fe||{}).forEach(m=>Object.values(m||{}).forEach(add)); const t=st.tape||{}; add(t.font); add(t.cas?.font); }

/* 요소별 글꼴: 요소 안에서만 글꼴 변수(--f-type 등)를 바꿔 씀. 요소 밖에서 물려받은 글꼴이면 그 변수를 요소에 다시 지정 */
const FE_ROLES = ['f-type','f-hand','f-narrow','f-form','f-mono'];
const feVars = (es, key) => { const m=es?.look?.fe?.[key]; if(!m) return ''; return FE_ROLES.filter(r=>m[r] && m[r] in FONTS).map(r=>`--${r}:${fontStack(m[r],r)}`).join(';'); };
const firstFam = v => String(v||'').split(',')[0].replace(/['"]/g,'').trim();
function applyFE(root, es){ const fe=es?.look?.fe; if(!fe) return;
  for(const key of Object.keys(fe)){ const css=feVars(es,key); if(!css) continue;
    $$(`[data-img="${key}"]`,root).forEach(el=>{
      if(!el.style.fontFamily && el.parentElement){ const pc=getComputedStyle(el.parentElement), f=firstFam(pc.fontFamily), r=FE_ROLES.find(r=>firstFam(pc.getPropertyValue('--'+r))===f); if(r) el.style.fontFamily=`var(--${r})`; }
      css.split(';').forEach(d=>{ const i=d.indexOf(':'); el.style.setProperty(d.slice(0,i), d.slice(i+1)); }); }); } }

/* ================= 6) 공통 틀 ================= */
const sealSVG = id => `<svg class="deco" viewBox="0 0 60 60" role="img" aria-label="Domus Orphanage seal"><defs><path id="${id}" d="M30,30 m-21,0 a21,21 0 1,1 42,0 a21,21 0 1,1 -42,0"></path></defs><circle cx="30" cy="30" r="28.5" fill="none" stroke="currentColor" stroke-width="1"></circle><circle cx="30" cy="30" r="15" fill="none" stroke="currentColor" stroke-width="0.8"></circle><text font-family="IBM Plex Mono, monospace" font-size="4.8" letter-spacing="0.7" fill="currentColor"><textPath href="#${id}">DOMUS ORPHANAGE · DOL TOWN · RCS ·</textPath></text><text x="30" y="35.5" text-anchor="middle" font-family="Archivo Narrow, sans-serif" font-weight="700" font-size="15" fill="currentColor">D</text></svg>`;
/* 헤더는 모든 페이지에서 같은 줄 구성 · 같은 위치. 네 번째 줄만 페이지에 따라 메뉴(nav) 또는 COPY */
function header(nav){
  const lang = `<span class="lang" role="group" aria-label="Content language">${['en','ko'].map(l=>`<button type="button" data-lang="${l}" aria-pressed="${l===LANG}">${l===LANG?`[${l}]`:l}</button>`).join('')}</span>`;
  const items = nav ? [['wards','#wards'],['notices','#notices'],['script','#script','scripts']].filter(([k])=>k!=='script'||!auth||canScripts()).map(([k,h,t=k])=>k===nav?`<a href="${h}" class="on">[${t}]</a>`:`<a href="${h}">${t}</a>`).join('') : '';
  const n = nav ? `<nav class="nav" aria-label="Primary">${items}${lang}</nav>`
    : `<span class="mute mt6">COPY</span><span class="mt6">${txt('terminal')}</span><span></span><span class="mt6">${lang}</span>`;
  return `<div class="gl-v"></div><div class="gl-h"></div><div class="screw"></div>
<header class="hd"><a class="hd-home" href="#" aria-label="Domus Orphanage — back to the gate"></a>
<div class="hd-l"><span class="seal" data-img="seal">${sealSVG('sealRing')}</span>
<div class="kv"><span>Telephone:</span><span>${txt('phone')}</span><span>Cable:</span><span>${txt('cable')}</span><span></span><span>${txt('town')}</span><span class="mt6">Guardian:</span><span class="mt6">${txt('guardian')}</span></div></div>
<div class="hd-r"><span class="mute">LAST MODIFIED</span><span>${lastMod()}</span><span class="mute">CLASSIFICATION</span><span>SECURED</span><span class="mute">ACCESS</span><span class="acc"><span data-acc>${accessLine()}</span>${auth?'<a href="#" data-act="logout">log out</a>':page==='access'?'':'<a href="#access" data-act="login">log in</a>'}</span>${n}</div></header>
<div class="mhd">${nav?`<div class="mhd-r1"><nav class="mhd-nv" aria-label="Primary">${items}</nav>${lang}</div>`:`<div class="mhd-r1"><span>${auth?'<a href="#" data-act="logout">log out</a>':page==='access'?'':'<a href="#access" data-act="login">log in</a>'}</span>${lang}</div>`}</div>`;
}
const footer = (l,r) => `<div class="ft-wrap"><div class="ft"><span>${l}</span><span>${r}</span></div></div>`;
const adminBar = () => isAdmin() ? `<div class="adm"><button class="mk" data-act="design">[page design — colour · type · size · images]</button></div>` : '';
function mount(pg, cls, html, imgs){
  page = pg; pageImgs = imgs || {};
  app.innerHTML = `<div class="frame ${cls}">${html}${adminBar()}</div>`;
  const f = app.firstElementChild; applyFrame(f, pg);
  alignCrease(f);
  $$('[data-act=logout]', f).forEach(a=>a.onclick=e=>{ e.preventDefault(); logout(); });
  $$('[data-act=login]', f).forEach(a=>a.onclick=e=>{ e.preventDefault(); toLogin(); });
  $$('[data-act=design]', f).forEach(a=>a.onclick=()=>openDesign());
  $$('[data-lang]', f).forEach(b=>b.onclick=()=>{ LANG=b.dataset.lang; try { localStorage.setItem('domus-lang',LANG); } catch(e){} route(true); });
  if(location.hash!==lastHash){ lastHash=location.hash; window.scrollTo(0,0); }
  return f;
}
/* 바탕 가로 접힌 선(.gl-h): 출입 화면 가운데 선(.g-rule) 높이에 맞춤. 다른 화면은 같은 창 크기에서 잰 높이를 씀 */
function alignCrease(f){ const g=f.querySelector('.gl-h'); if(!g) return; const k='domus-crease-'+innerWidth+'x'+innerHeight, r=f.querySelector('.g-rule');
  if(!r){ let t=null; try { t=localStorage.getItem(k); } catch(e){} if(t) g.style.top=t+'px'; return; }
  const m=()=>{ if(!r.isConnected) return; const t=Math.round(parseFloat(getComputedStyle(g).top)+r.getBoundingClientRect().top-g.getBoundingClientRect().top); if(t>0){ g.style.top=t+'px'; try { localStorage.setItem(k,t); } catch(e){} } };
  requestAnimationFrame(m); document.fonts?.ready.then(m); }
addEventListener('resize', ()=>{ const f=app.firstElementChild; if(f) alignCrease(f); });
function refreshFrame(){ const f=app.firstElementChild; if(f) applyFrame(f, page); }

/* ================= 7) 화면 ================= */
const pages = {};
let loadTimer = null;

/* ----- 01 게이트 (시안 E04) ----- */
pages.gate = () => {
  const go = auth ? `<button type="button" class="lnk" data-go>continue</button>` : `<button type="button" class="lnk" data-guest>enter as guest</button>`;
  const f = mount('gate','gate', `${header()}<div class="gbox e4">
    <h1 class="g-title">${txt('gate-title')}</h1>
    <span class="mute g-sub">${txt('gate-sub')}</span>
    <div class="g-rule" aria-hidden="true"></div>
    <div class="g-row"><a class="lnk" href="#access" data-access style="text-decoration:underline;text-underline-offset:3px">access</a><span class="mute" aria-hidden="true">/</span>${go}</div></div>
    ${footer(txt('gate-ft'), txt('gate-ft2'))}`);
  $('[data-access]',f).onclick=e=>{ e.preventDefault(); try { sessionStorage.setItem('domus-return',''); } catch(x){} location.hash='#access'; };
  $('[data-go]',f)?.addEventListener('click', ()=>showLoading());
  $('[data-guest]',f)?.addEventListener('click', ()=>{ entered=true; saveAuth(); showLoading(); });
};

/* ----- 01-1 로그인 (access를 누르면 나오는 화면 = 예전 게이트) ----- */
pages.access = () => {
  const back = peekReturn() || '#';
  const roles = `<div class="roles"><div class="row"><span>admin</span><span>records · design</span></div><div class="row"><span>guest</span><span>read only</span></div></div>`;
  const box = auth
    ? `<div class="row"><span>ward records</span><span>signed in</span></div>
       <div class="row" style="border-bottom:1px solid var(--line);padding-bottom:6px"><span>admin</span><span class="mute">${TT(myWards().length===1?'{n} ward':'{n} wards',{n:myWards().length})}</span></div>
       ${roles}<div class="gfoot"><button type="button" data-go>continue ↵</button><span style="display:flex;gap:16px"><a href="#" class="mute" data-act="logout">log out</a><a href="${esc(back)}" class="mute" data-back>← back</a></span></div>`
    : `<div class="row"><span>ward records</span><span>sign in</span></div>
       <form class="gform" id="gform"><label for="pw" class="vh">Password</label><input id="pw" type="password" placeholder="password" autocomplete="current-password"><button aria-label="Sign in">↵</button></form>
       <div class="err" id="gerr" role="alert"></div>${roles}
       <div class="gfoot"><button type="button" data-guest>enter as guest ↵</button><a href="${esc(back)}" class="mute" data-back>← back</a></div>`;
  const f = mount('access','gate', `${header()}<div class="gbox">${box}</div>${footer(txt('address'), txt('gate-ref'))}`);
  /* 다른 페이지에서 왔으면 그 페이지로 바로, 게이트에서 왔으면 로딩을 거쳐 목록으로 */
  const done = () => { const r=takeReturn(); if(r) location.hash=r; else showLoading(); };
  $('[data-back]',f).onclick=e=>{ e.preventDefault(); const r=takeReturn(); location.hash=r||'#'; };
  $('[data-go]',f)?.addEventListener('click', done);
  /* 게스트: 로그인 전용 화면(script·Q&A·콘솔)에서 왔으면 거기로 돌아가지 않고 목록으로 */
  const guest = () => { entered=true; saveAuth(); const r=takeReturn(); if(r && !/^#(script|qa|write)\b/.test(r)) location.hash=r; else showLoading(); };
  /* 비밀번호 칸에 글자가 있으면 손님 버튼은 흐리게, 눌러도 로그인으로 처리 */
  const pwIn=$('#pw',f), gb=$('[data-guest]',f);
  pwIn?.addEventListener('input', ()=>{ if(gb){ gb.style.opacity=pwIn.value?'.35':''; gb.title=pwIn.value?'비밀번호를 지우면 손님으로 입장':''; } });
  gb?.addEventListener('click', ()=>{ if(pwIn?.value) $('#gform',f).requestSubmit(); else guest(); });
  pwIn?.focus();
  $('#gform',f)?.addEventListener('submit', async e=>{ e.preventDefault(); const pw=$('#pw').value; if(!pw){ guest(); return; } const er=$('#gerr'); er.textContent='checking…';
    try { const r=await api.login(pw); if(!r){ er.textContent='access denied — check the password'; return; }
      auth={role:r.role, id:r.id, pw}; entered=true; saveAuth(); OWNERS=await api.owners(); done();
    } catch(err){ er.textContent=err.message; } });
};

/* ----- 02 로딩 (2초 안: 1.4초 진행 + 0.3초 멈춤) ----- */
/* 페이지 디자인에서 로딩 탭을 보는 동안에는 다음 화면으로 넘어가지 않음 */
let loadHold = false;
function showLoading(){
  clearInterval(loadTimer); clearTimeout(loadTimer);
  const steps=[['mount archive volume',10],['verify terminal',30],['index ward folders',55],['decrypt sealed notes',80],['check out last file',98]];
  const f = mount('loading','gate', `${header()}<div class="gbox">
    <div class="row" role="status" aria-live="polite"><span>loading records</span><span style="font-variant-numeric:tabular-nums" id="lp">000%</span></div>
    <div class="bar" aria-hidden="true"><i id="lb" style="width:0"></i></div>
    <div class="roles" id="ll"></div><div style="min-height:28px;margin-top:10px" id="ld"></div></div>
    ${footer(txt('loading-ft'), '<span id="lf">'+TT('file {n}/{total}',{n:'000',total:'999'})+'</span>')}`);
  let p=0; const draw=()=>{ $('#lp',f).textContent=pad(p,3)+'%'; $('#lb',f).style.width=p+'%';
    $('#ll',f).innerHTML=steps.map(([l,at])=>`<div class="row" style="color:${p>=at-20?'var(--ink)':'var(--faint)'}"><span>${l}</span><span>${p>=at?'ok':p>=at-20?'...':''}</span></div>`).join('');
    $('#lf',f).innerHTML=TT('file {n}/{total}',{n:pad(Math.min(999,Math.round(p*7.14)),3),total:'999'}); };
  draw();
  const t0=performance.now();
  loadTimer=setInterval(()=>{ p=Math.min(100,Math.round((performance.now()-t0)/14)); draw(); if(p>=100){ clearInterval(loadTimer); $('#ld',f).innerHTML='<a href="#wards">open index ↵</a>'; loadTimer=setTimeout(()=>{ if(page==='loading' && !loadHold) location.hash='#wards'; },300); } },14);
}

/* ----- 03 파일 목록 ----- */
pages.wards = async () => {
  const list = ordered(); let view='folders'; try { view=localStorage.getItem('domus-view')||'folders'; } catch(e){}
  const N = list.length; /* 등록된 고아 폴더만 보임 (VACANT 없음) */
  list.forEach(p=>noteFonts(effStyle(p))); loadFonts();
  const acts = isAdmin() ? '<button class="mk" data-act="accounts">[manage wards]</button>' : auth ? '<button class="mk" data-act="mine">[my wards]</button>' : '<button class="mk" data-act="register">[register a ward]</button>';
  const f = mount('wards','', `${header('wards')}<main class="mainw">
    <div class="crumb"><span><a href="#">← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">\\\\DOMUS\\RECORDS\\WARDS\\<span id="dpath">${TT('DRAWER-{d}',{d:'A'})}</span>\\</span></span>
      <span style="display:flex;align-items:baseline;gap:18px">${acts}
      <span class="view" role="group" aria-label="View"><span>view:</span><button type="button" data-v="folders">folders</button><button type="button" data-v="album">album</button></span></span></div>
    <div id="wv"></div></main>${footer(`<span id="dft">${wardsFt(0,1,list.length)}</span>`, txt('wards-addr'))}`);
  $('[data-act=accounts]',f)?.addEventListener('click', ()=>openManage());
  $('[data-act=mine]',f)?.addEventListener('click', ()=>openMine());
  $('[data-act=register]',f)?.addEventListener('click', ()=>openRegister());
  const draw = () => { $$('.view button',f).forEach(b=>{ const on=b.dataset.v===view; b.setAttribute('aria-pressed',on); b.textContent=on?`[${b.dataset.v}]`:b.dataset.v; });
    cleanups.forEach(c=>c()); cleanups=[];
    if(!list.length) $('#wv',f).innerHTML='<p class="hint" style="margin-top:80px;text-align:center">the drawer is empty.</p>'; else if(view==='album') drawAlbum($('#wv',f), list); else drawStack($('#wv',f), list, (d,nd)=>{ $('#dpath',f).innerHTML=TT('DRAWER-{d}',{d:drawerL(d)}); $('#dft',f).innerHTML=wardsFt(d,nd,list.length); });
    applyImgs(f); };
  $$('.view button',f).forEach(b=>b.onclick=()=>{ view=b.dataset.v; try { localStorage.setItem('domus-view',view); } catch(e){} draw(); });
  draw();
};
/* 파일 목록 폴더 한 장 (탭 · 몸체 · 빼꼼 내용물) */
const FD_TABS=['2%','33%','64%','18%','49%','6%'];
function folderInner(p, i, es=p?effStyle(p):{}){
  const c=p?fcolor(p,i):FOLDER_COLORS[i%6], no=pad(i+1,3), wi=es.images||{}, ds=k=>wi[k]&&safeSrc(wi[k])?` data-src="${esc(safeSrc(wi[k]))}"`:'';
  return `<div class="fd-tab" data-img="folder-tab"${ds('folder-tab')} data-tint style="left:min(${FD_TABS[i%6]}, calc(100% - max(180px, 36%)));background-color:${c};${feVars(es,'rec-folder-tab')}"><span class="fd-lbl"><span data-fit style="min-width:0;white-space:nowrap">${esc(p?nameOf(p).toUpperCase():'VACANT')}</span><small>${no}</small></span></div><div class="fd-back" data-img="folder"${ds('folder')}${p?patAttr(es.look||{}):''} data-tint style="background-color:${c}"></div>${p?peekHTML(p,es,i):''}<div class="fd-body" data-img="folder-front"${ds('folder-front')}${p?patAttr(es.look||{}):''} data-tint style="background-color:${c}"></div>`;
}
/* 마우스를 올리면 폴더 안에서 빼꼼 나오는 것: 고아마다 최대 3개 (style.peek.items). 여러 개면 부채꼴로 */
const PEEK_KINDS = [['photo','Registered image'],['deco','Decoration (sticker)'],['deco2','Decoration 2'],['deco3','Decoration 3'],['doc','Record sheet'],['cassette','Cassette'],['upload','Extra upload'],['upload2','Extra upload 2'],['upload3','Extra upload 3']];
const PEEK_MAX = 3, PEEK_ROOM = 130;
/* 빼꼼 배치 시안 1~5 (찹이 고름). [가로 위치 %, 올라오는 높이 px, 기울기 deg] — 고른 순서대로 1·2·3번째 물건 */
const PEEK_POS = {
  1:{1:[[38,-138,-5]], 2:[[34,-148,-6],[46,-108,5]], 3:[[30,-150,-6],[42,-112,5],[78,-100,9]]},      /* 둘은 겹치고 하나는 오른쪽에 따로 */
  2:{1:[[64,-138,5]], 2:[[58,-150,3],[70,-104,10]], 3:[[24,-110,-8],[64,-152,3],[76,-104,10]]},     /* 하나는 왼쪽에 따로, 둘은 겹침 */
  3:{1:[[50,-156,-2]], 2:[[50,-160,-2],[38,-90,-12]], 3:[[50,-160,-2],[37,-92,-12],[63,-86,11]]},    /* 큰 것 하나 뒤에 높이, 작은 둘이 발치에 */
  4:{1:[[48,-112,-36]], 2:[[44,-118,-38],[58,-150,6]], 3:[[44,-118,-38],[56,-150,6],[64,-96,-4]]},  /* 하나는 거의 눕고, 둘이 그 위를 가로지름 */
  5:{1:[[24,-128,-15]], 2:[[56,-140,4],[22,-126,-15]], 3:[[60,-146,4],[50,-108,-6],[22,-128,-15]]}   /* 둘은 겹치고, 하나는 멀리서 크게 기울어 튀어나옴 */
};
const PEEK_NAMES = {1:'둘 겹침 + 오른쪽 하나',2:'왼쪽 하나 + 둘 겹침',3:'뒤에 하나 높이',4:'하나 눕힘',5:'하나 튀어나옴'};
const peekPos = es => PEEK_POS[es.peek?.pos] ? String(es.peek.pos) : '1';
/* 물건 폭(폴더 폭 대비 %) — 이름 탭을 피할 때 씀 */
const PEEK_W = {doc:40, photo:20, cassette:28, deco:16, deco2:16, deco3:16, upload:30, upload2:30, upload3:30};
const PEEK_IMG = {upload:'img', upload2:'img2', upload3:'img3'};
const PEEK_DECO = {deco:0, deco2:1, deco3:2};
const peekItems = es => { const it=es.peek?.items; return (Array.isArray(it)?it:['doc']).filter(k=>PEEK_KINDS.some(x=>x[0]===k)).slice(0,PEEK_MAX); };
function peekOne(k, p, es){
  const d=p.data, l=es.look||{}, wi=es.images||{}, ds=x=>wi[x]&&safeSrc(wi[x])?` data-src="${esc(safeSrc(wi[x]))}"`:'';
  if(k==='photo'){ const src=safeSrc(d.images?.[0]?.src)||safeSrc(d.thumb);
    return `<span class="pk-photo" data-img="rec-print"${ds('rec-print')}>${src?`<img src="${esc(src)}" alt="">`:'<i></i>'}</span>`; }
  if(k==='doc') return `<span class="pk-doc deco-all" data-img="rec-sheet"${ds('rec-sheet')} style="background-color:${safeColor(l.paper)||'#F4F4F1'}"><b>DOMUS ORPHANAGE</b><em>WARD CARE RECORD</em><i></i><i></i><i></i><i></i><small>${esc(nameOf(p))} · ${esc(d.caseNo||'')}</small></span>`;
  if(PEEK_DECO[k]!==undefined){ const n=PEEK_DECO[k], list=stickers(es), pick=es.peek?.decoSel?.[n], st=pick==='tag'?null:list[pick!==''&&pick!=null&&Number.isInteger(+pick)?+pick:n];
    if(st && st.kind==='frame'){ const P=frameKey(st.P), [W0,H0]=FRAME_SZ[P], k=Math.min(150/W0,150/H0); return `<span class="pk-stk" style="position:relative;width:${W0*k}px;height:${H0*k}px">${frameHTML(P, safeSrc(st.src), n=>(n*k)+'px')}</span>`; }
    if(st && safeSrc(st.src)) return `<img class="pk-stk${st.kind==='idcard'?' pk-id':''}" src="${esc(safeSrc(st.src))}" alt="" draggable="false"${st.flip?' style="transform:scaleX(-1)"':''}>`;
    if(st && DECO[st.kind]){ const dd=DECO[st.kind]; return `<span class="pk-stk" style="width:${Math.min(130,num(st.w,dd[2],6,900))}px;aspect-ratio:${dd[1]}${st.flip?';transform:scaleX(-1)':''}">${st.kind==='clip'?clipSVG:dd[3]}</span>`; }
    if(k!=='deco' && pick!=='tag') return '';
    return `<span class="pk-tag" data-img="rec-tag"${ds('rec-tag')} style="background-color:${safeColor(l.tag)||'#E8E8E5'}"><i class="deco"></i><b class="deco">${esc(d.caseNo||'')}</b></span>`; }
  if(k==='cassette') return cassetteLink(p, n=>(n*.6).toFixed(1)+'px', 'position:relative', es).replace(/^<a class="obj" href="[^"]*"/,'<span class="pk-cas"').replace(/ aria-label="[^"]*"/,'').replace(/<\/a>\s*$/,'</span>');
  if(PEEK_IMG[k]){ const src=safeSrc(es.peek?.[PEEK_IMG[k]]); return src?`<img class="pk-up" src="${esc(src)}" alt="" draggable="false">`:''; }
  return '';
}
function peekHTML(p, es, fi=0){
  const ks=peekItems(es).map(k=>[k,peekOne(k,p,es)]).filter(x=>x[1]); if(!ks.length) return '';
  const pos=peekPos(es), base=PEEK_POS[pos][ks.length];
  /* 랜덤함: 고아마다 정해진 씨앗(seed)으로 위치 · 높이 · 기울기를 조금씩 흔듦. '다시 섞기'를 누르면 씨앗이 바뀜 */
  let seed=(es.peek?.seed ?? [...String(p.id)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0, 7))>>>0;
  const rnd=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296*2-1; };
  const it=ks.map(([k],j)=>({k, w:PEEK_W[k]||24, x:base[j][0]+rnd()*5, y:Math.round(base[j][1]+rnd()*14), r:Math.round((base[j][2]+rnd()*5)*10)/10}));
  /* 이름 탭 피하기: 폴더마다 탭 자리가 달라서, 좌우로 밀거나 · 간격을 좁히거나 · 뒤집어 보고(1 · 2번은 뒤집지 않음) 탭을 가장 덜 가리는 배치를 고름 */
  const tL=parseFloat(FD_TABS[fi%6]), tR=tL+36;
  let best=null;
  const cx=it.reduce((a,o)=>a+o.x,0)/it.length;
  for(const m of (pos==='1'||pos==='2')?[false]:[false,true]) for(const sp of [1,.8,.62]) for(const sh of [0,-6,6,-12,12,-18,18,-24,24,-30,30]){
    const xs=it.map(o=>{ const x0=m?100-o.x:o.x, c0=m?100-cx:cx; return Math.min(100-o.w/2-1, Math.max(o.w/2+1, c0+(x0-c0)*sp+sh)); });
    const cover=it.reduce((a,o,q)=>a+Math.max(0, Math.min(xs[q]+o.w/2,tR)-Math.max(xs[q]-o.w/2,tL)),0);
    const cost=Math.max(0,cover-4)*10+Math.abs(sh)*.6+(m?4:0)+(1-sp)*60;
    if(!best||cost<best.cost) best={cost,xs,m};
  }
  return `<span class="pk-wrap" aria-hidden="true">${ks.map(([k,h],q)=>{ const o=it[q], x=Math.round(best.xs[q]), r=best.m?-o.r:o.r; return `<span class="pk pk-${k}-w" style="--x:${x}%;--y:${o.y}px;--r:${r}deg;--i:${q};z-index:${200+o.y}">${h}</span>`; }).join('')}</span>`;
}
/* 서랍: 한 서랍에 DRAWER_SIZE개. 서랍 끝에서 더 스크롤하면 서랍을 닫고 다음 서랍을 엶 (클릭 없음) */
const DRAWER_SIZE = 12;
let drawerNo = (()=>{ try { return +sessionStorage.getItem('domus-drawer')||0; } catch(e){ return 0; } })();
const drawerL = d => String.fromCharCode(65 + d);
const wardsFt = (d,nd,n) => (nd>1?TT('drawer {d} of {last}',{d:drawerL(d),last:drawerL(nd-1)}):TT('drawer {d}',{d:drawerL(d)}))+' · '+TT(n===1?'{n} file':'{n} files',{n});
function drawStack(box, list, onDrawer){
  const STEP=52, PAD=26+PEEK_ROOM, ND=Math.max(1, Math.ceil(list.length/DRAWER_SIZE));
  drawerNo=Math.min(Math.max(0,drawerNo), ND-1);
  box.innerHTML = `<div class="stackw"><div class="stack" role="list" aria-label="Ward folders"></div></div><p class="hint" id="hint"></p>`;
  const st=$('.stack',box), hint=$('#hint',box);
  let fds=[], sub=[], pos=0, target=0, raf=null, hover=-1, drag=null, wasDrag=false, snapT, over=0, overT, busy=false;
  let spread=1, shift=0, alpha=1, anim=null;
  /* 마우스를 올린 폴더: 용수철처럼 살짝 넘치며 올라오고, 앞쪽 폴더들은 조금 밀려 내려감 */
  let hv=[], hvv=[], hraf=null;
  const hstep = () => { let moving=false; fds.forEach((el,i)=>{ const t=i===hover?1:0; hvv[i]=((hvv[i]||0)+(t-(hv[i]||0))*.16)*.74; hv[i]=(hv[i]||0)+hvv[i]; if(Math.abs(hvv[i])>.001||Math.abs(t-hv[i])>.001) moving=true; else hv[i]=t; });
    layout(); hraf = moving ? requestAnimationFrame(hstep) : null; };
  const hkick = () => { if(!hraf) hraf=requestAnimationFrame(hstep); };
  const max = () => sub.length-1;
  const idle = () => {
    if(target>=max() && drawerNo<ND-1) return TT('drawer {d} · keep scrolling for drawer {next} ↓',{d:drawerL(drawerNo),next:drawerL(drawerNo+1)},1);
    if(target<=0 && drawerNo>0) return TT('↑ scroll up for drawer {prev} · drawer {d}',{prev:drawerL(drawerNo-1),d:drawerL(drawerNo)},1);
    return ND>1 ? TT('drawer {d} of {last} · {n} folders · scroll',{d:drawerL(drawerNo),last:drawerL(ND-1),n:pad(sub.length,3)},1) : TT('drawer {d} · {n} folders · scroll',{d:drawerL(drawerNo),n:pad(sub.length,3)},1); };
  const setHint = () => { if(hover<0) hint.textContent=idle(); };
  const layout = () => { st.style.opacity=alpha; let push=0; const SX=st.clientWidth<480?10:30; fds.forEach((el,i)=>{ const sl=i-pos, t=Math.min(1,Math.max(0,-sl)), h=sl>-.5?(hv[i]||0):0, lift=-18*h+push, inset=Math.min(25,Math.max(0,5-Math.max(sl,0))*5);
    el.style.cssText=`left:${inset+SX}px;right:${inset+SX}px;transform:translateY(${shift+(sl>=0?PAD+sl*STEP*spread+lift:PAD-30*t+lift)}px) rotateX(${sl>=0?0:70*t}deg);opacity:${sl>=0?1:1-t};z-index:${sl>=0?100+Math.round(sl*10):1};pointer-events:${sl<-.5?'none':'auto'}`; push+=14*h; }); };
  const tick = () => { const d=target-pos; if(Math.abs(d)<.001){ pos=target; raf=null; layout(); setHint(); return; } pos+=d*.2; layout(); raf=requestAnimationFrame(tick); };
  const kick = () => { if(!raf) raf=requestAnimationFrame(tick); };
  /* 닫기 · 열기 모션: 폴더가 한데 모이며 가라앉았다가(닫힘) 다음 서랍에서 올라오며 펼쳐짐(열림) */
  const tween = (to, ms, done) => { cancelAnimationFrame(anim); const from={spread,shift,alpha}, t0=performance.now();
    const step = now => { const k=Math.min(1,(now-t0)/ms), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      spread=from.spread+(to.spread-from.spread)*e; shift=from.shift+(to.shift-from.shift)*e; alpha=from.alpha+(to.alpha-from.alpha)*e; layout();
      if(k<1) anim=requestAnimationFrame(step); else done&&done(); };
    anim=requestAnimationFrame(step); };
  const build = (d, atEnd) => {
    sub=list.slice(d*DRAWER_SIZE, d*DRAWER_SIZE+DRAWER_SIZE);
    st.innerHTML=sub.map((p,k)=>{ const i=d*DRAWER_SIZE+k, no=pad(i+1,3);
      return `<div class="fd" role="listitem"><a class="fd-a" href="#file/${esc(p.id)}" data-i="${k}" aria-label="Open folder ${no}, ${esc(nameOf(p))}">${folderInner(p,i)}</a></div>`; }).join('');
    applyImgs(st);
    fds=[...st.children]; hover=-1; hv=[]; hvv=[]; pos=target=atEnd?max():0;
    $$('a.fd-a',st).forEach(a=>{ const k=+a.dataset.i, p=sub[k];
      const on=()=>{ if(busy) return; hover=k; hint.textContent=TT('{id} · open file ↵',{id:p.data.caseNo||pad(d*DRAWER_SIZE+k+1,3)},1); hkick(); }, off=()=>{ if(hover===k){ hover=-1; setHint(); hkick(); } };
      a.addEventListener('mouseenter',on); a.addEventListener('mouseleave',off); a.addEventListener('focus',on); a.addEventListener('blur',off);
      a.addEventListener('click',e=>{ if(wasDrag||busy){ e.preventDefault(); wasDrag=false; } }); });
    onDrawer&&onDrawer(d, ND);
  };
  const go = dir => { const d=drawerNo+dir; if(busy||d<0||d>=ND) return; busy=true; over=0; hover=-1; layout();
    hint.textContent=`closing drawer ${drawerL(drawerNo)} …`;
    tween({spread:.1, shift:dir>0?70:-40, alpha:0}, 340, ()=>{
      drawerNo=d; try { sessionStorage.setItem('domus-drawer', d); } catch(e){}
      spread=.1; shift=dir>0?-50:60; alpha=0; build(d, dir<0); layout();
      hint.textContent=`drawer ${drawerL(d)}`;
      tween({spread:1, shift:0, alpha:1}, 460, ()=>{ busy=false; layout(); setHint(); }); }); };
  const onWheel = e => { e.preventDefault(); if(busy) return;
    const atEnd = e.deltaY>0 && target>=max(), atTop = e.deltaY<0 && target<=0;
    if(atEnd || atTop){ if(((atEnd&&drawerNo<ND-1)||(atTop&&drawerNo>0)) && Math.abs(pos-target)<.05){ over+=Math.abs(e.deltaY); clearTimeout(overT); overT=setTimeout(()=>{ over=0; },420); if(over>360) go(atEnd?1:-1); } return; }
    over=0; target=Math.max(0,Math.min(max(),target+e.deltaY/110)); kick();
    clearTimeout(snapT); snapT=setTimeout(()=>{ target=Math.round(target); kick(); },140); };
  st.addEventListener('wheel', onWheel, {passive:false});
  st.addEventListener('pointerdown', e=>{ if(busy) return; drag={y:e.clientY, base:target, moved:false, ov:0}; });
  st.addEventListener('pointermove', e=>{ if(!drag) return; const dy=drag.y-e.clientY; if(Math.abs(dy)>6) drag.moved=true; const raw=drag.base+dy/52; drag.ov=raw>max()?(raw-max())*52:raw<0?raw*52:0; target=Math.max(0,Math.min(max(),raw)); kick(); });
  const up = () => { if(!drag) return; wasDrag=drag.moved; const ov=drag.ov; drag=null; target=Math.round(target); kick(); if(ov>120) go(1); else if(ov<-120) go(-1); };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up); st.addEventListener('pointerleave', up);
  build(drawerNo, false); layout(); setHint();
  cleanups.push(()=>{ cancelAnimationFrame(raf); cancelAnimationFrame(anim); clearTimeout(snapT); clearTimeout(overT); });
}
/* 앨범: 한 장에 5 × 3 = 15장. 다음 장 = 오른쪽 아래 들린 모서리, 앞장 = 왼쪽 위 (파일 페이지 넘김과 같음) */
const ALB_PER = 15; let albPg = 0;
function drawAlbum(box, list, turned){
  const tilts=['-0.6deg','0.4deg','-0.2deg','0.7deg','-0.5deg','0.3deg','-0.8deg','0.5deg','-0.3deg','0.6deg','-0.4deg','0.2deg','-0.7deg','0.4deg','-0.2deg'];
  const last=Math.max(0,Math.ceil(list.length/ALB_PER)-1); albPg=Math.min(Math.max(0,albPg),last);
  const from=albPg*ALB_PER, slots=Math.min(ALB_PER,list.length-from); /* 등록된 고아만 (빈 칸 없음) */
  box.innerHTML = `<div class="albw"><div class="alb${turned?' pturn':''}" data-img="album"><div class="holes deco" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
    <div class="alb-h"><span>DOMUS ORPHANAGE — WARD PHOTOGRAPHS / DRAWER A</span><span class="mute">SHEET ${pad(albPg+1,2)}</span></div>
    <div class="alb-g" role="list" aria-label="Ward photographs">${Array.from({length:slots},(_,k)=>{ const i=from+k, p=list[i], no=pad(i+1,3), tilt=tilts[i%15], vac=!p&&i<list.length+5;
      if(p){ const src=safeSrc(p.data.thumb), af=safeSrc(effStyle(p).images?.['album-frame']); return `<div role="listitem" style="display:flex;flex-direction:column;gap:8px"><a class="ph" data-img="album-frame"${af?` data-src="${esc(af)}"`:''} href="#file/${esc(p.id)}" aria-label="Open file ${no}, ${esc(nameOf(p))}" style="transform:rotate(${tilt})">${src?`<img src="${esc(src)}" alt="">`:''}</a><span class="ph-n"><b>${esc(surname(nameOf(p)))}</b><span>${esc(p.data.caseNo||no)}</span></span></div>`; }
      return `<div role="listitem" style="display:flex;flex-direction:column;gap:8px"><div class="ph" data-img="album-frame" aria-hidden="true" style="transform:rotate(${tilt});opacity:${vac?1:.55}">${vac?`<svg viewBox="0 0 120 160" style="filter:blur(${i%2?2:5}px)"><circle cx="60" cy="64" r="24" fill="#2A1A16" fill-opacity="0.7"></circle><path d="M12 160c4-36 22-54 48-54s44 18 48 54z" fill="#2A1A16" fill-opacity="0.7"></path></svg>`:''}</div><span class="ph-n"><b>${vac?'vacant':''}</b><span>${no}</span></span></div>`; }).join('')}</div>
    <p style="margin:30px 0 0;font-size:9.5px;color:var(--muted);letter-spacing:.06em">PHOTOGRAPHS TAKEN ON ADMISSION. NOT TO BE REMOVED FROM THIS SHEET.</p>${albPg>0?`<button type="button" class="pcorner prev cbl" data-apg="-1" aria-label="Previous sheet" title="Previous sheet"></button><button type="button" class="pcorner prev" data-apg="-1" tabindex="-1" aria-hidden="true" title="Previous sheet"></button>`:''}${albPg<last?`<button type="button" class="pcorner next" data-apg="1" aria-label="Next sheet" title="Next sheet"></button><button type="button" class="pcorner next ctr" data-apg="1" tabindex="-1" aria-hidden="true" title="Next sheet"></button>`:''}</div></div>`;
  /* 누르면 모서리가 크게 들리며 넘어간 뒤 다음 장 (움직임 줄이기 설정이면 바로) */
  box.querySelectorAll('[data-apg]').forEach(b=>b.onclick=()=>{ const d=b.dataset.apg, alb=box.querySelector('.alb'); if(alb.dataset.turning) return;
    const go=()=>{ albPg+=+d; drawAlbum(box, list, true); box.querySelector(`[data-apg="${d}"]:not([tabindex])`)?.focus(); };
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
    alb.dataset.turning='1'; alb.classList.add('peel'); b.classList.add('peeling'); setTimeout(go, 300); });
}

/* ----- 04 파일 열람 ----- */
let recSec = 1, recId = '', curFile = null, imgPg = 0;
/* 꾸미기의 '배치' 탭이 열려 있으면 {id, sel}: 책상 위 물건을 끌어 옮김 */
let arrange = null, onArrange = null;
/* 옮길 수 있는 물건: [기본 left, top, 회전] (책상 좌표, 폭 1194) */
const MV = {attach:[44,118,-2.2], print2:[338,430,7], tag:[470,98,-7], card:[58,650,2.4], cassette:[430,730,-11], clip:[820,66,-3]};
const MV_NAMES = {attach:'Attachment sheet', print2:'Second print', tag:'Hanging tag', card:'Index card', cassette:'Cassette', clip:'Binder clip'};
const mvPos = (es,k) => { const q=es.layout?.pos?.[k]; const b=MV[k]; return q ? {x:num(q.x,b[0],-200,1300), y:num(q.y,b[1],-100,1050), r:num(q.r,b[2],-180,180)} : {x:b[0],y:b[1],r:b[2]}; };
/* 서류 앞 물건 · 장식의 앞뒤 순서 (꾸미기 → 레이어): 값이 클수록 앞. 물건은 layout.z, 장식은 s.z. 정하지 않으면 원래 순서 (물건 다음 장식, 올린 순서) */
const LAYER_OBJS = ['attach','print2','tag','card','cassette'];
const layerItems = (es, back) => { const Z=es.layout?.z||{};
  const ob = back ? [] : LAYER_OBJS.map((k,q)=>({k, z:num(Z[k],q+1,-9999,9999), o:q}));
  const st = stickers(es).map((s,i)=>({k:'stk:'+i, s, i, z:num(s.z,100+i,-9999,9999), o:50+i})).filter(x=>!!x.s.back===!!back);
  return [...ob, ...st].sort((a,b)=>a.z-b.z||a.o-b.o); };
const casScale = es => num(es?.tape?.cas?.scale,100,40,250)/100;
const mvStyle = (es,k,z) => { const q=mvPos(es,k); return `left:${z(q.x)};top:${z(q.y)};transform:rotate(${q.r}deg)`; };
const MAX_STICKERS = 16;
const stickers = es => (es.layout?.stickers||[]).slice(0,MAX_STICKERS).filter(s=>safeSrc(s.src)||DECO[s.kind]);
const DECO = {
  tape:['테이프 조각','64/20',90,'<span style="display:block;width:100%;height:100%;background:rgba(236,236,230,.74);box-shadow:0 0 1px rgba(0,0,0,.25)"></span>'],
  corner:['사진 모서리','1/1',30,'<span style="display:block;width:100%;height:100%;background:#161616;clip-path:polygon(0 0,100% 0,0 100%)"></span>'],
  staple:['스테이플','18/5',26,'<span style="display:block;width:100%;height:100%;border:2px solid #8E8E8A;border-bottom:none;box-sizing:border-box"></span>'],
  clip:['종이 클립','22/66',24,'']
};
/* 프레임 장식: 두 번째 사진 모양(P1~P12)을 장식으로. 크기(w)는 프레임 가로 폭 */
const FRAME_SZ = {P1:[196,236],P2:[200,246],P3:[252,197],P4:[300,108],P5:[78,300],P6:[196,244],P7:[306,98],P8:[262,202],P9:[184,240],P10:[140,140],P11:[212,252],P12:[76,98]};
const frameKey = P => FRAME_SZ[P] ? P : 'P1';
function frameHTML(P, src, z){ const im={src:src||'', cap:''}; return printHTML({form:{print:frameKey(P)}}, {images:[null,im,im,im,im]}, z, false, '', 'left:0;top:0').replace(' data-img="rec-print2"',''); }
function stickerHTML(s, i, z){
  if(s.kind==='frame'){ const P=frameKey(s.P), [W0,H0]=FRAME_SZ[P], k=num(s.w,W0,6,900)/W0, zz=n=>z(n*k);
    return `<span class="stk" data-stk="${i}" aria-hidden="true" style="position:absolute;display:block;left:${z(num(s.x,500,-200,1300))};top:${z(num(s.y,400,-100,1050))};width:${zz(W0)};height:${zz(H0)};transform:rotate(${num(s.r,0,-180,180)}deg);${s.flip?'scale:-1 1;':''}">${frameHTML(P, safeSrc(s.src), zz)}</span>`; }
  if(DECO[s.kind] && !safeSrc(s.src)){ const d=DECO[s.kind];
    return `<span class="stk" data-stk="${i}" aria-hidden="true" style="position:absolute;display:block;left:${z(num(s.x,500,-200,1300))};top:${z(num(s.y,400,-100,1050))};width:${z(num(s.w,d[2],6,900))};aspect-ratio:${d[1]};transform:rotate(${num(s.r,0,-180,180)}deg);${s.flip?'scale:-1 1;':''}">${s.kind==='clip'?clipSVG:d[3]}</span>`; }
  if(s.kind==='idcard') return `<img class="stk" data-stk="${i}" src="${esc(safeSrc(s.src))}" alt="" draggable="false" style="position:absolute;left:${z(num(s.x,500,-200,1300))};top:${z(num(s.y,400,-100,1050))};width:${z(num(s.w,200,40,900))};aspect-ratio:85.6/54;object-fit:cover;border-radius:${z(num(s.w,200,40,900)*.045)};box-shadow:${z(1)} ${z(2)} ${z(4)} rgba(0,0,0,.28);transform:rotate(${num(s.r,0,-180,180)}deg);${s.flip?'scale:-1 1;':''}">`;
  return `<img class="stk" data-stk="${i}" src="${esc(safeSrc(s.src))}" alt="" draggable="false" style="position:absolute;left:${z(num(s.x,500,-200,1300))};top:${z(num(s.y,400,-100,1050))};width:${z(num(s.w,120,10,900))};transform:rotate(${num(s.r,0,-180,180)}deg);${s.flip?'scale:-1 1;':''}">`; }
/* 수정 창이 열려 있으면 고치는 중인 내용(p._dpv)을 바로 보여 줌 */
const viewOf = p => ({...p, data:loc(p._dpv||p.data)});

pages.file = async id => {
  const p = await api.get(id); if(!p){ return notFound(); }
  if(recId!==id){ recId=id; recSec=1; if(arrange && arrange.id!==id) arrange=null; }
  curFile = p; drawFile(p);
};
function drawFile(p){
  const me=canEdit(p), v=viewOf(p), d=v.data;
  recSec=Math.max(0,Math.min(recSec, secList(d).length-1));
  const name=nameOf(p), es=effStyle(p);
  noteFonts(es); loadFonts();
  const f = mount('file','', `${header('wards')}<main class="mainw">
    <div class="crumb"><span><a href="#wards">← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">${TT(P_WARDS)}${esc(d.caseNo||'')}\\</span></span><span>${esc(fileName(name))} · ${TT('{n} sections',{n:pad(secList(d).length)})}</span></div>
    ${recDesk(v,me,es)}${recMob(v,me,es)}</main>`, es.images);
  applyFE(f, es);
  $$('[data-sec]',f).forEach(b=>b.onclick=()=>{ recSec=+b.dataset.sec; imgPg=0; drawFile(p); });
  $$('[data-ipg]',f).forEach(b=>b.onclick=()=>{ const dir=+b.dataset.ipg, d=viewOf(p).data, SL=secList(d), key=(SL[recSec]||[])[0], es=effStyle(viewOf(p));
    const last = key && pageLayout(es,key)==='IMG' ? Math.max(0,Math.ceil(secImgs(d,key).length/4)-1) : 0;
    if(dir>0 && imgPg<last) imgPg++; else if(dir<0 && imgPg>0) imgPg--;
    else { const k=recSec+dir; if(k<0||k>=SL.length) return; recSec=k; const nk=SL[k][0]; imgPg = dir<0 && pageLayout(es,nk)==='IMG' ? Math.max(0,Math.ceil(secImgs(d,nk).length/4)-1) : 0; }
    drawFile(p); requestAnimationFrame(()=>$$('article[data-img=rec-sheet]').forEach(a=>{ a.classList.remove('pturn'); void a.offsetWidth; a.classList.add('pturn'); })); });
  const arr = arrange && arrange.id===p.id && p._preview;
  if(!arr) $$('.obj',f).forEach(a=>{ const s=a.style.transform; a.addEventListener('mouseenter',()=>a.style.transform=s+' translateY(-10px)'); a.addEventListener('mouseleave',()=>a.style.transform=s); });
  if(!me) return;
  $$('[data-act=customise]',f).forEach(b=>b.onclick=()=>customise(p));
  $$('[data-act=edit-sec]',f).forEach(b=>b.onclick=()=>editRecord(p));
  $$('[data-act=pages]',f).forEach(b=>b.onclick=()=>editPages(p));
  $$('[data-act=replace-img]',f).forEach(b=>b.onclick=()=>quickImage(p,'replace'));
  $$('[data-act=print-img]',f).forEach(b=>b.onclick=()=>quickImage(p,'print'));
  if(arr) bindArrange(f, p);
}
/* 배치 모드: 물건과 스티커를 끌어서 옮김. 좌표는 책상 단위로 저장 */
function bindArrange(f, p){
  const stage=$('.lay-desk .stage',f); if(!stage) return;
  const st=p._preview; st.layout=st.layout||{}; const Lo=st.layout; Lo.pos=Lo.pos||{}; Lo.stickers=Lo.stickers||[];
  $$('[data-mv],[data-stk]',stage).forEach(el=>{
    const k=el.dataset.mv, si=el.dataset.stk, key=k||('stk:'+si);
    if(arrange.sel===key) el.classList.add('sel');
    el.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); },true);
    el.addEventListener('pointerdown',e=>{ if(e.button>0) return; e.preventDefault(); e.stopPropagation();
      const u=stage.getBoundingClientRect().width/1194;
      const cur = k ? mvPos(st,k) : Lo.stickers[+si]; if(!cur) return;
      const sx=e.clientX, sy=e.clientY, ox=+cur.x||0, oy=+cur.y||0;
      try { el.setPointerCapture(e.pointerId); } catch(x){}
      const mv=ev=>{ cur.x=Math.round(num(ox+(ev.clientX-sx)/u,0,-200,1300)); cur.y=Math.round(num(oy+(ev.clientY-sy)/u,0,-100,1050)); el.style.left=U(cur.x); el.style.top=U(cur.y); };
      const up=()=>{ el.removeEventListener('pointermove',mv); el.removeEventListener('pointerup',up); el.removeEventListener('pointercancel',up);
        if(k) Lo.pos[k]={x:cur.x,y:cur.y,r:cur.r}; arrange.sel=key; onArrange&&onArrange(); };
      el.addEventListener('pointermove',mv); el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up); });
  });
}
/* ---------- 서식: 기록지 레이아웃(L) · 인덱스 탭(T) · 낱장 사진(P) — 디자인 보드 04-L / 04-T / 04-P ----------
   고아마다 꾸미기 → 서식에서 고름(style.form = {pages:{키:'L1'…}, tabs:'T1', print:'P1'}). 고르지 않으면 관리자 기본값(S.design.form), 그것도 없으면 L1 · T1 · P1 */
const LAYOUTS = [['L1','줄만','항목과 값을 한 줄씩 (기본)'],['L2','사진 + 줄','증명사진 옆에 주요 항목, 아래에 나머지'],['L3','큰 사진 한 장','폭 가득 사진 한 장과 설명'],['L4','작은 사진 6장','번호 붙은 작은 사진 여섯 장'],
  ['L5','줄 친 글','줄 위에 이어 쓰는 기록, 아래에 서명'],['L6','날짜별 기록','날짜 · 내용 · 이니셜 칸'],['L7','체크 목록','두 묶음의 체크 항목'],['L8','글 + 옆 사진','글과 옆에 사진 한 장'],['L9','양식 칸','한 줄에 여러 칸인 공문서 양식']];
const TABSTYLES = [['T1','기본 얇은 팁','지금 모양'],['T2','다각형 팁','고르게 내려가는 탭, 모서리 깎임'],['T3','필름 팁','반투명 필름, 묶음별 세 가지 색'],['T4','세로 라벨링','좁은 탭, 이름을 세로로'],
  ['T5','번호만','작은 네모 탭, 펼친 페이지만 이름'],['T6','스티커 색인','투명 탭에 타자 친 종이 라벨'],['T7','반달 색인','종이 밖으로 나온 반달 모양 탭'],['T8','색상 묶음','세 묶음 색 + 묶음 이름']];
const PRINTS = {P1:['인화 사진 (세로)',176/196],P2:['즉석 사진 (정사각)',1],P3:['인화 사진 (가로)',4/3],P4:['파노라마',3],P5:['증명사진 띠 (4장)',1],P6:['물결 테두리 사진',4/5],
  P7:['필름 띠 (3장)',88/60],P8:['모서리 고정 사진',228/168],P9:['테이프 붙인 사진',3/4],P10:['슬라이드 마운트',86/64],P11:['엑스레이 필름',190/206],P12:['증명사진 (스테이플)',35/45]};
const formOf = es => es?.form || {};
const formDef = () => D().form || {};
const pageLayout = (es,key) => { const v=(formOf(es).pages||{})[key] ?? (formDef().pages||{})[key]; return LAYOUTS.some(x=>x[0]===v) ? v : (key==='image'?'IMG':'L1'); };
const tabStyle = es => { const v=formOf(es).tabs||formDef().tabs; return TABSTYLES.some(x=>x[0]===v)?v:'T1'; };
const printStyle = es => { const v=formOf(es).print||formDef().print; return PRINTS[v]?v:'P1'; };
/* 페이지 사진: IMAGE 페이지는 기록의 사진 목록, 다른 페이지는 그 페이지의 사진 */
const secImgs = (d,key) => key==='image' ? (d.images||[]) : (secData(d,key).imgs||[]);
const LAYOUT_IMGS = {L2:1, L3:1, L4:6, L8:1};
const tabGroup = (k,n) => k < Math.round(n*4/9) ? 0 : k < Math.round(n*7/9) ? 1 : 2;

/* 오른쪽 서류(섹션) 내용: 데스크톱은 z=U(배율), 모바일은 z=px */
const ri = r => r && r._i!=null ? ` data-ri="${r._i}"` : '';
function rowsHTML(rows, z, mob, keyW){
  const bars=`<span style="padding:${z(8)};display:flex;flex-direction:column;gap:${z(6)}"><span style="height:${z(13)};width:92%;background:#121212"></span><span style="height:${z(13)};width:70%;background:#121212"></span><span style="height:${z(13)};width:48%;background:#121212"></span></span>`;
  rows=(rows||[]).filter(r=>r.t!=='c');
  if(!rows.length) return '';
  return `<div style="border:${z(1.5)} solid #1C1C1C;border-bottom:none">${rows.map(r=> r.t==='h'
      ? `<div${ri(r)} style="background:#1C1C1C;color:#F4F4F1;font-size:${z(9)};font-weight:700;letter-spacing:.12em;padding:${z(4)} ${z(8)};border-bottom:${z(1)} solid #1C1C1C">${esc(r.k)}</div>`
      : `<div${ri(r)} style="display:grid;grid-template-columns:${mob?'108px':z(keyW||150)} minmax(0,1fr);border-bottom:${z(1)} solid #1C1C1C"><span style="padding:${z(7)} ${z(8)};border-right:${z(1)} solid #1C1C1C;font-size:${z(8.5)};letter-spacing:.06em;text-transform:uppercase">${esc(r.k)}</span>${r.t==='b'?bars:`<span style="padding:${z(5)} ${z(8)} ${z(6)};font-family:var(--f-type);font-size:${z(13.5)};line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere">${fmt(r.v)}</span>`}</div>`).join('')}</div>`;
}
/* 사진 칸 하나: 회색 칸 또는 사진, 아래에 설명 · 번호 */
function photoBox(im, z, no, ratio, label){
  const src=im&&safeSrc(im.src);
  return `<div style="display:flex;flex-direction:column;gap:${z(5)};min-width:0"><div style="aspect-ratio:${ratio};background:#A2A2A0;border:${z(1)} solid #1C1C1C;overflow:hidden">${src?`<img src="${esc(src)}" alt="${esc(im.cap||'')}" loading="lazy" style="display:block;width:100%;height:100%;object-fit:cover">`:''}</div>
    <div style="display:flex;justify-content:space-between;gap:${z(8)};font-size:${z(8)};letter-spacing:.06em"><span style="min-width:0;overflow-wrap:anywhere">${esc(im?.cap||label||'[CAPTION]')}</span><span style="font-family:var(--f-type);font-size:${z(10)};letter-spacing:0">${pad(no)}</span></div></div>`;
}
const ruled = z => `background-image:repeating-linear-gradient(to bottom,transparent 0,transparent ${z(25)},#C9CDD1 ${z(25)},#C9CDD1 ${z(26)});line-height:${z(26)}`;
function layoutBody(d, key, lay, z, mob){
  const sd=secData(d,key), rows=(sd.rows||[]).map((r,i)=>({...r,_i:i})), ims=secImgs(d,key), gap=`margin-top:${z(18)}`;
  const rest = h => h ? `<div style="${gap}">${h}</div>` : '';
  if(lay==='IMG'){ const last=Math.max(0,Math.ceil(ims.length/4)-1); imgPg=Math.max(0,Math.min(imgPg,last)); const o=imgPg*4, a=ims.slice(o,o+4); while(a.length<4) a.push(null);
    return `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:${z(18)}">${a.map((im,k)=>photoBox(im,z,o+k+1,'332/388','[IMAGE]')).join('')}</div>`; }
  if(lay==='L2'){ const items=rows.filter(r=>r.t!=='c'), top=items.slice(0,4), more=items.slice(4);
    return `<div style="display:grid;grid-template-columns:${mob?'96px':z(106)} minmax(0,1fr);gap:${z(14)};align-items:start">${photoBox(ims[0],z,1,'106/124','PHOTOGRAPH')}<div>${rowsHTML(top,z,mob,86)}</div></div>${rest(rowsHTML(more,z,mob))}`; }
  if(lay==='L3') return `${photoBox(ims[0],z,1,'368/276','FIG. 1 — [CAPTION]')}${rest(rowsHTML(rows,z,mob,86))}`;
  if(lay==='L4'){ const a=ims.slice(0,6); while(a.length<6) a.push(null);
    return `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:${z(12)} ${z(10)}">${a.map((im,k)=>photoBox(im,z,k+1,'1/1')).join('')}</div>${rest(rowsHTML(rows,z,mob,86))}`; }
  if(lay==='L5'){ const t=String(sd.text||'');
    return `<div style="border:${z(1.5)} solid #1C1C1C"><div style="background:#1C1C1C;color:#F4F4F1;font-size:${z(9)};font-weight:700;letter-spacing:.12em;padding:${z(4)} ${z(8)}">${esc(sd.title||'CARETAKER’S CASE NOTES')}</div>
      <div style="padding:0 ${z(8)};min-height:${z(mob?260:420)};font-family:var(--f-type);font-size:${z(13)};white-space:pre-wrap;overflow-wrap:anywhere;${ruled(z)}">${t.trim()?fmt(t):'<span style="color:#8A8A8A">[Entry.]</span>'}</div></div>
      <div style="display:flex;gap:${z(18)};margin-top:${z(12)};font-size:${z(8)};letter-spacing:.06em;align-items:baseline"><span>ENTERED BY</span><span style="flex:1;border-bottom:${z(1)} solid #1C1C1C;font-family:var(--f-type);font-size:${z(12)};letter-spacing:0;padding:0 ${z(4)}">${esc(sd.by||'')}</span><span>DATE</span><span style="flex:1;border-bottom:${z(1)} solid #1C1C1C;font-family:var(--f-type);font-size:${z(12)};letter-spacing:0;padding:0 ${z(4)}">${esc(sd.date||'')}</span></div>`; }
  if(lay==='L6'){ const cols=`grid-template-columns:${mob?'84px':z(76)} minmax(0,1fr) ${mob?'36px':z(46)}`;
    return `<div style="border:${z(1.5)} solid #1C1C1C;border-bottom:none"><div style="display:grid;${cols};background:#1C1C1C;color:#F4F4F1;font-size:${z(8.5)};font-weight:700;letter-spacing:.1em"><span style="padding:${z(4)} ${z(8)}">DATE</span><span style="padding:${z(4)} ${z(8)}">ENTRY</span><span style="padding:${z(4)} ${z(6)}">BY</span></div>
      ${rows.filter(r=>r.t!=='c').map(r=> r.t==='h' ? `<div${ri(r)} style="background:#E2E2DF;font-size:${z(8.5)};font-weight:700;letter-spacing:.1em;padding:${z(3)} ${z(8)};border-bottom:${z(1)} solid #1C1C1C">${esc(r.k)}</div>`
        : `<div${ri(r)} style="display:grid;${cols};border-bottom:${z(1)} solid #1C1C1C;font-family:var(--f-type);font-size:${z(12)}"><span style="padding:${z(5)} ${z(mob?6:8)};border-right:${z(1)} solid #1C1C1C;overflow-wrap:anywhere;min-width:0${mob?';font-size:11px':''}">${esc(r.k)}</span><span style="padding:${z(5)} ${z(8)};border-right:${z(1)} solid #1C1C1C;white-space:pre-wrap;overflow-wrap:anywhere">${r.t==='b'?`<span class="redact">${esc(r.v||'████████')}</span>`:fmt(r.v)}</span><span style="padding:${z(5)} ${z(6)}">${esc(r.by||'')}</span></div>`).join('')}</div>`; }
  if(lay==='L7'){ const blocks=[]; let cur=null; const other=[];
    rows.forEach(r=>{ if(r.t==='h'){ cur={k:r.k, items:[]}; blocks.push(cur); } else if(r.t==='c'){ if(!cur){ cur={k:'', items:[]}; blocks.push(cur); } cur.items.push(r); } else other.push(r); });
    const box = on => `<span style="flex:0 0 auto;width:${z(11)};height:${z(11)};border:${z(1.2)} solid #1C1C1C;display:inline-flex;align-items:center;justify-content:center;font-size:${z(9)};font-weight:700;line-height:1">${on?'X':''}</span>`;
    return `<div style="display:grid;grid-template-columns:repeat(${mob?1:2},minmax(0,1fr));gap:${z(12)};align-items:start">${blocks.map(b=>`<div style="border:${z(1.5)} solid #1C1C1C;border-bottom:none">${b.k?`<div style="background:#1C1C1C;color:#F4F4F1;font-size:${z(8.5)};font-weight:700;letter-spacing:.1em;padding:${z(4)} ${z(8)}">${esc(b.k)}</div>`:''}
      ${b.items.map(r=>`<div${ri(r)} style="display:flex;gap:${z(10)};align-items:center;padding:${z(5)} ${z(8)};border-bottom:${z(1)} solid #1C1C1C;font-size:${z(8.5)};letter-spacing:.05em;text-transform:uppercase">${box(r.on)}<span style="min-width:0;overflow-wrap:anywhere">${fmt(r.k)}</span></div>`).join('')}</div>`).join('')}</div>${rest(rowsHTML(other,z,mob))}`; }
  if(lay==='L8'){ const t=String(sd.text||'');
    return `<div style="display:grid;grid-template-columns:minmax(0,1fr) ${mob?'40%':z(124)};gap:${z(14)};align-items:start"><div style="font-family:var(--f-type);font-size:${z(13)};line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;border-top:${z(1.5)} solid #1C1C1C;padding-top:${z(8)}">${t.trim()?fmt(t):'<span style="color:#8A8A8A">[Account, written out in full.]</span>'}</div>${photoBox(ims[0],z,1,'124/166','FIG. 1')}</div>${rest(rowsHTML(rows,z,mob,100))}`; }
  if(lay==='L9'){
    return `<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));border-left:${z(1.5)} solid #1C1C1C;border-top:${z(1.5)} solid #1C1C1C">${rows.filter(r=>r.t!=='c').map(r=> r.t==='h'
      ? `<div${ri(r)} style="grid-column:1/-1;background:#1C1C1C;color:#F4F4F1;font-size:${z(8.5)};font-weight:700;letter-spacing:.1em;padding:${z(4)} ${z(8)}">${esc(r.k)}</div>`
      : `<div${ri(r)} style="grid-column:span ${Math.max(1,Math.min(6,+r.span||2))};min-width:0;border-right:${z(1.5)} solid #1C1C1C;border-bottom:${z(1.5)} solid #1C1C1C;padding:${z(4)} ${z(6)} ${z(6)}"><div style="font-size:${z(7)};letter-spacing:.08em;text-transform:uppercase">${esc(r.k)}</div><div style="font-family:var(--f-type);font-size:${z(12.5)};line-height:1.35;min-height:${z(16)};white-space:pre-wrap;overflow-wrap:anywhere">${r.t==='b'?`<span class="redact">${esc(r.v||'████████')}</span>`:fmt(r.v)}</div></div>`).join('')}</div>`; }
  return rowsHTML(rows,z,mob);
}
function sheet(p, z, mob, me){
  const d=p.data, es=effStyle(p), SL=secList(d), s=SL[recSec]||['','',''], key=s[0], sd=secData(d,key), lay=pageLayout(es,key);
  let body=layoutBody(d, key, lay, z, mob);
  const stImg=safeSrc(sd.stampImg);
  if(key==='orph' && sd.stamp && !stImg){ const L=String(sd.stamp).split('\n');
    body += `<div aria-hidden="true" style="margin:${z(26)} ${z(14)} ${z(10)} auto;width:max-content;max-width:calc(100% - ${z(28)});transform:rotate(-5deg);border:${z(2)} solid var(--stamp2,#2B3E8C);color:var(--stamp2,#2B3E8C);padding:${z(8)} ${z(14)};text-align:center;font-size:${z(10)};line-height:1.5;font-style:italic;opacity:.82;mix-blend-mode:multiply"><b style="font-style:normal;letter-spacing:.06em">${esc(L[0])}</b>${L.slice(1).map(l=>'<br>'+esc(l)).join('')}</div>`; }
  const stStyle = `border:${z(3)} double var(--accent);color:var(--accent);padding:${z(2)} ${z(12)};font-family:var(--f-type);font-weight:700;font-size:${z(20)};letter-spacing:.22em;transform:rotate(-10deg);opacity:.72;mix-blend-mode:multiply;pointer-events:none`;
  const imS = `transform:rotate(-8deg);mix-blend-mode:multiply;opacity:.88;pointer-events:none;object-fit:contain`;
  const stamp = stImg ? (mob ? `<div aria-hidden="true" style="display:flex;justify-content:flex-end;margin-top:14px"><img src="${esc(stImg)}" alt="" style="width:150px;max-width:50%;${imS}"></div>` : `<img aria-hidden="true" src="${esc(stImg)}" alt="" style="position:absolute;right:${z(36)};top:${z(84)};width:${z(170)};max-height:${z(150)};${imS}">`)
    : key!=='orph' && sd.stamp ? (mob ? `<div aria-hidden="true" style="display:flex;justify-content:flex-end;margin-top:14px"><span style="${stStyle}">${esc(sd.stamp)}</span></div>` : `<span aria-hidden="true" style="position:absolute;right:${z(40)};top:${z(96)};pointer-events:none;white-space:pre-line;text-align:center;${stStyle}">${esc(sd.stamp)}</span>`) : '';
  return `<div style="display:flex;justify-content:space-between;gap:${z(16)};padding-bottom:${z(8)};border-bottom:${z(2.5)} solid #1C1C1C;font-size:${z(9)};line-height:1.45;letter-spacing:.04em"><div><b style="font-size:${z(11)};letter-spacing:.1em">DOMUS ORPHANAGE</b><br>RESIDENTIAL CHILD CARE FACILITY</div><div style="text-align:right">FORM WC-2 (REV. 03)<br>CONFIDENTIAL — WHEN COMPLETED</div></div>
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:${z(4)} ${z(12)};padding:${z(12)} 0"><span style="font-weight:700;font-size:${z(17)};letter-spacing:.04em">WARD CARE RECORD</span><span style="font-size:${z(9)};letter-spacing:.06em;${mob?'margin-left:auto':''}">${s[2]}${me?`<button class="mk" data-act="edit-sec" style="font-size:${z(11)};margin-left:${z(8)}">[edit]</button>`:''}</span></div>
    <div class="sh-body" style="${mob?'':'flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;'}">${body}</div>${stamp}${(()=>{ /* 종이 끝 들린 모서리: 오른쪽 아래 = 다음(이미지 페이지는 남은 장 → 다음 인덱스), 왼쪽 위 = 이전 */
      const many = lay==='IMG' && secImgs(d,key).length>4, last = many ? Math.ceil(secImgs(d,key).length/4)-1 : 0;
      const hasPrev = (many && imgPg>0) || recSec>0, hasNext = (many && imgPg<last) || recSec<SL.length-1;
      const nm = k => SL[k] ? String(SL[k][1]||'').replace(/<[^>]+>/g,'') : '';
      return `${hasPrev?`<button type="button" class="pcorner prev" data-ipg="-1" aria-label="Previous page" title="${many&&imgPg>0?'Previous page':esc(nm(recSec-1))}"></button>`:''}${hasNext?`<button type="button" class="pcorner next" data-ipg="1" aria-label="Next page" title="${many&&imgPg<last?'Next page':esc(nm(recSec+1))}"></button>`:''}${many?`<span aria-hidden="true" style="position:absolute;left:50%;bottom:${z(8)};transform:translateX(-50%);font-size:${z(9)};letter-spacing:.06em;color:#7A7A7A">${imgPg+1} / ${last+1}</span>`:''}`; })()}
    ${mob?'<div style="height:18px;flex:none"></div>':''}<div style="margin-top:auto;border-top:${z(2.5)} solid #1C1C1C;padding-top:${z(6)};display:flex;justify-content:space-between;gap:${z(12)};font-size:${z(8.5)}"><span>${TT('No. {id} / Maintained in accordance with the official guidelines for residential care records.',{id:esc(d.caseNo||'')})}</span><span style="white-space:nowrap">${TT('Section {n} / {total}',{n:pad(recSec+1),total:pad(SL.length)})}</span></div>`;
}
/* 인덱스 탭 T1~T8 (책상 좌표). 앞에 오는 탭(T3 · T7)은 서류 위에 그림 */
/* 종이에 붙이는 탭(필름 팁, 스티커 색인, 반달 색인): 펼친 페이지의 탭 하나만 기록지 앞에, 나머지는 뒤 종이에 붙어 있음 */
const TAB_LAYER = new Set(['T3','T6','T7']);
/* 탭을 넓히거나 오른쪽으로 옮기면 탭 오른쪽 끝까지가 본문 칸에 들어오도록 전체 배율을 줄임 (기본 1292) */
const tabSpan = (es, SL) => { if(tabStyle(es)==='T3'||tabStyle(es)==='T7'){ const sw=idxSize(es).w/128, mx=Math.max(0,...SL.map((_,k)=>tabAdj(es,k).x-TAB_DEF_X[k%9])); return Math.max(1292, Math.ceil((tabStyle(es)==='T7'?1162+30*sw:1132+94*sw)+mx+14)); } const sz=idxSize(es), mx=Math.max(0,...SL.map((_,k)=>tabAdj(es,k).x)); return Math.max(1292, 1140+mx+14+sz.w+(tabStyle(es)==='T8'?26:0)); };
function tabsHTML(es, SL, z, ic, part){
  const T=tabStyle(es), n=SL.length, sz=idxSize(es), lk=es?.look||{};
  const step = (h, want) => n<=1 ? 0 : Math.min(want, (770-h)/(n-1));
  /* 크기 설정은 기본값(폭 128, 높이 48, 글자 13)에 대한 비율로 모든 모양에 적용 */
  const sw=sz.w/128, sh=sz.h/48, sf=sz.fs/13;
  const rgba = (h,a) => { let m=String(h||'').replace('#',''); if(m.length===3) m=m.split('').map(c=>c+c).join(''); const v=parseInt(m,16)||0; return `rgba(${v>>16&255},${v>>8&255},${v&255},${a})`; };
  const dark = h => { let m=String(h||'').replace('#',''); if(m.length===3) m=m.split('').map(c=>c+c).join(''); const v=parseInt(m,16)||0; return ((v>>16&255)*299+(v>>8&255)*587+(v&255)*114)/1000 < 140; };
  /* 색: 인덱스 탭 색(첫 묶음), 두 번째 · 세 번째 묶음 색. 바꾸지 않았으면 시안 색 */
  const icSet=String(ic).toUpperCase()!=='#D5DADF', c2=safeColor(lk.index2), c3=safeColor(lk.index3);
  const GT=[ic, c2||'#D2DCD3', c3||'#DED3DC'], GN=['IDENTITY','CARE','HEALTH'];
  const FL=[icSet?rgba(ic,.5):'rgba(125,143,160,.5)', c2?rgba(c2,.5):'rgba(125,152,120,.45)', c3?rgba(c3,.5):'rgba(150,125,142,.45)'];
  const btn = (k, on, style, inner, tint=true, lab='') => `<button type="button" role="tab" class="rec-tab rt-${T}" data-sec="${k}" data-img="rec-index"${tint?' data-tint':''}${lab?` title="${lab}"`:''} aria-selected="${on}" style="${style}">${inner}</button>`;
  return SL.map((x,k)=>{ const on=k===recSec; if((part==='back'&&on)||(part==='front'&&!on)) return ''; const ta=tabAdj(es,k), g=tabGroup(k,n), bg=on?'var(--paper)':ic, sh2=`box-shadow:${z(1)} ${z(2)} ${z(2)} rgba(0,0,0,0.16)`;
    /* 가지런한 모양(필름 팁, 반달 색인)은 기본 위치·기울기에서 바꾼 만큼만 움직임 */
    const dx=ta.x-TAB_DEF_X[k%9], dr=ta.r-TAB_DEF_R[k%9];
    const name=`<span data-fit style="font-family:var(--f-narrow);font-weight:700;font-size:${z(sz.fs)};letter-spacing:.04em;white-space:nowrap;max-width:100%;min-width:0">${x[1]}</span>`;
    if(T==='T2'){ const h=sz.h+10, top=Math.round(k*step(h,66)), ml=ta.x+(on?12:0);
      return btn(k,on,`left:${z(ml)};top:${z(top)};width:${z(sz.w-24)};height:${z(h)};transform:rotate(${ta.r}deg);padding:0 ${z(14)} 0 ${z(22)};flex-direction:row;align-items:center;justify-content:flex-start;gap:${z(8)};background-color:${bg};clip-path:polygon(0 0,86% 0,100% 24%,100% 76%,86% 100%,0 100%);filter:drop-shadow(${z(1)} ${z(1)} ${z(1)} rgba(0,0,0,.2))`,
        `<span style="font-family:var(--f-type);font-size:${z(sz.fs*.8)}">${String.fromCharCode(65+k)}</span>${name}`); }
    if(T==='T3'){ const w=94*sw, h=26*sh, top=Math.round(k*step(h,52*sh)+g*14);
      return btn(k,on,`left:${z(dx-8+(on?-6:0))};top:${z(top)};width:${z(w)};height:${z(h)};padding:0 ${z(8*sw)} 0 ${z(30*sw)};justify-content:center;background:${FL[g]};${on?`outline:${z(1.2)} solid #1C1C1C;`:''}transform:rotate(${ta.r/3}deg)`,
        `<span data-fit style="font-family:var(--f-type);font-size:${z(9*sf)};letter-spacing:.06em;white-space:nowrap;max-width:100%;min-width:0;color:#1C1C1C">${x[1]}</span>`, false); }
    if(T==='T4'){ const h=(n<=9?84:64)*sh, wv=58*sw, top=Math.round(k*step(h,h+4)), ml=ta.x+(on?8:0), len=String(x[1]).replace(/<[^>]*>|&[a-z#0-9]+;/g,'x').length, fs=Math.min(10.5*sf,(h-12)/(Math.max(1,len)*.8));
      return btn(k,on,`left:${z(ml)};top:${z(top)};width:${z(on?wv+8:wv)};height:${z(h)};padding:${z(6)} ${z(5)} ${z(6)} ${z(26*sw)};transform:rotate(${ta.r}deg);background-color:${bg};border-radius:0 ${z(4)} ${z(4)} 0;${sh2};flex-direction:row;align-items:flex-start;gap:${z(2)}`,
        `<span style="writing-mode:vertical-rl;font-family:var(--f-narrow);font-weight:700;font-size:${z(fs)};letter-spacing:.04em;white-space:nowrap;overflow:hidden;max-height:100%">${x[1]}</span><span style="font-family:var(--f-type);font-size:${z(8*sf)}">${pad(k+1)}</span>`); }
    if(T==='T5'){ const h=34*sh, top=Math.round(k*step(h,58*sh)), ml=ta.x+(on?6:0);
      return btn(k,on,`left:${z(ml)};top:${z(top)};width:${z(on?sz.w:62*sw)};height:${z(h)};padding:0 ${z(8)} 0 ${z(24*sw)};transform:rotate(${ta.r}deg);background-color:${bg};border-radius:0 ${z(4)} ${z(4)} 0;${sh2};flex-direction:row;align-items:center;justify-content:flex-start;gap:${z(8)}`,
        `<span style="font-family:var(--f-narrow);font-weight:700;font-size:${z(15*sf)}">${k+1}</span>${on?`<span data-fit style="font-family:var(--f-narrow);font-weight:700;font-size:${z(10.5*sf)};white-space:nowrap;min-width:0">${x[1]}</span>`:''}`); }
    if(T==='T6'){ const h=40*sh, top=Math.round(k*step(h,64*sh)), ml=ta.x+(on?8:0), film=icSet?rgba(ic,on?.6:.32):`rgba(255,255,255,${on?.6:.32})`;
      return btn(k,on,`left:${z(ml)};top:${z(top)};width:${z(sz.w-30)};height:${z(h)};padding:${z(5)} ${z(6)} ${z(5)} ${z(24*sw)};transform:rotate(${ta.r}deg);background:${film};border:${z(1)} solid rgba(0,0,0,.2);border-left:none;border-radius:0 ${z(6)} ${z(6)} 0;box-shadow:${z(1)} ${z(2)} ${z(3)} rgba(0,0,0,.18), inset 0 0 0 ${z(1)} rgba(255,255,255,.5)`,
        `<span style="display:flex;align-items:center;width:100%;height:100%;background:#FAFAF8;padding:0 ${z(6)};box-shadow:0 0 0 ${z(1)} rgba(0,0,0,.08)"><span data-fit style="font-family:var(--f-type);font-size:${z(10*sf)};white-space:nowrap;min-width:0;max-width:100%">${x[1]}</span></span>`, false); }
    /* 반달 색인: 종이 오른쪽 끝에서 밖으로 나온 반달 모양 탭 (필름 팁처럼 바깥에) */
    if(T==='T7'){ const h=40*sh, w=30*sw, top=Math.round(18+k*step(h,54*sh)), col=on?'#161616':(icSet?ic:'#6E7680'), fg=dark(col)?'#F4F4F1':'#161616', lab=String(x[1]).replace(/<[^>]*>/g,'');
      return btn(k,on,`left:${z(22+dx)};top:${z(top)};width:${z(w)};height:${z(h)};padding:0 ${z(4)} 0 0;border-radius:0 ${z(h/2)} ${z(h/2)} 0;background-color:${col};color:${fg};transform:rotate(${dr}deg);${sh2};flex-direction:row;align-items:center;justify-content:center`,
        `<span style="font-family:var(--f-narrow);font-weight:700;font-size:${z(12*sf)}">${k+1}</span>`, !on && icSet, lab); }
    if(T==='T8'){ const h=Math.max(30,sz.h-12), top=Math.round(k*step(h,52)+g*18), ml=ta.x+(on?14:0), first=k===0||tabGroup(k-1,n)!==g;
      return btn(k,on,`left:${z(ml)};top:${z(top)};width:${z(sz.w-6)};height:${z(h)};padding:0 ${z(8)} 0 ${z(30*sw)};transform:rotate(${ta.r}deg);background-color:${on?'var(--paper)':GT[g]};border-radius:0 ${z(4)} ${z(4)} 0;${sh2};flex-direction:row;align-items:center;justify-content:flex-start;gap:${z(8)}`,
        `<span style="font-family:var(--f-type);font-size:${z(9*sf)}">${pad(k+1)}</span>${name}`)
        + (first?`<span aria-hidden="true" style="position:absolute;left:${z(ta.x+sz.w+18)};top:${z(top+4)};writing-mode:vertical-rl;font-size:${z(8*sf)};letter-spacing:.14em;color:var(--muted)">${GN[g]}</span>`:''); }
    /* T1 */ const ml=ta.x+(on?14:0), top=tabTop(k,n,sz.h);
    return btn(k,on,`left:${z(ml)};top:${z(top)};width:${z(sz.w)};height:${z(sz.h)};transform:rotate(${ta.r}deg);padding:0 ${z(8)} 0 ${z(36*sz.w/128)};border-radius:0 ${z(5)} ${z(5)} 0;background-color:${bg};${sh2};gap:${z(2)}`,
      `<span style="font-family:var(--f-type);font-size:${z(sz.fs*11/13)}">${pad(k+1)}</span>${name}`); }).join('');
}
/* 낱장 사진 P1~P12 (두 번째 사진 자리). 책상 좌표 */
function deckle(){ const pts=[]; const N=28, t=1.6; for(let i=0;i<=N;i++) pts.push(`${i*100/N}% ${i%2?t:0}%`); for(let i=0;i<=N;i++) pts.push(`${100-(i%2?t:0)}% ${i*100/N}%`); for(let i=N;i>=0;i--) pts.push(`${i*100/N}% ${100-(i%2?t:0)}%`); for(let i=N;i>=0;i--) pts.push(`${i%2?t:0}% ${i*100/N}%`); return `polygon(${pts.join(',')})`; }
function printHTML(es, d, z, add, mvA, msS){
  const P=printStyle(es), ims=d.images||[], cn=esc(d.caseNo||'');
  const im = (i, extra='') => { const x=ims[i], src=x&&safeSrc(x.src); return src?`<img src="${esc(src)}" alt="${esc(x.cap||'')}" draggable="false" style="display:block;width:100%;height:100%;object-fit:cover;${extra}">`:`<div style="width:100%;height:100%;background:#9E9E9C;display:flex;align-items:flex-end;padding:${z(5)};font-size:${z(9)};color:#EEEEEC">[image ${pad(i+1)}]</div>`; };
  const btn = add ? `<button class="mk" data-act="print-img" style="position:absolute;left:0;top:calc(100% + ${z(6)});font-size:${z(11)};white-space:nowrap">${safeSrc(ims[1]?.src)?'[replace image]':'[add image]'}</button>` : '';
  const wrap = (w,h,style,inner) => `<div data-img="rec-print2"${mvA} style="position:absolute;${msS};width:${z(w)};height:${z(h)};${style}">${inner}${btn}</div>`;
  const sh=`box-shadow:${SH(z)}`;
  if(P==='P2') return wrap(200,246,`padding:${z(12)} ${z(12)} ${z(58)};background:#FBFBFA;${sh}`, `<div style="width:100%;aspect-ratio:1">${im(1)}</div><span style="position:absolute;left:${z(16)};bottom:${z(16)};font-family:var(--f-hand);font-size:${z(16)};color:var(--hink,#1C1C1C)">${esc(ims[1]?.cap||'')}</span>`);
  if(P==='P3') return wrap(252,197,`padding:${z(8)};background:#FBFBFA;${sh}`, im(1));
  if(P==='P4') return wrap(300,108,`padding:${z(6)};background:#FBFBFA;${sh}`, im(1));
  if(P==='P5') return wrap(78,300,`padding:${z(7)};background:#FBFBFA;${sh};display:flex;flex-direction:column;gap:${z(6)}`, [1,2,3,4].map(i=>`<div style="position:relative;flex:1 1 0;min-height:0">${im(i)}<span style="position:absolute;left:${z(4)};bottom:${z(2)};font-size:${z(8)};color:#F4F4F1">${pad(i)}</span></div>`).join(''));
  if(P==='P6') return wrap(196,244,`padding:${z(14)};background:#F3F1EA;clip-path:${deckle()};filter:drop-shadow(${z(1)} ${z(2)} ${z(2)} rgba(0,0,0,.25))`, im(1));
  if(P==='P7') return wrap(306,98,`padding:${z(16)} ${z(8)};background:#1A1A1A;${sh};display:flex;gap:${z(6)};background-image:repeating-linear-gradient(90deg,#D8D8D2 0 ${z(6)},transparent ${z(6)} ${z(14)}),repeating-linear-gradient(90deg,#D8D8D2 0 ${z(6)},transparent ${z(6)} ${z(14)});background-size:100% ${z(5)},100% ${z(5)};background-position:0 ${z(5)},0 calc(100% - ${z(5)});background-repeat:no-repeat`, [1,2,3].map(i=>`<div style="position:relative;flex:1 1 0">${im(i)}<span style="position:absolute;left:${z(4)};bottom:${z(2)};font-size:${z(7)};color:#E8E8E2">${pad(i)}</span></div>`).join(''));
  if(P==='P8'){ const cr=(pos,rot)=>`<span aria-hidden="true" style="position:absolute;${pos};width:${z(22)};height:${z(22)};background:#161616;clip-path:polygon(0 0,100% 0,0 100%);transform:rotate(${rot}deg)"></span>`;
    return wrap(262,202,`padding:${z(17)};background:#ECECE7;${sh}`, `${im(1)}${cr(`left:${z(10)};top:${z(10)}`,0)}${cr(`right:${z(10)};top:${z(10)}`,90)}${cr(`right:${z(10)};bottom:${z(10)}`,180)}${cr(`left:${z(10)};bottom:${z(10)}`,270)}`); }
  if(P==='P9'){ const tp=(pos,rot)=>`<span aria-hidden="true" style="position:absolute;${pos};width:${z(64)};height:${z(20)};background:rgba(236,236,230,.72);box-shadow:0 0 ${z(1)} rgba(0,0,0,.15);transform:rotate(${rot}deg)"></span>`;
    return wrap(184,240,`padding:${z(8)};background:#FBFBFA;${sh}`, `${im(1)}${tp(`left:${z(-20)};top:${z(-4)}`,-38)}${tp(`right:${z(-20)};top:${z(-4)}`,38)}`); }
  if(P==='P10') return wrap(140,140,`padding:${z(14)} ${z(16)} ${z(34)};background:#F1F0EA;border-radius:${z(8)};${sh}`, `<div style="width:100%;height:100%;padding:${z(6)};background:#D9D9D4">${im(1)}</div><span style="position:absolute;left:0;right:0;bottom:${z(10)};text-align:center;font-family:var(--f-type);font-size:${z(9)}">${cn} · ${esc(ims[1]?.cap||'[no.]')}</span>`);
  if(P==='P11') return wrap(212,252,`padding:${z(10)} ${z(10)} ${z(36)};background:#232323;border-radius:${z(4)};${sh}`, `${im(1)}<span style="position:absolute;left:${z(12)};right:${z(12)};bottom:${z(12)};display:flex;justify-content:space-between;font-family:var(--f-mono);font-size:${z(8)};letter-spacing:.08em;color:#D8D8D4"><span>DOMUS · ${cn}</span><span>${esc(ims[1]?.date||'[date]')}</span></span>`);
  if(P==='P12') return wrap(76,98,`${sh}`, `${im(1)}<span aria-hidden="true" style="position:absolute;left:50%;top:${z(5)};width:${z(18)};height:${z(4)};margin-left:${z(-9)};border:${z(1.2)} solid #8E8E8A;border-bottom:none"></span>`);
  return wrap(196,236,`padding:${z(10)} ${z(10)} ${z(30)};background:#FBFBFA;${sh}`, im(1));
}
const SH = z => `${z(1)} ${z(2)} ${z(2)} rgba(0,0,0,0.16), ${z(3)} ${z(9)} ${z(16)} rgba(0,0,0,0.14)`;
const clipSVG = `<svg viewBox="0 0 24 70" style="display:block;width:100%;height:100%"><path d="M7 64V12a5 5 0 0 1 10 0v46a8 8 0 0 1-16 0V18" fill="none" stroke="#8E8E8A" stroke-width="2.6" stroke-linecap="round"></path></svg>`;
/* 테이프 위 스티커 하나: 위치 · 크기는 테이프 폭에 대한 % */
const tapeSticker = s => s && safeSrc(s.src) ? `<img class="tstk" src="${esc(safeSrc(s.src))}" alt="" draggable="false" style="position:absolute;left:${num(s.x,60,-20,120)}%;top:${num(s.y,20,-20,120)}%;width:${num(s.w,30,4,120)}%;transform:translate(-50%,-50%) rotate(${num(s.r,0,-180,180)}deg);pointer-events:none;z-index:3">` : '';
const tfont = (f,role='f-hand') => f && f in FONTS ? fontStack(f,role) : `var(--${role})`;
function cassetteLink(p, z, style, es, mv='', sc=1){
  if(sc!==1){ const z0=z; z=n=>z0(n*sc); }
  const d=p.data, n=(d.tapes||[]).length, c=(es.tape||{}).cas||{}, lc=safeColor(c.lc)||'#F2F2EF', body=safeColor(c.body)||'#1B1B1B';
  const scr = pos => `<span class="deco" style="position:absolute;${pos};width:${z(6)};height:${z(6)};border-radius:50%;background:#7A7A7A"></span>`;
  const reel = k => `<span style="width:${z(28)};height:${z(28)};border-radius:50%;background:#4A4440;box-shadow:inset 0 0 0 ${z(k)} #3B3632;display:flex;align-items:center;justify-content:center"><span style="width:${z(11)};height:${z(11)};border-radius:50%;border:${z(2)} solid #D8D8D5;box-sizing:border-box"></span></span>`;
  return `<a class="obj" href="#tapes/${esc(p.id)}" data-img="rec-cassette"${mv} aria-label="Open the narratives of ${esc(nameOf(p))}" style="${style};width:${z(248)};height:${z(158)};display:block;background:${body};border-radius:${z(5)};transition:transform 160ms ease-out;box-shadow:${z(1)} ${z(3)} ${z(3)} rgba(0,0,0,0.25), ${z(4)} ${z(12)} ${z(20)} rgba(0,0,0,0.22)">
    ${scr(`left:${z(7)};top:${z(7)}`)}${scr(`right:${z(7)};top:${z(7)}`)}${scr(`left:${z(7)};bottom:${z(7)}`)}${scr(`right:${z(7)};bottom:${z(7)}`)}${scr(`left:${z(121)};bottom:${z(7)}`)}
    <span style="position:absolute;left:${z(18)};right:${z(18)};top:${z(13)};height:${z(64)};background:${lc};border-radius:${z(2)};padding:${z(6)} ${z(10)};display:flex;flex-direction:column;justify-content:space-between;color:#1C1C1C">
      <span style="display:flex;justify-content:space-between;align-items:${c.fit?'baseline':`last baseline;height:${z(26.25)}`};gap:${z(6)}"><span style="font-family:${tfont(c.font)};font-weight:700;font-size:${z(num(c.size,21,8,72))};line-height:1.25;white-space:nowrap;min-width:0;flex:0 1 auto;overflow:visible;position:relative;z-index:1;color:var(--hink,#1C1C1C)">${esc(L(c.text)||nameOf(p))}</span><span style="font-family:var(--f-type);font-size:${z(10)}">${esc(d.caseNo||'')}</span></span>
      <span style="height:${z(1)};background:#1C1C1C"></span>
      <span style="display:flex;justify-content:space-between;font-family:var(--f-form);font-size:${z(8)};letter-spacing:.12em"><span>${esc(L(c.sub)||'VIDEO CASSETTE · SP')}</span><span style="font-family:var(--f-type);font-size:${z(10)};letter-spacing:0">${n?'1':'0'} / ${n}</span></span></span>
    <span class="deco" style="position:absolute;left:${z(66)};right:${z(66)};top:${z(87)};height:${z(40)};background:#333331;border:${z(3)} solid #101010;border-radius:${z(4)};display:flex;align-items:center;justify-content:space-between;padding:0 ${z(8)}">${reel(5)}${reel(9)}</span>
    <span class="deco" style="position:absolute;left:${z(16)};right:${z(16)};bottom:${z(20)};height:${z(7)};background:repeating-linear-gradient(90deg,#2A2A2A 0 ${z(3)},#1B1B1B ${z(3)} ${z(6)})"></span>${tapeSticker(c.stk)}</a>`;
}
function polaroid(p, z){
  const im=(p.data.images||[])[0], src=im&&safeSrc(im.src);
  return `<div data-img="rec-print" style="position:relative;margin:${z(22)} auto 0;width:${z(252)};padding:${z(11)} ${z(11)} ${z(34)};background:#FBFBFA;box-shadow:${z(1)} ${z(2)} ${z(3)} rgba(0,0,0,0.2)">
    ${src?`<img src="${esc(src)}" alt="${esc(im.note||'Admission photograph')}" style="display:block;width:${z(230)};height:${z(269)};object-fit:cover">`:`<div style="width:${z(230)};height:${z(269)};background:#A2A2A0"></div>`}
    <span style="position:absolute;left:${z(12)};bottom:${z(8)};font-family:var(--f-hand);font-size:${z(19)};line-height:1;color:var(--hink,inherit)">${esc(im?.note||'')}</span>
    <span data-img="rec-paperclip" class="deco-all" aria-hidden="true" style="position:absolute;left:${z(30)};top:${z(-28)};width:${z(22)};height:${z(66)}">${clipSVG}</span></div>`;
}
/* 파일 페이지 인덱스 탭: 탭마다 가로 위치(px) · 기울기(deg). 꾸미기 → 배치에서 고아마다 바꿀 수 있음 (es.layout.tabs) */
const TAB_DEF_X=[2,0,3,1,0,2,4,1,0], TAB_DEF_R=[-0.4,0.3,-0.2,0.5,-0.3,0.2,-0.5,0.4,-0.1];
/* 기본값은 관리자 페이지 디자인(파일 탭)의 S.design.idx, 고아마다 꾸미기에서 바꾼 값이 우선 */
const tabAdj = (es,k) => { const t=(es?.layout?.tabs||{})[k]||{}, d=(D().idx?.tabs||{})[k]||{}; return {x:num(t.x??d.x,TAB_DEF_X[k%9],-20,60), r:num(t.r??d.r,TAB_DEF_R[k%9],-15,15)}; };
/* 9장까지는 원래 자리, 그보다 많으면 같은 간격으로 나눔 */
const TAB_TOPS=[0,80,142,208,290,353,418,498,562];
const tabTop = (k,n,h) => n<=9 ? TAB_TOPS[k] : Math.round(k*(770-h)/(n-1));
const IDX_SZ = [['w','폭',128,80,240,1],['h','높이',48,28,90,1],['fs','글자 크기',13,7,24,.5]];
const idxSize = es => { const a=D().idx||{}, b=es?.layout?.tabSize||{}; return Object.fromEntries(IDX_SZ.map(([k,,def,lo,hi])=>[k,num(b[k]??a[k],def,lo,hi)])); };
function recDesk(p, me, es){
  const d=p.data, fc=fcolor(p), ic=icolor(p), cn=esc(d.caseNo||''), z=U, ims=d.images||[], i1=ims[1], st=secData(d,'info').stamp, look=es.look||{};
  const arr = arrange && arrange.id===p.id;
  const mv = k => ` data-mv="${k}"`, ms = k => mvStyle(es,k,z);
  const back = layerItems(es,true).map(x=>stickerHTML(x.s,x.i,z)).join('');
  const SL=secList(d), tabLayer = TAB_LAYER.has(tabStyle(es)), tabs = tabsHTML(es, SL, z, ic, tabLayer?'back':undefined), tabsFront = tabLayer ? tabsHTML(es, SL, z, ic, 'front') : '';
  const tapesN=(d.tapes||[]).length;
  const OBJ = {
    attach:`<div data-img="rec-attach"${mv('attach')} style="position:absolute;${ms('attach')};width:${z(366)};height:${z(520)};background:var(--att,#F2F2EF);box-shadow:${SH(z)};padding:${z(20)} ${z(22)};color:#1C1C1C;font-family:var(--f-form)">
    <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:${z(2)} solid #1C1C1C;padding-bottom:${z(5)};font-size:${z(9)};letter-spacing:.08em"><b style="font-size:${z(10.5)}">ATTACHMENT A — IMAGE</b><span>${cn}</span></div>
    ${polaroid(p,z)}
    <div style="margin-top:${z(14)};display:flex;justify-content:space-between;font-size:${z(8.5)};letter-spacing:.06em"><span>PHOTOGRAPH ${esc(ims[0]?.cap||'')}</span><span style="font-family:var(--f-type);font-size:${z(12)};letter-spacing:0">${esc(ims[0]?.date||'')}</span></div>
    ${me&&!arr?`<button class="mk" data-act="replace-img" style="margin-top:${z(8)};font-size:${z(11)}">[replace image]</button>`:''}</div>`,
    print2:printHTML(es, d, z, me&&!arr, mv('print2'), ms('print2')),
    tag:`<div${mv('tag')} aria-hidden="true" style="position:absolute;${ms('tag')};display:flex;flex-direction:column;align-items:center">
    <svg class="deco" viewBox="0 0 30 46" style="width:${z(30)};height:${z(46)}"><path d="M15 46 C 4 30, 26 18, 12 0" fill="none" stroke="#5C5C5C" stroke-width="1"></path></svg>
    <div data-img="rec-tag" style="width:${z(60)};height:${z(156)};background:var(--tag,#E8E8E5);box-shadow:${SH(z)};clip-path:polygon(22% 0,78% 0,100% 9%,100% 100%,0 100%,0 9%);display:flex;flex-direction:column;align-items:center;padding-top:${z(12)};gap:${z(10)}">
      <span style="width:${z(9)};height:${z(9)};border-radius:50%;background:${fc};box-shadow:inset 0 ${z(1)} ${z(1)} rgba(0,0,0,0.3)"></span>
      <span style="writing-mode:vertical-rl;font-family:var(--f-narrow);font-weight:700;font-size:${z(13)};letter-spacing:.1em">${cn}</span>
      ${st?`<span style="writing-mode:vertical-rl;font-size:${z(10)};letter-spacing:.14em;color:var(--accent)">${esc(st)}</span>`:''}</div></div>`,
    card:`<div data-img="rec-card"${mv('card')} style="position:absolute;${ms('card')};width:${z(330)};height:${z(196)};background-color:var(--card,#FAFAF8);background-image:repeating-linear-gradient(to bottom,transparent 0,transparent ${z(25)},#C9D3DC ${z(25)},#C9D3DC ${z(26)});background-position:0 ${z(40)};box-shadow:${SH(z)};padding:${z(12)} ${z(18)};font-family:var(--f-type);font-size:${z(13)};line-height:${z(26)};color:#1C1C1C">
    <div style="font-size:${z(11)};letter-spacing:.06em;line-height:1.4;border-bottom:${z(1.5)} solid var(--accent);padding-bottom:${z(8)};display:flex;justify-content:space-between"><span>${TT('ATTACHMENTS — {id}',{id:cn})}</span><span>1/1</span></div>
    <div style="padding-top:${z(4)}">${TT('A . images ({n})',{n:ims.length})}</div><div>B . school reports</div><div>C . medical correspondence <span class="redact">sealed</span></div><div>${TT('D . media — recordings ({n})',{n:tapesN})}</div>
    <span data-img="rec-paperclip" class="deco-all" aria-hidden="true" style="position:absolute;right:${z(26)};top:${z(-26)};width:${z(20)};height:${z(60)}">${clipSVG}</span></div>`,
    cassette:cassetteLink(p, z, `position:absolute;${ms('cassette')}`, es, mv('cassette'), casScale(es)) };
  const front = layerItems(es,false).map(x=>x.s?stickerHTML(x.s,x.i,z):OBJ[x.k]).join('');
  /* 책상(폭 1194)과 오른쪽 인덱스 탭(1292까지)을 합친 폭이 본문 칸에 꼭 맞도록 --u 를 정함 → 폴더 왼쪽 = 본문 왼쪽 */
  return `<div class="lay-desk${arr?' arr':''}" style="padding:calc(clamp(48px,7vw,96px) - 44px) 0 40px;${lookVars(look)}"><div class="ustage" style="${tabSpan(es,SL)>1292?`--u:calc(min(1px, 100cqw / ${tabSpan(es,SL)}) * var(--scale))`:''}"><div class="stage" style="position:relative;width:${z(1194)};height:${z(990)}">
  <div class="tabshape" data-img="rec-folder-tab" data-tint style="position:absolute;left:${z(872)};top:${z(44)};width:${z(246)};height:${z(34)};background-color:${fc};padding:${z(6)} ${z(30)} 0">
    <div style="height:${z(22)};background:var(--lbl,#F6F6F4);display:flex;align-items:center;justify-content:space-between;padding:0 ${z(8)};font-family:var(--f-narrow);font-weight:700;font-size:${z(12)};letter-spacing:.06em;box-shadow:0 0 0 ${z(1)} rgba(0,0,0,0.06)"><span>${esc(shortName(nameOf(p)))}</span><span style="font-family:var(--f-type);font-weight:400;font-size:${z(11)}">${cn}</span></div></div>
  <div data-img="rec-folder"${patAttr(look,z)} data-tint style="position:absolute;left:0;top:${z(70)};width:${z(1194)};height:${z(800)};background-color:${fc};box-shadow:${SH(z)}"><div class="deco" style="position:absolute;left:${z(596)};top:0;bottom:0;width:${z(2)};background:rgba(0,0,0,0.13);box-shadow:${z(1)} 0 0 rgba(255,255,255,0.25)"></div></div>
  ${me?`<span style="position:absolute;left:${z(1100)};top:${z(52)};display:flex;gap:${z(12)};white-space:nowrap"><button class="mk" data-act="customise" style="font-size:${z(11)}">[customise]</button></span>`:''}
  ${back}
  <div data-img="rec-under2" style="position:absolute;left:${z(640)};top:${z(106)};width:${z(540)};height:${z(764)};background:var(--und2,#DCE2E8);transform:rotate(1.7deg);box-shadow:${SH(z)}"></div>
  <div data-img="rec-under1" style="position:absolute;left:${z(630)};top:${z(98)};width:${z(540)};height:${z(764)};background:var(--und1,#E4E4E1);transform:rotate(-1.1deg);box-shadow:${SH(z)}"></div>
  <div role="tablist" aria-label="Record items" style="position:absolute;left:${z(1140)};top:${z(100)};width:${z(152)};height:${z(770)}">${tabs}</div>
  <article data-img="rec-sheet" style="position:absolute;left:${z(622)};top:${z(92)};width:${z(540)};height:${z(764)};background:var(--paper);transform:rotate(0.5deg);box-shadow:${SH(z)};padding:${z(46)} ${z(34)} ${z(26)};color:#1C1C1C;font-family:var(--f-form);display:flex;flex-direction:column">${sheet(p,z,false,me)}</article>
  ${tabLayer?`<div role="tablist" aria-label="Record items" style="position:absolute;left:${z(1140)};top:${z(100)};width:${z(200)};height:${z(770)};z-index:2">${tabsFront}</div>`:''}
  <div data-img="rec-clip"${mv('clip')} class="deco-all" aria-hidden="true" style="position:absolute;${ms('clip')};width:${z(78)};height:${z(56)}"><svg viewBox="0 0 78 56" style="display:block;width:100%;height:100%"><path d="M24 22 L18 2 M54 22 L60 2" stroke="#B5B5B1" stroke-width="3" fill="none" stroke-linecap="round"></path><path d="M18 2 h42" stroke="#B5B5B1" stroke-width="3" stroke-linecap="round"></path><path d="M8 22 h62 l-6 30 h-50 z" fill="#1A1A1A"></path><path d="M12 25 h54" stroke="#3B3B3B" stroke-width="2"></path></svg></div>
  ${front}
  </div></div></div>`;
}
function recMob(p, me, es){
  const d=p.data, fc=fcolor(p), ic=icolor(p), cn=esc(d.caseNo||''), z=n=>n+'px', look=es.look||{};
  return `<div class="lay-mob" style="padding:calc(clamp(48px,7vw,96px) + 28px) 0 40px;${lookVars(look)}">
  <div data-img="rec-folder"${patAttr(look,n=>(n*.5)+'px')} data-tint style="background-color:${fc};padding:46px 14px 30px;position:relative;box-shadow:${SH(z)}">
    <div class="tabshape" data-img="rec-folder-tab" data-tint style="position:absolute;right:0;top:-28px;width:224px;height:34px;background-color:${fc};padding:6px 30px 0">
      <div style="height:22px;background:var(--lbl,#F6F6F4);display:flex;align-items:center;justify-content:space-between;padding:0 8px;font-family:var(--f-narrow);font-weight:700;font-size:12px;letter-spacing:.06em"><span>${esc(shortName(nameOf(p)))}</span><span style="font-family:var(--f-type);font-weight:400;font-size:11px">${cn}</span></div></div>
    ${me?`<div style="display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:flex-end;margin:-30px 0 14px;font-size:11px"><button class="mk" data-act="customise">[customise]</button><button class="mk" data-act="replace-img">[replace image]</button><button class="mk" data-act="add-img">[add image]</button></div>`:''}
    <div data-img="rec-attach" style="width:80%;margin:0 auto;background:var(--att,#F2F2EF);transform:rotate(-2deg);box-shadow:${SH(z)};padding:16px 16px 20px;font-family:var(--f-form);color:#1C1C1C">
      <div style="display:flex;justify-content:space-between;border-bottom:2px solid #1C1C1C;padding-bottom:5px;font-size:9px;letter-spacing:.08em"><b>ATTACHMENT A — IMAGE</b><span>${cn}</span></div>
      <div style="max-width:100%;overflow:hidden">${polaroid(p,z).replace('width:252px','width:min(252px,100%)').replace('width:230px','width:100%')}</div></div>
    <div class="rec-mrow" style="margin-top:34px">
    <article data-img="rec-sheet" style="position:relative;background:var(--paper);box-shadow:${SH(z)};padding:26px 16px 18px;color:#1C1C1C;font-family:var(--f-form);display:flex;flex-direction:column;min-height:520px"><div class="rec-mzoom">${sheet(p,z,true,me)}</div></article>
    <div role="tablist" aria-label="Record items" aria-orientation="vertical" class="rec-mtabs">${secList(d).map((x,k)=>`<button type="button" role="tab" class="rec-mtab" data-sec="${k}" data-img="rec-index" data-tint aria-selected="${k===recSec}" style="background-color:${k===recSec?'var(--paper)':ic}"><i>${pad(k+1)}</i>${x[1]}</button>`).join('')}</div></div>
    <div style="margin-top:40px;display:flex;justify-content:center">${cassetteLink(p, z, 'position:relative;transform:rotate(-6deg)', es)}</div>
  </div></div>`;
}

/* ----- 05 테이프 ----- */
let tapeSel = 0, tapeId = '';
pages.tapes = async id => {
  const p = await api.get(id); if(!p) return notFound();
  if(tapeId!==id){ tapeId=id; tapeSel=0; }
  drawTapes(p);
};
const tapeBody = (t,i) => safeColor(t.body) || TAPE_BODIES[i % TAPE_BODIES.length];
function bigTape(t, i, cn, es={}){
  const m = MEDIA[t.medium] ? t.medium : 'cas', body = tapeBody(t,i), no = pad(i+1), title = esc(t.title||'Untitled'), date = esc(t.date||'');
  const ts=es.tape||{}, lc=safeColor(t.lc)||safeColor(ts.lc)||'#F4F4F2', hf=tfont(t.font||ts.font), own=safeSrc(t.img), ds=own?` data-src="${esc(own)}"`:'', stk=tapeSticker(t.stk);
  const screw = pos => `<span class="deco" style="position:absolute;${pos};width:8px;height:8px;border-radius:50%;background:#8A8A8A"></span>`;
  const screws = screw('left:8px;top:8px')+screw('right:8px;top:8px')+screw('left:8px;bottom:8px')+screw('right:8px;bottom:8px');
  const win = w => `<span class="deco" style="position:absolute;left:50%;top:54px;transform:translateX(-50%);width:${w}px;height:42px;border-radius:21px;background:#2A2A2A;display:flex;align-items:center;justify-content:space-between;padding:0 10px"><span style="width:24px;height:24px;border-radius:50%;border:3px solid #E6E6E3"></span><span style="width:46px;height:16px;background:#4A4A48"></span><span style="width:24px;height:24px;border-radius:50%;border:3px solid #E6E6E3"></span></span>`;
  const base = 'position:relative;z-index:2;margin-left:24px;transform:rotate(-4deg);box-shadow:0 8px 16px rgba(0,0,0,0.3)';
  if(m==='vhs') return `<div data-img="tape-vhs"${ds} aria-hidden="true" style="${base};width:330px;height:190px;background:${body};border-radius:6px">
    <span style="position:absolute;left:20px;right:20px;top:14px;height:66px;background:${lc};border-radius:2px;color:#1C1C1C;padding:8px 12px;display:flex;flex-direction:column;justify-content:space-between">
      <span style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span data-fit style="font-family:${hf};font-weight:700;color:var(--hink,inherit);font-size:26px;line-height:1.25;white-space:nowrap;min-width:0">${title}</span><span style="font-size:9px;white-space:nowrap">${cn} · ${no}</span></span>
      <span style="display:flex;justify-content:space-between;border-top:1px solid #1C1C1C;padding-top:4px;font-size:9px"><span>VIDEO CASSETTE · SP</span><span>${date}</span></span></span>
    <span class="deco" style="position:absolute;left:62px;right:62px;top:96px;height:58px;background:#2A2A2A;border:3px solid #101010;border-radius:4px;display:flex;align-items:center;justify-content:space-between;padding:0 14px"><span style="width:40px;height:40px;border-radius:50%;background:#4A4440;box-shadow:inset 0 0 0 8px #3B3632"></span><span style="width:40px;height:40px;border-radius:50%;background:#4A4440;box-shadow:inset 0 0 0 14px #3B3632"></span></span>
    <span class="deco" style="position:absolute;left:18px;right:18px;bottom:12px;height:8px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 3px,transparent 3px 6px)"></span>${stk}</div>`;
  if(m==='cd') return `<div data-img="tape-cd"${ds} aria-hidden="true" style="${base};width:236px;height:212px;background:linear-gradient(135deg,#EEF0F2,#C9CDD1);border:1px solid rgba(0,0,0,.25);border-radius:3px;overflow:hidden">
    <span class="deco" style="position:absolute;left:0;top:0;bottom:0;width:16px;background:rgba(0,0,0,.12);border-right:1px solid rgba(0,0,0,.18)"></span>
    <span style="position:absolute;left:26px;right:12px;top:12px;bottom:12px;background:${lc};color:#1C1C1C;padding:12px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 0 0 1px rgba(0,0,0,.08)">
      <span data-fit style="font-family:${hf};font-weight:700;color:var(--hink,inherit);font-size:28px;line-height:1">${title}</span>
      <span class="deco" style="align-self:center;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle,#F4F4F2 0 10px,#C9CCD0 11px 14px,#E4E6E8 15px,#D3D6DA 70%,#BFC3C7 100%);box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)"></span>
      <span style="display:flex;justify-content:space-between;font-size:9px"><span>${cn} · ${no}</span><span>${date}</span></span></span>${stk}</div>`;
  const mini = m==='mini', w = mini?220:300, h = mini?140:190;
  return `<div data-img="tape-${m}"${ds} aria-hidden="true" style="${base};width:${w}px;height:${h}px;background:${body};border-radius:8px">${screws}
    <span style="position:absolute;left:${mini?16:22}px;right:${mini?16:22}px;top:${mini?12:16}px;height:${mini?92:118}px;background:${lc};border-radius:3px;color:#1C1C1C">
      <span style="position:absolute;left:12px;right:12px;top:8px;display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span data-fit style="font-family:${hf};font-weight:700;color:var(--hink,inherit);font-size:${mini?20:26}px;line-height:1.25;white-space:nowrap;min-width:0">${title}</span><span style="font-size:9px;white-space:nowrap">${cn} · ${no}</span></span>
      <span style="position:absolute;left:12px;right:12px;top:${mini?32:40}px;height:1px;background:#1C1C1C"></span>
      <span class="deco" style="position:absolute;left:12px;top:${mini?44:64}px;font-family:var(--f-narrow);font-weight:700;font-size:${mini?20:28}px;line-height:1">A</span>
      ${mini?`<span class="deco" style="position:absolute;left:50%;top:40px;transform:translateX(-50%);width:104px;height:32px;border-radius:16px;background:#2A2A2A;display:flex;align-items:center;justify-content:space-between;padding:0 8px"><span style="width:18px;height:18px;border-radius:50%;border:3px solid #E6E6E3"></span><span style="width:18px;height:18px;border-radius:50%;border:3px solid #E6E6E3"></span></span>`:win(148)}
      <span style="position:absolute;right:12px;top:${mini?74:102}px;font-size:9px">${date}</span></span>
    <span class="deco" style="position:absolute;left:${mini?48:66}px;right:${mini?48:66}px;bottom:0;height:${mini?24:34}px;background:rgba(0,0,0,0.35);clip-path:polygon(9% 0,91% 0,100% 100%,0 100%)"></span>${stk}</div>`;
}
function drawTapes(p){
  const me=canEdit(p), d=loc(p.data), es=effStyle(p), ts=es.tape||{}, tapes=d.tapes||[], cn=esc(d.caseNo||''), n=tapes.length;
  noteFonts(es); (p.data.tapes||[]).forEach(t=>{ if(t.font && FONTS[t.font]!==null && t.font in FONTS) wardFonts.add(t.font); }); loadFonts();
  if(tapeSel>=n) tapeSel=Math.max(0,n-1);
  const kinds=[...new Set(tapes.map(t=>MEDIA[t.medium]?t.medium:'cas'))];
  const what = n ? TT('{n} '+(kinds.length===1?MEDIA[kinds[0]][1]:'recordings'),{n}) : TT('no recordings');
  const offs=[[10,4],[4,10],[0,14],[12,2],[6,8],[2,12],[8,6],[14,0]];
  const H={cas:[56,32,24],vhs:[64,38,26],mini:[46,26,20],cd:[40,24,18]};
  const rows = tapes.map((t,i)=>{ const m=MEDIA[t.medium]?t.medium:'cas', on=i===tapeSel, o=offs[i%8], h=H[m], restricted=String(t.stamp||'').toUpperCase()==='RESTRICTED', dt=String(t.date||'');
    return `<div role="listitem" style="padding-left:${o[0]}%;padding-right:${o[1]}%"><button type="button" class="tp-row" data-img="row-${m}" data-t="${i}" aria-pressed="${on}" aria-label="Tape ${pad(i+1)}, ${esc(t.title)}" style="height:${h[0]}px;transform:translateX(${on?'-24px':'0'})">
      <span style="display:flex;align-items:center;height:100%;background:${tapeBody(t,i)};padding:0 12px;gap:12px"><span class="tp-lbl" style="height:${h[1]}px;background:${safeColor(t.lc)||safeColor(ts.lc)||'#F4F4F2'}"><span class="m">${cn} · ${pad(i+1)}</span><span class="t" data-fit style="font-size:${h[2]}px;font-family:${tfont(t.font||ts.font)};color:var(--hink,inherit)">${esc(t.title||'Untitled')}</span><span class="m" style="color:${dt.startsWith('[')?'#5C5C5C':'#1C1C1C'}">${esc(dt)}</span></span>
      <span aria-hidden="true" style="width:6px;height:6px;border-radius:50%;background:${restricted?'var(--accent)':'transparent'}"></span></span></button></div>`; }).join('');
  const t=tapes[tapeSel], m=t&&(MEDIA[t.medium]?t.medium:'cas');
  const sheetH = t ? `<div style="flex:1 1 420px;max-width:480px;display:flex;flex-direction:column;align-items:flex-start">${bigTape(t,tapeSel,cn,es)}
    <article data-img="tape-sheet" style="position:relative;z-index:1;margin-top:-40px;width:100%;background:var(--paper);box-shadow:0 1px 3px rgba(0,0,0,0.25);padding:64px 28px 26px;color:#1C1C1C;font-family:var(--f-form);transform:rotate(0.6deg)">
      <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2.5px solid #1C1C1C;padding-bottom:6px"><b style="font-size:13px;letter-spacing:.06em">TRANSCRIPT OF RECORDING</b><span style="font-size:9px">FORM AR-4</span></div>
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1.5px solid #1C1C1C;border-top:none">${[['TAPE',`${pad(tapeSel+1)} / ${pad(n)}`],[m==='cas'||m==='mini'?'SIDE':'MEDIUM',m==='cas'||m==='mini'?'A':MEDIA[m][2]],['DATE',esc(t.date||'')],['FILE',cn]].map(([k,v],j)=>`<div style="${j<3?'border-right:1px solid #1C1C1C;':''}padding:5px 8px 7px;min-width:0"><div style="font-size:8.5px;letter-spacing:.06em">${k}</div><div style="font-family:var(--f-type);font-size:14px;margin-top:3px;overflow-wrap:anywhere">${v}</div></div>`).join('')}</div>
      <div style="margin-top:16px;display:grid;grid-template-columns:58px minmax(0,1fr);font-size:8.5px;letter-spacing:.06em;border-bottom:1px solid #1C1C1C;padding-bottom:4px"><span>TIME</span><span>CONTENT</span></div>
      <div class="tr-grid">${(t.lines||[]).map(l=>`<span>${esc(l.time||'')}</span><span style="white-space:pre-wrap">${fmt(l.text)}</span>`).join('')}<span></span><span></span></div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:18px"><span style="font-size:8.5px;letter-spacing:.06em">TRANSCRIBED BY ________</span>
        ${t.stamp?`<span aria-hidden="true" style="border:2px solid var(--accent);color:var(--accent);padding:2px 9px;font-family:var(--f-mono);font-weight:600;font-size:11px;letter-spacing:.16em;transform:rotate(-7deg);opacity:.8;mix-blend-mode:multiply">${esc(t.stamp)}</span>`:''}</div></article></div>` : '';
  const f = mount('tapes','', `${header('wards')}<main class="mainw" style="${lookVars(es.look||{})}">
    <div class="crumb"><span><a href="#file/${esc(p.id)}">← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">${TT(P_WARDS)}${cn}\\${TT('AUDIO')}\\</span></span><span>${esc(fileName(nameOf(p)))} · ${what}</span></div>
    <div style="margin-top:clamp(48px,7vw,96px);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px 40px;border-bottom:1px solid var(--ink);padding-bottom:10px">
      <div style="display:flex;align-items:baseline;gap:16px;flex-wrap:wrap"><span style="font-family:var(--f-narrow);font-weight:700;font-size:20px;letter-spacing:.03em">${TT('AUDIO — {id}',{id:cn})}</span><span style="font-family:var(--f-hand);font-size:24px;line-height:1">${esc(nameOf(p))}</span></div>
      <span>${me?'<button class="mk" data-act="edit-tapes" style="margin-right:18px">[edit]</button>':''}${what}${kinds.length===1&&n?' · '+MEDIA[kinds[0]][2]:''} · ${TT('box {n} of {total}',{n:1,total:1})}</span></div>
    <div style="padding-top:56px;display:flex;flex-wrap:wrap;gap:56px 64px;align-items:flex-start">
      <div role="list" aria-label="Recordings for ${cn}" style="flex:1 1 480px;min-width:0;display:flex;flex-direction:column;gap:4px">${rows}<p style="margin:18px 0 0;color:var(--muted)">${n?'select a recording':'nothing recorded yet'}</p></div>
      ${sheetH}</div></main>${footer(txt('tapes-ft'), `${cn} · ${TT('box {n}',{n:1})}`)}`, es.images);
  $$('[data-t]',f).forEach(b=>b.onclick=()=>{ tapeSel=+b.dataset.t; drawTapes(p); });
  $('[data-act=edit-tapes]',f)?.addEventListener('click', ()=>editTapes(p));
}

/* ----- 06 공지 ----- */
let noticeSel = 0;
const noticesRaw = () => Array.isArray(S.notices) ? S.notices : DEFAULT_NOTICES;
const notices = () => loc(noticesRaw());
pages.notices = () => {
  const list=notices(); if(noticeSel>=list.length) noticeSel=Math.max(0,list.length-1);
  const tilts=['-0.6deg','0.4deg','-0.3deg','0.7deg','-0.5deg','0.3deg'], c=list[noticeSel];
  const paras = c ? String(c.body||'').split(/\n\s*\n/).filter(x=>x.trim()) : [];
  const fields = c ? String(c.fields||'').split('\n').filter(x=>x.trim()).map(l=>{ const i=l.indexOf('|'); return i<0?[l.trim(),'']:[l.slice(0,i).trim(),l.slice(i+1).trim()]; }) : [];
  const f = mount('notices','', `${header('notices')}<main class="mainw">
    <div class="crumb"><span><a href="#">← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">\\\\DOMUS\\NOTICES\\</span></span><span>${isAdmin()?'<button class="mk" data-act="edit-notice" style="margin-right:18px">[edit]</button>':''}${TT('{n} on file',{n:list.length})}</span></div>
    <div class="n-body" style="padding-top:clamp(48px,7vw,96px);display:flex;flex-wrap:wrap;gap:56px 72px;align-items:flex-start">
      <div class="n-rail" role="tablist" aria-label="Notices on file" style="flex:1 1 240px;max-width:300px;display:flex;flex-direction:column;gap:16px">${list.map((it,i)=>{ const on=i===noticeSel;
        return `<button class="n-strip" type="button" role="tab" data-n="${i}" data-img="n-strip" aria-selected="${on}" style="width:100%;display:flex;align-items:flex-start;gap:16px;padding:16px 18px 18px;background:${safeColor(it.paper)||'var(--paper)'};box-shadow:0 1px 2px rgba(0,0,0,0.2);color:var(--ink);text-align:left;transform:translateX(${on?'12px':'0'}) rotate(${tilts[i%6]});transition:transform 140ms ease-out">
          <span style="font-family:var(--f-narrow);font-weight:700;font-size:28px;line-height:.9;color:${on?'var(--accent)':'var(--ink)'}">${i+1}</span>
          <span style="display:flex;flex-direction:column;gap:6px"><span style="font-family:var(--f-type);font-style:italic;font-size:16px;line-height:1.15">${esc(it.kind)}</span><span style="font-family:var(--f-mono);font-size:10px;color:var(--muted)">${esc(it.ref)} · ${esc(it.dateShort)}</span></span></button>`; }).join('')}</div>
      ${c?`<article class="n-letter" data-img="n-letter" style="flex:999 1 600px;min-width:0;max-width:720px;position:relative;min-height:960px;background:var(--paper);box-shadow:0 2px 5px rgba(0,0,0,0.22),0 24px 50px -30px rgba(0,0,0,0.4);padding:52px 64px 48px 72px;color:#1C1C1C;display:flex;flex-direction:column;transform:rotate(-0.4deg)">
        <span class="deco" aria-hidden="true" style="position:absolute;left:24px;top:30%;width:12px;height:12px;border-radius:50%;background:var(--bg);box-shadow:inset 0 1px 2px rgba(0,0,0,0.35)"></span>
        <span class="deco" aria-hidden="true" style="position:absolute;left:24px;top:68%;width:12px;height:12px;border-radius:50%;background:var(--bg);box-shadow:inset 0 1px 2px rgba(0,0,0,0.35)"></span>
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:24px;font-family:var(--f-mono);font-size:10px;line-height:1.5">
          <span class="seal" data-img="seal" style="width:46px;height:46px;color:#161616">${sealSVG('sealRing2')}</span>
          <div style="text-align:right"><div style="font-family:var(--f-narrow);font-weight:700;font-size:15px;letter-spacing:.03em">DOMUS ORPHANAGE</div><div>OFFICE OF THE REGISTERED MANAGER</div><div>24, Domus Street, DoL Town</div></div></div>
        <div class="n-type" style="margin-top:56px;font-family:var(--f-type);font-size:14px;line-height:1.7;display:flex;flex-direction:column;gap:18px">
          <div style="display:flex;justify-content:space-between;gap:16px"><span>Ref. ${esc(c.ref)}</span><span>${esc(c.date)}</span></div>
          <div style="font-weight:700;letter-spacing:.08em;margin-top:18px">${esc(c.subject)}</div><div>${esc(c.salutation)}</div>
          ${paras.map(t=>`<p style="margin:0;white-space:pre-wrap">${fmt(t)}</p>`).join('')}
          ${fields.length?`<div style="display:flex;flex-direction:column;padding-left:28px">${fields.map(([k,v])=>`<div style="display:flex;align-items:baseline;gap:6px"><span style="white-space:nowrap">${esc(k)}</span><span style="flex:1 1 auto;border-bottom:1.5px dotted #8A8A8A;transform:translateY(-4px)"></span><span style="text-align:right">${fmt(v)}</span></div>`).join('')}</div>`:''}</div>
        <div class="n-sign" style="margin-top:auto;padding-top:56px;display:flex;justify-content:space-between;align-items:flex-end;gap:24px">
          <div style="font-family:var(--f-type);font-size:14px;line-height:1.5"><div style="font-family:var(--f-hand);font-weight:700;font-size:36px;line-height:1;color:#22305F">${txt('sign')}</div><div>${txt('sign')}</div><div>${txt('sign-role')}</div></div>
          ${c.stamp?`<span aria-hidden="true" style="border:2px solid var(--accent);color:var(--accent);padding:3px 12px;font-family:var(--f-mono);font-weight:600;font-size:14px;letter-spacing:.2em;transform:rotate(-8deg);opacity:.78;mix-blend-mode:multiply">${esc(c.stamp)}</span>`:''}</div></article>`:'<p class="mute">no notices on file</p>'}
    </div></main>${footer(txt('notices-ft'), txt('office'))}`);
  $$('[data-n]',f).forEach(b=>b.onclick=()=>{ noticeSel=+b.dataset.n; pages.notices(); });
  $('[data-act=edit-notice]',f)?.addEventListener('click', ()=>editNotices());
};

/* ----- 07 NPC 스크립트 -----
   내용은 하나(S.npcs)이고, 시안 네 가지 형식으로 바꿔 볼 수 있음:
   viewer(07) · register(A) · explorer(B) · terminal(C). 형식을 정하면 관리자 패널에서 기본값과 전환 표시를 정함. */
/* 형식: [키, 이름]. 화면에는 앞에 A · B · C · D가 차례로 붙음 */
/* A(viewer)·B(register)는 다른 용도로 쓰려고 보관만 함(scriptV · scriptA 함수). 스크립트·Q&A에는 C·D만 연결 */
const SCRIPT_FORMATS = [['explorer','explorer'],['terminal','terminal']];
const FMT_LETTER = {viewer:'A', register:'B', explorer:'C', terminal:'D'};
const fmtLabel = k => FMT_LETTER[k]+' '+T(k);
const EV_FULL = '[Narration, as written in the game. A passage runs as long as it needs and keeps its own paragraph breaks — nothing is cut down to a summary.]\n\n[Second paragraph — setting, movement, what the ward sees and hears.]\n\nBAILEY: [line]\nWARD: [line]\nBAILEY: [line, as long as it runs]\n\n[Narration continues.]\n\nIF [condition]\n[The passage reads differently here.]\n\n> [choice] -> E02\n> [choice] -> E09';
const EV = (group, full) => ({group, title:'[Event title]', where:'[location]', when:'[time]', needs:'[condition]', passage:full?'[name]':'', text:full?EV_FULL:'[Full text of the event.]\nBAILEY: [line]'});
const DEFAULT_NPCS = [
  {name:'BAILEY', role:'Caretaker, Domus Orphanage', place:'Domus Orphanage', edit:'[date]', source:'DoL (vanilla) [version]', 
   profile:'[Who Bailey is, how Bailey runs the orphanage, what every ward should know — written out at whatever length it takes.]\n\n[More paragraphs as needed.]',
   events:[EV('FIRST MEETING',1),EV('FIRST MEETING',1),...Array.from({length:6},()=>EV('RECURRING')),...Array.from({length:3},()=>EV('CONDITIONAL')),EV('DIALOGUE POOL'),EV('OUTCOMES'),EV('OUTCOMES')]},
  ...[['ROBIN','Domus Orphanage'],['WHITNEY','School'],['KYLAR','School'],['SYDNEY','Temple'],['EDEN','Forest'],['ALEX','Farm'],['AVERY','Town'],['GREAT HAWK','Moor'],['BLACK WOLF','Forest'],['HARPER','Hospital'],['LEIGHTON','School']]
    .map(([name,place])=>({name, role:'[ROLE]', place, edit:'', source:'', relations:'', profile:'', events:[]}))
];
const npcsRaw = () => Array.isArray(S.npcs) ? S.npcs : DEFAULT_NPCS;
/* 따로 저장한 스크립트를 불러와 기억해 둠: counts(NPC별 수), list[npc](제목 등), full[id](본문까지), from[id](이 스크립트로 이어지는 것), find[q] */
const SCR = {counts:null, idx:null, list:{}, full:{}, from:{}, find:{}, busy:{}};
/* 스크립트는 한 번만 저장: npc 칸 = 'place:장소', head.chars = 나오는 NPC(태그), head.lead = 주인공 NPC. 보기는 NPC로 / 장소로 */
let scriptBy = null;
const byNow = () => { if(!scriptBy){ try { scriptBy=localStorage.getItem('domus-script-by'); } catch(e){} } return scriptBy==='place'?'place':'npc'; };
const OTHER_G = 'OTHER SCENES';
const placeKey = v => String(v||'').startsWith('place:');
const placeName = k => String(k||'').replace(/^place:/,'').replace(/_/g,' ').toUpperCase();
/* 묶음 순서: 변환기 순서(gord) → 큰 묶음 → 이름. OTHER SCENES는 맨 끝 */
const foldGroups = (evs, n) => { const cc={}, go={}, GO=n?.gorder||[], SO=n?.sorder||{}, oi=g=>{ const i=GO.indexOf(g); return i<0?1e9:i; }, si=e=>{ const l=SO[e.group]; if(!l) return 1e9; const i=l.indexOf(e._id); return i<0?1e9:i; }; evs.forEach(e=>{ cc[e.group]=(cc[e.group]||0)+1; const g=+e._gord; if(!isNaN(g)&&e._gord!==''&&e._gord!=null) go[e.group]=Math.min(go[e.group]??1e9,g); });
  return evs.sort((a,b)=>oi(a.group)-oi(b.group) || (a.group===OTHER_G)-(b.group===OTHER_G) || (go[a.group]??1e9)-(go[b.group]??1e9) || cc[b.group]-cc[a.group] || (a.group<b.group?-1:a.group>b.group?1:0) || si(a)-si(b) || (a._ord||0)-(b._ord||0)); };
let scriptWho = 'all';
let scriptFil = '';   /* find 옆 filter: c:등장인물 · p:장소키 · e(event) */   /* NPC로 보기 필터: all · app(나오는 것만) · ment(mentioned만) */
const low = v => String(v||'').trim().toLowerCase();
const nameKeys = n => [L(n.name,'en'),L(n.name,'ko')].map(v=>String(v||'').trim().toLowerCase()).filter(Boolean);
/* 묶음·순서가 NPC마다 다를 때: "Bailey=ORPHANAGE | Eden=CABIN LIFE" 에서 이 NPC 것만 */
const perNpc = (v, ks) => { v=String(v??''); if(!v.includes('=')) return v; for(const p of v.split('|')){ const i=p.indexOf('='); if(i>0 && ks.includes(low(p.slice(0,i)))) return p.slice(i+1).trim(); } return ''; };
const grpShow = v => { v=String(v??''); return v.includes('=') ? v.split('|')[0].replace(/^[^=]*=/,'').trim() : v; };
const idxForNpc = n => { const ks=nameKeys(n), out=[];
  (SCR.idx||[]).forEach(r0=>{ const r={...r0, grp:(n.gmap&&n.gmap[r0.id])||perNpc(r0.grp,ks), gord:perNpc(r0.gord,ks)}; const app=(n.id&&r.npc===n.id) || (r.chars||[]).some(c=>ks.includes(low(c))), men=!app && (r.ment||[]).some(c=>ks.includes(low(c)));
    if(!app && !men) return; if(scriptWho==='app' && !app) return; if(scriptWho==='ment' && !men) return;
    if(scriptFil){ const t=scriptFil[0], v=scriptFil.slice(2); if(t==='c' && !(r.chars||[]).some(x=>low(x)===v)) return; if(t==='p' && r.npc!==v) return; if(t==='e' && !r.ev) return; }
    const ev=rowEv(r); if(men) ev._ment=1; if(r.ev) ev._ev=1; if(!r.grp && r.lead && !ks.includes(low(r.lead))) ev._lead=String(r.lead).toUpperCase(); out.push(ev); });
  return out; };
/* ===== ENTRIES 필터: 목록에 보일 NPC만 체크 (이 브라우저에 기억). 아무것도 안 고르면 모두 보임 ===== */
const sfKey = n => n.id || 'n:'+low(L(n.name,'en'));
const SF = {open:false, set:new Set((()=>{ try { return JSON.parse(localStorage.getItem('domus-entries-npc')||'[]'); } catch(e){ return []; } })())};
const sfSave = () => { try { localStorage.setItem('domus-entries-npc', JSON.stringify([...SF.set])); } catch(e){} };
const sfOn = () => byNow()==='npc' && SF.set.size>0;
const sfShow = n => !sfOn() || SF.set.has(sfKey(n));
const FUNNEL = '<svg class="ic" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1.5h10L7.2 6.3V10.5L4.8 9.3V6.3Z" fill="currentColor" fill-opacity="var(--sf-fill,0)" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/></svg>';
const sfBtn = () => byNow()==='npc' ? `<button type="button" class="lk sf-btn${sfOn()?' on':''}" data-sf aria-expanded="${SF.open}" title="${esc(T('show NPCs'))}" aria-label="${esc(T('show NPCs'))}">${FUNNEL}${sfOn()?` ${SF.set.size}`:''}</button>` : '';
const sfPop = list => !SF.open || byNow()!=='npc' ? '' : `<div class="sf-pop" role="dialog" aria-label="${esc(T('show NPCs'))}"><div class="sf-top"><span>${esc(T('SHOW NPCS'))}${sfOn()?` · ${SF.set.size}`:''}</span><span>${sfOn()?`<button type="button" class="lk" data-sfclr>${esc(T('show all'))}</button> `:''}<button type="button" class="lk b-x" data-sfx aria-label="close">${esc(T('close'))} ✕</button></span></div>
  <div class="sf-body">${list.map((n,k)=>`<label><input type="checkbox" data-sfk="${esc(sfKey(n))}" ${SF.set.has(sfKey(n))?'checked':''}> <span>${pad(k+1,3)} ${esc(n.name)}</span> <span class="mute">${n._count}</span></label>`).join('')}</div></div>`;
const sfRe = () => { const b=document.querySelector('.sf-body'), y=b?b.scrollTop:0; const list=npcs();
  if(sfOn() && list[scriptSel] && !sfShow(list[scriptSel])){ const k=list.findIndex(sfShow); if(k>=0){ scriptSel=k; scriptEv=0; if(location.hash!=='#script/'+k){ location.hash='#script/'+k; return; } } }
  scrRerender(); const b2=document.querySelector('.sf-body'); if(b2) b2.scrollTop=y; };
document.addEventListener('click', e=>{ const t=e.target; if(!t.closest) return;
  if(t.closest('[data-sf]')){ SF.open=!SF.open; sfRe(); return; }
  if(t.closest('[data-sfclr]')){ SF.set.clear(); sfSave(); sfRe(); return; }
  if(t.closest('[data-sfx]')){ SF.open=false; sfRe(); return; }
  if(SF.open && !t.closest('.sf-pop')){ SF.open=false; sfRe(); } });
document.addEventListener('change', e=>{ const x=e.target; if(!x.matches || !x.matches('[data-sfk]')) return; if(x.checked) SF.set.add(x.dataset.sfk); else SF.set.delete(x.dataset.sfk); sfSave(); sfRe(); });
document.addEventListener('keydown', e=>{ if(e.key==='Escape' && SF.open){ SF.open=false; sfRe(); } });
/* 목록에 붙는 작은 표시: (주요 NPC) · mentioned */
const evTags = e => `${e._lead?` <span class="ev-tg">(${esc(e._lead)})</span>`:''}${e._ment?` <span class="ev-tg ev-m">mentioned</span>`:''}${e._ev?` <span class="ev-tg ev-e">event</span>`:''}${verTag(e)}`;
/* 게임 버전 표시 (업데이트 도구가 넣은 Since · Updated · Removed).
   보기 설정 changes: latest = 사이트에 들어온 가장 최근 게임 버전의 변경만 / all = 모든 버전 / hide */
let chgShow = null;
const chgMode = () => { if(chgShow===null){ let v=null; try { v=localStorage.getItem('domus-chg'); } catch(e){} chgShow=v==='off'?'off':v==='all'?'all':/^v:/.test(v||'')?v:'last'; } return chgShow; };
const chgOn = () => chgMode()!=='off';
/* 버전 비교: 0.5.14.1 sneaky 는 0.5.14.1 정식보다 앞 */
const verKey = v => { const n=String(v||'').match(/\d+/g)||[]; return [...n.map(Number), /sneaky|beta/i.test(v)?0:1]; };
const verCmp = (a,b) => { const x=verKey(a), y=verKey(b); for(let i=0;i<Math.max(x.length,y.length);i++){ const d=(x[i]??-1)-(y[i]??-1); if(d) return d; } return 0; };
let verTop = null; /* SCR.idx 가 바뀌면 다시 셈 */
const siteVers = () => { const idx=SCR.idx; if(!idx) return []; if(verTop && verTop.idx===idx) return verTop.all; const set=new Set();
  idx.forEach(r=>[r.upd||r.head?.upd, r.since||r.head?.since, r.rem||r.head?.rem].forEach(v=>{ if(v) set.add(v); })); const all=[...set].sort((a,b)=>verCmp(b,a)); verTop={idx, all}; return all; };
const latestVer = () => siteVers()[0]||'';
/* latest = 사이트에 들어온 가장 최근 게임 버전 / v:버전 = 그 버전만 / all / off */
const verShown = v => { const m=chgMode(); if(m==='off' || !v) return false; if(m==='all') return true; if(m.startsWith('v:')) return verCmp(v,m.slice(2))===0; const t=latestVer(); return !t || verCmp(v,t)===0; };
const verTag = e => e._rem ? (verShown(e._rem)?` <span class="ev-tg ev-rm" title="${esc(TT('removed from the game in {v}',{v:e._rem},1))}">${esc(TT('removed {v}',{v:e._rem},1))}</span>`:'')
  : e._upd && verShown(e._upd) ? ` <span class="ev-tg ev-up" title="${esc(TT('changed in {v}',{v:e._upd},1))}">${esc(TT('updated {v}',{v:e._upd},1))}</span>` : e._since && verShown(e._since) ? ` <span class="ev-tg ev-up">${esc(TT('new {v}',{v:e._since},1))}</span>` : '';
/* 바뀐 곳 표시. 기록(hist)은 버전마다 {v, s 장면, o 이전 줄, n 새 줄}이 쌓임 (n 이 비면 빠진 줄, a/b = 그 자리 앞/뒤 줄, k = scene+ / scene-).
   한 줄의 변경을 새것부터 거슬러 이음(이번 n = 지금 줄 → 그 o = 앞 버전의 n …).
   새 줄·다시 쓴 줄 = 줄 전체 형광펜, 고친 줄 = 바뀐 낱말만 형광펜, 빠진 줄 = 왼쪽 여백 표시. 글 안에는 꼬리표를 넣지 않음(시작 위치 그대로).
   눌러서 이전 문장을 봄. 표시 기호는 rich() 뒤에 chgHTML이 태그로 바꿈 */
const CU='\u2063', CHG_O=CU+'c'+CU, CHG_C=CU+'/c'+CU, OLD_O=CU+'o'+CU, OLD_C=CU+'/o'+CU, W_O=CU+'w'+CU, W_C=CU+'/w'+CU, X_O=CU+'x'+CU, X_C=CU+'/x'+CU;
const chgPre = /^(\|*\s*(?:\[[^\]]*\]\s*|⟦[^⟧]*⟧\s*)*)([\s\S]*)$/, chgStrip = t => String(t||'').replace(/^\|*\s*(?:\[[^\]]*\]\s*|⟦[^⟧]*⟧\s*)*/,'');
const chgChain = (hs, line) => { const out=[], used=new Set(); let cur=String(line).trim();
  for(let k=hs.length-1;k>=0 && cur;k--){ if(used.has(k) || !hs[k].n || String(hs[k].n).trim()!==cur) continue; out.push(hs[k]); used.add(k); cur=String(hs[k].o||'').trim(); k=hs.length; }
  return out; };
const chgHist = (head, sid) => (Array.isArray(head?.hist)?head.hist:[]).filter(x=>String(x.s)===String(sid));
const chgLines = t => String(t||'').split('\n').map((l,i)=>l.trim()?i:-1).filter(i=>i>=0);
const chgAligned = (en, tx) => { const a=chgLines(en), b=chgLines(tx); return a.length>0 && a.length===b.length; };
const isOptLine = l => /^>\s?/.test(String(l||'').trim());
/* 낱말 단위 비교: 새 줄·옛 줄에서 다른 낱말에 표시. 바뀐 정도: added / punctuation / edited / rewritten */
const wTok = t => String(t||'').split(/(\s+)/).filter(x=>x!=='');
const wKey = x => x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
function wDiff(o, n){ const a=wTok(o), b=wTok(n), A=a.filter(x=>x.trim()), B=b.filter(x=>x.trim()); const N=A.length, M=B.length;
  if(N*M>60000) return {n, o, kind:'rewritten'};
  const d=Array.from({length:N+1},()=>new Uint16Array(M+1)); for(let i=N-1;i>=0;i--) for(let j=M-1;j>=0;j--) d[i][j]=A[i]===B[j]?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);
  const ka=new Set(), kb=new Set(); let i=0,j=0; while(i<N&&j<M){ if(A[i]===B[j]){ i++; j++; } else if(d[i+1][j]>=d[i][j+1]) ka.add(i++); else kb.add(j++); } while(i<N) ka.add(i++); while(j<M) kb.add(j++);
  const mark=(toks,set,O,C)=>{ let k=-1; return toks.map(x=>{ if(!x.trim()) return x; k++; return set.has(k)?O+x+C:x; }).join(''); };
  const punct=A.map(wKey).join(' ')===B.map(wKey).join(' '), ratio=kb.size/Math.max(1,M);
  return {n:mark(b,kb,W_O,W_C), o:mark(a,ka,X_O,X_C), kind:punct?'punctuation':ratio>0.6?'rewritten':'edited'}; }
/* 한 줄 감싸기. kind: added · rewritten(줄 전체) / edited · punctuation(낱말만) / k = 다른 언어 칸(영어가 바뀜) */
const chgCut = t => { const i=String(t).indexOf('{='); return i>=0?String(t).slice(0,i):String(t); };   /* {= 공유 글} 앞까지만 표시 */
const chgWrap = (l, c, k) => { const m=l.match(chgPre), pre=m?m[1]:'', full=m?m[2]:l, body=chgCut(full), rest=full.slice(body.length); if(!body.trim()) return l;
  const first=c[0], ob=chgCut(chgStrip(first.o)), added=!ob.trim(), wd=added||k?null:wDiff(ob, body), kind=added?'added':(wd?wd.kind:'edited');
  const shown=wd?wd.n:body, olds=c.map((x,i)=>{ const ob=chgStrip(x.o); const od=i===0&&wd?wd.o:ob; return x.v+'\u2064'+(od||'')+(k&&!i?'\u2064'+chgStrip(x.n):''); }).join('\u2065');
  return pre+CHG_O+(k?'k':'')+kind+'|'+first.v+CU+shown+CHG_C+OLD_O+olds+OLD_C+rest; };
const chgAll = (text, v) => String(text).split('\n').map(l=>{ const m=l.match(chgPre), pre=m?m[1]:'', full=m?m[2]:l, body=chgCut(full); return body.trim()?pre+CHG_O+'n'+'added|'+v+CU+body+CHG_C+full.slice(body.length):l; }).join('\n');
function markChanged(text, head, sid, enText){ if(chgMode()==='off') return text; const hs=chgHist(head, sid); if(!hs.length) return text;
  const add=hs.find(x=>x.k==='scene+' && verShown(x.v)); if(add) return chgAll(text, add.v);   /* 새 장면: 전부 형광펜 */
  const pick=l=>{ const c=chgChain(hs,l); return c.length && verShown(c[0].v) ? c : null; };
  if(LANG==='en'){ const raw=String(text).split('\n'), ls=raw.map(l=>{ const c=pick(l); return c?chgWrap(l,c,0):l; });
    /* 빠진 줄: 그 자리 앞 줄(a) 끝(맨 앞이면 뒤 줄 b 앞)에 왼쪽 여백 표시 */
    hs.filter(x=>!x.n && !x.k && !isOptLine(x.o) && verShown(x.v)).forEach(x=>{ const anc=String(x.a||x.b||'').trim(); let at=raw.findIndex(l=>l.trim()===anc); if(at<0) at=x.a?raw.length-1:0;
      const tag=CHG_O+'r'+'removed|'+x.v+CU+CHG_C+OLD_O+x.v+'\u2064'+chgStrip(x.o)+OLD_C; ls[at]=x.a?ls[at]+tag:tag+ls[at]; });
    return ls.join('\n'); }
  if(!chgAligned(enText, text)) return text;   /* 줄 수가 다르면 sceneChg 가 왼쪽 여백 막대로 */
  const el=String(enText).split('\n'), kl=String(text).split('\n'), ei=chgLines(enText), ki=chgLines(text);
  ei.forEach((i,j)=>{ const c=pick(el[i]); if(c) kl[ki[j]]=chgWrap(kl[ki[j]],c,1); }); return kl.join('\n'); }
const KIND_T = {added:'added in {v}', edited:'edited in {v}', rewritten:'rewritten in {v}', punctuation:'punctuation changed in {v}', removed:'a line was removed here in {v}'};
const chgHTML = h => String(h)
  .replace(/\u2063c\u2063(k|r|n)?(\w+)\|([^\u2063]*)\u2063/g,(m0,k,kind,v)=>{ const cls=k==='r'?'vc vc-r':k==='k'?'vc vc-k':(kind==='edited'||kind==='punctuation')?'vc vc-ed':'vc';
    const tip=TT(KIND_T[kind]||'changed in {v}',{v},1);
    return `<mark class="${cls}" ${k==='n'?'':'tabindex="0" '}data-tip="${esc(tip)}">`; })
  .replace(/\u2063\/c\u2063/g,'</mark>')
  .replace(/\u2063w\u2063/g,'<b class="vc-w">').replace(/\u2063\/w\u2063/g,'</b>').replace(/\u2063x\u2063/g,'<b class="vc-x">').replace(/\u2063\/x\u2063/g,'</b>')
  .replace(/\u2063o\u2063([\s\S]*?)\u2063\/o\u2063/g,(m0,b)=>{ const es=b.split('\u2065').map(x=>x.split('\u2064'));
    const now=es[0][2]!==undefined?`<span class="vc-e"><span class="vc-v">${esc(T('English now'))}</span><span class="vc-t">${es[0][2]||'—'}</span></span>`:'';
    return `<span class="vc-old" hidden>${now}${es.map((e,i)=>`<span class="vc-e${i?' vc-more':''}"${i?' hidden':''}><span class="vc-v">${esc(TT('before {v}',{v:e[0]},1))}</span><span class="vc-t">${e[1]||esc(T('(no line here)'))}</span></span>`).join('')}${es.length>1?`<button type="button" class="lk vc-mb">${esc(TT('earlier versions ({n})',{n:es.length-1},1))}</button>`:''}</span>`; });
const chgRaw = (e, sid) => (SCR.full[e._id]?.body?.scenes||[]).find(x=>String(x.id)===String(sid));
const chgEn = (e, sid) => { const sc=chgRaw(e,sid); return sc?String(LGet(sc.text,'en')||''):''; };
/* 다른 언어 칸에서 영어 줄과 짝을 못 맞추면: 글 왼쪽 여백에 막대 하나, 누르면 영어 변경 목록 */
const sceneChg = (e, sid, text) => { if(!chgOn() || LANG==='en') return null; const head=SCR.full[e._id]?.head||{}; const all=chgHist(head, sid).filter(x=>verShown(x.v));
  if(!all.length || all.some(x=>x.k==='scene+')) return null; const hs=all.filter(x=>!x.k && !isOptLine(x.n||x.o)); if(!hs.length || chgAligned(chgEn(e,sid), text)) return null;
  const v=hs[hs.length-1].v;
  return {bar:`<button type="button" class="vc-gut" title="${esc(TT('English changed in {v} · click to see',{v},1))}" aria-label="${esc(TT('English changed in {v} · click to see',{v},1))}"></button>`,
    list:`<span class="vc-old vc-list" hidden>${hs.map(x=>`<span class="vc-e"><span class="vc-v">${esc(x.v)} · ${esc(T(x.n?'now':'removed'))}</span><span class="vc-t">${rich(chgStrip(x.n||x.o))}</span>${x.n&&chgStrip(x.o)?`<span class="vc-v">${esc(T('before'))}</span><span class="vc-t">${rich(chgStrip(x.o))}</span>`:''}</span>`).join('')}</span>`}; };
/* 선택지: 새로 생김 = 칸 연한 노랑, 문구 바뀜 = (영어) 바뀐 낱말 형광펜 + 왼쪽 여백 표시 */
const optKey = t => wKey(String(t||'').replace(/^>\s?/,'').replace(/\s*→.*$/,'').replace(/⟦[^⟧]*⟧/g,'').replace(/\[[^\]]*\]/g,''));
const optChg = (e, sid, o) => { if(!chgOn() || o.k!=='c') return null; const raw=chgRaw(e,sid)?.choices?.[o.i]; if(!raw) return null; const en=optKey(LGet(raw.text,'en')); if(!en) return null;
  const hs=chgHist(SCR.full[e._id]?.head, sid).filter(x=>x.n && isOptLine(x.n) && verShown(x.v)); const x=hs.reverse().find(x=>optKey(x.n).startsWith(en)); if(!x) return null;
  const ot=String(x.o||'').replace(/^>\s?/,'').replace(/\s*→.*$/,'').replace(/⟦[^⟧]*⟧/g,'').trim();
  if(!isOptLine(x.o) || !ot) return {cls:' vc-opt', tip:T('new choice')+' · '+TT('added in {v}',{v:x.v},1)};
  const wd=LANG==='en'?wDiff(ot, String(LGet(raw.text,'en'))):null;
  return {cls:' vc-opt-ed', tip:TT('edited in {v}',{v:x.v},1)+' · '+TT('before: {x}',{x:ot},1), text:wd?wd.n:null}; };
/* 이 선택지 뒤(그 장면부터 이어지는 장면들)에 바뀐 곳이 있으면 선택지 칸을 연노랑으로 */
const pathChg = (e, to) => { if(!chgOn() || !to) return false; if(to[0]==='@'){ const r=(SCR.idx||[]).find(x=>x.id===to.slice(1)); return !!(r && ((r.upd&&verShown(r.upd))||(r.since&&verShown(r.since)))); } if(to[0]==='!') return false;
  const row=SCR.full[e._id]; if(!row) return false; const sc=row.body?.scenes||[], hd=row.head||{};
  const ch=new Set((Array.isArray(hd.hist)?hd.hist:[]).filter(x=>verShown(x.v) && x.s!=='title' && x.s!=='*').map(x=>String(x.s)));
  if(!ch.size) return false; const seen=new Set(), st=[String(to)];
  while(st.length){ const id=st.pop(); if(seen.has(id)) continue; seen.add(id); if(ch.has(id)) return true; const c=sc.find(x=>String(x.id)===id); if(!c) continue;
    [...(c.choices||[]), ...(c.outs||[])].forEach(o=>{ if(o.to && !/^[@!]/.test(o.to)) st.push(String(o.to)); }); if(c.next && !/^[@!]/.test(c.next)) st.push(String(c.next)); }
  return false; };
/* 제목이 바뀌면 제목에 형광펜, 누르면 이전 제목 */
const titleChg = (e, html) => { if(!chgOn() || !e?._id) return html; const th=chgHist(SCR.full[e._id]?.head,'title').filter(x=>verShown(x.v)); if(!th.length) return html; const x=th[th.length-1];
  return `<mark class="vc" tabindex="0" data-tip="${esc(TT('title changed in {v}',{v:x.v},1))}">${html}</mark><span class="vc-old" hidden><span class="vc-e"><span class="vc-v">${esc(TT('before {v}',{v:x.v},1))}</span><span class="vc-t">${esc(x.o)}</span></span></span>`; };
/* 글 맨 아래: 빠진 장면 */
const docChg = e => { if(!chgOn()) return ''; const hd=SCR.full[e._id]?.head||{};
  const gone=chgHist(hd,'*').filter(x=>x.k==='scene-' && verShown(x.v)); if(!gone.length) return '';
  return `<div class="pl-chg"><button type="button" class="lk vc-lb">${esc(TT('{n} scene(s) removed in {v}',{n:gone.length,v:gone[gone.length-1].v},1))}</button><span class="vc-old vc-list" hidden>${gone.map(x=>`<span class="vc-e"><span class="vc-v">${esc(x.v)}</span><span class="vc-t">${rich(chgStrip(x.o))}</span></span>`).join('')}</span></div>`; };
/* 한국어 등: 번역이 영어보다 짧으면(번역 중) 나머지 줄은 영어로 이어서 보임. 게임이 바뀐 장면은 sceneChg 막대로 알림 */
const koFill = (e, sid, text) => { if(LANG==='en') return text; const sc=chgRaw(e,sid); if(!sc) return text; const en=String(LGet(sc.text,'en')||''), tx=String(LGet(sc.text,LANG)||'');
  if(!tx.trim() || !en.trim() || chgHist(SCR.full[e._id]?.head, sid).some(x=>!isOptLine(x.n||x.o))) return text; const a=chgLines(en), b=chgLines(tx); if(b.length>=a.length) return text;
  const el=en.split('\n'); return String(text).replace(/\s+$/,'')+'\n\n'+el.slice(a[b.length]).join('\n'); };
const placeList = () => { const m=new Map(); (SCR.idx||[]).forEach(r=>{ if(!placeKey(r.npc)) return; if(!m.has(r.npc)) m.set(r.npc,[]); m.get(r.npc).push(r); });
  return [...m.entries()].sort((a,b)=>a[0]<b[0]?-1:1).map(([k,rows])=>{ const evs=foldGroups(rows.map(r=>({...rowEv(r), group:String(r.lead||(r.chars||[])[0]||'NO NPC').toUpperCase(), _gord:''})));
    return {name:placeName(k), id:k, role:'', place:'', profile:'', edit:'', events:evs, _loaded:true, _count:evs.length, _place:1}; }); };
const scrRerender = () => { const r=location.hash.replace(/^#\/?/,'').split('/'); if(page==='script' && (r[0]==='script'||r[0]==='qa')){ const y=window.scrollY; pages[r[0]](r[1]); window.scrollTo(0,y); } };
function scrNeed(key, fn){ if(SCR.busy[key]) return; SCR.busy[key]=1; Promise.resolve().then(fn).catch(e=>console.error('scripts', e)).finally(()=>{ delete SCR.busy[key]; scrRerender(); }); }
/* 탐색기 편집 창은 한 번에 하나. 고친 내용이 있으면 다른 곳으로 갈 때 물어봄 */
const scrEdOpen = () => !!(scrEd || scrNew || scrRen!==null || qaEd || qaNew || prEd);
const scrDirty = () => (scrEdOpen() && (!!document.querySelector('.b-win[data-moved]') || $$('.b-win .b-panes input[type=text], .b-win .b-panes textarea').some(x=>x.value!==x.defaultValue))) || (typeof conDirty==='function' && conDirty());
const scrClose = () => { scrEd=null; scrNew=null; scrRen=null; qaEd=null; qaNew=null; prEd=false; if(typeof conDrop==='function') conDrop(); };
const scrAsk = () => !scrDirty() || confirm('저장하지 않은 내용이 있습니다. 버릴까요?');
const scrLeave = () => { if(!scrAsk()) return false; scrClose(); return true; };
const scrG = fn => function(e){ if(!scrLeave()){ if(e?.target?.tagName==='SELECT'){ const o=[...e.target.options].findIndex(x=>x.defaultSelected); if(o>=0) e.target.selectedIndex=o; } return; } return fn.apply(this, arguments); };
const scrDrop = npc => { delete SCR.list[npc]; SCR.counts=null; SCR.idx=null; SCR.find={}; SCR.from={}; Object.keys(SCR.full).forEach(id=>{ if(SCR.full[id].npc===npc) delete SCR.full[id]; }); };
const rowEv = r => ({...loc(r.head||{title:r.title, chars:r.chars||[], lead:r.lead, where:r.where}), ...(SCR.full[r.id]?loc(SCR.full[r.id].head||{}):{}), group:String(r.grp||(placeKey(r.npc)?OTHER_G:'EVENTS')).toUpperCase(), _id:r.id, _ord:r.ord, _gord:r.gord, _since:r.since||r.head?.since, _upd:r.upd||r.head?.upd, _rem:r.rem||r.head?.rem});
const npcs = () => { const raw=npcsRaw(); return loc(raw).map((n,i)=>{ const id=raw[i].id||'', legacy=(n.events||[]).map(e=>({...e,_legacy:1})), rows=SCR.idx?foldGroups(idxForNpc(raw[i]), raw[i]):[];
  return {...n, id, events:[...legacy, ...rows], _loaded:!!SCR.idx, _count:legacy.length+rows.length}; }); };
const evId = k => 'E'+pad(k+1);
const isWritten = n => !!(String(n.profile||'').trim() || (n.events||[]).length || n._count);
const groupsOf = n => { const g=[]; (n.events||[]).forEach((e,k)=>{ const name=(e.group||'EVENTS').toUpperCase(); let x=g.find(y=>y.name===name); if(!x){ x={name,events:[]}; g.push(x); } x.events.push({...e, id:evId(k), k}); }); return g; };
const meta = e => [e.where, e.when, e.needs&&TT('requires {x}',{x:e.needs},1), e.passage&&TT('passage {x}',{x:e.passage},1)].filter(x=>String(x||'').trim()).map(esc).join(' · ');
let scriptSel = 0, scriptEv = 0, scriptQ = '';
let scrEd = null, scrRen = null, scrNewGrp = null, scrNew = null, qaEd = null, qaNew = null, prEd = false; /* scrNew: + 로 연 새 스크립트 입력 {k, grp} */ /* 탐색기 안에서 고치는 스크립트 id, 묶음 이름을 고치는 NPC 번호 */
let scriptFmt = null;
const fmtNow = () => 'explorer';   /* 이제 C(explorer)만 씀. D(terminal)는 A·B처럼 보관만(scriptC 함수) */
const fmtNowOld = () => { if(!scriptFmt){ try { scriptFmt=localStorage.getItem('domus-script-format'); } catch(e){} } const f=scriptFmt||S.scriptFormat||'explorer'; return SCRIPT_FORMATS.some(x=>x[0]===f)?f:SCRIPT_FORMATS.some(x=>x[0]===S.scriptFormat)?S.scriptFormat:'explorer'; };

/* 본문 표기: 빈 줄 = 문단, "BAILEY: 대사", "IF 조건" 다음 줄들 = 조건 상자, "> 선택지 -> E05", [ 로 시작 = 빈칸 */
function parseText(t){
  const L=String(t||'').split('\n'), out=[]; let i=0; const say=/^([A-Z][A-Z0-9 .'’-]{0,15}):\s+(.*)$/, start=/^(IF\s|>|=\s*[\[+-]|@@|\||[A-Z][A-Z0-9 .'’-]{0,15}:\s)/;
  while(i<L.length){ const l=L[i]; let m;
    if(!l.trim()){ i++; continue; }
    if((m=l.match(/^=\s*(?:\[([^\]]+)\]\s*)?([+-].*)$/))){ out.push({k:'res',cond:m[1]||'',text:m[2]}); i++; continue; }
    if((m=l.match(/^@@\s*(.+)$/))){ out.push({k:'ins',to:m[1].trim().replace(/^@\s*/,'')}); i++; continue; }
    if(/^\|/.test(l)){ const vs=[], vre=/^(\|+)\s*(?:\[([^\]]+)\]|⟦([^⟧]*)⟧)?\s*(.*)$/; while(i<L.length && (m=L[i].match(vre))){ const v={d:m[1].length, cond:m[2]||(m[3]!=null?condK(m[3]):''), text:m[4]}; i++; while(i<L.length&&L[i].trim()&&!/^\|/.test(L[i])&&!start.test(L[i])){ v.text+='\n'+L[i]; i++; } vs.push(v); } out.push({k:'var',vs}); continue; }
    if(/^IF\s/i.test(l)){ const body=[]; i++; while(i<L.length&&L[i].trim()&&!/^>/.test(L[i])){ body.push(L[i]); i++; } out.push({k:'if',cond:l.replace(/^IF\s+/i,''),text:body.join('\n')}); continue; }
    if((m=l.match(/^>\s*(.*?)\s*(?:->|→)\s*(E\d+)\s*$/i))){ out.push({k:'ch',text:m[1],to:m[2].toUpperCase()}); i++; continue; }
    if((m=l.match(/^>\s*(.*)$/))){ out.push({k:'ch',text:m[1],to:''}); i++; continue; }
    if((m=l.match(say))){ out.push({k:'say',who:m[1].trim(),text:m[2]}); i++; continue; }
    const p=[l]; i++; while(i<L.length&&L[i].trim()&&!start.test(L[i])){ p.push(L[i]); i++; } out.push({k:'p',text:p.join('\n')});
  }
  return out;
}
/* 문서형(A·B) 본문 */
function blocksHTML(t, pre, onChoice){
  const bl=parseText(t); let h='', inCh=false;
  for(const b of bl){
    if(b.k!=='ch' && inCh){ h+='</div>'; inCh=false; }
    if(b.k==='p') h+=`<p>${rich(b.text)}</p>`;
    else if(b.k==='say') h+=`<div class="${pre}-say"><span class="${pre==='a'?'a-who':''}">${esc(b.who)}</span><span>${rich(b.text)}</span></div>`;
    else if(b.k==='res') h+=`<div class="rl">${b.cond?`<span class="vr-c">${esc(b.cond)}</span>`:''}${resLine(b.text)}</div>`;
    else if(b.k==='ins') h+=`<div class="ins"><button type="button" class="lk" data-gott="${esc(b.to)}">${esc(b.to)}</button><span class="mute"> ${esc(T('plays here, then comes back'))}</span></div>`;
    else if(b.k==='var') h+=`<div class="vr">${b.vs.map(v=>{ const sm=v.text.match(/^([A-Z][A-Z0-9 .'’-]{0,15}):\s+([\s\S]*)$/); return `<div class="vr-i${v.d>1?' vr-d':''}" style="${v.d>1?`margin-left:${(v.d-1)*18}px`:''}">${v.cond?`<div class="vr-c">${SL(esc(v.cond==='Otherwise'?T('otherwise'):v.cond))}</div>`:''}<div class="vr-t">${sm?`<b class="vr-who">${esc(sm[1])}</b> ${rich(sm[2])}`:rich(v.text)}</div></div>`; }).join('')}</div>`;
    else if(b.k==='if') h+=`<div style="margin:14px 0;padding:12px 14px;border:1px dashed var(--faint);max-width:72ch"><div class="${pre==='a'?'a-meta':''}" style="color:var(--ink)">${esc(T('IF'))} ${fmt(b.cond)}</div><div style="margin-top:4px">${fmt(b.text)}</div></div>`;
    else { if(!inCh){ h+=`<div style="margin-top:18px;border-top:1px solid var(--ink);max-width:72ch">`; inCh=true; }
      h+= pre==='a' ? `<button class="a-choice" ${b.to?`data-goto="${esc(b.to)}"`:''}><span>▸</span><span style="flex:1 1 auto">${fmt(b.text)}</span><span>${b.to?'→ '+esc(b.to):''}</span></button>`
        : `<button class="b-item" ${b.to?`data-goto="${esc(b.to)}"`:''} style="grid-template-columns:2ch minmax(0,1fr) auto"><span>▸</span><span>${fmt(b.text)}</span><span>${b.to?'→ '+esc(b.to):''}</span></button>`; }
  }
  if(inCh) h+='</div>';
  return h;
}
/* 줄 단위(07 · C) 본문: [{t, b(굵게), href}] */
function textLines(t){
  const out=[]; let ch=0;
  for(const b of parseText(t)){
    if(b.k!=='ch') ch=0;
    if(b.k==='p'){ b.text.split('\n').forEach(l=>out.push({t:l, r:1})); out.push({t:''}); }
    else if(b.k==='say') out.push({t:b.who.padEnd(9,' ')+b.text, r:1});
    else if(b.k==='res') out.push({t:(b.cond?'['+b.cond+'] ':'')+b.text, g:1});
    else if(b.k==='ins') out.push({t:'>> '+b.to+'  '+T('plays here, then comes back'), g:1});
    else if(b.k==='var'){ if(out.length && out[out.length-1].t) out.push({t:''}); b.vs.forEach(v=>{ if(v.cond) out.push({t:'['+v.cond+']', g:1}); v.text.split('\n').forEach(l=>out.push({t:'  '+l, r:1})); }); out.push({t:''}); }
    else if(b.k==='if'){ if(out.length && out[out.length-1].t) out.push({t:''}); out.push({t:T('IF')+' '+b.cond, b:1}); b.text.split('\n').forEach(l=>out.push({t:'         '+l})); out.push({t:''}); }
    else { if(!ch){ if(out.length && out[out.length-1].t) out.push({t:''}); out.push({t:'CHOICES', b:1}); } ch++; out.push({t:`  ${ch}  ${b.text}${b.to?'  -> '+b.to:''}`}); }
  }
  while(out.length && !out[out.length-1].t) out.pop();
  return out;
}
/* ----- 이어지는 스크립트: 장면 · 선택지 -----
   body = {scenes:[{id, title, text, end:'next'|'pick'|'all'|'cond'|'end', next, choices:[{text, cond:[{n,v}], res:[{n,s}], to, toName}], outs:[{cond, res, to, toName}]}]}
   to = 장면 아이디, '@스크립트아이디'(다른 스크립트), 비어 있으면 끝. 보는 사람마다 지나온 길(path)과 본 선택지(seen)를 기억 → 이전 선택지로 돌아가 다른 길도 봄 */
const PLAY = {}; let playCur = null;
const condTxt = c => c.code ? condK(c.code) : c.v ? `${c.n}: ${c.v}` : String(c.n||'');
const condSrc = c => c.code ? `⟦${c.code}⟧` : `[${condTxt(c)}]`;
const resTxt = r => `${r.s||'+'}${r.n}`;
const sceneEnd = sc => sc.end || ((sc.choices||[]).length ? 'pick' : (sc.outs||[]).length ? 'cond' : sc.next ? 'next' : 'end');
/* @@ 3 : 같은 스크립트 3번 장면 글을 그 자리에 다시 넣음 (한 번만) */
const repeatScenes = (t, sc, self) => String(t).replace(/^@@\s*#?\s*(\S+)\s*$/gm, (m0,id)=>{ const s=sc.find(x=>x.id===id); return s && s.id!==self ? String(s.text||'').replace(/^@@\s*#?\s*(\S+)\s*$/gm,(m1,id2)=>sc.some(x=>x.id===id2)?'':m1) : m0; });
function playItems(e){
  const row=SCR.full[e._id]; if(!row) return {loading:1};
  const b=loc(row.body||{}), sc=b.scenes||[]; if(!sc.length) return {empty:1};
  if(playCur!==e._id){ delete PLAY[e._id]; playCur=e._id; } /* 다른 스크립트를 보다 돌아오면 첫 장면부터 */
  const st=PLAY[e._id]||(PLAY[e._id]={path:[sc[0].id], seen:{}});
  if(st.path[st.path.length-1]==='#end') return {sc, cur:{id:'#end'}, text:'', back:true, first:false, opts:[], next:null, end:true};
  let cur=sc.find(x=>x.id===st.path[st.path.length-1]); if(!cur){ st.path=[sc[0].id]; cur=sc[0]; }
  const end=sceneEnd(cur), it={kinds:row.head?.kinds, sc, cur, text:repeatScenes(cur.text||'', sc, cur.id), back:st.path.length>1, first:st.path.length===1, opts:[], next:null, end:false};
  const opt = (k,i,o) => ({k, i, text:o.text||'', cond:o.cond||[], res:o.res||[], to:o.to||'', toName:o.toName||'', seen:!!st.seen[cur.id+':'+k+i]});
  if(end==='pick'||end==='all'){ (cur.choices||[]).forEach((o,i)=>it.opts.push(opt('c',i,o))); if(end==='all' && cur.next) it.next={to:cur.next, ready:it.opts.every(o=>o.seen)}; }
  else if(end==='cond') (cur.outs||[]).forEach((o,i)=>it.opts.push(opt('o',i,o)));
  else if(end==='next' && cur.next){ it.next={to:cur.next, ready:true, toName:cur.nextName||''}; }
  else it.end=true;
  return it;
}
/* 이어지는 곳 종류 (변환기 Kinds: 2=encounter, 5=chase, 7=ending) */
const kindMap = v => { const m={}; String(v||'').split(/\s*,\s*/).forEach(x=>{ const p=x.split('='); if(p[1]) m[p[0].trim()]=p[1].trim(); }); return m; };
const kindOf = (it, to, name) => { if(!to) return ''; if(to[0]==='@'){ const r=to==='@'?(name?(SCR.idx||[]).find(x=>low(L(x.title,'en'))===low(name)):null):(SCR.idx||[]).find(x=>x.id===to.slice(1)); return r?kindMap(r.kinds)['1']||'':''; } if(to[0]==='!') return ''; return kindMap(it.kinds)[to]||''; };
const KIND_TIP = {encounter:'leads to an encounter', chase:'leads to a chase', ending:'leads to an ending'};
const kindTag = (it, to, name) => { const k=kindOf(it,to,name); return k?` <span class="pl-kind" data-k="${k}" data-tip="${esc(T(KIND_TIP[k]||k))}">${esc(T(k))}</span>`:''; };
/* 게임 코드 변수로 정해지는 곳: 이름 대신 뜻 */
const dynName = n => { n=String(n||'').trim(); if(!/[$`"+]|^_|\[/.test(n)) return n; if(n==='$passage') return T('this scene again'); return /exit|return|last|prev|leave|avery_passage|safePassage|dest/i.test(n)?T('back to where you were'):T('depends on the situation'); };
const dynTip = (to, name) => { if(!to || to[0]!=='!') return ''; const n=String(name||to.slice(1)).trim(); return dynName(n)!==n && n!=='$passage' ? ` data-tip="${esc(T('the game decides where this goes'))}"` : ''; };
const toLabel = (it, to, name) => !to ? '' : to[0]==='!' ? '→ '+dynName(name||to.slice(1)) : to[0]==='@' ? '→ '+(name||T('another script')) : (()=>{ const j=it.sc.findIndex(x=>x.id===to); return j<0 ? '' : '→ '+(it.sc[j].title||TT('scene {n}',{n:pad(j+1)},1)); })();
function playAct(K, act, i){
  const row=SCR.full[K]; if(!row) return; const it=playItems({_id:K}); if(it.loading||it.empty) return; const st=PLAY[K];
  const go = (to, name) => { if(!to) return; if(to[0]==='!'){ st.path.push('#end'); return; } if(to==='@'){ findTitle(name).then(id=>id?jumpTo(id,K):toast(T('not written yet'))); return; } if(to[0]==='@'){ jumpTo(to.slice(1),K); return; } if(it.sc.some(x=>x.id===to)) st.path.push(to); };
  if(act==='b'){ if(st.path.length>1) st.path.pop(); }
  else if(act==='c'||act==='o'){ const o=it.opts.find(x=>x.k===act && x.i===+i); if(!o) return; st.seen[it.cur.id+':'+act+o.i]=1; if(!o.to && sceneEnd(it.cur)!=='all') st.path.push('#end'); else go(o.to, o.toName); if(o.to&&o.to[0]==='@') return; }
  else if(act==='n'){ if(it.next&&it.next.ready) go(it.next.to, it.next.toName); if(it.next?.to?.[0]==='@') return; }
  scrRerender(); requestAnimationFrame(()=>{ const el=document.querySelector(`[data-plk="${CSS.escape(K)}"]`); if(el && el.getBoundingClientRect().top<0) el.scrollIntoView({block:'start'}); });
}
/* 붙여넣기에서 아직 없던 @제목: 누를 때 제목이 같은 스크립트를 찾아 이동 */
/* 끼워 넣는 장면 링크, 공통 문구 펼치기 (화면을 다시 그려도 한 번만 걸면 됨) */
const PHR = {};
document.addEventListener('click', e=>{ const b=e.target.closest?.('[data-gott]'); if(!b) return; e.preventDefault(); const K=b.closest('[data-plk]')?.dataset.plk; findTitle(b.dataset.gott).then(id=>id?jumpTo(id,K):toast(T('not written yet'))); });
document.addEventListener('focusin', e=>{ const c=e.target.closest?.('.ch-p'); if(!c || c.dataset.ld) return; c.dataset.ld='1'; const name=c.dataset.phr;
  const fill = html => { document.querySelectorAll(`.ch-p[data-phr="${CSS.escape(name)}"] .ch-l`).forEach(x=>x.innerHTML=html); };
  if(PHR[name]){ fill(PHR[name]); return; }
  findTitle(name).then(async id=>{ if(!id){ fill(`<span class="ch-i mute">${esc(T('not written yet'))}</span>`); c.dataset.ld=''; return; }
    const row=await api.scriptGet(id).catch(()=>null); const t=row?(loc(row.body||{}).scenes||[])[0]?.text||'':''; PHR[name]=`<span class="ch-i">${rich(t)}</span>`; fill(PHR[name]); }); });
async function findTitle(name){ name=String(name||'').trim().toLowerCase(); if(!name) return null;
  const hits=(await api.scriptFind(name).catch(()=>[])).filter(r=>['en','ko'].some(l=>String(L(r.head?.title,l)||'').trim().toLowerCase()===name)); return hits.length?hits[0].id:null; }
/* 읽던 스크립트에서 다른 스크립트로 넘어감: 짧은 알림 + 새 글 위에 「이전 페이지」 줄 */
let SCR_FROM=null;
function jumpTo(id, fromK){ if(fromK && id!==fromK){ SCR_FROM={to:id, from:fromK}; toast(T('Moved to linked script')); } goScript(id); }
function mPaneTop(f){ const p=$('.b-panes[data-ms]',f); if(!p || !matchMedia('(max-width:760px)').matches) return; requestAnimationFrame(()=>{ const t=p.getBoundingClientRect().top; if(t<0) window.scrollBy(0,t-8); }); }
/* 폰(좁은 화면) 탐색기: 한 번에 한 칸 — 0 목록, 1 장면 목록, 2 글 */
let MSTEP=0, MFOLD='';
/* 글 칸 위 접는 줄 두 개(ENTRIES / 지금 묶음의 장면 목록), 하나 열면 다른 하나는 닫힘. 좁은 화면에서만 보임 */
const mAcc = (tree, gname, list, gn, en) => { const row=(k,lb,n,body)=>`<button type="button" class="b-mfold" data-mf="${k}" data-lb="${esc(lb)}" aria-expanded="${MFOLD===k}"><span>${MFOLD===k?'▾':'▸'} ${esc(lb)}</span><span>${n}</span></button><div class="b-mlist" data-mfl="${k}">${body}</div>`;
  return `<div class="b-acc">${tree?row('e','ENTRIES',en,tree):''}${gname?row('s',gname,gn,list):''}</div>`; };
async function goScript(sid){
  if(SCR_FROM && SCR_FROM.to!==sid) SCR_FROM=null;
  let r=SCR.full[sid]; if(!r){ try { r=await api.scriptGet(sid); if(r) SCR.full[sid]=r; } catch(e){ console.error(e); } }
  if(!r){ toast(T('no results')); return; }
  if(!SCR.idx){ try { SCR.idx=await api.scriptIndex(); } catch(e){ SCR.idx=[]; } }
  const has = l => l.findIndex(n=>(n.events||[]).some(e=>e._id===sid));
  let lst=byNow()==='place'?placeList():npcs(), k=has(lst);
  if(k<0){ scriptBy=byNow()==='place'?'npc':'place'; lst=scriptBy==='place'?placeList():npcs(); k=has(lst); }
  if(k<0) return;
  const j=lst[k].events.findIndex(e=>e._id===sid); delete PLAY[sid];
  scriptSel=k; scriptEv=j+1; scriptQ=''; MSTEP=2; if(location.hash!=='#script/'+k) location.hash='#script/'+k; else pages.script(k);
  requestAnimationFrame(()=>document.getElementById('ev-'+j)?.scrollIntoView({block:'start'}));
}
/* 이 스크립트로 이어지는 스크립트 (처음 장면일 때만 보여 줌) */
const fromOf = e => { if(!e._id) return []; if(!SCR.from[e._id]){ scrNeed('fr:'+e._id, async()=>{ SCR.from[e._id]=await api.scriptFrom(e._id).catch(()=>[]); }); return []; } return SCR.from[e._id].filter(r=>r.id!==e._id); };
const fromName = r => { const n=npcsRaw().find(x=>x.id===r.npc); return `${n?L(n.name):''} · ${L(r.head?.title)||''}`; };
/* 문서형(A · B 화면 안 사건) */
function playDoc(e, pre){
  const it=playItems(e); if(it.loading){ scrNeed('f:'+e._id, async()=>{ SCR.full[e._id]=await api.scriptGet(e._id); }); return `<p class="mute">${esc(T('loading…'))}</p>`; }
  const K=esc(e._id), head=!it.first?'':(e.summary?`<p class="pl-sum">${fmt(e.summary)}</p>`:'')+((e.chars||[]).length?`<div class="pl-cast">${esc(T('CAST'))} ${(e.chars||[]).map(esc).join(', ')}</div>`:'');
  if(it.empty) return head+'<p class="ph-t">[not written]</p>';
  const fr=it.first?fromOf(e):[];
  let h=head+(fr.length?`<div class="pl-from">${esc(T('FROM'))} ${fr.map(r=>`<button class="lk" data-gos="${esc(r.id)}">${esc(fromName(r))}</button>`).join(', ')}</div>`:'');
  if(SCR_FROM && SCR_FROM.to!==e._id && SCR_FROM.from!==e._id) SCR_FROM=null;
  if(SCR_FROM && SCR_FROM.to===e._id){ const fr0=SCR.full[SCR_FROM.from]; h=`<div class="pl-moved"><span><small>${esc(T('CONTINUED FROM'))}</small><b>${esc(fr0?String(L(fr0.head?.title)||''):'')}</b></span><button type="button" class="lk" data-gos="${esc(SCR_FROM.from)}">${esc(T('← back'))}</button></div>`+h; }
  if(it.back) h+=`<button class="pl-back" data-pl="${K}|b">${esc(T('← previous choice'))}</button>`;
  const txt=koFill(e, it.cur.id, it.text), sg=sceneChg(e, it.cur.id, txt), body=blocksHTML(markChanged(txt, SCR.full[e._id]?.head, it.cur.id, chgEn(e, it.cur.id)), pre);
  h+=sg?`<div class="vc-wrap">${sg.bar}${body}${sg.list}</div>`:body;
  if(it.opts.length) h+=`<div class="pl-opts">${it.opts.map((o,j)=>{ const oc=optChg(e, it.cur.id, o), pc=!oc && pathChg(e, o.to); return `<button class="pl-opt${o.seen?' seen':''}${oc?oc.cls:''}${pc?' vc-path':''}" data-pl="${K}|${o.k}|${o.i}"${oc?` data-tip="${esc(oc.tip)}"`:pc?` data-tip="${esc(T('something changes further down this path'))}"`:''}><span class="pl-n">(${j+1})</span><span class="pl-b">${o.cond.length?`<span class="pl-cs">${o.cond.map(c=>`<span class="pl-cond">[${esc(condTxt(c))}]</span>`).join(' ')}</span>`:''}<span class="pl-t">${o.k==='o'?esc(T('IF')):rich(oc&&oc.text?oc.text:o.text)}</span>${o.res.map(r=>`<span class="rs" data-s="${esc(String(r.s||'+')[0])}">${esc(resTxt(r))}</span>`).join('')}</span><span class="pl-to"${dynTip(o.to,o.toName)}>${esc(toLabel(it,o.to,o.toName))}${kindTag(it,o.to,o.toName)}</span></button>`; }).join('')}</div>`;
  if(it.next) h+=`<button class="pl-next${pathChg(e,it.next.to)?' vc-path" data-tip="'+esc(T('something changes further down this path')):''}" data-pl="${K}|n"${it.next.ready?'':' disabled'}>${esc(T(it.next.ready?'continue':'see every choice to continue'))} ${esc(toLabel(it,it.next.to,it.next.toName)||'→')}${kindTag(it,it.next.to,it.next.toName)}</button>`;
  if(it.end) h+=`<div class="pl-end">${esc(T('END'))}</div>`;
  if(it.first) h+=docChg(e);
  return `<div class="pl" data-plk="${K}">${h}</div>`;
}
/* 줄 단위(viewer · terminal 화면 안 사건) */
function playLines(e){
  const it=playItems(e); if(it.loading){ scrNeed('f:'+e._id, async()=>{ SCR.full[e._id]=await api.scriptGet(e._id); }); return [{t:'['+T('loading…')+']'}]; }
  const K=e._id, L=[]; if(it.first && e.summary) L.push({t:e.summary, g:1}); if(it.first && (e.chars||[]).length) L.push({t:T('CAST')+' '+e.chars.join(', '), g:1}); if(L.length) L.push({t:''});
  if(it.empty){ L.push({t:'[not written]'}); return L; }
  if(it.first) fromOf(e).forEach(r=>L.push({gos:r.id, t:T('FROM')+' '+fromName(r)}));
  if(it.back) L.push({pl:K+'|b', t:T('← previous choice')});
  textLines(it.text).forEach(x=>L.push(x));
  if(it.opts.length){ L.push({t:''}); L.push({t:'CHOICES', b:1}); it.opts.forEach((o,j)=>L.push({pl:`${K}|${o.k}|${o.i}`, seen:o.seen, t:`  (${j+1})  ${o.cond.map(c=>'['+condTxt(c)+'] ').join('')}${o.k==='o'?T('IF'):plainRich(o.text)}${o.res.length?'  | '+o.res.map(resTxt).join(' | '):''}  ${toLabel(it,o.to,o.toName)}`})); }
  if(it.next){ L.push({t:''}); L.push(it.next.ready?{pl:K+'|n', t:T('continue')+' '+(toLabel(it,it.next.to,it.next.toName)||'→')}:{t:T('see every choice to continue'), g:1}); }
  if(it.end){ L.push({t:''}); L.push({t:T('END'), b:1}); }
  return L;
}
const evDoc = (e, pre) => e._id ? playDoc(e, pre) : blocksHTML(e.text, pre);
const evLines = e => e._id ? playLines(e) : textLines(e.text);
/* 검색: 예전 사건(설정 안)은 바로, 따로 저장한 스크립트는 서버에서 */
/* find 조건: 찾는 곳(제목/본문), NPC 여러 명(하나라도/모두). 제목은 받아 둔 목록에서 찾으므로 서버에 묻지 않음 */
const SQ = {open:false, scope:'all', npcs:new Set(), all:false};
const THEME_IC = '<svg class="ic" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M6 1.4a4.6 4.6 0 0 1 0 9.2z" fill="currentColor"/></svg>';
let txDark = null; const txDarkOn = () => { if(txDark===null){ try { txDark=localStorage.getItem('domus-tx-dark')==='1'; } catch(e){ txDark=false; } } return txDark; };
/* 글 칸 보기: 보는 사람이 고름 (브라우저에 기억). 스위치 = 밝게/어둡게(각각 마지막에 고른 것), ▾ = 목록
   밝게: Paper(사이트 기본) · White · Latte(게임) · Dim / 어둡게: Black · Slate · Zenburn(게임) · Monokai(게임). 목록은 색 견본 칸
   기본은 TEXT 칸만. 목록 맨 아래 「Whole window」를 켜면 탐색기 창 전체(세 칸 + find·view 줄, 양옆 두 칸은 한 톤 다르게) */
const TXL = [['paper','Paper'],['white','White'],['latte','Latte'],['dim','Dim']];
const TXD = [['black','Black'],['slate','Slate'],['zen','Zenburn'],['mono','Monokai']];
const txGet = (k, d, ok) => { try { const v=localStorage.getItem(k); return ok.some(x=>x[0]===v) ? v : d; } catch(e){ return d; } };
let txTheme = null, txLight = null, txAll = null;
const txAllOn = () => { if(txAll===null){ try { txAll=localStorage.getItem('domus-tx-all')==='1'; } catch(e){ txAll=false; } } return txAll; };
const txAllCls = () => txAllOn() ? txCls() : '';  /* 「창 전체」일 때만 ENTRIES·가운데 목록·find·view 줄에도 */
const txThemeOf = () => txTheme ??= txGet('domus-tx-theme','slate',TXD);
const txLightOf = () => txLight ??= txGet('domus-tx-light','paper',TXL);
const txCls = () => txDarkOn() ? ` tx-dark txd-${txThemeOf()}` : ` txl-${txLightOf()}`+(txLightOf()==='paper'?'':' txl-on');
const TX_CAR = '<svg class="ic" viewBox="0 0 8 8" aria-hidden="true"><path d="M1 2.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>';
const txBtn = () => `<span class="tx-tg"><button type="button" class="tx-sw" data-txth role="switch" aria-checked="${txDarkOn()}" title="${esc(T('dark / light'))}" aria-label="${esc(T('dark / light'))}"><i></i></button><button type="button" class="tx-car" data-txmenu aria-haspopup="dialog" aria-expanded="false" aria-label="${esc(T('TEXT PANE'))}">${TX_CAR}</button></span> `;
function txApply(){ const rx=/\s*\b(tx-dark|txd-\w+|txl-\w+|tx-all)\b/g;
  document.querySelectorAll('.b-win').forEach(w=>{ if(!w.querySelector('[data-txth]')) return;
    w.querySelectorAll('.b-pane, .b-win>.b-tool').forEach(p=>{ p.className=p.className.replace(rx,'')+(p.querySelector('[data-txth]')?txCls():txAllCls()); });
    w.querySelectorAll('.b-panes').forEach(p=>p.classList.toggle('tx-all', txAllOn())); });
  document.querySelectorAll('[data-txth]').forEach(b=>b.setAttribute('aria-checked', txDarkOn())); }
let txMenu=null; const txMenuClose = () => { if(txMenu){ txMenu.remove(); txMenu=null; document.querySelectorAll('[data-txmenu]').forEach(b=>b.setAttribute('aria-expanded','false')); } };
/* 목록 모양은 ENTRIES ▽ 목록(.sf-pop)과 같음. 머리 줄 밑줄에 붙고 오른쪽 12px */
function txMenuOpen(btn){ txMenuClose(); const cur=txDarkOn()?txThemeOf():txLightOf(), hd=btn.closest('.b-head');
  const grp=(h,l,d)=>`<h6>${esc(T(h))}</h6><div class="tx-sws">`+l.map(([k,n])=>`<label title="${esc(T(n))}"><input type="radio" name="txth" value="${k}" data-txd="${k}" ${k===cur?'checked':''}><i class="${d?'s-d txd-'+k:k==='paper'?'s-paper':'s-l txl-'+k}" aria-hidden="true">Aa</i>${esc(T(n))}</label>`).join('')+'</div>';
  const m=document.createElement('div'); m.className='sf-pop tx-menu'; m.setAttribute('role','dialog'); m.setAttribute('aria-label',T('TEXT PANE'));
  m.innerHTML=`<div class="sf-top"><span>${esc(T('TEXT PANE'))}</span><span><button type="button" class="lk b-x" data-txclose aria-label="close">${esc(T('close'))} ✕</button></span></div><div class="sf-body">${grp('LIGHT',TXL)}${grp('DARK',TXD,1)}<div class="tx-sep"></div><label><input type="checkbox" data-txall ${txAllOn()?'checked':''}> ${esc(T('Whole window'))}</label></div>`;
  document.body.appendChild(m); txMenu=m; btn.setAttribute('aria-expanded','true');
  const r=(hd||btn).getBoundingClientRect(); m.style.top=(r.bottom-1)+'px'; m.style.left=Math.max(8, r.right-12-m.offsetWidth)+'px';
  m.querySelector('input:checked')?.focus(); }
function txPick(k){ const d=TXD.some(x=>x[0]===k); txDark=d; if(d) txTheme=k; else txLight=k;
  try { localStorage.setItem(d?'domus-tx-theme':'domus-tx-light', k); localStorage.setItem('domus-tx-dark', d?'1':'0'); } catch(x){} txApply(); }
document.addEventListener('change', e=>{ const r=e.target.closest?.('.tx-menu [data-txd]'); if(r) txPick(r.value);
  const a=e.target.closest?.('.tx-menu [data-txall]'); if(a){ txAll=a.checked; try { localStorage.setItem('domus-tx-all', txAll?'1':'0'); } catch(x){} txApply(); } });
document.addEventListener('keydown', e=>{ if(e.key==='Escape' && txMenu){ const b=document.querySelector('[data-txmenu][aria-expanded="true"]'); txMenuClose(); b?.focus(); } });
window.addEventListener('scroll', e=>{ if(txMenu && !txMenu.contains(e.target)) txMenuClose(); }, true);
const LENS = '<svg class="ic" viewBox="0 0 12 12" aria-hidden="true"><circle cx="5" cy="5" r="3.6" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M7.7 7.7L11 11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
const sqN = () => SQ.npcs.size + (SQ.scope==='title'?1:0);
const sqBtn = () => `<button type="button" class="lk sf-btn${sqN()?' on':''}" data-sqo aria-expanded="${SQ.open}" title="${esc(T('filter'))}" aria-label="${esc(T('filter'))}">${FUNNEL}<span>${esc(T('filter'))}${sqN()?` ${sqN()}`:''}</span></button>`;
const sqPop = () => !SQ.open ? '' : `<div class="sf-pop sq-pop" role="dialog" aria-label="${esc(T('filter'))}"><div class="sf-top"><span>${esc(T('FILTER'))}</span><span>${sqN()?`<button type="button" class="lk" data-sqclr>${esc(T('reset'))}</button> `:''}<button type="button" class="lk b-x" data-sqx2 aria-label="close">${esc(T('close'))} ✕</button></span></div>
  <div class="sf-body"><h6>${esc(T('SEARCH IN'))}</h6>${[['all','titles and text'],['title','titles only']].map(([v,t])=>`<label><input type="radio" name="sqscope" data-sqs value="${v}" ${SQ.scope===v?'checked':''}> <span>${esc(T(t))}</span></label>`).join('')}
  <h6>NPC</h6>${[['0','any of them'],['1','all of them']].map(([v,t])=>`<label><input type="radio" name="sqall" data-sqa value="${v}" ${(SQ.all?'1':'0')===v?'checked':''}> <span>${esc(T(t))}</span></label>`).join('')}
  <div class="sf-sub">${npcsRaw().map(n=>{ const k=low(L(n.name,'en')); return `<label><input type="checkbox" data-sqn="${esc(k)}" ${SQ.npcs.has(k)?'checked':''}> <span>${esc(L(n.name))}</span></label>`; }).join('')}</div></div></div>`;
const sqWho = r => { const o=npcsRaw().find(n=>n.id===r.npc); return [...(r.chars||r.head?.chars||[]), r.lead||r.head?.lead, o?L(o.name,'en'):''].map(low).filter(Boolean); };
const sqKeep = r => { if(!SQ.npcs.size) return true; const w=sqWho(r); return SQ.all ? [...SQ.npcs].every(x=>w.includes(x)) : [...SQ.npcs].some(x=>w.includes(x)); };
const sqRe = () => { const y=document.querySelector('.sq-pop .sf-body')?.scrollTop||0; scrRerender(); const b=document.querySelector('.sq-pop .sf-body'); if(b) b.scrollTop=y; };
document.addEventListener('click', e=>{ const t=e.target; if(!t.closest) return;
  if(t.closest('[data-sqo]')){ e.preventDefault(); SQ.open=!SQ.open; sqRe(); return; }
  if(t.closest('[data-sqclr]')){ SQ.scope='all'; SQ.npcs.clear(); SQ.all=false; sqRe(); return; }
  if(t.closest('[data-sqx2]')){ SQ.open=false; sqRe(); return; }
  if(SQ.open && !t.closest('.sq-pop')){ SQ.open=false; sqRe(); } });
document.addEventListener('change', e=>{ const x=e.target; if(!x.matches) return;
  if(x.matches('[data-sqs]')) SQ.scope=x.value; else if(x.matches('[data-sqa]')) SQ.all=x.value==='1'; else if(x.matches('[data-sqn]')){ if(x.checked) SQ.npcs.add(x.dataset.sqn); else SQ.npcs.delete(x.dataset.sqn); } else return; sqRe(); });
document.addEventListener('keydown', e=>{ if(e.key==='Escape' && SQ.open){ SQ.open=false; sqRe(); } });
function findHits(q){
  q=String(q||'').trim().toLowerCase(); if(q.length<2) return null;
  const list=npcs(), hits=[];
  if(SQ.scope==='title'){ if(!SCR.idx) return {hits, loading:true};
    SCR.idx.forEach(r=>{ if(!['en','ko'].some(l=>low(L(r.title,l)).includes(q)) || !sqKeep(r)) return; const k=npcsRaw().findIndex(n=>n.id===r.npc); if(k<0 && !placeKey(r.npc)) return;
      hits.push({k:Math.max(0,k), sid:r.id, name:k<0?placeName(r.npc):L(npcsRaw()[k].name), title:L(r.title)||'', group:grpShow(r.grp), summary:''}); });
    return {hits, loading:false}; }
  list.forEach((n,k)=>(n.events||[]).forEach((e,j)=>{ if(e._legacy && [e.title,e.where,e.when,e.needs,e.passage,e.text].join('\n').toLowerCase().includes(q)) hits.push({k,j,name:n.name,title:e.title,group:e.group}); }));
  if(!SCR.find[q]){ scrNeed('q:'+q, async()=>{ SCR.find[q]=await api.scriptFind(q).catch(()=>[]); }); return {hits, loading:true}; }
  SCR.find[q].forEach(r=>{ const k=npcsRaw().findIndex(n=>n.id===r.npc); if(k<0 && !placeKey(r.npc)) return; if(!sqKeep(r)) return; hits.push({k:Math.max(0,k), sid:r.id, name:k<0?placeName(r.npc):L(npcsRaw()[k].name), title:L(r.head?.title)||'', group:grpShow(r.grp), summary:L(r.head?.summary)||''}); });
  return {hits, loading:false};
}
const findForm = (cls, qa) => { const q=qa?qaQ:scriptQ, ph=T(qa?'find in all Q&A':'find in all scripts'); return `<form class="s-find ${cls||''}" data-sqf><input type="search" data-sq value="${esc(q)}" placeholder="${esc(ph)}" aria-label="${esc(ph)}">${q?`<button type="button" class="lk" data-sqx>×</button>`:''}</form>${q?hitsHTML(q,cls,qa):''}`; };
const hitsHTML = (q, cls, qa) => { const r=qa?qaHits(q):findHits(q); if(!r) return ''; if(r.loading && !r.hits.length) return `<p class="mute" style="padding:8px 0">${esc(T('loading…'))}</p>`;
  return `<div class="s-hits ${cls||''}"><div class="s-hits-h">${esc(r.hits.length?TT('{n} results',{n:r.hits.length}):T('no results'))}</div>${r.hits.map(h=>`<button type="button" class="s-hit" ${h.qid?`data-goq="${esc(h.qid)}"`:h.sid?`data-gos="${esc(h.sid)}"`:`data-hit="${h.k}:${h.j}"`}><span>${esc(h.name)}</span><span>${esc(String(h.group||'').toUpperCase())}</span><b>${esc(h.title)}</b>${h.summary?`<small>${esc(h.summary)}</small>`:''}</button>`).join('')}</div>`; };

/* ----- Q&A: NPC마다 따로 저장. 스크립트와 별개 페이지(#qa)이고 형식(C·D)만 같음 -----
   row = {id, npc, grp, ord, head:{tags:[]}, body:{steps:[{q, a}]}}  steps = 첫 질문과 이어지는 질문(차례대로, 선택지 아님) */
const QA = {counts:null, list:{}, find:{}, busy:{}};
let qaEv = 0, qaQ = '', viewNow = 'script';
function qaNeed(key, fn){ if(QA.busy[key]) return; QA.busy[key]=1; Promise.resolve().then(fn).catch(e=>console.error('qa', e)).finally(()=>{ delete QA.busy[key]; scrRerender(); }); }
const qaDrop = npc => { delete QA.list[npc]; QA.counts=null; QA.find={}; };
const qaItem = r => { const h=loc(r.head||{}), b=loc(r.body||{}); return {_id:r.id, group:String(r.grp||'Q&A').toUpperCase(), tags:h.tags||[], date:String(h.date||''), credit:String(h.credit||''), steps:(b.steps||[]).filter(x=>String(x.q||'').trim()||String(x.a||'').trim())}; };
const qaNpcs = () => { const raw=npcsRaw(); return loc(raw).map((n,i)=>{ const id=raw[i].id||'', rows=id?QA.list[id]:null; return {...n, id, qas:(rows||[]).map(qaItem), _loaded:!id||!!rows, _count:rows?rows.length:(QA.counts?.[id]||0)}; }); };
const qaId = k => 'Q'+pad(k+1);
const qaGroups = n => { const g=[]; (n.qas||[]).forEach((e,k)=>{ let x=g.find(y=>y.name===e.group); if(!x){ x={name:e.group, items:[]}; g.push(x); } x.items.push({...e, id:qaId(k), k}); }); return g; };
const qaFirst = e => String(e.steps[0]?.q||'').split('\n')[0];
function qaHits(q){
  q=String(q||'').trim().toLowerCase(); if(q.length<2) return null;
  if(!QA.find[q]){ qaNeed('q:'+q, async()=>{ QA.find[q]=await api.qaFind(q).catch(()=>[]); }); return {hits:[], loading:true}; }
  const hits=[]; QA.find[q].forEach(r=>{ const k=npcsRaw().findIndex(n=>n.id===r.npc); if(k<0) return; const e=qaItem(r); hits.push({k, qid:r.id, name:L(npcsRaw()[k].name), group:e.group, title:qaFirst(e), summary:e.tags.join(', ')}); });
  return {hits, loading:false};
}
async function goQa(qid){
  const r=[...Object.values(QA.find), ...Object.values(QA.list)].flat().find(x=>x.id===qid); if(!r) return;
  const k=npcsRaw().findIndex(n=>n.id===r.npc); if(k<0) return;
  if(!QA.list[r.npc]){ try { QA.list[r.npc]=await api.qaList(r.npc); } catch(e){ QA.list[r.npc]=[]; } }
  scriptSel=k; qaEv=QA.list[r.npc].findIndex(x=>x.id===qid)+1; qaQ=''; MSTEP=2; if(location.hash!=='#qa/'+k) location.hash='#qa/'+k; else pages.qa(k);
}
/* 본문: 질문 → 답, 이어지는 질문은 차례대로 */
const qaTags = e => e.tags.length ? `<div class="qa-tags"><span>${esc(T('TAGS'))}</span>${e.tags.map(t=>`<button type="button" class="lk" data-qtag="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : '';
const qaMeta = e => [e.date, e.credit?'Credit: '+e.credit:''].filter(Boolean).join(' · ');
const qaDoc = e => (qaMeta(e)?`<div class="qa-meta" style="color:var(--muted);margin-bottom:6px">${esc(qaMeta(e))}</div>`:'') + qaTags(e) + (e.steps.length ? e.steps.map((x,i)=>`<div class="qa-step"><div class="qa-q"><span>Q${e.steps.length>1?i+1:''}</span><div>${fmt(x.q)}</div></div><div class="qa-a"><span>A</span><div>${String(x.a||'').trim()?blocksHTML(x.a,'b'):'<p class="ph-t">[not written]</p>'}</div></div></div>`).join('') : '<p class="ph-t">[not written]</p>');
function qaLines(e){ const L=[];
  if(qaMeta(e)) L.push({t:qaMeta(e), g:1});
  if(e.tags.length){ L.push({t:T('TAGS')+' '+e.tags.join(', '), g:1}); L.push({t:''}); }
  e.steps.forEach((x,i)=>{ const qn=('Q'+(e.steps.length>1?i+1:'')).padEnd(5,' ');
    String(x.q||'').split('\n').forEach((l,j)=>L.push({t:(j?'     ':qn)+l}));
    (String(x.a||'').trim()?textLines(x.a):[{t:'[not written]'}]).forEach((l,j)=>L.push({...l, t:(j?'     ':'A    ')+l.t})); L.push({t:''}); });
  while(L.length && !L[L.length-1].t) L.pop(); return L; }

/* 스크립트는 게임 내용을 정리한 것이라 고아와의 관계는 넣지 않음 */
function relLines(){ return []; }
function relHTML(){ return ''; }
const lineHTML = l => { const s=String(l.t); if(l.pl) return `<button type="button" class="pl-ln${l.seen?' seen':''}" data-pl="${esc(l.pl)}">${esc(s)}</button>`; if(l.gos) return `<button type="button" class="pl-ln" data-gos="${esc(l.gos)}">${esc(s)}</button>`; if(l.href) return `<a href="${esc(l.href)}" style="text-decoration:underline">${esc(s)}</a>`; if(l.link) return `<span style="text-decoration:underline">${esc(s)}</span>`;
  if(!s.trim()) return '&nbsp;'; const g=s.trim().startsWith('[')||l.g; return `<span style="white-space:pre-wrap;${l.b?'font-weight:600;letter-spacing:.1em;color:var(--ink);':g?'color:var(--muted);':''}">${g?esc(s):l.r?rich(s):fmt(s)}</span>`; };

/* 스크립트·Q&A: 관리자, 그리고 관리자가 허용한 등록자 계정만 (캐릭터 관리 → 게스트가 등록한 계정) */
const canScripts = () => !!auth && (auth.role==='admin' || (S.scriptAccess||[]).includes(auth.id));
const noScripts = nav => mount(nav,'wr-page', `${header(nav)}<main class="mainw"><div class="crumb"><span><a href="#wards">${esc(T('← back'))}</a></span></div><p class="mute" style="margin:56px 0">${esc(T('ACCESS RESTRICTED'))}</p></main>`);
pages.script = id => !auth ? toLogin() : canScripts() ? scriptPage('script', id) : noScripts('script');
pages.qa = id => !auth ? toLogin() : canScripts() ? scriptPage('qa', id) : noScripts('script');
/* 스크립트와 Q&A는 별개 페이지. 같은 형식(C·D)을 쓰고, view 선택으로 같은 NPC의 다른 쪽으로 넘어감 */
function scriptPage(mode, id){
  const qa=mode==='qa'; viewNow=mode;
  const by=byNow(); let list=qa?qaNpcs():by==='place'?placeList():npcs(); const f0=fmtNow();
  if(qa){ if(!QA.counts) qaNeed('counts', async()=>{ QA.counts=await api.qaCounts().catch(()=>({})); }); }
  else if(!SCR.idx) scrNeed('idx', async()=>{ SCR.idx=await api.scriptIndex().catch(()=>[]); });
  if(id!==undefined && id!=='' && !isNaN(+id)) { const k=Math.max(0,Math.min(list.length-1,+id)); if(k!==scriptSel){ scriptSel=k; scriptEv=0; qaEv=0; } }
  else if(f0==='terminal') scriptSel=-1;
  if(scriptSel>=list.length) scriptSel=list.length-1;
  if(!list.length){ list=[{name:'—', id:'', role:'', place:'', profile:'', events:[], _loaded:!!SCR.idx, _count:0}]; scriptSel=Math.max(0,scriptSel); }
  { const nid=npcsRaw()[scriptSel]?.id;
    if(qa){ if(nid && !QA.list[nid]) qaNeed('l:'+nid, async()=>{ QA.list[nid]=await api.qaList(nid).catch(()=>[]); }); }
  }
  const showSw = S.scriptSwitch!==false || isAdmin();
  const sw = showSw ? `<label class="fmt-sw"><span>format:</span><span class="fmt-sel"><select data-fmtsel aria-label="Format">${SCRIPT_FORMATS.map(([k])=>`<option value="${k}" ${k===f0?'selected':''}>${esc(fmtLabel(k))}</option>`).join('')}</select></span></label>` : '';
  const bySw = qa ? '' : `<label class="fmt-sw"><span>by:</span><span class="fmt-sel"><select data-bysel aria-label="By"><option value="npc" ${by==='npc'?'selected':''}>NPC</option><option value="place" ${by==='place'?'selected':''}>PLACE</option></select></span></label>`;
  const whoSw = qa || by!=='npc' ? '' : `<label class="fmt-sw"><span>show:</span><span class="fmt-sel"><select data-whosel aria-label="Show"><option value="all" ${scriptWho==='all'?'selected':''}>all</option><option value="app" ${scriptWho==='app'?'selected':''}>appears</option><option value="ment" ${scriptWho==='ment'?'selected':''}>mentioned</option></select></span></label>`;
  const vw = `<label class="fmt-sw"><span>view:</span><span class="fmt-sel"><select data-viewsel aria-label="View"><option value="script" ${qa?'':'selected'}>${esc(T('scripts'))}</option><option value="qa" ${qa?'selected':''}>${esc(T('Q&A'))}</option></select></span></label>`;
  const nidSel = scriptSel>=0 && npcsRaw()[scriptSel]?.id;
  const ed = isAdmin() ? `<span style="display:inline-flex;gap:12px"><a class="mk" href="#write/s">[console]</a><button class="mk" data-act="edit-script">[settings]</button></span>` : '';
  const body = qa ? (f0==='terminal' ? scriptC(list,true) : qaB(list)) : f0==='terminal' ? scriptC(list) : scriptB(list);
  const re = () => pages[mode](location.hash.split('/')[1]);
  const f = mount('script','', `${header('script')}<main class="mainw">
    <div class="crumb"><span><a href="${scriptSel>=0&&f0==='terminal'?'#'+mode:'#'}">← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">${body.path.replace(P_SCRIPTS,()=>TT(P_SCRIPTS)).replace(P_QA,()=>TT(P_QA))}</span></span><span style="display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 18px">${ed}${f0==='terminal'?vw:''}<span>${body.note}</span></span></div>
    ${body.html}</main>${footer(txt('script-ft'), txt('office'))}`);
  $('[data-fmtsel]',f)?.addEventListener('change',scrG(e=>{ scriptFmt=e.target.value; try { localStorage.setItem('domus-script-format',scriptFmt); } catch(e){} if(scriptSel<0) scriptSel=0; re(); }));
  $('[data-bysel]',f)?.addEventListener('change',scrG(e=>{ scriptBy=e.target.value; try { localStorage.setItem('domus-script-by',scriptBy); } catch(x){} scriptSel=0; scriptEv=0; if(location.hash==='#script/0'||location.hash==='#script') re(); else location.hash='#script/0'; }));
  $('[data-whosel]',f)?.addEventListener('change',scrG(e=>{ scriptWho=e.target.value; scriptEv=0; re(); }));
  $('[data-filsel]',f)?.addEventListener('change',scrG(e=>{ scriptFil=e.target.value; scriptEv=0; re(); }));
  $('[data-pronpc]',f)?.addEventListener('change',scrG(e=>{ pronSet('pc',e.target.value); re(); }));
  $('[data-pronnpc]',f)?.addEventListener('change',scrG(e=>{ pronSet('npc',e.target.value); re(); }));
  $('[data-chgsel]',f)?.addEventListener('change',scrG(e=>{ chgShow=e.target.value; try { localStorage.setItem('domus-chg',chgShow); } catch(x){} re(); }));
  $('[data-viewsel]',f)?.addEventListener('change',scrG(e=>{ location.hash='#'+e.target.value+(scriptSel>=0?'/'+scriptSel:''); }));
  $('[data-act=edit-script]',f)?.addEventListener('click', ()=>editScriptSettings());
  $$('[data-npc]',f).forEach(b=>b.onclick=scrG(()=>{ const acc=!!b.closest('.b-acc'); MSTEP=acc?2:0; MFOLD=acc?'e':''; const k=+b.dataset.npc; scriptSel=k; scriptEv=0; qaEv=0; scriptFil=''; if(location.hash==='#'+mode+'/'+k) pages[mode](k); else location.hash='#'+mode+'/'+k; }));
  $$('[data-ev]',f).forEach(b=>b.onclick=scrG(()=>{ MSTEP=(b.closest('.b-pane')?.matches(':first-child')&&+b.dataset.ev>0)?1:2; MFOLD=(b.closest('[data-mfl=e]')&&+b.dataset.ev>0)?'s':''; scriptEv=+b.dataset.ev; scriptQ=''; pages.script(scriptSel); }));
  $$('[data-qe]',f).forEach(b=>b.onclick=scrG(()=>{ MSTEP=b.closest('.b-pane')?.matches(':first-child')?1:2; MFOLD=b.closest('[data-mfl=e]')?'s':''; qaEv=+b.dataset.qe; qaQ=''; pages.qa(scriptSel); }));
  $$('[data-goto]',f).forEach(b=>b.onclick=scrG(()=>{ MSTEP=2; const k=+b.dataset.goto.slice(1)-1; scriptEv=k+1; pages.script(scriptSel); }));
  $$('[data-jump]',f).forEach(b=>b.onclick=()=>document.getElementById(b.dataset.jump)?.scrollIntoView({behavior:'smooth'}));
  $$('[data-pl]',f).forEach(b=>b.onclick=()=>{ const [K,a,i]=b.dataset.pl.split('|'); playAct(K,a,i); });
  $$('[data-gos]',f).forEach(b=>b.onclick=scrG(()=>goScript(b.dataset.gos)));
  $$('[data-goq]',f).forEach(b=>b.onclick=scrG(()=>goQa(b.dataset.goq)));
  $$('[data-qtag]',f).forEach(b=>b.onclick=scrG(()=>{ qaQ=b.dataset.qtag; re(); }));
  $$('[data-sqf]',f).forEach(fm=>fm.onsubmit=e=>{ e.preventDefault(); const v=fm.querySelector('[data-sq]').value.trim(); if(qa) qaQ=v; else scriptQ=v; re(); });
  $$('[data-sqx]',f).forEach(b=>b.onclick=()=>{ if(qa) qaQ=''; else scriptQ=''; re(); });
  $$('.s-hit[data-hit]',f).forEach(b=>b.onclick=()=>{ MSTEP=2; const [k,j]=b.dataset.hit.split(':').map(Number); scriptQ=''; scriptSel=k; scriptEv=j+1; location.hash='#script/'+k; pages.script(k); requestAnimationFrame(()=>document.getElementById('ev-'+j)?.scrollIntoView({block:'start'})); });
  body.bind && body.bind(f);
  $$('.b-mfold',f).forEach(b=>b.onclick=()=>{ MFOLD=MFOLD===b.dataset.mf?'':b.dataset.mf; $$('.b-mfold',f).forEach(x=>{ const on=x.dataset.mf===MFOLD; x.setAttribute('aria-expanded',on); x.firstElementChild.textContent=(on?'▾ ':'▸ ')+x.dataset.lb; }); });
  $$('.b-mback',f).forEach(b=>b.onclick=()=>{ MSTEP=+b.dataset.ms; const p=$('.b-panes',f); if(p) p.dataset.ms=MSTEP; mPaneTop(f); });
  mPaneTop(f);
  if(scrEdOpen()) f.addEventListener('keydown', e=>{ if(e.key==='Escape' && !e.defaultPrevented && scrLeave()) re(); });
}

/* find 옆 filter 칸: 지금 NPC의 스크립트에 나오는 등장인물 · 장소 · event */
const filSel = () => { const n=npcsRaw()[scriptSel]; if(!n || byNow()!=='npc' || !SCR.idx) return ''; const ks=nameKeys(n), cast=new Map(), pl=new Map(); let ev=false;
  SCR.idx.forEach(r=>{ const app=(n.id&&r.npc===n.id)||(r.chars||[]).some(c=>ks.includes(low(c))), men=!app&&(r.ment||[]).some(c=>ks.includes(low(c))); if(!app&&!men) return;
    (r.chars||[]).forEach(c=>{ const k=low(c); if(k&&!ks.includes(k)&&!cast.has(k)) cast.set(k,String(c).trim()); }); if(placeKey(r.npc)) pl.set(r.npc, placeName(r.npc)); if(r.ev) ev=true; });
  const o=(v,t)=>`<option value="${esc(v)}" ${v===scriptFil?'selected':''}>${esc(t)}</option>`, srt=m=>[...m.entries()].sort((a,b)=>a[1]<b[1]?-1:1);
  return `<label style="display:flex;align-items:center;gap:8px"><span>filter:</span><span class="fmt-sel"><select data-filsel aria-label="Filter">${o('','all')}${cast.size?`<optgroup label="cast">${srt(cast).map(([k,t])=>o('c:'+k,t)).join('')}</optgroup>`:''}${pl.size?`<optgroup label="place">${srt(pl).map(([k,t])=>o('p:'+k,t)).join('')}</optgroup>`:''}${ev?o('e','event'):''}</select></span></label>`; };
/* explorer 둘째 줄: by · show · pronoun */
const scrOpts = qa => { const by=byNow(), sel=(k,lab,opts,v)=>`<label class="fmt-sw"><span>${esc(T(lab))}:</span><span class="fmt-sel"><select data-${k} aria-label="${esc(T(lab))}">${opts.map(([x,t])=>`<option value="${x}" ${x===v?'selected':''}>${esc(T(t))}</option>`).join('')}</select></span></label>`;
  const vw=sel('viewsel','view',[['script',T('scripts')],['qa',T('Q&A')]],qa?'qa':'script'); if(qa) return vw + sel('pronpc','you',PRON_OPTS,pronNow('pc')) + sel('pronnpc','npc',PRON_OPTS,pronNow('npc'));
  return vw + sel('bysel','by',[['npc','NPC'],['place','PLACE']],by) + (by==='npc'?sel('whosel','show',[['all','all'],['app','appears'],['ment','mentioned']],scriptWho):'') + sel('pronpc','you',PRON_OPTS,pronNow('pc')) + sel('pronnpc','npc',PRON_OPTS,pronNow('npc')) + sel('chgsel','changes',[['last','latest'],...siteVers().map(v=>['v:'+v,v]),['all','all'],['off','hide']],chgMode()); };
const PRON_OPTS = [['both','he/she'],['he','he'],['she','she'],['they','they']];
/* 07 · viewer: 왼쪽 목록 + 줄 번호가 붙은 본문 한 장 */
function scriptV(list){
  if(scriptSel<0) scriptSel=0;
  const c=list[scriptSel]||{}, no=pad(scriptSel+1,3), L=[];
  L.push({t:'PROFILE',b:1}); (String(c.profile||'').trim()?textLines(c.profile):[{t:'[not written]'}]).forEach(x=>L.push(x)); L.push({t:''});
  const rl=relLines(c); if(rl.length){ L.push({t:'RELATIONS',b:1}); rl.forEach(x=>L.push(x)); L.push({t:''}); }
  groupsOf(c).forEach(g=>{ L.push({t:g.name,b:1}); g.events.forEach(e=>{ L.push({t:`${e.id}  ${e.title}`}); const m=meta(e); if(m) L.push({t:m.replace(/&amp;/g,'&'), g:1}); evLines(e).forEach(x=>L.push(x)); L.push({t:''}); }); });
  if(c.source){ L.push({t:'NOTES',b:1}); L.push({t:TT('Source: {x}',{x:c.source},1)}); }
  while(L.length && !L[L.length-1].t) L.pop();
  return { path:'\\\\DOMUS\\RECORDS\\SCRIPTS\\', note:TT('npc scripts · {n} entries',{n:pad(list.length)}), html:`<div style="padding-top:clamp(48px,7vw,96px);display:flex;flex-wrap:wrap;gap:32px 40px;align-items:flex-start">
    <div role="tablist" class="s-index" aria-label="NPC scripts" aria-orientation="vertical" style="flex:1 1 220px;max-width:280px;display:flex;flex-direction:column">
      ${findForm('s-v')}<div style="padding:0 10px 6px;border-bottom:1px solid var(--ink);font-size:10px;letter-spacing:.08em;color:var(--muted);${scriptQ?'margin-top:18px':''}">NPC INDEX</div>
      ${list.map((n,k)=>{ const on=k===scriptSel; return `<button type="button" role="tab" class="srow" data-npc="${k}" aria-selected="${on}" style="display:grid;grid-template-columns:36px minmax(0,1fr);align-items:center;min-height:44px;padding:0 10px;border-bottom:1px dotted #8A8A8A;background:${on?'var(--ink)':'transparent'};color:${on?'var(--bg)':isWritten(n)?'var(--ink)':'var(--muted)'};font-size:11px;letter-spacing:.02em;text-align:left"><span>${pad(k+1,3)}</span><span style="font-weight:600">${esc(n.name)}</span></button>`; }).join('')}</div>
    <section role="tabpanel" aria-label="Script viewer" data-img="s-panel" style="flex:999 1 620px;min-width:0;border:1px solid var(--ink);background:var(--paper)">
      <div style="background:var(--ink);color:var(--bg);padding:8px 14px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 16px;font-size:11px;letter-spacing:.06em"><span>${TT('RCS / SCRIPT VIEWER — {no} / {name}',{no,name:esc(c.name)})}</span><span>READ ONLY</span></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));border-bottom:1px solid var(--ink);font-size:11px">${[['NPC',c.name],['ROLE',c.role],['LOCATION',c.place],['LAST EDIT',c.edit||'—']].map(([k,v],j)=>`<div style="padding:10px 14px;${j<3?'border-right:1px solid var(--line);':''}"><div style="font-size:10px;letter-spacing:.08em;color:var(--muted)">${k}</div><div style="margin-top:3px;${j===3?'color:var(--muted)':''}">${esc(v)}</div></div>`).join('')}</div>
      <div style="padding:14px 0 18px;font-size:12px;line-height:24px">${L.map((l,k)=>`<div style="display:grid;grid-template-columns:52px minmax(0,1fr);gap:0 14px;padding-right:18px"><span style="text-align:right;color:var(--faint);font-size:11px">${pad(k+1,3)}</span>${l.g?`<span style="color:var(--muted)">${esc(l.t)}</span>`:lineHTML(l)}</div>`).join('')}</div>
      <div style="border-top:1px solid var(--line);padding:8px 14px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 16px;font-size:10px;letter-spacing:.06em;color:var(--muted)"><span>${TT('END OF ENTRY · {no}',{no})}</span><span>${TT('{n} LINES',{n:pad(L.length)})}</span></div></section></div>` };
}

/* A · register: 이름 등록부(A1) → 한 NPC를 위에서 아래로 읽는 문서(A2) */
function scriptA(list){
  if(scriptSel<0){
    const letters=[...new Set(list.map(n=>String(n.name||'?')[0].toUpperCase()))].sort(), written=list.filter(isWritten).length;
    const lastK=list.findIndex(n=>n.edit&&n.edit!=='—');
    const rows=letters.map(L=>`<section id="reg-${esc(L)}" aria-label="${esc(L)}" style="display:grid;grid-template-columns:56px minmax(0,1fr);border-top:1px solid var(--ink)"><div style="padding-top:8px;font-family:var(--f-narrow);font-weight:700;font-size:28px;line-height:1">${esc(L)}</div><div>${list.map((n,k)=>({n,k})).filter(x=>String(x.n.name||'?')[0].toUpperCase()===L).map(({n,k})=>{ const w=isWritten(n);
      return `<button class="a-row" data-npc="${k}" data-find="${esc((n.name+' '+n.place).toLowerCase())}" style="${w?'':'color:var(--muted)'}"><span>${pad(k+1,3)}</span><b style="${w?'font-weight:600':'font-weight:400'}">${esc(n.name)}</b><span class="a-hide">${esc(n.place)}</span><span>${w?TT('{n} events',{n:n._count}):'not yet'}</span><span aria-hidden="true">${w?'→':''}</span></button>`; }).join('')}</div></section>`).join('');
    return { path:'\\\\DOMUS\\RECORDS\\SCRIPTS\\', note:TT('npc scripts · {n} entries',{n:pad(list.length)}), html:`<div class="a-split" style="padding-top:clamp(48px,7vw,96px)">
      <div style="display:flex;flex-direction:column;gap:28px">
        <h1 style="margin:0;font-family:var(--f-narrow);font-weight:700;font-size:clamp(36px,4.2vw,56px);line-height:.95;letter-spacing:.01em">NPC SCRIPT<br>REGISTER</h1>
        <p style="margin:0;max-width:34ch;color:var(--muted);line-height:1.6">One entry per character. Each entry holds the full script — every event, line and branch — in a single document you read top to bottom.</p>
        <label style="display:flex;flex-direction:column;gap:6px"><span style="font-size:10px;letter-spacing:.08em;color:var(--muted)">FIND A NAME OR PLACE</span><input type="search" class="a-in" id="aFind"></label>${findForm('s-a')}
        <nav class="a-letters" aria-label="Letters">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(L=>letters.includes(L)?`<button data-jump="reg-${L}">${L}</button>`:`<span>${L}</span>`).join('')}</nav>
        <dl style="margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 20px;padding-top:14px;border-top:1px solid var(--line)"><dt class="mute">ENTRIES</dt><dd style="margin:0">${pad(list.length)}</dd><dt class="mute">WRITTEN</dt><dd style="margin:0">${pad(written)}</dd><dt class="mute">LAST EDIT</dt><dd style="margin:0">${lastK>=0?`${pad(lastK+1,3)} ${esc(list[lastK].name)} · ${esc(list[lastK].edit)}`:'—'}</dd></dl></div>
      <div id="aRows">${rows}</div></div>`,
      bind:f=>{ $('#aFind',f).oninput=e=>{ const q=e.target.value.trim().toLowerCase(); $$('#aRows .a-row',f).forEach(r=>r.style.display=!q||r.dataset.find.includes(q)?'':'none'); }; } };
  }
  const c=list[scriptSel], gs=groupsOf(c), no=pad(scriptSel+1,3), n=c._count;
  const art=e=>`<article id="ev-${e.k}" data-find style="padding:26px 0 30px;border-top:1px solid var(--line)"><div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 16px"><span style="font-family:var(--f-mono);font-size:12px">${e.id}</span><h3 style="margin:0;font-family:var(--f-narrow);font-weight:700;font-size:22px;letter-spacing:.01em">${fmt(e.title)}</h3></div>${meta(e)?`<div class="a-meta" style="margin:6px 0 20px">${meta(e)}</div>`:'<div style="height:14px"></div>'}<div class="a-text">${evDoc(e,'a')}</div></article>`;
  const sec=(i,name,right,inner)=>`<section id="g-${i}" style="margin-top:44px"><h2 class="a-h2"><span>${pad(i)}&nbsp;&nbsp;${esc(name)}</span><span style="font-weight:400;color:var(--muted)">${right}</span></h2>${inner}</section>`;
  return { path:`\\\\DOMUS\\RECORDS\\SCRIPTS\\${no}-${esc(String(c.name).replace(/\s+/g,'-'))}\\`, note:TT('entry {no} · {n} events · read in full',{no,n:pad(n)}), html:`<div class="a-read" style="padding-top:clamp(48px,7vw,96px)">
    <aside aria-label="Contents" class="a-toc"><div style="padding:0 8px 6px;border-bottom:1px solid var(--ink);font-size:10px;letter-spacing:.08em;color:var(--muted)">CONTENTS</div>
      <label style="display:flex;align-items:center;gap:8px;padding:10px 8px 4px"><span style="color:var(--muted);white-space:nowrap">find:</span><input type="search" id="aFind2" class="a-in" style="height:26px;border-bottom-color:var(--faint);font-size:11px"></label>
      <nav aria-label="Events" style="display:flex;flex-direction:column"><button data-jump="g-1" style="margin-top:10px;font-weight:600"><span>01</span><span>PROFILE</span></button>
        ${gs.map((g,i)=>`<button data-jump="g-${i+2}" style="margin-top:10px;font-weight:600"><span>${pad(i+2)}</span><span>${esc(g.name)}</span></button>${g.events.map(e=>`<button data-jump="ev-${e.k}" style="color:var(--muted)"><span>${e.id}</span><span>${esc(e.title)}</span></button>`).join('')}`).join('')}</nav>
      <button data-jump="top-entry" style="margin-top:18px;color:var(--muted);grid-template-columns:1fr">↑ top of entry</button></aside>
    <div style="min-width:0"><header id="top-entry" style="display:flex;flex-direction:column;gap:14px"><span style="font-size:11px;color:var(--muted)">${TT('ENTRY {no}',{no})}</span>
      <h1 style="margin:0;font-family:var(--f-narrow);font-weight:700;font-size:clamp(44px,5.4vw,76px);line-height:.9;letter-spacing:.01em">${esc(c.name)}</h1>
      <dl style="margin:6px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));border-top:1px solid var(--ink);border-bottom:1px solid var(--ink)">${[['ROLE',esc(c.role)],['LOCATION',esc(c.place)],['EVENTS',pad(n)],['LAST EDIT',`<span class="mute">${esc(c.edit||'—')}${c.source?' · '+TT('Source: {x}',{x:esc(c.source)}):''}</span>`]].map(([k,v])=>`<div style="padding:8px 12px 8px 0"><dt style="font-size:10px;letter-spacing:.08em;color:var(--muted)">${k}</dt><dd style="margin:3px 0 0">${v}</dd></div>`).join('')}</dl></header>
      ${sec(1,'PROFILE','entry text',`<div class="a-text" style="padding-top:22px">${String(c.profile||'').trim()?blocksHTML(c.profile,'a'):'<p class="ph-t">[not written]</p>'}</div>`)}
      ${gs.map((g,i)=>sec(i+2,g.name,TT('{n} events',{n:pad(g.events.length)}),g.events.map(art).join(''))).join('')}</div></div>`,
    bind:f=>{ $('#aFind2',f).oninput=e=>{ const q=e.target.value.trim().toLowerCase(); $$('article[data-find]',f).forEach(a=>a.style.display=!q||a.textContent.toLowerCase().includes(q)?'':'none'); }; } };
}

/* B · explorer: 목록 · 사건 · 본문 세 칸, 찾기는 모든 NPC에서 */
function scriptB(list){
  if(scriptSel<0) scriptSel=0;
  const c=list[scriptSel], gs=groupsOf(c), no=pad(scriptSel+1,3);
  const evs=c.events||[]; if(scriptEv>evs.length) scriptEv=0;
  const curG = scriptEv===0 ? null : gs.find(g=>g.events.some(e=>e.k===scriptEv-1));
  const cur = scriptEv===0 ? null : {...evs[scriptEv-1], id:evId(scriptEv-1), k:scriptEv-1};
  const canEd = isAdmin() && byNow()==='npc' && typeof scrGroupRename==='function';
  if(scrNew && scrNew.k!==scriptSel) scrNew=null; if(scrNew || !cur || cur._id!==scrEd) scrEd=null; if(scrRen!==scriptSel || !canEd) scrRen=null; if(cur || !canEd) prEd=false;
  const edRow = scrEd && SCR.full[scrEd];
  const tree = list.map((n,k)=>{ const on=k===scriptSel; if(!sfShow(n)) return ''; const head=`<button type="button" class="b-item" data-npc="${k}" style="grid-template-columns:2ch minmax(0,1fr) auto;${on?'font-weight:600':isWritten(n)?'':'color:var(--muted)'}"><span>${on?'▾':'▸'}</span><span style="color:var(--ink)">${pad(k+1,3)} ${esc(n.name)}</span><span style="font-weight:400;color:var(--muted)">${n._count}</span></button>`;
    if(!on) return head;
    return head + `<button type="button" class="b-item" data-ev="0" aria-pressed="${scriptEv===0}" style="grid-template-columns:2ch minmax(0,1fr) auto;padding-left:28px"><span>${scriptEv===0?'▾':'▸'}</span><span>PROFILE</span><span>0</span></button>`
      + gs.map(g=>{ const o=curG===g; if(scrRen!==null) return `<div class="b-item" style="grid-template-columns:2ch minmax(0,1fr) auto auto;column-gap:6px;padding-left:28px"><span>▸</span><input type="text" class="b-in" data-sgn="${esc(g.name)}" value="${esc(g.name)}" aria-label="group name"><span class="wr-tools"><button type="button" data-sgm data-d="-1" title="up">↑</button><button type="button" data-sgm data-d="1" title="down">↓</button></span><span>${g.events.length}</span></div>`; return `<button type="button" class="b-item" data-ev="${g.events[0].k+1}" aria-pressed="${o}" style="grid-template-columns:2ch minmax(0,1fr) auto;padding-left:28px"><span>${o?'▾':'▸'}</span><span>${esc(g.name)}</span><span>${g.events.length}</span></button>`; }).join(''); }).join('');
  const evList = curG ? curG.events.map(e=>`<button type="button" class="b-item" data-ev="${e.k+1}" aria-pressed="${e.k===scriptEv-1}" style="grid-template-columns:4ch minmax(0,1fr) auto;column-gap:12px;min-height:40px"><span>${e.id}</span><span>${fmt(e.title)}${evTags(e)}</span><span style="opacity:.75">${fmt(e.where)}</span></button>`).join('') : `<div style="padding:12px;color:var(--muted)">entry text only — read it in the text pane.</div>`;
  let text, nlines;
  if(cur){ const leads=cur._id?[]:parseText(cur.text).filter(b=>b.k==='ch'&&b.to).map(b=>b.to); const from=cur._id?[]:evs.map((e,k)=>({k,to:e._id?[]:parseText(e.text).filter(b=>b.k==='ch').map(b=>b.to)})).filter(x=>x.to.includes(cur.id)).map(x=>evId(x.k));
    nlines=cur._id?(SCR.full[cur._id]?(loc(SCR.full[cur._id].body?.scenes||[])).reduce((a,x)=>a+String(x.text||'').split('\n').length,0):0):String(cur.text||'').split('\n').length;
    text=`<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;padding-bottom:10px;border-bottom:1px solid var(--ink)"><span style="font-weight:600">${cur.id}</span><span style="font-family:var(--f-narrow);font-weight:700;font-size:20px;letter-spacing:.01em">${titleChg(cur, fmt(cur.title))}</span></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:4px 16px;padding:10px 0 16px;color:var(--muted)">${[['WHERE',cur.where],['WHEN',cur.when],['PASSAGE',cur.passage],['NEEDS',cur.needs]].filter(x=>String(x[1]||'').trim()).map(([k,v])=>k==='NEEDS'?`<div class="nd-w"><span>${esc(T(k))}</span>${needsHTML(v)}</div>`:`<span>${esc(T(k))} ${esc(v)}</span>`).join('')}</div>
      ${evDoc(cur,'b')}${from.length||leads.length?`<div style="margin-top:18px;color:var(--muted)">${from.length?'LINKED FROM '+from.join(', '):''}${from.length&&leads.length?' · ':''}${leads.length?'LEADS TO '+leads.join(', '):''}</div>`:''}`; }
  else { nlines=String(c.profile||'').split('\n').length; text=`<div style="padding-bottom:10px;border-bottom:1px solid var(--ink);font-family:var(--f-narrow);font-weight:700;font-size:20px">PROFILE</div><div style="padding:10px 0 16px;color:var(--muted)">${esc(T('ROLE'))} ${esc(c.role)} · ${esc(T('LOCATION'))} ${esc(c.place)}</div>${String(c.profile||'').trim()?blocksHTML(c.profile,'b'):'<p class="ph-t">[not written]</p>'}${relHTML(c)?`<div style="margin-top:18px"><span class="mute">RELATIONS</span><br>${relHTML(c)}</div>`:''}`; }
  if(scrNew) text = scrNewForm(c.name, scrNew.grp); else if(edRow) text = scrInlineForm(edRow); else if(prEd) text = prInlineForm(npcsRaw()[scriptSel]);
  const where = cur ? `${esc(curG.name)} › ${cur.id}` : 'PROFILE';
  let results='';
  if(scriptQ){ const r=findHits(scriptQ)||{hits:[]};
    results=`<div class="b-head"><span>${r.loading&&!r.hits.length?esc(T('loading…')):TT('{n} HITS',{n:r.hits.length})}</span><span><button class="lk" data-clear style="text-decoration:underline">close search</button></span></div><div class="b-scroll" style="max-height:640px">${r.hits.map(h=>`<button class="b-res" ${h.sid?`data-gos="${esc(h.sid)}"`:`data-hit="${h.k}:${h.j}"`}><span style="font-weight:600">${esc(String(h.group||'').toUpperCase())}</span><span class="b-hide" style="color:var(--muted)">${pad(h.k+1,3)} ${esc(h.name)}</span><span>${fmt(h.title)}${h.summary?` <span style="color:var(--muted)">${esc(h.summary)}</span>`:''}</span></button>`).join('')}</div>`; }
  return { path:`\\\\DOMUS\\RECORDS\\SCRIPTS\\${esc(String(c.name).replace(/\s+/g,'-'))}\\${cur?esc(curG.name.replace(/\s+/g,'-')):'PROFILE'}\\`, note:TT('explorer · {n} entries',{n:pad(list.length)}), html:`<div style="padding-top:clamp(48px,7vw,96px)"><section class="b-win" data-img="s-panel" aria-label="Script explorer">
    <div class="b-bar"><span>${esc(T(scriptQ?'RCS SCRIPT EXPLORER — SEARCH':'RCS SCRIPT EXPLORER'))}</span><span>${esc(c.name)} › ${where}</span><span>${scrEdOpen()?'EDITING':'READ ONLY'}</span></div>
    <form class="b-tool sq-wrap${txAllCls()}" id="bFind"><label style="display:flex;align-items:center;gap:8px;flex:1 1 260px"><span>${LENS} ${esc(T('find:'))}</span><input type="search" class="b-in" id="bQ" value="${esc(scriptQ)}" aria-label="Search all entries"></label>${sqBtn()}<span class="mute sq-in">${esc(T('in: all entries'))} ↵</span>${sqPop()}</form>
    <div class="b-tool b-opt${txAllCls()}">${scrOpts()}</div>
    ${scriptQ?results:`<div class="b-panes${txAllOn()?' tx-all':''}" data-ms="${MSTEP}">
      <div class="b-pane sf-wrap${txAllCls()}"><div class="b-head"><span>ENTRIES</span><span>${sfBtn()} ${canEd?(scrRen!==null?'<button type="button" class="lk" data-sgok>save</button> <button type="button" class="lk b-x" data-sgno title="닫기" aria-label="닫기">close ✕</button> ':'<button type="button" class="lk" data-sgren>edit</button> '):''}${scrRen!==null?'':pad(list.length)}</span></div><div class="b-scroll" role="tree" aria-label="Entries">${tree}</div>${sfPop(list)}</div>
      <div class="b-pane${txAllCls()}"><button type="button" class="b-mback" data-ms="0">‹ ENTRIES</button><div class="b-head"><span>${cur?esc(curG.name):'PROFILE'}</span><span>${canEd?'<button type="button" class="lk" data-snew title="새 스크립트">+</button> ':''}${cur?TT('{n} events',{n:pad(curG.events.length)}):''}</span></div><div class="b-scroll">${evList}</div></div>
      <div class="b-pane${txCls()}">${mAcc(scrRen===null?tree:'', cur?curG.name:'', evList, cur?TT('{n} events',{n:pad(curG.events.length)}):'', pad(list.length))}<div class="b-head"><span>${scrNew?'TEXT · NEW':TT('TEXT · {id}',{id:cur?cur.id:esc(T('PROFILE'))})}</span><span>${txBtn()}${scrNew?'<button type="button" class="lk" data-snup>upload</button> <button type="button" class="lk b-x" data-sncancel title="닫기" aria-label="닫기">close ✕</button>':edRow?'<button type="button" class="lk" data-sisave>save</button> <button type="button" class="lk b-x" data-sicancel title="닫기" aria-label="닫기">close ✕</button>':prEd?'<button type="button" class="lk" data-prsave>save</button> <button type="button" class="lk b-x" data-prcancel title="닫기" aria-label="닫기">close ✕</button>':(canEd&&cur&&cur._id&&SCR.full[cur._id]?`<button type="button" class="lk" data-sexp="${esc(cur._id)}">export</button> <button type="button" class="lk" data-sedit>edit</button> `:canEd&&!cur?`<button type="button" class="lk" data-sexpn="${scriptSel}">export</button> <button type="button" class="lk" data-predit>edit</button> `:'')+TT('{n} lines',{n:pad(nlines)})}</span></div><div class="b-scroll"><div class="b-text">${text}</div></div></div></div>`}
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 16px;padding:5px 12px;border-top:1px solid var(--ink);color:var(--muted)"><span>${no} ${esc(c.name)} › ${where}</span><span>${scrEdOpen()?'editing':'read only'}</span></div></section></div>`,
    bind:f=>{ $('#bFind',f).onsubmit=e=>{ e.preventDefault(); if(!scrLeave()) return; scriptQ=$('#bQ',f).value.trim(); pages.script(scriptSel); };
      $('[data-clear]',f)?.addEventListener('click',()=>{ scriptQ=''; pages.script(scriptSel); });
      $$('[data-hit]',f).forEach(b=>b.onclick=()=>{ MSTEP=2; const [k,j]=b.dataset.hit.split(':').map(Number); scriptQ=''; scriptSel=k; scriptEv=j+1; location.hash='#script/'+k; pages.script(k); });
      /* 관리자: 묶음 이름 바꾸기, 본문 고치기 (탐색기 안에서) */
      const again=()=>pages.script(scriptSel);
      $('[data-sgren]',f)?.addEventListener('click',()=>{ if(!scrLeave()) return; scrRen=scriptSel; again(); setTimeout(()=>{ const x=$('[data-sgn]'); if(x){ x.focus(); x.select(); } },0); });
      $('[data-sgno]',f)?.addEventListener('click',()=>{ if(scrLeave()) again(); });
      $$('[data-sgm]',f).forEach(b=>b.onclick=()=>{ const it=b.closest('.b-item'), d=+b.dataset.d, sib=d<0?it.previousElementSibling:it.nextElementSibling; if(!sib||!sib.querySelector('[data-sgn]')) return; d<0?sib.before(it):sib.after(it); it.closest('.b-win').dataset.moved='1'; b.focus(); });
      const ren=async()=>{ const b=$('[data-sgok]',f), m={}, ins=$$('[data-sgn]',f), ord=ins.map(x=>x.dataset.sgn); ins.forEach(x=>{ const v=String(x.value||'').trim().toUpperCase(); if(v && v!==x.dataset.sgn) m[x.dataset.sgn]=v; });
        if(!Object.keys(m).length && ord.join('|')===gs.map(g=>g.name).join('|')){ scrRen=null; again(); return; }
        b.disabled=true; b.textContent='saving…'; try { await scrGroupRename(scriptSel, m, ord); scrRen=null; again(); } catch(x){ b.disabled=false; b.textContent=x.message||'failed'; } };
      $('[data-sgok]',f)?.addEventListener('click',ren);
      $$('[data-sgn]',f).forEach(x=>x.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); ren(); } if(e.key==='Escape'){ e.preventDefault(); if(scrLeave()) again(); } }));
      $('[data-sedit]',f)?.addEventListener('click',()=>{ if(!scrLeave()) return; scrEd=cur._id; again(); });
      $('[data-predit]',f)?.addEventListener('click',()=>{ if(!scrLeave()) return; prEd=true; again(); });
      $('[data-snew]',f)?.addEventListener('click',()=>{ if(!scrLeave()) return; MSTEP=2; scrNew={k:scriptSel, grp:curG?curG.name:''}; again(); setTimeout(()=>$('[data-sntxt]')?.focus(),0); });
      if(scrNew) scrNewBind(f, c.name, scrNew.grp, ()=>{ scrNew=null; again(); });
      if(edRow) scrInlineBind(f, scrEd, c.name, ()=>{ scrEd=null; again(); });
      if(prEd) prInlineBind(f, scriptSel, ()=>{ prEd=false; again(); }); } };
}

/* Q&A · C explorer: 목록 · 질문 · 본문 세 칸 (스크립트 explorer와 같은 틀) */
function qaB(list){
  if(scriptSel<0) scriptSel=0;
  const c=list[scriptSel], gs=qaGroups(c), qs=c.qas||[], no=pad(scriptSel+1,3);
  if(qaEv<1||qaEv>qs.length) qaEv=qs.length?1:0;
  const cur = qaEv ? {...qs[qaEv-1], id:qaId(qaEv-1), k:qaEv-1} : null;
  const curG = cur ? gs.find(g=>g.items.some(e=>e.k===cur.k)) : null;
  const none = esc(T(c._loaded?'no Q&A yet':'loading…'));
  const canEd = isAdmin() && !!c.id && c._loaded && typeof qaInlineForm==='function';
  if(qaNew && qaNew.k!==scriptSel) qaNew=null; if(qaNew || !cur || cur._id!==qaEd) qaEd=null; if(!canEd){ qaNew=null; qaEd=null; }
  const edQ = qaEd && (QA.list[c.id]||[]).find(r=>r.id===qaEd);
  const tree = list.map((n,k)=>{ const on=k===scriptSel; const head=`<button type="button" class="b-item" data-npc="${k}" style="grid-template-columns:2ch minmax(0,1fr) auto;${on?'font-weight:600':n._count?'':'color:var(--muted)'}"><span>${on?'▾':'▸'}</span><span style="color:var(--ink)">${pad(k+1,3)} ${esc(n.name)}</span><span style="font-weight:400;color:var(--muted)">${n._count}</span></button>`;
    if(!on) return head;
    return head + gs.map(g=>{ const o=curG===g; return `<button type="button" class="b-item" data-qe="${g.items[0].k+1}" aria-pressed="${o}" style="grid-template-columns:2ch minmax(0,1fr) auto;padding-left:28px"><span>${o?'▾':'▸'}</span><span>${esc(g.name)}</span><span>${g.items.length}</span></button>`; }).join(''); }).join('');
  const qList = curG ? curG.items.map(e=>`<button type="button" class="b-item" data-qe="${e.k+1}" aria-pressed="${e.k===cur.k}" style="grid-template-columns:4ch minmax(0,1fr) auto;column-gap:12px;min-height:40px"><span>${e.id}</span><span>${fmt(qaFirst(e))}</span><span style="opacity:.75">${e.steps.length>1?TT('{n} linked',{n:e.steps.length-1}):''}</span></button>`).join('') : `<div style="padding:12px;color:var(--muted)">${none}</div>`;
  const nlines = cur ? cur.steps.reduce((a,x)=>a+String(x.q||'').split('\n').length+String(x.a||'').split('\n').length,0) : 0;
  const text = qaNew ? scrNewForm(c.name, qaNew.grp, true) : edQ ? qaInlineForm(edQ) : cur ? `<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;padding-bottom:10px;border-bottom:1px solid var(--ink)"><span style="font-weight:600">${cur.id}</span><span style="color:var(--muted)">${esc(curG.name)}</span></div><div style="padding-top:16px">${qaDoc(cur)}</div>` : `<p class="ph-t">[${none}]</p>`;
  const where = cur ? `${esc(curG.name)} › ${cur.id}` : '—';
  let results='';
  if(qaQ){ const r=qaHits(qaQ)||{hits:[]};
    results=`<div class="b-head"><span>${r.loading?esc(T('loading…')):TT('{n} HITS',{n:r.hits.length})}</span><span><button class="lk" data-clear style="text-decoration:underline">close search</button></span></div><div class="b-scroll" style="max-height:640px">${r.hits.map(h=>`<button class="b-res" data-goq="${esc(h.qid)}"><span style="font-weight:600">${esc(h.group)}</span><span class="b-hide" style="color:var(--muted)">${pad(h.k+1,3)} ${esc(h.name)}</span><span>${fmt(h.title)}${h.summary?` <span style="color:var(--muted)">${esc(h.summary)}</span>`:''}</span></button>`).join('')}</div>`; }
  return { path:`${P_QA}${esc(String(c.name).replace(/\s+/g,'-'))}\\${cur?esc(curG.name.replace(/\s+/g,'-'))+'\\':''}`, note:TT('Q&A · {n} entries',{n:pad(list.length)}), html:`<div style="padding-top:clamp(48px,7vw,96px)"><section class="b-win" data-img="s-panel" aria-label="Q&amp;A explorer">
    <div class="b-bar"><span>${esc(T(qaQ?'RCS Q&A EXPLORER — SEARCH':'RCS Q&A EXPLORER'))}</span><span>${esc(c.name)} › ${where}</span><span>${scrEdOpen()?'EDITING':'READ ONLY'}</span></div>
    <form class="b-tool${txAllCls()}" id="bFind"><label style="display:flex;align-items:center;gap:8px;flex:1 1 260px"><span>${LENS} ${esc(T('find:'))}</span><input type="search" class="b-in" id="bQ" value="${esc(qaQ)}" aria-label="${esc(T('find in all Q&A'))}"></label><span class="mute sq-in">${esc(T('in: all entries'))} ↵</span></form>
    <div class="b-tool b-opt${txAllCls()}">${scrOpts(true)}</div>
    ${qaQ?results:`<div class="b-panes${txAllOn()?' tx-all':''}" data-ms="${MSTEP}">
      <div class="b-pane${txAllCls()}"><div class="b-head"><span>ENTRIES</span><span>${pad(list.length)}</span></div><div class="b-scroll" role="tree" aria-label="Entries">${tree}</div></div>
      <div class="b-pane${txAllCls()}"><button type="button" class="b-mback" data-ms="0">‹ ENTRIES</button><div class="b-head"><span>${cur?esc(curG.name):''}</span><span>${canEd?'<button type="button" class="lk" data-qnew title="새 Q&amp;A">+</button> ':''}${cur?pad(curG.items.length):''}</span></div><div class="b-scroll">${qList}</div></div>
      <div class="b-pane${txCls()}">${mAcc(tree, curG?curG.name:'', qList, curG?pad(curG.items.length):'', pad(list.length))}<div class="b-head"><span>${qaNew?'TEXT · NEW':TT('TEXT · {id}',{id:cur?cur.id:'—'})}</span><span>${txBtn()}${qaNew?'<button type="button" class="lk" data-snup>upload</button> <button type="button" class="lk b-x" data-sncancel title="닫기" aria-label="닫기">close ✕</button>':edQ?'<button type="button" class="lk" data-qsave>save</button> <button type="button" class="lk b-x" data-qcancel title="닫기" aria-label="닫기">close ✕</button>':(canEd&&cur?'<button type="button" class="lk" data-qedit>edit</button> ':'')+TT('{n} lines',{n:pad(nlines)})}</span></div><div class="b-scroll"><div class="b-text">${text}</div></div></div></div>`}
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 16px;padding:5px 12px;border-top:1px solid var(--ink);color:var(--muted)"><span>${no} ${esc(c.name)} › ${where}</span><span>${scrEdOpen()?'editing':'read only'}</span></div></section></div>`,
    bind:f=>{ $('#bFind',f).onsubmit=e=>{ e.preventDefault(); if(!scrLeave()) return; qaQ=$('#bQ',f).value.trim(); pages.qa(scriptSel); };
      $('[data-clear]',f)?.addEventListener('click',()=>{ qaQ=''; pages.qa(scriptSel); });
      /* 관리자: Q&A 고치기 · 새 Q&A (탐색기 안에서) */
      const again=()=>pages.qa(scriptSel);
      $('[data-qedit]',f)?.addEventListener('click',()=>{ if(!scrLeave()) return; qaEd=cur._id; again(); });
      $('[data-qnew]',f)?.addEventListener('click',()=>{ if(!scrLeave()) return; MSTEP=2; qaNew={k:scriptSel, grp:curG?curG.name:''}; again(); setTimeout(()=>$('[data-sntxt]')?.focus(),0); });
      if(qaNew) scrNewBind(f, c.name, qaNew.grp, ok=>{ qaNew=null; if(ok){ Object.keys(QA.list).forEach(qaDrop); qaEv=0; } again(); });
      if(edQ) qaInlineBind(f, edQ, c.name, ()=>{ qaEd=null; again(); }); } };
}

/* C · terminal: 데이터셋 목록(C1) → 한 사건씩 읽는 BROWSE(C2). qa=true면 같은 틀로 Q&A */
function scriptC(list, qa){
  const mode=qa?'qa':'script', Q=qa?qaQ:scriptQ;
  const now=new Date(), stamp=`${pad(now.getDate())} ${['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][now.getMonth()]} ${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const who = auth?'ADMIN':'GUEST';
  const dash = '<div class="pre dim" aria-hidden="true" style="overflow:hidden">'+'-'.repeat(220)+'</div>';
  const stars = t => `<div class="pre dim stars" aria-hidden="true"><span>****** </span><i>${'*'.repeat(140)}</i><span> ${t} </span><i style="direction:rtl">${'*'.repeat(140)}</i></div>`;
  const ds = n => (qa?'RCS.QA.':'RCS.SCRIPT.')+String(n.name||'').toUpperCase().replace(/[^A-Z0-9]+/g,'');
  const top = (title,right,scroll) => `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 3ch;padding:4px 2ch;background:var(--ink);color:var(--bg)"><span class="pre">${TT('RCS  DOMUS RECORDS CONTROL SYSTEM')}</span><span class="pre hide-s">${TT(qa?'Q&A LIBRARY · VOL DOM002':'SCRIPT LIBRARY · VOL DOM001')}</span><span class="pre">${TT('TERM 04 · {who} · {time}',{who,time:stamp})}</span></div>
    <div style="padding:10px 2ch 0;display:flex;flex-direction:column"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 3ch"><span class="pre" style="font-weight:600">${title}</span><span class="pre">${right}</span></div>
    <form id="cCmd" style="display:flex;flex-wrap:wrap;align-items:center;gap:0 3ch;margin:0"><label style="flex:1 1 30ch;min-width:0;display:flex;align-items:center"><span class="pre">${TT('COMMAND ===>')} </span><input class="cmd" id="cIn" type="text" spellcheck="false" autocomplete="off" aria-label="Command"></label><span class="pre">${TT('SCROLL ===>')} <span style="text-decoration:underline">${TT(scroll)}</span></span></form></div>`;
  const keys = ks => `<nav aria-label="Function keys" style="display:flex;flex-wrap:wrap;gap:0 1ch;padding:2px 1ch;border-top:1px solid var(--ink)">${ks.map(([l,a])=>`<button type="button" class="fk" data-fk="${a}">${TT(l)}</button>`).join('')}</nav>`;
  const bindCmd = (f, extra) => { $('#cCmd',f).onsubmit=e=>{ e.preventDefault(); const v=$('#cIn',f).value.trim(); if(!v) return; const u=v.toUpperCase().replace(/^(B|BROWSE)\s+/,'');
      if(extra && extra(u)) return;
      const fm=v.match(/^(?:F|FIND)\s+(.+)$/i); if(fm){ if(qa) qaQ=fm[1].trim(); else scriptQ=fm[1].trim(); pages[mode](location.hash.split('/')[1]); return; }
      const k = /^\d+$/.test(u) ? +u-1 : list.findIndex(n=>ds(n).endsWith(u.replace(/[^A-Z0-9]/g,'')) || String(n.name).toUpperCase()===u);
      if(k>=0 && k<list.length){ scriptEv=0; qaEv=0; location.hash='#'+mode+'/'+k; } else { const m=$('#cMsg',f); if(m) m.textContent=TT('RCS0404E  {x} NOT FOUND.',{x:v.toUpperCase()},1); } };
    $$('[data-fk]',f).forEach(b=>b.onclick=()=>{ const a=b.dataset.fk;
      if(a==='exit') location.hash = scriptSel>=0 ? '#'+mode : '#';
      else if(a==='find') $('#cIn',f).focus();
      else if(a==='up') window.scrollBy({top:-400,behavior:'smooth'}); else if(a==='down') window.scrollBy({top:400,behavior:'smooth'});
      else if(a==='help'){ const m=$('#cMsg',f); if(m) m.textContent=T('RCS0001I  TYPE A NAME OR ROW NUMBER, THEN ENTER. F3 EXIT.'); }
      else if(a==='prev'||a==='next'){ const d=a==='next'?1:-1; if(qa){ const n=(list[scriptSel].qas||[]).length; qaEv=Math.max(1,Math.min(n,qaEv+d)); } else { const n=(list[scriptSel].events||[]).length; scriptEv=Math.max(0,Math.min(n,scriptEv+d)); } pages[mode](scriptSel); } }); };
  if(scriptSel<0){
    return { path:qa?P_QA:P_SCRIPTS, note:TT(qa?'npc Q&A · {n} data sets':'npc scripts · {n} data sets',{n:pad(list.length)}), html:`<div style="padding-top:clamp(48px,7vw,96px);flex:1 1 auto;display:flex;flex-direction:column"><section class="term" data-img="s-panel" aria-label="Records control system terminal">
      ${top(qa?'DSLIST  RCS.QA.*':'DSLIST  RCS.SCRIPT.*',TT('ROW {n} OF {total}',{n:'0001',total:pad(list.length,4)}),'PAGE')}
      ${Q?`<div style="padding:12px 2ch 0">${findForm('s-c',qa)}</div>`:''}<div style="flex:1 1 auto;padding:20px 2ch 20px;display:flex;flex-direction:column;min-width:0"><span class="dim" style="white-space:pre">${TT('Line commands:  B Browse   F Find   P Print')}</span><div style="height:20px"></div>
        <div style="overflow-x:auto"><div role="table" aria-label="Script data sets">
          <div role="row" class="still g-ds" style="color:var(--ink);padding-bottom:0"><span>S</span><span>DATA SET</span><span class="hide-s">NPC</span><span class="hide-s">LOCATION</span><span>MEMBERS</span><span class="hide-s">UPDATED</span><span class="hide-s">STATUS</span></div>${dash}
          ${list.map((n,k)=>{ const w=qa?n._count>0:isWritten(n); return `<button role="row" class="${w?'tr':'still'} g-ds" data-npc="${k}"><span ${k===0?'class="cur"':''} aria-hidden="true">_</span><span style="color:var(--ink);${w?'font-weight:600':''}">${ds(n)}</span><span class="hide-s">${esc(n.name)}</span><span class="hide-s">${esc(n.place)}</span><span>${n._count}</span><span class="hide-s">${esc(n.edit||'--')}</span><span class="hide-s">${TT(w?'OPEN':'EMPTY')}</span></button>`; }).join('')}
          ${stars(TT('END OF DATA SET LIST'))}</div></div>
        <p class="dim" style="margin:auto 0 0;padding-top:24px">${TT(qa?'One data set per NPC. Each member is one question with its follow-ups.':'One data set per NPC. Each member is one event, stored in full and read with BROWSE.')}</p></div>
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 3ch;padding:0 2ch 4px"><span class="pre" id="cMsg">${TT('RCS0021I  {n} DATA SETS LISTED.',{n:pad(list.length)})}</span><span class="pre dim">READ ONLY</span></div>
      ${keys([['F1=HELP','help'],['F3=EXIT','exit'],['F5=FIND','find'],['F7=UP','up'],['F8=DOWN','down'],['F12=CANCEL','exit']])}</section></div>`, bind:f=>bindCmd(f) };
  }
  if(qa){ const c=list[scriptSel], qs=c.qas||[]; if(qaEv<1||qaEv>qs.length) qaEv=qs.length?1:0;
    const mi=qaEv-1, N=qs.length, e=mi>=0?qs[mi]:null, cur=e?qaId(mi):'---', L=[];
    if(!e) L.push({t:'['+T(c._loaded?'no Q&A yet':'loading…')+']'});
    else { L.push({t:`${cur}  ${e.group}`, b:1}); L.push({t:''}); qaLines(e).forEach(x=>L.push(x)); L.push({t:''}); L.push({t:TT('END OF QUESTION {id}',{id:cur},1), b:1}); }
    const base=100+Math.max(0,mi)*2400, NN=Math.max(1,N);
    return { path:`${P_QA}${esc(String(c.name).replace(/\s+/g,'-'))}\\${cur}\\`, note:TT('data set {name} · {n} members',{name:ds(c),n:pad(N)}), html:`<div style="padding-top:clamp(48px,7vw,96px);flex:1 1 auto;display:flex;flex-direction:column"><section class="term" data-img="s-panel" aria-label="Records control system terminal">
    ${top(TT('BROWSE  {name}',{name:`${ds(c)}(${cur})`}),TT('LINE {n}  COL 001 080',{n:pad(base,6)}),'CSR')}${Q?`<div style="padding:12px 2ch 0">${findForm('s-c',true)}</div>`:''}
    <div style="flex:1 1 auto;padding:20px 2ch 20px;display:flex;flex-direction:column;min-width:0"><div class="c-split">
      <div style="min-width:0"><div class="pre" style="font-weight:600">${TT('MEMBERS  {n}',{n:pad(N)})}</div>${dash}${qs.map((m,k)=>`<button type="button" class="c-mem" data-qe="${k+1}" aria-pressed="${k===mi}"><span>${qaId(k)}</span><span>${esc(m.group)}</span></button>`).join('')}</div>
      <div style="min-width:0"><div class="pre dim stars" aria-hidden="true"><span>=COLS&gt; </span><i>----+----1----+----2----+----3----+----4----+----5----+----6----+----7----+----8----+----9----+----0----+----1----+----2----+----3----+----4</i></div>
        ${stars(TT('TOP OF MEMBER {id}',{id:cur}))}
        ${L.map((l,k)=>`<div style="display:grid;grid-template-columns:7ch minmax(0,1fr)"><span class="dim">${pad(base+k*100,6)}</span>${l.g?`<span class="dim" style="white-space:pre-wrap">${esc(l.t)}</span>`:lineHTML(l)}</div>`).join('')}
        ${stars(TT('BOTTOM OF MEMBER {id}',{id:cur}))}
        <div class="pre dim" style="padding-top:8px;white-space:pre-wrap">${mi<N-1?TT('F11 continues with {id} — the whole data set reads straight through.',{id:qaId(mi+1)}):TT('END OF DATA SET.')}</div></div>
      <div class="c-rail" aria-hidden="true" style="position:relative;border-left:1px solid var(--ink);border-right:1px solid var(--ink)">${qs.map((m,k)=>`<span style="position:absolute;left:0;right:0;top:${(k*100/NN).toFixed(2)}%;height:1px;background:var(--faint)"></span>`).join('')}<span style="position:absolute;left:0;right:0;top:${(Math.max(0,mi)*100/NN).toFixed(2)}%;height:${Math.max(3,100/NN).toFixed(2)}%;background:var(--ink)"></span></div></div></div>
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 3ch;padding:0 2ch 4px"><span class="pre" id="cMsg">${TT('RCS0051I  MEMBER {id} · {n} LINES · BROWSE.',{id:cur,n:pad(L.length,3)})}</span><span class="pre dim">READ ONLY</span></div>
    ${keys([['F1=HELP','help'],['F3=EXIT','exit'],['F5=RFIND','find'],['F7=UP','up'],['F8=DOWN','down'],['F10=PREV MEMBER','prev'],['F11=NEXT MEMBER','next'],['F12=CANCEL','exit']])}</section></div>`,
    bind:f=>bindCmd(f, u=>{ const m=u.match(/^Q(\d+)$/); if(!m) return false; const k=+m[1]; if(k>=1&&k<=N){ qaEv=k; pages.qa(scriptSel); } return true; }) };
  }
  const c=list[scriptSel], evs=c.events||[]; if(scriptEv>evs.length) scriptEv=0;
  const memId = k => k===0 ? 'PRO' : evId(k-1);
  const mems=[{id:'PRO',g:'PROFILE'},...evs.map((e,k)=>({id:evId(k),g:(e.group||'EVENTS').toUpperCase()}))];
  const cur=memId(scriptEv), L=[];
  if(scriptEv===0){ L.push({t:`${T('PROFILE')}  ${String(c.name).toUpperCase()}`,b:1}); L.push({t:`${T('ROLE')} ${c.role||''}   ${T('LOCATION')} ${c.place||''}`,g:1}); L.push({t:''}); (String(c.profile||'').trim()?textLines(c.profile):[{t:'[not written]'}]).forEach(x=>L.push(x));
    const rl=relLines(c); if(rl.length){ L.push({t:''}); L.push({t:'RELATIONS',b:1}); rl.forEach(x=>L.push(x)); } }
  else { const e=evs[scriptEv-1]; L.push({t:`${cur}  ${String(e.title||'').toUpperCase()}`,b:1}); const m=[['WHERE',e.where],['WHEN',e.when],['PASSAGE',e.passage]].filter(x=>String(x[1]||'').trim()).map(([k,v])=>`${T(k)} ${v}`).join('   '); if(m) L.push({t:m,g:1}); if(String(e.needs||'').trim()){ L.push({t:T('NEEDS'),g:1}); needsLines(e.needs).forEach(x=>L.push({t:'  '+x,g:1})); } L.push({t:''});
    evLines(e).forEach(x=>L.push(x)); L.push({t:''}); L.push({t:TT('END OF EVENT {id}',{id:cur},1),b:1}); }
  const base=100+scriptEv*2400, N=mems.length;
  return { path:`\\\\DOMUS\\RECORDS\\SCRIPTS\\${esc(String(c.name).replace(/\s+/g,'-'))}\\${cur}\\`, note:TT('data set {name} · {n} members',{name:ds(c),n:pad(evs.length)}), html:`<div style="padding-top:clamp(48px,7vw,96px);flex:1 1 auto;display:flex;flex-direction:column"><section class="term" data-img="s-panel" aria-label="Records control system terminal">
    ${top(TT('BROWSE  {name}',{name:`${ds(c)}(${cur})`}),TT('LINE {n}  COL 001 080',{n:pad(base,6)}),'CSR')}${scriptQ?`<div style="padding:12px 2ch 0">${findForm('s-c')}</div>`:''}
    <div style="flex:1 1 auto;padding:20px 2ch 20px;display:flex;flex-direction:column;min-width:0"><div class="c-split">
      <div style="min-width:0"><div class="pre" style="font-weight:600">${TT('MEMBERS  {n}',{n:pad(N)})}</div>${dash}${mems.map((m,k)=>`<button type="button" class="c-mem" data-ev="${k}" aria-pressed="${k===scriptEv}"><span>${m.id}</span><span>${esc(m.g)}</span></button>`).join('')}</div>
      <div style="min-width:0"><div class="pre dim stars" aria-hidden="true"><span>=COLS&gt; </span><i>----+----1----+----2----+----3----+----4----+----5----+----6----+----7----+----8----+----9----+----0----+----1----+----2----+----3----+----4</i></div>
        ${stars(TT('TOP OF MEMBER {id}',{id:cur}))}
        ${L.map((l,k)=>`<div style="display:grid;grid-template-columns:7ch minmax(0,1fr)"><span class="dim">${pad(base+k*100,6)}</span>${l.g?`<span class="dim" style="white-space:pre-wrap">${esc(l.t)}</span>`:lineHTML(l)}</div>`).join('')}
        ${stars(TT('BOTTOM OF MEMBER {id}',{id:cur}))}
        <div class="pre dim" style="padding-top:8px;white-space:pre-wrap">${scriptEv<N-1?TT('F11 continues with {id} — the whole data set reads straight through.',{id:memId(scriptEv+1)}):TT('END OF DATA SET.')}</div></div>
      <div class="c-rail" aria-hidden="true" style="position:relative;border-left:1px solid var(--ink);border-right:1px solid var(--ink)">${mems.map((m,k)=>`<span style="position:absolute;left:0;right:0;top:${(k*100/N).toFixed(2)}%;height:1px;background:var(--faint)"></span>`).join('')}<span style="position:absolute;left:0;right:0;top:${(scriptEv*100/N).toFixed(2)}%;height:${Math.max(3,100/N).toFixed(2)}%;background:var(--ink)"></span></div></div></div>
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 3ch;padding:0 2ch 4px"><span class="pre" id="cMsg">${TT('RCS0051I  MEMBER {id} · {n} LINES · BROWSE.',{id:cur,n:pad(L.length,3)})}</span><span class="pre dim">READ ONLY</span></div>
    ${keys([['F1=HELP','help'],['F3=EXIT','exit'],['F5=RFIND','find'],['F7=UP','up'],['F8=DOWN','down'],['F10=PREV MEMBER','prev'],['F11=NEXT MEMBER','next'],['F12=CANCEL','exit']])}</section></div>`,
    bind:f=>bindCmd(f, u=>{ const m=u.match(/^(PRO|E\d+)$/); if(!m) return false; const k=u==='PRO'?0:+u.slice(1); if(k<=evs.length){ scriptEv=k; pages.script(scriptSel); } return true; }) };
}

function notFound(){ mount('wards','', `${header('wards')}<main class="mainw"><div class="crumb"><span><a href="#wards">← back</a><span class="cgap">&nbsp;&nbsp;&nbsp;</span><span class="cpath">\\\\DOMUS\\RECORDS\\</span></span><span>file not found</span></div><p style="margin-top:96px;text-align:center">This file is not in the drawer.</p></main>${footer('','')}`); }

/* ================= 10) 길 안내 ================= */
/* #(게이트) → #access(로그인) → 로딩 → #wards → #file/아이디 → #tapes/아이디, 그리고 #notices, #script */
let DATA_T=0, DATA_K='';
async function route(keepPanel){
  clearInterval(loadTimer); clearTimeout(loadTimer); cleanups.forEach(c=>c()); cleanups=[];
  if(!keepPanel){ closePanel(false); arrange=null; onArrange=null; }
  const [r,id,sub] = location.hash.replace(/^#\/?/,'').split('/');
  try {
    /* 파일 목록·계정은 1분 동안 다시 받지 않음 (저장·로그인 등 서버 호출이 있으면 바로 새로 받음) */
    const dk=auth?.pw||''; if(!live || Date.now()-DATA_T>60000 || DATA_K!==dk){ [PCS, OWNERS] = await Promise.all([api.list(), api.owners()]); DATA_T=Date.now(); DATA_K=dk; }
    if(loadHold && keepPanel){ showLoading(); return; }
    if(['script','qa','write'].includes(r) && window.condLoad) await window.condLoad();
    if(r==='access') pages.access();
    else if(r==='wards') await pages.wards();
    else if(r==='file' && id) await pages.file(decodeURIComponent(id));
    else if(r==='tapes' && id) await pages.tapes(decodeURIComponent(id));
    else if(r==='notices') pages.notices();
    else if(r==='script') pages.script(id);
    else if(r==='qa') pages.qa(id);
    else if(r==='write') await pages.write(id, sub);
    else pages.gate();
  } catch(err){ console.error(err); app.innerHTML=`<div class="frame"><main class="mainw"><p>불러오지 못했습니다: ${esc(err.message)}</p><p><a href="#">← back</a></p></main></div>`; }
}
let prevHash = location.hash, hashBack = false;
window.addEventListener('hashchange', ()=>{ if(hashBack){ hashBack=false; return; }
  if(!scrLeave()){ hashBack=true; location.hash=prevHash; return; } prevHash=location.hash; route(); });
/* 시작: edit.js까지 읽힌 뒤에 */
window.addEventListener('DOMContentLoaded', async () => {
  try { const s=await api.settings(); S = s && typeof s==='object' ? s : {}; } catch(e){ console.error(e); S={}; }
  D(); loadFonts();
  /* 화면 글자 번역: 새로 그려지는 글자마다 적용 */
  new MutationObserver(ms=>{ for(const m of ms) for(const n of m.addedNodes) translateUI(n); }).observe(app,{childList:true, subtree:true});
  await route();
  if(!live) console.info('Domus: demo mode (admin)');
});

/* Supabase는 한 번에 1000줄까지라 나눠 받음 */
async function sbAll(mk){ const out=[]; for(let a=0;;a+=1000){ const {data,error}=await mk().range(a,a+999); if(error) throw error; out.push(...(data||[])); if(!data||data.length<1000) break; } return out; }
/* NPC 이름(영어·한국어, 첫 글자 대문자 형태까지) — Q&A 태그와 맞춰 봄 */
function qaNames(npc){ const n=npcsRaw().find(x=>x.id===npc); if(!n) return []; const v=[L(n.name,'en'),L(n.name,'ko')].map(x=>String(x||'').trim()).filter(Boolean); return [...new Set([...v, ...v.map(x=>x.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase()))])]; }
function qaCountBy(rows){ const o={}; npcsRaw().forEach(n=>{ if(!n.id) return; const ks=nameKeys(n); o[n.id]=rows.filter(r=>r.npc===n.id || (r.tags||[]).some(t=>ks.includes(String(t).trim().toLowerCase()))).length; }); return o; }

/* 바뀐 줄을 누르면 이전 글을 보였다 숨김 */
document.addEventListener('click', e=>{ const t=e.target.closest ? e.target : null; if(!t) return;
  const mb=t.closest('.vc-mb'); if(mb){ mb.parentElement.querySelectorAll('.vc-more').forEach(x=>x.hidden=false); mb.remove(); return; }
  if(t.closest('[data-txclose]')){ txMenuClose(); return; }
  const tm=t.closest('[data-txmenu]'); if(tm){ if(txMenu) txMenuClose(); else txMenuOpen(tm); return; }
  if(txMenu && !t.closest('.tx-menu')) txMenuClose();
  const th=t.closest('[data-txth]'); if(th){ txDark=!txDarkOn(); try { localStorage.setItem('domus-tx-dark', txDark?'1':'0'); } catch(x){} txMenuClose(); txApply(); return; }
  const gb=t.closest('.vc-gut'); if(gb){ const o=gb.parentElement.querySelector(':scope > .vc-list'); if(o){ o.hidden=!o.hidden; gb.classList.toggle('open', !o.hidden); } return; }
  const lb=t.closest('.vc-lb'); if(lb){ const o=lb.nextElementSibling; if(o){ o.hidden=!o.hidden; lb.classList.toggle('open', !o.hidden); } return; }
  const m=t.closest('mark.vc'); if(!m) return; const o=m.nextElementSibling; if(o && o.classList.contains('vc-old')){ o.hidden=!o.hidden; m.classList.toggle('open', !o.hidden); } });
document.addEventListener('keydown', e=>{ if(e.key!=='Enter') return; const m=e.target.closest && e.target.closest('mark.vc'); if(m) m.click(); });

/* 바뀐 곳·선택지 칸 뜻: 마우스를 올리면(키보드는 포커스) 작은 미리보기. 바뀐 글은 이전 글까지 보여 줌 (시안 B3) */
(function(){ let pop=null, cur=null;
  const hide = () => { if(pop) pop.remove(); pop=null; cur=null; };
  const show = el => { if(cur===el) return; hide(); const tip=el.dataset.tip; if(!tip) return; cur=el;
    let body=`<span class="vc-v">${esc(tip)}</span>`;
    if(el.matches('mark.vc')){ const o=el.nextElementSibling; if(o && o.classList.contains('vc-old') && o.hidden) body+=[...o.querySelectorAll('.vc-e:not([hidden])')].slice(0,2).map(e=>`<span class="vc-e">${e.innerHTML}</span>`).join(''); }
    const dp=el.closest('.tx-dark'); pop=document.createElement('div'); pop.className='vc-pop'+(dp?' dk':''); pop.innerHTML=body;
    if(dp){ const cs=getComputedStyle(dp); ['--txd-bg','--txd-ink'].forEach(v=>pop.style.setProperty(v, cs.getPropertyValue(v))); }
    document.body.appendChild(pop);
    const r=el.getBoundingClientRect(), w=pop.offsetWidth, h=pop.offsetHeight; let x=Math.min(r.left, innerWidth-w-8), y=r.bottom+6; if(y+h>innerHeight-8) y=r.top-h-6;
    pop.style.left=Math.max(8,x)+'px'; pop.style.top=y+'px'; };
  document.addEventListener('mouseover', e=>{ const el=e.target.closest?.('.b-pane [data-tip]'); if(el) show(el); else if(cur) hide(); });
  document.addEventListener('focusin', e=>{ const el=e.target.closest?.('.b-pane [data-tip]'); if(el) show(el); });
  document.addEventListener('focusout', hide);
  document.addEventListener('click', hide, true);
  window.addEventListener('scroll', hide, true);
})();
