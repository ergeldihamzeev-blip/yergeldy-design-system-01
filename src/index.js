import {icons} from './icon-manifest.js';
export {icons};
import {recipes} from './recipes.js';
export {recipes};
let sequence=0;
export function resolveRecipe(setId, props){
 const found=Object.entries(recipes).find(([,r])=>r.setId===setId && Object.entries(props).every(([k,v])=>r.props[k]===v));
 if(!found) throw new RangeError(`No Figma variant for ${setId}: ${JSON.stringify(props)}`);
 return found[0];
}
function el(tag,cls){const e=document.createElement(tag);e.className=cls;return e;}
function states(control, set, props, stateKey='State'){
 let hover=false,focus=false,pressed=false;
 const apply=()=>{
  const state=control.disabled?'disabled':pressed?'pressed':focus?'focused':hover?'hover':stateKey==='Property 1'&&control.value?'filled':'default';
  try{control.dataset.recipe=resolveRecipe(set,{...props,[stateKey]:state});}
  catch(err){if(!(err instanceof RangeError))throw err;control.dataset.recipe=resolveRecipe(set,{...props,[stateKey]:focus?'focused':'default'});}
 };
 for(const [event,fn] of Object.entries({pointerenter:()=>hover=true,pointerleave:()=>{hover=false;pressed=false},pointerdown:()=>pressed=true,pointerup:()=>pressed=false,pointercancel:()=>pressed=false,focus:()=>focus=true,blur:()=>{focus=false;pressed=false},keydown:e=>{if(e.key===' '||e.key==='Enter')pressed=true},keyup:()=>pressed=false}))control.addEventListener(event,e=>{fn(e);apply()});
 control.addEventListener('input',apply);
 new MutationObserver(apply).observe(control,{attributes:true,attributeFilter:['disabled']}); apply();
}
export function Button({label,variant='primary',size='normal',disabled=false,onClick,type='button',content='text',iconId='1:1028'}={}){
 if(!label)throw new TypeError('Button requires a non-empty label');
 const b=el('button','ds-button');b.type=type;if(content!=='icon')b.textContent=label;else b.setAttribute('aria-label',label);if(content!=='text')b.append(iconSlot(iconId,size==='large'?20:16));b.disabled=disabled;
 states(b,'1:3172',{Content:content,Size:size,Type:variant});if(onClick)b.addEventListener('click',onClick);return b;
}
function field(label,ariaLabel){
 if(!label&&!ariaLabel)throw new TypeError('Provide label or ariaLabel');
 const root=el('div','ds-field'),id=`ds-${++sequence}`;
 if(label){const l=el('label','');l.htmlFor=id;l.textContent=label;root.append(l)}return {root,id};
}
export function Textarea({label,ariaLabel,helperText='',maxLength=100,value='',name='',disabled=false,required=false,onInput,source='1:4729'}={}){
 if(!['1:4125','1:4729'].includes(source))throw new RangeError('Unknown Textarea source');
 const {root,id}=field(label,ariaLabel),control=el('textarea','ds-control');control.id=id;control.name=name;control.value=value;control.disabled=disabled;control.required=required;control.maxLength=maxLength;control.placeholder='Placeholder';if(ariaLabel)control.setAttribute('aria-label',ariaLabel);
 states(control,source,{Label:label?'on':'off','Helper text':helperText?'on':'off'},'Property 1');root.append(control);
 if(helperText){const helper=el('div','ds-helper'),text=el('span',''),count=el('span','');helper.id=id+'-help';text.textContent=helperText;const update=()=>count.textContent=`${control.value.length}/${maxLength}`;update();control.addEventListener('input',update);helper.append(text,count);root.append(helper);control.setAttribute('aria-describedby',helper.id)}
 if(onInput)control.addEventListener('input',onInput);return root;
}
export function Select({label,ariaLabel,options=[],value,name='',disabled=false,required=false,onChange,source='1:4932',multiple=false}={}){
 if(!['1:4380','1:4932'].includes(source))throw new RangeError('Unknown Select source');
 const {root,id}=field(label,ariaLabel),native=el('select','ds-native-select'),button=el('button','ds-control ds-select-trigger'),list=el('div','ds-select-list');
 root.classList.add('ds-select');native.id=id;native.name=name;native.tabIndex=-1;native.setAttribute('aria-hidden','true');native.multiple=multiple;native.disabled=disabled;native.required=required;if(ariaLabel)native.setAttribute('aria-label',ariaLabel);
 for(const item of options){const o=el('option','');o.value=item.value;o.textContent=item.label;o.disabled=!!item.disabled;if(multiple)o.selected=Array.isArray(value)&&value.includes(item.value);native.append(o)}if(value!==undefined&&!multiple)native.value=value;
 button.type='button';button.disabled=disabled;button.setAttribute('role','combobox');button.setAttribute('aria-label',label||ariaLabel);button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',id+'-list');button.setAttribute('aria-haspopup','listbox');if(required)button.setAttribute('aria-required','true');
 list.id=id+'-list';list.setAttribute('role','listbox');list.classList.toggle('ds-list-multiple',multiple);list.setAttribute('aria-label',label||ariaLabel);if(multiple)list.setAttribute('aria-multiselectable','true');list.hidden=true;
 let cursor=-1;
 const update=()=>{button.replaceChildren();const text=el('span','');text.textContent=Array.from(native.selectedOptions).map(o=>o.textContent).join(', ')||'Select';button.append(text,iconSlot('1:14',16));Array.from(list.children).forEach((e,i)=>{e.setAttribute('aria-selected',String(native.options[i].selected));e.classList.toggle('ds-option-selected',native.options[i].selected)})};
 const focusOption=i=>{const enabled=options.map((o,j)=>!o.disabled?j:-1).filter(j=>j>=0);if(!enabled.length)return;cursor=enabled.includes(i)?i:enabled[0];Array.from(list.children).forEach((e,j)=>e.classList.toggle('ds-option-focus',j===cursor));button.setAttribute('aria-activedescendant',id+'-option-'+cursor)};
 const open=()=>{if(button.disabled)return;list.hidden=false;button.setAttribute('aria-expanded','true');focusOption(native.selectedIndex)};
 const close=()=>{list.hidden=true;button.setAttribute('aria-expanded','false');button.removeAttribute('aria-activedescendant')};
 const choose=i=>{if(i<0||options[i]?.disabled)return;if(multiple)native.options[i].selected=!native.options[i].selected;else native.selectedIndex=i;native.dispatchEvent(new Event('input',{bubbles:true}));native.dispatchEvent(new Event('change',{bubbles:true}));if(!multiple)close();button.focus()};
 options.forEach((item,i)=>{const o=el('div','ds-select-option');o.id=id+'-option-'+i;o.setAttribute('role','option');o.setAttribute('aria-disabled',String(!!item.disabled));o.textContent=item.label;o.addEventListener('pointerdown',e=>e.preventDefault());o.addEventListener('click',()=>choose(i));list.append(o)});
 button.addEventListener('click',()=>list.hidden?open():close());button.addEventListener('keydown',e=>{const keys=['ArrowDown','ArrowUp','Home','End','Enter',' ','Escape'];if(!keys.includes(e.key))return;e.preventDefault();if(e.key==='Escape'){close();return}if(e.key==='Enter'||e.key===' '){if(list.hidden)open();else choose(cursor);return}if(list.hidden)open();const enabled=options.map((o,i)=>!o.disabled?i:-1).filter(i=>i>=0);const at=enabled.indexOf(cursor);focusOption(e.key==='Home'?enabled[0]:e.key==='End'?enabled.at(-1):enabled[(at+(e.key==='ArrowUp'?-1:1)+enabled.length)%enabled.length])});
 root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))close()});native.addEventListener('focus',()=>button.focus());native.addEventListener('invalid',()=>{button.setAttribute('aria-invalid','true');button.focus()});native.addEventListener('change',e=>{button.removeAttribute('aria-invalid');update();if(onChange)onChange(e)});
 const bindReset=()=>{if(root.closest('form')&&!root.dataset.resetBound){root.closest('form').addEventListener('reset',()=>setTimeout(update,0));root.dataset.resetBound='true'}};root.addEventListener('pointerdown',bindReset);root.addEventListener('focusin',bindReset);
 root.querySelector('label')?.addEventListener('click',e=>{e.preventDefault();button.focus()});states(button,source,{});root.append(native,button,list);update();return root;
}

