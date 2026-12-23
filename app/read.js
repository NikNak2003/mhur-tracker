/* Screenshot reader for the MHUR results screen ("Rating" tab).
   prep(): runs in the app window. Crops the BATTLE and SUPPORT rows and the
   title out of a screenshot and turns them into clean black-on-white strips.
   parse(): turns the text read from those strips into stats.
   Only reads what the results screen already shows the player. */
(function (root) {
  // Layout of the Rating tab at 1920x1080. Other 16:9 sizes scale from this;
  // wider or taller screens use the centred 16:9 area.
  const REF = {
    rows: [318, 390, 462, 534, 606, 678, 750, 822], half: 19,
    battle: [100, 662], support: [757, 1322],
    title: [880, 1900, 14, 100]
  };
  const DARK = 100;      // a pixel is "text" when its brightest channel is under this
  const OUT = 2;         // strips come out at twice the 1080p size

  // Some window captures lose a thin strip at the right or bottom. Fit the
  // two panel edges and their seam, not a 16:9 box centred on the remaining pixels.
  const reddish=(d,p)=>{
    const r=d[p],g=d[p+1],b=d[p+2];
    return r>45&&r-g>r*.38&&r-b>r*.24&&b>r*.06;   // no blue at all is the yellow page border
  };
  const bluish=(d,p)=>{const r=d[p],b=d[p+2];return b>45&&b-r>b*.2&&d[p+1]>r};
  const ratingAreas=new WeakMap();
  function ratingArea(img){
    const {width:w,height:h}=img;
    const normal=area(w,h),delta=Math.abs(w/h-16/9);
    if(delta<=.009)return normal;
    if(w<1280||h<700)return null;
    if(ratingAreas.has(img))return ratingAreas.get(img);
    let found=ratingEdges(img,w,h);
    // 16:10 and ultrawide screens show the same 16:9 picture in the middle.
    if(!found&&delta>.05&&w/h>1.5&&normal.s*1080>=700)found=normal;
    ratingAreas.set(img,found);
    return found;
  }
  function ratingEdges(img,w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=32;
    const g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(img,0,h*.30,w,h*.42,0,0,w,32);
    const px=g.getImageData(0,0,w,32).data;
    function edge(from,to,channel,step){
      for(let x=Math.round(from*w);step*(to*w-x)>0;x+=step){
        let hits=0;
        for(let y=0;y<32;y++){
          const p=(y*w+x)*4;
          if(channel?bluish(px,p):reddish(px,p))hits++;
        }
        if(hits>=24)return x+(step<0?1:0);
      }
      return NaN;
    }
    const left=edge(.012,.05,0,1),right=edge(.74,.67,2,-1),seam=edge(.345,.397,2,1);
    const snap=n=>Math.abs(n)<1?0:n;
    const s=(right-left)/(1348-50),ox=snap(left-50*s);
    if(!Number.isFinite(seam+s)||Math.abs(seam-ox-707*s)>4*s||
       Math.abs(ox)>w*.02||Math.abs(1920*s-w)>w*.03||Math.abs(1080*s-h)>h*.04)return null;
    // Both headers end at y=281. Sample away from text, rows and scrollbars.
    c.width=2;c.height=h;
    g.drawImage(img,ox+73*s,0,10*s,h,0,0,1,h);
    g.drawImage(img,ox+728*s,0,10*s,h,1,0,1,h);
    const strips=g.getImageData(0,0,2,h).data;
    // The header is much darker than the panel under it, whatever the brightness.
    const at=Math.round(400*s)*8,red=.65*strips[at],blue=.72*strips[at+6];
    for(let y=Math.round(260*s);y<300*s;y++){
      const p=y*8;
      if(strips[p]<red||strips[p+6]<blue||!reddish(strips,p)||!bluish(strips,p+4))continue;
      const oy=snap(y-281*s);
      if(oy+846.4*s>h||Math.abs(oy)>h*.02)return null;
      return {s,ox,oy};
    }
    return null;
  }

  function area(w, h) {
    let bw = w, bh = h, ox = 0, oy = 0;
    if (w / h > 16 / 9 + 0.01) { bw = h * 16 / 9; ox = (w - bw) / 2 }
    else if (w / h < 16 / 9 - 0.01) { bh = w * 9 / 16; oy = (h - bh) / 2 }
    return { s: bh / 1080, ox, oy };
  }

  // Black text on white, everything else (pink/blue panels, confetti) gone.
  function mask(id, dark) {
    const d = id.data, lim = dark || DARK; let n = 0;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.max(d[i], d[i + 1], d[i + 2]) < lim ? 0 : 255;
      if (!v) n++;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    return n;
  }

  // Erase dark shapes touching the left or right edge: the rounded ends of the
  // row's border, which otherwise read as "[" or "(" next to the first digit.
  function clearEdges(id) {
    const { width: w, height: h, data: d } = id, seen = new Uint8Array(w * h), st = [];
    const dark = p => d[p * 4] === 0;
    for (let y = 0; y < h; y++) for (const x of [0, 1, w - 2, w - 1]) { const p = y * w + x; if (dark(p) && !seen[p]) { seen[p] = 1; st.push(p) } }
    let n = 0;
    while (st.length) {
      const p = st.pop(), x = p % w, y = (p - x) / w;
      d[p * 4] = d[p * 4 + 1] = d[p * 4 + 2] = 255; n++;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const q = ny * w + nx; if (!seen[q] && dark(q)) { seen[q] = 1; st.push(q) }
      }
    }
    return n;
  }

  function cut(img, A, x0, x1, y0, y1, edges, scale, dark) {
    const k = scale || OUT;
    const sx = A.ox + x0 * A.s, sy = A.oy + y0 * A.s, sw = (x1 - x0) * A.s, sh = (y1 - y0) * A.s;
    const w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    x.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    const id = x.getImageData(0, 0, w, h), f = colorFix(img);
    if (f) applyFix(f, id.data);
    let n = mask(id, dark); if (edges) n -= clearEdges(id); x.putImageData(id, 0, 0);
    return { c, n };
  }

  function stack(parts) {
    const pad = 20, gap = 24;
    const w = Math.max(...parts.map(p => p.width)) + pad * 2;
    const h = parts.reduce((t, p) => t + p.height, 0) + gap * (parts.length - 1) + pad * 2;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    let y = pad; for (const p of parts) { x.drawImage(p, pad, y); y += p.height + gap }
    return c;
  }

  const toPng = c => new Promise((ok, no) => c.toBlob(b => b ? b.arrayBuffer().then(a => ok(new Uint8Array(a)), no) : no(new Error('png')), 'image/png'));

  // img: a decoded image (HTMLImageElement or ImageBitmap)
  // returns { battle, support, title } as PNG bytes (null when a panel looks empty)
  async function prep(img,variant=0) {
    const A = (ratingArea(img)||area(img.width,img.height)), out = { rows: {} };
    for (const k of ['battle', 'support']) {
      const [x0, x1] = REF[k], rows = [];
      out.rows[k] = [];
      REF.rows.forEach((y, i) => {
        const r = cut(img, A, x0, x1, y - REF.half, y + REF.half, true, variant===1?1.75:2, [100,95,115][variant]);
        if (r.n > 200) { rows.push(r.c); out.rows[k].push(i) }
      });
      out[k] = rows.length ? await toPng(stack(rows)) : null;
    }
    const [tx0, tx1, ty0, ty1] = REF.title, t = cut(img, A, tx0, tx1, ty0, ty1);
    out.title = t.n > 200 ? await toPng(stack([t.c])) : null;
    return out;
  }

  // The title sits right on the background. With a background mod only the letters are still
  // solid black, so look for much darker text than usual.
  async function titleLooks(img) {
    const A = ratingArea(img) || area(img.width, img.height), [x0, x1, y0, y1] = REF.title;
    return Promise.all([[2, 24], [1.5, 45], [2, 70]].map(([k, d]) => toPng(stack([cut(img, A, x0, x1, y0, y1, true, k, d).c]))));
  }

  // One BATTLE row cut a few different ways, for a second look when the
  // damage number and its points don't agree (confetti, odd fonts).
  const LOOKS = [[1.5, 100], [2, 80], [2.5, 80], [3, 100]];
  async function rowLooks(img, i, k = 'battle') {
    const A = (ratingArea(img)||area(img.width,img.height)), [x0, x1] = REF[k], y = REF.rows[i], out = [];
    for (const [k, d] of LOOKS) out.push(await toPng(stack([cut(img, A, x0, x1, y - REF.half, y + REF.half, true, k, d).c])));
    return out;
  }
  // 12 x 18 bitmaps of the Rating points font, separate from label OCR.
  const scoreFont=[
      "7fefffffff1ff1ff3ff2ff2ff6ff4ffcff8ff8ff8fffffff7fe3fc",
      "ffcffcffc3fc3fc3fc3fc3fc3fc3fc3fc3fc3fc3fcffffffffffff",
      "7fefffffff0fe0f00f3ff7ffffeffcf00f00f00f0fffffffffffff",
      "7fefffffff0fe0f00f0ff0ff0fe0ff00f00fe0ff0fffffff7fe3fc",
      "1fc1fc3dc39c39c79c71c71cf1cffffffffffff01c07e07e07e07e",
      "ffffffffff00f00f00ffeffeffffff00f00fe0ff0fffffff7fe3fc",
      "7fefffffff00f00f00ffeffefffffff0ff0ff0ff0fffffff7fe3fc",
      "ffffffffff1e01e03e03c03c03c0780780f00f00f03f83fc3fc3f8",
      "7fefffffff0ff0ff0ffff7fe7fe7fff0ff0ff0ff0fffffff7fe3fc",
      "7fefffffff0ff0ff0ffffffffff7ff00f00f00ff0fffffff7fe3fc"
  ].map(s=>
    s.match(/.../g).flatMap(row=>Array.from({length:12},(_,i)=>parseInt(row,16)>>(11-i)&1)));

  function scoreStrip(img,A,right,y,scale,dark){
    const c=cut(img,A,right-135,right+6,y-16,y+16,false,scale,dark).c;
    const w=c.width,h=c.height,data=c.getContext('2d').getImageData(0,0,w,h).data;
    const ink=(x,j)=>data[4*(j*w+x)]===0;
    const cols=new Uint16Array(w);
    for(let x=0;x<w;x++)for(let j=0;j<h;j++)if(ink(x,j))cols[x]++;
    let end=135*scale,text='';
    for(let x=w-1;x>=0;){
      while(x>=0&&cols[x]<=2*scale)x--;
      if(x<0||end-x>8*scale)break;
      if(!text&&Math.abs(end-x)>4*scale)return null;
      const last=x;
      while(x>=0&&cols[x]>2*scale)x--;
      const left=x+1,width=last-x;
      if(!left||width<8*scale||width>25*scale)return null;
      let top=h,base=0;
      for(let j=0;j<h;j++)for(let i=left;i<=last;i++)if(ink(i,j)){top=Math.min(top,j);base=j;break}
      if(base-top+1<28*scale)return null;
      const bits=[];
      for(let j=0;j<18;j++)for(let i=0;i<12;i++)bits.push(+ink(
        left+Math.floor((i+.5)*width/12),top+Math.floor((j+.5)*(base-top+1)/18)));
      const [best,next]=scoreFont.map((ref,digit)=>({
        digit,err:ref.reduce((n,b,k)=>n+(b!==bits[k]),0)
      })).sort((a,b)=>a.err-b.err);
      if(best.err>26||next.err-best.err<5||text.length>=5)return null;
      // A visible lower-left stroke separates 6/8 from 5/9.
      if([5,6,8,9].includes(best.digit)){
        const stroke=[10,11,12].reduce((sum,j)=>sum+bits[12*j+1],0);
        if([6,8].includes(best.digit)?stroke<2:stroke>1)return null;
      }
      text=best.digit+text;end=left;
    }
    return text&&!text.startsWith('0')?Number(text):null;
  }

  // Battle and Support independently gain 26px when they don't have a scrollbar.
  // Look for the wide row border before reading so we can't drop the final digit.
  function scoreRight(img,A,y,support){
    const base=support?1260:601;
    const {n}=cut(img,A,base+34,base+48,y-8,y+8,false,1,90);
    return base+(n>=26?26:0);
  }

  function readScore(img,row,support=false){
    const A=(ratingArea(img)||area(img.width,img.height)),y=REF.rows[row],right=scoreRight(img,A,y,support);
    const a=scoreStrip(img,A,right,y,1,85);
    return a!=null&&a===scoreStrip(img,A,right,y,2,115)?a:null;
  }

  // Whole-panel OCR can merge digits or skip a row. Locate the physical row
  // by its own label and require the points font to confirm that same row.
  async function retryStat(img,rows,r,ocr,field){
    const support=field==='recovered',key=support?'rec':'kos',list=support?'support':'battle';
    if(!r[key+'Fixed']&&r[key+'Ok']&&!r.zeroed?.includes(field)&&!tooBig(field,r[field]))return;
    const A=(ratingArea(img)||area(img.width,img.height)),candidates=[];
    for(const row of rows[list]){
      const points=readScore(img,row,support);
      if(!points||!support&&points%1000)continue;
      const value=support?points:points/1000;
      if(tooBig(field,value))continue;
      const y=REF.rows[row],end=support?scoreRight(img,A,y,true)-104:350;
      candidates.push({value,points,y,end});
    }
    if(!candidates.length)return;
    const valid=new Set();
    // More compute for an unreadable label, never more votes for a single frame.
    for(const [scale,threshold] of [[2,95],[2.75,115],[1.5,78]]){
      const texts=await ocr(await Promise.all(candidates.map(({end,y})=>{
        const {c}=cut(img,A,support?756:101,end,y-18,y+18,true,scale,threshold);
        return toPng(stack([c]));
      })));
      candidates.forEach((candidate,i)=>{
        const label=texts[i]||'';
        if(support&&!/^\s*team\s*mates\s+recovered\b/i.test(label))return;
        const alt=parse({battle:'',support:'',title:'',[list]:label});
        if(!alt[key+'Fixed']&&alt[field]===candidate.value)valid.add(candidate);
      });
      if(valid.size||support&&r.zeroed?.includes(field)&&texts.every(otherSupport))break;
    }
    if(valid.size!==1)return;
    const [{points,value}]=valid;
    if(r.scores[field]!=null&&r.scores[field]!==points)return;
    r.scores[field]=points;r[field]=value;r[key+'Ok']=true;r[key+'Fixed']=false;
    r.zeroed=r.zeroed.filter(k=>k!==field);
    r.check=r.check.filter(k=>k!==key);
  }

  // Never infer zero from an OCR omission. Only skip the expensive row
  // retries if every visible Support line has a known, unrelated label.
  function otherSupport(text){
    return /^\s*(?:assist\b|k\W*o\W*assists\b|team\s+items\s+used\b|phase\s*\d+\b|cheer\s+on\b|civilians?\s+rescued\b)/i.test(text);
  }
  // Only the K.O. Assists row has a per-KO score. Ordinary Assist points
  // and Phase bonuses must never be counted here.
  function ratingAssists(img,rows,text){
    const labels=lines(text);
    // A stray dark shape below the list can look like another row. Never
    // shift the label onto a different row to make its points agree.
    if(labels.length>rows.length||labels.some((_,i)=>rows[i]!==i))return;
    const ko=/^[([|]?\s*k\W*[o0]\W*assists\b/i;
    const index=labels.findIndex(s=>ko.test(s));
    if(index<0){
      if(rows.length===labels.length&&rows.length<REF.rows.length&&labels.every(s=>otherSupport(s)||/^team\s*mates\s+recovered\b/i.test(s)))return 0;
      return;
    }
    if(labels.filter(s=>ko.test(s)).length!==1)return;
    const points=readScore(img,rows[index],true);
    if(!(points>0)||points%300||points>29700)return;
    const tail=labels[index].replace(ko,'').replace(/[\s,.:]/g,'').replace(/[)\]|]$/,'');
    if(/^\d+$/.test(tail)&&Number(tail)===points)return points/300;
  }

  async function verifyScores(img,rows,r,ocr,supportText='',battleText=''){
    if(r.damage==null&&r.battleLines===rows.battle.length){
      const damageRows=lines(battleText).map((line,i)=>/^\s*[\d,.\s]*damage\b/i.test(line)?i:-1).filter(i=>i>=0);
      if(damageRows.length===1)r.dmgLine=damageRows[0];
    }
    r.scores={};
    r.koAssists=ratingAssists(img,rows.support,supportText);
    for(const [field,key] of [['damage','dmg'],['kos','kos'],['survived','surv'],['recovered','rec']]){
      const support=field==='recovered',list=support?'support':'battle';
      const row=rows[list][r[key+'Line']];
      if(row==null||rows[list].length!==r[list+'Lines'])continue;
      const pts=readScore(img,row,support);
      if(pts==null)continue;
      const matches=v=>v!=null&&(field==='damage'?okDmg(v,pts):POINTS[field](v)===pts);
      // Reject impossible scores, including bad reads of a single digit.
      if(field==='damage'&&!matches(Math.ceil(pts/1.5))||
        field==='kos'&&pts%1000||field==='survived'&&pts%3)continue;
      r.scores[field]=pts;
      let v=field==='damage'?r.dmgRead?.L:r[key+'Fixed']||field==='survived'&&r.survFromPts?null:r[field];
      if(!matches(v)){
        // Re-read the label in isolation. Never reconstruct a vote from points alone.
        const A=(ratingArea(img)||area(img.width,img.height)),y=REF.rows[row];
        const end=support?scoreRight(img,A,y,true)-104:465;
        const labels=await Promise.all([[1.5,78],[2.5,115]].map(([scale,lim])=>
          toPng(stack([cut(img,A,support?756:101,end,y-18,y+18,true,scale,lim).c]))));
        for(const text of await ocr(labels)){
          const alt=parse({battle:'',support:'',title:'',[list]:text||''});
          if(matches(alt[field])&&!alt[key+'Fixed']&&!alt.survFromPts){v=alt[field];break}
        }
      }
      if(!matches(v)||tooBig(field,v))continue;
      r[field]=v;r[key+'Ok']=true;r[key+'Fixed']=false;
      if(field==='survived'){r.survPoints=pts;r.survFromPts=false}
      if(field==='damage')r.notes=r.notes.filter(n=>n!==CONFETTI);
      r.check=r.check.filter(k=>k!==key);
    }
    // Two KOs also score 2000. Require the label at two different scales.
    if(r.champion===false){
      for(const row of rows.battle){
        if(readScore(img,row)!==2000)continue;
        const labels=await ocr(await rowLooks(img,row));
        if(labels.filter(t=>/^\s*champion\b/i.test(t)).length>=2){
          r.champion=true;
          break;
        }
      }
    }
    if(r.kosFixed||tooBig('kos',r.kos)||r.koLike||r.kos!=null&&!r.kosOk||r.zeroed?.includes('kos'))
      await retryStat(img,rows,r,ocr,'kos');
    let supportLines=lines(supportText);
    // If the panel OCR skipped a label, a second whole strip is often much
    // cheaper than three passes over each separate row.
    if(r.zeroed?.includes('recovered')&&rows.support.length>=3&&
       (supportLines.length!==rows.support.length||!supportLines.every(otherSupport))){
      const A=(ratingArea(img)||area(img.width,img.height)),[start,end]=REF.support;
      const labels=rows.support.map(i=>cut(img,A,start,end,REF.rows[i]-18,REF.rows[i]+18,true,1.5,86).c);
      const [alt]=await ocr([await toPng(stack(labels))]);
      supportLines=lines(alt);
    }
    if(r.zeroed?.includes('recovered')&&supportLines.length===rows.support.length&&supportLines.every(otherSupport))return;
    if(r.recovered==null||r.recFixed||!r.recOk||r.zeroed?.includes('recovered'))
      await retryStat(img,rows,r,ocr,'recovered');
  }

  async function damageLooks(img,i) {
    const A=(ratingArea(img)||area(img.width,img.height)),y=REF.rows[i];
    // Separate the proportional damage label from the large points typeface.
    const strips=[[101,420,2,75],[458,609,2,85],[101,420,2.5,110],[460,609,1.5,100]];
    return Promise.all(strips.map(([a,b,s,t])=>toPng(stack([cut(img,A,a,b,y-19,y+19,true,s,t).c]))));
  }
  async function rowPng(img, k, i) {
    const A = (ratingArea(img)||area(img.width,img.height)), [x0, x1] = REF[k], y = REF.rows[i];
    return toPng(stack([cut(img, A, x0, x1, y - REF.half, y + REF.half, true).c]));
  }

  /* ---------- reading the text ---------- */
  const digits = s => (s || '').replace(/[^\d]/g, '');
  const num = s => { const d = digits(s); return d ? Number(d) : null };
  const nums = s => (s.match(/\d(?:[\d,.]*\d)?/g) || []).map(num).filter(v => v != null);
  // true when every digit of a appears, in order, inside b (confetti hid some of a)
  function inside(a, b) {
    a = String(a); b = String(b); let i = 0;
    for (const ch of b) if (ch === a[i]) i++;
    return i === a.length;
  }
  const lines = t => (t || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  // true when a and b are one digit apart: one digit changed, dropped or added
  // (the big points font can turn a 7 into a 1, or a slashed 0 into an 8 or nothing)
  function oneOff(a, b) {
    if (a == null || b == null) return false;
    return lev(String(a), String(b)) === 1;
  }
  // The last word on a row that has a digit in it, as read ("157le": the points 15712 with
  // the 1 and 2 read as letters).
  const lastTok = s => { const m = (s || '').match(/[0-9A-Za-z|]*\d[0-9A-Za-z|]*/g); return m ? m[m.length - 1] : null };
  // true when the points were read with one or two letters where digits should be, and every
  // digit that was read is right and in the right place ("157le" for 15712). Counts like one digit off.
  function smudged(want, raw) {
    if (want == null || !raw) return false;
    const w = String(want); if (raw.length !== w.length) return false;
    let unk = 0;
    for (let i = 0; i < w.length; i++) { const c = raw[i]; if (/\d/.test(c)) { if (c !== w[i]) return false } else unk++ }
    return unk >= 1 && unk <= 2 && w.length - unk >= 3;
  }
  const close = (want, P, raw) => oneOff(want, P) || smudged(want, raw);

  const okDmg = (d, P) => d != null && P != null && Math.floor(d * 1.5) === P;
  // "11,611 Damage 17416": label number before "Dam", points after it
  function damageLine(line) {
    line=line.replace(/(\d{1,2})\s+(\d{3})(?=\s*Dam)/i,'$1$2');
    const l = line.replace(/[‘’'`"“”]/g, '');
    const m = l.match(/(\d(?:[\d,.]*\d)?)\s*D\s*a\s*m/i);
    if (!m) return null;
    const rest = l.slice(m.index + m[0].length), after = nums(rest);
    return { L: num(m[1]), P: after.length ? after[after.length - 1] : null, R: lastTok(rest) };
  }
  // Decide the damage from one or more reads of the row.
  // ok: the label and points agree. fixed: a hidden digit was recovered from the points.
  function settleDamage(pairs) {
    pairs = pairs.filter(Boolean);
    const tally = a => { const c = new Map(); for (const v of a) c.set(v, (c.get(v) || 0) + 1); return [...c].sort((x, y) => y[1] - x[1]).map(x => x[0]) };
    const direct = tally(pairs.filter(p => okDmg(p.L, p.P)).map(p => p.L));
    if (direct.length>1) return {v:null,ok:false};
    if (direct.length) return { v: direct[0], ok: true };
    const L = tally(pairs.map(p => p.L).filter(v => v != null))[0] ?? null;
    const Ds = tally(pairs.filter(p => p.P != null && okDmg(Math.ceil(p.P / 1.5), p.P)).map(p => Math.ceil(p.P / 1.5)));
    const D = Ds.find(d => L == null || (d > L && inside(L, d)));
    // (1.5.1) Worked out from the points: confirmed only when at least two of the damage digits were
    // read and fit inside it (confetti over the rest). Otherwise it's only a guess from the points.
    if (D != null) return { v: D, ok: L != null && String(L).length >= 2, fixed: true };
    return { v: L, ok: false };
  }

  const CONFETTI = 'Confetti covered part of the damage number, so it was worked out from the points next to it.';
  function settle(r, pairs) {
    const d = settleDamage(pairs);
    r.damage = d.v; r.dmgOk = !!d.ok; r.dmgFixed = !!d.fixed;
    r.dmgNear = !d.ok && d.v != null && pairs.some(p => p && p.L === d.v && close(Math.floor(d.v * 1.5), p.P, p.R));
    r.notes = r.notes.filter(n => n !== CONFETTI); r.check = r.check.filter(k => k !== 'dmg');
    if (tooBig('damage', d.v)) { r.dmgOk = false; r.dmgNear = false }
    if (d.fixed) r.notes.push(CONFETTI);
    if (d.v != null && (!d.ok || tooBig('damage', d.v)) && (pairs.some(p => p.P != null) || tooBig('damage', d.v))) r.check.push('dmg');
  }
  // A second look at the damage row: texts from rowLooks()
  // A second look at one row (several ways), to confirm a number whose points
  // confetti hid: the last number on the row is the points.
  const POINTS = { kos: v => v * 1000, survived: v => v * 3, recovered: v => v };
  // (1.5.2) More than this in one match is a misread, never saved by itself (a glued "2386.2386" once
  // saved 23,862,386 Teammates Recovered).
  const LIMIT = { kos: 40, damage: 50000, recovered: 30000 };
  const tooBig = (f, v) => v != null && LIMIT[f] != null && v > LIMIT[f];
  // "23862386": a number and its points read as one (the dot or comma between them joined them)
  function glued(n) { const t = String(n); return t.length >= 6 && t.length % 2 === 0 && t.slice(0, t.length / 2) === t.slice(t.length / 2) ? Number(t.slice(0, t.length / 2)) : null }
  const OKKEY = { kos: 'kosOk', survived: 'survOk', recovered: 'recOk' };
  const NEARKEY = { kos: 'kosNear', survived: 'survNear', recovered: 'recNear' };
  function confirmRow(r, field, texts) {
    const want = POINTS[field](r[field]);
    if (field === 'survived' && r.survFromPts) {
      for (const t of texts) {
        const p = parse({ battle: t || '', support: '', title: '' });
        if (p.survived === r.survived && !p.survFromPts) { r.survOk = true; r.survFromPts = false; r.check = r.check.filter(k => k !== 'surv'); return true }
      }
      return false;
    }
    if (tooBig(field === 'survived' ? null : field, r[field])) return false;
    for (const t of texts) {
      const n = nums((t || '').replace(/[‘’'`"“”]/g, '')), last = n.length ? n[n.length - 1] : null;
      // (1.5.2) a number glued to its own points ("2386.2386" read as 23862386) never confirms itself
      if (field === 'recovered' && last != null && glued(last) != null) continue;
      if (last === want) { r[OKKEY[field]] = true; return true }
      if (close(want, last, lastTok((t || '').replace(/[‘’'`"“”]/g, '')))) r[NEARKEY[field]] = true;
    }
    return false;
  }
  function recheckDamage(r, texts, split=[]) {
    const pairs = [r.dmgRead, ...texts.map(t => lines(t).map(damageLine).find(Boolean))];
    const labels=[],points=[];
    for(let i=0;i<split.length;i+=2){
      const label=damageLine((split[i]||'').replace(/(\d{1,2})\s+(\d{3})(?=\s*Dam)/i,'$1$2'));
      const raw=(split[i+1]||'').trim();
      if(label)labels.push(label.L);
      if(/^[0-9]{1,5}$/.test(raw))points.push(Number(raw));
    }
    if(labels.length>=2&&labels.every(v=>v===labels[0])){
      for(const P of points)if(okDmg(labels[0],P))pairs.push({L:labels[0],P});
    }
    settle(r, pairs);
    if(!r.dmgOk||r.dmgFixed){
      // Consistent digits are a useful draft even when a 7 in the points
      // column was read as a 1. This is not evidence for an upload.
      if(labels.length>=2&&labels.every(v=>v===labels[0])&&labels[0]!==r.damage){
        r.damage=labels[0];r.dmgOk=false;r.dmgNear=false;r.dmgFixed=false;
        r.notes=r.notes.filter(n=>n!==CONFETTI);
        if(!r.check.includes('dmg'))r.check.push('dmg');
      }
    }
    return r;
  }

  function parse(t) {
    const B = lines(t.battle), S = lines(t.support), T = (t.title || '').replace(/\s+/g, ' ').trim();
    const r = { champion: null, kos: null, damage: null, recovered: null, survived: null, title: T, mode: null, check: [], notes: [], found: 0 };

    const tail = l => { const n = nums(l); return n.length ? n[n.length - 1] : null };
    for (const [bi, line] of B.entries()) {
      const l = line.replace(/[‘’'`"“”]/g, '');
      const pts = tail(l);
      if (pts != null) r.battleMin = r.battleMin == null ? pts : Math.min(r.battleMin, pts);
      // a row we can't name whose points look like K.O.s (x1000): maybe a K.O. row confetti covered
      if (pts && pts % 1000 === 0 && !/ch?amp|ampion|d\s*a\s*m|surv|level|lev|item|acqu|achiev|phase|top|used|assist|\bK\W{0,3}[O0Q]{1,2}\W{0,3}[xX×*]/i.test(l)) r.koLike = true;
      if (/ch?amp|hampi|ampion/i.test(l)) { r.champion = true; r.found++; continue }
      const dl = damageLine(l);
      if (dl && r.damage == null) {
        r.dmgRead = dl; r.dmgLine = bi; settle(r, [dl]);
        if (r.damage != null) r.found++;
        continue;
      }
      let m;
      if (/achiev|assist|phase|top/i.test(l)) continue;
      m = l.match(/\bK\s*[.,:]?\s*[O0Q]{1,2}\s*[.,:]?\s*[xX×*]\s*(\d{1,2})\b/);
      if (m && r.kos == null) {
        const L = Number(m[1]), after = nums(l.slice(m.index + m[0].length)), P = after.length ? after[after.length - 1] : null;
        let v = L;
        if (P != null && P % 1000 === 0 && P > 0 && P / 1000 !== L) {
          const k = P / 1000;
          if (k > L && inside(L, k)) { v = k; r.kosFixed = true; r.notes.push('Confetti covered part of the K.O. number, so it was worked out from the points.') }
          else r.check.push('kos');
        }
        r.kos = v; r.kosOk = P != null && P % 1000 === 0 && P / 1000 === v; r.kosNear = !r.kosOk && ((oneOff(v * 1000, P) && String(P).startsWith(String(v))) || smudged(v * 1000, lastTok(l.slice(m.index + m[0].length)))); r.kosLine = bi; r.found++; continue;
      }
      // "Survived for 18 m 33 s 3339": points are always the seconds x 3
      if (/surv\w*\s*f?or/i.test(l) && r.survived == null) {
        m = l.match(/surv\w*\s*f?or\s*(\d{1,2})\s*m\D{0,3}(\d{1,2})/i);
        const P = pts != null && pts % 3 === 0 && pts >= 30 ? pts / 3 : null;
        let v = m && Number(m[2]) < 60 ? Number(m[1]) * 60 + Number(m[2]) : null;
        // (1.5.1) The time words couldn't be read: the points alone give a guess (a misread 2,859 as
        // 8,859 once gave 49:13), so it's never confirmed by itself.
        const fromPts = v == null && P != null;
        // (points just one digit off the time read: the points font, not confetti, so keep the time)
        if (v == null || (P != null && P !== v && P > v && !oneOff(v * 3, pts) && inside(Math.floor(v / 60), Math.floor(P / 60)))) { r.survFixed = v !== P; v = P }
        r.survPoints = P == null ? null : pts; r.survived = v; r.survFromPts = fromPts; r.survOk = P != null && v === P && !fromPts; r.survNear = !fromPts && !r.survOk && v != null && close(v * 3, pts, lastTok(l)); r.survLine = bi; r.found++;
        if (fromPts) r.check.push('surv');
        continue;
      }
    }

    for (const [si, line] of S.entries()) {
      const l = line.replace(/[‘’'`"“”]/g, '');
      if (/phase|top|rescu/i.test(l)) continue;
      if (/cov|vere/i.test(l)) r.recLike = true;
      // "Teammates Recovered: 812" (confetti can eat letters: "Teammat fFec vered: 132")
      const m = l.match(/(?:re\s*c\w*|\w*ver\w*)\s*[.:;,]?\s*(?=\d)/i);
      if (!m || !/tea|mat/i.test(l.slice(0, m.index + 3))) continue;
      const rest = l.slice(m.index + m[0].length);
      // (1.5.2) From 1,000 up the number gets a comma and runs straight into its points on screen:
      // "Teammates Recovered: 2,0082008" is 2,008 and the points 2008. The points never have a comma,
      // so the three digits after the last comma end the number and the rest is the points.
      const tm = rest.replace(/\s+/g, '').match(/^(\d{1,3}(?:[,.]\d{3})+)(\d{3,6})(?!\d)/);
      const ns = tm ? [num(tm[1]), num(tm[2])] : nums(rest);
      if (!ns.length) continue;
      let L = ns[0], P = ns.length > 1 ? ns[ns.length - 1] : null;
      if (tm) r.recSplit = true;
      // (1.5.2) "2386.2386" read as one number: split it, but never trust it on its own
      const gL = glued(L), gP = P != null ? glued(P) : null;
      if (gL != null && (P == null || P === L)) { L = gL; P = null; r.recGlued = true }
      else if (gP != null && gP === L) { P = null; r.recGlued = true }
      if (r.recGlued) r.check.push('rec');
      let v = L;
      // (1.5.2) confetti hides a digit or two, so the points are at most two digits longer than what was read
      if (P != null && P > L && inside(L, P) && String(P).length - String(L).length <= 2) { v = P; r.recFixed = true; r.notes.push('Confetti covered part of the Teammates Recovered number, so it was taken from the points.') }
      r.recovered = v; r.recOk = P != null && v === P; r.recNear = !r.recOk && close(v, P, ns.length > 1 ? lastTok(l.slice(m.index + m[0].length)) : null); r.recLine = si; r.found++; break;
    }

    r.battleLines = B.length; r.supportLines = S.length;
    if (r.found && r.champion == null) r.champion = false;
    if (T) r.mode = modeOf(T);
    // (1.5.2) a number too big for one match is never sure
    for (const [f, ok, near, ck] of [['kos', 'kosOk', 'kosNear', 'kos'], ['damage', 'dmgOk', 'dmgNear', 'dmg'], ['recovered', 'recOk', 'recNear', 'rec']])
      if (tooBig(f, r[f])) { r[ok] = false; r[near] = false; if (!r.check.includes(ck)) r.check.push(ck) }
    return r;
  }

  // Edit distance, for words the OCR got slightly wrong ("Unrankcd", "Rankd").
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }

  // The title reads "Team Battle - Ranked Match" or "Team Battle - Unranked Match".
  // "Unranked" contains "ranked", so compare whole words, letting the OCR be off by a
  // letter or two. Anything else that still reads like a results title is Other.
  // Returns null when the title is too garbled to tell.
  function modeOf(title) {
    const w = title.toLowerCase().replace(/[^a-z]+/g, ' ').trim().split(' ').filter(Boolean);
    const words = [...w, ...w.slice(1).map((x, i) => w[i] + x)];   // also "un ranked" -> "unranked"
    let best = null;
    for (const x of words) {
      if (x.length < 4 || x.length > 10) continue;
      const u = lev(x, 'unranked'), k = lev(x, 'ranked'), d = Math.min(u, k);
      if (d > 2 || (k <= u && k > 1)) continue;   // "ranked" itself must be close: it's short
      const m = u <= k ? 'Unranked' : 'Ranked';
      if (!best || d < best.d || (d === best.d && m === 'Unranked')) best = { m, d };
    }
    if (best) return best.m;
    return /battle|match|attle|atch|team|event|custom|training|tutorial|private|practice/.test(title.toLowerCase()) ? 'Other' : null;
  }

  // The results only show a K.O. row if you got one, and a Teammates Recovered
  // row if you healed someone. When the row isn't there, the stat is 0, as long
  // as the list couldn't have scrolled it out of view (rows are sorted by points).
  function fillZeros(r, n) {
    r.zeroed = [];
    if (!r.found) return r;
    const full = REF.rows.length;
    if (r.kos == null && !r.koLike && (n.battle < full || (r.battleMin != null && r.battleMin < 1000))) { r.kos = 0; r.kosOk = true; r.zeroed.push('kos') }
    if (r.recovered == null && !r.recLike && n.support < full) { r.recovered = 0; r.recOk = true; r.zeroed.push('recovered') }
    return r;
  }

  // Is this picture the Rating tab of the results screen? Checks the colour of
  // 8 spots that always look the same there (panel headers, the pink and blue
  // panels, the Rating tab, the yellow background). Confetti can cover a spot
  // or two, so 6 of 8 is enough. Cheap: works on a 480-wide copy, about a
  // millisecond, once a second.
  const SPOTS = [
    [110, 200, 236, 262, [91, 38, 48]], [560, 650, 236, 262, [91, 38, 48]],
    [712, 800, 236, 262, [49, 74, 103]], [1230, 1320, 236, 262, [49, 74, 103]],
    [72, 90, 300, 830, [238, 45, 95]], [728, 746, 300, 830, [80, 167, 227]],
    [90, 180, 120, 160, [68, 59, 7]], [700, 850, 20, 60, [255, 215, 3]]
  ];
  let small = null;
  // The middle colour of each spot, from a 480-wide copy of the picture.
  function spotColors(src, w, h) {
    const A = area(w, h), t = 0.25 / A.s;
    const cw = Math.max(1, Math.round(w * t)), ch = Math.max(1, Math.round(h * t));
    if (!small) small = document.createElement('canvas');
    if (small.width !== cw || small.height !== ch) { small.width = cw; small.height = ch }
    const x = small.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, 0, 0, cw, ch);
    const ox = A.ox * t, oy = A.oy * t;
    return SPOTS.map(([x0, x1, y0, y1]) => {
      const sx = Math.round(ox + x0 * .25), sy = Math.round(oy + y0 * .25);
      const sw = Math.max(1, Math.round((x1 - x0) * .25)), sh = Math.max(1, Math.round((y1 - y0) * .25));
      const d = x.getImageData(sx, sy, sw, sh).data, ch3 = [[], [], []];
      for (let i = 0; i < d.length; i += 4) { ch3[0].push(d[i]); ch3[1].push(d[i + 1]); ch3[2].push(d[i + 2]) }
      return ch3.map(a => { a.sort((p, q) => p - q); return a[a.length >> 1] });
    });
  }
  const near = (c, want, tol) => Math.hypot(c[0] - want[0], c[1] - want[1], c[2] - want[2]) <= tol;
  const rawScore = meds => meds.filter((c, i) => near(c, SPOTS[i][4], 45)).length;

  // The first six spots are the two panels. The other two (the tab and the yellow background)
  // look different with a background mod, so they help but are never required.
  const PANEL = 6;
  const panelScore = meds => rawScore(meds.slice(0, PANEL));

  // Some PCs show the game lighter, darker or tinted: HDR, the game's brightness setting,
  // a colour filter or a mod. When the spots don't match as they are, find the colour
  // change that best turns them into the usual colours: a curve (what a brightness slider
  // does), then a stretch and a shift for each of red, green and blue, with up to two spots
  // left out for confetti. Only changes a display setting could make are allowed.
  const FIT = { smin: 0.5, smax: 3.6, ratio: 1.6, omin: -160, omax: 110, tol: 35 };
  const CURVES = [1, .9, .8, .7, .6, .5, .42, .35, 1.12, 1.25, 1.45, 1.7, 2, 2.4, 2.8];
  const DROPS = [[]];
  for (let a = 0; a < SPOTS.length; a++) { DROPS.push([a]); for (let b = a + 1; b < SPOTS.length; b++) DROPS.push([a, b]) }
  const curve = (v, g) => g === 1 ? v : 255 * Math.pow(v / 255, g);
  const moved = (f, v, c) => f.s[c] * curve(v, f.g || 1) + f.o[c];
  const fixPx = (f, v, c) => Math.min(255, Math.max(0, moved(f, v, c)));
  function applyFix(f, d) {
    if (!f.lut) f.lut = [0, 1, 2].map(c => Uint8ClampedArray.from({ length: 256 }, (_, v) => fixPx(f, v, c)));
    const [r, g, b] = f.lut;
    for (let i = 0; i < d.length; i += 4) { d[i] = r[d[i]]; d[i + 1] = g[d[i + 1]]; d[i + 2] = b[d[i + 2]] }
  }
  function fitColors(meds) {
    let best = null;
    // Nothing on screen is brighter than this, so no change can bring the panels back.
    if (Math.max(...meds.flat()) < 40) return null;
    const attempt = (g, drops) => {
      const seen = meds.map(m => m.map(v => curve(v, g)));
      for (const drop of drops) {
        const use = SPOTS.map((_, i) => i).filter(i => !drop.includes(i)), s = [], o = [];
        let ok = true;
        for (let c = 0; c < 3 && ok; c++) {
          let mx = 0, my = 0, sxy = 0, sxx = 0;
          for (const i of use) { mx += seen[i][c]; my += SPOTS[i][4][c] }
          mx /= use.length; my /= use.length;
          for (const i of use) { const dx = seen[i][c] - mx; sxy += dx * (SPOTS[i][4][c] - my); sxx += dx * dx }
          if (sxx < 1) { ok = false; break }
          s[c] = sxy / sxx; o[c] = my - s[c] * mx;
          if (o[c] < FIT.omin || o[c] > FIT.omax) ok = false;
        }
        if (!ok || Math.min(...s) < FIT.smin || Math.max(...s) > FIT.smax || Math.max(...s) / Math.min(...s) > FIT.ratio) continue;
        let score = 0, panel = 0, err = 0;
        seen.forEach((m, i) => {
          const want = SPOTS[i][4];
          const d = Math.hypot(...m.map((v, c) => Math.min(255, Math.max(0, s[c] * v + o[c])) - want[c]));
          if (d <= FIT.tol) { score++; err += d; if (i < PANEL) panel++ }
        });
        err /= Math.max(1, score);
        // A curve has to earn its place: a plain stretch wins unless the curve is clearly closer.
        if (g !== 1) err += 1.5;
        if (!best || score > best.score || (score === best.score && err < best.err)) best = { score, panel, err, g, s, o, drop };
      }
    };
    for (const g of CURVES) attempt(g, DROPS);
    if (best && best.g !== 1) for (const k of [.92, .95, .975, 1.025, 1.05, 1.08]) attempt(best.g * k, [best.drop]);
    return best;
  }
  // The panels have white-lettered headers and at least one pale row with dark text. A colour
  // change can make other screens hit the right spots, but not look like that too.
  function hasPanels(src, w, h, f) {
    const A = ratingArea(src) || area(w, h);
    const look = (x0, x1, y0, y1) => {
      const cw = Math.round((x1 - x0) / 2), ch = Math.round((y1 - y0) / 2);
      const c = document.createElement('canvas'); c.width = cw; c.height = ch;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(src, A.ox + x0 * A.s, A.oy + y0 * A.s, (x1 - x0) * A.s, (y1 - y0) * A.s, 0, 0, cw, ch);
      const d = x.getImageData(0, 0, cw, ch).data; let light = 0, dark = 0;
      if (f) applyFix(f, d);
      for (let i = 0; i < d.length; i += 4) {
        const lo = Math.min(d[i], d[i + 1], d[i + 2]), hi = Math.max(d[i], d[i + 1], d[i + 2]);
        if (lo > 165) light++; else if (hi < 110) dark++;
      }
      return { light: light / (cw * ch), dark: dark / (cw * ch) };
    };
    const battle = look(280, 460, 236, 278), support = look(922, 1128, 236, 278), row = look(110, 590, 304, 330);
    return [battle, support].every(t => t.light > .2 && t.light < .85) && row.light > .4 && row.dark > .04;
  }
  // Two colour changes that turn black, grey and white into nearly the same colours.
  const sameFix = (a, b) => [0, 1, 2].every(c => [0, 128, 255].every(v => Math.abs(moved(a, v, c) - moved(b, v, c)) <= 20));
  // The results screen flashes, dims and zooms for a moment as it comes in, and a colour
  // change can make some of those moments look right. So a picture that only matches with
  // a colour change counts once that same change has held for a second (a setting doesn't
  // move; the intro does).
  const STEADY = 1000, held = { fix: null, since: 0, at: 0 };
  // A best change that is really no change means the colours are normal and something
  // (confetti, the rank stamp) is covering the spots: that's for the normal check to decide.
  const NONE = { g: 1, s: [1, 1, 1], o: [0, 0, 0] };
  const shifted = f => !sameFix(f, NONE);

  function isResults(src, w, h) {
    w = w || src.width; h = h || src.height;
    if (!w || !h) return { hit: false, score: 0 };
    const meds = spotColors(src, w, h), score = rawScore(meds);
    // blank: every spot is near black, as when Windows can't see a full-screen game
    const blank = meds.reduce((t, c) => t + c[0] + c[1] + c[2], 0) / (SPOTS.length * 3) < 8;
    // full: every panel spot matches, so the panels have finished sliding and scrolling into place
    const hit = score >= 6, plain = panelScore(meds) === PANEL;
    if (hit && plain || blank) return { hit, full: plain, score, blank };
    const f = fitColors(meds), now = Date.now();
    if (!f || f.score < 7 && f.panel < PANEL || !shifted(f) || !hasPanels(src, w, h, f)) { held.fix = null; return { hit, full: false, score, blank } }
    if (!held.fix || !sameFix(held.fix, f) || now - held.at > 2500) { held.fix = f; held.since = now }
    held.at = now;
    const steady = now - held.since >= STEADY;
    return { hit: hit || steady, full: steady && f.panel === PANEL, score: f.score, blank, fixed: true, fix: f };
  }

  // The colour change to undo before reading a picture, or null when it looks as usual.
  const fixes = new WeakMap();
  function colorFix(img) {
    if (fixes.has(img)) return fixes.get(img);
    const w = img.width, h = img.height;
    let f = null;
    if (w && h) {
      const meds = spotColors(img, w, h);
      const raw = rawScore(meds);
      if (raw < 6 || panelScore(meds) < PANEL) { const b = fitColors(meds); if (b && b.score >= Math.max(6, raw) && (raw < 6 || b.panel === PANEL) && shifted(b)) f = { g: b.g, s: b.s, o: b.o } }
    }
    fixes.set(img, f);
    return f;
  }

  // Undo that change in pixels already taken from img.
  function correct(img, data) { const f = colorFix(img); if (f) applyFix(f, data); return data }
  // The change for a results screen even when it's too small to get in the way of reading it.
  function screenTone(img) {
    const f = colorFix(img); if (f) return f;
    const b = fitColors(spotColors(img, img.width, img.height));
    return b && b.panel === PANEL && shifted(b) ? { g: b.g, s: b.s, o: b.o } : NONE;
  }

  /* ---------- character select screen and lobby card ----------
     For "Who are you playing?": the character select screen shows a panel with
     the role, battle style and name of the character you're looking at, and
     the lobby shows your player card with your battle style. Both measured at
     1920x1080 like the results screen. */
  const CHAR = {
    label: [1330, 1490, 852, 882],        // "Battle Style" pill: white text on grey
    roleBar: [1040, 1075, 846, 880],      // its colour is the role
    style: [1500, 1888, 840, 885],
    name: [950, 1700, 888, 975],
    okBtn: [1700, 1780, 1020, 1040],      // grey when the character shown is the one you already have
    // (1.5.2) the button left of OK (Menu, or Skill Details on a character you don't own): grey together
    // with OK while the screen opens on your current character, white on a locked character
    menuBtn: [1290, 1560, 1010, 1016]
  };
  // Your player card in the lobby is the one with the white "Change Character" button. Solo,
  // duos and team lobbies put it in different places, but the card is laid out the same around
  // its button, so find the button and read the card from there.
  const LOBBY = [450, 1550, 560, 960];   // where the button can be
  const CARD = {                         // around the button's centre
    label: [-53, 55, -266, -248],        // the card's small "Battle Style" label
    color: [-157, -129, -184, -148],     // the role icon: its colour is the role
    style: [-161, 43, -236, -188]
  };
  let scratch = null;
  // Pixels of one box, at the game's own size up to 1080p (scaling a small game up
  // blurs thin white text below the brightness we count).
  function box(src, A, b, k) {
    k = k || Math.min(1, A.s);
    const [x0, x1, y0, y1] = b, w = Math.max(1, Math.round((x1 - x0) * k)), h = Math.max(1, Math.round((y1 - y0) * k));
    if (!scratch) scratch = document.createElement('canvas');
    if (scratch.width < w) scratch.width = w; if (scratch.height < h) scratch.height = h;
    const x = scratch.getContext('2d', { willReadFrequently: true });
    x.drawImage(src, A.ox + x0 * A.s, A.oy + y0 * A.s, (x1 - x0) * A.s, (y1 - y0) * A.s, 0, 0, w, h);
    return x.getImageData(0, 0, w, h).data;
  }
  function stats(d, th = 170) {
    const ch = [[], [], []]; let white = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      ch[0].push(d[i]); ch[1].push(d[i + 1]); ch[2].push(d[i + 2]); n++;
      if (Math.min(d[i], d[i + 1], d[i + 2]) > th) white++;
    }
    return { med: ch.map(a => { a.sort((p, q) => p - q); return a[a.length >> 1] }), white: white / Math.max(1, n) };
  }
  // Role from a bar's colour: Assault yellow, Strike red, Technical purple, Rapid teal, Support green.
  function roleOf([r, g, b]) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx - mn < 40) return null;
    let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4;
    h = (h * 60 + 360) % 360;
    return h < 20 || h >= 335 ? 'S' : h < 75 ? 'A' : h < 140 ? 'P' : h < 205 ? 'R' : h >= 255 ? 'T' : null;
  }
  // A tiny greyscale thumbnail, to notice when the panel shows someone new.
  function sig(src, A, b) {
    const d = box(src, A, b, 0.06), out = [];
    for (let i = 0; i < d.length; i += 4) out.push((d[i] + d[i + 1] + d[i + 2]) / 3 | 0);
    return out;
  }
  const sigDiff = (a, b) => !a || !b || a.length !== b.length ? 999 : a.reduce((t, v, i) => t + Math.abs(v - b[i]), 0) / a.length;

  // Returns a function giving a CARD box on screen, or null when there's no card.
  function findCard(src, A) {
    // half size is plenty at 1080p and up; smaller games are read at their own size (shrinking
    // them further blurs the button's text into its white)
    const k = A.s < 0.75 ? A.s : 0.5, [x0, x1, y0, y1] = LOBBY, d = box(src, A, LOBBY, k);
    const w = Math.max(1, Math.round((x1 - x0) * k)), h = Math.max(1, Math.round((y1 - y0) * k));
    // The button is white, or plain grey while your team is readied up and searching for a lobby.
    // Look for the white one first, then the grey one.
    const white = new Uint8Array(w * h);
    for (const grey of [false, true]) {
    for (let i = 0; i < w * h; i++) {
      const R = d[i * 4], G = d[i * 4 + 1], B = d[i * 4 + 2];
      white[i] = grey ? (Math.max(R, G, B) - Math.min(R, G, B) < 14 && R >= 105 && R <= 150 ? 1 : 0) : (Math.min(R, G, B) > 200 ? 1 : 0);
    }
    const frac = (xa, xb, ya, yb) => {
      xa = Math.max(0, xa); xb = Math.min(w, xb); ya = Math.max(0, ya); yb = Math.min(h, yb);
      let n = 0, t = 0; for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) { n += white[y * w + x]; t++ }
      return t ? n / t : 0;
    };
    const r = v => Math.round(v * k), tried = [];
    // The button's top edge: a white run about 240 wide, white below it apart from its dark
    // text, and nothing white just above, below or beside it (unlike a results screen's rows).
    for (let y = r(8); y < h - r(46); y++) {
      for (let x = 0; x < w;) {
        if (!white[y * w + x]) { x++; continue }
        const s0 = x; while (x < w && white[y * w + x]) x++;
        const len = (x - s0) / k; if (len < 215 || len > 275) continue;
        const c = (s0 + x) >> 1, inside = frac(c - r(110), c + r(110), y, y + r(30));
        if (inside < 0.5 || inside > 0.72 || frac(c - r(110), c + r(110), y - r(8), y - r(3)) >= 0.3 ||
            frac(c - r(110), c + r(110), y + r(40), y + r(46)) >= 0.15 ||
            frac(c - r(160), c - r(130), y, y + r(30)) >= 0.15 || frac(c + r(130), c + r(160), y, y + r(30)) >= 0.15) continue;
        const cx = x0 + c / k, cy = y0 + y / k + 18.5;
        if (tried.some(p => Math.abs(p[0] - cx) < 20 && Math.abs(p[1] - cy) < 40)) continue;
        tried.push([cx, cy]);
        // and the card's small "Battle Style" label above it (a gentler brightness cutoff, as
        // it's tiny and soft on a 720p screen)
        const at = b => [cx + b[0], cx + b[1], cy + b[2], cy + b[3]];
        const l = stats(box(src, A, at(CARD.label)), 140).white;
        if (l >= 0.02 && l <= 0.25) return at;
      }
    }
    }
    return null;
  }

  // { kind: 'select' | 'lobby', role, sig } or null.
  function charScreen(src, w, h) {
    w = w || src.width; h = h || src.height;
    if (!w || !h) return null;
    const A = area(w, h);
    const lab = stats(box(src, A, CHAR.label)).white;
    if (lab >= 0.06 && lab <= 0.24) {
      const role = roleOf(stats(box(src, A, CHAR.roleBar)).med);
      if (role) {
        const grey = c => Math.max(...c) < 185 && Math.max(...c) - Math.min(...c) < 30;
        const okG = grey(stats(box(src, A, CHAR.okBtn)).med), menuG = grey(stats(box(src, A, CHAR.menuBtn)).med);
        // A locked character (not owned) has a grey OK too, but a white Skill Details button next to it.
        const okGrey = okG && menuG, locked = okG && !menuG;
        return { kind: 'select', role, okGrey, locked, sig: [...sig(src, A, CHAR.name), ...sig(src, A, CHAR.style)] };
      }
    }
    const at = findCard(src, A);
    if (at) return { kind: 'lobby', role: roleOf(stats(box(src, A, at(CARD.color))).med), sig: sig(src, A, at(CARD.style)), style: at(CARD.style) };
    return null;
  }

  // Black-on-white strips to read. White text only for the name (it sits on character art);
  // for the rest, whichever of light or dark is rarer is the text (dark on yellow, white on purple).
  function charStrip(src, A, b, whiteOnly, cutArt) {
    const [x0, x1, y0, y1] = b, k = 2, w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(src, A.ox + x0 * A.s, A.oy + y0 * A.s, (x1 - x0) * A.s, (y1 - y0) * A.s, 0, 0, w, h);
    const id = x.getImageData(0, 0, w, h), d = id.data, n = d.length / 4, g = new Uint8Array(n);
    for (let i = 0; i < n; i++) g[i] = whiteOnly ? Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) : (d[i * 4] * 299 + d[i * 4 + 1] * 587 + d[i * 4 + 2] * 114) / 1000;
    let t = 190, light = true;
    if (!whiteOnly) {   // Otsu's threshold
      const hist = new Array(256).fill(0); for (const v of g) hist[v]++;
      let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
      let wb = 0, sb = 0, best = -1;
      for (let i = 0; i < 256; i++) {
        wb += hist[i]; if (!wb) continue; const wf = n - wb; if (!wf) break;
        sb += i * hist[i]; const mb = sb / wb, mf = (sum - sb) / wf, v = wb * wf * (mb - mf) * (mb - mf);
        if (v > best) { best = v; t = i }
      }
      let hi = 0; for (const v of g) if (v > t) hi++;
      light = hi < n / 2;
    }
    for (let i = 0; i < n; i++) { const txt = light ? g[i] > t : g[i] <= t; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = txt ? 0 : 255; d[i * 4 + 3] = 255 }
    if (cutArt) { const cut = artStart(d, w, h, k); if (cut) for (let y = 0; y < h; y++) d.fill(255, (y * w + cut) * 4, (y + 1) * w * 4) }
    x.putImageData(id, 0, 0);
    return c;
  }
  // The name starts at the left of its bar and character art can poke in from the right
  // (Nejire's turns "Nejire Hado" into gibberish). Returns the column where the first gap
  // wider than any space between words starts, or 0 if there isn't one.
  function artStart(d, w, h, k) {
    const y0 = Math.round(h * 0.2), gapMin = 50 * k, minName = 60 * k;
    let start = -1, run = 0;
    for (let cx = 0; cx < w; cx++) {
      let ink = 0;
      for (let y = y0; y < h && ink < 2; y++) if (d[(y * w + cx) * 4] === 0) ink++;
      if (ink < 2) { if (start >= 0) run++; continue }
      if (start < 0) start = cx;
      else if (run >= gapMin && cx - run - start >= minName) return cx - run + (run >> 2);
      run = 0;
    }
    return 0;
  }
  // PNGs to read: select -> [style, name], lobby -> [style]
  async function charPngs(src, kind, sc) {
    const A = area(src.width, src.height);
    const style = kind === 'lobby' ? sc?.style || findCard(src, A)?.(CARD.style) : null;
    if (kind === 'lobby' && !style) return [null];
    const parts = kind === 'select' ? [charStrip(src, A, CHAR.style), charStrip(src, A, CHAR.name, true, true)] : [charStrip(src, A, style)];
    return Promise.all(parts.map(c => toPng(stack([c]))));
  }

  const squash = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
  // Closest fit of `want` anywhere in `text`, as a share of want's length.
  function within(want, text) {
    let d = Infinity;
    for (let i = 0; i <= Math.max(0, text.length - want.length + 1); i++)
      for (const dl of [-1, 0, 1]) d = Math.min(d, lev(text.slice(i, i + want.length + dl), want));
    return d / Math.max(1, want.length);
  }
  // roster: [{ id, name, alt, role, game }] (game: the in-game spelling when it differs).
  // Returns the roster id whose name starts the OCR text and whose battle style
  // and role match, preferring the most specific name ("Izuku Midoriya OFA" over "Izuku Midoriya").
  function matchChar(roster, nameText, styleText, role) {
    const n = squash(nameText), st = squash(styleText);
    if (st.length < 3) return null;
    let best = null;
    for (const c of roster) {
      if (role && c.role && c.role !== role) continue;
      const want = squash(c.alt) || 'original', ds = within(want, st);
      if (ds > 0.34) continue;
      for (const nm of [c.name, c.game]) {
        const k = squash(nm); if (k.length < 3 || n.length < 3) continue;
        let d = Infinity;
        // the name starts the bar, but character art can add a few stray letters before it
        for (let off = 0; off <= Math.min(12, Math.max(0, n.length - k.length + 1)); off++) for (const dl of [-1, 0, 1]) d = Math.min(d, lev(n.slice(off, off + k.length + dl), k));
        if (d > Math.max(1, Math.round(k.length * 0.25))) continue;
        const score = k.length - d * 3 - ds * want.length * 2;
        if (!best || score > best.score) best = { id: c.id, score };
      }
    }
    if (best) return best.id;
    // Name unreadable: a battle style only one character in this role has ("Fairy") is enough.
    const hits = roster.filter(c => (!role || !c.role || c.role === role) && squash(c.alt).length >= 4 &&
      st.length <= squash(c.alt).length * 1.5 + 4 && within(squash(c.alt), st) <= 0.2);
    return hits.length === 1 ? hits[0].id : null;
  }
  // Does the lobby card's battle style (often cut off, sometimes scrolling) fit this one?
  function lobbyFits(text, alt) {
    const t = squash(text), want = squash(alt) || 'original';
    if (t.length < 4) return null;     // couldn't read it
    return within(t.slice(0, want.length), want) <= 0.3 || within(want, t) <= 0.3;
  }

  /* ---------- the "Equipped" box (builds, 1.5.0) ----------
     The lobby's character select screen shows the two special tunings the character you're looking
     at has equipped. Each card has the name in white (long names scroll sideways, so a look may
     only catch a piece of it), "Lv. N", and an icon that swaps every second or so between the
     character the tuning comes from and the tuning's own icon (it shrinks and grows as it swaps).
     An empty slot says "Special Tuning Skill / Unlock by setting the 5 Left Slots." */
  const EQ = {
    pill: [1418, 1470, 656, 692],      // the dark "Equipped" label, left of its text
    pillText: [1480, 1600, 662, 688],  // "Equipped" in white
    name: [[1170, 1452, 707, 745], [1555, 1838, 707, 745]],
    icon: [[1492, 738], [1876, 738]]   // centre of each card's icon; the icon is about 60 across
  };
  function equipped(src, w, h) {
    w = w || src.width; h = h || src.height;
    if (!w || !h) return false;
    const A = area(w, h), bg = stats(box(src, A, EQ.pill)).med, txt = stats(box(src, A, EQ.pillText), 190).white;
    return Math.max(...bg) < 95 && txt >= 0.08 && txt <= 0.5;
  }
  // The two names as black-on-white strips to read.
  async function eqPngs(src) {
    const A = area(src.width, src.height);
    return Promise.all(EQ.name.map(b => toPng(stack([charStrip(src, A, b, true)]))));
  }
  // Icons are compared as tiny pictures (IN x IN), evened out for brightness and contrast per colour
  // (the game dims an icon while it swaps), inside a circle so the octagon's corners don't count.
  // The shrinking is done here rather than by the browser, so the game's icons and the reference
  // icons are shrunk exactly the same way, and the screen is only read once per card.
  const IN = 24, IR = 36, IDX = [];
  for (let y = 0; y < IN; y++) for (let x = 0; x < IN; x++) if ((x - (IN - 1) / 2) ** 2 + (y - (IN - 1) / 2) ** 2 <= (IN * 0.44) ** 2) IDX.push(y * IN + x);
  let icv = null;
  function pixels(img, sx, sy, sw, sh, w, h) {
    if (!icv) icv = document.createElement('canvas');
    if (icv.width !== w || icv.height !== h) { icv.width = w; icv.height = h }
    const x = icv.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    x.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    return { d: x.getImageData(0, 0, w, h).data, w, h };
  }
  // The square at (x0, y0), s across, of pixels p, as a tiny evened-out picture.
  function vecOf(p, x0, y0, s) {
    const n = IDX.length, v = new Float32Array(n * 3), k = s / IN, d = p.d, W = p.w, R = W * 4;
    for (let j = 0; j < n; j++) {
      const ox = IDX[j] % IN, oy = (IDX[j] - ox) / IN;
      let r = 0, g = 0, b = 0;
      for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) {   // 4 samples per tiny pixel, each between 4 real ones
        let x = x0 + (ox + (a + .5) / 2) * k - .5, y = y0 + (oy + (c + .5) / 2) * k - .5;
        x = Math.min(W - 1.001, Math.max(0, x)); y = Math.min(p.h - 1.001, Math.max(0, y));
        const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, i = (yi * W + xi) * 4;
        const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
        r += d[i] * w00 + d[i + 4] * w10 + d[i + R] * w01 + d[i + R + 4] * w11;
        g += d[i + 1] * w00 + d[i + 5] * w10 + d[i + R + 1] * w01 + d[i + R + 5] * w11;
        b += d[i + 2] * w00 + d[i + 6] * w10 + d[i + R + 2] * w01 + d[i + R + 6] * w11;
      }
      v[j * 3] = r / 4; v[j * 3 + 1] = g / 4; v[j * 3 + 2] = b / 4;
    }
    for (let c = 0; c < 3; c++) {
      let s1 = 0, s2 = 0; for (let j = 0; j < n; j++) { const q = v[j * 3 + c]; s1 += q; s2 += q * q }
      const m = s1 / n, sd = Math.sqrt(Math.max(0, s2 / n - m * m)) + 8;
      for (let j = 0; j < n; j++) v[j * 3 + c] = (v[j * 3 + c] - m) / sd;
    }
    return v;
  }
  function vecDist(a, b) { let t = 0; for (let i = 0; i < a.length; i++) t += Math.abs(a[i] - b[i]); return t / a.length }
  // The reference for one tuning icon (a 64 x 64 picture from specials.js): its octagon, the part
  // that matches the 60 x 60 square matchIcon cuts from the screen.
  const iconRef = img => vecOf(pixels(img, 0, 0, img.width, img.height, 64, 64), 4, 4, 56);
  // Four tunings share one drawing (a ring and a stopwatch) with a different picture in the ring:
  // both High-Speed Replenishments, Speedy Civilian Rescue and Divine Protection. Those are told
  // apart by that picture alone, at every brightness the game's setting can give it.
  const TIMERS = ['high-speed-hp-replenishment', 'high-speed-gp-replenishment', 'speedy-civilian-rescue', 'divine-protection'];
  const isTimer = id => TIMERS.includes(id), TN = 16, timers = new Map();
  const middle = (img, x0, y0, s) => {
    const d = pixels(img, x0 + s * .23, y0 + s * .34, s * .32, s * .32, TN, TN).d, v = new Uint8Array(TN * TN * 3);
    for (let i = 0; i < TN * TN; i++) for (let c = 0; c < 3; c++) v[i * 3 + c] = d[i * 4 + c];
    return v;
  };
  function addTimer(id, img) {
    if (!isTimer(id) || timers.has(id)) return;
    const v = middle(img, 0, 0, img.width);
    timers.set(id, [.35, .45, .55, .7, .85, 1, 1.2, 1.5, 1.8, 2.2, 2.7].map(g => Uint8Array.from(v, a => 255 * Math.pow(a / 255, g))));
  }
  // (x0, y0), s: where the whole icon sits in the picture. Returns the id, or null if it isn't clear.
  function whichTimer(img, x0, y0, s) {
    if (timers.size < TIMERS.length) return null;
    const best = {};
    for (const k of [.94, 1, 1.06]) for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) {
      const v = middle(img, x0 + s * ((1 - k) / 2 + dx * .014), y0 + s * ((1 - k) / 2 + dy * .014), s * k);
      for (const [id, refs] of timers) for (const r of refs) {
        let t = 0; for (let i = 0; i < v.length; i++) t += Math.abs(v[i] - r[i]);
        if (!(best[id] <= t)) best[id] = t;
      }
    }
    const [a, b] = Object.entries(best).sort((x, y) => x[1] - y[1]);
    if (a[1] >= 45 * TN * TN * 3 || a[1] >= b[1] * .95) return null;
    // When it's close, the colour has to agree as well: green for HP, blue for GP.
    if (a[1] < b[1] * .8) return a[0];
    const v = middle(img, x0, y0, s); let green = 0, blue = 0;
    for (let i = 0; i < v.length; i += 3) {
      const [r, g, b] = [v[i], v[i + 1], v[i + 2]], mx = Math.max(r, g, b), c = mx - Math.min(r, g, b);
      if (mx < 45 || c < mx * .35 || c < 25 || r === mx) continue;
      const h = g === mx ? 120 + 60 * (b - r) / c : 240 + 60 * (r - g) / c;
      if (h >= 70 && h <= 150) green++; else if (h >= 180 && h <= 225) blue++;
    }
    const hue = green >= 8 && green > blue * 3 ? TIMERS[0] : blue >= 8 && blue > green * 3 ? TIMERS[1] : null;
    return hue === a[0] ? hue : null;
  }
  // Closest icon to card `slot`'s: { id, d, d2 } (d2: the next closest), or null when it's showing
  // a character's face (nowhere near any icon). refs: [{ id, vec }]. It tries sizes and positions
  // around the icon's spot: being a pixel off makes a difference, and the icon shrinks as it swaps.
  function matchIcon(src, slot, refs) {
    if (!refs || !refs.length) return null;
    const A = area(src.width, src.height), [cx, cy] = EQ.icon[slot];
    const p = pixels(src, A.ox + (cx - IR) * A.s, A.oy + (cy - IR) * A.s, 2 * IR * A.s, 2 * IR * A.s, 2 * IR, 2 * IR);
    // One look where it sits when it isn't swapping: a face is far from every icon, and the right
    // icon is among the closest few, so only those get the closer search.
    const quick = vecOf(p, IR - 30, IR - 30, 60), near = refs.map(r => [r, vecDist(quick, r.vec)]).sort((a, b) => a[1] - b[1]);
    if (near[0][1] > 0.45) return null;
    const few = near.slice(0, 10).map(x => x[0]), best = new Map();
    for (let h = 23; h <= 31; h++) for (let dx = -2; dx <= 2; dx++) for (let dy = -3; dy <= 1; dy++) {
      const v = vecOf(p, IR + dx - h, IR + dy - h, 2 * h);
      for (const r of few) { const d = vecDist(v, r.vec); if (!(best.get(r.id)?.[0] <= d)) best.set(r.id, [d, dx, dy, h]) }
    }
    const s = [...best].map(([id, [d, ...at]]) => [id, d, at]).sort((a, b) => a[1] - b[1]);
    if (isTimer(s[0][0])) {
      const [dx, dy, h] = s[0][2], side = 2 * h / .875 * A.s, other = s.find(x => !isTimer(x[0]));
      const id = whichTimer(src, A.ox + (cx + dx) * A.s - side / 2, A.oy + (cy + dy) * A.s - side / 2, side);
      return { id: id || s[0][0], d: s[0][1], d2: id ? other ? other[1] : 9 : s[0][1] };
    }
    return { id: s[0][0], d: s[0][1], d2: s[1] ? s[1][1] : 9 };
  }
  // Which special tuning a card's text is. Long names scroll, so the text may be a piece of the
  // name ("lenishment"); a piece that fits two names (High-Speed GP and HP Replenishment) is no
  // answer. names: [{ id, name }]. Returns { id }, { none: true } for an empty slot, or null.
  function matchSpecial(names, text) {
    const t = squash(text);
    if (/specialtuning|unlockby|bysetting/.test(t)) return { none: true };
    if (t.length < 4) return null;
    let best = null, tie = false;
    for (const s of names) {
      const k = squash(s.name); if (k.length < 3) continue;
      const d = t.length >= k.length - 1 ? Math.round(within(k, t) * k.length) : Math.round(within(t, k) * t.length);
      if (d > Math.max(1, Math.round(Math.min(k.length, t.length) * 0.2))) continue;
      if (!best || d < best.d) { best = { id: s.id, d }; tie = false } else if (d === best.d) tie = true;
    }
    return best && !tie ? { id: best.id } : null;
  }

  const api = { ratingArea, colorFix, correct, screenTone, tooBig, LIMIT, fillZeros, prep, parse, modeOf, titleLooks, rowLooks, readScore, ratingAssists, verifyScores, damageLooks, rowPng, recheckDamage, confirmRow, damageLine, area, REF, isResults,
    charScreen, charPngs, matchChar, lobbyFits, roleOf, sigDiff, CHAR, EQ, equipped, eqPngs, iconRef, matchIcon, matchSpecial, addTimer, whichTimer, isTimer };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MHURReader = api;
})(typeof window !== 'undefined' ? window : globalThis);
