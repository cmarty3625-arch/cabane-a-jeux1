// Jeux supplémentaires de La Cabane à jeux.
// Chaque jeu : init(), move(état, joueur, coup) -> bool, view(état, joueur), draw(vue, partie) -> HTML.
// data-m = coup envoyé ; data-l = choix local (pièce sélectionnée...) géré par tap().
const range=n=>[...Array(n).keys()],die=()=>rnd(6)+1;
const meI=()=>S.room.me,myTurn=g=>g.over===null&&g.turn===meI();
const P=['#c8402f','#14736f','#2f5d8a','#8a4b9c'],TX='\uFE0E';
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

cochon:{cat:2,np:[2,4],nom:'Le 1 maudit',desc:'Lance encore, ou garde tes points ?',ico:'<rect x="11" y="11" width="30" height="30" rx="7" fill="#fff" stroke="#2b2a3f" stroke-width="3"/><circle cx="26" cy="26" r="5" fill="#c8402f"/>',
 regle:'Lance le dé autant de fois que tu veux : les points s’ajoutent à ta cagnotte. Mais si tu fais 1, tu perds la cagnotte et ton tour. Garde-la pour la mettre à l’abri. Le premier à 50 gagne.',
 init:n=>({pts:Array(n).fill(0),pot:0,d:null,oups:false}),
 move(s,p,m){if(m==='lance'){s.d=die();s.oups=s.d===1;if(s.oups){s.pot=0;s.turn=(p+1)%s.n}else{s.pot+=s.d;if(s.pts[p]+s.pot>=50){s.pts[p]+=s.pot;s.pot=0;s.over=p}}return true}
  if(m==='garde'&&s.pot){s.pts[p]+=s.pot;s.pot=0;s.d=null;s.oups=false;s.turn=(p+1)%s.n;return true}return false},
 view:s=>({pts:s.pts,pot:s.pot,d:s.d,oups:s.oups}),
 draw:(v,g)=>`<div class="pad dice">${dieSvg(v.d,'big')}<p class="huge">${v.oups?'Oups, un 1 !':`Cagnotte : ${v.pot}`}</p></div>${myTurn(g)?`<div class="end">${btn('lance','Lancer le dé')}${v.pot?btn('garde',`Garder ${v.pot}`,'alt'):''}</div>`:''}`},

yams:{cat:2,np:[1,4],nom:'Yams',desc:'Cinq dés, trois lancers, des combinaisons.',ico:'<rect x="8" y="18" width="20" height="20" rx="5" fill="#c8402f"/><rect x="25" y="12" width="20" height="20" rx="5" fill="#14736f"/><circle cx="35" cy="22" r="3" fill="#fff"/><circle cx="18" cy="28" r="3" fill="#fff"/>',
 regle:'Lance les dés jusqu’à trois fois. Touche un dé pour le garder entre deux lancers. Choisis ensuite une ligne à remplir : chaque ligne ne sert qu’une fois. Bonus de 35 points si le total des six premières lignes atteint 63.',
 init:n=>({d:[0,0,0,0,0],k:Array(5).fill(false),left:3,c:range(n).map(()=>Array(13).fill(null))}),
 move(s,p,m){m=String(m);const n=+m.slice(1);
  if(m==='lance'){if(!s.left||s.k.every(x=>x))return false;s.d=s.d.map((x,i)=>s.k[i]?x:die());s.left--;return true}
  if(s.left===3)return false;
  if(m[0]==='k'&&isCell(n,5)&&s.left){s.k[n]=!s.k[n];return true}
  if(m[0]!=='s'||!isCell(n,13)||s.c[p][n]!==null)return false;
  s.c[p][n]=yScore(s.d,n);s.d=[0,0,0,0,0];s.k=s.k.map(()=>false);s.left=3;s.turn=(p+1)%s.n;
  if(s.c.flat().every(x=>x!==null))s.over=byScore(s.c.map(yTot));return true},
 view:s=>({d:s.d,k:s.k,left:s.left,c:s.c,pts:s.c.map(yTot),can:s.left<3&&s.over===null?range(13).map(k=>yScore(s.d,k)):null}),
 fin:(v,g)=>S.room.cap===1?`Terminé avec ${v.pts[0]} points !`:null,
 draw(v,g){const ok=myTurn(g),me=meI();return`<div class="pad dice row5">${v.d.map((n,i)=>`<button ${ok&&v.left<3&&v.left?`data-m="k${i}"`:''} data-f="k${i}" class="${v.k[i]?'kept':''}" aria-pressed="${v.k[i]}">${dieSvg(n)}</button>`).join('')}</div>${ok&&v.left&&!v.k.every(x=>x)?`<div class="end">${btn('lance',v.left===3?'Lancer les dés':`Relancer (${v.left})`)}</div>`:''}<table class="yt"><tr><th></th>${v.c.map((_,i)=>`<th>${tu(i)}</th>`).join('')}</tr>${YN.map((n,k)=>`<tr><th>${n}</th>${v.c.map((c,i)=>`<td>${c[k]??(i===me&&ok&&v.can?`<button class="sc" data-m="s${k}" data-f="s${k}" aria-label="${n}, ${v.can[k]} points">${v.can[k]}</button>`:'')}</td>`).join('')}</tr>`).join('')}</table>`}},

huit:{cat:2,np:[2,4],nom:'Huit américain',desc:'Débarrasse-toi de toutes tes cartes.',ico:'<rect x="9" y="12" width="20" height="28" rx="4" fill="#14736f" transform="rotate(-10 19 26)"/><rect x="23" y="12" width="20" height="28" rx="4" fill="#fff" stroke="#2b2a3f" stroke-width="2"/><text x="33" y="33" font-size="19" font-weight="700" text-anchor="middle" fill="#c8402f">8</text>',
 regle:'Pose une carte de la même couleur (pique, cœur, carreau, trèfle) ou de la même valeur. Le 8 se pose toujours et change la couleur. Le 2 fait piocher deux cartes. L’as fait rejouer. Sinon, pioche.',
 init(n){const d=shuffle(range(52));const h=range(n).map(()=>d.splice(0,7));const i=d.findIndex(c=>![0,1,7].includes(c%13)),top=d.splice(i,1)[0];return{deck:d,h,top,suit:top/13|0,pile:[],drew:false,stuck:0,note:null}},
 move(s,p,m){m=String(m);const end=()=>{s.turn=(p+1)%s.n;s.drew=false;if(s.stuck>s.n*2)s.over=byScore(s.h.map(h=>-h.length))};
  if(m==='pioche'){if(s.drew)return false;s.note=null;s.drew=true;if(!hDraw(s,p,1)||!s.h[p].some(c=>hOk(s,c))){if(!s.deck.length&&!s.pile.length)s.stuck++;end()}return true}
  if(m==='passe'){if(!s.drew)return false;end();return true}
  const[c,u]=m.slice(1).split('-').map(Number),i=s.h[p].indexOf(c);if(m[0]!=='j'||i<0||!hOk(s,c))return false;
  const r=c%13;if(r===7&&!isCell(u,4))return false;
  s.h[p].splice(i,1);s.pile.push(s.top);s.top=c;s.suit=r===7?u:c/13|0;s.stuck=0;s.note=null;
  if(!s.h[p].length){s.over=p;return true}
  if(r===1){hDraw(s,(p+1)%s.n,2);s.note='deux'}
  if(r===0){s.drew=false;return true}end();return true},
 view:(s,p)=>({h:s.h[p].slice().sort((a,b)=>a-b),nb:s.h.map(x=>x.length),top:s.top,suit:s.suit,deck:s.deck.length,drew:s.drew,ok:s.turn===p&&s.over===null?s.h[p].filter(c=>hOk(s,c)):[],msg:s.over===null&&s.turn===p&&s.note==='deux'?'Tu as pioché 2 cartes. À toi !':null}),
 tap(l,d){l.c=l.c===+d?undefined:+d},
 draw:(v,g)=>`<div class="pad table"><div>${v.nb.map((n,i)=>i===meI()?'':`${nom(i)} : <b>${n}</b> carte${n>1?'s':''}`).filter(x=>x).join('<br>')}</div><div class="mid2">${card(v.top,'tabindex="-1"')}<span>Couleur demandée<b class="su ${v.suit===1||v.suit===2?'red':''}">${SU[v.suit]+TX}</b></span></div></div>${loc.c!==undefined&&myTurn(g)?`<p class="mid">Quelle couleur demandes-tu ?</p><div class="end">${range(4).map(u=>`<button class="btn alt su ${u===1||u===2?'red':''}" data-m="j${loc.c}-${u}" aria-label="${SN[u]}">${SU[u]+TX}</button>`).join('')}</div>`:''}<div class="hand">${v.h.map(c=>{const ok=v.ok.includes(c);return card(c,`data-f="c${c}" `+(ok?c%13===7?`data-l="${c}"`:`data-m="j${c}"`:''),ok||!myTurn(g)?(loc.c===c?'sel':''):'no')}).join('')}</div>${myTurn(g)?`<div class="end">${v.drew?btn('passe','Passer'):btn('pioche','Piocher','alt')}</div>`:''}`},

