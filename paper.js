// 휘어 넘어가는 종이. 펼친 책 한 권을 WebGL2로 그린다(바깥 라이브러리 없음).
// 종이는 책등에 묶인 채 가로로 말린다: 책등에서 u만큼 떨어진 곳의 기울기를 정하고 차례로 더해 가며 자리를 구한다(종이 길이가 늘지 않는다).
// window.Paper(캔버스, {n:종이 장수, page:function(쪽)→캔버스}) — 쪽 번호: 펼침 k의 왼쪽 'L'+k, 오른쪽 'R'+k (k=0..n)
(function(){
  var H=1.42,NX=56,NY=22,BEND=.6,LAMP=[-.42,.5,.757];
  var VS='#version 300 es\nin vec3 p;in vec3 n;in vec2 t;uniform vec4 V;uniform vec4 C;uniform vec2 Z;uniform float flat_;out vec3 P;out vec3 N;out vec2 T;'+
  'void main(){P=p;N=n;T=t;if(flat_>.5){vec2 s=p.xy+vec2(.555,-.66)*p.z;gl_Position=vec4(s.x/1.5,s.y/1.1,0.,1.);return;}'+
  // V: 책등 화면 자리 x,y / 한 쪽 너비(px) / 카메라 거리.  C: 화면 너비, 높이, 기울기 cos, sin
  'float y=p.y*C.z+p.z*C.w,z=p.z*C.z-p.y*C.w,d=V.w-z,k=V.z*V.w;vec2 s=vec2(V.x+k*p.x/d,V.y-k*y/d);'+
  'gl_Position=vec4((s.x/C.x*2.-1.)*d,(1.-s.y/C.y*2.)*d,Z.x*d+Z.y,d);}';
  var FS='#version 300 es\nprecision highp float;in vec3 P;in vec3 N;in vec2 T;out vec4 o;uniform int mode;uniform float flat_,time,fade,H2;uniform vec2 scr;uniform vec3 tint;uniform sampler2D A,B,S,F;'+
  'float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}'+
  'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}'+
  // 창으로 든 볕과 잎 그림자. 휘어 오른 종이 위에서도 이어지게 빛 방향으로 눕혀 읽는다
  'float sun(vec3 q){vec2 p=q.xy+vec2(.555,-.66)*q.z;p=vec2(p.x+p.y*.46,p.y-p.x*.17);vec2 w=vec2((p.x+1.72)/1.42,(p.y+1.55)/1.12);vec2 f=abs(fract(w)-.5);'+
  'float e=.075,m=smoothstep(.485,.485-e,f.x)*smoothstep(.485,.485-e,f.y);m*=smoothstep(-.1,.12,w.x)*smoothstep(2.12,1.86,w.x);'+
  'float a=.035*sin(time*.55)+.02*sin(time*.93+1.);vec2 l=vec2(p.x*.36+.5,.5-p.y*.36)-.5;l=mat2(cos(a),-sin(a),sin(a),cos(a))*l+.5+vec2(.012*sin(time*.4),0.);'+
  'float s=0.;for(int i=0;i<4;i++)s+=texture(F,l+vec2(float(i&1)-.5,float(i>>1)-.5)*.022).r;return m*(1.-.8*s*.25);}'+
  'float box(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}'+
  'void main(){if(flat_>.5){o=vec4(smoothstep(.02,.2,P.z));return;}'+
  'vec3 L=vec3(-.42,.5,.757),n=normalize(N);if(!gl_FrontFacing)n=-n;float s=sun(P);vec3 lit=mix(vec3(.9,.918,.95),vec3(1.022,1.012,.992),s),c;vec2 q=P.xy;'+
  'float sh=texture(S,vec2((q.x+.555*P.z)/3.+.5,(q.y-.66*P.z)/2.2+.5)).r;'+
  'if(mode==0){'+ // 책상
  'c=mix(vec3(.935,.94,.948),tint,.4);c+=(ns(q*vec2(420.,420.))-.5)*.012;c*=lit;'+
  'float d=box(q-vec2(.05,-.06),vec2(1.02,H2)),d2=box(q-vec2(.012,-.014),vec2(1.05,H2+.03));c*=1.-vec3(.2,.185,.16)*smoothstep(.42,-.12,d)-vec3(.2,.19,.17)*smoothstep(.045,-.01,d2);c*=1.-.25*sh*vec3(1.,.93,.8);'+
  'float y=gl_FragCoord.y/scr.y;c=mix(vec3(1.),c,smoothstep(0.,fade,y));}'+
  'else if(mode==1){c=vec3(.80,.845,.915)*(.97+.06*ns(q*340.))*lit;}'+ // 표지 천
  'else if(mode==2){float k=T.y;c=vec3(.965,.955,.935)*(.86+.12*smoothstep(.2,.5,abs(fract(k*6.)-.5)*2.))*(1.-.22*k)*lit;}'+ // 쪽 옆면
  'else{bool f=gl_FrontFacing;vec2 a=vec2(T.x,1.-T.y),b=vec2(1.-T.x,1.-T.y);vec3 ink=f?texture(A,a).rgb:texture(B,b).rgb,thru=f?texture(B,b).rgb:texture(A,a).rgb;'+
  'c=vec3(.992,.986,.972)*ink*(1.-.045*(1.-thru));c*=.988+.024*ns(T*vec2(520.,740.))*ns(T*vec2(90.,120.)+7.);'+
  'float l=dot(n,L)-L.z;c*=1.+(l<0.?.6*l:.2*l);c*=1.-.12*exp(-T.x*26.);c*=lit;if(mode==3)c*=1.-.36*sh*vec3(1.,.94,.84);}'+
  'o=vec4(min(c,1.),1.);}';
  var BL='#version 300 es\nprecision mediump float;in vec2 T;out vec4 o;uniform sampler2D A;uniform vec2 d;void main(){float s=0.,w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/16.);s+=texture(A,T+d*float(i)).r*k;w+=k;}o=vec4(s/w);}';
  var BV='#version 300 es\nin vec3 p;out vec2 T;void main(){T=p.xy*.5+.5;gl_Position=vec4(p.xy,0.,1.);}';

  window.Paper=function(canvas,opt){
    var g=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!g)return null;
    var n=opt.n,X=(NX+1)*(NY+1);
    function prog(v,f){var p=g.createProgram();[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]].forEach(function(q){var s=g.createShader(q[0]);g.shaderSource(s,q[1]);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(s));g.attachShader(p,s)});
      ['p','n','t'].forEach(function(a,i){g.bindAttribLocation(p,i,a)});g.linkProgram(p);var u={};for(var i=0,c=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<c;i++){var a=g.getActiveUniform(p,i);u[a.name]=g.getUniformLocation(p,a.name)}return {p:p,u:u}}
    var M,Q;try{M=prog(VS,FS);Q=prog(BV,BL)}catch(e){console.warn(e);return null}
    var ani=g.getExtension('EXT_texture_filter_anisotropic');
    // 격자
    var ix=new Uint16Array(NX*NY*6),k=0,i,j;
    for(j=0;j<NY;j++)for(i=0;i<NX;i++){var a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;ix.set([a,b,d,a,d,c],k);k+=6}
    function mesh(data,index,dyn){var v=g.createVertexArray(),b=g.createBuffer();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,data,dyn?g.DYNAMIC_DRAW:g.STATIC_DRAW);
      [[3,0],[3,12],[2,24]].forEach(function(a,i){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,a[0],g.FLOAT,false,32,a[1])});
      if(index){g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,index,g.STATIC_DRAW)}g.bindVertexArray(null);return {v:v,b:b,c:index?index.length:data.length/8,ix:!!index}}
    function draw(m){g.bindVertexArray(m.v);if(m.ix)g.drawElements(g.TRIANGLES,m.c,g.UNSIGNED_SHORT,0);else g.drawArrays(g.TRIANGLES,0,m.c)}
    // 종이 한 장의 모양. t 0=오른쪽에 누움, 1=왼쪽에 누움. yg 잡은 높이(0 아래,1 위), c 모서리가 먼저 들리는 정도, z 쌓인 높이
    function shape(out,t,yg,c,z0){
      var pos=new Float32Array(X*3),o=0,y,u,x,z;
      for(j=0;j<=NY;j++){y=j/NY;x=0;z=0;var yd=c*(Math.sqrt((y-yg)*(y-yg)+.03)-.173)/.85;
        for(i=0;i<=NX;i++){u=i/NX;o=j*(NX+1)+i;pos[o*3]=x;pos[o*3+1]=(y-.5)*H;pos[o*3+2]=z+z0*Math.min(1,u*8);
          var m=u+.5/NX,a0=.72*Math.exp(-m/.075),s=(t*(1+BEND+c)-(1-m)-yd)/BEND;s=s<0?0:s>1?1:s;s=s*s*(3-2*s);
          var f=a0+s*(Math.PI-2*a0);x+=Math.cos(f)/NX;z+=Math.sin(f)/NX}}
      for(j=0;j<=NY;j++)for(i=0;i<=NX;i++){o=j*(NX+1)+i;var l=i?o-1:o,r=i<NX?o+1:o,d=j?o-NX-1:o,e=j<NY?o+NX+1:o;
        var ax=pos[r*3]-pos[l*3],az=pos[r*3+2]-pos[l*3+2],bx=pos[e*3]-pos[d*3],by=pos[e*3+1]-pos[d*3+1],bz=pos[e*3+2]-pos[d*3+2];
        out.set([pos[o*3],pos[o*3+1],pos[o*3+2],-az*by,az*bx-ax*bz,ax*by,i/NX,j/NY],o*8)}
      return pos;
    }
    var buf=new Float32Array(X*8),base=[],fly=[];
    [0,1].forEach(function(s){shape(buf,s,0,0,0);base[s]=mesh(buf.slice(),ix)});
    function flying(k){return fly[k]||(fly[k]=mesh(buf,ix,true))}
    // 쪽 옆면, 표지, 책상
    var w=[],E=.022,rim=shape(buf,0,0,0,0);
    function quad(a,b,c,d,N){[[a,0,0],[b,1,0],[c,1,1],[a,0,0],[c,1,1],[d,0,1]].forEach(function(q){w.push(q[0][0],q[0][1],q[0][2],N[0],N[1],N[2],q[1],q[2])})}
    [1,-1].forEach(function(s){var xe=rim[NX*3],ze=rim[NX*3+2];
      quad([s*xe,-H/2,ze],[s*xe,H/2,ze],[s*(xe+E),H/2+.006,0],[s*(xe+E),-H/2-.006,0],[s*.7,0,.7]);
      for(i=0;i<NX;i++){var x0=rim[i*3],x1=rim[i*3+3],z0=rim[i*3+2],z1=rim[i*3+5];quad([s*x0,-H/2,z0],[s*x1,-H/2,z1],[s*x1*(1+E),-H/2-.008,-.002],[s*x0*(1+E),-H/2-.008,-.002],[0,-1,.4])}});
    var walls=mesh(new Float32Array(w));w=[];
    quad([-1.045,-H/2-.028,-.004],[1.045,-H/2-.028,-.004],[1.045,H/2+.028,-.004],[-1.045,H/2+.028,-.004],[0,0,1]);var board=mesh(new Float32Array(w));w=[];
    quad([-9,-7,-.012],[9,-7,-.012],[9,9,-.012],[-9,9,-.012],[0,0,1]);var desk=mesh(new Float32Array(w));w=[];
    quad([-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],[0,0,1]);var full=mesh(new Float32Array(w));
    // 그림
    function tex(){var t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);return t}
    function put(t,src,mip){g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);
      if(mip){g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);if(ani)g.texParameterf(g.TEXTURE_2D,ani.TEXTURE_MAX_ANISOTROPY_EXT,8);g.generateMipmap(g.TEXTURE_2D)}}
    var one=document.createElement('canvas');one.width=one.height=1;var oc=one.getContext('2d');oc.fillStyle='#fff';oc.fillRect(0,0,1,1);var white=tex();put(white,one);
    var leaf=tex();(function(){var a=document.createElement('canvas'),b=document.createElement('canvas'),c=a.getContext('2d'),e=b.getContext('2d');a.width=a.height=256;b.width=b.height=40;
      c.fillStyle='#000';c.fillRect(0,0,256,256);c.fillStyle='#fff';c.save();c.scale(256/600,256/600);(opt.leaves||[]).forEach(function(d){c.fill(new Path2D(d))});c.restore();
      e.imageSmoothingQuality='high';e.drawImage(a,0,0,40,40);c.imageSmoothingQuality='high';c.drawImage(b,0,0,256,256);put(leaf,a)})();
    var pages={};
    function page(id){if(!pages[id]){var c=opt.page(id);if(!c)return white;pages[id]=tex();put(pages[id],c,true)}return pages[id]}
    var SW=384,SH=288,fb=[0,1].map(function(){var t=tex();g.texImage2D(g.TEXTURE_2D,0,g.RGBA,SW,SH,0,g.RGBA,g.UNSIGNED_BYTE,null);var f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);return {t:t,f:f}});

    var me={H:H,sheets:[],tint:[1,1,1],view:null,fade:.16};
    for(i=0;i<n;i++)me.sheets.push({t:0,yg:0,c:.45});
    // view: {w,h,dpr,x,y,s,dist,tilt} — x,y 책등 가운데의 화면 자리, s 한 쪽 너비(px)
    function project(p){var v=me.view,cs=Math.cos(v.tilt),sn=Math.sin(v.tilt),y=p[1]*cs+p[2]*sn,z=p[2]*cs-p[1]*sn,d=v.dist-z;return [v.x+v.s*v.dist*p[0]/d,v.y-v.s*v.dist*y/d]}
    me.project=project;
    // 화면의 점이 책의 어디인지: x -1..1(왼쪽~오른쪽), y 0(아래)..1(위)
    me.pick=function(px,py){var v=me.view,cs=Math.cos(v.tilt),sn=Math.sin(v.tilt),Y=(v.y-py)/(v.s*v.dist),y=Y*v.dist/(cs-Y*sn),d=v.dist+y*sn;return [(px-v.x)*d/(v.s*v.dist),y/H+.5]};
    // 잡은 끝이 화면 px에 오도록 하는 t
    function edge(t,yg,c){var x=0,z=0,yd=c*(Math.sqrt(.03)-.173)/.85;for(var i=0;i<40;i++){var m=(i+.5)/40,a0=.72*Math.exp(-m/.075),s=(t*(1+BEND+c)-(1-m)-yd)/BEND;s=s<0?0:s>1?1:s;s=s*s*(3-2*s);var f=a0+s*(Math.PI-2*a0);x+=Math.cos(f)/40;z+=Math.sin(f)/40}return project([x,(yg-.5)*H,z])[0]}
    me.reach=function(px,yg,c){var a=0,b=1;for(var i=0;i<18;i++){var m=(a+b)/2;if(edge(m,yg,c)>px)a=m;else b=m}return (a+b)/2};
    me.repaint=function(id,c){if(!pages[id])pages[id]=tex();put(pages[id],c,true)};
    me.forget=function(){for(var k in pages)g.deleteTexture(pages[k]);pages={}};
    me.draw=function(time){
      var v=me.view;if(!v)return;var W=Math.round(v.w*v.dpr),Hh=Math.round(v.h*v.dpr);if(canvas.width!==W||canvas.height!==Hh){canvas.width=W;canvas.height=Hh}
      var u=M.u,up=[],L=0,R=n;
      me.sheets.forEach(function(s,i){if(s.t>=1)L=Math.max(L,i+1);else if(s.t<=0)R=Math.min(R,i);else up.push(i)});
      up.forEach(function(i,k){var s=me.sheets[i],m=flying(k);shape(buf,s.t,s.yg,s.c,.0022*(1+(s.t<.5?n-i:i+1)));g.bindBuffer(g.ARRAY_BUFFER,m.b);g.bufferSubData(g.ARRAY_BUFFER,0,buf)});
      g.disable(g.BLEND);g.disable(g.CULL_FACE);
      // 들린 종이의 그림자
      g.disable(g.DEPTH_TEST);g.viewport(0,0,SW,SH);g.useProgram(M.p);g.uniform1f(u.flat_,1);
      g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,fb[0].f);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
      if(up.length){g.enable(g.BLEND);g.blendEquation(g.MAX);g.blendFunc(g.ONE,g.ONE);up.forEach(function(i,k){draw(fly[k])});g.blendEquation(g.FUNC_ADD);g.disable(g.BLEND);
        g.useProgram(Q.p);g.activeTexture(g.TEXTURE0);g.uniform1i(Q.u.A,0);
        [[0,1,1.5/SW,0],[1,0,0,1.5/SH],[0,1,2.4/SW,0],[1,0,0,2.4/SH]].forEach(function(b){g.bindFramebuffer(g.FRAMEBUFFER,fb[b[1]].f);g.bindTexture(g.TEXTURE_2D,fb[b[0]].t);g.uniform2f(Q.u.d,b[2],b[3]);draw(full)})}
      g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,Hh);g.clearColor(1,1,1,1);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      g.useProgram(M.p);g.uniform1f(u.flat_,0);
      var near=v.dist-2.5,far=v.dist+9;g.uniform2f(u.Z,(far+near)/(far-near),-2*far*near/(far-near));
      g.uniform4f(u.V,v.x,v.y,v.s,v.dist);g.uniform4f(u.C,v.w,v.h,Math.cos(v.tilt),Math.sin(v.tilt));
      g.uniform1f(u.time,time);g.uniform1f(u.fade,me.fade);g.uniform1f(u.H2,H/2);g.uniform2f(u.scr,W,Hh);g.uniform3fv(u.tint,me.tint);
      g.uniform1i(u.A,0);g.uniform1i(u.B,1);g.uniform1i(u.S,2);g.uniform1i(u.F,3);
      g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,leaf);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,fb[0].t);
      function two(a,b){g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,a);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,b)}
      var A=page('R'+R),B=page('L'+L),F=up.map(function(i){return [page('R'+i),page('L'+(i+1))]});
      two(white,white);g.uniform1i(u.mode,0);draw(desk);g.uniform1i(u.mode,1);draw(board);g.uniform1i(u.mode,2);draw(walls);
      g.uniform1i(u.mode,3);two(A,white);draw(base[0]);two(white,B);draw(base[1]);
      g.uniform1i(u.mode,4);up.forEach(function(i,k){two(F[k][0],F[k][1]);draw(fly[k])});
    };
    me.gl=g;return me;
  };
})();
