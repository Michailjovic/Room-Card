#!/usr/bin/env node
// tools/release.js against a stand-in for GitHub's gh: the files come before the release, and a
// failure on the way leaves nothing public. Usage: node tests/release.test.js
'use strict';
const {spawnSync}=require('child_process');
const fs=require('fs'),os=require('os'),path=require('path');
if(process.platform==='win32'){console.log('release tests need a POSIX shell script as gh — skipped on Windows');process.exit(0);}
let fails=0;const t=function(n,ok,more){console.log((ok?'PASS ':'FAIL ')+n+(ok||!more?'':'\n     '+more));if(!ok)fails++;};
const B=['room-overlay-card.js','room-overlay-card-studio.js','room-overlay-card-floorplan.js'];
const V={'room-overlay-card.js':'ROC_VERSION','room-overlay-card-studio.js':'ROC_STUDIO_VERSION','room-overlay-card-floorplan.js':'ROC_FP_VERSION'};
// the stand-in keeps its release in <dir>/gh/state.json and logs every call that changes something
const GH=`#!/usr/bin/env node
const fs=require('fs'),p=require('path'),D=process.env.FAKE_GH,F=p.join(D,'state.json');
const s=fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{rel:{},log:[],fail:{}};
const a=process.argv.slice(2),cmd=a[1],tag=a[2],r=s.rel[tag],save=()=>fs.writeFileSync(F,JSON.stringify(s));
const no=(m)=>{save();console.error(m);process.exit(1);};
if(s.fail[cmd]){s.fail[cmd]--;no('HTTP 503');}
if(cmd==='view'){if(!r)no('release not found');console.log(String(r.draft));process.exit(0);}
s.log.push(cmd+(cmd==='edit'?' '+a.slice(3).join(' '):''));
if(cmd==='create'){s.rel[tag]={draft:a.includes('--draft'),pre:a.includes('--prerelease'),title:a[a.indexOf('--title')+1],target:a[a.indexOf('--target')+1],notes:fs.readFileSync(a[a.indexOf('--notes-file')+1],'utf8'),files:{}};}
else if(!r)no('release not found');
else if(cmd==='upload')a.slice(3).filter(x=>!x.startsWith('--')).forEach(x=>{r.files[p.basename(x)]=s.cut?'cut':fs.readFileSync(x,'utf8');});
else if(cmd==='download'){const f=a[a.indexOf('-p')+1];if(!(f in r.files))no('no assets match');fs.writeFileSync(p.join(a[a.indexOf('-D')+1],f),r.files[f]);}
else if(cmd==='delete')delete s.rel[tag];
else if(cmd==='edit')r.draft=false;
save();
`;
function repo(version,o){
  o=o||{};const d=fs.mkdtempSync(path.join(os.tmpdir(),'roc-rel-')),w=function(f,x,m){fs.mkdirSync(path.dirname(path.join(d,f)),{recursive:true});fs.writeFileSync(path.join(d,f),x,m?{mode:m}:undefined);};
  w('tools/release.js',fs.readFileSync(path.join(__dirname,'..','tools','release.js')));
  w('package.json',JSON.stringify({version:version}));w('CHANGELOG.md','## ['+(o.changelog||version)+'] - x\n');
  if(!o.noNotes)w('docs/releases/RELEASE_NOTES_v'+version+'.md','# notes '+version);
  B.forEach(function(f){w(f,'const '+V[f]+"='"+(o.code||version)+"';\n");if(o.lacks!==f){w('dist/'+f,'built '+f);w('dist/'+f+'.map','{}');}});
  w('bin/gh',GH,0o755);w('gh/state.json',JSON.stringify(Object.assign({rel:{},log:[],fail:{}},o.gh)));
  return{run:function(){const r=spawnSync(process.execPath,[path.join(d,'tools/release.js')].concat([].slice.call(arguments)),{encoding:'utf8',env:Object.assign({},process.env,{PATH:path.join(d,'bin')+path.delimiter+process.env.PATH,FAKE_GH:path.join(d,'gh'),GITHUB_SHA:'abc123',ROC_RELEASE_WAIT:'1',GITHUB_OUTPUT:path.join(d,'out')})}),of=path.join(d,'out');
    return{ok:r.status===0,out:r.stdout+r.stderr,due:fs.existsSync(of)?fs.readFileSync(of,'utf8').trim():'',s:JSON.parse(fs.readFileSync(path.join(d,'gh/state.json'),'utf8'))};}};
}
let r=repo('8.2.0').run('publish'),x=r.s.rel['v8.2.0'];
t('a release goes out with its files, notes and commit',r.ok&&x&&!x.draft&&!x.pre&&Object.keys(x.files).length===6&&x.notes==='# notes 8.2.0'&&x.target==='abc123'&&x.title==='v8.2.0',r.out);
t('…a draft first, published last',r.s.log[0]==='create'&&/^edit .*--draft=false/.test(r.s.log[r.s.log.length-1])&&r.s.log.indexOf('upload')>0&&r.s.log.filter(function(l){return/^edit/.test(l);}).length===1,r.s.log.join(' > '));
r=repo('8.2.0-beta.1').run('publish');x=r.s.rel['v8.2.0b1'];
t('a beta: tag v8.2.0b1, a pre-release, never the latest',r.ok&&x&&x.pre&&!x.draft&&!r.s.log.some(function(l){return/--latest/.test(l);}),r.out);
r=repo('8.2.0',{gh:{fail:{upload:2,edit:1}}}).run('publish');
t('GitHub answering 503 now and then does not stop it',r.ok&&!r.s.rel['v8.2.0'].draft,r.out);
r=repo('8.2.0',{gh:{fail:{upload:9}}}).run('publish');
t('an upload that never works leaves only a draft',!r.ok&&r.s.rel['v8.2.0'].draft===true,r.out);
r=repo('8.2.0',{gh:{cut:true}}).run('publish');
t('a file that arrives cut short leaves only a draft',!r.ok&&r.s.rel['v8.2.0'].draft===true&&/is not the built one/.test(r.out),r.out);
r=repo('8.2.0',{gh:{rel:{'v8.2.0':{draft:true,files:{}}}}}).run('publish');
t('the draft of a failed attempt is replaced',r.ok&&r.s.log[0]==='delete'&&!r.s.rel['v8.2.0'].draft,r.out);
r=repo('8.2.0',{gh:{rel:{'v8.2.0':{draft:false,files:{}}}}}).run('publish');
t('a version that is already out is not touched',!r.ok&&!r.s.log.length&&/already released/.test(r.out),r.out);
[[{code:'8.1.0'},'a bundle of another version'],[{changelog:'8.1.0'},'no section in the changelog'],[{noNotes:true},'no release notes'],[{lacks:B[1]},'the studio not built']].forEach(function(c){
  const q=repo('8.2.0',c[0]).run('publish');t('stops before anything is made: '+c[1],!q.ok&&!q.s.log.length,q.out);});