dominos:{cat:2,np:[2,4],nom:'Dominos',desc:'Accroche les mêmes chiffres bout à bout.',ico:'<rect x="15" y="7" width="22" height="38" rx="5" fill="#fff" stroke="#2b2a3f" stroke-width="3"/><path d="M17 26h18" stroke="#2b2a3f" stroke-width="2"/><circle cx="26" cy="16" r="3" fill="#2b2a3f"/><circle cx="21" cy="32" r="2.6" fill="#2b2a3f"/><circle cx="31" cy="39" r="2.6" fill="#2b2a3f"/>',
 regle:'Pose un domino dont un côté correspond à un bout de la chaîne. Si tu ne peux pas, pioche. Le premier qui n’a plus de dominos gagne. Si tout est bloqué, c’est celui qui a le moins de points en main.',
 init(n){const d=shuffle(range(28));return{h:range(n).map(()=>d.splice(0,7)),deck:d,line:[],pass:0}},
 move(s,p,m){m=String(m);const can=s.h[p].some(t=>dSides(dEnds(s),t).length);
  if(m==='pioche'){if(can||!s.deck.length)return false;s.h[p].push(s.deck.pop());return true}
  if(m==='passe'){if(can||s.deck.length)return false;s.turn=(p+1)%s.n;if(++s.pass>=s.n)s.over=byScore(s.h.map(h=>-h.reduce((a,t)=>a+DOM[t][0]+DOM[t][1],0)));return true}
  const t=parseInt(m.slice(1)),side=m.slice(-1),i=s.h[p].indexOf(t),e=dEnds(s);if(m[0]!=='t'||i<0||!dSides(e,t).includes(side))return false;
  let[a,b]=DOM[t];if(!e)s.line.push([a,b]);else if(side==='g')s.line.unshift(b===e[0]?[a,b]:[b,a]);else s.line.push(a===e[1]?[a,b]:[b,a]);
  s.h[p].splice(i,1);s.pass=0;s.turn=(p+1)%s.n;if(!s.h[p].length)s.over=p;return true},
 view:(s,p)=>({h:s.h[p],nb:s.h.map(x=>x.length),deck:s.deck.length,line:s.line,ok:s.turn===p&&s.over===null?s.h[p].map(t=>dSides(dEnds(s),t).join('')):s.h[p].map(()=>'')}),
 tap(l,d){l.t=l.t===+d?undefined:+d},
 draw(v,g){const none=myTurn(g)&&!v.ok.some(x=>x);return`<div class="pad"><p class="soft">${v.nb.map((n,i)=>i===meI()?'':`${nom(i)} : ${n}`).filter(x=>x).join(' · ')} · Pioche : ${v.deck}</p><div class="line">${v.line.length?v.line.map(([a,b])=>`<span class="dom ${a===b?'dbl':''}">${half(a)}${half(b)}</span>`).join(''):'Pose le premier domino.'}</div></div>${loc.t!==undefined&&myTurn(g)?`<div class="end">${btn(`t${loc.t}g`,'Au début','alt')}${btn(`t${loc.t}d`,'À la fin','alt')}</div>`:''}<div class="hand">${v.h.map((t,i)=>`<button class="dom up ${loc.t===t?'sel':''} ${myTurn(g)&&!v.ok[i]?'no':''}" data-f="t${t}" ${v.ok[i].length>1?`data-l="${t}"`:v.ok[i]?`data-m="t${t}${v.ok[i]}"`:''} aria-label="Domino ${DOM[t].join(' ')}">${half(DOM[t][0])}${half(DOM[t][1])}</button>`).join('')}</div>${none?`<div class="end">${v.deck?btn('pioche','Piocher'):btn('passe','Passer')}</div>`:''}`}},

echelles:{cat:2,np:[2,4],nom:'Échelles et toboggans',desc:'La course au sommet, à coups de dé.',ico:'<path d="M14 44V8M26 44V8M14 16h12M14 26h12M14 36h12" stroke="#8a5a35" stroke-width="4"/><path d="M34 9q12 12 2 20t6 14" stroke="#c8402f" stroke-width="5" fill="none"/>',
 regle:'Lance le dé et avance. Une échelle te fait monter, un toboggan te fait glisser. Un 6 fait rejouer. Le premier en haut, case 64, gagne.',
 init:n=>({pos:Array(n).fill(1),d:null,note:''}),
 move(s,p,m){if(m!=='lance')return false;s.d=die();let x=Math.min(64,s.pos[p]+s.d);s.note='';if(LAD[x]){x=LAD[x];s.note='Une échelle !'}else if(SLI[x]){x=SLI[x];s.note='Un toboggan !'}s.pos[p]=x;if(x===64)s.over=p;else if(s.d!==6)s.turn=(p+1)%s.n;return true},
 view:s=>({pos:s.pos,d:s.d,note:s.note}),
 draw(v,g){const C=n=>{const r=(n-1)/8|0,c=(n-1)%8;return[(r%2?7-c:c)*50+25,(7-r)*50+25]};
  return`<svg class="pad" viewBox="0 0 400 400" role="img" aria-label="Plateau : cases ${v.pos.join(', ')}">${range(64).map(i=>{const[x,y]=C(i+1);return`<rect x="${x-25}" y="${y-25}" width="50" height="50" fill="${((x+y)/50|0)%2?'#f2dfb5':'#fffaf0'}"/><text x="${x-21}" y="${y-11}" font-size="12" fill="#6a6577">${i+1}</text>`}).join('')}${Object.entries(LAD).map(([a,b])=>{const[x,y]=C(+a),[X,Y]=C(b),l=Math.hypot(X-x,Y-y),n=Math.round(l/18);return`<g transform="translate(${x} ${y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI})" stroke="#8a5a35" stroke-width="4" stroke-linecap="round"><path d="M0-7H${l}M0 7H${l}${range(n-1).map(k=>`M${(k+1)*l/n}-7v14`).join('')}"/></g>`}).join('')}${Object.entries(SLI).map(([a,b])=>{const[x,y]=C(+a),[X,Y]=C(b);return`<path d="M${x} ${y}C${x+30} ${(y*2+Y)/3} ${X-30} ${(y+Y*2)/3} ${X} ${Y}" stroke="#2f5d8a" stroke-width="10" fill="none" stroke-linecap="round" opacity=".75"/>`}).join('')}${v.pos.map((n,i)=>{const[x,y]=C(n),t=v.pos.filter(q=>q===n).length>1;return`<circle cx="${x+(t?(i%2?10:-10):0)}" cy="${y+(t&&v.pos.length>2?(i>1?10:-10):0)}" r="${t?11:13}" fill="${P[i]}" stroke="#fff" stroke-width="3"/>`}).join('')}</svg><div class="end" style="align-items:center">${v.d?dieSvg(v.d):''}${v.note?`<b>${v.note}</b>`:''}${myTurn(g)?btn('lance','Lancer le dé'):''}</div>`}},

mot:{cat:3,np:[1,4],nom:'Mots mystère',desc:'Devine les lettres, marque des points.',ico:'<rect x="7" y="17" width="17" height="19" rx="3" fill="#14736f"/><rect x="28" y="17" width="17" height="19" rx="3" fill="#c8402f"/><text x="15.500" y="32" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">M</text><text x="36.500" y="32" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">?</text>',
 regle:'Propose une lettre : tu marques un point à chaque fois qu’elle apparaît, et tu rejoues. Sinon, c’est à l’autre. La partie se joue en trois mots, sans accents.',
 init:n=>({w:shuffle(MOTS.slice()).slice(0,3),i:0,t:[],pts:Array(n).fill(0),prev:null}),
 move(s,p,m){if(!/^[A-Z]$/.test(m)||s.t.includes(m))return false;const w=s.w[s.i],n=w.split(m).length-1;s.t.push(m);s.pts[p]+=n;
  if([...w].every(c=>s.t.includes(c))){s.prev=w;if(s.i===2)s.over=byScore(s.pts);else{s.i++;s.t=[]}}
  if(!n)s.turn=(p+1)%s.n;if(s.n===1&&s.over===null&&s.t.filter(c=>!s.w[s.i].includes(c)).length>8)s.over='nul';return true},
 view:s=>({n:s.i+1,t:s.t,pts:s.pts,prev:s.prev,w:[...s.w[s.i]].map(c=>s.t.includes(c)?c:''),bad:s.t.filter(c=>!s.w[s.i].includes(c))}),
 draw:(v,g)=>`<div class="pad"><p class="soft">Mot ${v.n} sur 3${v.prev&&g.over===null?`. Le précédent : ${v.prev}`:''}</p><div class="word" style="--n:${v.w.length}">${v.w.map(c=>`<span>${c||'&nbsp;'}</span>`).join('')}</div></div><div class="keys">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c=>{const u=v.t.includes(c);return`<button data-f="${c}" ${!u&&myTurn(g)?`data-m="${c}"`:''} class="${u?v.bad.includes(c)?'bad':'good':''}">${c}</button>`}).join('')}</div>`},

