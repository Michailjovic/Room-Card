#!/usr/bin/env node
/**
 * Publishes a release the safe way round: the files first, the release last.
 *
 * Home Assistant's Marketplace and HACS install what is attached to a release. A release that is
 * already public but has no files yet makes them fall back to the repository and pick up whatever
 * file is called room-overlay-card.js there (v8.1.0, 2026-12-24: one source part instead of the
 * card). So the release is made as a DRAFT nobody can install, gets its files, the files are read
 * back and compared, and only then it is published. If anything fails before that, nothing is public.
 *
 * Run by .github/workflows/release.yml, after the build and the tests:
 *   node tools/release.js publish        version from package.json, notes from docs/releases/
 *   node tools/release.js attach <tag>   (re)attach the files of a release that is already public
 *   node tools/release.js check          is this version ready to be released? changes nothing
 *   node tools/release.js due            the same after a push: a version that is already out is fine,
 *                                        there is just nothing to release
 * Needs the gh CLI with GH_TOKEN; GITHUB_SHA is the commit that gets the tag.
 */
'use strict';
const {spawnSync}=require('child_process');
const fs=require('fs'),os=require('os'),path=require('path');
const ROOT=path.join(__dirname,'..');
const WAIT=+(process.env.ROC_RELEASE_WAIT||10000);
const die=function(m){console.error('::error::'+m);process.exit(1);};
const gh=function(args){const r=spawnSync('gh',args,{cwd:ROOT,encoding:'utf8'});return{ok:r.status===0,out:(r.stdout||'').trim(),err:(r.stderr||String(r.error||'')).trim()};};
const sleep=function(ms){Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms);};
// GitHub answers 5xx now and then (v4.6.2 stayed without files because of one)
const retry=function(what,args){
  let r;for(let i=1;i<=5;i++){r=gh(args);if(r.ok)return r;console.log(what+': attempt '+i+' failed — '+r.err);if(i<5)sleep(WAIT*i);}
  die(what+' failed: '+r.err);
};

const [mode,arg]=process.argv.slice(2);
const version=JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'),'utf8')).version;
const inCode=function(f){const m=/const ROC(?:_STUDIO|_FP)?_VERSION='([^']+)'/.exec(fs.readFileSync(path.join(ROOT,f),'utf8'));return m&&m[1];};
const BUNDLES=['room-overlay-card.js','room-overlay-card-studio.js','room-overlay-card-floorplan.js'];
// betas: 8.2.0-beta.1 is tagged v8.2.0b1
const tag=mode==='attach'?arg:'v'+version.replace(/-beta\.?/,'b');
const pre=version.includes('-');

function files(){
  const have=BUNDLES.filter(function(f){return fs.existsSync(path.join(ROOT,'dist',f));});
  if(!have.includes(BUNDLES[0]))die('dist/ is not built — run npm run build first');
  if(mode==='publish'&&have.length!==BUNDLES.length)die('dist/ lacks '+BUNDLES.filter(function(f){return !have.includes(f);}).join(', '));
  return have;
}
function upload(list){
  const all=[];list.forEach(function(f){[f,f+'.map'].forEach(function(x){if(fs.existsSync(path.join(ROOT,'dist',x)))all.push(path.join('dist',x));});});
  retry('Upload',['release','upload',tag].concat(all,['--clobber']));
  // read them back: a file can be attached and still be cut short or the wrong one
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'roc-'));
  list.forEach(function(f){
    retry('Download of '+f,['release','download',tag,'-p',f,'-D',tmp,'--clobber']);
    if(!fs.readFileSync(path.join(tmp,f)).equals(fs.readFileSync(path.join(ROOT,'dist',f))))die('the attached '+f+' is not the built one');
    console.log(f+' attached and verified');
  });
}
function notes(){
  const f=path.join(ROOT,'docs','releases','RELEASE_NOTES_v'+version+'.md');
  if(!fs.existsSync(f))die('there are no release notes: '+path.relative(ROOT,f));
  return f;
}
// what is on GitHub under this tag: null, 'draft' or 'public'
function state(){
  const r=gh(['release','view',tag,'--json','isDraft','--jq','.isDraft']);
  if(r.ok)return r.out==='true'?'draft':'public';
  if(/not found/i.test(r.err))return null;
  die('GitHub does not answer: '+r.err);
}
function ready(){
  BUNDLES.forEach(function(f){if(inCode(f)!==version)die(f+' says version '+inCode(f)+', package.json '+version);});
  if(!fs.readFileSync(path.join(ROOT,'CHANGELOG.md'),'utf8').includes('## ['+version+']'))die('CHANGELOG.md has no section ['+version+']');
  notes();
  const s=state();
  if(s==='public')die(tag+' is already released — raise the version first');
  return s;
}

// the answer for the workflow's next job
const due=function(yes){if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,'due='+yes+'\n');};
if(mode==='due'&&state()==='public'){due(false);console.log('::notice::'+tag+' is already released, nothing to do');}
else if(mode==='check'||mode==='due'){ready();due(true);console.log(tag+' is ready to be released');}
else if(mode==='attach'){
  if(!tag)die('attach needs a tag');
  if(state()===null)die('there is no release '+tag);
  upload(files());
}else if(mode==='publish'){
  const list=files();
  if(ready()==='draft')retry('Removing the draft of an earlier attempt',['release','delete',tag,'--yes']);
  retry('Draft',['release','create',tag,'--draft','--title',tag,'--notes-file',notes()]
    .concat(process.env.GITHUB_SHA?['--target',process.env.GITHUB_SHA]:[],pre?['--prerelease']:[]));
  upload(list);
  retry('Publishing',['release','edit',tag,'--draft=false'].concat(pre?[]:['--latest']));
  console.log(tag+' is out, with its files');
}else die('usage: release.js publish | attach <tag> | check | due');
