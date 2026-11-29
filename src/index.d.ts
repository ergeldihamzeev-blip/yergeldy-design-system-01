export interface ButtonProps {label:string;content?:'text'|'text_icon'|'icon';iconId?:string;variant?:'primary'|'secondary'|'outline'|'text_btn';size?:'normal'|'large';disabled?:boolean;type?:'button'|'submit'|'reset';onClick?:(event:MouseEvent)=>void}
export function Button(props:ButtonProps):HTMLButtonElement;
export interface FieldProps {label?:string;ariaLabel?:string;name?:string;disabled?:boolean;required?:boolean}
export function Textarea(props:FieldProps & {helperText?:string;maxLength?:number;value?:string;source?:'1:4125'|'1:4729';onInput?:(event:Event)=>void}):HTMLDivElement;
export function Select(props:FieldProps & {options:{label:string;value:string;disabled?:boolean}[];value?:string|string[];multiple?:boolean;source?:'1:4380'|'1:4932';onChange?:(event:Event)=>void}):HTMLDivElement;
export interface ChoiceProps {label:string;name?:string;value?:string;checked?:boolean;indeterminate?:boolean;disabled?:boolean;required?:boolean;onChange?:(event:Event)=>void}
export function Checkbox(props:ChoiceProps):HTMLLabelElement;
export function Radio(props:ChoiceProps):HTMLLabelElement;
export function Switch(props:ChoiceProps):HTMLLabelElement;
export const recipes:Record<string,{setId:string;kind:string;props:Record<string,string>;css:Record<string,string>}>;
export function resolveRecipe(setId:string,props:Record<string,string>):string;

export function Rating(props:{label:string;name?:string;value?:number;disabled?:boolean;onChange?:(event:Event)=>void}):HTMLFieldSetElement;
export interface MenuItem {iconId?:string;children?:MenuItem[];expanded?:boolean;label:string;value:string;level?:'main'|'inner';active?:boolean;disabled?:boolean}
export function Menu(props:{label:string;items:MenuItem[];onSelect?:(item:MenuItem)=>void}):HTMLElement;

export const icons:Record<string,{name:string;id:string;file:string;width:number;height:number}>;
export function Icon(props:{id:string;label?:string}):HTMLSpanElement;