couleurs:{cat:3,np:[1,4],nom:'Code couleur',desc:'Trouve la combinaison secrète en premier.',ico:[0,1,2,3].map(i=>`<circle cx="${16+i%2*20}" cy="${16+(i>>1)*20}" r="8" fill="${['#c8402f','#2f5d8a','#f2b632','#3d8a4e'][i]}"/>`).join(''),
 regle:'Chacun propose quatre couleurs à son tour, et tout le monde voit les indices. « Bien placées » : bonne couleur au bon endroit. « Mal placées » : bonne couleur au mauvais endroit. Une couleur peut revenir plusieurs fois.',
 init:()=>({c:range(4).map(()=>rnd(6)),g:[]}),
 move(s,p,m){if(!/^c[0-5]{4}$/.test(m))return false;const a=[...m.slice(1)].map(Number),ok=a.filter((x,i)=>x===s.c[i]).length,all=range(6).reduce((n,k)=>n+Math.min(a.filter(x=>x===k).length,s.c.filter(x=>x===k).length),0);
  s.g.push({p,a,ok,mal:all-ok});if(ok===4)s.over=p;else if(s.g.length===(s.n===3?15:s.n===4?16:12))s.over='nul';s.turn=(p+1)%s.n;return true},
 view:s=>({g:s.g,c:s.over===null?null:s.c}),
 tap(l,d){l.a=l.a||[];if(d==='x')l.a.pop();else if(l.a.length<4)l.a.push(+d)},
 draw(v,g){const a=loc.a||[];return`${v.c?`<p class="mid">Le code était ${v.c.map(peg).join('')}</p>`:''}${myTurn(g)?`<div class="pad"><div class="slots">${range(4).map(i=>a[i]===undefined?'<i class="peg vide"></i>':peg(a[i])).join('')}${a.length===4?btn('c'+a.join(''),'Valider'):'<button class="btn alt" data-l="x">Effacer</button>'}</div><div class="slots big">${range(6).map(k=>`<button data-l="${k}" data-f="p${k}" aria-label="Couleur ${k+1}">${peg(k)}</button>`).join('')}</div>${a.length===4?'<button class="link" data-l="x">Corriger</button>':''}</div>`:''}<div class="tries">${v.g.map((t,i)=>`<div style="border-color:${P[t.p]}">${i+1}. ${t.a.map(peg).join('')}<span>${t.ok} bien placée${t.ok>1?'s':''}<br>${t.mal} mal placée${t.mal>1?'s':''}</span></div>`).reverse().join('')}</div>`}},

nombre:{cat:3,np:[1,4],nom:'Plus ou moins',desc:'Trouve le nombre caché entre 1 et 100.',ico:'<path d="M10 18h14M17 11v14M28 36h14" stroke="#c8402f" stroke-width="5" stroke-linecap="round"/><path d="M14 42L38 10" stroke="#14736f" stroke-width="3"/>',
 regle:'Un nombre est caché entre 1 et 100. Chacun propose à son tour, et le jeu dit si c’est plus ou moins. Le premier qui tombe dessus gagne. En solo, tu as huit essais.',
 init:()=>({x:rnd(100)+1,lo:1,hi:100,t:[]}),
 move(s,p,m){if(!Number.isInteger(m)||m<s.lo||m>s.hi)return false;const r=Math.sign(s.x-m);s.t.push([p,m,r]);if(!r)s.over=p;else if(s.n===1&&s.t.length>7)s.over='nul';if(!r);else if(r>0)s.lo=m+1;else s.hi=m-1;s.turn=(p+1)%s.n;return true},
 view:s=>({x:s.over===null?null:s.x,lo:s.lo,hi:s.hi,t:s.t}),
 draw:(v,g)=>`<div class="pad mid"><p class="soft">${g.over===null?'Il est entre':'C’était'}</p><p class="huge">${g.over===null?`${v.lo} et ${v.hi}`:v.x}</p></div>${myTurn(g)?numForm(`Un nombre de ${v.lo} à ${v.hi}`,'Proposer'):''}<div class="tries">${v.t.map(([p,m,r])=>`<div style="border-color:${P[p]}"><b>${m}</b><span>${r?r>0?'C’est plus':'C’est moins':'Trouvé !'}</span></div>`).reverse().join('')}</div>`},

calcul:{cat:3,np:[2,4],nom:'Calcul éclair',desc:'Réponds plus vite que l’autre.',ico:'<path d="M28 6L12 29h11l-3 17 18-25H26z" fill="#f2b632" stroke="#2b2a3f" stroke-width="2.500" stroke-linejoin="round"/>',
 regle:'Le même calcul s’affiche chez tout le monde. Le premier qui donne la bonne réponse marque un point. En cas d’erreur, tu attends le calcul suivant. Cinq points pour gagner.',
 init:n=>({q:newSum(),pts:Array(n).fill(0),stop:Array(n).fill(false),prev:null}),free:()=>true,
 move(s,p,m){if(!Number.isInteger(m)||s.stop[p])return false;const ok=m===s.q[1];if(ok)s.pts[p]++;else s.stop[p]=true;
  if(ok||s.stop.every(x=>x)){s.prev=[`${s.q[0]} = ${s.q[1]}`,ok?p:null];s.q=newSum();s.stop=s.stop.map(()=>false)}if(s.pts[p]===5)s.over=p;return true},
 view:(s,p)=>({placing:true,pts:s.pts,q:s.q[0],stop:s.stop[p],prev:s.prev,msg:s.stop[p]?'Raté ! Attends le prochain calcul':'Vite, la réponse !'}),
 draw:(v,g)=>`<div class="pad mid">${g.over===null?`<p class="huge">${v.q}</p>`:''}<p class="soft">${v.prev?`${v.prev[0]} ${v.prev[1]===null?'(personne)':v.prev[1]===meI()?'(point pour toi)':`(point pour ${nom(v.prev[1])})`}`:'Premier calcul'}</p></div>${g.over===null&&!v.stop?numForm('Ta réponse','OK'):''}`}
};
const OLD={aligne:[0,'Touche une colonne pour y faire tomber un jeton. Aligne-en quatre dans n’importe quel sens.'],
 flotte:[0,'Place ta flotte, puis vise les cases adverses. Si tu touches, tu rejoues. Coule les quatre bateaux pour gagner.'],
 retourne:[0,'Pose un pion pour encadrer ceux de l’autre : ils prennent ta couleur. Les cases possibles sont marquées d’un point. Le plus de pions à la fin gagne.'],
 carres:[1,'Trace un trait à ton tour. Si tu fermes un carré, il est à toi et tu rejoues.'],
 paires:[1,'Retourne deux cartes. Si elles sont identiques, tu les gagnes et tu rejoues.']};
const CATS=['Jeux de plateau','Petits jeux rapides','Dés, cartes et dominos','Lettres et chiffres'];

