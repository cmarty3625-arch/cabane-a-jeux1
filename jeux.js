// Jeux supplémentaires de La Cabane à jeux.
// Chaque jeu : init(), move(état, joueur, coup) -> bool, view(état, joueur), draw(vue, partie) -> HTML.
// data-m = coup envoyé ; data-l = choix local (pièce sélectionnée...) géré par tap().
const range=n=>[...Array(n).keys()],die=()=>rnd(6)+1;
const meI=()=>S.room.me,myTurn=g=>g.over===null&&g.turn===meI();
const P=['#c8402f','#14736f'],TX='\uFE0E';
const lineOf=(b,w,h,m,n)=>{const r=m/w|0,c=m%w;for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const l=[m];for(const k of[1,-1])for(let i=1;i<n;i++){const y=r+dr*i*k,x=c+dc*i*k;if(y<0||y>=h||x<0||x>=w||b[y*w+x]!==b[m])break;l.push(y*w+x)}if(l.length>=n)return l}return null};
const pips=n=>{const on={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n]||[];return on.map(i=>`<circle cx="${14+i%3*16}" cy="${14+(i/3|0)*16}" r="5" fill="#2b2a3f"/>`).join('')};
const dieSvg=(n,x='')=>`<svg class="die ${x}" viewBox="0 0 60 60" role="img" aria-label="Dé ${n||'vide'}"><rect x="2" y="2" width="56" height="56" rx="12" fill="#fff" stroke="#2b2a3f" stroke-width="3"/>${n?pips(n):''}</svg>`;
const btn=(m,t,alt='')=>`<button class="btn ${alt}" data-m="${m}">${t}</button>`;
const numForm=(t,b)=>`<form id="fg"><div class="row"><input id="gn" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="${t}" placeholder="${t}"><button class="btn">${b}</button></div></form>`;

/* ---------- Dames ---------- */
const DIAG=[[-1,-1],[-1,1],[1,-1],[1,1]],inB=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
function dCaps(b,i){const out=[],v=b[i],p=v%2,r=i>>3,c=i&7;
 for(const[dr,dc]of DIAG){let y=r+dr,x=c+dc;
  if(v>1)while(inB(y,x)&&b[y*8+x]===null){y+=dr;x+=dc}
  if(!inB(y,x)||b[y*8+x]===null||b[y*8+x]%2===p)continue;
  const t=y*8+x;y+=dr;x+=dc;
  while(inB(y,x)&&b[y*8+x]===null){out.push([i,y*8+x,t]);if(v<2)break;y+=dr;x+=dc}}
 return out}
function dMoves(s,p){const own=range(64).filter(i=>s.b[i]!==null&&s.b[i]%2===p);
 if(s.chain!==null)return dCaps(s.b,s.chain);
 const caps=own.flatMap(i=>dCaps(s.b,i));if(caps.length)return caps;
 return own.flatMap(i=>{const o=[],r=i>>3,c=i&7,v=s.b[i];for(const[dr,dc]of DIAG){if(v<2&&dr!==(p?1:-1))continue;
  let y=r+dr,x=c+dc;while(inB(y,x)&&s.b[y*8+x]===null){o.push([i,y*8+x]);if(v<2)break;y+=dr;x+=dc}}return o})}

/* ---------- Échecs : majuscules = joueur 0 (en bas), minuscules = joueur 1 ---------- */
const own=(x,p)=>x!==null&&(x===x.toUpperCase())===(p===0);
const KN=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],ORT=[[0,1],[1,0],[0,-1],[-1,0]];
function hitBy(b,sq,p){const r=sq>>3,c=sq&7,at=(y,x)=>inB(y,x)?b[y*8+x]:null,is=(x,t)=>own(x,p)&&t.includes(x.toUpperCase());
 const pr=p===0?r+1:r-1;if([c-1,c+1].some(x=>is(at(pr,x),'P')))return true;
 if(KN.some(([a,d])=>is(at(r+a,c+d),'N')))return true;
 for(const[set,t]of[[ORT,'RQ'],[DIAG,'BQ']])for(const[a,d]of set){let y=r+a,x=c+d,n=1;while(inB(y,x)){const q=b[y*8+x];if(q!==null){if(is(q,t)||(n===1&&is(q,'K')))return true;break}y+=a;x+=d;n++}}
 return false}
const kingAt=(b,p)=>b.indexOf(p?'k':'K');
function cPlay(s,f,t){const b=s.b.slice(),x=b[f],u=x.toUpperCase(),p=own(x,0)?0:1;let ep=null,cast=s.cast.filter(q=>![f,t].includes(q.r)&&q.k!==f),take=b[t]!==null;
 b[t]=x;b[f]=null;
 if(u==='P'){if(t===s.ep){b[t+(p?-8:8)]=null;take=true}if(Math.abs(t-f)===16)ep=(t+f)/2;if(t<8||t>55)b[t]=p?'q':'Q'}
 if(u==='K'&&Math.abs(t-f)===2){const k=t>f;b[k?t-1:t+1]=b[k?t+1:t-2];b[k?t+1:t-2]=null}
 return{b,ep,cast,half:take||u==='P'?0:s.half+1}}
function cMoves(s,p){const b=s.b,o=[];
 for(let i=0;i<64;i++){const v=b[i];if(!own(v,p))continue;const u=v.toUpperCase(),r=i>>3,c=i&7;
  const go=(y,x)=>{if(!inB(y,x)||own(b[y*8+x],p))return false;o.push([i,y*8+x]);return b[y*8+x]===null};
  if(u==='P'){const d=p?1:-1;if(inB(r+d,c)&&b[i+8*d]===null){go(r+d,c);if(r===(p?1:6)&&b[i+16*d]===null)go(r+2*d,c)}
   for(const x of[c-1,c+1])if(inB(r+d,x)){const t=(r+d)*8+x;if(own(b[t],1-p)||t===s.ep)o.push([i,t])}}
  else if(u==='N')KN.forEach(([a,d])=>go(r+a,c+d));
  else if(u==='K'){[...ORT,...DIAG].forEach(([a,d])=>go(r+a,c+d));
   if(!hitBy(b,i,1-p))for(const q of s.cast)if(q.k===i){const d=q.r>i?1:-1;let ok=true;for(let x=i+d;x!==q.r;x+=d)if(b[x]!==null)ok=false;
    if(ok&&!hitBy(b,i+d,1-p))o.push([i,i+2*d])}}
  else for(const[a,d]of u==='R'?ORT:u==='B'?DIAG:[...ORT,...DIAG]){let y=r+a,x=c+d;while(go(y,x)){y+=a;x+=d}}}
 return o.filter(([f,t])=>{const n=cPlay(s,f,t);return!hitBy(n.b,kingAt(n.b,p),1-p)})}
