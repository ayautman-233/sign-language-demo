// Pastel cartoon avatar driven by recorded motion (pose + hand points).
// Pose order: 0 nose, 1 eyeL, 2 eyeR, 3 earL, 4 earR, 5 mouthL, 6 mouthR,
// 7 shoulderL, 8 shoulderR, 9 elbowL, 10 elbowR, 11 wristL, 12 wristR, 13 hipL, 14 hipR
window.drawAvatar=function(ctx,W,H,fr,aspect){
 const C={bg1:'#D7F1FB',bg2:'#E9E1FD',sweater:'#4FD1C5',sweaterD:'#2DB3A7',skin:'#F2C6A4',skinD:'#D9A07C',hair:'#5B3A2E',eye:'#2A2A35',mouth:'#C96A5B',cheek:'rgba(255,143,122,.35)'};
 const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,C.bg1);g.addColorStop(1,C.bg2);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(!fr||!fr.p)return;
 // show most of the source frame (y 0.02..0.92), fitted and centred
 const U=Math.min(W/aspect,H/.9),sw=aspect*U,sh=U,ox=(W-sw)/2,oy=(H-.9*U)/2-.02*U;
 const P=fr.p.map(([x,y])=>[ox+x*sw,oy+y*sh]);
 const pt=a=>[ox+a[0]*sw,oy+a[1]*sh];
 const L=fr.l&&fr.l.map(pt),R=fr.r&&fr.r.map(pt);
 const shL=P[7],shR=P[8],sW=Math.hypot(shL[0]-shR[0],shL[1]-shR[1]);
 const mid=[(shL[0]+shR[0])/2,(shL[1]+shR[1])/2];
 // head: centred between the ears, size from shoulder width
 const hr=sW*.36;
 const ears=[(P[3][0]+P[4][0])/2,(P[3][1]+P[4][1])/2];
 const hc=[ears[0]*.5+P[0][0]*.5,Math.min(ears[1],P[0][1])-hr*.12];
 const tilt=Math.atan2(P[1][1]-P[2][1],P[1][0]-P[2][0]);
 const tiltA=Math.abs(tilt)>Math.PI/2?tilt-Math.sign(tilt)*Math.PI:tilt;
 // hair behind
 ctx.fillStyle=C.hair;ctx.beginPath();ctx.ellipse(hc[0],hc[1]+hr*.25,hr*1.25,hr*1.35,tiltA,0,7);ctx.fill();
 // torso
 const hipY=Math.max(mid[1]+sW*1.4,H+20);
 ctx.fillStyle=C.sweater;ctx.beginPath();
 ctx.moveTo(shL[0]+sW*.12,shL[1]-sW*.02);
 ctx.quadraticCurveTo(mid[0],mid[1]-sW*.12,shR[0]-sW*.12,shR[1]-sW*.02);
 ctx.quadraticCurveTo(shR[0]-sW*.22,shR[1]+sW*.05,shR[0]-sW*.16,hipY);
 ctx.lineTo(shL[0]+sW*.16,hipY);
 ctx.quadraticCurveTo(shL[0]+sW*.22,shL[1]+sW*.05,shL[0]+sW*.12,shL[1]-sW*.02);ctx.fill();
 // neck
 ctx.fillStyle=C.skin;ctx.fillRect(hc[0]-hr*.32,hc[1]+hr*.6,hr*.64,mid[1]-hc[1]-hr*.45);
 ctx.fillStyle=C.sweaterD;ctx.beginPath();ctx.ellipse(mid[0],mid[1]-sW*.06,hr*.55,hr*.18,0,0,Math.PI);ctx.fill();
 // head and face
 ctx.save();ctx.translate(hc[0],hc[1]);ctx.rotate(tiltA);
 ctx.fillStyle=C.skin;ctx.beginPath();ctx.ellipse(0,0,hr*.92,hr,0,0,7);ctx.fill();
 ctx.fillStyle=C.hair;ctx.beginPath();ctx.ellipse(0,-hr*.62,hr*.98,hr*.5,0,Math.PI,0);ctx.fill();
 ctx.beginPath();ctx.ellipse(-hr*.35,-hr*.55,hr*.55,hr*.32,-.4,0,7);ctx.fill();
 ctx.fillStyle=C.eye;[-1,1].forEach(s=>{ctx.beginPath();ctx.ellipse(s*hr*.34,hr*.02,hr*.08,hr*.11,0,0,7);ctx.fill();});
 ctx.fillStyle=C.cheek;[-1,1].forEach(s=>{ctx.beginPath();ctx.ellipse(s*hr*.55,hr*.3,hr*.14,hr*.09,0,0,7);ctx.fill();});
 ctx.strokeStyle=C.mouth;ctx.lineWidth=hr*.07;ctx.lineCap='round';ctx.beginPath();ctx.arc(0,hr*.32,hr*.2,.2*Math.PI,.8*Math.PI);ctx.stroke();
 ctx.restore();
 // arms (end at the hand's wrist point when the hand is tracked)
 const armW=sW*.2;
 [[7,9,11,L],[8,10,12,R]].forEach(([s,e,w,H2])=>{
  const wr=H2?H2[0]:P[w];
  ctx.strokeStyle=C.sweaterD;ctx.lineWidth=armW+4;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(...P[s]);ctx.lineTo(...P[e]);ctx.lineTo(...wr);ctx.stroke();
  ctx.strokeStyle=C.sweater;ctx.lineWidth=armW;ctx.beginPath();ctx.moveTo(...P[s]);ctx.lineTo(...P[e]);ctx.lineTo(...wr);ctx.stroke();
  if(!H2){ctx.fillStyle=C.skin;ctx.beginPath();ctx.arc(wr[0],wr[1],armW*.5,0,7);ctx.fill();}
 });
 // hands
 const FINGERS=[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]];
 [L,R].forEach(h=>{if(!h)return;
  const ps=Math.hypot(h[0][0]-h[9][0],h[0][1]-h[9][1]),fw=ps*.3;
  const palm=[0,1,5,9,13,17].map(i=>h[i]);
  for(const pass of [0,1]){
   ctx.strokeStyle=pass?C.skin:C.skinD;ctx.fillStyle=pass?C.skin:C.skinD;ctx.lineCap='round';ctx.lineJoin='round';
   ctx.lineWidth=(pass?fw:fw+4);
   ctx.beginPath();ctx.moveTo(...palm[0]);palm.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fill();ctx.stroke();
   FINGERS.forEach((f,k)=>{ctx.lineWidth=(pass?fw:fw+4)*(k===0?1.05:k===4?.8:.92);ctx.beginPath();ctx.moveTo(...h[k===0?1:f[0]]);f.slice(1).forEach(i=>ctx.lineTo(...h[i]));ctx.stroke();});
  }
 });
};
