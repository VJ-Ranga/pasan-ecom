(function(){'use strict';
var $=function(id){return document.getElementById(id);};
var f=$('contactForm');
function chk(id,eid,ok,msg){var el=$(id);$(eid).textContent=ok?'':msg;el.setAttribute('aria-invalid',ok?'false':'true');if(ok)el.removeAttribute('aria-describedby');else el.setAttribute('aria-describedby',eid);return ok;}
f.addEventListener('submit',function(e){e.preventDefault();
var r=[chk('cName','eName',$('cName').value.trim().length>1,'Please enter your name.'),
chk('cEmail','eEmail',/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('cEmail').value.trim()),'Please enter a valid email.'),
chk('cTopic','eTopic',!!$('cTopic').value,'Please choose a topic.'),
chk('cMsg','eMsg',$('cMsg').value.trim().length>=10,'Please write at least 10 characters.')];
if(r.indexOf(false)>-1){var bad=f.querySelector('[aria-invalid="true"]');if(bad)bad.focus();return;}
var w=$('formWrap');w.innerHTML='<div class="in-ok" tabindex="-1" role="status"><i class="ph-light ph-check-circle" aria-hidden="true"></i><h2 style="font-size:1.5rem;margin:8px 0">Thanks, message sent</h2><p>This is a demo, so nothing was actually sent. In the live shop we reply within one business day.</p><a class="gh-btn" href="shop.html">Browse bundles</a></div>';w.firstChild.focus();});
})();
