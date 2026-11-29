import { shader } from '../gl';

/** four colours drifting inside an orb that breathes, blended by distance, with a little grain */
export default shader('mesh', `
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);
  float z=Z*6.28,a=atan(p.y,p.x),l=length(p);
  float rad=.37+.03*sin(T*1.7)+.012*sin(a*3.+T*2.1+z);
  vec2 q0=.24*vec2(cos(T*.71+z),sin(T*.93+z)),q1=.24*vec2(cos(T*.53+2.1+z),sin(T*.61+4.)),
       q2=.24*vec2(cos(T*.87+4.2),sin(T*.47+1.3+z)),q3=.24*vec2(cos(T*.39+5.),sin(T*.79+2.6));
  float w0=1./(dot(p-q0,p-q0)+.02),w1=1./(dot(p-q1,p-q1)+.02),w2=1./(dot(p-q2,p-q2)+.02),w3=1./(dot(p-q3,p-q3)+.02);
  vec3 c=(C0*w0+C1*w1+C2*w2+C3*w3)/(w0+w1+w2+w3);
  c+=(h(gl_FragCoord.xy+fract(T*7.)*97.)-.5)*(.03+.12*D);
  float e=1.5/min(R.x,R.y),m=smoothstep(rad+e,rad-e,l);
  gl_FragColor=vec4(c*m,m);
}`, { palette: ['#2E5BFF', '#FF5A1F', '#6B4BD6', '#FFB020'], still: 2.2 });
