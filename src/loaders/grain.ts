import { shader } from '../gl';

/** a sphere lit by a moving light and drawn only in film grain: brighter means more grains */
export default shader('grain', `
void main(){
  float px=floor(1.+D*2.5);
  vec2 cell=floor(gl_FragCoord.xy/px)*px;
  vec2 p=(cell-.5*R)/min(R.x,R.y);
  float r=.33+.02*sin(T*2.),l=length(p);
  vec3 L=normalize(vec3(cos(T*.9+Z*6.),sin(T*.7)*.6,.75));
  float z=sqrt(max(0.,r*r-l*l))/r;
  vec3 n=normalize(vec3(p/r,z));
  float lit=l<r?clamp(dot(n,L),0.,1.)*.95+.05:.12*smoothstep(r+.12,r,l);
  float g=h(cell+floor(T*24.)*vec2(17.,31.));
  float on=step(g,lit*lit);
  vec3 c=mix(C1,C0,lit);
  gl_FragColor=vec4(c*on,on);
}`, { palette: ['#FFB020', '#C2410C'], still: .8 });
