/* Đồng bộ Firebase cho app Km. Mọi dữ liệu nằm dưới nút "km"; không đụng dữ liệu app Đầu Máy.
   Mỗi chuyến / sửa chữa / ký hiệu là một bản ghi riêng nên hai người nhập không đè nhau.
   Mục chưa gửi được giữ trên máy (pend) và gửi lại khi có mạng hoặc khi mở lại app. */
const FB={apiKey:"AIzaSyCfnvbtW7LXE8QkiBAU_LyHXHvVh7OSoeE",authDomain:"kmdaumay.firebaseapp.com",databaseURL:"https://kmdaumay-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"kmdaumay",appId:"1:915072484134:web:e24b63221d0c68653f77e7"};
const META=['id','loai','doi','tt','tram','base','kdtg','dkdm','avg'];
let db,auth,me=null,remote={},pend={},shadow={},flying={},ready=false,online=false,fail='',ref=null;
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const lsPut=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){say('Bộ nhớ máy đầy, hãy giữ mạng để gửi dữ liệu')}};
const put=(o,k,v)=>{if(v!=null&&!(Array.isArray(v)&&!v.length))o[k]=JSON.stringify(v)};
function flatLoco(id,m){const o={};if(!m)return o;META.forEach(f=>put(o,`locos/${id}/${f}`,m[f]));(m.ev||[]).forEach(e=>put(o,`ev/${id}/${e.k}`,e));return o}
function flatCfg(c){const o={};['st','sym','tr','avg'].forEach(f=>put(o,'cfg/'+f,c[f]));return o}
function flatRemote(v){const o={};v=v||{};for(const id in v.locos||{})for(const f in v.locos[id])put(o,`locos/${id}/${f}`,v.locos[id][f]);
 for(const id in v.ev||{})for(const k in v.ev[id])put(o,`ev/${id}/${k}`,v.ev[id][k]);for(const f in v.cfg||{})put(o,'cfg/'+f,v.cfg[f]);return o}
function build(){const all={...remote,...pend},raw={},ev={},c=structuredClone(DEFCFG);
 for(const p in all){if(all[p]==null)continue;const [t,a,b]=p.split('/'),v=JSON.parse(all[p]);
  if(t==='locos')(raw[a]=raw[a]||{})[b]=v;else if(t==='ev')(ev[a]=ev[a]||[]).push(v);else c[a]=v}
 const n={};for(const id in raw){const m=raw[id];if(!LIM[m.loai]||!m.base)continue;n[id]={doi:'',kdtg:'',dkdm:'',...m,id,ev:(ev[id]||[]).sort((x,y)=>x.k-y.k)}}
 c.st=Object.values(c.st).map(s=>({...s,p:s.p??null}));L=n;cfg=c;shadow=flatCfg(cfg);for(const id in L)Object.assign(shadow,flatLoco(id,L[id]))}
function status(){const n=Object.keys(pend).length;$('sync').textContent=!me?'Chưa đăng nhập':fail?fail:!ready?'Đang tải dữ liệu…':(online?(n?'Đang gửi '+n+' mục…':'Đã đồng bộ'):'Mất mạng'+(n?' · '+n+' mục chưa gửi':''))+' · '+userName()}
const userName=()=>me?String(me.email||'').split('@')[0]:'';
function flush(){for(const p in pend){const v=pend[p],uid=me.uid;if(flying[p]===v)continue;flying[p]=v;
 ref.child(p).set(v==null?null:JSON.parse(v)).then(()=>{if(!me||me.uid!==uid)return;if(pend[p]===v){delete pend[p];if(v==null)delete remote[p];else remote[p]=v;lsPut('kmdm_pend_'+uid,pend)}delete flying[p];fail='';status()})
 .catch(e=>{fail='Máy chủ từ chối ghi: '+(e.code||e.message);status()})}status()}
