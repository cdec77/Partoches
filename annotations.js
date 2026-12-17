const redoStack = [];
let tool = 'pen';
const bar = document.getElementById('anno-toolbar');
const tools = [
    ['pen','✎','Stylo','Pen'], ['marker','▰','Surligneur','Highlighter'],
    ['erase','⌫','Gomme','Eraser'], ['text','T','Texte','Text'],
    ['line','╱','Ligne','Line'], ['arrow','↗','Flèche','Arrow'],
    ['rect','□','Rectangle','Rectangle'], ['oval','○','Ellipse','Ellipse']
];

function buildTools(lang) {
    bar.replaceChildren();
    function label(node, fr, en) {
        node.title = lang === 'fr' ? fr : en;
        node.setAttribute('aria-label', node.title);
        bar.append(node);
        return node;
    }
    function button(symbol, fr, en, action) {
        const b = label(document.createElement('button'),fr,en);
        b.textContent = symbol;
        b.onclick = action;
        return b;
    }
    button('↶','Annuler','Undo',()=>replay(undoStack,redoStack)).id='undo';
    button('↷','Rétablir','Redo',()=>replay(redoStack,undoStack)).id='redo';
    for (const [id,symbol,fr,en] of tools) {
        button(symbol,fr,en,()=>{tool=id; updateTools()}).dataset.tool=id;
    }
    const size = label(document.createElement('select'),'Épaisseur','Width');
    for (const n of [1,3,5,7,10,15,20,30]) size.add(new Option(n+' px',n));
    size.value=annoSize;
    size.onchange=()=>{annoSize=Number(size.value)};
    const custom = label(document.createElement('input'),'Couleur','Color');
    custom.type='color';
    custom.value=annoColor;
    function pick(color) {
        if (tool==='erase') tool='pen';
        annoColor=custom.value=color;
        updateTools();
    }
    custom.oninput=()=>pick(custom.value);
    for (const color of ['#ccff00','#00f0ff','#ff00ff','#ff6600','#ff0000','#000000']) {
        const b=button('',color,color,()=>pick(color));
        b.className='swatch';
        b.style.setProperty('--ink',color);
        b.dataset.color=color;
    }
    button('♲','Effacer le document','Clear document',clearCurrentPage);
    button('✓','Terminer','Done',toggleDrawingMode);
    updateTools();
}

function updateTools() {
    bar.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool));
    bar.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.color===annoColor));
    bar.querySelector('#undo').disabled=!undoStack.length;
    bar.querySelector('#redo').disabled=!redoStack.length;
}

function persistInk() {
    updateTools();
    try { localStorage.setItem('part_annos_v3',JSON.stringify(annotations)) }
    catch { showToast(currentLang==='fr'?'Stockage plein — annotations non enregistrées':'Storage full — annotations not saved') }
}

function remember(keys) {
    undoStack.push(keys.map(key=>({key,data:annotations[key]})));
    if (undoStack.length>40) undoStack.shift();
    redoStack.length=0;
}

function restoreLayer(canvas) {
    const key=canvas.dataset.layer;
    const data=annotations[key];
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    canvas.busy=!!data;
    if (!data) return;
    const image=new Image();
    image.onload=()=>{
        if (annotations[key]!==data) return;
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(image,0,0,canvas.width,canvas.height);
        canvas.busy=false;
    };
    image.onerror=()=>{canvas.busy=false};
    image.src=data;
}

function replay(from,to) {
    if (!from.length) return;
    const changes=from.pop();
    to.push(changes.map(({key})=>({key,data:annotations[key]})));
    for (const {key,data} of changes) {
        if (data) annotations[key]=data;
        else delete annotations[key];
    }
    document.querySelectorAll('.anno-canvas').forEach(c=>{
        if (changes.some(x=>x.key===c.dataset.layer)) restoreLayer(c);
    });
    persistInk();
}

