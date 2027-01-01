// Perspective renderer for the evaluated Blender meshes. Visibility is solved
// from scratch at the moving camera. Eevee supplies spatially sampled radiance.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <vector>
using namespace std;
struct Point {float x,y,z;};
struct Face {int i,j,k; unsigned color;};
struct Pixel {uint8_t b,g,r;};
struct Lens {float x,y,z,f,cx,cy,cosine,sine;};
struct View {
    int w,h;
    vector<float> inv;
    vector<unsigned> base;
    const Pixel *colour;
    Lens l;
    View(int width,int height,const Pixel *image=nullptr):w(width),h(height),inv(w*h),colour(image){}
    inline Point project(Point p) const {
        const float d=1.f/(p.z-l.z),a=(p.x-l.x)*d*l.f,b=(p.y-l.y)*d*l.f;
        return {l.cx-.5f+l.cosine*a-l.sine*b,l.cy-.5f+l.sine*a+l.cosine*b,d};
    }
    void draw(Point a,Point b,Point c,unsigned col) {
        if(a.y>b.y)swap(a,b);
        if(b.y>c.y)swap(b,c);
        if(a.y>b.y)swap(a,b);
        if(c.y<0||a.y>=h||min({a.x,b.x,c.x})>=w||max({a.x,b.x,c.x})<0)return;
        const float ac=c.y-a.y;
        if(ac<=.0001f)return;
        const float m=(c.x-a.x)/ac,n=(c.z-a.z)/ac;
        const float d=(b.x-a.x)-(b.y-a.y)*m;
        if(abs(d)<1e-5f)return;
        const float grad=((b.z-a.z)-(b.y-a.y)*n)/d;
        auto half=[&](Point u,Point v){
            const int lo=max(0,int(ceilf(u.y))),hi=min(h,int(ceilf(v.y)));
            if(hi<=lo)return;
            const float step=(v.x-u.x)/(v.y-u.y);
            for(int y=lo;y<hi;y++){
                const float x0=a.x+(y-a.y)*m, x1=u.x+(y-u.y)*step;
                int x=max(0,int(ceilf(min(x0,x1)))), end=min(w,int(ceilf(max(x0,x1))));
                float z=a.z+(y-a.y)*n+(x-x0)*grad;
                int idx=w*y+x;
                for(;x<end;x++,idx++,z+=grad){
                    if(z>inv[idx]){
                        inv[idx]=z;
                        if(!base.empty())base[idx]=col;
                    }
                }
            }
        };
        half(a,b);half(b,c);
    }
    inline bool sample(float X,float Y,float depth,Pixel& result)const {
        if(X<0||X>=w-1||Y<0||Y>=h-1)return false;
        int x=int(X),y=int(Y);float fx=X-x,fy=Y-y;
        const int idx=x+w*y;
        if(inv[idx+(fy>=.5f?w:0)+(fx>=.5f)]>depth*1.006f)return false;
        const Pixel* s=colour+idx;
        auto blend=[&](uint8_t Pixel::*p){
            float a=s[0].*p+fx*(s[1].*p-s[0].*p);
            float b=s[w].*p+fx*(s[w+1].*p-s[w].*p);
            return (uint8_t)(a+(b-a)*fy+.5f);
        };
        result={blend(&Pixel::b),blend(&Pixel::g),blend(&Pixel::r)};
        return true;
    }
};
struct Scene {
    vector<Point> pos,screen;
    vector<Face> tri;
    vector<View> eye;
    View film;
    Scene(int w,int h):film(w,h){film.base.resize(w*h);}
    void raster(View& dst,Lens l){
        dst.l=l;
        fill(dst.inv.begin(),dst.inv.end(),0);
        const float near=l.z+.08f;
        for(unsigned i=0;i<pos.size();i++)screen[i]=dst.project(pos[i]);
        for(const Face &face:tri){
            const Point a=pos[face.i], b=pos[face.j], c=pos[face.k];
            if(min({a.z,b.z,c.z})>near){
                dst.draw(screen[face.i],screen[face.j],screen[face.k],face.color);
            } else if(max({a.z,b.z,c.z})>near){
                Point clip[5]; int n=0;
                Point p=c;
                for(Point q:{a,b,c}){
                    if((p.z>near)!=(q.z>near)){
                        float s=(near-p.z)/(q.z-p.z);
                        clip[n++]=dst.project({p.x+(q.x-p.x)*s,p.y+(q.y-p.y)*s,near});
                    }
                    if(q.z>near)clip[n++]=dst.project(q);
                    p=q;
                }
                for(int j=1;j+1<n;j++)dst.draw(clip[0],clip[j],clip[j+1],face.color);
            }
        }
    }
};
extern "C" Scene *init(const char* file,int w,int h){
    FILE* f=fopen(file,"rb");
    if(!f)return nullptr;
    int a,b;
    if(fread(&a,4,1,f)!=1||fread(&b,4,1,f)!=1){fclose(f);return nullptr;}
    Scene* s=new Scene(w,h);
    s->pos.resize(a);s->screen.resize(a);s->tri.resize(b);
    if(fread(s->pos.data(),sizeof(Point),a,f)!=(unsigned)a||fread(s->tri.data(),sizeof(Face),b,f)!=(unsigned)b){
        fclose(f);delete s;return nullptr;
    }
    fclose(f);
    return s;
}
extern "C" void camera(Scene* s,int w,int h,float x,float focal,const Pixel* data){
    s->eye.emplace_back(w,h,data);
    s->raster(s->eye.back(),{x,0,0,focal,w*.5f,h*.5f,1,0});
}
extern "C" void release(Scene* s){delete s;}
extern "C" void render(Scene* s,const Lens* lens,Pixel* out){
    const Lens& l=*lens;
    auto& film=s->film;
    s->raster(film,l);
    const auto& views=s->eye;
    // The centre camera has the most detail. In newly exposed regions, consult
    // the left and right eyes using the same 3D surface and visibility test.
    int first=l.x<0?1:2;
    for(int y=0,idx=0;y<film.h;y++){
        float ry=(y+.5f-l.cy)/l.f;
        for(int x=0;x<film.w;x++,idx++){
            const float rx=(x+.5f-l.cx)/l.f;
            float iz=film.inv[idx];
            if(iz<=0)iz=.01f;
            float k=1.f/(1+l.z*iz),q=iz*k;
            float xx=(rx*l.cosine+ry*l.sine)*k+l.x*q,yy=(ry*l.cosine-rx*l.sine)*k+l.y*q;
            auto get=[&](int i){
                const auto& v=views[i];
                return v.sample((xx-v.l.x*q)*v.l.f+v.l.cx-.5f,yy*v.l.f+v.l.cy-.5f,q,out[idx]);
            };
            if(!get(0)&&!get(first)&&!get(3-first)){
                auto c=film.base[idx];
                if(!c)c=0x161533;
                out[idx]={uint8_t(c&255),uint8_t((c>>8)&255),uint8_t(c>>16)};
            }
        }
    }
}