save=function(id){if(!ready)return say('Chưa tải xong dữ liệu, chưa lưu được');
 undoHook(id);
 const now=id?flatLoco(id,L[id]):flatCfg(cfg),mine=p=>id?p.startsWith(`locos/${id}/`)||p.startsWith(`ev/${id}/`):p.startsWith('cfg/');
 for(const p in shadow)if(mine(p)&&!(p in now)){pend[p]=null;delete shadow[p]}
 for(const p in now)if(shadow[p]!==now[p])pend[p]=shadow[p]=now[p];
 lsPut('kmdm_pend_'+me.uid,pend);flush()};
const basePush=push;push=function(e){e.by=userName();e.uid=me.uid;e.ts=Date.now();basePush(e)};
function show(){const a=document.activeElement;if(!a||!/INPUT|TEXTAREA|SELECT/.test(a.tagName))draw()}
function draw(){status();if(!me){$('nav').innerHTML='';$('main').innerHTML=`<div class="card"><h3>Đăng nhập</h3><p class="mut">Dùng tài khoản app Km Đầu Máy.</p><label>Email</label><input id="em" type="email" autocomplete="username"><label>Mật khẩu</label><input id="pw" type="password" autocomplete="current-password" onkeydown="if(event.key==='Enter')login()"><p><button class="p" style="width:100%" onclick="login()">Đăng nhập</button></p></div>`;return}
 if(!ready){$('nav').innerHTML='';$('main').innerHTML=`<div class="card">${fail?`<p>${h(fail)}</p><p class="mut">Gửi mã này cho quản trị viên để cấp quyền:</p><p><b style="word-break:break-all">${h(me.uid)}</b></p>`:'<p>Đang tải dữ liệu… Lần đầu cần có mạng.</p>'}<button onclick="logout()">Đăng xuất</button></div>`;return}
 baseRender()}
const baseRender=render,baseSet=set;
render=function(){if(me&&ready)baseRender();else draw()};
set=function(){return(ADMIN?baseSet():'')+`<div class="card"><h3>Tài khoản</h3><p class="mut">${h(me.email)}${ADMIN?'. Quản trị viên: sửa được mọi dữ liệu, mọi thay đổi áp dụng cho tất cả người dùng.':'. Bạn xem được mọi dữ liệu, nhập chuyến và ký hiệu ở tab Nhập km, và chỉ sửa hoặc xóa được mục do chính bạn nhập trong 30 phút. Các mục khác do quản trị viên sửa.'}</p><button onclick="two(this,logout)">Đăng xuất</button></div>`};
function login(){auth.signInWithEmailAndPassword($('em').value.trim(),$('pw').value).catch(e=>say('Không đăng nhập được: '+(e.code||e.message)))}
function logout(){auth.signOut()}
function onUser(u){if(ref)ref.off();ref=null;me=u;ready=false;UID=u?u.uid:'';ADMIN=u?lsGet('kmdm_admin_'+u.uid)===true:false;fail='';remote={};pend={};flying={};L={};cfg=structuredClone(DEFCFG);KF={};draft={};
 if(!u)return draw();
 pend=lsGet('kmdm_pend_'+u.uid)||{};const c=lsGet('kmdm_cache_'+u.uid);if(c){remote=c;ready=true;build()}draw();
 ref=db.ref('km');
 db.ref('kmAdmins/'+u.uid).once('value').then(x=>{const a=x.val()===true;lsPut('kmdm_admin_'+u.uid,a);if(a!==ADMIN){ADMIN=a;if(ready)render()}}).catch(()=>{});
 ref.on('value',s=>{remote=flatRemote(s.val());lsPut('kmdm_cache_'+u.uid,remote);const first=!ready;ready=true;fail='';build();first?draw():show();status()},
  e=>{ready=false;remote={};try{localStorage.removeItem('kmdm_cache_'+u.uid)}catch(x){}fail='Tài khoản chưa được cấp quyền xem dữ liệu km.';draw()});
 flush()}
function start(){if(typeof firebase==='undefined'){$('sync').textContent='Không tải được thư viện. Kiểm tra mạng rồi mở lại.';return}
 firebase.initializeApp(FB);db=firebase.database();auth=firebase.auth();
 db.ref('.info/connected').on('value',s=>{online=!!s.val();status()});auth.onAuthStateChanged(onUser)}
start();
