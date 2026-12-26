// Offline light-probe integrator. Input is the evaluated Blender geometry in
// local Three.js metres plus linear diffuse reflectances. The two direct suns
// never enter the volume. Only diffuse light reflected once and the fraction
// of unobstructed sky are stored. No renderer or external ray library needed.
#include <vector>
#include <array>
#include <cmath>
#include <algorithm>
#include <cstdio>
#include <cstdint>
#include <fstream>
using namespace std;
struct V {
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float s)const{return {x*s,y*s,z*s};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1.f/sqrtf(max(1e-20f,dot(*this))));}
 float ax(int i)const{return i==0?x:i==1?y:z;}
};
V small(V a,V b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
V large(V a,V b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
struct Ray {
 V start,dir,inv;
 Ray(V pt,V d):start(pt),dir(d),inv{1.f/d.x,1.f/d.y,1.f/d.z}{}
};
struct Bounds {
 V lo={1e5f,1e5f,1e5f},hi={-1e5f,-1e5f,-1e5f};
 void add(V p){lo=small(lo,p);hi=large(hi,p);}
 bool hits(const Ray&r,float stop)const{
  float t0=0,t1=stop;
  for(int i=0;i<3;i++){
   float a=(lo.ax(i)-r.start.ax(i))*r.inv.ax(i),b=(hi.ax(i)-r.start.ax(i))*r.inv.ax(i);
   t0=max(t0,min(a,b));t1=min(t1,max(a,b));
  }
  return t0<=t1;
 }
};
struct Tri {V p,u,v,c,n,mid;};
struct Node {Bounds b;int from,to,l=-1,r=-1,axis=0;};
vector<Tri> tris;
vector<Node> nodes;
int split(int a,int b){
 int idx=nodes.size();nodes.emplace_back();Node branch{};branch.from=a;branch.to=b;
 Bounds centers;
 for(int i=a;i<b;i++){
  const auto&t=tris[i];
  branch.b.add(t.p);branch.b.add(t.p+t.u);branch.b.add(t.p+t.v);centers.add(t.mid);
 }
 if(b-a>7){
  V s=centers.hi-centers.lo;
  int k=s.x>s.z?0:2;if(s.y>s.ax(k))k=1;
  int h=(a+b)/2;
  nth_element(tris.begin()+a,tris.begin()+h,tris.begin()+b,[k](const Tri&x,const Tri&y){return x.mid.ax(k)<y.mid.ax(k);});
  branch.axis=k;branch.l=split(a,h);branch.r=split(h,b);
 }
 nodes[idx]=branch;return idx;
}
template<bool any> int trace(const Ray&r,float &t){
 int stack[64]={0},top=1,result=-1;
 while(top){
  const Node&node=nodes[stack[--top]];
  if(!node.b.hits(r,t))continue;
  if(node.l>=0){
   bool reverse=r.dir.ax(node.axis)<0;
   stack[top++]=reverse?node.l:node.r;
   stack[top++]=reverse?node.r:node.l;
   continue;
  }
  for(int j=node.from;j<node.to;j++){
   const auto&f=tris[j];
   V e=r.dir.cross(f.v);float det=f.u.dot(e);
   if(abs(det)<1e-10f)continue;
   float inv=1/det;V s=r.start-f.p;
   float u=s.dot(e)*inv;if(u<0||u>1)continue;
   V q=s.cross(f.u);float v=r.dir.dot(q)*inv;
   if(v<0||u+v>1)continue;
   float d=f.v.dot(q)*inv;
   if(d>.0025f&&d<t){if(any)return j;t=d;result=j;}
  }
 }
 return result;
}
using Probe=array<float,7>;
constexpr int samples=48;
Probe sample(V x,const array<V,2>&suns){
 Probe result{};
 for(int i=0;i<samples;i++){
  float y=(2*i+1.f)/samples-1.f,r=sqrtf(1-y*y),a=.73f+i*2.39996323f;
  V d={r*cosf(a),y,r*sinf(a)};
  float ground=y<0?-x.y/y:1e7f,hit=min(ground,65.f);
  int j=trace<false>(Ray(x,d),hit);
  V n,c;
  if(j<0){
   if(y>0){result[6]+=2.f/samples;continue;}
   n={0,1,0};c={.318,.294,.235};hit=ground;
  }else{
   const auto&t=tris[j];c=t.c;n=t.n;
   if(n.dot(d)>0)n=n*(-1.f);
  }
  V origin=x+d*hit+n*.012f;
  for(int l=0;l<2;l++){
   float cosine=n.dot(suns[l]);if(cosine<=0)continue;
   float reach=115;
   if(trace<true>(Ray(origin,suns[l]),reach)>=0)continue;
   float scale=cosine/samples;
   result[3*l]+=c.x*scale;result[3*l+1]+=c.y*scale;result[3*l+2]+=c.z*scale;
  }
 }
 return result;
}
int main(int argc,char**argv){
 if(argc!=3)return 1;
 ifstream in(argv[1],ios::binary);ofstream out(argv[2],ios::binary);
 int X,Y,Z;in>>X>>Y>>Z;
 float yaw,x0,y0,z0,x1,y1,z1;
 in>>yaw>>x0>>y0>>z0>>x1>>y1>>z1;in.get();
 float C=cosf(yaw),S=sinf(yaw);
 auto sun=[C,S](float x,float y,float z){return V{x*C-z*S,y,x*S+z*C}.unit();};
 array<V,2>suns={sun(-.74,.95,1.03),sun(-1.32,.48,.83)};
 V p[4];
 while(in.read(reinterpret_cast<char*>(p),sizeof(p))){
  V u=p[1]-p[0],v=p[2]-p[0],n=u.cross(v);
  if(n.dot(n)<1e-15f)continue;
  tris.push_back({p[0],u,v,p[3],n.unit(),(p[0]+p[1]+p[2])*(1.f/3)});
 }
 if(tris.empty()||X<2||Y<2||Z<2)return 2;
 split(0,tris.size());
 const int plane=X*Z,count=plane*Y;
 vector<Probe> data(count);
 fprintf(stderr,"Baking %d probes x %d directions against %zu Blender triangles\n",count,samples,tris.size());
 #pragma omp parallel for schedule(dynamic,64)
 for(int i=0;i<count;i++){
  int x=i%X,z=(i/X)%Z,y=i/plane;
  // Concentrate probes in the lower storeys.
  float h=float(y)/(Y-1);
  data[i]=sample({x0+(x1-x0)*x/(X-1),y0+(y1-y0)*(.4f*h+.6f*h*h),z0+(z1-z0)*z/(Z-1)},suns);
 }
 out.write(reinterpret_cast<char*>(data.data()),sizeof(Probe)*count);
 return out?0:3;
}
