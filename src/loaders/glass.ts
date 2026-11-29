import { shader } from '../gl';

/** a wobbling drop of glass (three metaballs) bending the stripes behind it, with a lit rim */
export default shader('glass', `
float f(vec2 p){
  vec2 a=.12*vec2(cos(T*1.1),sin(T*1.3)),b=.12*vec2(cos(T*.8+2.),sin(T*1.7+1.)),c=.1*vec2(cos(T*1.4+4.),sin(T*.9+3.));
  return .03/dot(p-a,p-a)+.022/dot(p-b,p-b)+.016/dot(p-c,p-c);
}
vec3 stripes(vec2 p){
  float k=fract((p.x+p.y)*(4.+5.*D)+Z*3.),i=floor(k*3.);
  return i<1.?C0:i<2.?C1:C2;
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);
  float v=f(p),e=1.5/min(R.x,R.y);
  vec2 n=vec2(f(p+vec2(.003,0))-f(p-vec2(.003,0)),f(p+vec2(0,.003))-f(p-vec2(0,.003)));
  n/=v*v;
  float inside=smoothstep(1.-.04,1.+.04,v);
  vec3 bg=stripes(p),gl=stripes(p+n*.09);
  float rim=smoothstep(1.,1.35,v)*(1.-smoothstep(1.35,2.4,v));
  float spec=pow(max(0.,dot(normalize(vec3(-n*2.5,1.)),normalize(vec3(-.5,.6,.8)))),24.);
  float edge=1.-smoothstep(1.,1.25,v);vec3 c=mix(bg,gl*(1.-edge*.35),inside)+inside*(rim*.25+spec*.6);
  float disc=smoothstep(.46+e,.46-e,length(p));
  float a=max(disc*.16,inside);
  gl_FragColor=vec4(c*a,a);
}`, { palette: ['#2E5BFF', '#9DB6FF', '#EEF1F6'], still: 1.3 });
