(function(){
  if(document.getElementById('feedbackModal')) return;

  var style = document.createElement('style');
  style.textContent = [
    '.feedback-overlay{position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:24px;opacity:0;visibility:hidden;transition:opacity .25s ease,visibility .25s ease}',
    '.feedback-overlay.open{opacity:1;visibility:visible}',
    '.feedback-modal-wrap{position:relative;width:100%;max-width:480px}',
    '.feedback-modal{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:24px 24px 20px;box-shadow:0 10px 40px rgba(0,0,0,.12);transform:translateY(12px) scale(.98);transition:transform .25s ease}',
    '.feedback-overlay.open .feedback-modal{transform:translateY(0) scale(1)}',
    '.feedback-modal h2{font-family:"Manrope",system-ui,sans-serif;font-size:20px;font-weight:700;color:#03363d;margin-bottom:20px;padding-right:32px}',
    '.feedback-close{position:absolute;top:20px;right:20px;width:28px;height:28px;border:none;background:transparent;cursor:pointer;color:#9ca3af;border-radius:6px;display:flex;align-items:center;justify-content:center;padding:0}',
    '.feedback-close:hover{color:#374151;background:#f3f4f6}',
    '.feedback-form{display:flex;flex-direction:column;gap:16px}',
    '.feedback-field{display:flex;flex-direction:column;gap:8px}',
    '.feedback-field label{font-family:"Manrope",system-ui,sans-serif;font-size:14px;font-weight:500;color:#374151}',
    '.feedback-field textarea{width:100%;min-height:120px;padding:12px 14px;font-family:"Manrope",system-ui,sans-serif;font-size:14px;border:1px solid #d1d5db;border-radius:8px;resize:vertical;outline:none;color:#111827;transition:border-color .2s,box-shadow .2s}',
    '.feedback-field textarea:focus{border-color:#9ca3af;box-shadow:0 0 0 3px rgba(3,54,61,.08)}',
    '.feedback-field textarea::placeholder{color:#9ca3af}',
    '.feedback-upload{position:relative;border:1px dashed #d1d5db;border-radius:8px;padding:14px 16px;cursor:pointer;transition:border-color .2s,background .2s;display:flex;align-items:center;gap:10px}',
    '.feedback-upload:hover{border-color:#9ca3af;background:#fafafa}',
    '.feedback-upload.has-file{border-style:solid;border-color:#03363d;background:#f0fdf4}',
    '.feedback-upload input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}',
    '.feedback-upload-icon{color:#9ca3af;flex-shrink:0}',
    '.feedback-upload-text{font-family:"Manrope",system-ui,sans-serif;font-size:13px;color:#9ca3af;line-height:1.4}',
    '.feedback-upload.has-file .feedback-upload-text{color:#374151}',
    '.feedback-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:8px}',
    '.feedback-btn-cancel{padding:10px 20px;border:1px solid #d1d5db;border-radius:8px;background:#fff;color:#03363d;font-family:"Manrope",system-ui,sans-serif;font-size:14px;font-weight:500;cursor:pointer;transition:background .2s,border-color .2s}',
    '.feedback-btn-cancel:hover{background:#f9fafb;border-color:#9ca3af}',
    '.feedback-btn-submit{padding:10px 20px;border:none;border-radius:8px;background:#03363d;color:#fff;font-family:"Manrope",system-ui,sans-serif;font-size:14px;font-weight:600;cursor:pointer;transition:background .2s}',
    '.feedback-btn-submit:hover{background:#021e22}',
    '.feedback-btn-submit:disabled{opacity:.6;cursor:not-allowed}'
  ].join('');
  document.head.appendChild(style);

  var overlay = document.createElement('div');
  overlay.className = 'feedback-overlay';
  overlay.id = 'feedbackModal';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'feedbackModalTitle');
  overlay.innerHTML = [
    '<div class="feedback-modal-wrap">',
    '  <div class="feedback-modal">',
    '    <button type="button" class="feedback-close" aria-label="Close">',
    '      <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    '    </button>',
    '    <h2 id="feedbackModalTitle">Report a Bug</h2>',
    '    <form class="feedback-form" id="feedbackForm" novalidate>',
    '      <div class="feedback-field">',
    '        <label for="feedbackDescription">Description</label>',
    '        <textarea id="feedbackDescription" placeholder="Describe the bug you encountered..." required></textarea>',
    '      </div>',
    '      <div class="feedback-field">',
    '        <label for="feedbackAttachment">Attachment (Optional)</label>',
    '        <div class="feedback-upload" id="feedbackUploadZone">',
    '          <input type="file" id="feedbackAttachment" multiple accept="image/*,.pdf,.doc,.docx,.txt">',
    '          <svg class="feedback-upload-icon" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    '          <span class="feedback-upload-text" id="feedbackUploadText">Upload screenshot(s) or document(s) (max 10MB each)</span>',
    '        </div>',
    '      </div>',
    '      <div class="feedback-actions">',
    '        <button type="button" class="feedback-btn-cancel" id="feedbackCancelBtn">Cancel</button>',
    '        <button type="submit" class="feedback-btn-submit">Feedback</button>',
    '      </div>',
    '    </form>',
    '  </div>',
    '</div>'
  ].join('');
  document.body.appendChild(overlay);

  var form = document.getElementById('feedbackForm');
  var desc = document.getElementById('feedbackDescription');
  var fileInput = document.getElementById('feedbackAttachment');
  var uploadZone = document.getElementById('feedbackUploadZone');
  var uploadText = document.getElementById('feedbackUploadText');
  var MAX_SIZE = 10 * 1024 * 1024;

  function openFeedbackModal(){
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    desc.focus();
  }

  function closeFeedbackModal(){
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    form.reset();
    uploadZone.classList.remove('has-file');
    uploadText.textContent = 'Upload screenshot(s) or document(s) (max 10MB each)';
  }

  function updateFileLabel(){
    var files = fileInput.files;
    if(!files || !files.length){
      uploadZone.classList.remove('has-file');
      uploadText.textContent = 'Upload screenshot(s) or document(s) (max 10MB each)';
      return;
    }
    uploadZone.classList.add('has-file');
    if(files.length === 1){
      uploadText.textContent = files[0].name;
    } else {
      uploadText.textContent = files.length + ' files selected';
    }
  }

  document.querySelectorAll('.btn-feedback-nav, .btn-feedback, .btn-share-feedback').forEach(function(btn){
    btn.addEventListener('click', openFeedbackModal);
  });

  overlay.querySelector('.feedback-close').addEventListener('click', closeFeedbackModal);
  document.getElementById('feedbackCancelBtn').addEventListener('click', closeFeedbackModal);
  overlay.addEventListener('click', function(e){
    if(e.target === overlay) closeFeedbackModal();
  });
  fileInput.addEventListener('change', updateFileLabel);

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if(!desc.value.trim()){
      desc.focus();
      desc.setCustomValidity('Please describe the bug.');
      desc.reportValidity();
      return;
    }
    desc.setCustomValidity('');
    var files = fileInput.files;
    for(var i = 0; i < files.length; i++){
      if(files[i].size > MAX_SIZE){
        alert('Each file must be 10MB or less. "' + files[i].name + '" exceeds the limit.');
        return;
      }
    }
    closeFeedbackModal();
    alert('Thank you! Your feedback has been submitted.');
  });

  desc.addEventListener('input', function(){
    desc.setCustomValidity('');
  });

  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && overlay.classList.contains('open')){
      closeFeedbackModal();
    }
  });
})();