function choice(kind,{label,name='',value='on',checked=false,indeterminate=false,disabled=false,required=false,onChange}={}){
 if(!label)throw new TypeError('Choice requires a label');
 const root=el('label',`ds-choice ${kind==='switch'?'ds-switch':''}`),control=el('input','');control.type=kind==='radio'?'radio':'checkbox';if(kind==='switch')control.setAttribute('role','switch');control.name=name;control.value=value;control.checked=checked;control.indeterminate=kind==='checkbox'&&indeterminate;control.disabled=disabled;control.required=required;
 root.dataset.kind=kind;const text=el('span','ds-choice-label');text.textContent=label;if(['switch','checkbox','radio'].includes(kind)){control.dataset.custom='true';const visual=el('span','ds-choice-visual');visual.setAttribute('aria-hidden','true');root.append(control,visual,text)}else root.append(control,text);if(onChange)control.addEventListener('change',onChange);return root;
}
export const Checkbox=props=>choice('checkbox',props);
export const Radio=props=>choice('radio',props);
export const Switch=props=>choice('switch',props);

export function Rating({label,name='rating',value=0,disabled=false,onChange}={}){
 if(!label)throw new TypeError('Rating requires a label');
 if(!Number.isInteger(value)||value<0||value>5)throw new RangeError('Rating must be an integer between 0 and 5');
 const root=el('fieldset','ds-rating'),legend=el('legend','ds-rating-legend'),row=el('div','ds-rating-row');legend.textContent=label;root.disabled=disabled;root.append(legend,row);
 const controls=[];
 const update=()=>{const selected=controls.find(c=>c.checked);const score=selected?Number(selected.value):0;controls.forEach((c,i)=>c.parentElement.dataset.filled=String(i<score))};
 for(let i=1;i<=5;i++){
  const wrapper=el('label','ds-rating-star'),input=el('input',''),visual=el('span','');input.type='radio';input.name=name;input.value=String(i);input.checked=i===value;input.setAttribute('aria-label',`${i} из 5`);visual.setAttribute('aria-hidden','true');wrapper.append(input,visual);row.append(wrapper);controls.push(input);input.addEventListener('change',e=>{update();if(onChange)onChange(e)});
 }
 root.addEventListener('focusin',()=>{if(root.form&&!root.dataset.resetBound){root.form.addEventListener('reset',()=>setTimeout(update,0));root.dataset.resetBound='true'}});update();return root;
}

