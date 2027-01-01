const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(require('path').join(__dirname,'../exercises/interactive_rl.html'),'utf8');
const guide=html.match(/<div class="lab-brief">([\s\S]*?)<section\b/);
assert(guide, 'The decision guide should appear before the controls');
const headings={
  en:['Purpose','Practical objective','Why it matters'],
  fr:['But','Objectif pratique','Enjeu'],
  nl:['Doel','Leerdoel','Waarom dit telt'],
  vi:['Mục đích','Mục tiêu thực hành','Ý nghĩa']
};
for (const [lang,expected] of Object.entries(headings)) {
  const block=guide[1].split('<div lang="'+lang+'">')[1]?.split('<div lang=')[0];
  assert(block, 'Missing lab guide in '+lang);
  const items=[...block.matchAll(/<span class="lab-label">([^<]+)<\/span>([^<]*)/g)];
  assert.deepStrictEqual(items.map(item=>item[1]),expected);
  assert(items.every(item=>item[2].trim()), 'Missing guidance in '+lang);
}

// Parse each inline script separately. Only the simulator runs in the minimal DOM fixture.
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
for (const source of scripts) new vm.Script(source);
const code=scripts.find(source=>source.includes("const MODEL="));
assert(code, 'No simulation model found in the interactive exercise');
const el={};const ctx={clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(){}};
const doc={getElementById(id){if(!el[id])el[id]={value: id==='seed'?'2026':id==='kind'?'stress':id==='budget'?'10': '',textContent:'',disabled:false,innerHTML:'',width:1000,height:250,getContext:()=>ctx};return el[id]}};
const sandbox={document:doc,console};vm.createContext(sandbox);vm.runInContext(code,sandbox);
assert.equal(el.period.textContent,'1 / 60');
for(let t=0;t<60;t++){if(!el.accept.disabled)el.accept.onclick();el.step.onclick()}
assert.equal(el.period.textContent,'Complete');assert.equal(el.step.disabled,true);
assert(Number(el.cost.textContent)>0);assert(Number(el.left.textContent.split('/')[0])<=10);
console.log('Interactive logic passed: completed all 60 periods, no invalid state or budget violation.');
