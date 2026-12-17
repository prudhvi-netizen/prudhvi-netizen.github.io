"""Run from this directory with Python 3 and Node 24. No network or packages."""
import csv,hashlib,json,sys,re,subprocess
from pathlib import Path
def checked(p,digest):
    data=Path(p).read_bytes()
    if hashlib.sha256(data).hexdigest()!=digest:
        raise ValueError('Unexpected input bytes: '+p)
    return data.decode('utf-8')
from io import StringIO
rows=list(csv.DictReader(StringIO(checked(sys.argv[1],'d12d6e3bc4c3103966ae786dc435913c0c563dfa328f5a3646d0e62cfeeb474d'))))
clinc=json.loads(checked(sys.argv[2],'3bd88b9e7fa656f83ba89d9bd12ff39807a246a070e7a75e080e6537d6521aa0'))
def norm(s):return re.sub('[^a-z0-9]','',s.lower())
seen={norm(q) for split in clinc.values() for q,_ in split}
for r in rows:r['match']=norm(r['text']) in seen
subprocess.run(['node','score.cjs'],input=json.dumps(rows),text=True,check=True)
