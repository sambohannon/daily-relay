// Two-colour woodcut, drawn locally at print resolution.
function engraving(canvas,marine){
 const c=canvas.getContext('2d'),W=1200,H=490
 canvas.width=W*1.5;canvas.height=H*1.5;c.scale(1.5,1.5)
 let seed=121
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 const ink='#182729',paper='#e6dfca',red='#b64229'
 function rect(x,y,w,h,color=ink){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function line(points,width=1,color=ink){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath()
  for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
  c.stroke()
 }
 function poly(p,color=ink){c.beginPath();for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fillStyle=color;c.fill()}
 function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 rect(0,0,W,H,paper)
 for(let y=0;y<320;y+=4)line([0,y,W,y],1.35-y/320)
 circle(862,186,146,red)
 for(let i=0;i<58;i++){
  let x=rnd()*1300-100,y=rnd()*212+35
  for(let j=0;j<10;j++)rect(x+rnd()*90,y+j*2,rnd()*168,1.5,paper)
 }
 for(let i=0;i<13;i++){
  let x=300+rnd()*320,y=40+rnd()*105,s=rnd()*12+4
  line([x-s,y,x-s*.35,y+1,x,y+s*.32,x+s*.35,y-s*.12,x+s,y-s*.25],2.3)
 }
 for(let i=0;i<2;i++){
  let p=[0,331]
  for(let x=0;x<=W;x+=4)p.push(x,302-(i?0:29)-Math.pow(Math.abs(x-590)/600,3)*95+9*Math.sin(x/27+i)+5*Math.sin(x/11)+rnd()*6)
  poly([...p,W,330],i?ink:'#737566')
 }
 if(marine){
  // Survey vessel: trussed derrick, bridge, winches and rigging.
  poly([212,277,343,285,377,309,960,309,946,348,917,365,312,365,267,341])
  for(let x=280;x<945;x+=14)rect(x,320,7,4,paper)
  line([232,292,340,302,368,318,956,318],3,paper)
  for(let x=384;x<950;x+=12)rect(x,288,2,24)
  line([383,289,950,289],2);line([383,297,950,297])
  for(let j=0;j<5;j++){
   let x=318-j*5,y=273-j*19
   rect(x,y,154,22);rect(x+2,y+2,144,14,paper)
   for(let u=x+9;u<x+144;u+=15)rect(u,y+4,10,7)
  }
  poly([282,179,463,179,450,201,296,201])
  for(let x=292;x<452;x+=14)rect(x,182,10,9,paper)
  for(let [x,h] of [[316,66],[364,98],[414,45],[257,50],[932,63]]){
   let y=x<280||x>900?293:180
   rect(x,y-h,4,h);rect(x-17,y-h+15,38,3);rect(x-9,y-h+5,20,3)
   line([x-25,y,x,y-h+15,x+27,y],1.7)
  }
  rect(470,216,37,84);rect(467,212,42,11);rect(470,237,37,7,paper)
  for(let x=525;x<890;x+=51){
   rect(x,258+rnd()*18,45,40)
   for(let k=4;k<44;k+=5)rect(x+k,278,1,13,paper)
  }
  function beam(x,y,X,Y,w){
   c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));let len=Math.hypot(Y-y,X-x)
   rect(0,-w/2,len,4);rect(0,w/2,len,4)
   for(let j=0;j<len-w;j+=w)line([j,-w/2,j+w/2,w/2,j+w,-w/2],3)
   c.restore()
  }
  beam(637,300,670,62,15);beam(718,300,689,62,15)
  for(let j=0;j<9;j++)rect(666-j*3,67+j*25,30+j*6,4)
  rect(658,53,45,12);rect(678,26,3,28)
  line([486,280,671,55,848,293],2);line([415,160,678,54,941,288])
  beam(770,275,977,132,13);beam(768,278,778,193,10)
  line([766,272,778,188,975,127,975,247],2);rect(971,237,9,15)
  beam(547,262,444,151,10);line([545,262,555,192,444,146],2)
 }else{
  for(let x=0;x<W;x+=36){let h=rnd()*100+18;rect(x,330-h,35,h);for(let y=340-h;y<330;y+=10)rect(x+5,y,20,2,paper)}
 }
 rect(0,marine?355:329,W,165)
 for(let j=0;j<2500;j++){
  let y=326+rnd()*165,x=rnd()*W
  if(marine&&y<365&&x>260&&x<945)continue
  let l=(rnd()*48+5)*(y-290)/137
  line([x,y,x+l*.3,y-rnd()*3,x+l,y],rnd()*2+.6,Math.abs(x-860)<rnd()*155?red:paper)
 }
 for(let j=0;j<54000;j++)rect(rnd()*W,rnd()*H,rnd()*2,1,rnd()>.5?'#fff9dd4d':'#0c141434')
}
