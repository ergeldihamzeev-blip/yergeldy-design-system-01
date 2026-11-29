import json,pathlib,re,collections
p=pathlib.Path(__file__).resolve().parent.parent; nodes=json.loads((p/'data/nodes.json').read_text())
def gid(g):return f"{g['sessionID']}:{g['localID']}"
by={gid(x['guid']):x for x in nodes}; children=collections.defaultdict(list)
for x in nodes:
 if 'parentIndex' in x:children[gid(x['parentIndex']['guid'])].append(x)
def desc(x):
 out=[];q=list(children[gid(x['guid'])])
 while q:
  t=q.pop(0);out.append(t);q.extend(children[gid(t['guid'])])
 return out
def slug(s):return re.sub('[^a-z0-9]+','-',s.lower()).strip('-')
def color(c,opacity=1):return 'rgba('+', '.join(str(round(c[k]*255)) for k in ['r','g','b'])+', '+str(round(c.get('a',1)*opacity,5))+')'
def paint(ps):return next((color(a['color'],a.get('opacity',1)) for a in ps if a.get('visible',True) and a['type']=='SOLID'),'transparent')
styles=[x for x in nodes if x.get('styleType')]; tokens={};css=[]; keyvars={}
for x in styles:
 name=slug(x['name']);typ=x['styleType']; value=None
 if typ=='FILL':value=paint(x.get('fillPaints',[]));css.append(f'--ds-{name}: {value};');keyvars[x.get('key')]=f'var(--ds-{name})'
 elif typ=='TEXT':value={k:x[k] for k in ['fontName','fontSize','lineHeight','letterSpacing'] if k in x}
 elif typ=='EFFECT':value=x.get('effects',[])
 else:value=x.get('layoutGrids',[])
 tokens[name]={'name':x['name'],'kind':typ,'value':value,'figmaNodeId':gid(x['guid'])}
def fill(x,field,ref):
 k=x.get(ref,{}).get('assetRef',{}).get('key');return keyvars.get(k,paint(x.get(field,[])))
def style(x):
 d={'box-sizing':'border-box','border':'0 solid transparent','background':fill(x,'fillPaints','styleIdForFill'),'border-radius':str(x.get('cornerRadius',0))+'px'}
 if any(a.get('visible',True) for a in x.get('strokePaints',[])):d.update({'border-width':str(x.get('strokeWeight',1))+'px','border-color':fill(x,'strokePaints','styleIdForStrokeFill')})
 d.update({'padding':f"{x.get('stackVerticalPadding',0)}px {x.get('stackPaddingRight',x.get('stackHorizontalPadding',0))}px {x.get('stackPaddingBottom',x.get('stackVerticalPadding',0))}px {x.get('stackHorizontalPadding',0)}px",'gap':str(x.get('stackSpacing',0))+'px'})
 if x.get('effects'):
  shadows=[]
  for a in x['effects']:
   if a.get('visible',True) and a['type'] in ['DROP_SHADOW','INNER_SHADOW']:shadows.append(f"{'inset ' if a['type']=='INNER_SHADOW' else ''}{a['offset']['x']}px {a['offset']['y']}px {a['radius']}px {a.get('spread',0)}px {color(a['color'])}")
  if shadows:d['box-shadow']=', '.join(shadows)
 return d
def typography(x):return {'font-family':'Inter, sans-serif','font-size':str(x.get('fontSize',14))+'px','font-weight':'500' if x.get('fontName',{}).get('style')=='Medium' else '400','line-height':str(x.get('lineHeight',{}).get('value',20))+'px','color':fill(x,'fillPaints','styleIdForFill')}
def decl(d):return ';'.join(f'{k}:{v}' for k,v in d.items())
sets=[x for x in nodes if x.get('isStateGroup')];catalog=[]; rules=[]
for s in sets:
 variants=[]
 for x in children[gid(s['guid'])]:
  if x['type']!='SYMBOL':continue
  props=dict(pair.split('=',1) for pair in x['name'].split(', ') if '=' in pair)
  variants.append({'id':gid(x['guid']),'props':props,'size':x.get('size')})
 catalog.append({'id':gid(s['guid']),'name':s['name'],'properties':s.get('stateGroupPropertyValueOrders',[]),'variants':variants})
# Exact per-variant button and textarea recipes, retaining duplicate sets by source ID.
recipes={}
for sid,kind in [('1:3172','button'),('1:4125','textarea'),('1:4729','textarea'),('1:4380','select'),('1:4932','select')]:
 for x in children[sid]:
  if x['type']!='SYMBOL':continue
  props=dict(pair.split('=',1) for pair in x['name'].split(', ') if '=' in pair); ds=desc(x);target=x
  if kind=='textarea':target=next(t for t in ds if t['type']=='FRAME' and t['name'].startswith('Textarea/'))
  text=next((t for t in desc(target) if t['type']=='TEXT'),None)
  d=style(target)
  if text:d.update(typography(text))
  d['min-height']=str(target['size']['y'])+'px'
  if kind!='button':d['width']='100%'
  if kind=='button' and props.get('Content')=='icon':
   counterpart=next((t for t in children[sid] if t.get('name')==x['name'].replace('Content=icon','Content=text')),None)
   if counterpart:
    labelnode=next((t for t in desc(counterpart) if t['type']=='TEXT'),None)
    if labelnode:d['color']=typography(labelnode)['color']
  recipes[gid(x['guid'])]={'setId':sid,'kind':kind,'props':props,'css':d}
  rules.append(f'[data-recipe="{gid(x["guid"])}"]'+'{'+decl(d)+'}')
(p/'data/tokens.json').write_text(json.dumps(tokens,ensure_ascii=False,indent=2))
(p/'data/catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2))
(p/'src/recipes.js').write_text('export const recipes = '+json.dumps(recipes,ensure_ascii=False)+';\n')
(p/'src/tokens.css').write_text(':root{\n'+'\n'.join(css)+'\n}\n'+ '\n'.join('.ds-type-'+slug(x['name'])+'{'+decl(typography(x))+'}' for x in styles if x['styleType']=='TEXT'))
(p/'src/components.css').write_text('\n'.join(rules)+'''\n.ds-button{display:inline-flex;align-items:center;justify-content:center;cursor:pointer;max-width:100%}.ds-button:disabled{cursor:default}.ds-button:focus-visible,.ds-control:focus-visible{outline:2px solid var(--ds-primary-focus);outline-offset:2px}.ds-field{display:flex;flex-direction:column;gap:4px;width:256px;max-width:100%;font:14px/20px Inter,sans-serif;color:var(--ds-gray-02-90)}.ds-field label{font-size:16px;line-height:24px}.ds-field textarea{resize:vertical;min-width:0}.ds-helper{display:flex;justify-content:space-between;font-size:12px;line-height:16px}.ds-choice{display:inline-flex;align-items:center;gap:10px;font:14px/20px Inter,sans-serif}.ds-choice input{accent-color:var(--ds-primary-main);width:20px;height:20px;margin:0}.ds-switch input{width:28px;height:16px}.ds-row{display:flex;flex-wrap:wrap;align-items:center;gap:16px}\n''')
# Preserve complete node properties needed for future ports, excluding private edit history and glyph outlines.
clean=[]
for x in nodes:
 clean.append({k:v for k,v in x.items() if k not in ['editInfo','derivedTextData','sourceLibraryKey','phase','fillGeometry','strokeGeometry','vectorData']})
(p/'data/nodes.json').write_text(json.dumps(clean,ensure_ascii=False))
print(len(tokens),'tokens;',len(catalog),'sets;',len(recipes),'recipes')
