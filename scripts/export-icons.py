import json,struct,pathlib,html,re,sys
D=json.load(open(sys.argv[1]));N=D['nodeChanges'];p=pathlib.Path(__file__).resolve().parent.parent;(p/'src/icons').mkdir(exist_ok=True)
def gid(g):return f"{g['sessionID']}:{g['localID']}"
by={gid(x['guid']):x for x in N};ch={}
for n in N:ch.setdefault(gid(n.get('parentIndex',{}).get('guid',{'sessionID':-1,'localID':-1})),[]).append(n)
def path(i):
 b=bytes(D['blobs'][i]['bytes'].values());o=0;parts=[]
 while o<len(b):
  c=b[o];o+=1
  if c==0:parts.append('Z');continue
  count={1:2,2:2,4:6}[c];v=struct.unpack_from('<'+'f'*count,b,o);o+=count*4;parts.append({1:'M',2:'L',4:'C'}[c]+' '.join(format(a,'.7g') for a in v))
 return ' '.join(parts)
def network(n):
 v=n['vectorData'];b=bytes(D['blobs'][v['vectorNetworkBlob']]['bytes'].values());vc,sc,rc=struct.unpack_from('<III',b);o=12;vs=[];ss=[]
 for _ in range(vc):
  st,x,y=struct.unpack_from('<Iff',b,o);o+=12;vs.append((x,y))
 for _ in range(sc):
  st,a,ax,ay,z,zx,zy=struct.unpack_from('<IIffIff',b,o);o+=28;ss.append((a,z,ax,ay,zx,zy))
 loops=[]
 for _ in range(rc):
  packed,nl=struct.unpack_from('<II',b,o);o+=8
  for _ in range(nl):
   count=struct.unpack_from('<I',b,o)[0];o+=4;inds=list(struct.unpack_from('<'+'I'*count,b,o));o+=4*count;loops.append(inds)
 assert o==len(b),(gid(n['guid']),o,len(b))
 def chain(inds,closed):
  if not inds:return ''
  remaining=list(inds);s=ss[remaining.pop(0)];a,z,ax,ay,zx,zy=s;start=a;cur=a;out=f'M{vs[a][0]} {vs[a][1]} '
  seq=[s]
  while remaining:
   cur=seq[-1][1];j=next((j for j,i in enumerate(remaining) if cur in ss[i][:2]),None)
   if j is None:break
   s=ss[remaining.pop(j)]
   if s[0]!=cur:s=(s[1],s[0],s[4],s[5],s[2],s[3])
   seq.append(s)
  for a,z,ax,ay,zx,zy in seq:
   A=vs[a];Z=vs[z]
   out+=(f'C{A[0]+ax} {A[1]+ay} {Z[0]+zx} {Z[1]+zy} {Z[0]} {Z[1]} ' if any([ax,ay,zx,zy]) else f'L{Z[0]} {Z[1]} ')
  if seq[-1][1]==start:out+='Z '
  if remaining:out+=chain(remaining,closed)
  return out
 paths=' '.join(chain(i,True) for i in loops) if loops else chain(list(range(sc)),False)
 fill=any(a.get('visible',True) for a in n.get('fillPaints',[]));stroke=any(a.get('visible',True) for a in n.get('strokePaints',[]))
 if not fill and not stroke:return ''
 sx=n['size']['x']/v['normalizedSize']['x'] if v['normalizedSize']['x'] else 1;sy=n['size']['y']/v['normalizedSize']['y'] if v['normalizedSize']['y'] else 1
 return f'<path transform="scale({sx} {sy})" d="{paths}" fill="'+('currentColor' if fill else 'none')+'" stroke="'+('currentColor' if stroke else 'none')+f'" stroke-width="{n.get("strokeWeight",1)/max(sx,sy)}" stroke-linecap="{n.get("strokeCap","NONE").lower().replace("none","butt")}" stroke-linejoin="{n.get("strokeJoin","MITER").lower()}"/>'

def render(n,root=False):
 if n.get('visible',True)==False:return ''
 t=n.get('transform',{});transform='' if root else ' transform="matrix('+ ' '.join(str(t.get(k,d)) for k,d in [('m00',1),('m10',0),('m01',0),('m11',1),('m02',0),('m12',0)])+')"'
 out=network(n) if 'vectorData' in n and not n.get('fillGeometry') and not n.get('strokeGeometry') else ''
 for field,paints in [('fillGeometry','fillPaints'),('strokeGeometry','strokePaints')]:
  if not any(v.get('visible',True) for v in n.get(paints,[])):continue
  for geo in n.get(field,[]):out+=f'<path d="{path(geo["commandsBlob"])}" fill="currentColor" fill-rule="'+('evenodd' if geo['windingRule']=='ODD' else 'nonzero')+'"/>'
 for child in ch.get(gid(n['guid']),[]):out+=render(child)
 return '<g'+transform+'>'+out+'</g>'
manifest=[]
for n in N:
 if n['type']!='SYMBOL' or not n['name'].startswith(('Feather Icons /','Phosphor Icons /')):continue
 body=render(n,True)
 if '<path ' not in body:continue
 name=re.sub('[^a-z0-9]+','-',n['name'].lower()).strip('-')+'-'+gid(n['guid']).replace(':','-');size=n['size'];svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{size["x"]}" height="{size["y"]}" viewBox="0 0 {size["x"]} {size["y"]}">{body}</svg>'
 (p/f'src/icons/{name}.svg').write_text(svg);manifest.append({'name':n['name'],'id':gid(n['guid']),'file':name+'.svg','width':size['x'],'height':size['y']})
# Rating uses the actual overridden star outline recorded on the instance.
n=by['1:4563'];g=n['derivedSymbolData'][-1];t=g['transform'];svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path transform="translate({t["m02"]} {t["m12"]})" d="{path(g["fillGeometry"][0]["commandsBlob"])}"/></svg>'
(p/'src/icons/rating-star.svg').write_text(svg)
(p/'data/icons.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2));print('Exported',len(manifest),'icons and exact rating star')
for id,name in [('1:3793','checkbox-check'),('1:3799','checkbox-indeterminate'),('1:3913','radio-dot')]:
 n=by[id];parts=[]
 for g in n['derivedSymbolData']:
  t=g.get('transform',{});shape=''.join('<path d="'+path(geo['commandsBlob'])+'"/>' for field in ['fillGeometry','strokeGeometry'] for geo in g.get(field,[]))
  if shape:parts.append(f'<g transform="translate({t.get("m02",0)} {t.get("m12",0)})">{shape}</g>')
 size=n['size'];(p/f'src/icons/{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{size["x"]}" height="{size["y"]}" viewBox="0 0 {size["x"]} {size["y"]}">'+''.join(parts)+'</svg>')
(p/'src/icon-manifest.js').write_text('export const icons = '+json.dumps({a['id']:a for a in manifest},ensure_ascii=False)+';\n')
