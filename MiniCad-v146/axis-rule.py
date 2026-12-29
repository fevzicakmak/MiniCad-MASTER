edit('function change(fn){',Path('axis-rule.js').read_text()+'\nfunction change(fn){')
edit('fn();checkWallChanges(before,M);','fn();checkMemberAxes(before,M);checkWallChanges(before,M);')
edit("const length=norm(sub(end,start));need(length>EPS,'Farklı ikinci uç seçin.');","""const length=norm(sub(end,start));need(length>EPS,'Farklı ikinci uç seçin.');
  requireMemberAxis(floorAxes(m,f),start,end,wall?'Perde':'Kiriş');""")
edit("const onAxis=ax&&points.every", "if(e.type==='Kiriş'||e.type==='Perde')requireMemberAxis(floorAxes(M,F()),points[0],points[1],e.type);\n const onAxis=ax&&points.every")
edit('Hattın ikinci ucunu seçin; taşıyıcı birleşimlerinde kirişler otomatik oluşur.', 'Aynı aks üzerindeki ikinci ucu seçin. Eğik kiriş için önce eğik aks oluşturun.')
edit("return msg('İkinci düğümü seçin.')}let a=two?", "return msg(tool==='Perde'?'Aynı aks üzerindeki ikinci düğümü seçin. Eğik perde için önce eğik aks oluşturun.':'İkinci düğümü seçin.')}let a=two?")
edit("const points=[p],r=angle*Math.PI/180;", """if(e.type==='Kolon'&&!columnIntersection(floorAxes(M,F()),p))throw Error(columnAxisMessage);
 const points=[p],r=angle*Math.PI/180;""")
edit("let n=nearest(x,y);if(!n)return msg('Aks kesişimine yaklaşın.');let d=dimensions();","""let n=nearest(x,y);
 if(tool==='Kolon'&&(!n||!columnIntersection(floorAxes(),pt(n))))return msg(columnAxisMessage);
 if(!n)return msg('Aks kesişimine yaklaşın.');let d=dimensions();""")
edit('Yeni kolon için düğüme dokunun.', 'Kolon için iki aksın kesişimine dokunun.')