/* ================= Jeux de groupe et jeux solo ================= */
const nom=i=>esc(S.room.players[i].name),tu=i=>i===meI()?'Toi':nom(i);
const turnNext=(s,ok)=>{let t=s.turn;for(let k=0;k<s.n;k++){t=(t+1)%s.n;if(ok(t))break}return t};
const arrows=()=>`<div class="arrows">${[['h','↑'],['g','←'],['b','↓'],['d','→']].map(([m,t])=>`<button data-p="${m}" class="ar-${m}" aria-label="${{h:'Haut',g:'Gauche',b:'Bas',d:'Droite'}[m]}">${t}</button>`).join('')}</div>`;
// Parcours des petits chevaux : 40 cases sur une grille 11 x 11
const ROUTE=(()=>{const q=[[4,0],[4,1],[4,2],[4,3],[4,4],[3,4],[2,4],[1,4],[0,4],[0,5]],o=[];for(let k=0;k<4;k++)for(const[r,c]of q){let y=r-5,x=c-5;for(let i=0;i<k;i++)[y,x]=[x,-y];o.push([y+5,x+5])}return o})();
const hOff=s=>i=>i*(s.n===2?20:10),hCell=(s,p,x)=>(x+hOff(s)(p))%40;
const hGo=(s,p,k)=>{const x=s.pos[p][k];return x===40?null:x<0?(s.d>4?0:null):Math.min(40,x+s.d)};
const hLegal=(s,p)=>s.d?[0,1].filter(k=>{const t=hGo(s,p,k);return t!==null&&(t===40||s.pos[p][1-k]!==t)}):[];
const ANIM=['🐶','🐰','🐻','🐼','🐨','🦁','🐮','🐷','🐵','🐔','🦄','🐢','🐱'];
const unpair=h=>{const o=[];for(const c of h){const i=o.indexOf(c);if(i<0||c===12)o.push(c);else o.splice(i,1)}return shuffle(o)};
const QZ=`Combien de pattes a une araignée ?|8|6|10|12
Combien de cœurs a une pieuvre ?|3|1|2|5
Quelle est la plus grande planète du système solaire ?|Jupiter|Saturne|La Terre|Mars
Quelle planète est la plus proche du Soleil ?|Mercure|Vénus|Mars|Neptune
Quel est le plus grand océan ?|Pacifique|Atlantique|Indien|Arctique
Quel est le plus grand continent ?|L’Asie|L’Afrique|L’Europe|L’Océanie
Quelle est la capitale de l’Italie ?|Rome|Milan|Venise|Naples
Quelle est la capitale de l’Espagne ?|Madrid|Barcelone|Séville|Valence
Quelle est la capitale du Portugal ?|Lisbonne|Porto|Madrid|Faro
Quelle est la capitale du Japon ?|Tokyo|Kyoto|Osaka|Pékin
Quelle est la capitale du Canada ?|Ottawa|Toronto|Montréal|Vancouver
Quelle est la capitale de l’Australie ?|Canberra|Sydney|Melbourne|Perth
Quel est le plus long fleuve de France ?|La Loire|La Seine|Le Rhône|La Garonne
Sur quel continent coule le Nil ?|L’Afrique|L’Asie|L’Amérique|L’Europe
Quel est l’animal terrestre le plus rapide ?|Le guépard|Le lion|Le cheval|Le lièvre
Quel est le plus gros animal du monde ?|La baleine bleue|L’éléphant|Le requin-baleine|La girafe
Quel est le petit du sanglier ?|Le marcassin|Le faon|Le levraut|Le porcelet
Quel est le petit du mouton ?|L’agneau|Le chevreau|Le veau|Le poulain
Que devient une chenille ?|Un papillon|Une abeille|Une araignée|Un ver de terre
À quelle température l’eau gèle-t-elle ?|0 °C|10 °C|100 °C|−50 °C
Combien de côtés a un hexagone ?|6|5|7|8
Combien font 7 × 8 ?|56|54|48|63
Combien de minutes y a-t-il dans deux heures ?|120|100|60|200
Quelle couleur donne le bleu avec le jaune ?|Vert|Violet|Orange|Marron
Quelle couleur donne le rouge avec le jaune ?|Orange|Vert|Rose|Violet
Combien de jours compte une année bissextile ?|366|365|364|360
Avec quoi fabrique-t-on le chocolat ?|Le cacao|Le café|La vanille|La noisette
De quel fruit vient le raisin sec ?|Le raisin|La prune|La figue|L’abricot
Combien de cases a un échiquier ?|64|49|81|100
Combien de cordes a un violon ?|4|5|6|8
Combien d’anneaux a le drapeau olympique ?|5|4|6|7
Combien de joueurs a une équipe de football sur le terrain ?|11|10|9|12
Combien de joueurs a une équipe de basket sur le terrain ?|5|6|7|11
Qui a peint la Joconde ?|Léonard de Vinci|Pablo Picasso|Claude Monet|Vincent van Gogh
En quelle année a eu lieu la prise de la Bastille ?|1789|1515|1815|1914
Quel roi était surnommé le Roi-Soleil ?|Louis XIV|Louis XVI|Henri IV|François Ier
Comment appelait-on les rois de l’Égypte antique ?|Les pharaons|Les empereurs|Les tsars|Les sultans
Combien de dents a un adulte, sagesse comprise ?|32|28|24|36
Quelle est la couleur d’une émeraude ?|Vert|Rouge|Bleu|Jaune
Quel insecte fabrique le miel ?|L’abeille|La guêpe|La mouche|La fourmi`.split('\n').map(l=>l.split('|'));
const quizPick=()=>shuffle(range(QZ.length)).slice(0,10).map(i=>({i,o:shuffle([1,2,3,4])}));
const TC=['#d9573f','#3b7fb5','#f2b632','#4d9a5b','#8d5aa8','#f4efe2'],TN=['rouge','bleu','jaune','vert','violet','blanc'],TW=10;
const near4=(i,w)=>{const r=i/w|0,c=i%w;return[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([y,x])=>y>=0&&y<w&&x>=0&&x<w).map(([y,x])=>y*w+x)};
const grow=(s,p)=>{const q=range(100).filter(i=>s.o[i]===p),col=s.b[q[0]];let n=0;while(q.length){const i=q.pop();for(const j of near4(i,TW))if(s.o[j]===null&&s.b[j]===col){s.o[j]=p;q.push(j);n++}}return n};
const slide=(b,d)=>{const o=Array(16).fill(0);let pts=0;for(let k=0;k<4;k++){const at=i=>d==='g'?k*4+i:d==='d'?k*4+3-i:d==='h'?i*4+k:(3-i)*4+k;const l=range(4).map(i=>b[at(i)]).filter(x=>x),r=[];while(l.length){const a=l.shift();if(l[0]===a){l.shift();r.push(a*2);pts+=a*2}else r.push(a)}r.forEach((x,i)=>o[at(i)]=x)}return[o,pts]};
const spawn=b=>{const e=range(16).filter(i=>!b[i]);if(e.length)b[e[rnd(e.length)]]=rnd(10)?2:4;return b};
const PEG=i=>{const r=i/7|0,c=i%7;return(r>1&&r<5)||(c>1&&c<5)};
const pegMoves=b=>range(49).flatMap(i=>b[i]!==1?[]:[1,-1,7,-7].filter(d=>{const t=i+2*d;return t>=0&&t<49&&(Math.abs(d)===7||(i/7|0)===(t/7|0))&&b[i+d]===1&&b[t]===0}).map(d=>[i,i+2*d]));
const sudPeers=i=>range(81).filter(j=>j!==i&&((i/9|0)===(j/9|0)||i%9===j%9||((i/27|0)===(j/27|0)&&(i%9/3|0)===(j%9/3|0))));
const sudBad=b=>range(81).filter(i=>b[i]&&sudPeers(i).some(j=>b[j]===b[i]));
function sudNew(){const g=()=>shuffle([0,1,2]).flatMap(k=>shuffle([0,1,2]).map(x=>k*3+x)),R=g(),C=g(),D=shuffle(range(9)),b=R.flatMap(r=>C.map(c=>D[(r*3+(r/3|0)+c)%9]+1));shuffle(range(81)).slice(0,40).forEach(i=>b[i]=0);return b}
const mineNear=(s,i)=>around(i,9).filter(j=>s.m.includes(j)).length;
const NS=15;