function clearCurrentPage() {
    const name=setFiles[currentIndex]?.entry.name;
    const keys=Object.keys(annotations).filter(k=>k.slice(0,k.lastIndexOf('_'))===name);
    if (!keys.length || !confirm(currentLang==='fr'?'Effacer les annotations de toutes les pages ?':'Clear annotations on all pages?')) return;
    remember(keys);
    keys.forEach(k=>delete annotations[k]);
    document.querySelectorAll('.anno-canvas[data-layer]').forEach(restoreLayer);
    persistInk();
}

// Convertir les coordonnées de l’écran dans le repère non tourné de la page.
function point(canvas,e) {
    const r=canvas.getBoundingClientRect();
    const u=(e.clientX-r.left)/r.width, v=(e.clientY-r.top)/r.height;
    const [x,y]=[[u,v],[v,1-u],[1-u,1-v],[1-v,u]][currentRotation/90];
    return {x:x*canvas.width,y:y*canvas.height};
}

function paint(ctx,mode,a,b,path) {
    const dx=b.x-a.x, dy=b.y-a.y;
    ctx.save();
    ctx.strokeStyle=annoColor;
    ctx.lineWidth=annoSize;
    ctx.lineCap=ctx.lineJoin='round';
    if (mode==='erase') {
        ctx.globalCompositeOperation='destination-out';
        ctx.lineWidth*=4;
    }
    if (mode==='marker') {
        ctx.globalAlpha=.35;
        ctx.lineWidth*=5;
    }
    if (['pen','marker','erase'].includes(mode)) {
        path.lineTo(b.x,b.y);
        ctx.stroke(path);
    } else {
        ctx.beginPath();
        if (mode==='rect') ctx.rect(a.x,a.y,dx,dy);
        else if (mode==='oval') ctx.ellipse(a.x+dx/2,a.y+dy/2,Math.abs(dx/2),Math.abs(dy/2),0,0,Math.PI*2);
        else {
            ctx.moveTo(a.x,a.y);
            ctx.lineTo(b.x,b.y);
            if (mode==='arrow') {
                const length=Math.min(Math.hypot(dx,dy)*.5,annoSize*5+12);
                for (const offset of [-.5,.5]) {
                    const angle=Math.atan2(dy,dx)+offset;
                    ctx.moveTo(b.x,b.y);
                    ctx.lineTo(b.x-length*Math.cos(angle),b.y-length*Math.sin(angle));
                }
            }
        }
        ctx.stroke();
    }
    ctx.restore();
}

function setupDrawing(canvas,fileName,page) {
    const key=canvas.dataset.layer=fileName+'_'+page;
    const ctx=canvas.getContext('2d');
    restoreLayer(canvas);
    let stroke;
    function commit() {
        const png=canvas.toDataURL();
        remember([key]);
        annotations[key]=png;
        persistInk();
    }
    function preview(e) {
        if (!stroke || stroke.id!==e.pointerId) return;
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(stroke.base,0,0);
        paint(ctx,stroke.mode,stroke.start,point(canvas,e),stroke.path);
    }
    canvas.onpointerdown=e=>{
        if (!isDrawingMode || canvas.busy || stroke || e.button!==0) return;
        e.preventDefault();
        const start=point(canvas,e);
        if (autoScrollOn) pauseAutoScrollForDrawing();
        if (tool==='text') {
            const text=prompt(currentLang==='fr'?'Texte à ajouter':'Add text');
            if (text) {
                ctx.fillStyle=annoColor;
                ctx.font=(16+annoSize*3)+'px sans-serif';
                ctx.fillText(text,start.x,start.y);
                commit();
            }
            if (autoScrollOn) resumeAutoScrollAfterDrawing();
            return;
        }
        canvas.setPointerCapture(e.pointerId);
        const base=canvas.cloneNode(false);
        base.getContext('2d').drawImage(canvas,0,0);
        const path=new Path2D();
        path.moveTo(start.x,start.y);
        stroke={id:e.pointerId,mode:tool,start,path,base};
        preview(e);
    };
    canvas.onpointermove=preview;
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
        if (!stroke || stroke.id!==e.pointerId) return;
        if (e.type==='pointerup') {preview(e);commit()}
        else restoreLayer(canvas);
        stroke.base.width=0;
        stroke=null;
        if (autoScrollOn) resumeAutoScrollAfterDrawing();
    };
}
