// Polar sweep in object space. The elliptical section rolls three half-turns.
// Its two axes, center radius and axial displacement vary independently.
const shape = `
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 spine(float a){
 return vec2(1.+.118*cos(3.*a-.8)+.065*sin(2.*a+.4),.35*sin(2.*a+.6)-.16*cos(3.*a));
}
float roll(float a){return 1.5*a+.42*sin(2.*a-.2)+.55;}
vec2 axes(float a){return vec2(.49+.105*sin(3.*a+1.),.215+.06*cos(2.*a-.5));}
float pleat(float a,float b){return 1.+.115*sin(4.*b-3.*a)+.045*sin(8.*b-5.*a+.9);}
vec3 sweep(float a,float b){
 vec2 rz=spine(a)+rot(roll(a))*(axes(a)*vec2(cos(b),sin(b))*pleat(a,b));
 return vec3(rz.x*cos(a),rz.x*sin(a),rz.y);
}
// Distance estimator in the twisted polar domain, scaled by the minor radius.
float sdf(vec3 p){
 float a=atan(p.y,p.x+.000001);
 vec2 q=rot(-roll(a))*(vec2(length(p.xy),p.z)-spine(a))/axes(a);
 return (length(q)-pleat(a,atan(q.y,q.x+.000001)))*axes(a).y;
}
`
export const bake =
  shape +
  `
uniform sampler2D seed;
uniform float normalPass;
void main(){
 vec4 rnd=texture2D(seed,v);
 float a=6.283185*rnd.x;
 float b=rnd.y*6.283185+1.5*a+.14*sin(4.*a+6.283185*rnd.y*4.);
 vec3 p=sweep(a,b);
 if(normalPass>.5){
   vec3 e=vec3(.001,0.,0.);
   vec3 grad=vec3(sdf(p+e.xyy)-sdf(p-e.xyy),sdf(p+e.yxy)-sdf(p-e.yxy),sdf(p+e.yyx)-sdf(p-e.yyx));
   gl_FragColor=vec4(grad/max(.000001,length(grad)),rnd.w);
 }else gl_FragColor=vec4(p,rnd.z);
}`
export const simulation =
  shape +
  `
uniform sampler2D original,previous,normals,velocity,density;
uniform mat4 clip;
uniform mat3 toLocal;
uniform vec2 span;
uniform float time,activity,dt;
// Curl of a cyclic trigonometric vector potential.
vec3 curlNoise(vec3 p){
 vec3 c=cos(p+sin(p.yzx));return c*cos(p.yzx)-c.zxy;
}
void main(){
 vec4 home=texture2D(original,v);
 vec3 p=texture2D(previous,v).xyz;
 vec3 n=texture2D(normals,v).xyz;
 vec3 flow=curlNoise(4.5*home.xyz+vec3(.52,-.37,.25)*time);
 vec3 tang=flow-n*dot(flow,n);
 vec3 desired=home.xyz+.018*tang+.014*sin(time*.8+home.y*4.+home.z*5.)*n;
 vec3 delta=(desired-p)*4.3-n*clamp(sdf(p),-.22,.22)*2.1;
 if(activity>0.){
   vec4 ndc=clip*vec4(p,1.);
   vec2 uv=ndc.xy/max(.01,ndc.w)*.5+.5;
   vec2 w=texture2D(velocity,uv).xy;
   float ink=texture2D(density,uv).x*activity;
   vec3 force=toLocal*vec3(w*span, .5*sin(home.w*48.)*length(w));
   delta+=5.8*ink*force/(2.+length(force));
 }
 vec3 next=p+delta*dt;
 vec3 offset=next-home.xyz;
 gl_FragColor=vec4(home.xyz+offset*min(1.,.51/max(.001,length(offset))),home.w);
}`
export const vertex = `
uniform sampler2D positions,normals;
uniform float boost;uniform float progress,clockTime,pointScale,scroll;
varying mediump vec3 tint;
void main(){
 vec4 state=texture2D(positions,position.xy);
 vec4 data=texture2D(normals,position.xy);
 float r=state.w,k=data.w,f=position.z;
 vec3 n=data.xyz;
 vec3 p=state.xyz;
 float loose=pow(r,12.);
 float phase=k*54.+r*491.;
 float spread=.001+.37*loose;
 vec3 dir=vec3(sin(phase),cos(phase*1.61),sin(phase*2.35));
 p+=spread*(n*(.35+.65*sin(phase+clockTime*.36))+dir*.34);
 float enter=smoothstep(.0,.68,progress-.32*k);
 float scatter=1.-enter+scroll*scroll*.48;
 p+=scatter*(dir*(1.+r*2.)+.5*n);
 float spin=scatter*(k+.4)*1.5;
 p.xy=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p.xy;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 vec3 normal=normalMatrix*n;
 float view=dot(normal,normalize(-mv.xyz));
 float rim=pow(1.-clamp(abs(view),0.,1.),2.);
 float light=max(0.,dot(normal,vec3(-.44,.78,.44)));
 float key=pow(light,4.);
 float shine=pow(max(0.,dot(normal,vec3(.83,-.35,.43))),8.);
 float face=smoothstep(-.3,.24,view);
 float depth=clamp(.65+.43*(modelViewMatrix*vec4(state.xyz,0.)).z,.23,1.1);
 float lum=(.12+.40*light+.66*key+.56*shine+.22*rim)*(.20+.80*face)*depth;
 float spark=smoothstep(.952,1.,k);
 float thread=.55+.45*pow(.5+.5*sin(f*238.761),2.);
 float brightness=(lum*thread*(.55+k)+.185*spark+.11*loose)*mix(.14,1.,enter)*smoothstep(0.,.26,progress);
 vec3 silver=mix(vec3(.83,.86,.96),vec3(1.,.99,.98),light);
 tint=mix(silver,vec3(.65,.55,1.),.58*smoothstep(.972,1.,r))*brightness*boost;
 gl_PointSize=clamp(pointScale*(.75+.51*k+.37*spark)*8./max(1.,-mv.z),1.,15.);
}`
export const fragment = `
varying mediump vec3 tint;
void main(){
 mediump vec2 d=gl_PointCoord*2.-1.;
 mediump float rr=dot(d,d);

 mediump float sphere=sqrt(max(0.,1.-rr));
 mediump float intensity=smoothstep(0.,.85,sphere)*(.45+.55*sphere-.19*d.y);
 gl_FragColor=vec4(tint,intensity);
}`
