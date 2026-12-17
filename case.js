(() => {
 "use strict";
 const projects=window.CAREER_SITE?.projects || [];
 const filename=(e,file)=>'media/'+e.folder+'/'+file;
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const num=n=>String(n).padStart(2,'0');
 const direct=new URLSearchParams(location.search).get('case');
 if(direct && !location.hash && projects.some(p=>p.id===direct))history.replaceState(null,'','#pw-case-'+direct);
 window.showProject=(p,detail,openImage)=>{
 const entries=projects.filter(a=>a.kind===p.kind);
 const prototype=p.kind==='demo';
 const groupLabel=prototype?'Demo':'项目';
 const e=p.entry,i=entries.indexOf(p),asset=f=>filename(e,f), ext=(label,url)=>'<a target="_blank" rel="noopener noreferrer" href="'+escape(url)+'">'+escape(label)+' ↗</a>';
 const preview=f=>asset(e.previews?.[f] || f);
 const pic=(f,c,cls='')=>{
   const source=cls==='cover-still' ? 'fetchpriority="high" src'
     : f===e.documentPlate?.src ? 'loading="lazy" decoding="async" src' : 'decoding="async" data-src';
   return '<button type="button" class="document-image '+cls+'" data-large="'+asset(f)+'" aria-label="查看原图，'+escape(c)+'"><img '+source+'="'+preview(f)+'" alt="'+escape(c)+'"></button>';
 };

 const wrapTitle='<h1 tabindex="-1" data-detail-title>'+escape(e.cn)+(e.en?'<span class="cartridge-word" lang="en">'+escape(e.en)+'</span>':'')+'</h1>';
 const statement='<span>'+escape(e.hook).replace('，','，</span><span>')+'</span>';
 const back='<div class="entry-context"><a href="'+(p.kind==='demo'?'#pw-demos':'#pw-works')+'">← 返回作品索引</a><span>'+groupLabel+' '+num(i+1)+' / '+num(entries.length)+'</span></div>';
 const meta='<dl class="entry-meta"><div><dt>职责</dt><dd>'+escape(e.role)+'</dd></div><div><dt>时间</dt><dd>'+escape(e.period)+'</dd></div><div><dt>引擎</dt><dd>'+escape(e.engine)+'</dd></div></dl>';
 const formatTime=t=>num(Math.floor(t/60))+':'+num(Math.floor(t%60));
 const playIcon='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M7 4L20 12 7 20Z" fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-width="2"/></svg>';
 const playmark='<span class="play-glyph">'+playIcon+'</span>';
 const story=e.focus;
 const demo=pic(story.hero[0],story.hero[2],'cover-still');
 const bar='<span class="reel-caption">'+escape(story.hero[1])+'</span><button type="button" class="original-photo" data-large="'+asset(story.hero[0])+'" aria-label="查看大图，'+escape(story.hero[2])+'">查看大图 ↗</button>';
 const cap='<div class="stage device entry-machine"><div class="device-top" aria-hidden="true" style="--start:'+(i*100/entries.length)+'%;--stop:'+((i+1)*100/entries.length)+'%"></div><div class="device-window"><div class="reel-frame">'+demo+'</div></div><div class="device-foot">'+bar+'</div></div>';
 const metrics=e.numbers.map(([k,v])=>'<div><dt>'+escape(k)+'</dt><dd>'+escape(v)+'</dd></div>').join('');
 const card='<aside class="outcome"><h2>'+(prototype?'当前进展':'项目成果')+'</h2><p>'+escape(e.result)+'</p><dl>'+metrics+'</dl></aside>';
 const narrative='<section class="focus-story"><h2>'+escape(story.title)+'</h2>'+(story.intro?'<p>'+escape(story.intro)+'</p>':'')+story.parts.map(([h,...paragraphs])=>'<h3>'+escape(h)+'</h3>'+paragraphs.map(t=>'<p>'+escape(t)+'</p>').join('')).join('')+'</section>';
 const summary='<section class="dossier shell" aria-label="项目与分工">'+card+'<div class="entry-prose"><h2>'+(prototype?'原型概况':'项目概况')+'</h2><p>'+escape(e.intro)+'</p><p>'+escape(e.end)+'</p><h2>个人职责</h2><ul>'+e.tasks.map(x=>'<li>'+escape(x)+'</li>').join('')+'</ul>'+narrative+'</div></section>';
 function interactiveExcerpt(label) {
   const buttons=e.excerpt.options.map(([choice],idx)=>'<button type="button" data-path="'+idx+'" aria-pressed="false">'+escape(choice)+'</button>').join('');
   return '<figure class="example excerpt"><div class="example-frame"><img data-src="'+preview(story.frame)+'" decoding="async" alt="'+escape(story.frameAlt)+'">'+
     '<div class="story-choice"><div class="excerpt-copy" aria-live="polite" aria-atomic="true"><strong>'+escape(e.excerpt.heading)+'</strong><p>'+escape(e.excerpt.question)+'</p></div>'+
     '<div class="choice-keys" role="group" aria-label="切换剧情选择">'+buttons+'</div></div></div>'+
     '<figcaption><span>'+label+'</span><button type="button" class="reset-choice" disabled>重新选择 ↺</button></figcaption></figure>';
 }
 function storyMedia(){
   const label=escape(story.film), poster='<img decoding="async" data-src="'+preview(story.frame)+'" alt="'+escape(story.frameAlt)+'">'+playmark;
   const local=e.movie, start=story.cue;
   const player=e.excerpt?null:local
      ?'<video controls hidden playsinline preload="none" src="'+asset(local[0])+'" aria-label="'+label+'"></video>'+
        '<button type="button" class="play-surface" data-from="0" aria-label="播放'+label+'，时长 '+escape(local[2])+'">'+poster+'<time>'+escape(local[2])+'</time></button>'
      :'<a class="play-surface" target="_blank" rel="noopener noreferrer" href="'+escape(e.full)+'" aria-label="在哔哩哔哩观看'+label+'">'+poster+'<span class="external-film">哔哩哔哩 ↗</span></a>';
   const seek=e.excerpt?null:start!=null?'<button type="button" class="replay" aria-label="从 '+formatTime(start)+' 播放'+escape(story.cueLabel)+'" data-from="'+start+'">'+playIcon+' '+formatTime(start)+' '+escape(story.cueLabel)+'</button>':(local?'<span>原片无声</span>':ext('在线观看',e.full));
   const example=e.excerpt?interactiveExcerpt(label):'<figure class="example"><div class="example-frame">'+player+'</div><figcaption><span>'+label+'</span>'+seek+'</figcaption></figure>';
   const diagram='<figure class="pressure">'+pic(e.proof[0],e.proof[2],e.proof[3]?'chart source-paper':'chart')+'<figcaption><span>'+escape(e.proof[1])+'</span><span>'+escape(e.proof[3]||"设计示意")+'</span></figcaption></figure>';
   const stills=e.more.map(([src,h,t,style],index)=>'<figure>'+pic(src,h+'。'+t,style||'')+'<figcaption><span class="still-index" aria-hidden="true">'+num(index+1)+'</span><span class="still-name">'+escape(h)+'</span><span>'+escape(t)+'</span></figcaption></figure>');
   const row=(type,items)=>'<div class="'+type+'">'+items.join('')+'</div>';
   const contents=e.id==='ddl'
     ?row('stills tall-scenes',[example,...stills.slice(0,3)])+row('boss-media comparisons',[diagram,stills[3]])
     :row('boss-media',[example,diagram])+(stills.length?row('stills',stills):'');
   const doc=e.documentPlate;
   const plate=doc?'<figure class="design-source">'+pic(doc.src,doc.alt,'source-paper')+
     '<figcaption><span class="still-name">'+escape(doc.heading)+'</span><span class="source-note">'+escape(doc.source)+'</span>'+
     '<button type="button" class="open-source" data-large="'+asset(doc.src)+'" aria-label="放大查看，'+escape(doc.alt)+'">查看原图 ↗</button></figcaption></figure>':'';
   const stages=e.stages?row('project-stages',e.stages.map(([src,caption,summary])=>'<figure>'+pic(src,caption+'。'+summary)+'<figcaption><span class="still-name">'+escape(caption)+'</span><span>'+escape(summary)+'</span></figcaption></figure>')):'';
   return '<div class="project-gallery">'+contents+stages+plate+'</div>';
 }
 const study='<section class="showcase" aria-labelledby="study-title"><div class="shell"><div class="section-bar"><h2 id="study-title">'+escape(e.group)+'</h2>'+(e.links.length?ext(...e.links[0]):'')+'</div>'+storyMedia()+'</div></section>';
 const other=step=>{const a=entries[(i+step+entries.length)%entries.length];return '<a href="#pw-case-'+encodeURIComponent(a.id)+'"><span>'+(step<0?'← 上一件作品':'下一件作品 →')+'</span><strong>'+escape(a.entry?.title||a.title)+'</strong></a>'};
 const siblings=prototype&&entries.length===2
   ?'<a href="#pw-demos"><span>← 返回作品索引</span><strong>全部 Demo</strong></a>'+other(1).replace('下一件作品 →','另一项 Demo →')
   :other(-1)+other(1);
 detail.innerHTML='<article class="entry portfolio-case entry-'+e.id+'"><section class="spotlight"><div class="entry-top shell"><div class="entry-copy" data-serial="'+num(i+1)+'">'+back+wrapTitle+'<p class="entry-sub">'+escape(e.sub)+'</p><p class="entry-hook">'+statement+'</p>'+meta+'</div>'+cap+'</div></section>'+summary+study+(entries.length>1?'<nav aria-label="相邻作品" class="entry-siblings shell">'+siblings+'</nav>':'')+'</article>';
 if(e.excerpt) {
   const area=detail.querySelector('.excerpt');
   const pickers=area.querySelectorAll('[data-path]');
   const reset=area.querySelector('.reset-choice');
   const choose=index=>{
     const result=e.excerpt.options[index];
     pickers.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
     area.querySelector('strong').textContent=result?'回到办公室 · '+result[1]:e.excerpt.heading;
     area.querySelector('p').textContent=result?result[2]:e.excerpt.question;
     reset.disabled=!result;
   };
   pickers.forEach((button,i)=>button.onclick=()=>choose(i));
   reset.onclick=()=>{choose(-1);pickers[0].focus({preventScroll:true});};
 }
 const video=detail.querySelector("video"),poster=detail.querySelector('.play-surface');
 if(video){
  detail.querySelectorAll('[data-from]').forEach(button=>button.onclick=()=>{
   if (!video.poster) video.poster=preview(story.frame);
   poster.hidden=true;
   video.hidden=false;
   video.currentTime=Number(button.dataset.from);
   video.play().catch(()=>{if(video.error){poster.hidden=false;video.hidden=true}});
   video.focus({preventScroll:true});
  });
  video.onended=()=>{video.hidden=true;poster.hidden=false};
 }
 detail.querySelectorAll('[data-large]').forEach(b=>b.onclick=()=>{
   const plate=b.closest('.design-source')?e.documentPlate:null;
   const alt=plate?.alt||b.querySelector('img')?.alt||b.getAttribute('aria-label')||e.cn;
   const narrow=window.matchMedia('(max-width:760px)').matches;
   const real=b.classList.contains('open-source')||(narrow&&b.classList.contains('source-paper'));
   openImage(b.dataset.large,alt,{title:plate?.heading,real});
 });
 };
})();
