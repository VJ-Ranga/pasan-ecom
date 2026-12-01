(function(){'use strict';
var S=window.SITE||{},products=S.products||[];
var esc=window.escapeHTML||function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
var money=window.formatAUD||function(n){return 'A$'+Number(n).toFixed(2);};
var $=function(id){return document.getElementById(id);};
function stars(r){var o='';for(var i=1;i<=5;i++)o+='<i class="'+(r>=i-0.25?'ph-fill ph-star':(r>=i-0.75?'ph-fill ph-star-half':'ph-light ph-star'))+'"></i>';return '<span class="gh-stars" aria-hidden="true">'+o+'</span>';}
var pics=['just-one-more-chapter','christmas-bookworm','summer-reading-hammock','cosy-rainy-day'];
$('packPhotos').innerHTML=pics.map(function(id){return '<img src="../../assets/img/products/'+id+'.jpg" alt="A packed Bookish Bundle" width="600" height="600" loading="lazy">';}).join('');
var byId={};products.forEach(function(p){byId[p.id]=p;});
$('aboutReviews').innerHTML=(S.reviews||[]).slice(0,3).map(function(r){var p=byId[r.productId];
return '<figure class="gh-review">'+stars(r.rating||5)+'<blockquote>“'+esc(r.text)+'”</blockquote><figcaption><strong>'+esc(r.name)+'</strong> · '+esc(r.place||'')+(p?'<a href="product.html?id='+encodeURIComponent(p.id)+'">'+esc(p.name)+'</a>':'')+'</figcaption></figure>';}).join('');
})();
