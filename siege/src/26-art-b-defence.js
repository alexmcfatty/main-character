// ---------- small maths shared by the turning parts ----------
const kLv=l=>Math.max(1,Math.min(6,l|0||1));
// local (forward, side) points turned to a grid angle; o.ang is a ground angle on screen, 45 degrees off the grid
const kGa=an=>an-Math.PI/4;
const kTurn=(gx,gy,a,pts)=>{const c=Math.cos(a),s=Math.sin(a);return pts.map(([f,q])=>[gx+f*c-q*s,gy+f*s+q*c])};
const kFw=(gx,gy,a,f,s,z)=>Pz(gx+f*Math.cos(a)-s*Math.sin(a),gy+f*Math.sin(a)+s*Math.cos(a),z);

