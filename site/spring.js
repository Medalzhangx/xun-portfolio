/* Shared physical springs. Native document coordinates remain the source of truth. */
const reduce=matchMedia('(prefers-reduced-motion:reduce)'),active=new Set();
let frame=0,lastTime=0;
export const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function integrate(position,velocity,target,dt,stiffness=180,damping=25,mass=1){
 const time=clamp(dt,0,.25);if(!time)return {position,velocity};
 const x=position-target,a=damping/(2*mass),discriminant=a*a-stiffness/mass;
 let displacement,nextVelocity;
 if(Math.abs(discriminant)<1e-8){const linear=velocity+a*x,decay=Math.exp(-a*time);displacement=(x+linear*time)*decay;nextVelocity=(linear-a*(x+linear*time))*decay;}
 else if(discriminant<0){const frequency=Math.sqrt(-discriminant),decay=Math.exp(-a*time),cos=Math.cos(frequency*time),sin=Math.sin(frequency*time),linear=(velocity+a*x)/frequency;displacement=decay*(x*cos+linear*sin);nextVelocity=decay*(-a*(x*cos+linear*sin)-x*frequency*sin+linear*frequency*cos);}
 else{const frequency=Math.sqrt(discriminant),r1=-a+frequency,r2=-a-frequency,c1=(velocity-r2*x)/(r1-r2),c2=x-c1,first=c1*Math.exp(r1*time),second=c2*Math.exp(r2*time);displacement=first+second;nextVelocity=r1*first+r2*second;}
 return {position:target+displacement,velocity:nextVelocity};
}
function tick(time){frame=0;const dt=lastTime?Math.min((time-lastTime)/1000,.25):1/60;lastTime=time;for(const spring of [...active])spring.step(dt);if(active.size)frame=requestAnimationFrame(tick);else lastTime=0;}
function schedule(){if(!frame)frame=requestAnimationFrame(tick);}
export function createSpring(initial,onUpdate,{stiffness=180,damping=25,mass=1,precision=.03}={}){
 const values={...initial},target={...initial},velocity=Object.fromEntries(Object.keys(initial).map(key=>[key,0]));
 const spring={values,target,velocity,get running(){return active.has(spring);},
 to(next,{immediate=false}={}){Object.assign(target,next);if(immediate||reduce.matches){spring.finish();return;}active.add(spring);schedule();},
 step(dt){let settled=true;for(const key of Object.keys(values)){const next=integrate(values[key],velocity[key],target[key],dt,stiffness,damping,mass);values[key]=next.position;velocity[key]=next.velocity;if(Math.abs(target[key]-values[key])>precision||Math.abs(velocity[key])>precision*10)settled=false;}if(settled){spring.finish();return;}onUpdate({...values});},
 finish(){for(const key of Object.keys(values)){values[key]=target[key];velocity[key]=0;}active.delete(spring);onUpdate({...values});},
 stop(){active.delete(spring);for(const key of Object.keys(values))velocity[key]=0;},
 reset(next){spring.stop();Object.assign(values,next);Object.assign(target,next);onUpdate({...values});}};
 return spring;
}
reduce.addEventListener('change',()=>{if(reduce.matches)for(const spring of [...active])spring.finish();});
const samplesCache=new Map();
export function springSamples(stiffness=180,damping=25){const key=stiffness+':'+damping;if(samplesCache.has(key))return samplesCache.get(key);const samples=[0];let position=0,velocity=0,time=0;do{({position,velocity}=integrate(position,velocity,1,1/60,stiffness,damping));samples.push(position);time+=1/60;}while(time<1.8&&(Math.abs(1-position)>.001||Math.abs(velocity)>.008));samples[samples.length-1]=1;const result={samples,duration:time*1000};samplesCache.set(key,result);return result;}
const effects=new WeakMap();
export function animateSpring(element,mapper,{stiffness=180,damping=25,delay=0,duration,fill='backwards'}={}){effects.get(element)?.cancel();if(reduce.matches)return null;const curve=springSamples(stiffness,damping),frames=curve.samples.map((progress,index)=>({...mapper(progress),offset:index/(curve.samples.length-1)}));const effect=element.animate(frames,{duration:duration||curve.duration,delay,easing:'linear',fill});effects.set(element,effect);effect.finished.catch(()=>{});return effect;}
let scrollDriver,scrollMode='';
const scrollMaximum=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight);
export function stopScrollSpring(){scrollDriver?.stop();scrollMode='';}
export function springScrollTo(top,{immediate=false,mode='program'}={}){const target=clamp(top,0,scrollMaximum());if(immediate||reduce.matches){stopScrollSpring();scrollTo({top:target,behavior:'instant'});return;}if(!scrollDriver)scrollDriver=createSpring({y:scrollY},({y})=>scrollTo({top:clamp(y,0,scrollMaximum()),behavior:'instant'}),{stiffness:170,damping:27,precision:.12});if(!scrollMode||scrollMode!==mode)scrollDriver.reset({y:scrollY});scrollMode=mode;scrollDriver.to({y:target});}
function nestedScroll(event){if(document.querySelector('dialog[open]'))return true;for(const node of event.composedPath()){if(!(node instanceof Element)||node===document.body||node===document.documentElement)continue;if(node.matches('input,textarea,select,video,audio,[contenteditable="true"]'))return true;const style=getComputedStyle(node);if(/auto|scroll/.test(style.overflowY)&&node.scrollHeight>node.clientHeight+1){if(event.deltaY<0&&node.scrollTop>0||event.deltaY>0&&node.scrollTop+node.clientHeight<node.scrollHeight-1)return true;}if(/auto|scroll/.test(style.overflowX)&&node.scrollWidth>node.clientWidth+1)return true;}return false;}
let scrollingInitialized=false;
export function initializeInertialScroll(){if(scrollingInitialized)return;scrollingInitialized=true;const fine=matchMedia('(hover:hover) and (pointer:fine)');addEventListener('wheel',event=>{if(reduce.matches||!fine.matches||event.ctrlKey||event.metaKey||event.defaultPrevented||Math.abs(event.deltaX)>Math.abs(event.deltaY)||nestedScroll(event)){stopScrollSpring();return;}const unit=event.deltaMode===1?18:event.deltaMode===2?innerHeight:1,delta=event.deltaY*unit;if(!delta)return;event.preventDefault();const start=scrollMode==='wheel'?scrollDriver.target.y:scrollY;springScrollTo(start+delta,{mode:'wheel'});},{passive:false});addEventListener('keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Tab','Escape'].includes(event.key))stopScrollSpring();});addEventListener('touchstart',stopScrollSpring,{passive:true});addEventListener('pointerdown',event=>{if(event.clientX>=document.documentElement.clientWidth)stopScrollSpring();},{passive:true});addEventListener('popstate',stopScrollSpring);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopScrollSpring();});addEventListener('pageshow',()=>{stopScrollSpring();scrollDriver?.reset({y:scrollY});});}
const railDrivers=new WeakMap();
export function springRailBy(rail,distance){let driver=railDrivers.get(rail);if(!driver){driver=createSpring({x:rail.scrollLeft},({x})=>{rail.classList.toggle('is-spring-scrolling',driver.running);rail.scrollLeft=x;},{stiffness:190,damping:26,precision:.1});railDrivers.set(rail,driver);for(const type of ['pointerdown','touchstart','wheel'])rail.addEventListener(type,()=>{driver.stop();driver.reset({x:rail.scrollLeft});},{passive:true});}if(!driver.running)driver.reset({x:rail.scrollLeft});driver.to({x:clamp(driver.target.x+distance,0,rail.scrollWidth-rail.clientWidth)});}
