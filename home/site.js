'use strict';
const q = s => document.querySelector(s);
const all = s => document.querySelectorAll(s);
const media = new URL('media/', document.currentScript.src);
const movie = q('#movie video');
const photo = q('#photo img');

function showPicture(src, alt, gift) {
  q('#photo').classList.toggle('reward', gift);
  photo.src = src;
  photo.alt = alt;
  q('#photo').showModal();
}

q('.lang').addEventListener('click', () => {
  q('#languages').showModal();
  q('[aria-current="page"]').focus();
});
q('[aria-current="page"]').addEventListener('click', event => {
  event.preventDefault();
  q('#languages').close();
});
all('[aria-controls="movie"]').forEach(button => {
  button.addEventListener('click', () => {
    if (!movie.hasAttribute('src')) movie.src = movie.dataset.src;
    q('#movie').showModal();
    movie.play().catch(() => {});
  });
});
q('#movie').addEventListener('close', () => movie.pause());
all('dialog').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
});
all('.album button').forEach(button => {
  const img = button.querySelector('img');
  button.addEventListener('click', () => showPicture(img.src, img.alt, false));
});

// 목록은 게임의 미리보기를 쓰고 원본은 확대할 때만 불러온다.
function selectFriend(button) {
  all('.pick button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  q('#which').textContent = button.dataset.title;
  for (const shelf of all('.shelf')) {
    const kind = shelf.dataset.kind;
    const items = [];
    for (let i = 1; i <= Number(shelf.dataset.count); i++) {
      const id = button.dataset.key + '-' + kind + '-' + i;
      const item = document.createElement('button');
      const label = kind === 'prop' ? button.dataset['prop' + i] : shelf.querySelector('h4').textContent + ' ' + i;
      const img = new Image();
      img.alt = '';
      img.loading = 'lazy';
      img.src = new URL('thumbs/' + id + '.png', media);
      item.append(img);
      if (kind === 'prop') item.append(label);
      item.setAttribute('aria-label', q('#gifts').dataset.zoom.replace('@', label));
      item.addEventListener('click', () => showPicture(new URL(id + '.webp', media), label, true));
      items.push(item);
    }
    shelf.querySelector('.items').replaceChildren(...items);
  }
}
all('.pick button').forEach(b => b.addEventListener('click', () => selectFriend(b)));
selectFriend(q('.pick button[aria-pressed=true]'));

// 피크닉 장면은 화면 크기가 달라질 때만 다시 그린다.
const land=q('.land'),scene=q('.scene'),cv=q('#world'),ctx=cv.getContext('2d');
let still=matchMedia('(prefers-reduced-motion:reduce)').matches,actors=[],tick=0;
const pause=q('.pause');
function label(){pause.textContent=still?'▶':'Ⅱ';pause.setAttribute('aria-label',still?pause.dataset.play:pause.dataset.pause)}
label();pause.onclick=()=>{still=!still;label();syncAnimation()};
function draw(){
 const width=land.clientWidth,height=land.clientHeight,small=width<610,mid=!small&&width<915,unit=small?2:3;
 const W=cv.width=Math.ceil(width/unit),H=cv.height=Math.ceil(height/unit),y0=H-Math.floor((small?102:mid?136:155)/unit);
 let seed=20;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function oval(x,y,a,b,c){for(let k=-b;k<=b;k++){let r=Math.round(a*Math.sqrt(1-(k/b)**2));box(x-r,y+k,2*r+1,1,c)}}
 let sky=ctx.createLinearGradient(0,0,0,y0);sky.addColorStop(0,'#95daf8');sky.addColorStop(.61,'#c9f1ff');sky.addColorStop(1,'#fff7db');box(0,0,W,H,sky);
 function puff(x,y,s){
 let p=[[-14,0,8,3],[-7,-3,9,6],[1,-6,9,9],[9,-2,7,5],[15,0,6,3]];
 for(let j=2;j>=0;j--)for(let [a,b,r,t] of p)oval(x+a*s,y+(b+j)*s,Math.round(r*s),Math.round(t*s),['#fffdf6','#fff3eb','#f3e9f1'][j]);box(x-19*s,y+2*s,38*s,3*s,'#f9f0f0');box(x-19*s,y,38*s,3*s,'#fffdf6')
 }
 puff(W*.09,small?19:28,small?.5:1);puff(W*.98,small?61:54,1.5);puff(W*.81,small?10:17,.56);puff(0,small?65:65,1.6);
 for(let [x,y] of [[.18,.39],[.87,.27],[.245,.132],[.71,.42],[.08,.12],[.92,.19]]){box(W*x-2,H*y,5,1,'#fffde0');box(W*x,H*y-2,1,5,'#fffde0')}
 for(let j=0;j<2;j++)for(let x=0;x<W;x++){
 const a=Math.round(y0-9+6*Math.sin(x/23+3*j)+5*Math.sin(x/43+4*j)+j*6);
 box(x,a,1,H-a,j?'#bedb82':'#abdaab');box(x,a,1,2,j?'#d8eb99':'#cfedbd')}
 for(let x=-5;x<W+5;x+=6){let b=3+Math.floor(random()*7);oval(x,y0-2,7,b,'#81b46c');oval(x,y0-4,6,b-1,'#a4cb70');box(x-1,y0-b-2,3,1,'#d0e987')}
 box(0,y0,W,H-y0,'#c7df78');box(0,y0,W,3,'#b3d265');
 for(let i=0;i<W*.9;i++){let x=random()*W,y=y0+random()*(H-y0);box(x,y,1+random()*4,1,random()>.5?'#ddea8b':'#aacc60')}
 for(let j=0;j<2;j++){
 let start=j?Math.round(W*.66):-5;for(let x=start;x<start+W*.38;x+=10){
 box(x,y0-9,11,3,'#c48f60');box(x,y0-9,11,1,'#fae1a8');box(x,y0-3,11,3,'#c48f60');box(x,y0-3,11,1,'#fce5ac');
 box(x,y0-12,5,16,'#b38051');box(x+1,y0-13,3,16,'#ffdf9f');box(x+1,y0-12,1,14,'#fff0c2');box(x+2,y0-8,1,1,'#ad734d')}}
 function flower(x,y,c){box(x,y,1,4,'#86af53');box(x-1,y+2,3,1,'#89b451');box(x-1,y-2,3,5,c);box(x-2,y-1,5,3,c);box(x,y,1,1,'#f3aa36')}
 for(let j=0;j<W/5;j++){let x=random()*W,y=y0+4+random()*(H-y0-5);flower(x,y,['#fffde0','#ffb7ab','#fffbe2','#ffee8a'][j%4])}
 const center=Math.floor(W/2),rug=Math.round(Math.min(width*.37,270)/unit);
 for(let y=H-(small?38:32);y<H-4;y++){
 let f=(y-H+(small?38:32))/(small?34:28),r=Math.round(rug*(.74+f*.26));
 for(let x=-r;x<r;x++){
 let a=Math.floor((x/r+1)*10)%2,b=Math.floor(f*6)%2;
 box(x+center,y,1,1,Math.abs(x)>=r-1||y===H-5?'#e88776':['#fff4dc','#ffd5bf','#ffaba6'][a+b])}}
 for(let i=-rug;i<rug;i+=3)box(i+center,H-4,2,1,'#fff4d7')
 scene.replaceChildren();actors=[];
 function make(cls,x,y,w){let el=document.createElement(cls==='art'?'img':'div');el.className=cls;el.style.width=w+'px';el.style.left=Math.round(x-w/2)+'px';el.style.bottom=Math.round(y)+'px';scene.append(el);return el}
 function prop(name,x,y,w){let el=make('art',x,y,w);el.src=new URL(name+'.webp',media);el.alt=''}
 function shade(x,y,w){let el=make('shadow',x,y,w);el.style.height=Math.round(w*.14)+'px'}
 function actor(name,x,y,div){
 const data=anims[name],w=Math.round(data.w/div),h=Math.round(data.h/div);
 let el=make('actor',x,y-Math.round(data.b/div),w);el.style.height=h+'px';
 let im=new Image();im.alt='';im.src=new URL(data.src,media);im.style.width=Math.round(data.iw/div)+'px';el.append(im);
 actors.push({im,div,data,el,frame:-1})
 }
 let s=width/2;
 if(!small){
 prop('SmallTent',-s*.68,mid?73:84,mid?140:192);
 prop('SmallBush',s*.85,65,mid?97:161);
 prop('SmallChair',s*.67,mid?87:104,mid?95:117);
 prop('SmallTable',s*.64,54,mid?96:132);
 prop('FlowerVase',s*.64,mid?103:126,mid?54:66);
 prop('FlowerPatch',-s*.94,34,mid?100:146);prop('FlowerPatch',s*.94,25,mid?100:127);
 prop('PicnicBasket',-s*(mid?.61:.56),17,mid?85:125);
 prop('Mug',s*(mid?.53:.51),14,mid?54:77);
 prop('Mushroom',-s*.80,7,mid?52:68);
 }else{
 prop('SmallBush',-s*.95,43,77);prop('FlowerPatch',s*.98,36,72);
 prop('PicnicBasket',-s*.80,5,48);prop('Mug',s*.65,8,31)}
 const d=small?(width<348?5:4):mid?3:2;
 const bx=small?Math.min(width*.26,110):mid?117:166,by=small?36:mid?50:54;
 let cd=small?(width<348?6:5):mid?4:3;
 shade(-bx,by-7,Math.round(402/cd));shade(bx,by-7,Math.round(393/cd));shade(0,small?13:22,Math.round(332/d));
 actor('cat',-bx,by,cd);actor('cloud',bx,by+(small?17:32),cd);
 actor('basic',0,small?20:33,d);
 paint();
}
const anims = {
  "basic": {
    "src": "basic-idle.webp",
    "iw": 2048,
    "w": 512,
    "h": 512,
    "b": 126,
    "pos": [
      [
        0,
        0
      ],
      [
        512,
        0
      ],
      [
        1024,
        0
      ],
      [
        1536,
        0
      ],
      [
        0,
        512
      ],
      [
        512,
        512
      ],
      [
        1024,
        512
      ],
      [
        1536,
        512
      ]
    ],
    "fps": 8.0
  },
  "cat": {
    "src": "cat-idle.webp",
    "iw": 1923,
    "w": 480,
    "h": 960,
    "b": 305,
    "pos": [
      [
        0,
        0
      ],
      [
        481,
        0
      ],
      [
        962,
        0
      ],
      [
        1443,
        0
      ],
      [
        0,
        961
      ],
      [
        481,
        961
      ]
    ],
    "fps": 4.5
  },
  "cloud": {
    "src": "cloud-idle.webp",
    "iw": 1923,
    "w": 480,
    "h": 720,
    "b": 237,
    "pos": [
      [
        0,
        0
      ],
      [
        481,
        0
      ],
      [
        962,
        0
      ],
      [
        1443,
        0
      ],
      [
        0,
        721
      ]
    ],
    "fps": 5.0
  }
};
function paint(){for(const a of actors){let i=Math.floor(tick*a.data.fps/1000)%a.data.pos.length;if(i===a.frame)continue;a.frame=i;let [x,y]=a.data.pos[i];a.im.style.left=-Math.round(x/a.div)+'px';a.im.style.top=-Math.round(y/a.div)+'px'}}
// 화면 밖이거나 일시정지한 동안에는 프레임 갱신을 멈춘다.
let running = 0;
let inView = false;
let last = 0;
function play(ms) {
  // 첫 프레임의 시각이 재생 요청보다 앞서도 음수 프레임이 생기지 않게 한다.
  tick += Math.max(0, Math.min(100, ms - last));
  last = ms;
  paint();
  running = requestAnimationFrame(play);
}
function syncAnimation() {
  cancelAnimationFrame(running);
  if (inView && !still && !document.hidden) {
    last = performance.now();
    running = requestAnimationFrame(play);
  }
}
new ResizeObserver(draw).observe(land);
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncAnimation();
}).observe(land);
document.addEventListener('visibilitychange', syncAnimation);
