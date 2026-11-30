const Terms={
 key:'ippo-terms-v2',
 accepted(){try{return localStorage.getItem(this.key)==='accepted'}catch(e){return false}},
 init(){this.dialog=$('#terms');$('#tabs').addEventListener('click',e=>{if(e.target.closest('#termsLink'))this.open()});if(!this.accepted())this.open()},
 open(){const required=!this.accepted();this.dialog.innerHTML=`<h2 id="termsTitle">Terms of Service</h2>
  <div class="terms-copy">
   <p>Use only media and subtitle files that you are authorized to access. You are responsible for obtaining and using those files lawfully.</p>
   <p>We encourage you to obtain media directly from its rights holders or authorized sources. This app does not provide, host, or distribute video or subtitle content; it only processes files you choose.</p>
   <p>Piracy, unauthorized downloading, copying, or distribution by users is not our responsibility. To the extent permitted by applicable law, we disclaim responsibility for users&apos; infringement and for third-party media.</p>
   <p>Files selected in Watch and videos added to your Library are saved in this browser&apos;s local storage when storage is available, so they can survive reloads. Video and subtitle files are never uploaded to our servers. Browser storage has limits and may be cleared by you, your browser, or your device, so keep the original files and backups.</p>
   <p>If you create an account, your email, selected anime, and per-anime vocabulary progress are stored securely so your learning profile can sync across devices. Your subtitle and video files remain on your device.</p>
  </div>
  ${required?'<label class="terms-accept"><input id="termsAgree" type="checkbox"> I have read and agree to these terms.</label><div class="row"><button class="pri" id="termsAccept" disabled>Agree and continue</button></div>':'<div class="row"><button class="pri" id="termsClose">Close</button></div>'}`;
  this.dialog.setAttribute('aria-labelledby','termsTitle');this.dialog.oncancel=e=>{if(required)e.preventDefault()};
  const agree=this.dialog.querySelector('#termsAgree'),accept=this.dialog.querySelector('#termsAccept');
  if(required){agree.addEventListener('change',()=>{accept.disabled=!agree.checked});accept.addEventListener('click',()=>{if(!agree.checked)return;try{localStorage.setItem(this.key,'accepted')}catch(e){}this.dialog.close()})}
  else this.dialog.querySelector('#termsClose').addEventListener('click',()=>this.dialog.close());
  if(!this.dialog.open)this.dialog.showModal()
 }
};
