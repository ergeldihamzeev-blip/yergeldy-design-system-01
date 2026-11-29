import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {writeFile,mkdir} from 'node:fs/promises';
const server=spawn('python3',['-m','http.server','4175','--bind','127.0.0.1'],{stdio:'ignore'});
let browser;
try{
 for(let i=0;i<100;i++){try{await fetch('http://127.0.0.1:4175');break}catch{await new Promise(r=>setTimeout(r,50))}}
 browser=await chromium.launch(process.platform==='darwin'?{channel:'chrome'}:{});
 const context=await browser.newContext({viewport:{width:1280,height:1000}});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:4175/examples/');await page.evaluate(()=>document.fonts.ready);
 const combo=page.getByRole('combobox',{name:'Статус'});await combo.focus();await page.keyboard.press('Enter');assert.equal(await combo.getAttribute('aria-expanded'),'true');await page.keyboard.press('End');await page.keyboard.press('Enter');assert.equal(await page.locator('select[name=status]').inputValue(),'ready');assert.equal(await combo.getAttribute('aria-expanded'),'false');
 await page.getByRole('radio',{name:'5 из 5',exact:true}).check();await page.getByRole('radio',{name:'5 из 5',exact:true}).focus();await page.keyboard.press('ArrowLeft');assert.equal(await page.locator('.ds-rating input:checked').inputValue(),'4');
 await page.getByRole('switch').check();assert.equal(await page.getByRole('switch').isChecked(),true);
 await page.getByLabel('Комментарий').fill('Browser test');await page.getByRole('button',{name:'Сохранить',exact:true}).click();assert.match(await page.locator('#result').textContent(),/Browser test/);
 for(const size of [{width:1280,height:1000},{width:375,height:812}]){await page.setViewportSize(size);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.screenshot({path:`docs/preview-${size.width}.png`,fullPage:true})}
 await page.goto('http://127.0.0.1:4175/examples/catalog.html');await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator('#icons .ds-icon').count(),232);await page.getByRole('button',{name:'Компоненты',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Поля',exact:true}).isVisible(),true);await page.screenshot({path:'docs/catalog.png',fullPage:true});await page.goto('http://127.0.0.1:4175/examples/');const audit=await new AxeBuilder({page}).analyze();await mkdir('docs',{recursive:true});await writeFile('docs/accessibility-audit.json',JSON.stringify(audit.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),null,2));
 const nonContrast=audit.violations.filter(v=>v.id!=='color-contrast');assert.deepEqual(nonContrast.map(v=>v.id),[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({browser:'Chromium',passed:true,errors,contrastFindings:audit.violations.filter(v=>v.id==='color-contrast').length}));
}finally{await browser?.close();server.kill()}
