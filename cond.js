/* 조건 풀이: 스크립트에는 게임 코드 그대로 ⟦$x is 1 and Time.hour gte 7⟧ 로 저장하고, 보여 줄 때 뜻을 풀어 씀.
   window.COND_DICT(cond-dict.js, 변환기가 만듦) = {변수: {값: [그 값을 정하는 장면…]}} 로 "어느 장면 뒤"를 알아냄.
   규칙을 고치면 저장된 스크립트를 다시 붙여넣지 않아도 전부 바로 바뀜. */
(function(){
const VARK = {trauma:'Trauma', stress:'Stress', arousal:'Arousal', pain:'Pain', awareness:'Awareness', purity:'Purity', control:'Control', willpower:'Willpower',
  beauty:'Beauty', tiredness:'Fatigue', hallucinations:'Hallucinations 단계', submissive:'Submissiveness', physique:'Physique', orphan_hope:'고아들의 Hope', orphan_reb:'고아들의 Rebelliousness',
  rentmoney:'집세', rentday:'집세 내는 날', rentstage:'집세 단계', robinromance:'Robin과 연애 중', robinpaid:'Robin이 돈을 냄', baileydefeated:'Bailey를 이긴 적 있음',
  wolfgirl:'Wolf 변신 단계', angel:'Angel 변신 단계', fallenangel:'Fallen Angel 변신 단계', demon:'Demon 변신 단계', cat:'Cat 변신 단계', cow:'Cow 변신 단계', harpy:'Harpy 변신 단계', fox:'Fox 변신 단계',
  combat:'전투 중', consensual:'합의한 관계', enemyhealth:'상대 체력', enemyanger:'상대의 화', enemyarousal:'상대의 Arousal', enemyno:'상대 수', outside:'바깥에 있음',
  phase:'단계', bodysize:'체격', robindebt:'Robin의 빚', robindebtlimit:'Robin 빚 한도', leftarm:'왼팔 상태', rightarm:'오른팔 상태', traumamax:'Trauma 최대치', stressmax:'Stress 최대치', arousalmax:'Arousal 최대치',
  seductionrating:'Seduction 점수', seductionrequired:'필요한 Seduction 점수', allure:'Allure', fame:'Fame'};
const NPCP = {love:'Love', lust:'Lust', dom:'Dominance', rage:'Rage', trauma:'Trauma', state:'상태', purity:'Purity', corruption:'Corruption', init:'처음 만난 적',
  lovestage:'가까워진 단계', cdquest:'크로스드레싱 이야기 진행 단계', crossdress:'크로스드레싱 단계', lovewake:'밤에 PC 침대로 찾아오는 상태', breastsize:'가슴 크기', virginity:'처녀성',
  trust:'Trust', harmony:'Harmony', ferocity:'Ferocity', sub:'Submissiveness', romance:'연애', pronoun:'성별', gender:'성별', penis:'음경'};
const SEXSTAT = {promiscuity:'Promiscuity', exhibitionism:'Exhibitionism', deviancy:'Deviancy'};
const DAYSTATE = {night:'밤', dawn:'새벽', day:'낮', dusk:'해 질 녘'};
const SEASON = {spring:'봄', summer:'여름', autumn:'가을', winter:'겨울'};
const WEEK = ['일요일','월요일','화요일','수요일','목요일','금요일','토요일'];
const SPEECH = {meek:'소심함(meek)', bratty:'건방짐(bratty)', neutral:'보통', avery:'Avery 앞 말투'};
const PLACE = {home:'Orphanage', town:'Town', school:'School', temple:'Temple', forest:'Forest', flats:'Barb Street flats', avery_mansion:"Avery's mansion",
  alex_farm:"Alex's farm", farm:"Alex's farm", alex_cottage:"Alex's cottage", cabin:"Eden's cabin", kylarmanor:"Kylar's manor", forest_shop:"Gwylan's shop"};
/* 게임 시스템 값 (코드에서 확인한 뜻) */
const SCHOOL = {early:'새벽(오전 6시까지)', morning:'등교 시간(오전 7~8시)', first:'1교시(오전 9시)', second:'2교시(오전 10시)', third:'3교시(오전 11시)', lunch:'점심시간(낮 12시)',
  fourth:'4교시(오후 1시)', fifth:'5교시(오후 2시)', afternoon:'방과 후(오후 3~4시)', late:'저녁(오후 5시 이후)', earlynoschool:'쉬는 날 새벽', daynoschool:'쉬는 날 낮', latenoschool:'쉬는 날 저녁'};
const PRISON = {wake:'기상', lunch:'점심', dinner:'저녁', work:'작업', yard:'운동장', 'free time':'자유 시간', lockdown:'감방 봉쇄', revolt:'폭동', hunt:'사냥'};
const AVSCHED = {study:'서재에 있는', pool:'수영장에 있는', away:'외출한', work:'일하는', sleep:'자는', garden:'정원에 있는', bath:'목욕하는', lounge:'라운지에 있는',
  breakfast:'아침 먹는', drink:'술 마시는', party_prepare:'파티 준비하는', 'return':'돌아오는', party:'파티 중인', dinner:'저녁 먹는', home:'집에 있는', dressing:'옷 갈아입는', date:'데이트하러 나가는'};
const AVPOOL = {coffee:'커피를 마시는', sunbathe:'일광욕하는', swim:'수영하는'};
const WORN = {upper:'상의', lower:'하의', under_upper:'속옷(위)', under_lower:'속옷(아래)', over_upper:'겉옷(위)', over_lower:'겉옷(아래)', over_head:'겉모자',
  head:'머리 장식', face:'얼굴 장식', neck:'목 장식', hands:'장갑', handheld:'손에 든 것', legs:'다리 옷', feet:'신발', genitals:'아래 착용물'};
const MONTH = {January:1,February:2,March:3,April:4,May:5,June:6,July:7,August:8,September:9,October:10,November:11,December:12};
const LEARNED = {mirror:'거울을 보고', pharmacy:'약국에서', temple:'사원에서', wakingUp:'자고 일어나서', pregnancyTest:'임신 테스트기로'};
const MAXOF = {enemyarousal:['enemyarousalmax','상대가 절정에 이르렀을 때'], arousal:['arousalmax','PC의 Arousal이 최대치에 이르렀을 때(절정)'], trauma:['traumamax','Trauma가 최대치에 이르렀을 때'],
  stress:['stressmax','Stress가 최대치에 이르렀을 때'], seductionrating:['seductionrequired','유혹에 성공했을 때'], pain:['painmax','Pain이 최대치에 이르렀을 때']};
const GSEEN = {"auriga_scar": "Gwylan의 가게에서 정신을 잃고 Auriga 흉터 의식을 당한 적", "cafe": "Ocean Breeze 카페에서 Gwylan과 합석한 적", "cafe_chef": "Gwylan과 카페 요리사 이야기를 나눈 적", "cafe_chef_truth": "Gwylan에게 카페 크림빵에 체액을 넣다 들킨 일을 털어놓은 적", "cafe_walk": "Gwylan과 카페까지 같이 걸어가기로 한 적", "caught": "Gwylan의 정원에서 Gwylan이 짐승과 짝짓는 걸 몰래 본 적", "caught_action_distract": "짐승과 짝짓던 Gwylan을 돕겠다며 끼어든 적", "caught_action_watch": "짐승과 짝짓던 Gwylan을 그 자리에서 지켜만 본 적", "caught_masturbate": "Gwylan의 짝짓기를 보며 자위한 적", "chastity": "Gwylan이 PC의 정조대를 풀어 준 적", "christmas_generosity": "Gwylan에게 크리스마스에 가난한 가족을 도운 이야기를 한 적", "clothes_intro": "Gwylan과 옷 이야기를 처음 나눈 적", "clothes_talk_bypassed": "Gwylan에게 옷 이야기를 하다 기억이 흐릿했던 적", "clothes_talk_cheated": "Gwylan에게 옷 이야기를 지어내다 들킨 적", "dog_bowl": "Gwylan이 개 밥그릇에 푸딩을 담아 준 적", "doggy_bed": "Gwylan의 가게 개 침대에서 잠든 적", "ear_slime": "Gwylan에게 귓속 슬라임 이야기를 털어놓은 적", "ear_slime_intro": "관계 중 Gwylan이 귓속 슬라임 낌새를 알아챈 적", "eden_known": "Gwylan에게 Eden 이야기를 한 적", "fall_from_grace": "Gwylan에게 타락한 이야기(Succubus 차림)를 털어놓은 적", "familiar_collar": "Gwylan에게 familiar collar를 선물받은 적", "farm_defended": "Gwylan에게 Remy의 농장 방화를 막아 낸 이야기를 한 적", "garden": "Gwylan의 정원에 들어가 본 적", "gwylan_ears": "Gwylan 모자의 여우 귀가 움찔하는 걸 본 적", "gwylan_ears_talk": "Gwylan에게 모자의 여우 귀를 물어본 적", "gwylan_fangs": "Gwylan의 뾰족한 송곳니를 본 적", "gwylan_fangs_talk": "Gwylan에게 뾰족한 송곳니를 물어본 적", "gwylan_tail": "Gwylan의 여우 꼬리를 본 적", "gwylan_tail_talk": "Gwylan에게 꼬리를 물어본 적", "gwylan_tf_revealed": "Gwylan이 자기 여우 모습을 털어놓은 적", "hat_colour": "Gwylan 모자가 머리색과 잘 어울린다는 걸 알아챈 적", "hat_found": "Gwylan의 가게가 바뀐 걸 처음 본 적", "horse_fingers": "카페에서 Gwylan이 Robin에게 말발굽 이야기를 해 준 적", "kylar_kidnapped": "Gwylan에게 Kylar에게 납치된 이야기를 한 적", "kylar_parents": "Gwylan에게 Kylar 이야기를 한 적", "likes_tentacles": "Gwylan에게 촉수에 당한 이야기를 한 적", "partners": "처음부터 Gwylan과 연인 사이로 시작한 적", "petplay": "Gwylan 앞에서 반려동물처럼 음식을 받아먹은 적", "player_tf": "Gwylan이 PC의 변신을 받아들이게 도와준 적", "preen": "Gwylan이 PC의 날개 깃털을 손질해 주겠다고 한 적", "request_intro": "Gwylan에게 부탁을 처음 받은 적", "request_preen": "Gwylan의 깃털 손질 부탁을 마친 적", "ritual_beast": "Gwylan의 짐승 정화 의식을 처음 겪은 적", "ritual_sex_intro": "Gwylan에게 사람끼리의 정화 의식 이야기를 들은 적", "robin_cafe": "카페에서 Robin과 Gwylan이 이야기하는 걸 엿들은 적", "robin_cafe_trauma": "카페에서 상처받은 Robin과 Gwylan이 이야기하는 걸 본 적", "romance": "Gwylan과 연인 사이가 된 적", "sample": "Gwylan의 체액 샘플 부탁을 마친 적", "sex": "Gwylan과 관계를 가진 적", "struggles": "카페에서 Gwylan에게 고민을 털어놓은 적", "tattoos_intro": "Gwylan에게 배의 문신을 물어본 적", "tenyclus": "Gwylan에게 이상한 오락기 이야기를 한 적", "wolves_known": "Gwylan에게 늑대 무리 이야기를 한 적", "yearning": "Gwylan의 그리움 편지 일이 풀린 적"};
const GTALK = {"halloween": "Gwylan이 PC의 「Halloween」 차림을 보고 이야기를 나눈 적", "witch": "Gwylan이 PC의 「Witch」 차림을 보고 이야기를 나눈 적", "vampire": "Gwylan이 PC의 「Vampire」 차림을 보고 이야기를 나눈 적", "mummy": "Gwylan이 PC의 「Mummy」 차림을 보고 이야기를 나눈 적", "scarecrow": "Gwylan이 PC의 「Scarecrow」 차림을 보고 이야기를 나눈 적", "skeleton": "Gwylan이 PC의 「Skeleton」 차림을 보고 이야기를 나눈 적", "future_suit": "Gwylan이 PC의 「Future Suit」 차림을 보고 이야기를 나눈 적", "pumpkin": "Gwylan이 PC의 「Pumpkin」 차림을 보고 이야기를 나눈 적", "christmas": "Gwylan이 PC의 「Christmas」 차림을 보고 이야기를 나눈 적", "valentines": "Gwylan이 PC의 「Valentines」 차림을 보고 이야기를 나눈 적", "rose_wedding": "Gwylan이 PC의 「Rose Wedding」 차림을 보고 이야기를 나눈 적", "wrap": "Gwylan이 PC의 「Wrap」 차림을 보고 이야기를 나눈 적", "bad_end": "Gwylan이 PC의 「Bad End」 차림을 보고 이야기를 나눈 적", "underground_brothel": "Gwylan이 PC의 「Underground Brothel」 차림을 보고 이야기를 나눈 적", "underground_farm": "Gwylan이 PC의 「Underground Farm」 차림을 보고 이야기를 나눈 적", "loincloth": "Gwylan이 PC의 「Eden」 차림을 보고 이야기를 나눈 적", "bird": "Gwylan이 PC의 「Bird」 차림을 보고 이야기를 나눈 적", "prison": "Gwylan이 PC의 「Prison」 차림을 보고 이야기를 나눈 적", "asylum": "Gwylan이 PC의 「Asylum」 차림을 보고 이야기를 나눈 적", "mine": "Gwylan이 PC의 「Mine」 차림을 보고 이야기를 나눈 적", "temple": "Gwylan이 PC의 「Temple」 차림을 보고 이야기를 나눈 적", "temple_initiate": "Gwylan이 PC의 「Temple Initiate」 차림을 보고 이야기를 나눈 적", "temple_monk_and_nun": "Gwylan이 PC의 「Temple Monk and Nun」 차림을 보고 이야기를 나눈 적", "temple_evangelist": "Gwylan이 PC의 「Temple Evangelist」 차림을 보고 이야기를 나눈 적", "temple_confessor": "Gwylan이 PC의 「Temple Confessor」 차림을 보고 이야기를 나눈 적", "temple_exorcist": "Gwylan이 PC의 「Temple Exorcist」 차림을 보고 이야기를 나눈 적", "temple_sparring": "Gwylan이 PC의 「Temple Sparring」 차림을 보고 이야기를 나눈 적", "temple_sexy": "Gwylan이 PC의 「Temple Sexy」 차림을 보고 이야기를 나눈 적", "holy_stole": "Gwylan이 PC의 「Holy Stole」 차림을 보고 이야기를 나눈 적", "pendant": "Gwylan이 PC의 「Pendant」 차림을 보고 이야기를 나눈 적", "holy_pendant": "Gwylan이 PC의 「Holy Pendant」 차림을 보고 이야기를 나눈 적", "stone_pendant": "Gwylan이 PC의 「Stone Pendant」 차림을 보고 이야기를 나눈 적", "dark_pendant": "Gwylan이 PC의 「Dark Pendant」 차림을 보고 이야기를 나눈 적", "historic": "Gwylan이 PC의 「Historic」 차림을 보고 이야기를 나눈 적", "museum_rags": "Gwylan이 PC의 「Museum Rags」 차림을 보고 이야기를 나눈 적", "vintage": "Gwylan이 PC의 「Vintage」 차림을 보고 이야기를 나눈 적", "chain_tunic": "Gwylan이 PC의 「Chain Tunic」 차림을 보고 이야기를 나눈 적", "foreign_school": "Gwylan이 PC의 「Foreign School」 차림을 보고 이야기를 나눈 적", "brothel": "Gwylan이 PC의 「Brothel」 차림을 보고 이야기를 나눈 적", "chef": "Gwylan이 PC의 「Chef」 차림을 보고 이야기를 나눈 적", "hookah": "Gwylan이 PC의 「Hookah」 차림을 보고 이야기를 나눈 적", "islander": "Gwylan이 PC의 「Islander」 차림을 보고 이야기를 나눈 적", "fox_mask": "Gwylan이 PC의 「Fox Mask」 차림을 보고 이야기를 나눈 적", "fedora": "Gwylan이 PC의 「Fedora」 차림을 보고 이야기를 나눈 적", "catsuit": "Gwylan이 PC의 「Catsuit」 차림을 보고 이야기를 나눈 적", "symbol": "Gwylan과 「Symbol」 이야기를 나눈 적", "heist_silver": "Gwylan과 「Heist Silver」 이야기를 나눈 적", "heist_gold": "Gwylan과 「Heist Gold」 이야기를 나눈 적", "heist_wren": "Gwylan과 「Heist Wren」 이야기를 나눈 적", "janet": "Gwylan이 PC의 「Janet」 차림을 보고 이야기를 나눈 적", "dance_studio": "Gwylan이 PC의 「Dance Studio」 차림을 보고 이야기를 나눈 적", "sage_witch_hat": "Gwylan이 PC의 「Sage Witch Hat」 차림을 보고 이야기를 나눈 적", "shrine": "Gwylan이 PC의 「Shrine」 차림을 보고 이야기를 나눈 적", "jasper": "Gwylan이 PC의 「Jasper」 차림을 보고 이야기를 나눈 적", "butterfly": "Gwylan이 PC의 「Butterfly」 차림을 보고 이야기를 나눈 적", "succubus": "Gwylan이 PC의 「Succubus」 차림을 보고 이야기를 나눈 적", "flowers": "Gwylan이 PC의 「Flowers」 차림을 보고 이야기를 나눈 적", "transformation": "Gwylan이 PC의 「Transformation」 차림을 보고 이야기를 나눈 적", "mask": "Gwylan이 PC의 「Mask」 차림을 보고 이야기를 나눈 적", "fox": "Gwylan이 PC의 「Fox」 차림을 보고 이야기를 나눈 적", "familiar_collar": "Gwylan이 PC의 「Familiar Collar」 차림을 보고 이야기를 나눈 적"};
const SKINP = {forehead:'이마', left_cheek:'왼뺨', right_cheek:'오른뺨', left_shoulder:'왼어깨', right_shoulder:'오른어깨', breasts:'가슴', back:'등', left_bottom:'왼엉덩이', right_bottom:'오른엉덩이', pubic:'아랫배', left_thigh:'왼허벅지', right_thigh:'오른허벅지'};
const PENT = {pen:'펜', marker:'매직', lipstick:'립스틱', mud:'진흙', tattoo:'문신', brand:'낙인', magic:'마법 각인'};
const PREGP = {nursery:'아기방 준비', pcKnowledge:'(PC가 앎)', missedBirth:'출산을 놓침', ultraSound:'초음파 기록', fee:'비용 문제', type:'종류'};
const cap = w => String(w).replace(/^\w/, c=>c.toUpperCase());
const qargs = a => [...String(a||'').matchAll(/["'`]([^"'`]*)["'`]|(-?[\d.]+)/g)].map(m=>m[1]!=null?m[1]:m[2]);
const who = x => x==='pc' ? 'PC' : x;
/* 참/거짓 함수: [정규식, (인자, 부정) => 글] */
const BEAST = {dog:'개', wolf:'늑대', pig:'돼지', horse:'말', cat:'고양이', cow:'소', bull:'황소', fox:'여우', lizard:'도마뱀', boar:'멧돼지', dolphin:'돌고래', creature:'괴생명체', spider:'거미', bear:'곰', hawk:'매', harpy:'하피', centaur:'켄타우로스', bird:'새', eel:'뱀장어', snake:'뱀', slime:'슬라임', plant:'식물', tentacle:'촉수'};
const FN = [
  [/^chose\((.*)\)$/, (a,n)=>{ const t=qargs(a).map(x=>'「'+x.replace(/\s*\((?=[^()]*(?:£|\d+:\d\d|…))[^()]*\)\s*$/,'')+'」'); const o=josa(qargs(a).slice(-1)[0]||'','을','를'); return t.join(' 또는 ')+(n?o+' 고르지 않았을 때':o+' 골랐을 때'); }],
  [/^isPregnancyEnding\(\)$/, (a,n)=>n?'진통이 오지 않았을 때':'양수가 터져 진통이 왔을 때'],
  [/^playerIsPregnant\(\)$/, (a,n)=>n?'PC가 임신하지 않았을 때':'PC가 임신 중일 때'],
  [/^playerAwareTheyArePregnant\(\)$/, (a,n)=>n?'PC가 임신 사실을 모를 때':'PC가 임신 사실을 알 때'],
  [/^npcIsPregnant\((.*)\)$/, (a,n)=>`${qargs(a)[0]}${josa(qargs(a)[0])} 임신${n?'하지 않았을':' 중일'} 때`],
  [/^npcPregnancyEnding\((.*)\)$/, (a,n)=>`${qargs(a)[0]}${josa(qargs(a)[0])} 진통${n?'이 오지 않았을':' 중일'} 때`],
  [/^talkedAboutPregnancy\((.*)\)$/, (a,n)=>{ const q=qargs(a); return `${who(q[0])}의 임신에 대해 ${wa(who(q[1]))} ${n?'아직 이야기하지 않았을':'이야기를 나눈 적 있을'} 때`; }],
  [/^knowsAboutPregnancy\((.*)\)$/, (a,n)=>{ const q=qargs(a); const w=who(q[1]); return `${w}${josa(w)} ${who(q[0])}의 임신을 ${n?'모를':'알'} 때`; }],
  [/^knowsAboutAnyPregnancy\((.*)\)$/, (a,n)=>{ const q=qargs(a); const w=who(q[1]); return `${w}${josa(w)} ${who(q[0])}의 임신을 ${n?'하나도 모를':'하나라도 알'} 때`; }],
  [/^npcBellyVisible\((.*)\)$/, (a,n)=>{ const q=qargs(a); return `${q[0]}의 배가 불러 보${n?'이지 않을':'일'} 때`; }],
  [/^couldBeDonor\((.*)\)$/, (a,n)=>{ const q=qargs(a); return `아이 아빠가 ${q[q.length-1]}일 수${n?' 없을':'도 있을'} 때`; }],
  [/^playerBellyVisible\(.*\)$/, (a,n)=>n?'배가 불러 보이지 않을 때':'배가 불러 보일 때'],
  [/^playerChastity\(.*\)$/, (a,n)=>n?'정조대를 차고 있지 않을 때':'정조대를 차고 있을 때'],
  [/^pcAreArmsBound\(.*\)$/, (a,n)=>n?'팔이 묶여 있지 않을 때':'팔이 묶여 있을 때'],
  [/^isGwylanAbsent\(\)$/, (a,n)=>n?'Gwylan이 가게에 있을 때':'Gwylan이 가게에 없을 때'],
  [/^gwylanCanForceRitual\((.*)\)$/, (a,n)=>n?'Gwylan이 의식을 밀어붙일 수 없을 때':'Gwylan이 의식을 밀어붙일 수 있을 때(핏빛 달이 아닌 오전 9시 이후)'],
  [/^gwylanRequestMet\(\)$/, (a,n)=>n?'Gwylan의 부탁을 아직 다 채우지 못했을 때':'Gwylan의 부탁을 다 채웠을 때'],
  [/^canGiftFood\((.*)\)$/, (a,n)=>`${qargs(a)[0]}에게 ${n?'음식을 줄 수 없을':'오늘 아직 음식을 안 줬고 줄 요리가 있을'} 때`],
  [/^inappropriatePlayerState\(.*\)$/, (a,n)=>n?'남 앞에 나설 만한 차림일 때':'남 앞에 나서기 곤란한 차림일 때'],
  [/^isCrossdressing\(\)$/, (a,n)=>n?'반대 성별 옷을 입지 않았을 때':'반대 성별 옷을 입고 있을 때'],
  [/^isBaileyLookingForPlayer\(\)$/, (a,n)=>n?'Bailey가 PC를 찾고 있지 않을 때':'Bailey가 집세 때문에 PC를 찾고 있을 때'],
  [/^isRentDue\(\)$/, (a,n)=>n?'집세 낼 때가 아닐 때':'집세 낼 때가 됐을 때'],
  [/^whitneyHasFriendsOver\(\)$/, (a,n)=>n?'Whitney 집에 친구들이 없을 때':'Whitney 집에 친구들이 와 있을 때(학교 안 가는 화·금·토 낮, 맑은 날)'],
  [/^orphanagePlotsPlanted\(\)$/, (a,n)=>n?'고아원 텃밭에 심은 게 없을 때':'고아원 텃밭에 심은 게 있을 때'],
  [/^orphanagePlotsWatered\(\)$/, (a,n)=>n?'고아원 텃밭에 아직 물을 다 안 줬을 때':'고아원 텃밭에 물을 다 줬을 때'],
  [/^isPubfameTaskAccepted\((.*)\)$/, (a,n)=>`술집 명성 과제${qargs(a)[0]&&!/^\$/.test(a)?'('+cap(qargs(a)[0])+' 일)':''}를 ${n?'받지 않았을':'받았을'} 때`],
  [/^dangerEvent\(\)$/, (a,n)=>n?'위험한 일이 안 생겼을 때':'위험한 일이 생겼을 때'],
  [/^\$eventforced$/, (a,n)=>n?'이벤트가 강제로 일어나지 않을 때':'이벤트가 강제로 일어날 때'],
  [/^displayDefiantOption\((.*)\)$/, (a,n)=>n?'Defiant 선택지가 안 보일 때':`Defiant 선택지가 보일 때 (Submissiveness가 ${qargs(a)[0]} 이하이거나, Wolf 변신이 6단계 이상일 때)`],
  [/^hasSharpSenses\(.*\)$/, (a,n)=>n?'감각이 예민하지 않을 때':'감각이 예민할 때'],
  [/^Time\.openingHours\(\)$/, (a,n)=>n?'가게 문 닫는 시간':'가게 문 여는 시간'],
  [/^Time\.schoolTerm$/, (a,n)=>n?'방학 중':'학기 중'],
  [/^Time\.isWeekEnd\(\)$|^Time\.weekEnd$/, (a,n)=>n?'평일':'주말'],
  [/^(?:beast|animal|monster)SexEnabledForType\((.*)\)$/, (a,n)=>`게임 설정에서 ${BEAST[qargs(a)[0]]||qargs(a)[0]} 장면을 ${n?'껐을':'켰을'} 때`],
  [/^monsterCanAppearForType\((.*)\)$/, (a,n)=>`게임 설정상 ${qargs(a)[0]}${josa(qargs(a)[0])} 괴물 모습으로 나올 수 ${n?'없을':'있을'} 때`],
  [/^victimsAlwaysMonsterForType\((.*)\)$/, (a,n)=>`게임 설정에서 ${qargs(a)[0]}${josa(qargs(a)[0])} 늘 괴물 모습${n?'이 아닐':'일'} 때`],
  [/^isLoveInterest\((.*)\)$/, (a,n)=>`${qargs(a)[0]}${josa(qargs(a)[0])} 연인${n?'이 아닐':'일'} 때`],
];
const place = v => PLACE[v] || String(v).replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());

const WVERB = p => ({head:'쓰고', over_head:'쓰고', face:'쓰고', neck:'차고', hands:'끼고', handheld:'들고', legs:'신고', feet:'신고', genitals:'차고'})[p] || '입고';
const WTYPE = {gag:'재갈', blindfold:'눈가리개', leash:'목줄', shackle:'족쇄', chastity:'정조대', formal:'정장', sleep:'잠옷', swim:'수영복', costume:'의상', collar:'목걸이(collar)', mask:'가면', cursed:'저주받은 옷', rag:'누더기', school:'교복', bunny:'바니 의상', maid:'메이드복'};
const ROBLOC = {halloween:'핼러윈 파티', englishPlay:'영어 연극 무대', underground:'지하 사창가', orphanage:'고아원 자기 방', bath:'욕실', sleep:'자기 방(자는 중)', garden:'고아원 텃밭', school:'학교', beach:'해변 노점', park:'공원 노점', cafe:'카페', docks:'부두', landfill:'쓰레기장', dinner:'저녁 식사 자리', pillory:'형틀', mansion:'저택'};
const robinAt = v => ROBLOC[v] || place(v);
const BODYK = {mouth:'입', face:'얼굴', vagina:'질', anus:'항문', chest:'가슴', thigh:'허벅지', bottom:'엉덩이', tummy:'배', hair:'머리카락', feet:'발'};
const PERNPC = {bishop_right_hand:'주교의 오른팔', bishop_left_hand:'주교의 왼팔', school_nurse:'학교 보건 선생님'};
const SPECIES = {human:'사람 아이', wolf:'늑대 새끼', hawk:'새(hawk) 새끼', dog:'개 새끼', cat:'고양이 새끼', pig:'돼지 새끼', horse:'말 새끼', cow:'송아지', fox:'여우 새끼', boar:'멧돼지 새끼', lizard:'도마뱀 새끼', dolphin:'돌고래 새끼', bear:'곰 새끼', spider:'거미 새끼'};
const josa = (w,a='이',b='가') => { w=String(w).trim().replace(/\s*\([^()]*\)$/,''); const ch=w.slice(-1); if(!ch) return a+'('+b+')'; const c=ch.charCodeAt(0);
  if(c>=0xAC00&&c<=0xD7A3) return (c-0xAC00)%28 ? a : b; if(/\d/.test(ch)) return '013678'.includes(ch)?a:b; if(/[a-z]/i.test(ch)) return (/[lmn]/i.test(ch)||/(me|ng)$/i.test(w))?a:b; return a+'('+b+')'; };
const wa = w => w + josa(w,'과','와');
const ro = w => { const c=String(w).trim().slice(-1).charCodeAt(0); if(c>=0xAC00&&c<=0xD7A3){ const j=(c-0xAC00)%28; return j===0||j===8?'로':'으로'; } return '로'; };
const hourK = h => { h=+h; if(h===0) return '밤 12시'; if(h<12) return '오전 '+h+'시'; if(h===12) return '낮 12시'; return '오후 '+(h-12)+'시'; };
const unq = v => String(v).trim().replace(/^["'`](.*)["'`]$/,'$1');
const splitTop = (s, seps) => { const out=[]; let cur='', d=0, q=null;
  for(let i=0;i<s.length;i++){ const ch=s[i]; if(q){ cur+=ch; if(ch===q) q=null; continue; } if('"\'`'.includes(ch)){ q=ch; cur+=ch; continue; }
    if(ch==='('||ch==='[') d++; if(ch===')'||ch===']') d--;
    if(d===0){ const sp=seps.find(x=>s.startsWith(x,i)); if(sp){ out.push([cur,sp]); cur=''; i+=sp.length-1; continue; } }
    cur+=ch; }
  out.push([cur,null]); return out; };
const strip = a => { a=a.trim(); while(a.startsWith('(')&&a.endsWith(')')){ let d=0, ok=true; for(let i=0;i<a.length-1;i++){ if(a[i]==='(') d++; if(a[i]===')') d--; if(d===0){ ok=false; break; } } if(!ok) break; a=a.slice(1,-1).trim(); } return a; };
const OPS = [[' is not ','≠'],[' isnot ','≠'],[' neq ','≠'],['!==','≠'],['!=','≠'],[' is ','='],[' eq ','='],['===','='],['==','='],[' gte ','≥'],['>=','≥'],[' lte ','≤'],['<=','≤'],[' gt ','>'],[' lt ','<'],['>','>'],['<','<']];
const D = () => window.COND_DICT || {};
/* 사전 항목: {at: 장면, more: 같은 장치를 쓰는 다른 장면 수, if: 그 값을 정할 때의 게임 조건(코드)} */
let DEPTH = 0;
const nkey = x => String(x).trim().replace(/^\(?statusCheck\(["'](\w+)["']\)\)?\./,'C.npc.$1.').replace(/\?\./g,'.').replace(/\[(\d+)\]/g,'.$1').replace(/^\$_|^\$|^_/,'');
const CV = () => window.COND_VARS || {};
const unitOf = (v,u) => u==='£' ? '£'+v : v+(u||'');
function varSay(L, op, R, neg){   // cond-vars.js 표로 풀이. 못 하면 null
  const k=nkey(L); let o=op; if(neg){ o = op==='='?'≠':op==='≠'?'=':op==='≥'?'<':op==='<'?'≥':op==='≤'?'>':op==='>'?'≤':op; }
  for(const [rx,f] of (window.COND_FAM||[])){ const m=k.match(rx); if(m){ const r=f(m,o,R); if(r && !/undefined/.test(r)) return r; } }
  const e=CV()[k]; if(e==null) return null;
  if(typeof e==='function') return e(o,R);
  if(e.y){ const yes=(o==='='&&/^(1|true)$/.test(R))||(o==='≥'&&R==='1')||(o==='>'&&R==='0')||(o==='≠'&&/^(0|false|undefined|"")$/.test(R));
    const no=(o==='≠'&&/^(1|true)$/.test(R))||(o==='='&&/^(0|false|undefined|"")$/.test(R))||(o==='<'&&R==='1')||(o==='≤'&&R==='0');
    if(yes) return e.y; if(no) return e.n; }
  const t=typeof e==='string'?e:e.t; if(!t) return null;
  if(e.v && (o==='≥'||(o==='>'&&e.v[String(+R+1)])) && /^\d+$/.test(R)){ const w=e.v[o==='>'?String(+R+1):R]; if(typeof w==='string') return w; }   // 진행 단계: 그 단계 이후
  if(e.v && (o==='='||o==='≠') && e.v[R]!=null){ const w=e.v[R]; if(Array.isArray(w)) return o==='='?w[0]:w[1]; if(o==='=') return w; return `${w.replace(/ 때$/,'')} 때가 아닐 때`.replace('때 때가','때가'); }
  if(R==='undefined'||R==='""') return o==='≠' ? `${t}${josa(t)} 정해진 뒤` : `아직 ${t}${josa(t)} 정해지기 전`;
  const vv=unitOf(R.replace(/^"|"$/g,''), e.u);
  return {'=':`${t}${josa(t)} ${vv}일 때`,'≠':`${t}${josa(t)} ${vv}${josa(vv)} 아닐 때`,'≥':`${t}${josa(t)} ${vv} 이상일 때`,'≤':`${t}${josa(t)} ${vv} 이하일 때`,'>':`${t}${josa(t)} ${vv}보다 클 때`,'<':`${t}${josa(t)} ${vv}보다 작을 때`}[o]||null; }
function varBare(a, neg){ const k=nkey(a); for(const [rx,f] of (window.COND_FAM||[])){ if(rx.test(k)) return null; } const e=CV()[k]; if(e==null) return null;
  if(typeof e==='function'){ const r=e(neg?'=':'≠','0'); if(r) return r; }
  if(e.y) return neg?e.n:e.y; const t=typeof e==='string'?e:e.t; return t ? (neg?`${t}${josa(t)} 없을 때`:`${t}${josa(t)} 있을 때`) : null; }
window.condJosa = (w,a,b) => josa(w,a,b);
const MISS = (x, why) => { if(window.COND_MISS) window.COND_MISS.push([String(x).trim(), why]); };   // 뜻을 모르는 값 점검용
const scenes = (v, val) => { if(DEPTH) return null; const d=D()[v]; if(!d) return null; const ps=d[String(val)]; return ps&&ps.length ? ps : null; };
const anyScene = v => { if(DEPTH) return null; const d=D()[v]; if(!d) return null; const all=Object.values(d).flat(); return all.length?all:null; };
const at = e => '「'+(e.at||'?')+'」'+(e.more?' 등':'');
const inner = c => { DEPTH++; try { return cond(c); } finally { DEPTH--; } };
/* 코드에서 뜻을 확인한 기록값 */
const FLAGK = {averyragerevealed:{'1':['Avery의 Rage가 개방된 후','아직 Avery의 Rage가 개방되지 않았을 때']}};
const ORD = n => ['첫','두','세','네','다섯','여섯','일곱','여덟','아홉','열'][n] ? ['첫','두','세','네','다섯','여섯','일곱','여덟','아홉','열'][n]+' 번째' : (n+1)+'번째';
const START = /^Start2?$|^Orphanage Intro$/;   // 게임을 시작할 때 처음 값을 정하는 장면
const why = (ps, neg) => { let e=ps[0];
  if(START.test(e.at||'')) return neg ? '처음 값에서 바뀐 뒤' : '처음 값 그대로일 때';
  if(e.pick){ e={...e, pick:e.pick.replace(/\s*\((?=[^()]*(?:£|\d+:\d\d|…))[^()]*\)\s*$/,'')}; const o=josa(e.pick,'을','를'); return neg ? `${at(e)}에서 「${e.pick}」${o} 아직 고르지 않았을 때` : `${at(e)}에서 「${e.pick}」${o} 고른 뒤`; }
  let c = e.if ? inner(e.if) : '';
  if(/[a-z]{3,} [a-z]{3,}|undefined|[a-z]+[A-Z]\w*|\(\)/.test(c) || c.length > 40) c = '';   // 뜻을 모르는 값이 섞이면 빼고 장면만
  if(neg) return `아직 ${at(e)} 장면을 거치기 전`;
  return c ? `${at(e)}에서 ${c.replace(/ 때$/,'')} 때 정해지는 상태`.replace('때 때','때') : `${at(e)} 장면을 거친 뒤`; };
/* 기록값 뜻(게임 코드에서 확인): 변수 → (비교, 값) => 글. 모르는 경우는 null → 장면으로 풀이 */
const isYes = (op,R) => (op==='='&&/^(1|true)$/.test(R)) || (op==='≥'&&R==='1') || (op==='>'&&R==='0');
const isNo  = (op,R) => (op==='≠'&&/^(1|true)$/.test(R)) || (op==='='&&/^(0|false|undefined)$/.test(R)) || (op==='<'&&R==='1');
const yn = (yes, no) => (op,R) => isYes(op,R) ? yes : isNo(op,R) ? no : null;
const ROBMISS = {underground:'지하 사창가', docks:'부두', landfill:'쓰레기장', pillory:'형틀(pillory)', dinner:'저녁 식사 자리', mansion:'저택'};
const FLAGF = {
  loft_known: yn('고아원 다락방을 알게 된 뒤', '아직 고아원 다락방을 모를 때'),
  loft_river: yn('다락방에 주방을 설치한 뒤', '아직 다락방에 주방을 설치하지 않았을 때'),
  loft_kylar: yn('다락방에 실험실을 만든 뒤', '아직 다락방에 실험실을 만들지 않았을 때'),
  loft_doren: yn('Doren과 다락방 일을 마친 뒤', '아직 Doren과 다락방 일을 하지 않았을 때'),
  loft_sam: yn('Sam과 다락방 일을 마친 뒤', '아직 Sam과 다락방 일을 하지 않았을 때'),
  loft_upgrade: (op,R)=> op==='≥'||op==='>' ? `다락방을 ${op==='>'?+R+1:R}번 이상 고쳤을 때` : op==='='&&R==='0' ? '아직 다락방을 고친 적 없을 때' : null,
  baileyseduced: yn('집세 대신 Bailey를 유혹한 적 있을 때', '집세 대신 Bailey를 유혹한 적 없을 때'),
  bailey_encroach: yn('Alex가 Bailey의 요구를 거절한 뒤', '아직 Alex가 Bailey의 요구를 거절하기 전'),
  baileydefeatedchain: (op,R)=> op==='='&&R==='0' ? 'Bailey를 연달아 이긴 기록이 없을 때' : null,
  robinmissing: (op,R)=> op==='='&&R==='0' ? 'Robin이 고아원에 있을 때(사라지지 않음)' : op==='≠'&&R==='0' ? 'Robin이 사라졌을 때' : ROBMISS[R] ? `Robin이 ${ROBMISS[R]}에 끌려가 있을 때`.replace('있을 때', op==='≠'?'있지 않을 때':'있을 때') : null,
  robinconsole: yn('Robin에게 새 게임기를 사 준 뒤', '아직 Robin에게 새 게임기를 사 주지 않았을 때'),
  robinbaileyhelp: (op,R)=> op==='='&&R==='1' ? 'Robin이 Bailey에게 도움을 청하러 간 뒤' : null,
  syndromekylar: yn('Kylar에게 스톡홀름 증후군이 생긴 뒤', 'Kylar에게 스톡홀름 증후군이 없을 때'),
  temple_confessor_intro: yn('고해 신부를 소개받은 뒤', '아직 고해 신부를 소개받기 전'),
  'avery_valentines.soften': yn('발렌타인 데이트에서 Avery의 마음을 누그러뜨린 뒤', '발렌타인 데이트에서 Avery의 마음을 누그러뜨리지 못했을 때'),
  monster: yn('상대가 괴물 모습일 때', '상대가 괴물 모습이 아닐 때'),
  saved_orphanage_picture: yn('저택 서류철에서 고아원 사진을 챙긴 뒤', '저택 서류철의 고아원 사진을 챙기지 않았을 때'),
  englishPlay: (op,R)=>{ const k={none:'시작 전', ongoing:'준비 중', done:'끝남'}[R]; return k ? `영어 수업 연극이 ${k}${op==='≠'?'이 아닐':'일'} 때` : null; },
  'englishPlayRoles.Kylar': (op,R)=> `영어 수업 연극에서 Kylar 배역이 ${R==='none'?'없':R}${op==='≠'?'이 아닐':R==='none'?'을':'일'} 때`,
  temple_rank: (op,R)=> R==='undefined' ? (op==='≠' ? 'PC가 사원 입문 시련을 시작한 뒤' : '아직 PC가 사원 입문 시련을 시작하기 전') : `사원 계급이 ${R}${op==='≠'?josa(R)+' 아닐':'일'} 때`,
  chef_state: (op,R)=>{ const n=+R; const S={1:'Sam의 크림빵 일을 맡은 뒤', 2:'크림빵이 50개 넘게 팔린 뒤', 3:'크림빵이 200개 넘게 팔린 뒤', 4:'Sam이 Nightingale Street의 사진사에게 가 보라고 한 뒤', 5:'크림빵 홍보 사진을 찍은 뒤', 6:'홍보 사진이 나온 뒤', 7:'크림빵이 400개 넘게 팔려 카페 공사가 정해진 뒤', 8:'카페 공사가 끝나 재개장 행사를 앞둔 뒤', 9:'Ocean Breeze 재개장 행사를 치른 뒤'};
    const S0={1:'Sam의 크림빵 일을 맡기', 2:'크림빵이 50개 넘게 팔리기', 3:'크림빵이 200개 넘게 팔리기', 4:'사진사 이야기를 듣기', 5:'홍보 사진을 찍기', 6:'홍보 사진이 나오기', 7:'카페 공사가 정해지기', 8:'카페 공사가 끝나기', 9:'재개장 행사를 치르기'};
    if(op==='='&&n===0) return 'Sam의 크림빵 일을 거절했을 때'; if(op==='≥'&&S[n]) return S[n]; if(op==='>'&&S[n+1]) return S[n+1]; if(op==='<'&&S0[n]) return `아직 ${S0[n]} 전`; if(op==='≤'&&S0[n+1]) return `아직 ${S0[n+1]} 전`;
    if(op==='='&&S[n]) return `크림빵 이야기가 「${S[n].replace(/ 뒤$/,'')}」 단계일 때`; if(op==='≠'&&S[n]) return `크림빵 이야기가 「${S[n].replace(/ 뒤$/,'')}」 단계가 아닐 때`; return null; },
  chef_rework: (op,R)=>{ const n=+R; if((op==='≤'&&n===0)||(op==='<'&&n===1)) return 'Ocean Breeze 공사가 끝났을 때'; if(op==='>'&&n===0) return 'Ocean Breeze 공사가 아직 안 끝났을 때'; if(op==='≤'&&n===30) return 'Ocean Breeze가 공사로 문을 닫았을 때'; if(op==='>'&&n===30) return 'Ocean Breeze 공사가 아직 시작되기 전'; return null; },
  chef_speech: (op,R)=>{ const v={truth:'크림의 진실을 털어놓았을', bailey:'Bailey의 횡포를 고발했을', sam:'Sam을 칭찬했을', yourself:'자기 자랑을 했을', refuse:'아무 말도 하지 않았을'}[R.replace(/"/g,'')]; return v ? `카페 재개장 연설에서 ${v} 때${op==='≠'?'가 아닐 때':''}`.replace('때가 아닐 때','때가 아닐 때') : null; },
  chef_avery: (op,R)=> /true|1/.test(R)===(op==='=') ? '카페 재개장 때 Avery의 손을 잡았을 때' : '카페 재개장 때 Avery의 손을 거절했을 때',
  avery_ocean_breeze_comment: yn('Avery가 카페 재개장 이야기를 꺼낸 뒤', '아직 Avery가 카페 재개장 이야기를 꺼내기 전'),

  'robin.timer.hurt': (op,R)=> isYes(op,R)||(op==='≥'&&+R>=1) ? 'Robin이 아직 상처받아 있을 때' : (op==='='&&R==='0')||(op==='≤'&&R==='0')||(op==='<'&&R==='1') ? 'Robin이 상처받은 상태가 아닐 때' : null,
  attendant: (op,R)=>{ const k=String(R).replace(/"/g,''); const A={
    wraith:'고해실에 Wraith가 나타났을 때', jordan:'고해실에 Jordan이 찾아왔을 때', winter:'Winter가 박물관 시연을 도운 학생 일로 고해할 때',
    corrupt_1:'세상에 「구멍」이 보인다는 타락한 신도가 고해할 때', corrupt_2:'한 달째 매일 매춘부를 찾았다는 사람이 고해할 때', corrupt_3:'환영과 목소리가 끔찍한 짓을 시킨다는 사람이 고해할 때', corrupt_4:'다른 수련자를 해치는 생각이 든다는 사원 사람이 고해할 때', corrupt_5:'오염을 씻어 달라는 타락한 신도가 고해할 때', corrupt_5_fake:'오염을 씻어 달라며 거짓 고해를 하는 사람이 올 때', corrupt_6:'누가 자기에게 무슨 짓을 해서 온갖 죄가 스며든다는 사람이 고해할 때', corrupt_7:'죄를 지어야만 살 수 있을 것 같다는 사람이 고해할 때', corrupt_8:'용서해 달라는 말만 되풀이하는 사람이 고해할 때', corrupt_9:'PC의 정체를 꿰뚫어 보며 죄를 씻어 달라는 사람이 고해할 때',
    sinner_1:'돈이 급한 아이에게 몸을 요구했다는 사람이 고해할 때', sinner_2:'자위를 생각했다며 장난스럽게 고해하는 학생이 올 때', sinner_3:'수업 중에 자위했다는 학생이 고해할 때', sinner_4:'학교를 빠졌다는 학생이 고해할 때', sinner_5:'시험에서 부정행위를 했다는 학생이 고해할 때', sinner_6:'Darryl의 클럽 댄서가 고해할 때', sinner_7:'매춘부가 고해할 때', sinner_8:'부모 등쌀에 끌려온 학생이 성관계를 고해할 때', sinner_9:'선생님을 짝사랑한다는 학생이 고해할 때', sinner_10:'채소·과일로 자위했다는 사람이 고해할 때',
    sinner_criminal_1:'몇 달째 물건을 훔쳤다는 사람이 고해할 때', sinner_criminal_2:'수배 중인 도둑이 고해할 때', sinner_silent:'말없이 기도만 하는 사람이 올 때', sinner_orphan_1:'보호자에게 빚을 갚느라 험한 일을 한다는 고아가 고해할 때', sinner_orphan_2:'몸을 팔아야 하는 처지라는 고아가 고해할 때', sinner_panty_thief:'학생들에게 돈을 주고 속옷을 훔치게 했다는 사람이 고해할 때', sinner_pregnant:'원치 않은 임신 문제로 고해하는 사람이 올 때',
    sinner_generic_forgive:'가벼운 죄를 고해하는 사람이 올 때', sinner_generic_repent:'무거운 죄를 고해하는 사람이 올 때', no_sin_generic:'죄라고 할 것도 없는 일을 고해하는 사람이 올 때', sinner_generic_rapist:'강간을 고해하는 사람이 올 때',
    temple_1:'다른 수련자에게 음란한 생각을 했다는 사원 사람이 고해할 때', temple_2:'다른 수련자를 좋아한다는 사원 사람이 고해할 때', temple_3:'Jordan에게 음란한 생각을 했다는 사원 사람이 고해할 때', temple_4:'서약을 깼다는 사원 사람이 고해할 때', temple_5:'신성한 서약을 깼다는 사원 사람이 고해할 때', temple_6:'습격당해 서약이 깨졌다는 사원 사람이 고해할 때', temple_generic:'사원 사람이 가벼운 죄를 고해할 때',
    punished_1:'정화를 겪고 믿음을 의심하게 됐다는 사원 사람이 고해할 때', punished_2:'용서 따위 필요 없다는 사원 사람이 올 때', punished_3:'서약을 깨고 벌을 받은 사원 사람이 고해할 때', punished_corrupt:'정화 의식을 의심하게 된 사원 사람이 고해할 때',
    sydney_promised:'Sydney가 약속의 의식을 치른 상대와의 일로 고해할 때', sydney_romance:'Sydney가 누군가와 가까워진 일로 고해할 때', sydney_love:'Sydney가 같은 반 친구를 마음에 둔 일로 고해할 때', sydney_kylar:'Sydney가 만나지 말라던 친구를 만난 일로 고해할 때', sydney_doubt:'Sydney가 서약에 의심이 든다며 고해할 때'}[k];
    if(A) return op==='≠' ? `${A.replace(/ 때$/,'')} 때가 아닐 때`.replace('때 때가','때가') : A; return null; },
  'daily.baileyVisit': null,
};
const flagF = (v, op, R, neg) => { const f=FLAGF[v]; if(!f) return null; let o=op; if(neg){ o = op==='='?'≠':op==='≠'?'=':null; if(!o) return null; } return f(o, R); };
const flagK = (v, val, neg) => { const f=FLAGK[v]&&FLAGK[v][String(val)]; return f ? f[neg?1:0] : null; };
const sc = ps => at(ps[0]);
/* 변수 이름 → 주어 */
const NPCS_L = ['avery','bailey','briar','charlie','darryl','doren','eden','gwylan','harper','jordan','kylar','landry','leighton','mason','morgan','river','robin','sam','sirris','whitney','winter','niki','quinn','remy','alex','wren','sydney','zephyr'];
function subj(x){ x=strip(x).replace(/\.includes \(/g,'.includes(').replace(/\?\./g,'.').replace(/^\(?statusCheck\(["'](\w+)["']\)\)?\./,'C.npc.$1.').replace(/^\$_/,'_'); let q;
  { const e=CV()[nkey(x)]; if(e!=null){ const t=typeof e==='string'?e:e.t; if(t) return {k:'raw', t}; } }
  if((q=x.match(/^\((.+?)\s*\+\s*(.+?)\)\s*\/\s*2$/))){ const A=subj(q[1]).t, B=subj(q[2]).t; return {k:'raw', t:`${wa(A)} ${B}의 평균`}; }
  if(/^_kylarStatus$/.test(x)) return {k:'raw', t:'Kylar 상태'};
  if((q=x.match(/^(.+?)\.length$/)) && !/\(/.test(q[1])){ const e=CV()[nkey(q[1])]; const t=e&&(typeof e==='string'?e:e.t); if(t) return {k:'len', t}; }
  if((q=x.match(/^[$_](\w+?)Seen\.length$/))&&NPCS_L.includes(q[1].toLowerCase())) return {k:'len', t:`${wa(cap(q[1]))} 겪은 일`};
  if(/^getBornChildren\(\)\.length$/.test(x)) return {k:'len', t:'태어난 아이'};
  if(/^\$?_?setupItem\.recipe\??\.ingredients\.length$|^setup\.foodstuff\[.*\]\.recipe\??\.ingredients\.length$/.test(x.replace(/^\$_/,'_').replace(/^_/,''))) return {k:'len', t:'요리 재료'};
  if(/setupItem\.shop\.available_in\??\.length$/.test(x)) return {k:'len', t:'그 재료를 파는 가게'};
  if((q=x.match(/^pregnancyCountBetweenParents\((.*)\)$/))){ const a=qargs(q[1]); return {k:'raw', t:`${wa(who(a[0]))} ${who(a[1])} 사이 임신 횟수`}; }
  if((q=x.match(/^childrenCountBetweenParents\((.*)\)$/))){ const a=qargs(q[1]); return {k:'raw', t:`${wa(who(a[0]))} ${who(a[1])} 사이 아이 수`}; }
  if((q=x.match(/^currentSkillValue\((.*)\)$/))) return {k:'raw', t:`${cap(qargs(q[1])[0])} 능력치`};
  if(/^crimeSum\w*\(.*\)$/.test(x)) return {k:'raw', t:'범죄 기록 합계'};
  if(/^playerNormalPregnancyTotal\(\)$/.test(x)) return {k:'raw', t:'PC 출산 횟수'};
  if(/^getLabouringLitter\(.*\)\.length$/.test(x)) return {k:'raw', t:'낳는 아이 수'};
  if(/^playerBellySize\(.*\)$/.test(x)) return {k:'raw', t:'배 크기'};
  if(/^averyMansionScore\(\)$/.test(x)) return {k:'raw', t:'Avery 저택 점수'};
  if(/^numberOfEarSlime\(.*\)$/.test(x)) return {k:'raw', t:'귀 속 슬라임 수'};
  if(/^maleChance\(.*\)$/.test(x)) return {k:'raw', t:'설정의 남자 NPC 확률'};
  if((q=x.match(/^C\.npc(?:\.|\[["'])([\w ]+?)(?:["']\])?\.pregnancy\.(\w+)$/))) return {k:'raw', t:`${q[1]}의 임신 ${PREGP[q[2]]||q[2]}`};
  if((q=x.match(/^setup\.bodyliquid\.combined\((.*)\)$/))) return {k:'raw', t:`${qargs(q[1]).map(b=>BODYK[b]||b).join('·')}에 묻은 체액 양`};
  if((q=x.match(/^\(?setup\.bodyliquid\.combined\("(\w+)"\)(?:\s*\+\s*setup\.bodyliquid\.combined\("(\w+)"\))+\)?$/))){ const bs=[...x.matchAll(/combined\("(\w+)"\)/g)].map(m=>BODYK[m[1]]||m[1]); return {k:'raw', t:`${bs.join('·')}에 묻은 체액 양을 합친 값`}; }
  if(/^\$avery_fate$/.test(x)) return {k:'raw', t:'Avery 결말'};
  if((q=x.match(/^\$pubfame\.status$/))) return {k:'raw', t:'술집 명성 과제 상태'};
  if((q=x.match(/^\$NPCList\[(\d)\]\.(\w+)$/))) return {k:'raw', t:`상대${+q[1]?'('+(+q[1]+1)+'번째)':''}의 ${q[2]}`};
  if((q=x.match(/^\$worn\.(\w+)\.(name|type|colour)$/))) return {k:'raw', t:`${WORN[q[1]]||q[1]}${q[2]==='type'?' 종류':''}`};
  if((q=x.match(/^[$_](\w+?)Seen$/))&&NPCS_L.includes(q[1].toLowerCase())) return {k:'seen', n:cap(q[1]), t:`${wa(cap(q[1]))} 겪은 일`};
  if((q=x.match(/^_(\w+?)Status$/))&&NPCS_L.includes(q[1].toLowerCase())) return {k:'raw', t:`${cap(q[1])} 상태`};
  let n=x.match(/^_([a-z]+)\.(\w+)$/); if(n && NPCS_L.includes(n[1])) return {k:'npc', t:`${n[1][0].toUpperCase()+n[1].slice(1)}의 ${NPCP[n[2]]||n[2]}`};
  let m=x.match(/^C\.npc(?:\.|\[["'])([\w ]+?)(?:["']\])?\.(\w+)$/) || x.match(/^\$NPCName\[\$NPCNameList\.indexOf\(["']([\w ]+)["']\)\]\.(\w+)$/);
  if(m) return {k:'npc', t:`${m[1]}의 ${NPCP[m[2]]||m[2]}`};
  m=x.match(/^\$(daily|weekly)\.(.+)$/); if(m) return {k:'per', per:m[1], v:m[2], t:(m[1]==='daily'?'오늘 ':'이번 주 ')+m[2].replace(/[._]/g,' ')};
  m=x.match(/^[$_]([A-Za-z_][\w.]*)$/); if(m){ const v=m[1]; if(VARK[v]) return {k:'var', v, t:VARK[v]}; return {k:'flag', v, t:v.replace(/[._]/g,' ')}; }
  return {k:'code', t:x.replace(/[$_]/g,'')}; }
/* 비교 하나 */
function cmp(l, op, r, neg){ const L=strip(l).replace(/\?\./g,'.'), R=unq(r), s=subj(L);
  // 시간
  if(s.k==='len' && /^\d+$/.test(R)){ const n=+R, t=s.t;
    const has=(op==='≥'&&n===1)||(op==='>'&&n===0)||(op==='≠'&&n===0), none=(op==='='&&n===0)||(op==='<'&&n===1)||(op==='≤'&&n===0);
    if(has||none){ const y=has!==!!neg; return `${t}${josa(t)} ${y?'있을':'없을'} 때`; }
    const o=neg?{'≥':'<','<':'≥','≤':'>','>':'≤','=':'≠','≠':'='}[op]:op;
    return {'≥':`${t}${josa(t)} ${n} 이상일 때`,'≤':`${t}${josa(t)} ${n} 이하일 때`,'>':`${t}${josa(t)} ${n}보다 많을 때`,'<':`${t}${josa(t)} ${n}보다 적을 때`,'=':`${t}${josa(t)} ${n}일 때`,'≠':`${t}${josa(t)} ${n}${josa(String(n))} 아닐 때`}[o]; }
  if(/^Time\.hour$/.test(L)){ let o=op; if(neg) o={'=':'≠','≠':'=','≥':'<','<':'≥','≤':'>','>':'≤'}[op];
    if(!/^\d+$/.test(R)){ const nm=/closinghour/.test(R)?'가게 문 닫는 시각':/openinghour/.test(R)?'가게 문 여는 시각':null; if(nm) return o==='≠'?`${nm}이 아닐 때`:o==='='?`${nm}일 때`:o==='≥'||o==='>'?`${nm} 이후일 때`:`${nm} 전일 때`; }
    if(o==='≠') return `${hourK(+R)}대가 아닐 때`; return {hour:{op:o, h:+R}}; }
  if(/^Time\.minute$/.test(L)) return {min:{op, m:+R}};
  if(/^Time\.monthName$/.test(L)) return `${MONTH[R]||R}월${op==='≠'?'이 아닐':'일'} 때`;
  if(/^Time\.month$/.test(L)) return op==='='?`${R}월일 때`:op==='≠'?`${R}월이 아닐 때`:`${R}월 ${op==='≥'||op==='>'?'이후':'이전'}`;
  if(/^\$schoolstate$/.test(L)) return `학교 시간대가 ${SCHOOL[R]||R}${op==='≠'?'이 아닐':'일'} 때`;
  if(/^\$prison\.schedule$/.test(L)) return `감옥 일정이 ${PRISON[R]||R}${op==='≠'?' 시간이 아닐':' 시간일'} 때`;
  if(/^\$avery_mansion\.schedule$/.test(L)) return `저택에서 Avery가 ${AVSCHED[R]||R} 시간${op==='≠'?'이 아닐':'일'} 때`;
  if(/^\$avery_pool$/.test(L)) return `수영장에서 Avery가 ${AVPOOL[R]||R} 중${op==='≠'?'이 아닐':'일'} 때`;
  if(/^\$avery_mansion\.bedroom_state$/.test(L) && R==='locked') return `Avery 침실 문이 ${op==='≠'?'열려':'잠겨'} 있을 때`;
  if(/^\$bus$/.test(L)) return `${place(R)}${op==='≠'?'에 있지 않을':'에 있을'} 때`;
  if(/^(getRobinLocation\(\)|_robin_location)$/.test(L)) return `Robin이 ${robinAt(R)}${op==='≠'?'에 없을':'에 있을'} 때`;
  if(/^playerLearnedPregnancyFrom\(\)$/.test(L)) return `임신 사실을 ${LEARNED[R]||R} 알게 됐을 때`;
  if(/^isGwylanAbsent\(\)$/.test(L)) return R==='nobody'?'Gwylan이 잠시 자리를 비웠을 때':'Gwylan이 떠나 가게에 없을 때';
  if(/^edenFreedomStatus\(\)$/.test(L)){ const n=+R; if((op==='≥'&&n===1)||(op==='>'&&n===0)) return 'Eden이 허락한 기간을 넘겼을 때'; if(op==='='&&n===1) return 'Eden이 데리러 올 때(허락한 기간을 넘김)'; if(op==='='&&n===2) return 'Eden이 찾아내 가둘 때'; if(op==='='&&n===0) return 'Eden이 허락한 기간 안일 때'; }
  if(/^_args\[\d\]$/.test(L)) return `「${R}」 경우${op==='≠'?'가 아닐':''} 때`.replace('경우 때','경우일 때');
  { const mm=L.match(/^\$(\w+)$/), rm=r.trim().match(/^\$(\w+)$/); if(mm&&rm&&MAXOF[mm[1]]&&MAXOF[mm[1]][0]===rm[1]&&(op==='≥'||op==='>')) return MAXOF[mm[1]][1]; }
  if(/^\$enemyhealth$/.test(L) && (op==='≤'&&+R<=0)) return '상대가 쓰러졌을 때';
  if(/^\$daily\.baileyVisit$/.test(L) && /^\d+$/.test(R)){ const n=+R; if(op==='=') return n>=100?`오늘 Bailey 사무실에 아주 여러 번 찾아갔을 때(게임에서 실제로 이 값이 되는 곳은 없음)`:`오늘 Bailey 사무실에 ${ORD(n)}로 찾아갔을 때`; if(op==='≥') return `오늘 Bailey 사무실에 ${ORD(n)} 이상 찾아갔을 때`; }
  if(/^\$eventskip$/.test(L) && R==='0') return op==='='?'이벤트를 건너뛰지 않을 때':'이벤트를 건너뛸 때';
  if(/^\$pubfame\.status$/.test(L) && R==='done') return op==='≠' ? '술집 명성 과제가 아직 끝나지 않았을 때' : '술집 명성 과제를 끝낸 뒤';
  if(/^\$pubfame\.status$/.test(L)) return `술집 명성 과제가 ${R==='done'?'끝났':R==='accepted'?'진행 중이':R}${op==='≠'?'지 않았을':'을'} 때`.replace('진행 중이을','진행 중일').replace('진행 중이지 않았을','진행 중이 아닐');
  if(/^(random\(|\$rng$)/.test(L) && /^\$settings\./.test(r.trim())) return `확률(게임 설정 ${r.trim().replace(/^\$settings\./,'')} 값)`;
  if(/^\$rentTime$/.test(L)){ const n=+R; if(op==='≤'&&n===0||op==='<'&&n===1) return '집세 낼 날이 됐을 때'; if(op==='<'&&n===0||op==='≤'&&n<0) return `집세가 ${n<0?(-n)+'일 이상 ':''}밀렸을 때`; if(op==='≥'||op==='>') return `집세 날까지 ${op==='>'?n+1:n}일 이상 남았을 때`; }
  if(/^\$baileydefeatedchain$/.test(L) && (op==='≥'||op==='>')) return `Bailey를 연달아 ${op==='>'?+R+1:R}번 이상 이겼을 때`;
  if(/^\$money$/.test(L) && /rentMoney/.test(r)) return op==='≥'||op==='>' ? '집세를 낼 돈이 있을 때' : '집세를 낼 돈이 없을 때';
  if(s.k==='npc' && /의 처음 만난 적$/.test(s.t)){ const nm=s.t.replace(/의 처음 만난 적$/,''); const met=(op==='='&&R==='1')||(op==='≥'&&R==='1'); const not=(op==='≠'&&R==='1')||(op==='='&&R==='0')||(op==='<'&&R==='1'); if(met) return `${nm}${josa(nm,'을','를')} 만난 적 있을 때`; if(not) return `${nm}${josa(nm,'을','를')} 아직 만난 적 없을 때`; }
  if(R==='undefined'){ const vs=varSay(L, op, R, neg); if(vs) return vs; }
  if(R==='undefined' && s.k!=='flag' && s.k!=='per' && (s.k!=='code' || MISS(L,'undef')===undefined)) return `${s.t}${op==='≠'?' 기록이 있을':' 기록이 없을'} 때`;
  if(/^Time\.dayState$|^Weather\.dayState$/.test(L)) return op==='='||op==='≠' ? `${DAYSTATE[R]||R}${op==='≠'?'이 아닐':'일'} 때` : null;
  if(/^Time\.season$/.test(L)) return `${SEASON[R]||R}${op==='≠'?'이 아닐':'일'} 때`;
  if(/^Time\.weekDay$/.test(L)) return op==='=' ? `${WEEK[+R-1]||R}일 때` : op==='≠' ? `${WEEK[+R-1]||R}이 아닐 때` : null;
  if(/^Time\.monthDay$/.test(L) && /lastDayOfMonth/.test(r)) return /-\s*1/.test(r) ? '매달 마지막 날 전날' : '매달 마지막 날';
  if(/^Time\.monthDay$/.test(L)) return op==='=' ? `날짜가 ${R}일일 때` : op==='≠' ? `매달 ${R}일이 아닐 때` : `매달 ${R}일 ${op==='≥'?'이후':op==='>'?'이후':op==='≤'?'까지':'전'}`;
  if(/^Weather\.precipitation$/.test(L)) return `${R==='rain'?'비가 올':R==='snow'?'눈이 올':R==='none'?'맑을':R}${op==='≠'?' 때가 아닐':''} 때`;
  if(/^\$location$/.test(L)) return `${place(R)}${op==='≠'?'에 있지 않을':'에 있을'} 때`;
  if(/^\$speech_attitude$/.test(L)) return `PC 말투가 ${SPEECH[R]||R}${op==='≠'?'이 아닐':'일'} 때`;
  if(/^\$exposed$/.test(L)){ const n=+R; if((op==='≥'&&n===1)||(op==='>'&&n===0)) return '옷이 벗겨져 속옷 이상 드러났을 때'; if((op==='≥'&&n===2)||(op==='>'&&n===1)||(op==='='&&n===2)) return '알몸일 때'; if((op==='≤'&&n===0)||(op==='='&&n===0)||(op==='<'&&n===1)) return '옷을 제대로 입고 있을 때'; if(op==='='&&n===1) return '속옷 차림일 때'; }
  if(/^\$player\.gender_appearance$/.test(L)) return `PC가 ${R==='m'?'남자':'여자'}로 보일 ${op==='≠'?'때가 아닐 ':''}때`;
  if(/^\$player\.gender$|^\$pronoun$/.test(L)) return `PC가 ${R==='m'?'남자':R==='f'?'여자':R}${op==='≠'?'가 아닐':'일'} 때`;
  if(/^\$money$/.test(L) && /^\d+$/.test(R)){ const p='£'+(+R/100); return `돈이 ${p} ${op==='≥'?'이상':op==='≤'?'이하':op==='>'?'보다 많을':op==='<'?'보다 적을':op==='='?'':''}일 때`.replace(' 보다',' 보다').replace('많을일','많을').replace('적을일','적을'); }
  { const rm=L.match(/^random\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/), rg=/^[$_]rng$/.test(L);
    if((rm||rg) && /^-?\d+$/.test(R)){ const lo=rm?+rm[1]:1, hi=rm?+rm[2]:100, n=hi-lo+1, r=+R; let k=0;
      for(let x=lo;x<=hi;x++){ if(op==='='?x===r:op==='≠'?x!==r:op==='≥'?x>=r:op==='≤'?x<=r:op==='>'?x>r:x<r) k++; }
      if(neg) k=n-k; const pc=Math.round(k/n*1000)/10; return `확률 ${pc}%`; } }

  /* ── 게임 시스템 풀이 (코드 확인) ── */
  /* Avery 저택 잡담(Mansion Talk Chat): 주제를 무작위로 고름 */
  { const cm=L.match(/^_chat\.(topic|fame|lewd|misc|rage_select)$/); if(cm){ const RR=R.replace(/^\("?|"?\)$/g,'');
      const CH={topic:{n:7, w:'Avery와의 잡담 주제', v:{1:'Avery의 고층 건물',2:'PC의 일자리',3:'PC의 Fame',4:'저택 일에 대한 Avery의 불만',5:'음란한 이야기',6:'love locket',7:'그 밖의 이야기'}},
        fame:{n:4, w:'Fame 이야기', v:{1:'나쁜 Fame·범죄',2:'나쁜 Fame·범죄',3:'좋은 Fame',4:'학교 대회 성과'}},
        lewd:{n:4, w:'음란한 이야기', v:{1:'몸을 더듬기',2:'무릎에 앉히기',3:'지하 감옥 이야기',4:'외모 품평'}},
        misc:{n:6, w:'그 밖의 이야기', v:{1:'PC의 성적',2:'PC의 옷차림',3:'지금 있는 방',4:'고양이',5:'발렌타인 데이트·날씨',6:'날씨'}},
        rage_select:{w:'Avery가 꺼내는 불만', v:{hair:'머리 모양을 안 지킴',clothes:'정해 준 옷을 안 입음',bow:'인사로 맞이하지 않음',knees:'무릎을 꿇지 않음',absent:'하루 넘게 저택을 비움',dinner_wrong:'저녁 메뉴를 다르게 만듦',dinner_missed:'저녁 자리에 없었음'}}}[cm[1]];
      const y=(op==='='||op==='≤'||op==='<')!==!!neg; let vals;
      if(op==='='||op==='≠') vals=[CH.v[RR]]; else if(op==='≤'||op==='<'){ const hi=op==='<'?+RR-1:+RR; vals=[...new Set(Object.keys(CH.v).filter(k=>+k<=hi).map(k=>CH.v[k]))]; } else { const lo=op==='>'?+RR+1:+RR; vals=[...new Set(Object.keys(CH.v).filter(k=>+k>=lo).map(k=>CH.v[k]))]; }
      if(vals.every(Boolean)){ const t=vals.map(v=>'「'+v+'」').join('·'); return `${CH.w}${ro(CH.w)} ${t}${josa(vals[vals.length-1])} ${(op==='≠')!==!!neg?'골라지지 않았을':'골라졌을'} 때${CH.n?`(${CH.n}가지 중 무작위)`:''}`; } } }
  if(/^_kinkType$/.test(L) && op==='='){ const KT={1:'Milk',2:'Masochism',3:'Vore',4:'Tentacle',5:'Bestiality',6:'Rape(Victimised)',7:'Molested',8:'Ejaculation',9:'Choke',10:'Orgasm',11:'Sadism'}[R]; if(KT) return `11가지 취향 중 ${KT} 쪽이 무작위로 골라졌을 때(약 9%)`; }
  if(/^maleChance\(\)$/.test(L) && (op==='='||op==='≠') && /^(0|100)$/.test(R)){ const y=(op==='=')!==!!neg; return `게임 설정에서 NPC가 모두 ${R==='100'?'남자':'여자'}${y?'일':'는 아닐'} 때`; }
  if(/^currentSkillValue\(['"]skulduggery['"]\)$/.test(L) && /^\$lock$/.test(r.trim())) return (op==='≥')!==!!neg ? 'Skulduggery 능력치가 자물쇠 난이도 이상일 때' : 'Skulduggery 능력치가 자물쇠 난이도보다 낮을 때';
  if(/^\$worn\.upper\.set$/.test(L) && /^\$worn\.lower\.set$/.test(r.trim())) return (op==='=')!==!!neg ? '상의와 하의가 한 벌일 때' : '상의와 하의가 한 벌이 아닐 때';
  /* 무작위 기준과 비교: X ≥ random(a,b) */
  { const rr=R.match(/^random\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/); if(rr && /[≥><≤]/.test(op) && !/^random\(|^[$_]rng$/.test(L)){ const lo=+rr[1], hi=+rr[2], t=s.t; const up=(op==='≥'||op==='>')!==!!neg;
      if(up && lo<=1 && hi===100 && /확률/.test(t)) return `${t}만큼의 확률일 때`;
      return `${t}${josa(t)} ${lo}~${hi} 사이에서 ${up?'높을':'낮을'}수록 잘 일어나는 확률일 때`; } }
  { const pm=r.trim().match(/^(\d+)\s*\+\s*random\((\d+)\s*,\s*(\d+)\)\s*\+\s*(.+)$/); if(pm && (op==='≥'||op==='>')){ const t2=subj(pm[4]).t; return `${s.t}${josa(s.t)} ${t2}에 ${pm[1]}을 더한 값보다 ${pm[2]}~${pm[3]}만큼 높을수록 잘 일어나는 확률일 때`; } }
  /* 최대치 비율: X ≥ (Xmax / 7) * 3 */
  { const rx=r.trim().replace(/^\(|\)$/g,'').replace(/\s+/g,' '); const MX={traumamax:'Trauma',stressmax:'Stress',arousalmax:'Arousal',beautymax:'Beauty',controlmax:'Control',painmax:'Pain',enemyangermax:'상대의 화',enemyarousalmax:'상대의 Arousal','C.tiredness.max':'Fatigue',physiquesize:'Physique',willpowermax:'Willpower',awarenessmax:'Awareness'};
    const mm=rx.match(/^\(?\$?([\w.]+?)(?:\s*\/\s*([\d.]+))?\)?(?:\s*\*\s*([\d.]+))?$/); if(mm && MX[mm[1]]){ const f=(mm[3]?+mm[3]:1)/(mm[2]?+mm[2]:1); const pc=Math.round(f*100); const lbl=mm[1]==='physiquesize'?'체격에 따른 최대치':'최대치'; const t=s.t;
      let o=op; if(neg) o={'≥':'<','<':'≥','≤':'>','>':'≤','=':'≠','≠':'='}[op];
      if(pc===100) return o==='≥'||o==='>'?`${t}${josa(t)} ${lbl}에 이르렀을 때`:o==='<'?`${t}${josa(t)} ${lbl}보다 낮을 때`:`${t}${josa(t)} ${lbl} 이하일 때`;
      return `${t}${josa(t)} ${lbl}의 ${pc}% ${o==='≥'?'이상':o==='>'?'초과':o==='≤'?'이하':'미만'}일 때`; } }
  /* NPC 상태·성별 */
  if(s.k==='npc' && /의 상태$/.test(s.t) && (op==='='||op==='≠')){ const nm=s.t.replace(/의 상태$/,''); const ST={active:'평소처럼 지내는', dismissed:'쫓겨난(dismissed)', prison:'감옥에 갇힌', dungeon:'지하 감옥에 갇힌', rescued:'구출된', pillory:'형틀에 묶인', dead:'죽은'}; const y=(op==='=')!==!!neg; return `${nm}${josa(nm)} ${ST[R]||R} 상태${y?'일':'가 아닐'} 때`; }
  if(s.k==='npc' && /의 성별$/.test(s.t) && (op==='='||op==='≠') && /^[mf]$/.test(R)){ const nm=s.t.replace(/의 성별$/,''); const y=(op==='=')!==!!neg; return `${nm}${josa(nm)} ${R==='m'?'남자':'여자'}${y?'일':'가 아닐'} 때`; }
  if(/^\$kylarBathroomGender$/.test(L) && /pronoun/.test(r)) return (op==='≠')!==!!neg ? 'Kylar가 자기 성별과 다른 화장실로 따라왔을 때' : 'Kylar가 자기 성별 화장실로 갔을 때';
  if(/^\$money$/.test(L) && /^_owed$/.test(r.trim())) return (op==='≥'||op==='>')!==!!neg ? '갚을 돈이 있을 때' : '갚을 돈이 없을 때';
  if(/^\$spray$/.test(L) && /spraymax/.test(r)) return (op==='≥')!==!!neg ? '호신용 스프레이가 가득 찼을 때' : '호신용 스프레이가 가득 차지 않았을 때';
  if(/^\$moonstate$/.test(L) && /_nightstate/.test(r)) return '달 상태가 이번 밤 상태와 같을 때';
  if(/^\$(passagePrev|nextPassageCheck)$/.test(L) && (op==='='||op==='≠')){ const w=L.includes('Prev')?'바로 앞 장면':'다음 장면'; const y=(op==='=')!==!!neg; return `${w}이 「${R}」${y?'일':'이 아닐'} 때`; }
  if(/^\$avery_party\.current_speech$/.test(L) && (op==='='||op==='≠')){ const y=(op==='=')!==!!neg; if(R==='intro') return y?'파티에서 막 말을 걸었을 때':'파티에서 이미 이야기를 나누는 중일 때'; const ts=(window.COND_PARTY||{})[R]; if(ts){ const t=ts[0]; return `파티에서 방금 「${t}」${josa(t,'을','를')} ${y?'골랐을':'고르지 않았을'} 때`; } }
  if(/^\$prison\.active_punishments\[_rng\]$/.test(L)) return `풀어 줄 감옥 벌로 무작위로 고른 것이 「${R}」 벌${op==='≠'?'이 아닐':'일'} 때`;
  { const tm=r.trim().match(/^\(\(\(Time\.hour \* 60\) - (\d+)\) \* (\d+)\/(\d+)\)$/); if(/^[$_]rng$/.test(L) && tm){   // 시간에 따라 바뀌는 확률
      const f=h=>(h*60-+tm[1])*+tm[2]/+tm[3]; const P=h=>{ const t=f(h); let k=0; for(let x=1;x<=100;x++){ const ok=op==='>'?x>t:op==='≥'?x>=t:op==='<'?x<t:x<=t; if(ok!==!!neg) k++; } return k; };
      const seg=[]; for(let h=0;h<24;h++){ const p=P(h); if(seg.length&&seg[seg.length-1].p===p) seg[seg.length-1].b=h; else seg.push({a:h,b:h,p}); }
      const out=seg.filter(x=>x.p>0).map(x=>`${x.a===0&&x.b<23?hourK(x.b+1)+' 전':x.a===x.b?hourK(x.a)+'대':x.b===23?hourK(x.a)+' 이후':hourK(x.a)+'~'+hourK(x.b).split(' ').pop()+'대'}${x.p>=100?'':' '+x.p+'% 확률'}`);
      return out.length ? out.join(', ')+'일 때' : '절대 아님'; } }
  if(/^\$farm_assault\.teams\[.*\]\.type$/.test(L)) return `농장을 습격하는 무리가 ${R==='bailey'?'Bailey 일당':R}${op==='≠'?'이 아닐':'일'} 때`;
  if(/^edenFreedomStatus\(\)$/.test(L) && op==='≥' && R==='2') return neg ? 'Eden이 찾아내 가둘 정도는 아닐 때' : 'Eden이 찾아내 가둘 때(허락한 기간을 한참 넘김)';
  if(/^\$averyragerevealed$/.test(L) && ((op==='≥'&&R==='1')||(op==='>'&&R==='0'))) return neg ? FLAGK.averyragerevealed['1'][1] : FLAGK.averyragerevealed['1'][0];
  { const pm=L.match(/^(.+?)\s*\+\s*[$_]rng$/); if(pm && /^\d+$/.test(R)){ const t=subj(pm[1]).t; if(op==='≤'||op==='<'){ const n=op==='<'?+R-1:+R; return neg?`${n}%에서 ${t}만큼 뺀 확률에 걸리지 않았을 때`:`${n}%에서 ${t}만큼 뺀 확률일 때`; } if(op==='≥'||op==='>') return `${t}${josa(t)} 높을수록 잘 일어나는 확률일 때`; } }
  if(/^[$_]rng$/.test(L) && /^\$\w+$/.test(r.trim()) && (op==='≥'||op==='>')){ const t=subj(r.trim()).t; return neg?`(100 − ${t})% 확률에 걸리지 않았을 때`:`(100 − ${t})% 확률일 때`; }
  if(/^\(\$orphan_hope \+ \$orphan_reb\) \/ 2$/.test(L) && /^random\(\s*(\d+)\s*,\s*(\d+)\s*\)$/.test(r.trim())){ const q=r.trim().match(/(\d+)\s*,\s*(\d+)/); return `고아들의 Hope와 Rebelliousness 평균이 높을수록 잘 일어나는 확률일 때(평균이 ${q[1]} 이하면 0, ${q[2]} 이상이면 늘)`; }
  { const parts=L.replace(/^\(|\)$/g,'').split(/\s*\+\s*/); if(parts.length>1 && parts.every(x=>/^[$_][\w.?]+$/.test(x.trim()))){
      const bl=parts.map(x=>x.trim().match(/^\$player\.bodyliquid\.(\w+)\.(\w+)$/)); let t;
      if(bl.every(Boolean) && bl.every(b=>b[2]===bl[0][2])) t=`${bl.map(b=>BODYK[b[1]]||b[1]).join('·')}에 묻은 ${bl[0][2]==='semen'?'정액':bl[0][2]==='goo'?'점액':bl[0][2]} 양을 합친 값`;
      else { const ts=parts.map(x=>subj(x).t); if(parts.every(x=>subj(x).k!=='code'&&subj(x).k!=='flag')) t=ts.slice(0,-1).join(', ')+wa(ts[ts.length-1]).slice(ts[ts.length-1].length)+' '+ts[ts.length-1]+'을 합친 값'; }
      if(t){ t=t.replace(/^(.*), (\S+)$/, '$1, $2'); const vv=R; return {'≥':`${t}이 ${vv} 이상일 때`,'>':`${t}이 ${vv}보다 클 때`,'≤':`${t}이 ${vv} 이하일 때`,'<':`${t}이 ${vv}보다 작을 때`}[op]||null; } } }
  if(/^\$per_npc\.(\w+)\.pronoun$/.test(L) && /^\$per_npc\.(\w+)\.pronoun$/.test(r.trim())){ const a1=PERNPC[L.match(/per_npc\.(\w+)/)[1]]||L.match(/per_npc\.(\w+)/)[1], a2=PERNPC[r.trim().match(/per_npc\.(\w+)/)[1]]||r.trim().match(/per_npc\.(\w+)/)[1]; return `${wa(a1)} ${a2}의 성별이 ${op==='≠'?'다를':'같을'} 때`; }
  if(/^\$gwylan\.triumph$/.test(L) && /^\$gwylan\.trouble$/.test(r.trim())) return `Gwylan에게 말한 버팀목과 고민이 ${op==='≠'?'다를':'같은 것일'} 때`;
  if(/^\$gwylan\.timer\.ritual$/.test(L) && /Time\.date\.timeStamp/.test(r)) return (op==='≥'||op==='>') ? 'Gwylan의 다음 의식 날이 아직 오지 않았을 때' : 'Gwylan의 다음 의식 날이 됐을 때';
  if(/^_futureTime\.hour$/.test(L) && (op==='<'||op==='≤')) return `요리를 마치는 시각이 ${hourK(op==='<'?+R:+R+1)} 전일 때`;
  if(/^_futureTime\.minute$/.test(L) && op==='≤') return `요리를 마치는 시각이 정각에서 ${R}분 안쪽일 때`;
  if(/^takeMorningAfterPill\(\)$/.test(L)){ const k={notPregnant:'사후 피임약을 먹었는데 임신이 아니었을 때', tooLate:'사후 피임약을 먹었지만 이미 임신했을 때', success:'사후 피임약이 제때 들었을 때', aLittleLate:'사후 피임약을 조금 늦게 먹었을 때', late:'사후 피임약을 너무 늦게 먹었을 때'}[R]; if(k) return op==='≠'?`${k.replace(/ 때$/,'')} 때가 아닐 때`:k; }
  if(/^playerLabouringOrifice\(\)$/.test(L)) return `PC가 ${R==='vagina'?'질':R==='anus'?'항문':R}로 낳고 있을 ${op==='≠'?'때가 아닐 ':''}때`;
  if(/^playerNormalPregnancyType\(\)$/.test(L)) return `PC가 낳는 아이가 ${SPECIES[R]||R}${op==='≠'?'가 아닐':'일'} 때`;
  if(/^knowsAboutPregnancyTotal\(/.test(L)){ const q=qargs(L.match(/\((.*)\)/)[1]); return `${q[1]}${josa(q[1])} 아는 ${who(q[0])}의 임신이 ${R}번${op==='≥'?' 이상':op==='≠'?'이 아닐':''}일 때`.replace('아닐일','아닐'); }
  if(/^-?\d+$/.test(L.trim()) && /^-?\d+$/.test(r.trim())){ const x=+L, y=+r; const ok={'=':x===y,'≠':x!==y,'≥':x>=y,'≤':x<=y,'>':x>y,'<':x<y}[op]; return ok ? '항상' : '절대 아님(게임에서 막아 둔 조건)'; }
  if(/^_robinPossibleComments\.random\(\)$/.test(strip(L))){ const k={sex:'PC의 Sex Fame', rape:'PC의 Rape Fame', beast:'PC의 Bestiality Fame', smart:'PC의 대회 우승', generic1:'평범한 이야기', generic2:'평범한 이야기', generic3:'평범한 이야기', generic4:'평범한 이야기', generic5:'평범한 이야기'}[R.replace(/"/g,'')]; if(k) return `손님들이 쑥덕이는 거리 중 ${k}${josa(k,'이','가')} 무작위로 골라졌을 때`; }
  if(/^random\(0,\s*100\)$/.test(L.trim()) && /^C\.npc\.(\w+)\.(\w+)$/.test(r.trim())){ const m=r.trim().match(/^C\.npc\.(\w+)\.(\w+)$/); const st=cap(m[2]); return (op==='≥'||op==='>') ? `${m[1]}의 ${st}가 낮을수록 잘 일어나는 확률일 때` : `${m[1]}의 ${st}가 높을수록 잘 일어나는 확률일 때`; }
  if(/^\$gift$/.test(L)){ const g=R.replace(/"/g,'').replace(/_/g,' '); return `선물하는 음식이 ${g}${op==='≠'?josa(g)+' 아닐':'일'} 때`; }
  if(/^\$halloween_robin_costume$/.test(L) && /pronoun is "f" \? "vampire" : "witch"/.test(r)) return op==='≠' ? 'Robin이 자기 성별에 맞는 핼러윈 의상을 골랐을 때' : 'Robin이 반대 성별 핼러윈 의상(여자 Robin은 뱀파이어, 남자 Robin은 마녀)을 골랐을 때';
  if(/^\(?getHalloweenCostume\(\)\)?$/.test(L) && /^\$halloween_robin_costume$/.test(r.trim())) return op==='≠' ? 'PC가 Robin과 다른 핼러윈 의상을 입었을 때' : 'PC가 Robin과 같은 핼러윈 의상을 입었을 때';
  if(/^\(?statusCheck\("Robin"\)\)?\.pronoun$/.test(L) && /crossdressing gte 2 \? "m" : "f"/.test(r)) return op==='≠' ? 'Robin이 남자로 보일 때' : 'Robin이 여자로 보일 때';
  if(/^\$robindebt$/.test(L) && /^\(?\$robindebtlimit(\s*-\s*1)?\)?$/.test(r.trim())){ const m1=/-\s*1/.test(r); return (op==='≥'||op==='>') ? (m1?'Robin의 빚이 갚을 수 있는 한도에 거의 다다랐을 때':'Robin의 빚이 갚을 수 있는 한도를 넘었을 때') : (m1?'Robin의 빚이 아직 한도에서 여유가 있을 때':'Robin의 빚이 아직 한도 안일 때'); }
  /* Gwylan */
  { const GS={nowhere:'자리를 비웠을', pub:'펍에 가 있을', sulking:'토라져 가게에 틀어박혀 있을', shop:'가게에 있을', garden:'정원에 있을', cliff:'절벽에 나가 있을', walking_to_cafe:'카페로 걸어가는 중일', cafe:'카페에 있을', sleep:'자고 있을'};
    if(/^\(?gwylanSchedule\(\)\)?$|^_gwylanLocation$|^\$_gwylanLocation$/.test(L)){ const g=GS[R.replace(/"/g,'')]; if(g) return op==='≠'?`Gwylan이 지금 ${g} 때가 아닐 때`:`Gwylan이 지금 ${g} 때`; } }
  { const m=L.match(/^_gwylanTF\??\.(ears|tail|fangs)$/); if(m){ const p={ears:'귀',tail:'꼬리',fangs:'송곳니'}[m[1]]; const v={revealed:`Gwylan의 여우 ${p}${josa(p)} PC 눈에 진짜로 보일`, fake:`Gwylan의 여우 ${p}${josa(p)} 가짜 장식으로만 보일`, visible:`Gwylan의 여우 ${p}${josa(p)} 언뜻 보일`, hidden:`Gwylan의 여우 ${p}${josa(p)} 숨겨져 있을`}[R.replace(/"/g,'')]; if(v) return op==='≠'?`${v} 때가 아닐 때`:`${v} 때`; } }
  if(/^\$gwylan\.request\.event$/.test(L)||/^\$gwylan\.request$/.test(L)){ const v={chastity:'Gwylan이 정조대를 빼고 오라고 부탁했을', meetAtCafe:'Gwylan이 카페에서 만나자고 부탁했을', meetAtShop:'Gwylan이 가게로 오라고 부탁했을', preen:'Gwylan이 깃털 손질을 부탁했을', recipe:'Gwylan이 요리를 부탁했을'}[R.replace(/"/g,'')]; if(v) return op==='≠'?`${v} 때가 아닐 때`:`${v} 때`; }
  if(/^\$gwylan\.timer\.nobody$/.test(L.replace(/\?\./g,'.')) && /timeStamp/.test(r)) return (op==='≥'||op==='>') ? 'Gwylan이 잠시 가게를 비운 동안일 때' : 'Gwylan이 가게로 돌아온 뒤';
  if(/^Time\.date\.dayDifference\(new DateTime\(V\.gwylan\.timer\.ritual\)\)$/.test(L)) return (op==='>'||op==='≥') ? 'Gwylan의 의식 날이 이미 지났을 때' : 'Gwylan의 의식 날이 아직 안 지났을 때';
  if(/^\$gwylan\.sea \+ \(\$gwylanTalked\.count\("fox_mask"\) \* 20\) \+ \(\$gwylanTalked\.count\("dark_pendant"\) \* 20\)$/.test(L)) return 'Gwylan과 바닷가 이야기를 나눈 횟수(fox mask·dark pendant 차림 이야기를 했으면 크게 더해짐)가 많을수록 잘 일어나는 확률일 때';
  /* 임신 기록 비교 */
  if(/^\(?getPlayerPregnancy\(\)\)?\.possibleDonors\.length$/.test(L.replace(/\?\./g,'.'))) return (op==='≥'&&R==='2')||(op==='>'&&R==='1') ? 'PC가 가진 아이의 아빠 후보가 둘 이상일 때' : (op==='='&&R==='1') ? 'PC가 가진 아이의 아빠가 한 명으로 확실할 때' : null;
  if(/^getChildrenOf\(\(?getPlayerPregnancy\(\)\)?\.pregnancyId\)\.length$/.test(L.replace(/\?\./g,'.'))) return (op==='>'&&R==='1')||(op==='≥'&&R==='2') ? 'PC가 둘 이상의 아이를 한꺼번에 가졌을 때' : (op==='='&&R==='1') ? 'PC가 아이 하나를 가졌을 때' : null;
  { const m=L.match(/^npcBellySize\("(\w+)"\)$/); if(m) return (op==='≥'&&R==='1')||(op==='>'&&R==='0') ? `${m[1]}의 배가 조금이라도 불렀을 때` : (op==='<'&&R==='1')||(op==='≤'&&R==='0') ? `${m[1]}의 배가 아직 부르지 않았을 때` : `${m[1]}의 배 크기가 ${R} ${({'≥':'이상','≤':'이하','<':'미만','>':'초과','=':''})[op]||''}일 때`.replace('  ',' '); }
  /* Alex 농장 */
  if(/^\$farm_work\.recent_shift$/.test(L) && /^\$farm_work\.event_time$/.test(r.trim())) return (op==='≥'||op==='>') ? '이번에 농장 일을 한 시간이 그날 무작위로 정한 때(1~5시간)를 넘겼을 때' : '이번에 농장 일을 한 시간이 아직 그날 정한 때(1~5시간)에 못 미칠 때';
  if(/^\$farm_assault\.alex$/.test(L) && /_assault_keys\[_s\]/.test(r)) return op==='≠' ? 'Alex가 그 무리를 막으러 가 있지 않을 때' : 'Alex가 그 무리를 막으러 가 있을 때';
  if(/^\$farm_assault\.teams\[_assault_keys\[_s\]\]\.number$/.test(L)) return (op==='≥'||op==='>') ? `농장을 습격하는 그 무리가 ${op==='>'?+R+1:R}명 이상일 때` : `농장을 습격하는 그 무리가 ${R}명${op==='<'?'보다 적을':op==='≤'?' 이하일':'일'} 때`;
  if(/^\$farm_assault\.teams\[_assault_keys\[_s\]\]\.location$/.test(L)) return R==='"done"' ? (op==='≠'?'그 무리가 아직 물러나지 않았을 때':'그 무리가 물러났을 때') : `그 무리가 ${R.replace(/"/g,'')} 쪽에${op==='≠'?' 없을':' 있을'} 때`;
  /* Mickey(펍)에게 소문(Fame) 바꾸기 부탁: goal = temp/perm + Raise/Lower, target = Fame 종류 */
  if(/^\$pubfame\.goal$/.test(L)){ const g={tempRaise:'잠깐 올려', tempLower:'잠깐 낮춰', permRaise:'영구히 올려', permLower:'영구히 낮춰'}[R.replace(/"/g,'')]; if(g) return `Mickey에게 소문(Fame)을 ${g} 달라고 부탁${op==='≠'?'한 것이 아닐':'했을'} 때`; }
  if(/^\$pubfame\.target$/.test(L)){ const FN0=(window.COND_FAME||{}).N||{}, f=FN0[R.replace(/"/g,'')]; if(f) return `Mickey에게 부탁한 소문이 ${f} Fame${op==='≠'?'이 아닐':'일'} 때`; }
  if(/^\$fame\[\$pubfame\.target\]$/.test(L) && window.COND_FAME) return window.COND_FAME.say('부탁한 Fame', op, R);
  if(/^\$fame\.pregnancy$/.test(L) && /^playerNormalPregnancyTotal\(\)\s*\*\s*250$/.test(r.trim())) return (op==='≥'||op==='>') ? 'Pregnancy Fame이 PC의 임신 횟수로 오를 수 있는 최대치에 이르렀을 때' : 'Pregnancy Fame이 아직 PC의 임신 횟수로 오를 수 있는 최대치에 못 미칠 때';
  if(/^\$fameDecayTimer\[\$pubfame\.target\]$/.test(L)) return (op==='≥'||op==='>') ? 'Mickey가 그 Fame을 잠깐 바꾼 지 아직 14일이 지나지 않았을 때' : 'Mickey가 그 Fame을 잠깐 바꾼 지 14일이 지났을 때';
  if(/^\$fameDecayTimer\[\$pubfame\.goal\]$/.test(L)) return (op==='>'&&R==='1') ? '다시 잠깐 바꿀 수 있는 날까지 이틀 이상 남았을 때' : null;
  if(/^\$pub_task_stat\s*%\s*3$/.test(L) && R==='0') return op==='≠' ? null : '펍에서 일을 해 준 횟수가 3의 배수가 될 때(세 번마다)';
  { const vs=varSay(L, op, R, neg); if(vs) return vs; }
  // 이벤트 표시: 어느 장면에서 그 값이 정해지는지
  if(s.k==='per' && /^(1|true)$/.test(R)) return (op==='='?(s.per==='daily'?'오늘 이미 일어났을 때':'이번 주에 이미 일어났을 때'):(s.per==='daily'?'오늘 아직 안 일어났을 때':'이번 주에 아직 안 일어났을 때'));
  if(s.k==='flag'||s.k==='per'){
    const v=s.k==='per'?(s.per+'.'+s.v):s.v;
    if(R==='undefined'){ const ps=anyScene(v); if(ps) return op==='≠' ? `${sc(ps)}에서 한 번 정해진 뒤` : `아직 ${sc(ps)}에서 정해지기 전`; MISS(L,'undef'); return `${s.t}${op==='≠'?' 기록이 있을':' 기록이 없을'} 때`; }
    { const ff=flagF(v, op, R, neg); if(ff) return ff; }
    if(op==='='||(op==='≠'&&/^(1|true)$/.test(R))){ const ng=(op==='≠')!==!!neg; const fk=flagK(v,R,ng); if(fk) return fk;
      const ps=scenes(v,R)||(R==='1'?scenes(v,'true'):null); if(ps) return why(ps, ng); }
  }
  if(s.k==='code'||s.k==='flag'||s.k==='per'||(s.k==='npc'&&/의 [a-z]\w*$/.test(s.t))) MISS(L, 'cmp');
  if(R==='true'||R==='false'){ const yes=(op==='=')===(R==='true'); return `${s.t}${yes?'일':'이 아닐'} 때`; }
  const t=s.t, rr=(R==='true'?'참':R==='false'?'거짓':R).replace(/^\$/,'').replace(/[$_]/g,'');
  const w={'=':`${t} ${rr}일 때`,'≠':`${t} ${rr}이 아닐 때`,'≥':`${t} ${rr} 이상일 때`,'≤':`${t} ${rr} 이하일 때`,'>':`${t} ${rr} 초과일 때`,'<':`${t} ${rr} 미만일 때`}[op];
  return neg ? '아님: '+w : w; }
function atom(a){ a=strip(a); if(splitTop(a,[' and ',' or ','&&','||']).length>1) return '('+cond(a)+')';
  let neg=false, m=a.match(/^(?:not\s+|!)(?!=)(.+)$/); if(m){ neg=true; a=strip(m[1]); }
  if(neg && splitTop(a,[' and ',' or ','&&','||']).length>1){ const isOr=splitTop(a,[' or ','||']).length>1; return `[${cond(a)}] ${isOr?'중 어느 것도 아닐':'이 다 맞지는 않을'} 때`; }
  { const A=a.replace(/\?\./g,'.').replace(/^\$_/,'_');
    { const K=A.replace(/\s+/g,' ').replace(/\$_/g,'_'); const ex=(window.COND_EXACT||{})[K]; if(ex) return ex[neg?1:0];
      for(const [rx,f] of (window.COND_RX||[])){ const mm=K.match(rx); if(mm){ const t=f(mm,neg); if(t) return t; } }
    if(/ (isnot|neq) /.test(K)){ const K2=K.replace(/ (isnot|neq) /,' is '); const e2=(window.COND_EXACT||{})[K2]; if(e2) return e2[neg?0:1];
      for(const [rx,f] of (window.COND_RX||[])){ const mm=K2.match(rx); if(mm){ const t=f(mm,!neg); if(t) return t; } } } }
    if(/^\[(.*)\]\.includes\(_robin_location\)$|^\[(.*)\]\.includes\(getRobinLocation\(\)\)$/.test(A)){ const vals=qargs(A.match(/^\[(.*)\]/)[1]).map(robinAt); return `Robin이 ${vals.join('·')} 중 한 곳에${neg?'도 없을':' 있을'} 때`; }
    if(/^(\$|_)?setupItem\.recipe\.ingredients\.every\(/.test(A.replace(/^\$/,''))) return neg?'필요한 재료가 다 있지는 않을 때':'필요한 재료가 다 있을 때';
    if(/^_recipeKeys\.some\(/.test(A)) return neg?'고를 수 있는 요리법이 없을 때':'고를 수 있는 요리법이 있을 때';
    if(/^setup\.foodstuff\[\$lastRecipeViewed\]$/.test(A)) return neg?'마지막으로 본 요리법을 지금 쓸 수 없을 때':'마지막으로 본 요리법을 지금 쓸 수 있을 때';
    if(/^\$outfit\.find\(.*includes\("sleep"\)\)$/.test(A)) return neg?'저장한 잠옷 차림이 없을 때':'저장한 잠옷 차림이 있을 때';
    { const m2=A.match(/^getChildrenAt\("(\w+)"\)\.find\(child => getPregnancyOf\(child\)\.(carrier|donor) === "([\w ]+)"\)$/); if(m2){ const pl=m2[1]==='home'?'고아원':place(m2[1]); return `${m2[3]}${josa(m2[3])} ${m2[2]==='carrier'?'낳은':'아빠인'} 아이가 ${pl}에 ${neg?'없을':'있을'} 때`; } }
    { const m3=A.match(/^_(\w+)\.clothes\.(upper|lower)\.name\.includes\("(\w+)"\)$/); if(m3&&NPCS_L.includes(m3[1])){ const w={skirt:'치마', dress:'원피스', shorts:'반바지', trousers:'바지', jeans:'청바지'}[m3[3]]||m3[3]; return `${cap(m3[1])}${josa(cap(m3[1]))} ${w}${neg?'를 입지 않았을':'를 입고 있을'} 때`.replace('치마를','치마를'); } }
    if(/^isBestialityOnForAnyCreature\(\)$/.test(A)) return neg?'게임 설정에서 동물 장면을 모두 껐을 때':'게임 설정에서 동물 장면을 하나라도 켰을 때';
    if(/^\$daily\.baileyVisit$/.test(A)) return neg?'오늘 처음 Bailey 사무실에 찾아갔을 때':'오늘 이미 Bailey 사무실에 찾아간 적 있을 때';
    /* 몸 글씨(Bodywriting): _skin_array = 옷 밖으로 보이는, 글씨가 있는 부위 */
    { const m=A.match(/^_skin_array\.includes\("(\w+)"\)$/); if(m){ const p=SKINP[m[1]]||m[1]; return `${p}에 보이는 몸 글씨가 ${neg?'없을':'있을'} 때`; } }
    if(/^_skin_array\.length$/.test(A)) return neg?'보이는 몸 글씨가 없을 때':'보이는 몸 글씨가 있을 때';
    { const m=A.match(/^\[(.*)\]\.includes\(\$skin\.(\w+)\.pen\)$/); if(m){ const p=SKINP[m[2]]||m[2]; const vs=qargs(m[1]).map(x=>PENT[x]||x); return `${p}의 몸 글씨가 ${vs.join('·')}${neg?'이 아닐(지울 수 있을)':'일'} 때`.replace(/각인이 아닐/,'각인이 아닐'); } }
    { const m=A.match(/^\$skin\.(\w+)\.(writing|special)$/); if(m){ const p=SKINP[m[1]]||m[1]; return m[2]==='writing' ? `${p}에 몸 글씨가 ${neg?'없을':'있을'} 때` : `${p}의 몸 글씨에 특별한 표시가 ${neg?'없을':'있을'} 때`; } }
    { const m=A.match(/^\$gwylanSeen\.includes\("(\w+)"\)$/); if(m&&GSEEN[m[1]]) return `${GSEEN[m[1]]}${neg?'이 없을':'이 있을'} 때`; }
    { const m=A.match(/^\$gwylanSeen\.includes(Any|All)\((.*)\)$/); if(m){ const ks=qargs(m[2]); if(ks.every(k=>GSEEN[k])){ const j=m[1]==='Any'?' 또는 ':', '; return neg?`${ks.map(k=>GSEEN[k]).join(m[1]==='Any'?'·':'·')}${m[1]==='Any'?'이 하나도 없을':'이 다 있지는 않을'} 때`:ks.map(k=>`${GSEEN[k]}이 있을 때`).join(j); } } }
    { const m=A.match(/^\$gwylanTalked\.includes\("(\w+)"\)$/); if(m&&GTALK[m[1]]) return `${GTALK[m[1]]}${neg?'이 없을':'이 있을'} 때`; }
    if(/^_gwylanTF\.known$/.test(A)) return neg?'아직 Gwylan의 여우 모습을 PC가 모를 때':'Gwylan의 여우 모습을 PC가 알게 된 뒤';
    if(/^_robinPresent$/.test(A)) return neg?'Robin이 함께 있지 않을 때':'Robin이 함께 있을 때';
    if(/^_gwylanPresent$/.test(A)) return neg?'Gwylan이 함께 있지 않을 때':'Gwylan이 함께 있을 때';
    /* Robin */
    { const m=A.match(/^setup\.foodstuff\[\$gift\]\.food\.tags\.includes\("(\w+)"\)$/); if(m){ const t={spicy:'매운 음식', drink:'음료', sweet:'단 음식', savory:'짭짤한 음식', healthy:'건강식', junk:'정크 푸드', meat:'고기 요리', fish:'생선 요리', vegetarian:'채식'}[m[1]]||m[1]; return `선물하는 음식이 ${t}${neg?'이 아닐':'일'} 때`.replace('음료이','음료가'); } }
    { const m=A.match(/^\$robinSeen\.includes\("(\w+)"\)$/); if(m){ const R0={breastsBig:'Robin이 PC의 큰 가슴을 보고 놀란 적', vaginaFlaunt:'Robin이 PC 앞에서 몸을 드러낸 적', homeBandage:'Robin과 상처에 붕대를 감아 준 적', favouriteFlower:'Robin에게 좋아하는 꽃을 물어본 적', flowerCrown:'Robin과 화관을 만든 적', unwrap:'선물 포장을 한 Robin을 풀어 본 적', hospitalMummy:'미라 차림으로 병원의 Robin을 웃게 해 준 적', robinRape:'쓰레기장 안개에 정신을 잃은 Robin에게 강간당한 적', pilloryNaked:'형틀에서 더럽혀진 Robin을 본 적', pilloryRescue:'형틀에서 Robin을 구해 고아원으로 데려온 적', forestMilking:'숲에서 Robin과 젖 짜기를 당한 적', ubDouble:'지하 사창가 무대에 Robin과 함께 선 적', ubMetal:'지하 사창가에서 Robin과 촉수 무대에 선 적', ubMetalEscape:'지하 사창가 촉수 무대에서 Robin과 빠져나온 적', ubMachine:'지하 사창가에서 Robin과 기계 무대에 선 적', ubMachineRobinBegged:'지하 사창가 기계 무대에서 Robin이 애원하는 걸 본 적', ubHuntEscape:'지하 사창가 사냥에서 달아난 적', ubEscapeAlone:'지하 사창가에서 혼자 탈출한 적', ubEscapeTogether:'지하 사창가에서 Robin과 함께 탈출한 적'}[m[1]]; if(R0) return `${R0}${neg?'이 없을':'이 있을'} 때`; } }
    { const m=A.match(/^\$robinPunishments\.includes\("(\w+)"\)$/); if(m){ const w=ROBMISS[m[1]]||m[1]; return neg?`Robin이 빚 때문에 ${w}에 끌려간 적 없을 때`:`Robin이 빚 때문에 ${w}에 끌려간 적 있을 때`; } }
    if(/^\$backgroundTraits\.includes\("crossdresser"\)$/.test(A)) return neg?'PC의 시작 배경이 Crossdresser가 아닐 때':'PC의 시작 배경이 Crossdresser일 때';
    if(/^V\.christmas$|^\$christmas$/.test(A)) return neg?'크리스마스 기간이 아닐 때':'크리스마스 기간일 때';
    { const m=A.match(/^_tf\.(\w+)$/); if(m){ const T={angelHalo:'Angel 고리', angelWings:'Angel 날개', fallenAngelHalo:'Fallen Angel 고리', fallenAngelWings:'Fallen Angel 날개', cowTail:'Cow 꼬리', cowHorns:'Cow 뿔', demonTail:'Demon 꼬리', demonHorns:'Demon 뿔', demonWings:'Demon 날개', wolfTail:'Wolf 꼬리', wolfEars:'Wolf 귀', catTail:'Cat 꼬리', catEars:'Cat 귀', foxTail:'Fox 꼬리', foxEars:'Fox 귀', birdWings:'Harpy 날개', birdTail:'Harpy 꼬리'}[m[1]]; if(T) return `PC의 ${T}${josa(T)} 겉으로 ${neg?'보이지 않을':'보일'} 때`; } }
    /* 임신 기록 함수 */
    if(/^\(?getPlayerPregnancy\(\)\)?$/.test(A)) return neg?'PC가 임신 중이 아닐 때':'PC가 임신 중일 때';
    if(/^\(?getPlayerPregnancy\(\)\)?\.ultrasoundDone$/.test(A)) return neg?'PC가 이번 임신에 아직 초음파 검사를 받지 않았을 때':'PC가 이번 임신에 초음파 검사를 받은 뒤';
    { const m=A.match(/^getActivePregnancies\("(\w+)"\)\.some\(p => p\.donor === "(\w+)" (?:and|&&) p\.possibleDonors\.length === 1\)$/); if(m){ const c=who(m[1]); return neg?`${c}${josa(c)} 가진 아이의 아빠가 ${m[2]}${josa(m[2])}라고 확실하지 않을 때`.replace(/이라고|가라고/,'라고'):`${c}${josa(c)} 가진 아이의 아빠가 ${m[2]}로 확실할 때`; } }
    { const m=A.match(/^getActivePregnancies\("(\w+)"\)\.some\(p => couldBeDonor\(p, ?"(\w+)"\)\)$/); if(m){ const c=who(m[1]); return `${c}${josa(c)} 가진 아이의 아빠가 ${m[2]}일 수${neg?' 없을':'도 있을'} 때`; } }
    { const m=A.match(/^getActivePregnancies\("(\w+)"\)\.some\(p => p\.donor === "(\w+)"\)$/); if(m){ const c=who(m[1]); return `${c}${josa(c)} 가진 아이의 아빠가 ${m[2]}${neg?'가 아닐':'일'} 때`; } }
    { const m8=A.match(/^\$farm\.build_finished\.includes\("([\w ]+)"\)$/); if(m8){ const F=window.COND_FARMUP||{}; const w=F[m8[1]]||m8[1]; return neg?`아직 농장에 「${w}」 공사를 마치지 않았을 때`:`농장에 「${w}」 공사를 마친 뒤`; } }
    { const m9=A.match(/^\$farm_work\.alex\.includes\((.*)\)$/); if(m9){ const D=window.COND_ALEXDO||{}; const vs=qargs(m9[1]).map(x=>D[x]||x); return neg?`Alex가 지금 ${vs.join('·')} 중이 아닐 때`:`Alex가 지금 ${vs.join('·')} 중 하나를 하고 있을 때`; } }
    { const m4=A.match(/^\$pubfame\.goal\.includes\("(\w+)"\)$/); if(m4){ const g={Raise:'올려', Lower:'낮춰', temp:'잠깐만 바꿔', perm:'영구히 바꿔'}[m4[1]]; if(g) return `Mickey에게 소문(Fame)을 ${g} 달라고 부탁${neg?'한 것이 아닐':'했을'} 때`; } }
    { const m5=A.match(/^\[(.*)\]\.includes\(\$pubfame\.target\)$/); if(m5){ const FN0=(window.COND_FAME||{}).N||{}; const vs=qargs(m5[1]).map(x=>(FN0[x]||x)); return `Mickey에게 부탁한 소문이 ${vs.join('·')} Fame 중 하나${neg?'가 아닐':'일'} 때`; } }
    { const m6=A.match(/^\$pubfame\.seen\.includes\("(\w+)"\)$/); if(m6){ const k={oldman:['Mickey에게 「old man」이 누구인지 물어본 적 있을 때','아직 Mickey에게 「old man」이 누구인지 묻기 전'], wrenOldman:['Wren에게 「old man」의 편지를 전해 본 적 있을 때','아직 Wren에게 편지를 전하기 전'], wrenLandry:['Wren에게 편지를 두 번 전해 본 적 있을 때','아직 Wren에게 편지를 두 번째로 전하기 전'], wrenKiss:['편지를 전하다 Wren에게 키스한 적 있을 때','아직 편지를 전하다 Wren에게 키스한 적이 없을 때'], prisonWren:['감옥에서 Wren에게 편지를 빼앗긴 이야기를 한 뒤','아직 감옥에서 Wren에게 편지 이야기를 하기 전'], questionBriar:['Mickey에게 Briar 컴퓨터에 뭐가 있었는지 물어본 적 있을 때','아직 Mickey에게 Briar 컴퓨터 이야기를 묻기 전'], questionRemy:['Mickey에게 Remy의 상자에 뭐가 들었는지 물어본 적 있을 때','아직 Mickey에게 Remy의 상자 이야기를 묻기 전'], morganDrive:['하수도에서 Morgan에게 USB를 설명해 본 적 있을 때','아직 하수도에서 Morgan에게 USB를 설명하기 전']}[m6[1]]; if(k) return neg?k[1]:k[0]; } }
    { const m7=A.match(/^\$pubfame\.tasksDone\.includes\("(\w+)"\)$/); if(m7){ const w=cap(m7[1]); return neg?`아직 Mickey의 ${w} 관련 부탁을 끝내지 않았을 때`:`Mickey의 ${w} 관련 부탁을 끝낸 뒤`; } }
    if(/^\$per_npc\.school_nurse$/.test(A)) return neg?'아직 학교 보건 선생님을 만나지 않았을 때':'학교 보건 선생님을 만난 적 있을 때';
    if(/^-?\d+$/.test(A)) return (+A!==0)!==neg ? '항상' : '절대 아님';
    { const rr=A.match(/^random\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/); if(rr){ const lo=+rr[1], hi=+rr[2]; let k=0; for(let x=lo;x<=hi;x++) if(x!==0) k++; const pc=Math.round((neg?(hi-lo+1-k):k)/(hi-lo+1)*1000)/10; return pc>=100?'항상':pc<=0?'절대 아님':`확률 ${pc}%`; } }
    { const sj=subj(A); if(sj.k==='len') return `${sj.t}${josa(sj.t)} ${neg?'없을':'있을'} 때`; }
  }
  for(const [rx,f] of FN){ const mm=a.match(rx); if(mm) return f(mm[1], neg); }
  if((m=a.match(/^\[(.*)\]\.includes\((.+)\)$/))){ const vals=qargs(m[1]), L=m[2].trim();
    if(/^\$schoolstate$/.test(L)) return `학교 시간대가 ${vals.map(v=>SCHOOL[v]||v).join(', ')}${neg?' 중 어느 것도 아닐':' 중 하나일'} 때`;
    if(/^\$prison\.schedule$/.test(L)) return `감옥 일정이 ${vals.map(v=>PRISON[v]||v).join('·')} 시간${neg?'이 아닐':'일'} 때`;
    if(/^\$avery_mansion\.schedule$/.test(L)) return `저택에서 Avery가 ${vals.map(v=>(AVSCHED[v]||v)+' 시간').join('이나 ')}${neg?'이 아닐':'일'} 때`;
    if(/^\$(location|bus)$/.test(L)) return `${vals.map(place).join(', ')} 중 한 곳${neg?'에도 있지 않을':'에 있을'} 때`;
    if(/^\$passage$/.test(L)) return `${vals.map(v=>'「'+v+'」').join(', ')} 장면${neg?'이 아닐':'일'} 때`;
    const parts=vals.map(v=>cmp(L, neg?'≠':'=', '"'+v+'"', false)).map(x=>typeof x==='string'?x.replace(/ 때$/,''):'');
    return parts.join(neg?', ':' 또는 ')+' 때'; }
  if((m=a.match(/^(.+?)\??\.includes(?:Any|All)?\s*\(\s*(.+)\s*\)$/))){ const sj=subj(m[1].replace(/\?$/,'')), vals=qargs(m[2]);
    if(vals.length){ const vs=vals.join(', ');
      if(sj.k==='seen') return `${wa(sj.n)} 「${vs}」 일을 ${neg?'아직 겪지 않았을':'겪은 적 있을'} 때`;
      { const k0=nkey(m[1].replace(/\?$/,'')), V0=vals[0];
        const JOBS={meek:'Avery 앞에서 소심한(meek) 말투 쓰기', dungeon:'지하 감옥 보기', display:'진열실 먼지 털기', knees:'무릎 꿇기', garden:'정원 손질', bathroom:'욕실 청소', hairstyle:'단정한(neat) 머리 하기', pool:'수영장 청소', maid:'maid 옷 입고 맞이하기', kitchen:'부엌 청소', hairlength:'머리 다듬기', dining:'식당 청소', formal:'정장 입고 맞이하기', bedroom:'침실 청소', bow:'인사(bow·curtsy)로 맞이하기', lounge:'라운지 청소'};
        if(k0==='avery_mansion.jobs') return `Avery가 ${vals.map(v=>'「'+(JOBS[v]||v)+'」').join(', ')} 규칙을 ${neg?'아직 정하지 않았을':'정한 뒤'} 때`.replace('정한 뒤 때','정한 뒤');
        if(k0==='park_run_seen_by') return `${vals.map(cap).join(', ')}${josa(cap(vals[vals.length-1]))} 공원에서 알몸으로 달리는 PC를 ${neg?'아직 본 적 없을':'본 적 있을'} 때`;
        if(k0==='prison.active_punishments') return `지금 감옥 벌로 ${vals.map(v=>'「'+v+'」').join(', ')}${josa(V0,'을','를')} ${neg?'받고 있지 않을':'받고 있을'} 때`;
        if(k0==='hacker_tasks') return `해커 장치를 ${vals.map(cap).join(', ')} 컴퓨터에 ${neg?'아직 연결하지 않았을':'이미 연결했을'} 때`;
        if(k0==='NPCList.0.traits'){ const TR={sociable:'사교적(sociable)', brooding:'음울함(brooding)', calm:'차분함', cruel:'잔인함'}; return `상대의 성격이 ${vals.map(v=>TR[v]||v).join(', ')}${neg?'이 아닐':'일'} 때`; }
        if(k0==='parasite_procedure'){ const PP={all:'전부', clit:'클리토리스', penis:'음경', nipples:'젖꼭지', tummy:'배', bottom:'엉덩이', breasts:'가슴'}; return `병원에서 기생체 제거로 「${vals.map(v=>PP[v]||v).join(', ')}」${josa(PP[V0]||V0,'을','를')} ${neg?'고르지 않았을':'골랐을'} 때`; }
        if(k0==='kylar_altar_research'){ const KA={library:'도서관에서 제단 자료를 찾은', pages:'사원에서 사라진 책장을 찾은', temple:'사원에서 제단 조사를 한', tape:'Kylar에게 비디오테이프를 틀어 달라고 한'}; return vals.map(v=>`${neg?'아직 ':''}${KA[v]||v} ${neg?'적 없을':'적 있을'} 때`).join(', '); }
        if(k0==='kylarStatus'){ const KS={Love:'Kylar의 Love가 50 이상', Lust:'Kylar의 Lust가 60 이상', MaxRage:'Kylar의 Jealousy가 90 이상', Rage:'Kylar의 Jealousy가 60 이상', Sus:'Kylar의 Jealousy가 30~59', Calm:'Kylar의 Jealousy가 30 미만'}; const NS={Love:'Kylar의 Love가 50 미만', Lust:'Kylar의 Lust가 60 미만', MaxRage:'Kylar의 Jealousy가 90 미만', Rage:'Kylar의 Jealousy가 60 미만', Sus:'Kylar의 Jealousy가 30~59가 아닐', Calm:'Kylar의 Jealousy가 30 이상'}; return (neg?NS:KS)[V0] ? `${(neg?NS:KS)[V0]}${/아닐$/.test((neg?NS:KS)[V0])?'':'일'} 때` : null; }
        if(k0==='sydneyStatus'){ const SS={pure:'Sydney의 Purity가 50 이상', corrupt:'Sydney가 타락한 쪽(Corruption 10 이상)', pureLust:'Sydney의 Purity 50 이상, Lust 60 이상', corruptLust:'Sydney의 Corruption 10 이상, Lust 20 이상', neutral:'Sydney가 순수하지도 타락하지도 않은', neutralLust:'Sydney의 Lust가 40 이상'}; const t=SS[V0]; if(t) return neg?`${t}이 아닐 때`.replace('않은이','않은 상태가'):`${t}일 때`.replace('않은일','않은 상태일'); }
        if(k0==='remySeen' && V0==='livestock') return neg?'Remy 농장에서 가축으로 지낸 적 없을 때':'Remy 농장에서 가축으로 지낸 적 있을 때';
        if(k0==='robinSeen' && V0==='avery_skyscraper_rescue') return neg?'Robin이 고층 건물에서 PC를 구하러 온 적 없을 때':'Robin이 고층 건물에서 PC를 구하러 온 적 있을 때';
      }
      if(/^\$avery_party\.speech_(guest|avery)$/.test(strip(m[1]))){ const who2=/guest/.test(m[1])?'손님':'Avery'; const ts=vals.map(v=>((window.COND_PARTY||{})[v]||[v])[0]); return `파티에서 ${who2}에게 ${ts.map(t=>'「'+t+'」').join(', ')}${josa(ts[ts.length-1],'을','를')} ${neg?'아직 고르지 않았을':'고른 적 있을'} 때`; }
      if(/^\$worn\.\w+\.type$/.test(strip(m[1]))){ const part=strip(m[1]).match(/^\$worn\.(\w+)\./)[1], pk=WORN[part]||part; if(vs==='naked') return `${pk}${josa(pk,'을','를')} ${neg?WVERB(part)+' 있을':'안 '+WVERB(part).replace(/고$/,'은')} 때`.replace('안 입은','안 입었을').replace('안 쓴','안 썼을').replace('안 찬','안 찼을').replace('안 낀','안 꼈을').replace('안 신은','안 신었을').replace('안 든','안 들었을').replace(/ 때 때$/,' 때'); const tk=vals.map(v=>WTYPE[v]||v).join('·'); return `${pk}${josa(pk)} ${tk} 종류${neg?'가 아닐':'일'} 때`; }
      if(sj.k==='code'||sj.k==='flag') MISS(m[1],'includes'); return `${sj.t}에 ${vs}${josa(vs)} ${neg?'없을':'있을'} 때`; } }
  if((m=a.match(/^between\(Time\.hour,\s*(\d+),\s*(\d+)\)$/))) return neg ? `${hourK(+m[1])}~${hourK(+m[2])}대가 아닐 때` : {hour:{op:'≥',h:+m[1]}, hour2:{op:'≤',h:+m[2]}};
  if((m=a.match(/^between\((.+),\s*(-?\d+),\s*(-?\d+)\)$/)) && !/^Time\.minute$/.test(m[1].trim())){ const sj=subj(m[1]); return `${sj.t} ${m[2]}~${m[3]}${neg?'이 아닐':'일'} 때`; }
  if((m=a.match(/^between\(Time\.minute,\s*(\d+),\s*(\d+)\)$/))) return neg?`${m[1]}~${m[2]}분이 아닐 때`:{minr:[+m[1],+m[2]]};
  if((m=a.match(/^dangerEvent\(([\d.]+)\)$/))) return neg?'위험한 일이 안 생겼을 때':`위험한 일이 생겼을 때(${Math.round(+m[1]*100)}% 기준)`;
  if(/^Time\.isBloodMoon\(\)$/.test(a)) return neg?'핏빛 달이 뜨지 않은 밤':'핏빛 달이 뜬 밤';
  if(/^Time\.schoolDay$/.test(a)) return neg?'학교 안 가는 날':'학교 가는 날';
  if(/^Time\.isWeekEnd\(\)$/.test(a)) return neg?'평일':'주말';
  if(/^Weather\.isSnow$/.test(a)) return neg?'눈이 오지 않을 때':'눈이 올 때';
  if((m=a.match(/^Time\.betweenHours\((\d+),\s*(\d+)\)$/))) return `${hourK(m[1])}~${hourK(m[2])}${neg?'이 아닐':''} 때`;
  if((m=a.match(/^hasSexStat\(["'](\w+)["'],\s*(\d+)\)$/))) return `${SEXSTAT[m[1]]||m[1]} ${m[2]}단계 ${neg?'미만':'이상'}일 때`;
  if((m=a.match(/^isLoveInterest\(["']([\w ]+)["']\)$/))) return `${m[1]}${josa(m[1])} 연인${neg?'이 아닐':'일'} 때`;
  for(const [op,sym] of OPS){ const i=a.indexOf(op); if(i>0){ const r=cmp(a.slice(0,i), sym, a.slice(i+op.length), neg); if(r) return r; break; } }
  if(/^true$/.test(a)) return neg?'절대 아님':'항상';
  if(/^false$/.test(a)) return neg?'항상':'절대 아님';
  { const vb=varBare(a, neg); if(vb) return vb; }
  const s=subj(a);
  if(s.k==='flag'||s.k==='per'){ const v=s.k==='per'?(s.per+'.'+s.v):s.v; const ff=flagF(v,'=','1',neg); if(ff) return ff; const fk=flagK(v,'1',neg); if(fk) return fk; const ps=scenes(v,'1')||scenes(v,'true'); if(ps) return why(ps, neg); }
  if(s.k==='var'&&/중$|있음$|함$/.test(s.t)) return neg?`${s.t.replace(/있음$/,'없음')}일 때`.replace('없음일','없을').replace('중일 때','이 아닐 때'):`${s.t.replace(/있음$/,'있을').replace(/중$/,'중일').replace(/함$/,'할')} 때`;
  if(s.k==='code'||s.k==='flag'||s.k==='per'||(s.k==='npc'&&/의 [a-z]\w*$/.test(s.t))) MISS(a,'atom'); return neg ? `${s.t} 아닐 때` : `${s.t}일 때`; }
function hourMerge(items){ // [{hour:{op,h}}, {min:…}, 문자열…] → 시간 범위로 합침
  const ms=items.filter(x=>x&&(x.min||x.minr)); items=items.filter(x=>!(x&&(x.min||x.minr)));
  let mt=''; ms.forEach(x=>{ if(x.minr) mt=`${x.minr[0]}~${x.minr[1]}분`; else { const {op,m}=x.min; mt = op==='≥'?`${m}분 이후`:op==='>'?`${m+1}분 이후`:op==='≤'?`${m}분까지`:op==='<'?`${m}분 전`:`${m}분`; } });
  const hs=items.filter(x=>x&&x.hour).flatMap(x=>[x.hour,x.hour2].filter(Boolean)), rest=items.filter(x=>!(x&&x.hour));
  if(!hs.length) return mt ? [`매시 ${mt}일 때`].concat(rest) : items;
  if(mt){ const h=hs[0]; const base=h.op==='='?hourK(h.h):(h.op==='≥'?hourK(h.h):h.op==='>'?hourK(h.h+1):null);
    if(base && hs.length===1){ const t = h.op==='=' ? `${base} ${mt}` : `${base} ${mt.replace(/ 이후$/,'')} 이후`; return [t+'일 때'].concat(rest); } }
  let lo=null, hi=null; hs.forEach(({op,h})=>{ if(op==='≥') lo=h; else if(op==='>') lo=h+1; else if(op==='≤') hi=h; else if(op==='<') hi=h-1; else if(op==='='){ lo=h; hi=h; } });
  const hk2 = (a,b) => { const A=hourK(a), B=hourK(b), pa=A.split(' ')[0], pb=B.split(' ')[0]; return pa===pb ? `${A}~${B.split(' ')[1]}` : `${A}~${B}`; };
  let t; if(lo!=null&&hi!=null) t = lo===hi ? `${hourK(lo)}대` : `${hk2(lo,hi)}대`; else if(lo!=null) t=`${hourK(lo)} 이후`; else if(hi!=null) t=`${hourK(hi+1)} 전`; else return rest;
  return [t+' (시간)'].map(x=>x.replace(' (시간)',' 일 때').replace('대 일 때','대일 때').replace('이후 일 때','이후일 때').replace('전 일 때','전일 때')).concat(rest); }
function cond(e){ e=String(e||'').trim().replace(/\)(or|and)\(/g,') $1 (').replace(/(\s)(or|and)\(/g,'$1$2 ('); if(!e) return ''; const parts=splitTop(e,[' and ',' or ','&&','||']);
  if(parts.length===1){ const a=atom(e); return typeof a==='string'?a:hourMerge([a])[0]; }
  // 'and'로만 이어진 덩어리끼리 시간을 합침
  const groups=[[]], seps=[]; parts.forEach(([t,sp])=>{ groups[groups.length-1].push(atom(t)); if(sp===' or '||sp==='||'){ groups.push([]); seps.push(' 또는 '); } });
  return groups.map(g=>{ let h=hourMerge(g).filter(Boolean); if(h.length>1) h=h.filter(x=>x!=='항상'); return h.join(', '); }).join(' 또는 ').replace(/\s+/g,' '); }
const CACHE = new Map();
window.condK = code => { code=String(code||''); { const ov=window.condOvr&&window.condOvr(code.trim()); if(ov) return ov; } /* 콘솔 TERMS 탭에서 고친 풀이가 먼저 */ return window.condK0(code); };
window.condK0 = code => { code=String(code||''); { const al=window.COND_ALIAS, k=code.trim(); if(al && al[k]) code=al[k]; } /* 게임에서 변수 이름만 바뀐 조건은 옛 조건의 풀이를 씀 (cond-alias.js, 업데이트 도구가 만듦) */ if(CACHE.has(code)) return CACHE.get(code); const code0=code; code=code.replace(/\/\*[\s\S]*?\*\//g,' ').trim(); let r; try { r=cond(code); } catch(e){ r=code; } CACHE.set(code0,r); return r; };
/* 글 안의 ⟦코드⟧를 풀어 씀 (보여 줄 때만) */
const unesc = c => c.replace(/&quot;/g,'"').replace(/&#0?39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const escH = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const PS = () => window.PASSAGE_SCRIPT || {};
window.sceneLinks = h => String(h||'').replace(/「([^」]+)」(?=에서| 등| 장면|\s*·| 외)/g, (m0,n)=>{ const t=PS()[n.replace(/&amp;/g,'&').replace(/&#0?39;/g,"'")]; return t ? `<button type="button" class="lk scn" data-gott="${escH(t)}">「${n}」</button>` : m0; });
/* 큰 사전(cond-dict.js·cond-vars.js)은 스크립트·Q&A·글쓰기 화면을 처음 열 때만 받음 (첫 화면 가볍게) */
const VER = (document.currentScript?.src.match(/\?v=[^&]+/)||[''])[0];
let LOADING = null;
window.condLoad = () => LOADING || (LOADING = Promise.all(['cond-dict.js','cond-vars.js','cond-alias.js'].map(f => new Promise(ok => {
  const el=document.createElement('script'); el.src=f+VER; el.onload=ok; el.onerror=()=>{ console.warn('load fail', f); ok(); }; document.head.appendChild(el); })))
  .then(()=>CACHE.clear()));
window.condFill = (s, html) => { const f = c => { const k=window.condK(html?unesc(c):c); return html?escH(k):k; };
  return String(s||'').replace(/⟨⟦([^⟧]*)⟧⟩/g,(m0,c)=>'⟨'+f(c)+'⟩').replace(/⟦([^⟧]*)⟧/g,(m0,c)=>'['+f(c)+']'); };
})();
