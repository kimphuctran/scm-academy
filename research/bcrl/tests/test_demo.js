const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync(require('path').join(__dirname,'../exercises/interactive_rl.html'),'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const el={};const ctx={clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(){}};
const doc={getElementById(id){if(!el[id])el[id]={value: id==='seed'?'2026':id==='kind'?'stress':id==='budget'?'10': '',textContent:'',disabled:false,innerHTML:'',width:1000,height:250,getContext:()=>ctx};return el[id]}};
const sandbox={document:doc,console};vm.createContext(sandbox);vm.runInContext(code,sandbox);
assert.equal(el.period.textContent,'1 / 60');
for(let t=0;t<60;t++){if(!el.accept.disabled)el.accept.onclick();el.step.onclick()}
assert.equal(el.period.textContent,'Complete');assert.equal(el.step.disabled,true);
assert(Number(el.cost.textContent)>0);assert(Number(el.left.textContent.split('/')[0])<=10);
console.log('Interactive logic passed: completed all 60 periods, no invalid state or budget violation.');