Object.assign(PLUS,{
chevaux:{cat:2,np:[2,4],nom:'Petits chevaux',desc:'Fais le tour et rentre tes deux chevaux.',ico:'<path d="M15 43h23v-5H16zM17 36c0-9 8-10 7-16l-8 5-3-5 9-9 3-4 2 4c9 2 11 12 9 25z" fill="#c8402f"/>',
 regle:'Lance le dé. Il faut un 5 ou un 6 pour sortir un cheval. Touche ensuite le cheval à avancer. Si tu tombes sur un adversaire, il rentre à l’écurie. Un 6 fait rejouer. Le premier qui amène ses deux chevaux au centre gagne.',
 init:n=>({pos:range(n).map(()=>[-1,-1]),d:null,old:null}),
 move(s,p,m){const end=()=>{if(s.d!==6)s.turn=(p+1)%s.n;s.old=s.d;s.d=null};
  if(m==='lance'){if(s.d)return false;s.d=die();if(!hLegal(s,p).length)end();return true}
  if(!hLegal(s,p).includes(m))return false;const t=hGo(s,p,m);s.pos[p][m]=t;
  if(t<40)s.pos.forEach((q,i)=>{if(i!==p)q.forEach((x,k)=>{if(x>=0&&x<40&&hCell(s,i,x)===hCell(s,p,t))q[k]=-1})});
  if(s.pos[p].every(x=>x===40))s.over=p;end();return true},
 view:(s,p)=>({pos:s.pos,n:s.n,d:s.d,old:s.old,ok:s.turn===p&&s.over===null?hLegal(s,p):[],msg:s.turn===p&&s.d?'Choisis un cheval':null}),
 draw(v,g){const C=40,at=([r,c])=>[c*C+20,r*C+20],seat=i=>v.n===2?i*2:i,yard=[[1.5,1.5],[1.5,8.5],[8.5,8.5],[8.5,1.5]],me=meI();
  const horse=(x,y,p,k)=>{const ok=p===me&&v.ok.includes(k);return`<g ${ok?`data-m="${k}"`:''}><circle cx="${x}" cy="${y}" r="${ok?24:15}" fill="${ok?'#f2b632':'none'}"/><circle cx="${x}" cy="${y}" r="15" fill="${P[p]}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${k+1}</text></g>`};
  return`<svg class="pad" viewBox="-6 -6 452 452">${v.pos.map((_,i)=>{const[x,y]=at(yard[seat(i)]);return`<rect x="${x-62}" y="${y-42}" width="124" height="84" rx="18" fill="${P[i]}" opacity=".3"/>`}).join('')}${ROUTE.map((q,i)=>{const[x,y]=at(q),s=i%10===0?v.pos.findIndex((_,k)=>hOff(v)(k)===i):-1;return`<circle cx="${x}" cy="${y}" r="18" fill="${s<0?'#f3ead7':P[s]}" fill-opacity="${s<0?1:.45}" stroke="#b9a67f" stroke-width="2"/>`}).join('')}<path d="M220 176l13 29 31 3-23 21 7 31-28-16-28 16 7-31-23-21 31-3z" fill="#f2b632"/>${v.pos.map((q,p)=>q.map((x,k)=>{if(x===40){const a=(p*2+k)*Math.PI/4;return horse(220+34*Math.cos(a),220+34*Math.sin(a),p,k)}if(x<0){const[a,b]=at(yard[seat(p)]);return horse(a+(k?28:-28),b,p,k)}return horse(...at(ROUTE[hCell(v,p,x)]),p,k)}).join('')).join('')}</svg><div class="end" style="align-items:center">${v.d||v.old?dieSvg(v.d||v.old):''}${myTurn(g)&&!v.d?btn('lance','Lancer le dé'):''}</div>`}},

mistigri:{cat:2,np:[2,4],nom:'Mistigri',desc:'Ne garde pas le chat à la fin !',ico:'<path d="M12 12l8 7h12l8-7v22c0 7-7 10-14 10s-14-3-14-10z" fill="#2b2a3f"/><circle cx="20" cy="28" r="3" fill="#f2b632"/><circle cx="32" cy="28" r="3" fill="#f2b632"/>',
 regle:'Les paires d’animaux s’éliminent toutes seules. À ton tour, tire une carte cachée chez le joueur suivant. Le chat n’a pas de paire : celui qui le garde à la fin a perdu. Le premier à vider sa main gagne.',
 init(n){const h=range(n).map(()=>[]);shuffle([...range(12),...range(13)]).forEach((c,i)=>h[i%n].push(c));return{h:h.map(unpair),first:null,note:null}},
 start(s){const e=s.h.findIndex(h=>!h.length);if(e>=0)s.first=e;if(!s.h[s.turn].length)s.turn=turnNext(s,i=>s.h[i].length)},
 move(s,p,m){const f=turnNext(s,i=>i!==p&&s.h[i].length);if(!isCell(m,s.h[f].length))return false;
  const[c]=s.h[f].splice(m,1),paire=c!==12&&s.h[p].includes(c);s.h[p]=unpair([...s.h[p],c]);s.h[f]=shuffle(s.h[f]);s.note={p,f,c,paire};
  for(const i of[p,f])if(!s.h[i].length&&s.first===null)s.first=i;
  if(s.h.filter(h=>h.length).length===1){s.over=s.first;return true}s.turn=turnNext(s,i=>s.h[i].length);return true},
 view(s,p){const f=turnNext(s,i=>i!==s.turn&&s.h[i].length),x=s.note;return{h:s.h[p],nb:s.h.map(h=>h.length),f,lose:s.over===null?null:s.h.findIndex(h=>h.length),note:x?{p:x.p,f:x.f,paire:x.paire,c:x.p===p||x.f===p||x.paire?x.c:null}:null}},
 fin:(v,g)=>v.lose===meI()?'Tu gardes le chat, perdu !':g.over===meI()?'Bravo, tu as fini en premier !':`${S.room.players[v.lose].name} garde le chat !`,
 draw(v,g){const x=v.note;return`${x?`<p class="mid">${x.p===meI()?'Tu as tiré':nom(x.p)+' a tiré'} ${x.c===null?'une carte':`<span class="an">${ANIM[x.c]}</span>`} chez ${x.f===meI()?'toi':nom(x.f)}${x.paire?' : une paire !':'.'}</p>`:''}${g.over===null?`<div class="pad mid"><p>${myTurn(g)?`Tire une carte chez ${nom(v.f)}`:`Cartes de ${v.f===meI()?'ta main':nom(v.f)}`}</p><div class="hand">${range(v.nb[v.f]).map(i=>`<button class="card dos" ${myTurn(g)?`data-m="${i}"`:''} data-f="d${i}" aria-label="Carte cachée ${i+1}"></button>`).join('')}</div></div><p class="mid soft">Ta main</p><div class="hand">${v.h.map(c=>`<span class="card an">${ANIM[c]}</span>`).join('')||'Plus de cartes, bravo !'}</div>`:''}<p class="mid soft">${v.nb.map((n,i)=>`${tu(i)} : ${n}`).join(' · ')}</p>`}},

menteur:{cat:2,np:[2,4],nom:'Dés menteurs',desc:'Bluffe sur les dés cachés de la table.',ico:'<path d="M10 40l5-26h22l5 26z" fill="#8a5a35"/><rect x="17" y="30" width="13" height="13" rx="3" fill="#fff" stroke="#2b2a3f" stroke-width="2"/>',
 regle:'Chacun cache quatre dés. Annonce combien de dés d’une valeur il y a sur toute la table, par exemple « trois 5 ». Le suivant doit annoncer plus, ou dire « Menteur ! ». On vérifie alors : celui qui s’est trompé perd un dé. Le dernier qui a des dés gagne.',
 init:n=>({h:range(n).map(()=>range(4).map(die)),bid:null,prev:null}),
 move(s,p,m){m=String(m);const all=s.h.flat();
  if(m==='menteur'){if(!s.bid)return false;const{q,f,p:b}=s.bid,nb=all.filter(x=>x===f).length,lose=nb>=q?p:b;s.prev={h:s.h.map(h=>h.slice()),q,f,b,p,nb,lose};
   s.h=s.h.map((h,i)=>h.slice(i===lose?1:0).map(die));s.bid=null;const left=range(s.n).filter(i=>s.h[i].length);if(left.length===1){s.over=left[0];return true}
   s.turn=lose;if(!s.h[lose].length)s.turn=turnNext(s,i=>s.h[i].length);return true}
  const[q,f]=m.slice(1).split('-').map(Number);if(m[0]!=='b'||!isCell(q,all.length+1)||!q||!isCell(f,7)||!f)return false;
  if(s.bid&&!(q>s.bid.q||(q===s.bid.q&&f>s.bid.f)))return false;s.bid={q,f,p};s.turn=turnNext(s,i=>s.h[i].length);return true},
 view:(s,p)=>({h:s.h[p].slice().sort(),nb:s.h.map(h=>h.length),tot:s.h.flat().length,bid:s.bid,prev:s.prev}),
 tap(l,d){const v=S.game.v,[k,x]=d.split(':');if(k==='q')l.q=Math.max(1,Math.min(v.tot,(l.q??v.bid?.q??1)+ +x));else l.f=+x},
 draw(v,g){const q=loc.q??v.bid?.q??1,f=loc.f??v.bid?.f??1,ok=!v.bid||q>v.bid.q||(q===v.bid.q&&f>v.bid.f),x=v.prev;
  return`${x&&!v.bid?`<div class="pad"><p><b>${nom(x.p)}</b> a dit « Menteur ! » à <b>${nom(x.b)}</b>, qui annonçait ${x.q} × ${x.f}. Il y en avait ${x.nb} : <b>${nom(x.lose)}</b> perd un dé.</p>${x.h.map((h,i)=>h.length?`<div class="dl"><span>${nom(i)}</span>${h.map(n=>dieSvg(n,n===x.f?'hl':'')).join('')}</div>`:'').join('')}</div>`:''}${v.bid&&g.over===null?`<div class="pad mid"><p class="soft">${v.bid.p===meI()?'Tu annonces':nom(v.bid.p)+' annonce'}</p><div class="bid">${v.bid.q} × ${dieSvg(v.bid.f)}</div></div>`:''}${g.over===null?`<p class="mid soft">Tes dés (${v.tot} sur la table)</p><div class="end">${v.h.map(n=>dieSvg(n)).join('')||'Tu n’as plus de dés.'}</div>`:''}${myTurn(g)?`<div class="pad"><div class="slots"><button class="btn alt" data-l="q:-1" aria-label="Moins">−</button><span class="huge">${q} × ${f}</span><button class="btn alt" data-l="q:1" aria-label="Plus">+</button></div><div class="slots big">${range(6).map(i=>`<button data-l="f:${i+1}" class="${f===i+1?'kept':''}" aria-label="Valeur ${i+1}">${dieSvg(i+1)}</button>`).join('')}</div></div><div class="end">${ok?btn(`b${q}-${f}`,'Annoncer'):'<span class="soft">Annonce plus haut, ou…</span>'}${v.bid?btn('menteur','Menteur !','alt'):''}</div>`:''}<p class="mid soft">${v.nb.map((n,i)=>`${tu(i)} : ${n} dé${n>1?'s':''}`).join(' · ')}</p>`}},

conquete:{cat:0,np:[1,4],nom:'Conquête de couleurs',desc:'Agrandis ta tache depuis ton coin.',ico:TC.slice(0,4).map((c,i)=>`<rect x="${9+i%2*17}" y="${9+(i>>1)*17}" width="17" height="17" fill="${c}"/>`).join(''),
 regle:'Ta tache part d’un coin (les cases avec un point). Choisis une couleur : ta tache prend cette couleur et avale les cases voisines identiques. Tu ne peux pas prendre la couleur d’un autre joueur. La plus grande tache gagne. En solo, remplis tout en 20 coups.',
 init(n){const b=range(100).map(()=>rnd(6)),o=Array(100).fill(null),co=n===2?[0,99]:[0,9,99,90].slice(0,n);co.forEach((c,i)=>{b[c]=i;o[c]=i});const s={b,o,co,coups:0,calm:0};co.forEach((_,i)=>grow(s,i));return s},
 move(s,p,m){if(!isCell(m,6)||s.co.some(c=>s.b[c]===m))return false;s.o.forEach((x,i)=>{if(x===p)s.b[i]=m});const got=grow(s,p);s.coups++;s.calm=got?0:s.calm+1;
  if(s.o.every(x=>x!==null)||(s.n>1&&s.calm>=s.n*3))s.over=byScore(count(s.o,s.n));else if(s.n===1&&s.coups>=20)s.over='nul';s.turn=(p+1)%s.n;return true},
 view:s=>({b:s.b,o:s.o,pts:count(s.o,s.n),left:s.n===1?20-s.coups:null,ban:s.co.map(c=>s.b[c])}),
 fin:(v,g)=>v.left===null?null:g.over===0?`Gagné, avec ${v.left} coup${v.left>1?'s':''} d’avance !`:'Plus de coups, essaie encore !',
 draw:(v,g)=>`${v.left!==null&&g.over===null?`<p class="mid">Il te reste ${v.left} coups</p>`:''}<div class="grid" style="grid-template-columns:repeat(10,1fr);gap:0">${v.b.map((c,i)=>`<div class="tc" style="background:${TC[c]}">${v.o[i]===null?'':`<i style="background:${P[v.o[i]]}"></i>`}</div>`).join('')}</div>${myTurn(g)?`<div class="slots big" style="margin-top:14px">${TC.map((c,i)=>`<button ${v.ban.includes(i)?'disabled':`data-m="${i}"`} data-f="t${i}" class="tcb" style="background:${c}" aria-label="${TN[i]}"></button>`).join('')}</div>`:''}`},

quiz:{cat:3,np:[1,4],nom:'Le grand quiz',desc:'Dix questions pour tout le monde.',ico:'<circle cx="26" cy="26" r="18" fill="#14736f"/><text x="26" y="35" font-size="26" font-weight="800" text-anchor="middle" fill="#fff">?</text>',
 regle:'Tout le monde répond à la même question, sans se presser. Une bonne réponse vaut un point. La suite arrive quand chacun a répondu.',
 init:n=>({q:quizPick(),i:0,pts:Array(n).fill(0),a:Array(n).fill(null),prev:null}),free:()=>true,
 move(s,p,m){if(!isCell(m,4)||s.a[p]!==null)return false;s.a[p]=m;if(s.a.every(x=>x!==null)){const q=s.q[s.i];s.a.forEach((x,i)=>{if(q.o[x]===1)s.pts[i]++});s.prev={i:q.i,ok:s.a.map(x=>q.o[x]===1)};s.a=s.a.map(()=>null);if(++s.i===10)s.over=byScore(s.pts)}return true},
 view(s,p){const q=s.q[Math.min(s.i,9)];return{placing:true,pts:s.pts,nq:s.i+1,q:QZ[q.i][0],o:q.o.map(x=>QZ[q.i][x]),mine:s.a[p],prev:s.prev&&{q:QZ[s.prev.i][0],r:QZ[s.prev.i][1],ok:s.prev.ok},msg:s.a[p]===null?`Question ${s.i+1} sur 10`:'En attente des autres…'}},
 fin:(v,g)=>S.room.cap===1?`Terminé : ${v.pts[0]} sur 10 !`:null,
 draw:(v,g)=>`${g.over===null?`<div class="pad"><p class="qq">${v.q}</p></div><div class="qo">${v.o.map((x,i)=>`<button class="item ${v.mine===i?'sel':''}" ${v.mine===null?`data-m="${i}"`:''} data-f="o${i}">${x}</button>`).join('')}</div>`:''}${v.prev?`<div class="pad"><p class="soft">${v.prev.q}</p><p><b>${v.prev.r}</b></p><p>${v.prev.ok.map((k,i)=>`${tu(i)} ${k?'✓':'✗'}`).join(' · ')}</p></div>`:''}`},

dessin:{cat:3,np:[2,4],live:'draw',nom:'Dessine, on devine',desc:'Un dessine, les autres cherchent le mot.',ico:'<path d="M10 42l4-12L33 11l8 8-19 19z" fill="#f2b632" stroke="#2b2a3f" stroke-width="3" stroke-linejoin="round"/>',
 regle:'Chacun dessine à son tour le mot secret, avec le doigt, sans écrire de lettres. Le premier qui devine marque 2 points, et le dessinateur 1 point. Les propositions ratées restent cachées.',
 init:n=>({w:shuffle(MOTS.filter(m=>!/^(ETE|HIVER|PRINTEMPS|AUTOMNE|VACANCES|HISTOIRE|ORAGE)$/.test(m))).slice(0,n===2?6:n),i:0,tr:[],pts:Array(n).fill(0),prev:null}),free:()=>true,
 qui:s=>s.i%s.n,
 move(s,p,m){m=String(m);const d=this.qui(s),next=w=>{s.prev={w:s.w[s.i],by:w};if(w!==null){s.pts[w]+=2;s.pts[d]++}s.tr=[];if(++s.i===s.w.length){s.i--;s.over=byScore(s.pts)}};
  if(p===d){if(m==='passe'){next(null);return true}if(m==='efface'){s.tr=[];return true}
   if(m[0]!=='d'||m.length>3000||s.tr.length>=150)return false;const q=m.slice(1).split(' ').map(x=>x.split(',').map(Number));if(!q.every(x=>x.length===2&&x.every(n=>isCell(n,301))))return false;s.tr.push(q.map(x=>x.join()).join(' '));return true}
  if(m[0]==='g'&&m.slice(1)===s.w[s.i]){next(p);return true}return false},
 view(s,p){const d=this.qui(s),me=p===d;return{placing:true,pts:s.pts,d,tr:s.tr,word:me?s.w[s.i]:null,len:s.w[s.i].length,r:s.i+1,tot:s.w.length,prev:s.prev,msg:me?`Dessine : ${s.w[s.i]}`:`Devine ! (${s.w[s.i].length} lettres)`}},
 draw:(v,g)=>`${v.prev?`<p class="mid soft">${v.prev.by===null?'Personne n’a trouvé':`${tu(v.prev.by)} ${v.prev.by===meI()?'as':'a'} trouvé`} : ${v.prev.w}</p>`:''}<div id="live" class="pad ${v.word&&g.over===null?'grab':''}"><svg viewBox="0 0 300 300">${v.tr.map(t=>`<polyline points="${t.includes(' ')?t:t+' '+t}"/>`).join('')}</svg></div>${g.over!==null?'':v.word?`<div class="end">${btn('efface','Effacer','alt')}${btn('passe','Passer','alt')}</div>`:`<form id="ft"><div class="row"><input id="gt" maxlength="20" autocomplete="off" autocorrect="off" aria-label="Ta réponse" placeholder="Ta réponse"><button class="btn">Essayer</button></div></form>`}<p class="mid soft">Dessin ${v.r} sur ${v.tot}</p>`},

/* ---------- Solo ---------- */
fusion:{cat:4,np:[1,1],live:'swipe',nom:'Double tout',desc:'Fusionne les nombres jusqu’à 1024.',ico:'<rect x="8" y="14" width="17" height="24" rx="4" fill="#3b7fb5"/><rect x="27" y="14" width="17" height="24" rx="4" fill="#3b7fb5"/><text x="26" y="32" font-size="15" font-weight="800" text-anchor="middle" fill="#fff" letter-spacing="10"> 88</text>',
 regle:'Glisse le doigt sur la grille : tout se déplace dans ce sens, et deux nombres égaux qui se touchent s’additionnent. Atteins 1024 avant que la grille soit bloquée.',
 init:()=>({b:spawn(spawn(Array(16).fill(0))),pts:[0]}),
 move(s,p,m){if(!'hgbd'.includes(m)||!m)return false;const[b,q]=slide(s.b,m);if(b.every((x,i)=>x===s.b[i]))return false;s.b=spawn(b);s.pts[0]+=q;if(b.some(x=>x>=1024))s.over=0;else if([...'hgbd'].every(d=>slide(s.b,d)[0].every((x,i)=>x===s.b[i])))s.over='nul';return true},
 view:s=>({b:s.b,pts:s.pts,msg:'Glisse pour déplacer'}),fin:(v,g)=>g.over===0?'1024 ! Bravo !':`Bloqué à ${Math.max(...v.b)}, essaie encore !`,
 draw:(v,g)=>`<div id="live" class="grid fu grab">${v.b.map(x=>`<div style="--h:${x?Math.log2(x):0}" class="${x?'t':''}">${x||''}</div>`).join('')}</div>${g.over===null?arrows():''}`},

serpent:{cat:4,np:[1,1],live:'swipe',tick:170,nom:'Le ver gourmand',desc:'Mange les pommes sans te mordre.',ico:'<path d="M10 38h14V24h14V12" stroke="#4d9a5b" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="16" r="5" fill="#c8402f"/>',
 regle:'Glisse le doigt ou utilise les flèches pour diriger le ver. Chaque pomme le fait grandir. Ne touche ni les murs ni ton propre corps. À 30 pommes, c’est gagné !',
 init:()=>({v:[112,111,110],d:null,nd:null,a:52,pts:[0]}),
 move(s,p,m){if('hgbd'.includes(m)&&m){if(m==={h:'b',b:'h',g:'d',d:'g'}[s.d||'d'])return false;const first=!s.d;s.nd=m;if(first)s.d=m;return first||s.nd!==s.d}
  if(m!=='t'||!s.d)return false;s.d=s.nd;const h=s.v[0],r=h/NS|0,c=h%NS,y=r+({h:-1,b:1}[s.d]||0),x=c+({g:-1,d:1}[s.d]||0),t=y*NS+x,eat=t===s.a,body=eat?s.v:s.v.slice(0,-1);
  if(y<0||y>=NS||x<0||x>=NS||body.includes(t)){s.over='nul';return true}s.v=[t,...body];
  if(eat){s.pts[0]++;if(s.pts[0]===30)s.over=0;const e=range(NS*NS).filter(i=>!s.v.includes(i));s.a=e[rnd(e.length)]}return true},
 view:s=>({v:s.v,a:s.a,pts:s.pts,go:!!s.d,msg:s.d?'Mange les pommes !':'Choisis une direction'}),fin:(v,g)=>`${g.over===0?'Bravo':'Aïe'} ! ${v.pts[0]} pomme${v.pts[0]>1?'s':''} mangée${v.pts[0]>1?'s':''}`,
 draw(v,g){const q=i=>[i%NS*20+10,(i/NS|0)*20+10],[hx,hy]=q(v.v[0]),[ax,ay]=q(v.a);return`<div id="live" class="pad grab" style="padding:4px"><svg viewBox="0 0 300 300"><rect width="300" height="300" fill="#dfe8c8"/><circle cx="${ax}" cy="${ay}" r="8" fill="#c8402f"/><path d="M${ax} ${ay-7}q2-6 7-5" stroke="#3d6b2e" stroke-width="3" fill="none"/><path d="M${v.v.map(i=>q(i).join(' ')).join('L')}" stroke="#4d9a5b" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${hx}" cy="${hy}" r="9" fill="#2f6b3c"/><circle cx="${hx-3}" cy="${hy-2}" r="2" fill="#fff"/><circle cx="${hx+3}" cy="${hy-2}" r="2" fill="#fff"/></svg></div>${g.over===null?arrows():''}`}},

jardin:{cat:4,np:[1,1],nom:'Jardin piégé',desc:'Creuse partout, sauf sur les orties.',ico:'<path d="M26 44V24" stroke="#4d9a5b" stroke-width="4"/><path d="M26 30q-14 0-14-12 14 0 14 12zM26 24q0-13 14-14 0 14-14 14z" fill="#4d9a5b"/>',
 regle:'Dix orties sont cachées. Un chiffre indique combien il y en a autour de la case. Passe en mode drapeau pour marquer celles que tu as repérées. Découvre toutes les autres cases pour gagner.',
 init:()=>({m:[],o:[],f:[],mode:false}),
 move(s,p,m){if(m==='mode'){s.mode=!s.mode;return true}if(!isCell(m,81)||s.o.includes(m))return false;
  if(s.mode||s.f.includes(m)){s.f=s.f.includes(m)?s.f.filter(x=>x!==m):[...s.f,m];return true}
  if(!s.m.length)s.m=shuffle(range(81).filter(i=>i!==m&&!around(m,9).includes(i))).slice(0,10);
  if(s.m.includes(m)){s.over='nul';return true}const q=[m];while(q.length){const i=q.pop();if(s.o.includes(i))continue;s.o.push(i);if(!mineNear(s,i))q.push(...around(i,9).filter(j=>!s.o.includes(j)&&!s.f.includes(j)))}
  if(s.o.length===71)s.over=0;return true},
 view:s=>({c:range(81).map(i=>s.o.includes(i)?mineNear(s,i):s.over!==null&&s.m.includes(i)?'x':s.f.includes(i)?'f':null),mode:s.mode,nf:s.f.length,msg:`Orties à trouver : ${10-s.f.length}`}),
 fin:(v,g)=>g.over===0?'Jardin nettoyé, bravo !':'Aïe, une ortie !',
 draw:(v,g)=>`<div class="grid mines">${v.c.map((c,i)=>`<button data-f="${i}" ${g.over===null&&typeof c!=='number'?`data-m="${i}"`:''} class="${typeof c==='number'?'open n'+c:c==='x'?'boom':''}" aria-label="Case ${i+1}${c==='f'?', drapeau':''}">${c==='f'?'⚑'+TX:c==='x'?'✱':c||''}</button>`).join('')}</div>${g.over===null?`<div class="end">${btn('mode',v.mode?'Mode : drapeau ⚑'+TX:'Mode : creuser',v.mode?'':'alt')}</div>`:''}`},

sudoku:{cat:4,np:[1,1],nom:'Sudoku',desc:'Complète la grille de 1 à 9.',ico:'<path d="M9 9h34v34H9zM20 9v34M32 9v34M9 20h34M9 32h34" fill="none" stroke="#2b2a3f" stroke-width="3"/>',
 regle:'Chaque ligne, chaque colonne et chaque carré de 3 × 3 doit contenir les chiffres de 1 à 9, une seule fois. Touche une case, puis un chiffre. Les doublons s’affichent en rouge.',
 init:()=>{const b=sudNew();return{b,f:b.map(x=>x>0),sel:null}},
 move(s,p,m){m=String(m);const k=+m.slice(1);if(m[0]==='s'&&isCell(k,81)&&!s.f[k]){s.sel=k;return true}
  if(m[0]!=='n'||!isCell(k,10)||s.sel===null)return false;s.b[s.sel]=k;if(s.b.every(x=>x)&&!sudBad(s.b).length)s.over=0;return true},
 view:s=>({b:s.b,f:s.f,sel:s.sel,bad:sudBad(s.b),msg:`Cases à remplir : ${s.b.filter(x=>!x).length}`}),fin:()=>'Grille complète, bravo !',
 draw:(v,g)=>`<div class="sud">${v.b.map((x,i)=>`<button data-f="${i}" ${v.f[i]||g.over!==null?'':`data-m="s${i}"`} class="${v.f[i]?'fix':''} ${v.sel===i?'sel':''} ${v.bad.includes(i)?'bad':''} ${i%9%3===2&&i%9<8?'rb':''} ${(i/9|0)%3===2&&i<72?'bb':''}" aria-label="Ligne ${(i/9|0)+1}, colonne ${i%9+1}, ${x||'vide'}">${x||''}</button>`).join('')}</div>${g.over===null?`<div class="keys k5">${range(9).map(i=>`<button ${v.sel===null?'':`data-m="n${i+1}"`} data-f="n${i+1}">${i+1}</button>`).join('')}<button ${v.sel===null?'':'data-m="n0"'} aria-label="Effacer">⌫</button></div>`:''}`},

taquin:{cat:4,np:[1,1],nom:'Taquin',desc:'Remets les quinze pièces dans l’ordre.',ico:'<rect x="8" y="8" width="17" height="17" rx="3" fill="#c8402f"/><rect x="27" y="8" width="17" height="17" rx="3" fill="#14736f"/><rect x="8" y="27" width="17" height="17" rx="3" fill="#2f5d8a"/>',
 regle:'Touche une pièce à côté du trou pour la faire glisser. Range les nombres de 1 à 15, avec le trou en bas à droite.',
 init(){const b=[...range(15).map(i=>i+1),0];let e=15,l=-1;for(let k=0;k<160;k++){const o=near4(e,4).filter(x=>x!==l),t=o[rnd(o.length)];b[e]=b[t];b[t]=0;l=e;e=t}return{b,c:0}},
 move(s,p,m){const e=s.b.indexOf(0);if(!isCell(m,16)||!near4(e,4).includes(m))return false;s.b[e]=s.b[m];s.b[m]=0;s.c++;if(s.b.every((x,i)=>x===(i+1)%16))s.over=0;return true},
 view:s=>({b:s.b,c:s.c,ok:s.over===null?near4(s.b.indexOf(0),4):[],msg:`Coups : ${s.c}`}),fin:v=>`Bravo, en ${v.c} coups !`,
 draw:v=>`<div class="grid taq">${v.b.map((x,i)=>x?`<button data-f="${i}" ${v.ok.includes(i)?`data-m="${i}"`:''} class="${x===i+1?'bon':''}">${x}</button>`:'<div></div>').join('')}</div>`},

lumieres:{cat:4,np:[1,1],nom:'Éteins tout',desc:'Éteins toutes les lumières.',ico:'<circle cx="26" cy="22" r="12" fill="#f2b632"/><path d="M21 37h10M22 42h8" stroke="#2b2a3f" stroke-width="3"/>',
 regle:'Toucher une lampe l’allume ou l’éteint, ainsi que ses voisines du haut, du bas, de gauche et de droite. Éteins-les toutes.',
 init(){const b=Array(25).fill(false);do shuffle(range(25)).slice(0,6).forEach(i=>[i,...near4(i,5)].forEach(j=>b[j]=!b[j]));while(!b.some(x=>x));return{b,c:0}},
 move(s,p,m){if(!isCell(m,25))return false;[m,...near4(m,5)].forEach(j=>s.b[j]=!s.b[j]);s.c++;if(!s.b.some(x=>x))s.over=0;return true},
 view:s=>({b:s.b,c:s.c,msg:`Coups : ${s.c}`}),fin:v=>`Tout est éteint, en ${v.c} coups !`,
 draw:(v,g)=>`<div class="grid lum">${v.b.map((x,i)=>`<button data-f="${i}" ${g.over===null?`data-m="${i}"`:''} class="${x?'on':''}" aria-label="Lampe ${i+1} ${x?'allumée':'éteinte'}"></button>`).join('')}</div>`},

solitaire:{cat:4,np:[1,1],nom:'Solitaire',desc:'Saute les billes jusqu’à la dernière.',ico:[[26,12],[12,26],[26,26],[40,26],[26,40]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5.5" fill="${i===2?'#d3b286':'#2f5d8a'}"/>`).join(''),
 regle:'Une bille saute par-dessus sa voisine pour arriver dans un trou vide : la bille sautée disparaît. Touche une bille, puis le trou. Essaie de n’en laisser qu’une !',
 init:()=>({b:range(49).map(i=>PEG(i)?(i===24?0:1):null)}),
 move(s,p,m){const k=String(m).split('-').map(Number);if(!pegMoves(s.b).some(x=>x[0]===k[0]&&x[1]===k[1]))return false;s.b[k[0]]=0;s.b[(k[0]+k[1])/2]=0;s.b[k[1]]=1;if(!pegMoves(s.b).length)s.over=s.b.filter(x=>x===1).length===1?0:'nul';return true},
 view:s=>({b:s.b,moves:s.over===null?pegMoves(s.b):[],nb:s.b.filter(x=>x===1).length,msg:`Billes : ${s.b.filter(x=>x===1).length}`}),
 tap:tapSel,fin:v=>v.nb===1?'Une seule bille, magnifique !':`Il reste ${v.nb} billes, essaie encore !`,
 draw:v=>`<div class="grid pegs">${v.b.map((x,i)=>{if(x===null)return'<div></div>';const sel=loc.sel,to=sel!==undefined&&v.moves.some(m=>m[0]===sel&&m[1]===i),can=v.moves.some(m=>m[0]===i);return`<button data-f="${i}" ${to?`data-m="${sel}-${i}"`:can?`data-l="${i}"`:''} class="${x?'b':''} ${sel===i?'sel':''} ${to?'to':''} ${can?'can':''}" aria-label="${x?'Bille':'Trou'} ${i+1}"></button>`}).join('')}</div>`},

tours:{cat:4,np:[1,1],nom:'La tour à déménager',desc:'Déplace la tour, disque par disque.',ico:'<path d="M26 8v34" stroke="#8a5a35" stroke-width="4"/><rect x="18" y="16" width="16" height="7" rx="3" fill="#c8402f"/><rect x="13" y="25" width="26" height="7" rx="3" fill="#f2b632"/><rect x="8" y="34" width="36" height="7" rx="3" fill="#14736f"/>',
 regle:'Amène toute la tour sur le piquet de droite. Un seul disque à la fois, et jamais un grand sur un plus petit. Touche le piquet de départ, puis celui d’arrivée. Le minimum est de 15 coups.',
 init:()=>({t:[[4,3,2,1],[],[]],sel:null,c:0}),
 move(s,p,m){if(!isCell(m,3))return false;if(s.sel===null){if(!s.t[m].length)return false;s.sel=m;return true}
  const a=s.t[s.sel],b=s.t[m];if(m===s.sel){s.sel=null;return true}if(b.length&&b.at(-1)<a.at(-1)){s.sel=null;return true}b.push(a.pop());s.sel=null;s.c++;if(s.t[2].length===4)s.over=0;return true},
 view:s=>({t:s.t,sel:s.sel,c:s.c,msg:`Coups : ${s.c}`}),fin:v=>v.c===15?'Parfait, en 15 coups !':`Bravo, en ${v.c} coups !`,
 draw:(v,g)=>`<div class="pad han">${v.t.map((t,i)=>`<button ${g.over===null?`data-m="${i}"`:''} data-f="${i}" class="${v.sel===i?'sel':''}" aria-label="Piquet ${i+1}, ${t.length} disques">${t.map((d,k)=>`<i style="width:${20+d*19}%;background:${P[d-1]};${v.sel===i&&k===t.length-1?'transform:translateY(-22px)':''}"></i>`).join('')}</button>`).join('')}</div>`}
});
CATS.push('Casse-têtes et jeux solo');
