// Velocity in cells / reference frame. All coordinates use lower-left origin.
const field = `
uniform sampler2D u;
uniform float dx;
#define U(q) texture2D(u,q).xy
#define L U(v-vec2(dx,0.))
#define R U(v+vec2(dx,0.))
#define B U(v-vec2(0.,dx))
#define T U(v+vec2(0.,dx))
`
export const curl = field + `void main(){gl_FragColor=vec4(.5*(R.y-L.y-T.x+B.x),0.,0.,1.);}`
export const confine =
  field +
  `
uniform sampler2D velocity;
void main(){
 vec2 f=.5*vec2(abs(T.x)-abs(B.x),abs(L.x)-abs(R.x));
 vec2 w=texture2D(velocity,v).xy+.5*U(v).x*f/max(.001,length(f));
 gl_FragColor=vec4(clamp(w,-9.,9.),0.,1.);
}`
export const divergence =
  field +
  `void main(){
 vec2 a=U(v);
 float l=v.x<dx?-a.x:L.x, r=v.x>1.-dx?-a.x:R.x;
 float b=v.y<dx?-a.y:B.y,t=v.y>1.-dx?-a.y:T.y;
 gl_FragColor=vec4(.5*(r-l+t-b),0.,0.,1.);
}`
export const pressure =
  field +
  `uniform float decay;uniform sampler2D divTex;
void main(){gl_FragColor=vec4(.25*((L.x+R.x+B.x+T.x)*decay-texture2D(divTex,v).x),0.,0.,1.);}`
export const project =
  field +
  `uniform sampler2D velocity;
void main(){gl_FragColor=vec4(texture2D(velocity,v).xy-.5*vec2(R.x-L.x,T.x-B.x),0.,1.);}`
export const advect =
  field +
  `uniform sampler2D velocity;uniform float decay;
void main(){gl_FragColor=vec4(decay*U(v-dx*texture2D(velocity,v).xy),0.,1.);}`
export const splat =
  field +
  `uniform vec2 startPos,endPos,force;uniform float aspect,ink;
void main(){
 vec2 metric=vec2(aspect,1.);
 vec2 d=(endPos-startPos)*metric,q=(v-startPos)*metric;
 q-=d*clamp(dot(d,q)/max(.000001,dot(d,d)),0.,1.);
 float g=exp(-dot(q,q)*420.);
 vec2 vortex=vec2(-q.y,q.x)*38.*min(length(force),3.);
 vec2 impulse=mix(force+vortex,vec2(1.,0.),ink);
 gl_FragColor=vec4(clamp(U(v)+g*impulse,vec2(-8.),vec2(mix(8.,1.,ink))),0.,1.);
}`
