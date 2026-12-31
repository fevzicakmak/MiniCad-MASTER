"""G02 · Resolve actual plan objects when different floors reuse labels."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium',
                           args=['--no-sandbox', '--no-proxy-server'])
    p = b.new_page(viewport={'width': 390, 'height': 699}, has_touch=True)
    p.goto('http://127.0.0.1:3000')
    p.wait_for_selector('#mcLaunch', state='detached')
    assert p.evaluate("""()=>{
      M=validateProject(reference68a.project('R2'));fi=0;
      for(const f of M.floors){
        for(const type of ['Kolon','Kiriş'])
          f.e.filter(e=>e.type===type).forEach((e,i)=>e.name=(type==='Kolon'?'S':'K')+(i+1));
      }
      const records=amBuild().elements;
      const pick=(floor,type)=>records.filter(e=>e.floor===floor&&e.type===type);
      const live=()=>true;
      for(const floor of [1,0]){
        fi=1-floor;
        const col=pick(floor,'Kolon')[0], beams=pick(floor,'Kiriş'), keys=[beams[0].key,beams.at(-1).key];
        const src=M.floors[floor].e;
        const got=plan125(col.key,keys,live);
        if(got.floor!==floor||got.column!==src[col.sourceIndex]||got.beams.length!==2||
           ![beams[0],beams.at(-1)].every(e=>got.beams.includes(src[e.sourceIndex])))
          throw Error('Yanlış kat veya eleman');
        for(const args of [
          [col.key,[pick(1-floor,'Kiriş')[0].key],live],
          [pick(1-floor,'Kolon')[0].key,keys,live],
          [col.key,['missing'],live], ['missing',keys,live],
          [col.key,keys,()=>false], [col.key,[keys[0],keys[0]],live],
          [col.key,[col.key],live], [keys[0],keys,live]
        ]){
          let rejected=false;
          try{plan125(...args)}catch{rejected=true}
          if(!rejected)throw Error('Geçersiz eşleşme kabul edildi '+JSON.stringify(args));
        }
      }
      return true;
    }""")
    b.close()
