from pathlib import Path
import re
base=Path(__file__).resolve().parent
index=(base/'DIZIN.md').read_text()
titles,pages=index.split('## Sayfa envanteri')
jobs=(base/'ISLER.md').read_text()
ids=re.findall(r'^- \[[ xX]\] (\w+\d+) ·',jobs,re.M)
assert len(ids)==len(set(ids))==34
for part,count in [(titles,154),(pages,177)]:
 rows=re.findall(r'^(\d+) \| (BA\d+) \|',part,re.M)
 assert len(rows)==count and all(k in ids for _,k in rows)
 assert [int(n) for n,k in rows]==sorted(int(n) for n,k in rows)
assert [int(n) for n,k in rows]==list(range(1,178))
assert len(re.findall(r'^- `', (base/'AYARLAR.md').read_text(), re.M))==34
for f in base.glob('*.md'):
 for target in re.findall(r'\]\(([^)]+)\)',f.read_text()):
  assert (base/target).is_file(),target
print('OK · 34 iş, 154 başlık, 177 sayfa, 34 birleşim ve belge bağlantıları')