export function Menu({label,items,onSelect}={}){
 if(!label||!Array.isArray(items))throw new TypeError('Menu requires a label and items');
 const root=el('nav','ds-menu');root.setAttribute('aria-label',label);
 const add=(parent,entries,nested=false)=>{for(const item of entries){
  if(!item.label)throw new TypeError('Menu item requires label');
  const button=el('button','ds-menu-item');button.type='button';button.dataset.level=nested||item.level==='inner'?'inner':'main';button.disabled=!!item.disabled;
  if(item.iconId)button.append(iconSlot(item.iconId,20));const text=el('span','ds-menu-text');text.textContent=item.label;button.append(text);
  if(item.active)button.setAttribute('aria-current','page');parent.append(button);
  if(item.children?.length){const group=el('div','ds-menu-group');group.id=`ds-menu-${++sequence}`;group.hidden=!item.expanded;button.setAttribute('aria-expanded',String(!group.hidden));button.setAttribute('aria-controls',group.id);const arrow=iconSlot(group.hidden?'1:14':'1:16',16);button.append(arrow);parent.append(group);add(group,item.children,true);button.addEventListener('click',()=>{group.hidden=!group.hidden;button.setAttribute('aria-expanded',String(!group.hidden));arrow.replaceChildren(iconSlot(group.hidden?'1:14':'1:16',16))});group.addEventListener('keydown',e=>{if(e.key==='Escape'){group.hidden=true;button.setAttribute('aria-expanded','false');button.focus()}})}else button.addEventListener('click',()=>{root.querySelectorAll('[aria-current]').forEach(e=>e.removeAttribute('aria-current'));button.setAttribute('aria-current','page');if(onSelect)onSelect(item)});
 }};add(root,items);return root;
}

export function Icon({id,label}={}){
 const asset=icons[id];if(!asset)throw new RangeError('Unknown Figma icon ID: '+id);
 const e=el('span','ds-icon');e.style.width=asset.width+'px';e.style.height=asset.height+'px';e.style.maskImage=`url("${new URL('./icons/'+asset.file,import.meta.url).href}")`;if(label){e.setAttribute('role','img');e.setAttribute('aria-label',label)}else e.setAttribute('aria-hidden','true');return e;
}

function iconSlot(id,size){const slot=el('span','ds-icon-slot'),icon=Icon({id});const asset=icons[id];slot.style.width=size+'px';slot.style.height=size+'px';icon.style.transform=`scale(${size/asset.width},${size/asset.height})`;slot.append(icon);return slot;}
