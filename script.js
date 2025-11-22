/* Main JS for Prompt Minds - Multi Tool Hub */
document.addEventListener('DOMContentLoaded',()=>{
  const pdfTools = [
    'Merge PDF','Split PDF','Compress PDF','PDF to Word','Word to PDF','PDF to PowerPoint','PowerPoint to PDF','PDF to Excel','Excel to PDF','PDF to JPG','JPG to PDF','Organize PDF (Reorder pages)','Edit PDF (Add text/images)','Rotate PDF','Unlock PDF','Protect PDF (Add password)','Add Page Numbers','Add Watermark','PDF to CSV','PDF to JSON','PDF to HTML','PDF to PNG/WebP/TIFF/SVG','PDF to Text/Markdown','PDF to ePub/MOBI','PDF to PSD','PDF Repair','Compare PDF','Redact PDF','Crop PDF','Flatten PDF','PDF to PDF/A','PDF to Audio (TTS)','PDF to SVG','DWG ↔ PDF','PDF to Flipbook'
  ];
  const imageTools = ['Image Compressor','Image Converter (JPG↔PNG↔WEBP)','Image Background Remove (AI placeholder)','AI Upscale (placeholder)'];
  const utilityTools = ['QR Code Generator','Password Generator','Word & Character Counter','Age Calculator','BMI Calculator','Color Picker','Unit Converter','JSON Formatter','Text to Speech','Speech to Text','Timer/Stopwatch','Audio Converter (sim)','Video Compressor (sim)'];

  const pdfList = document.getElementById('pdf-tools');
  const imgList = document.getElementById('image-tools');
  const utilList = document.getElementById('utility-tools');
  const toolsGrid = document.getElementById('toolsGrid');
  const search = document.getElementById('search');
  const catFilter = document.getElementById('categoryFilter');
  const modal = document.getElementById('modal');
  const modalContent = document.getElementById('modalContent');
  const modalClose = document.getElementById('modalClose');
  const toast = document.getElementById('toast');
  const dirToggle = document.getElementById('dirToggle');
  const hamburger = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');

  function makeList(listEl, items, category){
    items.forEach(name=>{
      const li = document.createElement('li');
      li.textContent = name;
      li.tabIndex = 0;
      li.addEventListener('click', ()=>openTool(name, category));
      li.addEventListener('keypress', (e)=>{ if(e.key==='Enter') openTool(name, category)});
      listEl.appendChild(li);
    });
  }
  makeList(pdfList,pdfTools,'pdf');
  makeList(imgList,imageTools,'image');
  makeList(utilList,utilityTools,'utility');

  // populate grid
  const allTools = [...pdfTools.map(t=>({name:t,cat:'pdf'})),...imageTools.map(t=>({name:t,cat:'image'})),...utilityTools.map(t=>({name:t,cat:'utility'}))];
  function renderGrid(filter='all',q=''){
    toolsGrid.innerHTML='';
    const items = allTools.filter(it=> (filter==='all' || it.cat===filter) && it.name.toLowerCase().includes(q.toLowerCase()));
    items.forEach(it=>{
      const card = document.createElement('div'); card.className='tool-card';
      card.innerHTML = `<div><h3 class="tool-title">${it.name}</h3><p class="tool-desc">Frontend demo for ${it.name}. Click Open Tool to try UI and simulated processing.</p></div><div style="display:flex;gap:8px;align-items:center"><button class="btn" data-name="${it.name}">Open Tool</button></div>`;
      const btn = card.querySelector('button');
      btn.addEventListener('click', ()=>openTool(it.name,it.cat));
      toolsGrid.appendChild(card);
    })
  }
  renderGrid();

  search.addEventListener('input', ()=>renderGrid(catFilter.value, search.value));
  catFilter.addEventListener('change', ()=>renderGrid(catFilter.value, search.value));

  // modal logic
  function openTool(name, cat){
    showToast('Opening ' + name);
    modal.classList.add('show'); modal.setAttribute('aria-hidden','false');
    document.body.style.overflow='hidden';
    modalContent.innerHTML = '';
    const h = document.createElement('h2'); h.textContent = name; modalContent.appendChild(h);
    const desc = document.createElement('p'); desc.className='muted'; desc.textContent = 'Tool UI (demo) — front-end only. Use real backend for production.'; modalContent.appendChild(desc);

    // file upload area
    const uploader = document.createElement('div');
    uploader.innerHTML = `
      <div class="uploader" style="margin-top:12px;padding:12px;border-radius:10px;border:2px dashed rgba(255,255,255,0.03);background:rgba(255,255,255,0.01)">
        <input type="file" id="fileInput" style="display:none" />
        <div id="dropArea" style="padding:18px;text-align:center;color:var(--muted);">Drag & Drop files here or <button id="selectFile" class="btn">Select file</button></div>
        <div id="previewArea" style="margin-top:12px"></div>
      </div>
      <div style="margin-top:12px;"><button id="startProcess" class="btn primary">Start</button> <button id="downloadResult" class="btn" style="display:none">Download Result</button></div>
    `;
    modalContent.appendChild(uploader);

    const fileInput = uploader.querySelector('#fileInput');
    const dropArea = uploader.querySelector('#dropArea');
    const selectFile = uploader.querySelector('#selectFile');
    const previewArea = uploader.querySelector('#previewArea');
    const startBtn = uploader.querySelector('#startProcess');
    const downloadBtn = uploader.querySelector('#downloadResult');

    selectFile.addEventListener('click', ()=>fileInput.click());
    dropArea.addEventListener('dragover', (e)=>{e.preventDefault();dropArea.style.boxShadow='0 8px 30px rgba(66,248,245,0.06)'});
    dropArea.addEventListener('dragleave', ()=>{dropArea.style.boxShadow='none'});
    dropArea.addEventListener('drop', (e)=>{
      e.preventDefault(); dropArea.style.boxShadow='none';
      const f = e.dataTransfer.files[0]; handleFile(f);
    });
    fileInput.addEventListener('change',(e)=>{handleFile(e.target.files[0])});

    let currentFile=null, resultBlob=null;
    function handleFile(f){
      if(!f) return;
      currentFile = f;
      previewArea.innerHTML = `<div style="color:var(--muted)">${f.name} • ${Math.round(f.size/1024)} KB</div>`;
      // image preview
      if(f.type.startsWith('image/')){
        const img = document.createElement('img'); img.style.maxWidth='200px'; img.style.borderRadius='8px';
        const reader = new FileReader();
        reader.onload = ()=>{ img.src = reader.result; previewArea.appendChild(img); };
        reader.readAsDataURL(f);
      }
    }

    startBtn.addEventListener('click', ()=>{
      if(!currentFile){ showToast('Please choose a file first'); return; }
      simulateProcessing(name, currentFile, (blob)=>{
        resultBlob = blob;
        downloadBtn.style.display='inline-block';
        showToast('Done! Result ready.');
      });
    });

    downloadBtn.addEventListener('click', ()=>{
      if(!resultBlob) return;
      const url = URL.createObjectURL(resultBlob);
      const a = document.createElement('a'); a.href=url; a.download = guessFileName(name, currentFile); document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    });

    // special UI behaviors for specific tools (few implemented)
    if(name.toLowerCase().includes('image')){
      const note = document.createElement('div'); note.className='muted'; note.textContent='Image tools use canvas; results are simulated in-browser.'; modalContent.appendChild(note);
    }
    if(name.toLowerCase().includes('qr')){
      // simple QR-like placeholder generator (draw text onto canvas)
      const gen = document.createElement('div'); gen.style.marginTop='10px';
      gen.innerHTML=`<input id="qrText" placeholder="Text for QR" style="padding:8px;border-radius:8px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.03)"/><button id="genQr" class="btn" style="margin-left:8px">Generate</button><div id="qrCanvasWrap" style="margin-top:10px"></div>`;
      modalContent.appendChild(gen);
      gen.querySelector('#genQr').addEventListener('click', ()=>{
        const t = gen.querySelector('#qrText').value || 'prompt-minds';
        const c = document.createElement('canvas'); c.width=200; c.height=200;
        const ctx = c.getContext('2d'); ctx.fillStyle='#001'; ctx.fillRect(0,0,200,200);
        ctx.fillStyle='white'; ctx.font='14px Arial'; ctx.fillText(t,10,100);
        const wrap = gen.querySelector('#qrCanvasWrap'); wrap.innerHTML=''; wrap.appendChild(c);
        const b = dataURLtoBlob(c.toDataURL('image/png'));
        resultBlob = b; downloadBtn.style.display='inline-block';
      });
    }

    // helpers inside modal
    function simulateProcessing(toolName, file, cb){
      showToast('Uploading...');
      const steps = ['Uploading...','Processing...','Finalizing...'];
      let i=0;
      const interval = setInterval(()=>{
        showToast(steps[i]);
        i++;
        if(i>=steps.length){ clearInterval(interval); setTimeout(()=>{
          // create a simulated output blob - for images perform re-encode, otherwise create text
          if(file.type.startsWith('image/')){
            // re-encode image into PNG via canvas
            const reader = new FileReader();
            reader.onload = ()=>{
              const img = new Image(); img.onload = ()=>{
                const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
                const ctx = cv.getContext('2d'); ctx.drawImage(img,0,0);
                cv.toBlob((b)=> cb(b), 'image/png', 0.92);
              }; img.src = reader.result;
            }; reader.readAsDataURL(file);
          } else {
            const text = `Simulated result for ${toolName}\nSource file: ${file.name}\nGenerated by Prompt Minds demo.`;
            const blob = new Blob([text],{type:'text/plain'}); cb(blob);
          }
        },600); }
      },900);
    }

    function guessFileName(toolName, file){
      const ext = (file && file.name && file.name.split('.').pop()) || 'txt';
      let suffix = '-result';
      if(toolName.toLowerCase().includes('pdf')) suffix = '-pdf-result';
      return (file? file.name.replace(/\.[^/.]+$/, '') : 'result') + suffix + '.' + (ext==='png'?'png':ext);
    }

    function dataURLtoBlob(dataurl){
      const arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1], bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
      while(n--) u8arr[n] = bstr.charCodeAt(n);
      return new Blob([u8arr], {type:mime});
    }

  }

  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', (e)=>{ if(e.target===modal) closeModal(); });
  function closeModal(){ modal.classList.remove('show'); modal.setAttribute('aria-hidden','true'); modalContent.innerHTML=''; document.body.style.overflow=''; }

  function showToast(msg, timeout=2200){
    toast.textContent=msg; toast.style.opacity=1; setTimeout(()=>{ toast.style.opacity=0; }, timeout);
  }

  // small helpers: dir toggle and hamburger
  dirToggle.addEventListener('click', ()=>{
    const html = document.documentElement;
    if(html.dir === 'rtl'){ html.dir='ltr'; dirToggle.textContent='RTL'; } else { html.dir='rtl'; dirToggle.textContent='LTR'; }
  });
  hamburger.addEventListener('click', ()=>{
    const open = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', String(!open));
    sidebar.style.display = open ? 'none' : 'block';
  });

  // add event delegation for some utility tools quick demos
  document.body.addEventListener('click', (e)=>{
    if(e.target.matches('[data-name]')){ openTool(e.target.dataset.name); }
  });

  // keyboard accessibility: Esc to close modal
  document.addEventListener('keydown',(e)=>{ if(e.key==='Escape') closeModal(); });

}); // DOMContentLoaded end
