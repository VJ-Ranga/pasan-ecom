(function(){'use strict';
var faq=(window.SITE&&window.SITE.faq)||[];
var esc=window.escapeHTML||function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
var $=function(id){return document.getElementById(id);};
var cats=['All'];faq.forEach(function(f){if(cats.indexOf(f.cat)<0)cats.push(f.cat);});
var cat='All',term='';
$('faqChips').innerHTML=cats.map(function(c,i){return '<button type="button" class="in-chip" aria-pressed="'+(i===0)+'" data-c="'+esc(c)+'">'+esc(c)+'</button>';}).join('');
$('faqList').innerHTML=faq.map(function(f,i){return '<div class="in-item" data-cat="'+esc(f.cat)+'" data-t="'+esc((f.q+' '+f.a).toLowerCase())+'"><h3><button type="button" class="in-q" id="q'+i+'" aria-expanded="false" aria-controls="a'+i+'"><span>'+esc(f.q)+'</span><i class="ph-light ph-plus" aria-hidden="true"></i></button></h3><div class="in-a" id="a'+i+'" role="region" aria-labelledby="q'+i+'" hidden><p>'+esc(f.a)+'</p></div></div>';}).join('');
function filter(){var n=0;Array.prototype.forEach.call($('faqList').children,function(el){var ok=(cat==='All'||el.dataset.cat===cat)&&(!term||el.dataset.t.indexOf(term)>-1);el.hidden=!ok;if(ok)n++;});$('faqEmpty').hidden=n>0;}
$('faqChips').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;cat=b.dataset.c;Array.prototype.forEach.call($('faqChips').children,function(x){x.setAttribute('aria-pressed',x===b);});filter();});
$('faqSearch').addEventListener('input',function(e){term=e.target.value.trim().toLowerCase();filter();});
$('faqList').addEventListener('click',function(e){var b=e.target.closest('.in-q');if(!b)return;var open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!open);$(b.getAttribute('aria-controls')).hidden=open;var i=b.querySelector('i');i.className='ph-light '+(open?'ph-plus':'ph-minus');});
})();
