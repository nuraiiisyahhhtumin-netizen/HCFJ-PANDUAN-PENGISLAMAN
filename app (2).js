(function(){
  const PASSCODE = 'HCFJ1448';
  const STORAGE_KEY = 'hcf_mualaf_manual_v1';
  const WA_STORAGE_KEY = 'hcf_mualaf_wa_number';
  let waNumber = '60137748402';
  const body = document.body;
  const appContent = document.getElementById('app-content');
  const pristineTpl = document.getElementById('pristine-template');
  let adminMode = false;
  let toastTimer = null;

  function toast(msg){
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('opacity-0','pointer-events-none');
    t.classList.add('opacity-100');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>{ t.classList.add('opacity-0','pointer-events-none'); t.classList.remove('opacity-100'); }, 2600);
  }

  // ---- Custom modal (native prompt/confirm are blocked inside sandboxed artifact iframes) ----
  const modalOverlay = document.getElementById('modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalInput = document.getElementById('modal-input');
  const modalOk = document.getElementById('modal-ok');
  const modalCancel = document.getElementById('modal-cancel');
  let modalResolve = null;

  function showModal(opts){
    opts = opts || {};
    modalTitle.textContent = opts.title || '';
    modalDesc.textContent = opts.desc || '';
    modalDesc.classList.toggle('hidden', !opts.desc);
    if(opts.hideInput){
      modalInput.classList.add('hidden');
    } else {
      modalInput.classList.remove('hidden');
      modalInput.type = opts.inputType || 'text';
      modalInput.placeholder = opts.placeholder || '';
      modalInput.value = opts.defaultValue || '';
    }
    modalOverlay.classList.remove('hidden');
    modalOverlay.classList.add('flex');
    if(!opts.hideInput){ setTimeout(function(){ modalInput.focus(); }, 50); }
    return new Promise(function(resolve){
      modalResolve = resolve;
    });
  }

  function closeModal(result){
    modalOverlay.classList.add('hidden');
    modalOverlay.classList.remove('flex');
    if(modalResolve){ modalResolve(result); modalResolve = null; }
  }

  modalOk.addEventListener('click', function(){
    const val = modalInput.classList.contains('hidden') ? true : modalInput.value;
    closeModal(val);
  });
  modalCancel.addEventListener('click', function(){ closeModal(null); });
  modalInput.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ closeModal(modalInput.value); }
    if(e.key === 'Escape'){ closeModal(null); }
  });

  // Capture pristine default content before anything else happens
  pristineTpl.innerHTML = appContent.innerHTML;

  function setEditable(state){
    document.querySelectorAll('.edit-block').forEach(function(el){ el.contentEditable = state ? 'true' : 'false'; });
  }

  function enterAdmin(){
    adminMode = true;
    body.classList.add('admin-mode');
    setEditable(true);
    document.getElementById('lock-icon-closed').classList.add('hidden');
    document.getElementById('lock-icon-open').classList.remove('hidden');
    toast('Mod Admin diaktifkan');
  }

  function exitAdmin(){
    adminMode = false;
    body.classList.remove('admin-mode');
    setEditable(false);
    document.getElementById('lock-icon-closed').classList.remove('hidden');
    document.getElementById('lock-icon-open').classList.add('hidden');
  }

  async function saveContent(silent){
    const html = appContent.innerHTML;
    try{
      if(!window.storage) throw new Error('no storage');
      await window.storage.set(STORAGE_KEY, html, true);
      if(!silent) toast('Perubahan disimpan ✓');
    }catch(e){
      if(!silent) toast('Penyimpanan kekal tiada di luar Claude.ai — guna "Muat Turun Fail"');
    }
  }

  let autosaveTimer = null;
  function scheduleAutosave(){
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(function(){ saveContent(true); }, 1500);
  }

  async function loadWaNumber(){
    try{
      if(!window.storage) return;
      const res = await window.storage.get(WA_STORAGE_KEY, true);
      if(res && res.value){ waNumber = res.value; updateWaDisplay(); }
    }catch(e){ /* none saved yet */ }
  }

  async function saveWaNumber(num){
    waNumber = num;
    updateWaDisplay();
    try{
      if(window.storage) await window.storage.set(WA_STORAGE_KEY, num, true);
      toast('Nombor WhatsApp dikemaskini ✓');
    }catch(e){
      toast('Nombor disimpan dalam sesi ini sahaja');
    }
  }

  function updateWaDisplay(){
    const disp = document.getElementById('wa-target-display');
    if(!disp) return;
    disp.textContent = waNumber ? ('Maklumat akan dihantar ke WhatsApp: +' + waNumber) : 'Nombor WhatsApp belum ditetapkan oleh admin.';
  }

  function editWaNumber(){
    showModal({title:'Tukar Nombor WhatsApp', desc:'Masukkan nombor lengkap dengan kod negara, tanpa "+" atau "0" di depan (cth: 60123456789).', placeholder:'60123456789', defaultValue: waNumber || '', inputType:'tel'}).then(function(input){
      if(input === null) return;
      const cleaned = input.replace(/[^0-9]/g, '');
      if(!cleaned){ toast('Nombor tidak sah'); return; }
      saveWaNumber(cleaned);
    });
  }

  function sendMaklumatToWa(){
    if(!waNumber){
      toast('Admin belum tetapkan nombor WhatsApp');
      return;
    }
    const fields = [
      ['Nama Asal','f-1'],['Nama Baru','f-2'],['Agama / Kepercayaan Terdahulu','f-3'],['Bangsa','f-4'],
      ['Warganegara','f-5'],['No. Kad Pengenalan / Pasport','f-6'],['Tarikh Lahir','f-7'],['Tempat Lahir','f-8'],
      ['Status Perkahwinan','f-9'],['Alamat Surat Menyurat','f-10'],['Bahasa','f-11'],['Tahap Pendidikan','f-12'],
      ['No. Telefon / Emel','f-13'],['Pekerjaan','f-14'],['Alamat Tempat Kerja','f-15']
    ];
    let msg = 'Maklumat Pendaftaran Mualaf - HCF Johor%0A%0A';
    let hasValue = false;
    fields.forEach(function(f){
      const el = document.getElementById(f[1]);
      const val = el && el.value ? el.value.trim() : '';
      if(val) hasValue = true;
      msg += f[0] + ': ' + (val || '-') + '%0A';
    });
    if(!hasValue){ toast('Sila isi sekurang-kurangnya satu medan'); return; }
    const url = 'https://wa.me/' + waNumber + '?text=' + msg;
    window.open(url, '_blank');
  }

  function handleLogoUpload(file){
    if(!file) return;
    const reader = new FileReader();
    reader.onload = async function(e){
      const dataUrl = e.target.result;
      document.getElementById('logo-img').src = dataUrl;
      try{
        if(window.storage) await window.storage.set('hcf_mualaf_logo', dataUrl, true);
        toast('Logo dikemaskini ✓');
      }catch(err){
        toast('Logo dikemaskini untuk sesi ini sahaja');
      }
    };
    reader.readAsDataURL(file);
  }

  async function loadLogo(){
    try{
      if(!window.storage) return;
      const res = await window.storage.get('hcf_mualaf_logo', true);
      if(res && res.value){ document.getElementById('logo-img').src = res.value; }
    }catch(e){ /* none saved */ }
  }

  async function loadSaved(){
    try{
      if(!window.storage) return;
      const res = await window.storage.get(STORAGE_KEY, true);
      if(res && res.value){ appContent.innerHTML = res.value; }
    }catch(e){ /* no saved version yet */ }
  }

  function resetContent(){
    showModal({title:'Set Semula Kandungan', desc:'Semua suntingan akan hilang dan kembali ke kandungan asal. Teruskan?', hideInput:true}).then(function(ok){
      if(!ok) return;
      appContent.innerHTML = pristineTpl.innerHTML;
      try{ if(window.storage) window.storage.delete(STORAGE_KEY, true); }catch(e){}
      initUIState();
      if(adminMode) setEditable(true);
      toast('Kandungan disetel semula');
    });
  }

  function exportFile(){
    const clone = document.documentElement.cloneNode(true);
    clone.classList.remove('admin-mode');
    clone.querySelectorAll('[contenteditable]').forEach(function(el){ el.removeAttribute('contenteditable'); });
    const tb = clone.querySelector('#admin-toolbar'); if(tb) tb.remove();
    const hint = clone.querySelector('#admin-hint'); if(hint) hint.remove();
    const html = '<!DOCTYPE html>\n' + clone.outerHTML;
    const blob = new Blob([html], {type:'text/html'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'panduan-pengislaman-mualaf-hcf-johor.html';
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
    toast('Fail dimuat turun');
  }

  function initUIState(){
    document.querySelectorAll('.tab-panel').forEach(function(p){ p.classList.remove('active'); });
    document.querySelector('.tab-panel[data-panel="info"]').classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(function(b){ b.classList.remove('active'); });
    document.querySelector('.nav-btn[data-tab="info"]').classList.add('active');
    document.querySelectorAll('.accordion-item').forEach(function(it){ it.classList.remove('open'); });
  }

  function switchTab(name){
    document.querySelectorAll('.tab-panel').forEach(function(p){ p.classList.toggle('active', p.dataset.panel === name); });
    document.querySelectorAll('.nav-btn').forEach(function(b){ b.classList.toggle('active', b.dataset.tab === name); });
    appContent.scrollTop = 0;
  }

  function makeListItem(refLi){
    const clone = refLi.cloneNode(true);
    clone.querySelectorAll('.edit-block').forEach(function(el){
      el.textContent = 'Teks baharu';
      el.removeAttribute('data-key');
      if(adminMode) el.contentEditable = 'true';
    });
    const mapLink = clone.querySelector('.map-link');
    if(mapLink){
      mapLink.href = '#';
      mapLink.setAttribute('data-url', '');
    }
    return clone;
  }

  // ---- Event delegation ----
  document.addEventListener('click', function(e){

    const tabBtn = e.target.closest('[data-tab]');
    if(tabBtn){ switchTab(tabBtn.dataset.tab); return; }

    const jumpBtn = e.target.closest('[data-jump]');
    if(jumpBtn){
      switchTab('proses');
      setTimeout(function(){
        const item = document.getElementById(jumpBtn.dataset.jump);
        if(item){
          item.classList.add('open');
          item.scrollIntoView({behavior:'smooth', block:'start'});
        }
      }, 80);
      return;
    }

    const accHeader = e.target.closest('.accordion-header');
    if(accHeader){
      accHeader.closest('.accordion-item').classList.toggle('open');
      return;
    }

    const editLinkBtn = e.target.closest('.edit-link-btn');
    if(editLinkBtn && adminMode){
      const wrap = editLinkBtn.closest('li') || editLinkBtn.closest('div');
      const link = wrap ? wrap.querySelector('.map-link') : null;
      if(link){
        const current = link.getAttribute('data-url') || link.href || '';
        showModal({title:'Tukar Pautan Google Maps', desc:'Tampal pautan Google Maps baharu di bawah.', placeholder:'https://maps.app.goo.gl/...', defaultValue: current}).then(function(newUrl){
          if(newUrl === null || newUrl.trim() === '') return;
          link.href = newUrl.trim();
          link.setAttribute('data-url', newUrl.trim());
          toast('Pautan dikemaskini');
          scheduleAutosave();
        });
      }
      return;
    }

    const removeBtn = e.target.closest('.remove-item-btn');
    if(removeBtn && adminMode){
      const li = removeBtn.closest('li');
      if(li) li.remove();
      scheduleAutosave();
      return;
    }

    const addBtn = e.target.closest('[data-add]');
    if(addBtn && adminMode){
      const list = document.getElementById(addBtn.dataset.add);
      if(list && list.children.length){
        const newLi = makeListItem(list.children[0]);
        list.appendChild(newLi);
      }
      scheduleAutosave();
      return;
    }

    if(e.target.closest('#admin-lock-btn')){
      if(adminMode){ exitAdmin(); return; }
      showModal({title:'Mod Admin', desc:'Masukkan kod admin untuk mula menyunting.', placeholder:'Kod admin', inputType:'password'}).then(function(code){
        if(code === null) return;
        if(code === PASSCODE){ enterAdmin(); }
        else { toast('Kod admin salah'); }
      });
      return;
    }

    if(e.target.closest('#btn-save')){ saveContent(false); return; }
    if(e.target.closest('#btn-export')){ exportFile(); return; }
    if(e.target.closest('#btn-reset')){ resetContent(); return; }
    if(e.target.closest('#btn-exit-admin')){ exitAdmin(); return; }
    if(e.target.closest('#btn-edit-wa')){ editWaNumber(); return; }
    if(e.target.closest('#btn-send-wa')){ sendMaklumatToWa(); return; }
  });

  // Logo upload via hidden file input
  document.addEventListener('change', function(e){
    if(e.target && e.target.id === 'logo-upload-input'){
      handleLogoUpload(e.target.files[0]);
    }
  });

  // Auto-save on any edit inside admin mode (contenteditable text, list add/remove handled by click handler too)
  appContent.addEventListener('input', function(e){
    if(adminMode && e.target.closest('.edit-block')){ scheduleAutosave(); }
  });
  appContent.addEventListener('blur', function(e){
    if(adminMode && e.target.classList && e.target.classList.contains('edit-block')){ scheduleAutosave(); }
  }, true);

  // File preview (lampiran)
  window.previewFile = function(input, boxId){
    const box = document.getElementById(boxId);
    const file = input.files[0];
    if(!file) return;
    if(file.type.startsWith('image/')){
      const reader = new FileReader();
      reader.onload = function(e){
        box.innerHTML = '<img src="'+e.target.result+'" class="max-h-56 w-auto object-contain rounded-lg border mx-auto" alt="Pratonton"><p class="text-[10px] text-hcf-mid font-semibold mt-2">✓ '+file.name+'</p>';
      };
      reader.readAsDataURL(file);
    } else {
      box.innerHTML = '<div class="p-4 text-center"><span class="text-xs font-bold text-hcf-deep block">Fail Diterima</span><span class="text-[10px] text-slate-500 block mt-1">'+file.name+'</span></div>';
    }
  };

  initUIState();
  updateWaDisplay();
  loadSaved().then(function(){
    initUIState();
  });
  loadWaNumber();
  loadLogo();
})();