r=repo('8.2.0').run('check');t('check changes nothing',r.ok&&!r.s.log.length,r.out);
// after every push to the default branch
r=repo('8.2.0').run('due');t('a push with a new version is due',r.ok&&r.due==='due=true'&&!r.s.log.length,r.out);
r=repo('8.2.0',{noNotes:true,gh:{rel:{'v8.2.0':{draft:false,files:{}}}}}).run('due');t('a push without a new version: nothing to do, and no error',r.ok&&r.due==='due=false'&&!r.s.log.length,r.out);
r=repo('8.2.0',{gh:{rel:{'v8.2.0':{draft:true,files:{}}}}}).run('due');t('a draft left by a failed attempt is tried again',r.ok&&r.due==='due=true',r.out);
r=repo('8.2.0',{noNotes:true}).run('due');t('a new version without release notes is an error',!r.ok&&r.due==='',r.out);
r=repo('8.2.0',{gh:{fail:{view:9}}}).run('due');t('no answer from GitHub is not taken for "not released"',!r.ok&&r.due==='',r.out);
r=repo('8.2.0',{gh:{rel:{'v4.6.2':{draft:false,files:{}}}}}).run('attach','v4.6.2');
t('attach: the files of an old release',r.ok&&Object.keys(r.s.rel['v4.6.2'].files).length===6&&!r.s.log.some(function(l){return/^(edit|create|delete)/.test(l);}),r.out);
console.log(fails?'FAILURES: '+fails:'ALL RELEASE TESTS PASSED');process.exit(fails?1:0);