const GLY={K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞',P:'♟'},NOMP={K:'roi',Q:'dame',R:'tour',B:'fou',N:'cavalier',P:'pion'};

// Plateau 8x8 où l'on choisit une pièce puis sa destination ; retourné pour le joueur 1
function pieceBoard(v,g,cell,name){const sel=loc.sel??v.chain??null,ok=myTurn(g),from=new Set(v.moves.map(m=>m[0]));
 const idx=range(64).map(i=>meI()?63-i:i);
 return`<div class="grid board8">${idx.map(i=>{const to=ok&&sel!==null&&v.moves.some(m=>m[0]===sel&&m[1]===i),can=ok&&from.has(i);
  return`<button data-f="${i}" ${to?`data-m="${sel}-${i}"`:can?`data-l="${i}"`:''} aria-label="${'abcdefgh'[i&7]}${8-(i>>3)} ${name(v.b[i])}${to?', jouable':''}" class="${((i>>3)+i&1)?'dk':''} ${i===sel?'sel':''} ${v.last?.includes(i)?'was':''} ${to?'to':''} ${can&&sel===null?'can':''}">${cell(v.b[i])}</button>`}).join('')}</div>`}
const tapSel=(l,d)=>{l.sel=l.sel===+d?undefined:+d};

/* ---------- Cartes ---------- */
const SU=['♠','♥','♦','♣'],RK=['A','2','3','4','5','6','7','8','9','10','V','D','R'],SN=['pique','cœur','carreau','trèfle'];
const card=(c,at='',x='')=>`<button class="card ${[13,26].includes(c-c%13)?'red':''} ${x}" ${at} aria-label="${RK[c%13]} de ${SN[c/13|0]}"><b>${RK[c%13]}</b><span>${SU[c/13|0]+TX}</span></button>`;
const hOk=(s,c)=>c%13===7||(c/13|0)===s.suit||c%13===s.top%13;
function hDraw(s,p,n){for(;n-->0;){if(!s.deck.length){s.deck=shuffle(s.pile);s.pile=[]}if(!s.deck.length)return false;s.h[p].push(s.deck.pop())}return true}

/* ---------- Dominos ---------- */
const DOM=range(7).flatMap(a=>range(a+1).map(b=>[a,b]));
const dEnds=s=>s.line.length?[s.line[0][0],s.line.at(-1)[1]]:null;
const dSides=(e,t)=>!e?['d']:[...(DOM[t].includes(e[0])?['g']:[]),...(DOM[t].includes(e[1])?['d']:[])];
const half=n=>`<svg viewBox="4 4 52 52" aria-hidden="true">${pips(n).replaceAll('r="5"','r="5.5"')}</svg>`;

/* ---------- Yams ---------- */
const YN=['As','Deux','Trois','Quatre','Cinq','Six','Brelan','Carré','Full','Petite suite','Grande suite','Yams','Chance'];
function yScore(d,k){const n=range(7).map(v=>d.filter(x=>x===v).length),sum=d.reduce((a,b)=>a+b,0),mx=Math.max(...n),run=l=>range(7-l).some(a=>range(l).every(i=>n[a+1+i]));
 if(k<6)return n[k+1]*(k+1);
 return[mx>2?sum:0,mx>3?sum:0,(n.includes(3)&&n.includes(2))||mx===5?25:0,run(4)?30:0,run(5)?40:0,mx===5?50:0,sum][k-6]}
const yTot=c=>{const up=c.slice(0,6).reduce((a,b)=>a+(b||0),0);return c.reduce((a,b)=>a+(b||0),0)+(up>=63?35:0)};

const MOTS='MAISON JARDIN SOLEIL CHOCOLAT VELO ELEPHANT PAPILLON MONTAGNE OCEAN PIRATE CHATEAU DRAGON BANANE FRAISE TORTUE GIRAFE CROCODILE DAUPHIN PINGOUIN FUSEE PLANETE ETOILE ORAGE NUAGE PARAPLUIE BALLON TROMPETTE GUITARE TAMBOUR PISCINE VACANCES CAMPING TENTE RIVIERE FORET CHAMPIGNON HERISSON ECUREUIL RENARD GRENOUILLE LIBELLULE COCCINELLE ABEILLE MIEL CONFITURE CREPE GATEAU BISCUIT FROMAGE TOMATE CAROTTE CITROUILLE PASTEQUE ANANAS CERISE ECOLE CARTABLE CRAYON CAHIER LIVRE HISTOIRE SORCIERE FANTOME CHEVALIER PRINCESSE TRESOR BOUSSOLE BATEAU TRAIN AVION TRACTEUR CAMION PONT TUNNEL MOUTON CHEVRE COCHON CANARD LAPIN HAMSTER PERROQUET KANGOUROU ZEBRE PANDA BALEINE REQUIN PIEUVRE ETE HIVER PRINTEMPS AUTOMNE NEIGE LUGE'.split(' ').filter(m=>m.length>4);
const COL=['#c8402f','#2f5d8a','#f2b632','#3d8a4e','#8d4b9e','#e88a4a'];
const peg=c=>`<i class="peg" style="background:${COL[c]}">${c+1}</i>`;
const LAD={3:20,7:25,15:34,22:42,31:50,40:57},SLI={18:5,28:11,38:17,47:30,55:37,62:43};
const HX=7,hN=(i)=>{const r=i/HX|0,c=i%HX;return[[r,c-1],[r,c+1],[r-1,c],[r+1,c],[r-1,c+1],[r+1,c-1]].filter(([y,x])=>y>=0&&y<HX&&x>=0&&x<HX).map(([y,x])=>y*HX+x)};
const around=(i,w)=>{const r=i/w|0,c=i%w;return range(9).map(k=>[r+(k/3|0)-1,c+k%3-1]).filter(([y,x],k)=>k!==4&&y>=0&&y<w&&x>=0&&x<w).map(([y,x])=>y*w+x)};
const iceMoves=(s,p)=>around(s.pos[p],7).filter(i=>!s.trou.includes(i)&&!s.pos.includes(i));
const aLegal=(s,p)=>{const o=p*6,l=range(6).map(i=>o+i).filter(i=>s.b[i]);if(s.b.slice(6-o,12-o).some(x=>x))return l;return l.filter(i=>s.b[i]>=6-(i-o))};
const newSum=()=>{const k=rnd(3),a=rnd(k<2?40:8)+2,b=rnd(k<2?40:8)+2;return k===0?[`${a} + ${b}`,a+b]:k===1?[`${Math.max(a,b)} − ${Math.min(a,b)}`,Math.abs(a-b)]:[`${a} × ${b}`,a*b]};

const PLUS={
echecs:{cat:0,nom:'Échecs',desc:'Mets le roi adverse échec et mat.',ico:'<path d="M15 42h22v-5H15zM18 35h16l-3-14h-10zM24 10h4v4h4v4h-4v3h-4v-3h-4v-4h4z" fill="#2b2a3f"/>',
 regle:'Touche une pièce, puis la case où elle va. Le roi ne peut jamais rester en prise. Un pion arrivé au bout devient une dame. Le roque et la prise en passant sont possibles.',
 init:()=>({b:[...'rnbqkbnrpppppppp'].concat(Array(32).fill(null),[...'PPPPPPPPRNBQKBNR']),ep:null,half:0,cast:[{k:60,r:63},{k:60,r:56},{k:4,r:7},{k:4,r:0}],last:null,seen:{}}),
 move(s,p,m){const k=String(m).split('-').map(Number);if(!cMoves(s,p).some(x=>x[0]===k[0]&&x[1]===k[1]))return false;
  Object.assign(s,cPlay(s,...k));s.last=k;s.turn=1-p;if(!s.half)s.seen={};
  const key=s.b.map(x=>x||'.').join('')+s.turn+s.ep+s.cast.map(q=>q.r);s.seen[key]=(s.seen[key]||0)+1;
  const left=s.b.filter(x=>x!==null&&!'kK'.includes(x)),chk=hitBy(s.b,kingAt(s.b,1-p),p);
  if(!cMoves(s,1-p).length)s.over=chk?p:'nul';
  else if(s.half>=100||s.seen[key]>2||!left.length||(left.length===1&&'bBnN'.includes(left[0])))s.over='nul';
  return true},
 view(s,p){const chk=s.over===null&&hitBy(s.b,kingAt(s.b,s.turn),1-s.turn);return{b:s.b,last:s.last,moves:s.turn===p&&s.over===null?cMoves(s,p):[],msg:chk?(s.turn===p?'Échec ! Protège ton roi':'Échec au roi adverse'):null}},
 tap:tapSel,draw:(v,g)=>pieceBoard(v,g,x=>x?`<span class="pc" style="color:${P[own(x,0)?0:1]}">${GLY[x.toUpperCase()]+TX}</span>`:'',x=>x?NOMP[x.toUpperCase()]+(own(x,0)?' rouge':' vert'):'vide')},

dames:{cat:0,nom:'Dames',desc:'Capture tous les pions adverses.',ico:'<circle cx="20" cy="31" r="11" fill="#c8402f"/><circle cx="33" cy="21" r="11" fill="#14736f"/><circle cx="33" cy="21" r="5" fill="#f2b632"/>',
 regle:'Les pions avancent en diagonale et prennent en sautant, même en arrière. Prendre est obligatoire, et on continue tant qu’on peut. Arrivé au bout, un pion devient une dame et se déplace aussi loin qu’elle veut.',
 init:()=>({b:range(64).map(i=>((i>>3)+i&1)?(i<24?1:i>39?0:null):null),chain:null,last:null,calm:0}),
 move(s,p,m){const k=String(m).split('-').map(Number),x=dMoves(s,p).find(q=>q[0]===k[0]&&q[1]===k[1]);if(!x)return false;
  const v=s.b[x[0]];s.b[x[1]]=v;s.b[x[0]]=null;s.last=[x[0],x[1]];s.chain=null;s.calm=x.length>2||v<2?0:s.calm+1;
  if(x.length>2){s.b[x[2]]=null;if(dCaps(s.b,x[1]).length){s.chain=x[1];return true}}
  if(v<2&&(p?x[1]>55:x[1]<8))s.b[x[1]]=v+2;
  s.turn=1-p;if(!dMoves(s,1-p).length)s.over=p;else if(s.calm>=40)s.over='nul';return true},
 view:(s,p)=>({b:s.b,chain:s.chain,last:s.last,moves:s.turn===p&&s.over===null?dMoves(s,p).map(m=>m.slice(0,2)):[],msg:s.chain!==null&&s.turn===p?'Continue la prise !':null}),
 tap:tapSel,draw:(v,g)=>pieceBoard(v,g,x=>x===null?'':`<i class="pn" style="background:${P[x%2]}">${x>1?'★'+TX:''}</i>`,x=>x===null?'vide':(x>1?'dame ':'pion ')+(x%2?'vert':'rouge'))},

cinq:{cat:0,nom:'Cinq en ligne',desc:'Aligne cinq pions sur un grand plateau.',ico:range(5).map(i=>`<circle cx="${10+i*8}" cy="${42-i*8}" r="4.5" fill="#c8402f"/>`).join(''),
 regle:'Chacun pose un pion à son tour. Le premier à en aligner cinq, dans n’importe quel sens, gagne.',
 init:()=>({b:Array(100).fill(null),last:null,win:[]}),
 move(s,p,m){if(!isCell(m,100)||s.b[m]!==null)return false;s.b[m]=p;s.last=m;const l=lineOf(s.b,10,10,m,5);if(l){s.win=l;s.over=p}else if(s.b.every(x=>x!==null))s.over='nul';s.turn=1-p;return true},
 view:s=>({b:s.b,last:s.last,win:s.win}),
 draw:(v,g)=>`<div class="grid sq" style="grid-template-columns:repeat(10,1fr);gap:2px">${v.b.map((c,i)=>`<button data-f="${i}" ${c===null&&myTurn(g)?`data-m="${i}"`:''} aria-label="Case ${i+1}"><i class="${c===null?'':'c'+c} ${v.win.includes(i)?'win':i===v.last?'lastc':''}"></i></button>`).join('')}</div>`},

hexa:{cat:0,nom:'La traversée',desc:'Relie tes deux bords avant l’autre.',ico:'<path d="M26 8l9 5v10l-9 5-9-5V13z" fill="#c8402f"/><path d="M26 26l9 5v10l-9 5-9-5V31z" fill="#14736f"/>',
 regle:'Rouge relie le haut et le bas, Vert relie la gauche et la droite. Chacun colorie une case à son tour. Il n’y a jamais d’égalité !',
 init:()=>({b:Array(HX*HX).fill(null),last:null}),
 move(s,p,m){if(!isCell(m,HX*HX)||s.b[m]!==null)return false;s.b[m]=p;s.last=m;
  const q=range(HX).map(i=>p?i*HX:i).filter(i=>s.b[i]===p),seen=new Set(q);while(q.length){const i=q.pop();if((p?i%HX:i/HX|0)===HX-1)s.over=p;for(const j of hN(i))if(s.b[j]===p&&!seen.has(j)){seen.add(j);q.push(j)}}
  s.turn=1-p;return true},
 view:(s,p)=>({b:s.b,last:s.last,sub:p?'Tu relies la gauche et la droite':'Tu relies le haut et le bas'}),
 draw(v,g){const R=20,w=R*1.732,X=i=>34+(i%HX)*w+(i/HX|0)*w/2,Y=i=>34+(i/HX|0)*R*1.5,poly=(x,y,r)=>range(6).map(k=>[x+r*Math.sin(k*Math.PI/3),y-r*Math.cos(k*Math.PI/3)].map(n=>n.toFixed(1)).join()).join(' ');
  const a=X(0)-w/2,z=X(HX-1)+w/2,sh=(HX-1)*w/2,y0=8,y1=Y(HX*HX-1)+26;
  return`<svg class="pad" viewBox="0 0 ${(z+sh+16).toFixed()} ${(y1+8).toFixed()}"><g stroke-width="9" stroke-linecap="round"><path d="M${a} ${y0}H${z}M${a+sh} ${y1}H${z+sh}" stroke="${P[0]}"/><path d="M${a-8} ${y0+18}L${a+sh-10} ${y1-16}M${z+10} ${y0+16}L${z+sh+8} ${y1-18}" stroke="${P[1]}"/></g>${v.b.map((c,i)=>`<polygon points="${poly(X(i),Y(i),R-1)}" fill="${c===null?'#f3ead7':P[c]}" stroke="${i===v.last?'#f2b632':'#b9a67f'}" stroke-width="${i===v.last?4:1.5}" ${c===null&&myTurn(g)?`data-m="${i}"`:''}/>`).join('')}</svg>`}},

geant:{cat:0,nom:'Morpion géant',desc:'Neuf morpions en un seul.',ico:'<path d="M19 8v36M33 8v36M8 19h36M8 33h36" stroke="#2b2a3f" stroke-width="4"/><circle cx="26" cy="26" r="4" fill="#c8402f"/>',
 regle:'Gagne trois petites grilles alignées. La case que tu joues envoie ton adversaire dans la grille située au même endroit. Si cette grille est finie, il joue où il veut.',
 init:()=>({b:Array(81).fill(null),w:Array(9).fill(null),next:null,last:null}),
 ok:(s,m)=>isCell(m,81)&&s.b[m]===null&&s.w[m/9|0]===null&&(s.next===null||s.next===(m/9|0)),
 move(s,p,m){if(!this.ok(s,m))return false;const k=m/9|0,c=m%9;s.b[m]=p;s.last=m;const sub=s.b.slice(k*9,k*9+9);
  if(lineOf(sub,3,3,c,3))s.w[k]=p;else if(sub.every(x=>x!==null))s.w[k]='x';
  if(s.w[k]===p&&lineOf(s.w,3,3,k,3))s.over=p;else if(s.w.every(x=>x!==null))s.over='nul';
  s.next=s.w[c]===null?c:null;s.turn=1-p;return true},
 view(s){return{b:s.b,w:s.w,last:s.last,ok:range(81).filter(m=>s.over===null&&this.ok(s,m))}},
 draw:(v,g)=>`<div class="grid g3">${range(9).map(k=>`<div class="mini ${v.w[k]===null?'':'f'+v.w[k]} ${v.ok.some(m=>(m/9|0)===k)?'act':''}">${range(9).map(c=>{const m=k*9+c,x=v.b[m];return`<button data-f="${m}" ${myTurn(g)&&v.ok.includes(m)?`data-m="${m}"`:''} aria-label="Grille ${k+1}, case ${c+1}"><i class="${x===null?'':'c'+x} ${m===v.last?'lastc':''}"></i></button>`}).join('')}</div>`).join('')}</div>`},

awale:{cat:0,nom:'Awalé',desc:'Sème des graines et récolte-les.',ico:'<rect x="6" y="14" width="40" height="24" rx="10" fill="#8a5a35"/>'+[15,26,37].map(x=>`<circle cx="${x}" cy="26" r="4.5" fill="#f2b632"/>`).join(''),
 regle:'Choisis un de tes trous (en bas) : ses graines sont semées une par une dans les trous suivants. Si la dernière tombe chez l’autre et y fait 2 ou 3 graines, tu les récoltes, ainsi que les trous juste avant s’ils en ont aussi 2 ou 3. Il faut 25 graines pour gagner.',
 init:()=>({b:Array(12).fill(4),pts:[0,0],calm:0,last:null}),
 move(s,p,m){if(!aLegal(s,p).includes(m))return false;let n=s.b[m],i=m;s.b[m]=0;s.last=m;while(n){i=(i+1)%12;if(i!==m){s.b[i]++;n--}}
  const b=s.b.slice();let got=0;while((i/6|0)===1-p&&(b[i]===2||b[i]===3)){got+=b[i];b[i]=0;if(i%6===0)break;i--}
  if(got&&b.slice(6-p*6,12-p*6).some(x=>x)){s.b=b;s.pts[p]+=got;s.calm=0}else s.calm++;
  s.turn=1-p;
  if(!aLegal(s,1-p).length||s.calm>60){range(12).forEach(j=>{s.pts[j/6|0]+=s.b[j];s.b[j]=0});s.over=byScore(s.pts)}
  else if(Math.max(...s.pts)>24)s.over=byScore(s.pts);
  return true},
 view:(s,p)=>({b:s.b,pts:s.pts,last:s.last,ok:s.turn===p&&s.over===null?aLegal(s,p):[]}),
 draw(v){const o=meI()*6,hole=i=>`<button data-f="${i}" ${v.ok.includes(i)?`data-m="${i}"`:''} class="hole ${v.ok.includes(i)?'can':''} ${i===v.last?'was':''}" aria-label="${v.b[i]} graines"><b>${v.b[i]}</b><span>${range(Math.min(v.b[i],12)).map(()=>'<i></i>').join('')}</span></button>`;
  return`<div class="grid holes">${range(6).map(i=>hole((o+11-i)%12)).join('')}${range(6).map(i=>hole(o+i)).join('')}</div><p class="soft mid">Tes trous sont en bas, on sème vers la droite.</p>`}},

banquise:{cat:0,nom:'Banquise',desc:'Casse la glace pour bloquer l’autre.',ico:'<path d="M6 34l10-16h20l10 16-20 10z" fill="#a9cbe3" stroke="#2f5d8a" stroke-width="3"/><circle cx="26" cy="27" r="7" fill="#c8402f"/>',
 regle:'À ton tour, avance d’une case dans n’importe quel sens, puis casse une case de glace libre. Celui qui ne peut plus bouger a perdu.',
 init:()=>({pos:[45,3],trou:[],casse:false}),
 move(s,p,m){if(!isCell(m,49))return false;
  if(!s.casse){if(!iceMoves(s,p).includes(m))return false;s.pos[p]=m;s.casse=true;return true}
  if(s.trou.includes(m)||s.pos.includes(m))return false;s.trou.push(m);s.casse=false;s.turn=1-p;
  if(!iceMoves(s,1-p).length)s.over=p;return true},
 view:(s,p)=>({pos:s.pos,trou:s.trou,casse:s.casse,ok:s.turn===p&&s.over===null&&!s.casse?iceMoves(s,p):[],msg:s.turn===p?(s.casse?'Casse une case de glace':'Déplace-toi d’une case'):null}),
 draw:(v,g)=>`<div class="grid ice">${range(49).map(i=>{const t=v.trou.includes(i),q=v.pos.indexOf(i),ok=myTurn(g)&&(v.casse?!t&&q<0:v.ok.includes(i));return`<button data-f="${i}" ${ok?`data-m="${i}"`:''} class="${t?'trou':''} ${ok&&!v.casse?'to':''}" aria-label="Case ${i+1}${t?' cassée':''}">${q<0?'':`<i class="pn" style="background:${P[q]}"></i>`}</button>`}).join('')}</div>`},

morpion:{cat:1,nom:'Morpion',desc:'Trois à la suite, tout simplement.',ico:'<path d="M12 12l12 12M24 12L12 24" stroke="#c8402f" stroke-width="5" stroke-linecap="round"/><circle cx="35" cy="35" r="7" fill="none" stroke="#14736f" stroke-width="5"/>',
 regle:'Aligne trois pions en ligne, en colonne ou en diagonale.',
 init:()=>({b:Array(9).fill(null),win:[]}),
 move(s,p,m){if(!isCell(m,9)||s.b[m]!==null)return false;s.b[m]=p;const l=lineOf(s.b,3,3,m,3);if(l){s.win=l;s.over=p}else if(s.b.every(x=>x!==null))s.over='nul';s.turn=1-p;return true},
 view:s=>({b:s.b,win:s.win}),
 draw:(v,g)=>`<div class="grid sq g3 narrow">${v.b.map((c,i)=>`<button data-f="${i}" ${c===null&&myTurn(g)?`data-m="${i}"`:''} aria-label="Case ${i+1}"><i class="${c===null?'':'c'+c} ${v.win.includes(i)?'win':''}"></i></button>`).join('')}</div>`},

allumettes:{cat:1,nom:'Allumettes',desc:'Ne prends surtout pas la dernière !',ico:[14,22,30,38].map(x=>`<path d="M${x} 42V16" stroke="#b98a55" stroke-width="4"/><circle cx="${x}" cy="13" r="4" fill="#c8402f"/>`).join(''),
 regle:'À ton tour, touche une allumette : tu la prends, avec toutes celles à sa droite sur la même ligne. Celui qui prend la toute dernière a perdu.',
 init:()=>({r:[1,3,5,7]}),
 move(s,p,m){const[r,n]=String(m).split('-').map(Number);if(!isCell(r,4)||!isCell(n,s.r[r]))return false;s.r[r]=n;s.turn=1-p;if(!s.r.some(x=>x))s.over=1-p;return true},
 view:s=>({r:s.r}),
 draw:(v,g)=>`<div class="pad all">${v.r.map((n,r)=>`<div>${range(n).map(i=>`<button ${myTurn(g)?`data-m="${r}-${i}"`:''} data-f="${r}-${i}" aria-label="Ligne ${r+1}, prendre ${n-i}"></button>`).join('')}</div>`).join('')}</div>`},

pfc:{cat:1,nom:'Pierre feuille ciseaux',desc:'Le premier à trois manches gagne.',ico:'<circle cx="17" cy="19" r="9" fill="#6a6577"/><rect x="28" y="10" width="15" height="19" rx="2" fill="#fff" stroke="#2b2a3f" stroke-width="2"/><path d="M18 42l16-10M18 32l16 10" stroke="#c8402f" stroke-width="4" stroke-linecap="round"/>',
 regle:'Choisissez en même temps. La pierre casse les ciseaux, les ciseaux coupent la feuille, la feuille enveloppe la pierre.',
 init:()=>({c:[null,null],pts:[0,0],prev:null}),free:()=>true,
 move(s,p,m){if(!isCell(m,3)||s.c[p]!==null)return false;s.c[p]=m;if(s.c[1-p]!==null){const d=(s.c[0]-s.c[1]+3)%3;if(d)s.pts[d===1?0:1]++;s.prev=s.c;s.c=[null,null];const w=s.pts.indexOf(3);if(w>=0)s.over=w}return true},
 view:(s,p)=>({placing:true,pts:s.pts,prev:s.prev,mine:s.c[p],msg:s.c[p]===null?'Fais ton choix':'En attente de l’autre…'}),
 draw(v,g){const e=['✊','✋','✌️'],n=['Pierre','Feuille','Ciseaux'],me=meI();return`${v.prev?`<div class="pad duel"><span>${e[v.prev[me]]}<small>Toi</small></span><b>${v.prev[0]===v.prev[1]?'Égalité':(v.prev[me]-v.prev[1-me]+3)%3===1?'Manche gagnée':'Manche perdue'}</b><span>${e[v.prev[1-me]]}<small>L’autre</small></span></div>`:''}${g.over===null?`<div class="grid pick">${e.map((x,i)=>`<button ${v.mine===null?`data-m="${i}"`:''} data-f="${i}" class="${v.mine===i?'sel':''}">${x}<small>${n[i]}</small></button>`).join('')}</div>`:''}`}},

cochon:{cat:2,nom:'Le 1 maudit',desc:'Lance encore, ou garde tes points ?',ico:'<rect x="11" y="11" width="30" height="30" rx="7" fill="#fff" stroke="#2b2a3f" stroke-width="3"/><circle cx="26" cy="26" r="5" fill="#c8402f"/>',
 regle:'Lance le dé autant de fois que tu veux : les points s’ajoutent à ta cagnotte. Mais si tu fais 1, tu perds la cagnotte et ton tour. Garde-la pour la mettre à l’abri. Le premier à 50 gagne.',
 init:()=>({pts:[0,0],pot:0,d:null,oups:false}),
 move(s,p,m){if(m==='lance'){s.d=die();s.oups=s.d===1;if(s.oups){s.pot=0;s.turn=1-p}else{s.pot+=s.d;if(s.pts[p]+s.pot>=50){s.pts[p]+=s.pot;s.pot=0;s.over=p}}return true}
  if(m==='garde'&&s.pot){s.pts[p]+=s.pot;s.pot=0;s.d=null;s.oups=false;s.turn=1-p;return true}return false},
 view:s=>({pts:s.pts,pot:s.pot,d:s.d,oups:s.oups}),
 draw:(v,g)=>`<div class="pad dice">${dieSvg(v.d,'big')}<p class="huge">${v.oups?'Oups, un 1 !':`Cagnotte : ${v.pot}`}</p></div>${myTurn(g)?`<div class="end">${btn('lance','Lancer le dé')}${v.pot?btn('garde',`Garder ${v.pot}`,'alt'):''}</div>`:''}`},

yams:{cat:2,nom:'Yams',desc:'Cinq dés, trois lancers, des combinaisons.',ico:'<rect x="8" y="18" width="20" height="20" rx="5" fill="#c8402f"/><rect x="25" y="12" width="20" height="20" rx="5" fill="#14736f"/><circle cx="35" cy="22" r="3" fill="#fff"/><circle cx="18" cy="28" r="3" fill="#fff"/>',
 regle:'Lance les dés jusqu’à trois fois. Touche un dé pour le garder entre deux lancers. Choisis ensuite une ligne à remplir : chaque ligne ne sert qu’une fois. Bonus de 35 points si le total des six premières lignes atteint 63.',
 init:()=>({d:[0,0,0,0,0],k:Array(5).fill(false),left:3,c:[Array(13).fill(null),Array(13).fill(null)]}),
 move(s,p,m){m=String(m);const n=+m.slice(1);
  if(m==='lance'){if(!s.left||s.k.every(x=>x))return false;s.d=s.d.map((x,i)=>s.k[i]?x:die());s.left--;return true}
  if(s.left===3)return false;
  if(m[0]==='k'&&isCell(n,5)&&s.left){s.k[n]=!s.k[n];return true}
  if(m[0]!=='s'||!isCell(n,13)||s.c[p][n]!==null)return false;
  s.c[p][n]=yScore(s.d,n);s.d=[0,0,0,0,0];s.k=s.k.map(()=>false);s.left=3;s.turn=1-p;
  if(s.c.flat().every(x=>x!==null))s.over=byScore(s.c.map(yTot));return true},
 view:s=>({d:s.d,k:s.k,left:s.left,c:s.c,pts:s.c.map(yTot),can:s.left<3&&s.over===null?range(13).map(k=>yScore(s.d,k)):null}),
 draw(v,g){const ok=myTurn(g),me=meI();return`<div class="pad dice row5">${v.d.map((n,i)=>`<button ${ok&&v.left<3&&v.left?`data-m="k${i}"`:''} data-f="k${i}" class="${v.k[i]?'kept':''}" aria-pressed="${v.k[i]}">${dieSvg(n)}</button>`).join('')}</div>${ok&&v.left&&!v.k.every(x=>x)?`<div class="end">${btn('lance',v.left===3?'Lancer les dés':`Relancer (${v.left})`)}</div>`:''}<table class="yt"><tr><th></th><th>Toi</th><th>L’autre</th></tr>${YN.map((n,k)=>`<tr><th>${n}</th><td>${v.c[me][k]??(ok&&v.can?`<button class="sc" data-m="s${k}" data-f="s${k}" aria-label="${n}, ${v.can[k]} points">${v.can[k]}</button>`:'')}</td><td>${v.c[1-me][k]??''}</td></tr>`).join('')}</table>`}},

huit:{cat:2,nom:'Huit américain',desc:'Débarrasse-toi de toutes tes cartes.',ico:'<rect x="9" y="12" width="20" height="28" rx="4" fill="#14736f" transform="rotate(-10 19 26)"/><rect x="23" y="12" width="20" height="28" rx="4" fill="#fff" stroke="#2b2a3f" stroke-width="2"/><text x="33" y="33" font-size="19" font-weight="700" text-anchor="middle" fill="#c8402f">8</text>',
 regle:'Pose une carte de la même couleur (pique, cœur, carreau, trèfle) ou de la même valeur. Le 8 se pose toujours et change la couleur. Le 2 fait piocher deux cartes. L’as fait rejouer. Sinon, pioche.',
 init(){const d=shuffle(range(52));const h=[d.splice(0,7),d.splice(0,7)];const i=d.findIndex(c=>![0,1,7].includes(c%13)),top=d.splice(i,1)[0];return{deck:d,h,top,suit:top/13|0,pile:[],drew:false,stuck:0,note:null}},
 move(s,p,m){m=String(m);const end=()=>{s.turn=1-p;s.drew=false;if(s.stuck>3)s.over=byScore(s.h.map(h=>-h.length))};
  if(m==='pioche'){if(s.drew)return false;s.note=null;s.drew=true;if(!hDraw(s,p,1)||!s.h[p].some(c=>hOk(s,c))){if(!s.deck.length&&!s.pile.length)s.stuck++;end()}return true}
  if(m==='passe'){if(!s.drew)return false;end();return true}
  const[c,u]=m.slice(1).split('-').map(Number),i=s.h[p].indexOf(c);if(m[0]!=='j'||i<0||!hOk(s,c))return false;
  const r=c%13;if(r===7&&!isCell(u,4))return false;
  s.h[p].splice(i,1);s.pile.push(s.top);s.top=c;s.suit=r===7?u:c/13|0;s.stuck=0;s.note=null;
  if(!s.h[p].length){s.over=p;return true}
  if(r===1){hDraw(s,1-p,2);s.note='deux'}
  if(r===0){s.drew=false;return true}end();return true},
 view:(s,p)=>({h:s.h[p].slice().sort((a,b)=>a-b),foe:s.h[1-p].length,top:s.top,suit:s.suit,deck:s.deck.length,drew:s.drew,ok:s.turn===p&&s.over===null?s.h[p].filter(c=>hOk(s,c)):[],msg:s.over===null&&s.turn===p&&s.note==='deux'?'Tu as pioché 2 cartes. À toi !':null}),
 tap(l,d){l.c=l.c===+d?undefined:+d},
 draw:(v,g)=>`<div class="pad table"><div>L’autre a <b>${v.foe}</b> carte${v.foe>1?'s':''}</div><div class="mid2">${card(v.top,'tabindex="-1"')}<span>Couleur demandée<b class="su ${v.suit===1||v.suit===2?'red':''}">${SU[v.suit]+TX}</b></span></div></div>${loc.c!==undefined&&myTurn(g)?`<p class="mid">Quelle couleur demandes-tu ?</p><div class="end">${range(4).map(u=>`<button class="btn alt su ${u===1||u===2?'red':''}" data-m="j${loc.c}-${u}" aria-label="${SN[u]}">${SU[u]+TX}</button>`).join('')}</div>`:''}<div class="hand">${v.h.map(c=>{const ok=v.ok.includes(c);return card(c,`data-f="c${c}" `+(ok?c%13===7?`data-l="${c}"`:`data-m="j${c}"`:''),ok||!myTurn(g)?(loc.c===c?'sel':''):'no')}).join('')}</div>${myTurn(g)?`<div class="end">${v.drew?btn('passe','Passer'):btn('pioche','Piocher','alt')}</div>`:''}`},

dominos:{cat:2,nom:'Dominos',desc:'Accroche les mêmes chiffres bout à bout.',ico:'<rect x="15" y="7" width="22" height="38" rx="5" fill="#fff" stroke="#2b2a3f" stroke-width="3"/><path d="M17 26h18" stroke="#2b2a3f" stroke-width="2"/><circle cx="26" cy="16" r="3" fill="#2b2a3f"/><circle cx="21" cy="32" r="2.6" fill="#2b2a3f"/><circle cx="31" cy="39" r="2.6" fill="#2b2a3f"/>',
 regle:'Pose un domino dont un côté correspond à un bout de la chaîne. Si tu ne peux pas, pioche. Le premier qui n’a plus de dominos gagne. Si tout est bloqué, c’est celui qui a le moins de points en main.',
 init(){const d=shuffle(range(28));return{h:[d.splice(0,7),d.splice(0,7)],deck:d,line:[],pass:0}},
 move(s,p,m){m=String(m);const can=s.h[p].some(t=>dSides(dEnds(s),t).length);
  if(m==='pioche'){if(can||!s.deck.length)return false;s.h[p].push(s.deck.pop());return true}
  if(m==='passe'){if(can||s.deck.length)return false;s.turn=1-p;if(++s.pass>1)s.over=byScore(s.h.map(h=>-h.reduce((a,t)=>a+DOM[t][0]+DOM[t][1],0)));return true}
  const t=parseInt(m.slice(1)),side=m.slice(-1),i=s.h[p].indexOf(t),e=dEnds(s);if(m[0]!=='t'||i<0||!dSides(e,t).includes(side))return false;
  let[a,b]=DOM[t];if(!e)s.line.push([a,b]);else if(side==='g')s.line.unshift(b===e[0]?[a,b]:[b,a]);else s.line.push(a===e[1]?[a,b]:[b,a]);
  s.h[p].splice(i,1);s.pass=0;s.turn=1-p;if(!s.h[p].length)s.over=p;return true},
 view:(s,p)=>({h:s.h[p],foe:s.h[1-p].length,deck:s.deck.length,line:s.line,ok:s.turn===p&&s.over===null?s.h[p].map(t=>dSides(dEnds(s),t).join('')):s.h[p].map(()=>'')}),
 tap(l,d){l.t=l.t===+d?undefined:+d},
 draw(v,g){const none=myTurn(g)&&!v.ok.some(x=>x);return`<div class="pad"><p class="soft">L’autre a ${v.foe} domino${v.foe>1?'s':''}, il en reste ${v.deck} dans la pioche.</p><div class="line">${v.line.length?v.line.map(([a,b])=>`<span class="dom ${a===b?'dbl':''}">${half(a)}${half(b)}</span>`).join(''):'Pose le premier domino.'}</div></div>${loc.t!==undefined&&myTurn(g)?`<div class="end">${btn(`t${loc.t}g`,'Au début','alt')}${btn(`t${loc.t}d`,'À la fin','alt')}</div>`:''}<div class="hand">${v.h.map((t,i)=>`<button class="dom up ${loc.t===t?'sel':''} ${myTurn(g)&&!v.ok[i]?'no':''}" data-f="t${t}" ${v.ok[i].length>1?`data-l="${t}"`:v.ok[i]?`data-m="t${t}${v.ok[i]}"`:''} aria-label="Domino ${DOM[t].join(' ')}">${half(DOM[t][0])}${half(DOM[t][1])}</button>`).join('')}</div>${none?`<div class="end">${v.deck?btn('pioche','Piocher'):btn('passe','Passer')}</div>`:''}`}},

echelles:{cat:2,nom:'Échelles et toboggans',desc:'La course au sommet, à coups de dé.',ico:'<path d="M14 44V8M26 44V8M14 16h12M14 26h12M14 36h12" stroke="#8a5a35" stroke-width="4"/><path d="M34 9q12 12 2 20t6 14" stroke="#c8402f" stroke-width="5" fill="none"/>',
 regle:'Lance le dé et avance. Une échelle te fait monter, un toboggan te fait glisser. Un 6 fait rejouer. Le premier en haut, case 64, gagne.',
 init:()=>({pos:[1,1],d:null,note:''}),
 move(s,p,m){if(m!=='lance')return false;s.d=die();let x=Math.min(64,s.pos[p]+s.d);s.note='';if(LAD[x]){x=LAD[x];s.note='Une échelle !'}else if(SLI[x]){x=SLI[x];s.note='Un toboggan !'}s.pos[p]=x;if(x===64)s.over=p;else if(s.d!==6)s.turn=1-p;return true},
 view:s=>({pos:s.pos,d:s.d,note:s.note}),
 draw(v,g){const C=n=>{const r=(n-1)/8|0,c=(n-1)%8;return[(r%2?7-c:c)*50+25,(7-r)*50+25]},two=v.pos[0]===v.pos[1];
  return`<svg class="pad" viewBox="0 0 400 400" role="img" aria-label="Plateau : case ${v.pos[0]} et case ${v.pos[1]}">${range(64).map(i=>{const[x,y]=C(i+1);return`<rect x="${x-25}" y="${y-25}" width="50" height="50" fill="${((x+y)/50|0)%2?'#f2dfb5':'#fffaf0'}"/><text x="${x-21}" y="${y-11}" font-size="12" fill="#6a6577">${i+1}</text>`}).join('')}${Object.entries(LAD).map(([a,b])=>{const[x,y]=C(+a),[X,Y]=C(b),l=Math.hypot(X-x,Y-y),n=Math.round(l/18);return`<g transform="translate(${x} ${y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI})" stroke="#8a5a35" stroke-width="4" stroke-linecap="round"><path d="M0-7H${l}M0 7H${l}${range(n-1).map(k=>`M${(k+1)*l/n}-7v14`).join('')}"/></g>`}).join('')}${Object.entries(SLI).map(([a,b])=>{const[x,y]=C(+a),[X,Y]=C(b);return`<path d="M${x} ${y}C${x+30} ${(y*2+Y)/3} ${X-30} ${(y+Y*2)/3} ${X} ${Y}" stroke="#2f5d8a" stroke-width="10" fill="none" stroke-linecap="round" opacity=".75"/>`}).join('')}${v.pos.map((n,i)=>{const[x,y]=C(n);return`<circle cx="${x+(two?(i?9:-9):0)}" cy="${y}" r="13" fill="${P[i]}" stroke="#fff" stroke-width="3"/>`}).join('')}</svg><div class="end" style="align-items:center">${v.d?dieSvg(v.d):''}${v.note?`<b>${v.note}</b>`:''}${myTurn(g)?btn('lance','Lancer le dé'):''}</div>`}},

mot:{cat:3,nom:'Mots mystère',desc:'Devine les lettres, marque des points.',ico:'<rect x="7" y="17" width="17" height="19" rx="3" fill="#14736f"/><rect x="28" y="17" width="17" height="19" rx="3" fill="#c8402f"/><text x="15.500" y="32" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">M</text><text x="36.500" y="32" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">?</text>',
 regle:'Propose une lettre : tu marques un point à chaque fois qu’elle apparaît, et tu rejoues. Sinon, c’est à l’autre. La partie se joue en trois mots, sans accents.',
 init:()=>({w:shuffle(MOTS.slice()).slice(0,3),i:0,t:[],pts:[0,0],prev:null}),
 move(s,p,m){if(!/^[A-Z]$/.test(m)||s.t.includes(m))return false;const w=s.w[s.i],n=w.split(m).length-1;s.t.push(m);s.pts[p]+=n;
  if([...w].every(c=>s.t.includes(c))){s.prev=w;if(s.i===2)s.over=byScore(s.pts);else{s.i++;s.t=[]}}
  if(!n)s.turn=1-p;return true},
 view:s=>({n:s.i+1,t:s.t,pts:s.pts,prev:s.prev,w:[...s.w[s.i]].map(c=>s.t.includes(c)?c:''),bad:s.t.filter(c=>!s.w[s.i].includes(c))}),
 draw:(v,g)=>`<div class="pad"><p class="soft">Mot ${v.n} sur 3${v.prev&&g.over===null?`. Le précédent : ${v.prev}`:''}</p><div class="word" style="--n:${v.w.length}">${v.w.map(c=>`<span>${c||'&nbsp;'}</span>`).join('')}</div></div><div class="keys">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c=>{const u=v.t.includes(c);return`<button data-f="${c}" ${!u&&myTurn(g)?`data-m="${c}"`:''} class="${u?v.bad.includes(c)?'bad':'good':''}">${c}</button>`}).join('')}</div>`},

couleurs:{cat:3,nom:'Code couleur',desc:'Trouve la combinaison secrète en premier.',ico:[0,1,2,3].map(i=>`<circle cx="${16+i%2*20}" cy="${16+(i>>1)*20}" r="8" fill="${['#c8402f','#2f5d8a','#f2b632','#3d8a4e'][i]}"/>`).join(''),
 regle:'Chacun propose quatre couleurs à son tour, et tout le monde voit les indices. « Bien placées » : bonne couleur au bon endroit. « Mal placées » : bonne couleur au mauvais endroit. Une couleur peut revenir plusieurs fois.',
 init:()=>({c:range(4).map(()=>rnd(6)),g:[]}),
 move(s,p,m){if(!/^c[0-5]{4}$/.test(m))return false;const a=[...m.slice(1)].map(Number),ok=a.filter((x,i)=>x===s.c[i]).length,all=range(6).reduce((n,k)=>n+Math.min(a.filter(x=>x===k).length,s.c.filter(x=>x===k).length),0);
  s.g.push({p,a,ok,mal:all-ok});if(ok===4)s.over=p;else if(s.g.length===12)s.over='nul';s.turn=1-p;return true},
 view:s=>({g:s.g,c:s.over===null?null:s.c}),
 tap(l,d){l.a=l.a||[];if(d==='x')l.a.pop();else if(l.a.length<4)l.a.push(+d)},
 draw(v,g){const a=loc.a||[];return`${v.c?`<p class="mid">Le code était ${v.c.map(peg).join('')}</p>`:''}${myTurn(g)?`<div class="pad"><div class="slots">${range(4).map(i=>a[i]===undefined?'<i class="peg vide"></i>':peg(a[i])).join('')}${a.length===4?btn('c'+a.join(''),'Valider'):'<button class="btn alt" data-l="x">Effacer</button>'}</div><div class="slots big">${range(6).map(k=>`<button data-l="${k}" data-f="p${k}" aria-label="Couleur ${k+1}">${peg(k)}</button>`).join('')}</div>${a.length===4?'<button class="link" data-l="x">Corriger</button>':''}</div>`:''}<div class="tries">${v.g.map((t,i)=>`<div style="border-color:${P[t.p]}">${i+1}. ${t.a.map(peg).join('')}<span>${t.ok} bien placée${t.ok>1?'s':''}<br>${t.mal} mal placée${t.mal>1?'s':''}</span></div>`).reverse().join('')}</div>`}},

nombre:{cat:3,nom:'Plus ou moins',desc:'Trouve le nombre caché entre 1 et 100.',ico:'<path d="M10 18h14M17 11v14M28 36h14" stroke="#c8402f" stroke-width="5" stroke-linecap="round"/><path d="M14 42L38 10" stroke="#14736f" stroke-width="3"/>',
 regle:'Un nombre est caché entre 1 et 100. Chacun propose à son tour, et le jeu dit si c’est plus ou moins. Le premier qui tombe dessus gagne.',
 init:()=>({x:rnd(100)+1,lo:1,hi:100,t:[]}),
 move(s,p,m){if(!Number.isInteger(m)||m<s.lo||m>s.hi)return false;const r=Math.sign(s.x-m);s.t.push([p,m,r]);if(!r)s.over=p;else if(r>0)s.lo=m+1;else s.hi=m-1;s.turn=1-p;return true},
 view:s=>({lo:s.lo,hi:s.hi,t:s.t}),
 draw:(v,g)=>`<div class="pad mid"><p class="soft">${g.over===null?'Il est entre':'C’était'}</p><p class="huge">${g.over===null?`${v.lo} et ${v.hi}`:v.t.at(-1)[1]}</p></div>${myTurn(g)?numForm(`Un nombre de ${v.lo} à ${v.hi}`,'Proposer'):''}<div class="tries">${v.t.map(([p,m,r])=>`<div style="border-color:${P[p]}"><b>${m}</b><span>${r?r>0?'C’est plus':'C’est moins':'Trouvé !'}</span></div>`).reverse().join('')}</div>`},

calcul:{cat:3,nom:'Calcul éclair',desc:'Réponds plus vite que l’autre.',ico:'<path d="M28 6L12 29h11l-3 17 18-25H26z" fill="#f2b632" stroke="#2b2a3f" stroke-width="2.500" stroke-linejoin="round"/>',
 regle:'Le même calcul s’affiche chez vous deux. Le premier qui donne la bonne réponse marque un point. En cas d’erreur, tu attends le calcul suivant. Cinq points pour gagner.',
 init:()=>({q:newSum(),pts:[0,0],stop:[false,false],prev:null}),free:()=>true,
 move(s,p,m){if(!Number.isInteger(m)||s.stop[p])return false;const ok=m===s.q[1];if(ok)s.pts[p]++;else s.stop[p]=true;
  if(ok||s.stop[1-p]){s.prev=[`${s.q[0]} = ${s.q[1]}`,ok?p:null];s.q=newSum();s.stop=[false,false]}if(s.pts[p]===5)s.over=p;return true},
 view:(s,p)=>({placing:true,pts:s.pts,q:s.q[0],stop:s.stop[p],prev:s.prev,msg:s.stop[p]?'Raté ! Attends le prochain calcul':'Vite, la réponse !'}),
 draw:(v,g)=>`<div class="pad mid">${g.over===null?`<p class="huge">${v.q}</p>`:''}<p class="soft">${v.prev?`${v.prev[0]} ${v.prev[1]===null?'(personne)':v.prev[1]===meI()?'(point pour toi)':'(point pour l’autre)'}`:'Premier calcul'}</p></div>${g.over===null&&!v.stop?numForm('Ta réponse','OK'):''}`}
};
const OLD={aligne:[0,'Touche une colonne pour y faire tomber un jeton. Aligne-en quatre dans n’importe quel sens.'],
 flotte:[0,'Place ta flotte, puis vise les cases adverses. Si tu touches, tu rejoues. Coule les quatre bateaux pour gagner.'],
 retourne:[0,'Pose un pion pour encadrer ceux de l’autre : ils prennent ta couleur. Les cases possibles sont marquées d’un point. Le plus de pions à la fin gagne.'],
 carres:[1,'Trace un trait à ton tour. Si tu fermes un carré, il est à toi et tu rejoues.'],
 paires:[1,'Retourne deux cartes. Si elles sont identiques, tu les gagnes et tu rejoues.']};
const CATS=['Jeux de plateau','Petits jeux rapides','Dés, cartes et dominos','Lettres et chiffres'];
