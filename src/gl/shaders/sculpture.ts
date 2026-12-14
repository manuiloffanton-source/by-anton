// Polar sweep in object space. The elliptical section rolls three half-turns.
// Its two axes, center radius and axial displacement vary independently.
const shape = `
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 spine(float a){
 return vec2(1.+.118*cos(3.*a-.8)+.065*sin(2.*a+.4),.35*sin(2.*a+.6)-.16*cos(3.*a));
}
float roll(float a){return 1.5*a+.42*sin(2.*a-.2)+.55;}
vec2 axes(float a){return vec2(.49+.105*sin(3.*a+1.),.249+.065*cos(2.*a-.5));}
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
 // A compact core, an inner grain layer and sparse suspended points.
 float loose=pow(r,16.);
 float phase=k*54.+r*491.;
 vec3 dir=vec3(sin(phase),cos(phase*1.61),sin(phase*2.35));
 float shell=.002+.045*r*r;
 p+=n*(.003-shell*(.5+.5*dir.y)+loose*.33*(.42+.58*sin(phase+clockTime*.36)))+dir*(.002+.13*loose);
 // The sweep reaches each angular sector at a different time.
 float enter=1.;
 if(progress<1.){
 float arrival=clamp(.15+.085*p.y-.074*p.x+.105*r,0.,.39);
 enter=smoothstep(0.,.61,progress-arrival);
 }
 float scatter=1.-enter;
 float dissolve=smoothstep(.28,.95,scroll);
 if(scatter+dissolve>0.){
 float spin=scatter*(1.9+r*.68)+dissolve*(.55+.21*p.y);
 p.xy=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p.xy;
 p+=scatter*(dir*(.55+r*1.7)+n*.65)+dissolve*(dir*.26+.4*n);
 }
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 vec3 normal=normalMatrix*n;
 float view=dot(normal,normalize(-mv.xyz));
 float face=smoothstep(-.17,.27,view);
 float depth=smoothstep(-.83,.69,mv.z-modelViewMatrix[3].z);
 float light=max(0.,dot(normal,vec3(-.54,.63,.55)));
 float fill=max(0.,dot(normal,vec3(.82,-.51,.25)));
 float key=light*light;
 float shine=fill*fill;shine*=shine;
 float strip=1.-smoothstep(.0,.32,abs(normal.y-.34*normal.x+.22));
 float edge=smoothstep(0.,.32,abs(view));
 float spark=smoothstep(.945,1.,k);
 float thread=.76+.24*cos(f*163.36);
 float lum=(.218+.42*key+.56*key*key+.68*shine+.22*strip)*(.08+.92*face);
 lum*=mix(.32,1.22,depth)*(.4+.60*edge);
 float brightness=(lum*thread*(.47+k)+.25*spark*(.35+.65*depth)+.07*loose);
 brightness*=mix(.085,1.,enter)*smoothstep(0.,.20,progress);
 vec3 silver=mix(vec3(.49,.53,.74),vec3(1.,.992,.967),clamp(.20+key+.46*depth,0.,1.));
 tint=mix(silver,vec3(.70,.61,1.),.57*smoothstep(.969,1.,r))*brightness*boost;
 gl_PointSize=clamp(pointScale*(.72+.44*k+.4*spark+.15*depth)*8./max(1.,-mv.z),1.,15.);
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
