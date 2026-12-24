()=>{
 const wall=(id,a,b,g=12.5)=>({id,name:id,a,b,type:'Perde',w:25,h:60,beamGrip:g,wallHeight:300,grid:5});
 const a=[0,0],b=[2,0],c=[2,2],d=[0,2],h=[1,1];
 const col={type:'Kolon',a,id:'S2',name:'S2',w:60,h:30,anchor:0,cutProfile:[[0,0],[1,0],[1,1],[.5,1]]};
 const w1=wall('P1',a,b,0),w2=wall('P2',a,c,25),w3=wall('P3',c,b,25);
 M={x:[0,200,400],y:[0,200,400],outline:[a,b,c],floors:[{name:'Zemin',h:300,e:[w1,w2,w3,col]}]};
 fi=0;selected=w2.id;tool='Perde';view='form';ensureFloorAxes(M);setup();fit();
 const raw=JSON.stringify(M),f=F(),pc=polygonClipping;
 const check=()=>{
 const s=wallSolids(M,f);
 if(s.issues.length)throw Error(JSON.stringify(s.issues));
 for(const [e,p] of s){
 if(!p.length)throw Error('empty');
 for(const q of p.flat(2))if(q[0]<q[1]-1e-6||q[1]<-1e-6||q[0]>400.00001)throw Error('outside');
 for(const [o,r] of s)if(o!==e&&pc.intersection(p,r).length)throw Error('overlap');
 if(f.e.includes(col)&&pc.intersection(p,[rect(col)]).length)throw Error('column');
 }
 for(view of ['plan','form','3d'])render();
 return s;
 };
 w1.beamGrip=25;
 const fitNet=check();
 if(fitNet.fitted.get(w1).beamGrip!==0)throw Error('edge');
 w1.beamGrip=0;
 check();if(JSON.stringify(M)!==raw)throw Error('mutation');
 f.e.pop();check();
 M.outline=[a,b,c,d];f.e=[wall('P4',a,h),wall('P5',h,[1,2])];
 const n=wallSolids(M,f);if(n.issues.length||!wallHit(n.get(f.e[0]),[205,190])&&!wallHit(n.get(f.e[1]),[205,190]))throw Error('gap');
 f.e=[wall('P6',d,c),{...col,a:[1,2],cutProfile:null,h:60,anchor:4}];
 if(wallSolids(M,f).get(f.e[0]).length!==2)throw Error('split');
 return 'wall tests passed'
}
