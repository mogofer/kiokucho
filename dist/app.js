const view=document.querySelector('#view');
const key='kiokucho.v1.';
function read(name){try{return JSON.parse(localStorage.getItem(key+name))||[]}catch{return []}}
function save(name,value){try{localStorage.setItem(key+name,JSON.stringify(value))}catch{document.querySelector('#notice').textContent='このブラウザでは進捗を保存できません。'}}
const checks=new Set(read('checks'));
let subj='歴史', marked=false, topic='', queue=[], index=0, revealed=false, review=false, historyKey='', seen;
const el=id=>document.getElementById(id);
function home(){
 const canFilter=bank.some(q=>q.subject===subj&&q.marked);
 if(!canFilter)marked=false;
 view.innerHTML='<h1>今日の一問一答</h1><section><fieldset><legend>科目</legend>'+[...new Set(bank.map(q=>q.subject))].map(s=>'<button data-s="'+s+'" aria-pressed="'+(s===subj)+'">'+s+'</button>').join('')+'</fieldset>'+(canFilter?'<fieldset><legend>出題範囲</legend>'+['全範囲','マーカー・下線のみ'].map((s,i)=>'<button data-m="'+i+'" aria-pressed="'+(!!i===marked)+'">'+s+'</button>').join('')+'</fieldset>':'')+(marked?'':'<label for="unit">単元</label><select id="unit"><option value="">全分野</option>'+[...new Set(bank.filter(q=>q.subject===subj).map(q=>q.unit))].map(u=>'<option>'+u+'</option>').join('')+'</select>')+'<p id="count"></p><button class="primary" id="start">学習を始める</button></section>';
 view.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{subj=b.dataset.s;topic='';home()});
 view.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{marked=!!Number(b.dataset.m);home()});
 if(el('unit')){el('unit').value=topic;el('unit').onchange=e=>{topic=e.target.value;home()}}
 el('count').textContent='対象 '+pool(false).length+' 問 · 1回最大10問';
 el('start').onclick=()=>start(false)
}
function pool(r){return bank.filter(q=>r?checks.has(q.id):q.subject===subj&&(marked?q.marked:!topic||q.unit===topic))}
function start(r){
 review=r;historyKey=r?'review':'seen.'+subj+'.'+marked;seen=new Set(read(historyKey));queue=[];index=0;
 const remaining=pool(r),counts={};
 while(remaining.length&&queue.length<10){
 let eligible=remaining.filter(q=>!seen.has(q.id));
 if(!eligible.length){for(const q of remaining)seen.delete(q.id);eligible=remaining}
 const min=Math.min(...eligible.map(q=>counts[q.unit]||0));
 const units=[...new Set(eligible.filter(q=>(counts[q.unit]||0)===min).map(q=>q.unit))];
 const u=units[Math.floor(Math.random()*units.length)],group=eligible.filter(q=>q.unit===u);
 const pick=group[Math.floor(Math.random()*group.length)];counts[u]=(counts[u]||0)+1;queue.push(pick);remaining.splice(remaining.indexOf(pick),1)
 }
 nextCard()
}
function nextCard(){revealed=false;if(index===queue.length){view.innerHTML='<h1>今回の学習が完了</h1><section><p>'+index+'問を確認しました。</p><button id="again" class="primary">続けて解く</button></section><button id="back">科目選択へ</button>';el('again').disabled=!pool(review).length;el('again').onclick=()=>start(review);el('back').onclick=home;return}
 seen.add(queue[index].id);save(historyKey,[...seen]);card()}
function toggle(q){checks.has(q.id)?checks.delete(q.id):checks.add(q.id);save('checks',[...checks])}
function card(){const q=queue[index];view.innerHTML='<div class="row"><small>'+q.subject+' ／ '+q.unit+'</small><span>'+(index+1)+' / '+queue.length+'</span></div><progress value="'+(index+1)+'" max="'+queue.length+'"></progress><section><button id="check" aria-pressed="'+checks.has(q.id)+'">'+(checks.has(q.id)?'✓ チェック済み':'＋ チェック')+'</button><h2>'+q.q+'</h2>'+(revealed?'<div class="answer">'+q.a+'</div>':'')+'<button id="action" class="primary">'+(!revealed?'答えを見る':index+1===queue.length?'終了する':'次の問題へ')+'</button></section><button id="back">科目選択へ</button>';el('action').onclick=()=>{if(!revealed){revealed=true;card()}else{index++;nextCard()}};el('check').onclick=()=>{toggle(q);card()};el('back').onclick=home}
function list(){const qs=pool(true);view.innerHTML='<h1>チェックリスト</h1><section><p>'+qs.length+'問'+(qs.length?'':' · 問題画面の「＋ チェック」で追加できます。')+'</p><button id="practice" class="primary">チェックした問題を解く</button><ol>'+qs.map((q,i)=>'<li><small>'+q.unit+'</small><br>'+q.q+' <button data-i="'+i+'">解除</button></li>').join('')+'</ol></section><button id="back">科目選択へ</button>';el('practice').disabled=!qs.length;el('practice').onclick=()=>start(true);view.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{toggle(qs[b.dataset.i]);list()});el('back').onclick=home}
el('list').onclick=list;home();
