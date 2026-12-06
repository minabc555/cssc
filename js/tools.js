/* 五七查 - 站内工具实现（纯前端） */
(function(){
  var data = window.SITE_DATA || [];
  var body = document.getElementById('toolBody');
  var titleEl = document.getElementById('toolTitle');
  var descEl = document.getElementById('toolDesc');
  var iconEl = document.getElementById('toolIcon');
  var sidebar = document.getElementById('toolSidebar');
  var toolSearch = document.getElementById('toolSearch');

  // 工具 id = 子域名前缀
  function toolId(t){ var m=(t.url||'').match(/https:\/\/([^.]+)\./); return m?m[1]:t.name; }
  var allTools = [];
  data.forEach(function(cat){ cat.tools.forEach(function(t){ t._id=toolId(t); t._cat=cat.name; t._color=cat.color; t._icon=cat.icon; allTools.push(t); }); });
  var byId = {}; allTools.forEach(function(t){ byId[t._id]=t; });

  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function $(sel,root){return (root||document).querySelector(sel);}

  // ============ 工具实现集合 ============
  var impl = {};

  // 1. HTML/CSS/JS 在线运行
  impl.htmlcssjs = function(){
    body.innerHTML =
      '<div class="tip">三个编辑器分别写 HTML / CSS / JS，点"运行"在下方预览。JS 可调用 <code>console.log</code>，输出会显示在控制台区。</div>'+
      '<div class="field"><label class="field-label">HTML</label><textarea class="tv" id="c_html" style="min-height:110px">&lt;h1&gt;Hello 五七查&lt;/h1&gt;&lt;button onclick="alert(1)"&gt;点我&lt;/button&gt;</textarea></div>'+
      '<div class="row"><div class="field"><label class="field-label">CSS</label><textarea class="tv" id="c_css" style="min-height:90px">h1{color:#4f46e5}</textarea></div>'+
      '<div class="field"><label class="field-label">JS</label><textarea class="tv" id="c_js" style="min-height:90px">console.log("运行成功");</textarea></div></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">▶ 运行</button><button class="btn ghost" id="clearLog">清空控制台</button></div>'+
      '<div class="result-label">控制台输出</div><div class="result-box" id="logBox" style="min-height:40px">&nbsp;</div>'+
      '<iframe class="preview" id="previewFrame" sandbox="allow-scripts"></iframe>';
    $('#runBtn').onclick=function(){
      var html=$('#c_html').value, css=$('#c_css').value, js=$('#c_js').value;
      var log=$('#logBox'); log.textContent='';
      var doc='<!DOCTYPE html><html><head><meta charset="utf-8"><style>'+css+'</style></head><body>'+html+
        '<script>(function(){var old=console.log;console.log=function(){var a=[].slice.call(arguments).join(" ");parent.postMessage({t:"wql-log",v:a},"*");old.apply(console,arguments)};try{'+js+'}catch(e){parent.postMessage({t:"wql-log",v:"ERROR: "+e.message},"*")}})();<\/script></body></html>';
      var f=$('#previewFrame'); f.srcdoc=doc;
    };
    window.addEventListener('message',function(e){ if(e.data&&e.data.t==='wql-log'){ var l=$('#logBox'); if(l) l.textContent+=e.data.v+'\n'; }});
    $('#clearLog').onclick=function(){ $('#logBox').textContent=''; };
    $('#runBtn').click();
  };

  // 2. 随机数生成器
  impl.suijishu = function(){
    body.innerHTML =
      '<div class="row"><div class="field"><label class="field-label">最小值</label><input class="tv" id="r_min" type="number" value="1"></div>'+
      '<div class="field"><label class="field-label">最大值</label><input class="tv" id="r_max" type="number" value="100"></div>'+
      '<div class="field"><label class="field-label">生成个数</label><input class="tv" id="r_num" type="number" value="10"></div></div>'+
      '<div class="checks"><label><input type="checkbox" id="r_unique"> 不重复</label><label><input type="checkbox" id="r_sort" checked> 升序排列</label></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">生成随机数</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label">结果</div><div class="result-box" id="out">点击"生成随机数"开始</div>';
    $('#runBtn').onclick=function(){
      var min=parseInt($('#r_min').value)||0, max=parseInt($('#r_max').value)||100, n=parseInt($('#r_num').value)||10;
      if(max<min){var t=min;min=max;max=t;} n=Math.min(n,500);
      var arr=[], unique=$('#r_unique').checked, guard=0;
      while(arr.length<n && guard++<100000){ var v=Math.floor(Math.random()*(max-min+1))+min; if(unique&&arr.indexOf(v)>-1) continue; arr.push(v); }
      if($('#r_sort').checked) arr.sort(function(a,b){return a-b;});
      $('#out').textContent=arr.join(', ') + (unique&&arr.length<n?'\n（范围内不重复数字不足，实际生成 '+arr.length+' 个）':'');
    };
    $('#copyBtn').onclick=function(){ copy($('#out').textContent,this); };
    $('#runBtn').click();
  };

  // 3. 字符串转数组
  impl.stringarray = function(){
    body.innerHTML =
      '<div class="field"><label class="field-label">输入字符串</label><textarea class="tv" id="s_in" placeholder="a,b,c,d">苹果,香蕉,橘子,葡萄</textarea></div>'+
      '<div class="field"><label class="field-label">分隔符 <span class="field-hint">支持 \n 换行、\t 制表符、逗号等</span></label><input class="tv" id="s_sep" value=","></div>'+
      '<div class="checks"><label><input type="checkbox" id="s_trim" checked> 去除首尾空格</label><label><input type="checkbox" id="s_empty"> 保留空项</label><label><input type="checkbox" id="s_quote" checked> 字符串加引号</label></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">转换为数组</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label">数组结果</div><div class="result-box" id="out"></div>';
    function run(){
      var sep=$('#s_sep').value.replace(/\\n/g,'\n').replace(/\\t/g,'\t');
      var items=$('#s_in').value.split(sep);
      if($('#s_trim').checked) items=items.map(function(x){return x.trim();});
      if(!$('#s_empty').checked) items=items.filter(function(x){return x!=='';});
      var q=$('#s_quote').checked?'"':'';
      var arr=items.map(function(x){return q+x+q;});
      $('#out').textContent='[\n  '+arr.join(',\n  ')+'\n]  // 共 '+arr.length+' 项';
    }
    $('#runBtn').onclick=run; $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    run();
  };

  // 4. 密码生成器
  impl.password = function(){
    body.innerHTML =
      '<div class="row"><div class="field"><label class="field-label">密码长度</label><input class="tv" id="p_len" type="number" value="16" min="4" max="128"></div>'+
      '<div class="field"><label class="field-label">生成数量</label><input class="tv" id="p_num" type="number" value="5" min="1" max="100"></div></div>'+
      '<div class="checks"><label><input type="checkbox" id="p_lower" checked> 小写 a-z</label><label><input type="checkbox" id="p_upper" checked> 大写 A-Z</label><label><input type="checkbox" id="p_digit" checked> 数字 0-9</label><label><input type="checkbox" id="p_sym" checked> 特殊符号</label></div>'+
      '<div class="checks"><label><input type="checkbox" id="p_noambig" checked> 排除易混淆字符(0/O/1/l)</label></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">生成密码</button><button class="btn ghost" id="copyBtn">复制全部</button></div>'+
      '<div class="result-label">生成的密码</div><div class="result-box" id="out"></div>';
    $('#runBtn').onclick=function(){
      var pool='';
      if($('#p_lower').checked) pool+='abcdefghijkmnopqrstuvwxyz';
      if($('#p_upper').checked) pool+='ABCDEFGHJKLMNPQRSTUVWXYZ';
      if($('#p_digit').checked) pool+=($('#p_noambig').checked?'23456789':'0123456789');
      if($('#p_sym').checked) pool+='!@#$%^&*()-_=+[]{}|,.;:';
      if(!pool){$('#out').textContent='请至少勾选一种字符类型';return;}
      var len=Math.min(parseInt($('#p_len').value)||16,128), num=Math.min(parseInt($('#p_num').value)||5,100), lines=[];
      for(var i=0;i<num;i++){var s='';for(var j=0;j<len;j++) s+=pool[Math.floor(Math.random()*pool.length)];lines.push((i+1)+'. '+s);}
      $('#out').textContent=lines.join('\n');
    };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#runBtn').click();
  };

  // 5. Unix 时间戳转换
  impl.unix = function(){
    body.innerHTML =
      '<div class="tip">Unix 时间戳是从 1970-01-01 00:00:00 UTC 起经过的秒数（或毫秒数）。</div>'+
      '<div class="row"><div class="field"><label class="field-label">当前时间戳（秒）</label><input class="tv" id="u_now_s" readonly></div>'+
      '<div class="field"><label class="field-label">当前时间戳（毫秒）</label><input class="tv" id="u_now_ms" readonly></div></div>'+
      '<div class="field"><label class="field-label">当前时间</label><input class="tv" id="u_now_t" readonly></div>'+
      '<div class="field"><label class="field-label">时间戳 → 时间</label><input class="tv" id="u_in" placeholder="输入秒或毫秒时间戳"></div>'+
      '<div class="btn-row"><button class="btn" id="toDateBtn">转换为时间</button></div>'+
      '<div class="result-box" id="u_out1" style="margin-bottom:18px"></div>'+
      '<div class="field"><label class="field-label">时间 → 时间戳</label><input class="tv" id="u_date" type="datetime-local"></div>'+
      '<div class="btn-row"><button class="btn" id="toTsBtn">转换为时间戳</button></div>'+
      '<div class="result-box" id="u_out2"></div>';
    function tick(){ var d=new Date(); $('#u_now_s').value=Math.floor(d.getTime()/1000); $('#u_now_ms').value=d.getTime(); $('#u_now_t').value=d.toLocaleString('zh-CN'); }
    tick(); setInterval(tick,1000);
    $('#toDateBtn').onclick=function(){
      var v=($('#u_in').value||'').trim(); if(!v){$('#u_out1').textContent='请输入时间戳';return;}
      var n=Number(v); if(String(v).length>10) n=Number(v); else n=n*1000;
      var d=new Date(n); if(isNaN(d.getTime())){$('#u_out1').textContent='无效的时间戳';return;}
      $('#u_out1').textContent='本地时间：'+d.toLocaleString('zh-CN')+'\nUTC 时间：'+d.toISOString()+'\n星期：'+'日一二三四五六'[d.getDay()];
    };
    $('#toTsBtn').onclick=function(){
      var v=$('#u_date').value; if(!v){$('#u_out2').textContent='请选择时间';return;}
      var t=new Date(v).getTime();
      $('#u_out2').textContent='秒级时间戳：'+Math.floor(t/1000)+'\n毫秒时间戳：'+t;
    };
    $('#u_date').value=new Date().toISOString().slice(0,16);
  };

  // 6. JS & HTML 格式化/压缩
  impl.jshtml = function(){
    body.innerHTML =
      '<div class="field"><label class="field-label">输入代码（JS 或 HTML）</label><textarea class="tv" id="f_in" style="min-height:200px" placeholder="粘贴需要格式化或压缩的代码"></textarea></div>'+
      '<div class="btn-row"><button class="btn" id="fmtBtn">格式化</button><button class="btn ghost" id="minBtn">压缩</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label">结果</div><div class="result-box" id="out"></div>';
    function fmt(code){
      if(/<[a-z][\s\S]*>/i.test(code)){
        return code.replace(/>\s*</g,'>\n<').split('\n').map(function(l,i){
          var indent=(l.match(/^<\//)?1:0); return '  '.repeat(Math.max(0,indent))+l.trim();
        }).join('\n');
      }
      var out='',ind=0;
      code.replace(/\s*([{};])\s*/g,function(m,c){ if(c==='{'){ind++;out+=' {\n'+'  '.repeat(ind);} else if(c==='}'){ind=Math.max(0,ind-1);out+='\n'+'  '.repeat(ind)+'}\n'+'  '.repeat(ind);} else {out+=';\n'+'  '.repeat(ind);} return '';});
      return out.trim();
    }
    function min(code){ return code.replace(/\/\/[^\n]*/g,'').replace(/\/\*[\s\S]*?\*\//g,'').replace(/>\s+</g,'><').replace(/\s+/g,' ').trim(); }
    $('#fmtBtn').onclick=function(){ $('#out').textContent=fmt($('#f_in').value); };
    $('#minBtn').onclick=function(){ $('#out').textContent=min($('#f_in').value); };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
  };

  // 7. CSS 格式化/压缩
  impl.css = function(){
    body.innerHTML =
      '<div class="field"><label class="field-label">输入 CSS</label><textarea class="tv" id="f_in" style="min-height:200px" placeholder=".box{color:red;background:#fff}">.box{color:#4f46e5;background:#f7f8fc;padding:10px;margin:5px}</textarea></div>'+
      '<div class="btn-row"><button class="btn" id="fmtBtn">格式化</button><button class="btn ghost" id="minBtn">压缩</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label">结果</div><div class="result-box" id="out"></div>';
    function fmt(css){
      return css.replace(/\s*\{\s*/g,' {\n  ').replace(/\s*;\s*/g,';\n  ').replace(/\s*\}\s*/g,'\n}\n').replace(/^\s+|\s+$/g,'').replace(/\n\s*\n/g,'\n');
    }
    function min(css){ return css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s*([{}:;,])\s*/g,'$1').replace(/\s+/g,' ').trim(); }
    $('#fmtBtn').onclick=function(){ $('#out').textContent=fmt($('#f_in').value); };
    $('#minBtn').onclick=function(){ $('#out').textContent=min($('#f_in').value); };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#fmtBtn').click();
  };

  // 8. 文本去重
  impl.wenbenquchong = function(){
    body.innerHTML =
      '<div class="checks"><label><input type="checkbox" id="d_case"> 区分大小写</label><label><input type="checkbox" id="d_trim" checked> 忽略首尾空格</label><label><input type="checkbox" id="d_empty"> 保留空行</label></div>'+
      '<div class="field"><label class="field-label">原始文本（按行）</label><textarea class="tv" id="d_in" style="min-height:180px" placeholder="每行一项">苹果\n香蕉\n苹果\n橘子\n香蕉</textarea></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">去重</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label" id="rlabel">结果</div><div class="result-box" id="out"></div>';
    $('#runBtn').onclick=function(){
      var lines=$('#d_in').value.split('\n'), seen={}, res=[], trimmed=$('#d_trim').checked, cs=$('#d_case').checked;
      lines.forEach(function(l){
        if(!$('#d_empty').checked && l.trim()==='') return;
        var k=trimmed?l.trim():l; if(!cs) k=k.toLowerCase();
        if(!seen[k]){seen[k]=1;res.push(trimmed?l.trim():l);}
      });
      $('#out').textContent=res.join('\n');
      $('#rlabel').textContent='结果（'+lines.length+' 行 → '+res.length+' 行，去除 '+(lines.length-res.length)+' 行）';
    };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#runBtn').click();
  };

  // 9. 文本倒序
  impl.wenbendaoxu = function(){
    body.innerHTML =
      '<div class="field"><label class="field-label">输入文本</label><textarea class="tv" id="d_in" style="min-height:160px">abcdef\n12345\n五七查工具</textarea></div>'+
      '<div class="checks"><label><input type="radio" name="dm" value="char" checked> 字符倒序</label><label><input type="radio" name="dm" value="line"> 行倒序</label><label><input type="radio" name="dm" value="word"> 单词倒序</label></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">倒序</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label">结果</div><div class="result-box" id="out"></div>';
    $('#runBtn').onclick=function(){
      var v=$('#d_in').value, m=$('input[name=dm]:checked').value, r='';
      if(m==='char') r=v.split('').reverse().join('');
      else if(m==='line') r=v.split('\n').reverse().join('\n');
      else r=v.split(/\s+/).reverse().join(' ');
      $('#out').textContent=r;
    };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#runBtn').click();
  };

  // 10. Base64 编码解码
  impl.base64 = function(){
    body.innerHTML =
      '<div class="field"><label class="field-label">输入文本</label><textarea class="tv" id="b_in" style="min-height:160px" placeholder="输入要编码或解码的内容">Hello 五七查</textarea></div>'+
      '<div class="btn-row"><button class="btn" id="encBtn">编码 → Base64</button><button class="btn ghost" id="decBtn">← 解码</button><button class="btn ghost" id="swapBtn">交换输入输出</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label">结果</div><div class="result-box" id="out"></div>'+
      '<div class="tip">支持中文：内部使用 UTF-8 编码转换，可正确处理 emoji 等字符。</div>';
    function enc(s){ return btoa(unescape(encodeURIComponent(s))); }
    function dec(s){ try{return decodeURIComponent(escape(atob(s.trim())));}catch(e){return '解码失败：不是有效的 Base64 字符串';} }
    $('#encBtn').onclick=function(){ $('#out').textContent=enc($('#b_in').value); };
    $('#decBtn').onclick=function(){ $('#out').textContent=dec($('#b_in').value); };
    $('#swapBtn').onclick=function(){ var o=$('#out').textContent; if(o){$('#b_in').value=o;} };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#encBtn').click();
  };

  // 11. 文本对比
  impl.wenbenduibi = function(){
    body.innerHTML =
      '<div class="row"><div class="field"><label class="field-label">原始文本 A</label><textarea class="tv" id="a" style="min-height:180px">第一行\n第二行\n第三行\n第四行</textarea></div>'+
      '<div class="field"><label class="field-label">修改文本 B</label><textarea class="tv" id="b" style="min-height:180px">第一行\n第二行改了\n第三行\n新增一行</textarea></div></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">对比差异</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label"><span class="diff-add">■ 新增</span>　<span class="diff-del">■ 删除</span>　相同行不标注</div>'+
      '<div class="result-box" id="out"></div>';
    $('#runBtn').onclick=function(){
      var A=$('#a').value.split('\n'), B=$('#b').value.split('\n'), n=A.length, m=B.length;
      var dp=[]; for(var i=0;i<=n;i++){dp[i]=[];for(var j=0;j<=m;j++)dp[i][j]=0;}
      for(i=n-1;i>=0;i--)for(j=m-1;j>=0;j--) dp[i][j]=(A[i]===B[j])?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
      var out=[],i=0,j=0;
      while(i<n&&j<m){
        if(A[i]===B[j]){out.push('  '+A[i]);i++;j++;}
        else if(dp[i+1][j]>=dp[i][j+1]){out.push('<span class="diff-line diff-del">- '+esc(A[i])+'</span>');i++;}
        else {out.push('<span class="diff-line diff-add">+ '+esc(B[j])+'</span>');j++;}
      }
      while(i<n){out.push('<span class="diff-line diff-del">- '+esc(A[i++])+'</span>');}
      while(j<m){out.push('<span class="diff-line diff-add">+ '+esc(B[j++])+'</span>');}
      $('#out').innerHTML=out.join('\n');
    };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#runBtn').click();
  };

  // 12. 网站缩略图（简化版：生成带网址信息的卡片预览）
  impl.wangzhansuoluetu = function(){
    body.innerHTML =
      '<div class="tip">纯静态页面无法直接对任意网址截图（浏览器安全限制）。本工具生成一张"网址信息卡片"，可直接下载为图片。</div>'+
      '<div class="field"><label class="field-label">网站地址</label><input class="tv" id="w_url" value="https://www.57cha.com" placeholder="https://example.com"></div>'+
      '<div class="row"><div class="field"><label class="field-label">标题文字</label><input class="tv" id="w_title" value="五七查 - 在线工具大全"></div>'+
      '<div class="field"><label class="field-label">副标题</label><input class="tv" id="w_sub" value="121 款在线工具，打开即用"></div></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">生成预览卡片</button><button class="btn ghost" id="dlBtn">下载 PNG</button></div>'+
      '<div style="margin-top:16px"><canvas id="card" width="800" height="420" style="max-width:100%;border:1px solid var(--border);border-radius:10px"></canvas></div>';
    function draw(){
      var c=$('#card'),x=c.getContext('2d');
      var g=x.createLinearGradient(0,0,800,420);g.addColorStop(0,'#eef2ff');g.addColorStop(1,'#f0f9ff');
      x.fillStyle=g;x.fillRect(0,0,800,420);
      x.fillStyle='#fff';roundRect(x,40,40,720,340,20);x.fill();
      x.fillStyle='#4f46e5';roundRect(x,40,40,720,60,20);x.fill();x.fillRect(40,80,720,20);
      x.fillStyle='#fff';x.font='600 20px sans-serif';x.fillText('◉  '+($('#w_url').value||''),70,78);
      x.fillStyle='#0f172a';x.font='700 34px sans-serif';x.fillText($('#w_title').value||'',70,170);
      x.fillStyle='#64748b';x.font='20px sans-serif';x.fillText($('#w_sub').value||'',70,215);
      x.strokeStyle='#e8ebf2';x.lineWidth=2;x.beginPath();x.moveTo(70,250);x.lineTo(730,250);x.stroke();
      x.fillStyle='#94a3b8';x.font='16px sans-serif';x.fillText('预览生成时间：'+new Date().toLocaleString('zh-CN'),70,300);
      window._card=c;
    }
    function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();}
    $('#runBtn').onclick=draw;
    $('#dlBtn').onclick=function(){ if(!window._card)draw(); var a=document.createElement('a');a.download='website-card.png';a.href=window._card.toDataURL('image/png');a.click(); };
    draw();
  };

  // 13. 文本筛选（正则提取 / 按条件过滤行）
  impl.wenbenshaixuan = function(){
    body.innerHTML =
      '<div class="checks"><label><input type="radio" name="sm" value="regex" checked> 正则提取</label><label><input type="radio" name="sm" value="filter"> 按条件过滤行</label></div>'+
      '<div class="field"><label class="field-label">输入文本</label><textarea class="tv" id="s_in" style="min-height:160px">手机号：13800138000\n邮箱：test@example.com\n网址：https://57cha.com\n电话：010-12345678</textarea></div>'+
      '<div class="row" id="regexRow"><div class="field"><label class="field-label">正则表达式</label><input class="tv" id="s_re" value="[\\w.-]+@[\\w.-]+\\.\\w+"></div>'+
      '<div class="field"><label class="field-label">匹配模式</label><select class="tv" id="s_flag"><option value="g">全局匹配</option><option value="gi">全局+忽略大小写</option><option value="">仅第一个</option></select></div></div>'+
      '<div class="row" id="filterRow" style="display:none"><div class="field"><label class="field-label">包含关键词</label><input class="tv" id="s_kw" placeholder="留空表示不限"></div>'+
      '<div class="field"><label class="field-label">排除关键词</label><input class="tv" id="s_ex" placeholder="留空表示不限"></div></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">开始筛选</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label">结果</div><div class="result-box" id="out"></div>';
    function toggleMode(){ var m=$('input[name=sm]:checked').value; $('#regexRow').style.display=m==='regex'?'flex':'none'; $('#filterRow').style.display=m==='filter'?'flex':'none'; }
    $('input[name=sm]').forEach?$('input[name=sm]').forEach(toggleMode):document.querySelectorAll('input[name=sm]').forEach(toggleMode);
    document.querySelectorAll('input[name=sm]').forEach(function(r){r.onchange=toggleMode;});
    $('#runBtn').onclick=function(){
      var v=$('#s_in').value;
      if($('input[name=sm]:checked').value==='regex'){
        try{ var re=new RegExp($('#s_re').value,$('#s_flag').value||undefined); var m=v.match(re); $('#out').textContent=m?m.join('\n'):'没有匹配项'; }
        catch(e){ $('#out').textContent='正则错误：'+e.message; }
      }else{
        var kw=$('#s_kw').value.trim(), ex=$('#s_ex').value.trim();
        var lines=v.split('\n').filter(function(l){ return (!kw||l.indexOf(kw)>-1)&&(!ex||l.indexOf(ex)<0); });
        $('#out').textContent=lines.join('\n')+'\n\n（匹配 '+lines.length+' 行）';
      }
    };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#runBtn').click();
  };

  // 14. MD5 加密（批量）
  impl.md5jiami = function(){
    body.innerHTML =
      '<div class="field"><label class="field-label">输入文本（每行一条，批量加密）</label><textarea class="tv" id="m_in" style="min-height:160px">123456\nadmin\n五七查</textarea></div>'+
      '<div class="checks"><label><input type="radio" name="ml" value="32" checked> 32 位</label><label><input type="radio" name="ml" value="16"> 16 位</label></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">加密</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label">MD5 结果</div><div class="result-box" id="out"></div>'+
      '<div class="tip">MD5 是哈希算法，不可逆向解密。本工具在浏览器本地计算，不上传任何数据。</div>';
    $('#runBtn').onclick=function(){
      var lines=$('#m_in').value.split('\n'), len=$('input[name=ml]:checked').value;
      $('#out').textContent=lines.map(function(l){ var h=md5(l); return l+'  →  '+(len==='16'?h.substring(8,24):h); }).join('\n');
    };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#runBtn').click();
  };

  // 15. 文本添加行号
  impl.addrow = function(){
    body.innerHTML =
      '<div class="row"><div class="field"><label class="field-label">起始编号</label><input class="tv" id="n_start" type="number" value="1"></div>'+
      '<div class="field"><label class="field-label">分隔符</label><input class="tv" id="n_sep" value=". "></div></div>'+
      '<div class="checks"><label><input type="checkbox" id="n_pad" checked> 补零对齐</label><label><input type="checkbox" id="n_skip"> 跳过空行</label></div>'+
      '<div class="field"><label class="field-label">输入文本</label><textarea class="tv" id="n_in" style="min-height:170px">第一行\n第二行\n第三行</textarea></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">添加行号</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label">结果</div><div class="result-box" id="out"></div>';
    $('#runBtn').onclick=function(){
      var lines=$('#n_in').value.split('\n'), start=parseInt($('#n_start').value)||0, sep=$('#n_sep').value;
      var width=String(start+lines.length-1).length, pad=$('#n_pad').checked, no=$('#n_skip').checked, n=start;
      $('#out').textContent=lines.map(function(l){
        if(no&&!l.trim()) return l;
        var num=pad?String(n).padStart(width,'0'):String(n); n++;
        return num+sep+l;
      }).join('\n');
    };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#runBtn').click();
  };

  // 16. 统计重复行数
  impl.chongfuhang = function(){
    body.innerHTML =
      '<div class="field"><label class="field-label">输入文本（每行一条）</label><textarea class="tv" id="c_in" style="min-height:170px">苹果\n香蕉\n苹果\n橘子\n香蕉\n苹果</textarea></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">统计</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label" id="rlabel">结果（按出现次数排序）</div><div class="result-box" id="out"></div>';
    $('#runBtn').onclick=function(){
      var lines=$('#c_in').value.split('\n'), map={}, total=0;
      lines.forEach(function(l){ var k=l.trim(); if(!k)return; map[k]=(map[k]||0)+1; total++; });
      var arr=Object.keys(map).map(function(k){return {k:k,n:map[k]};}).sort(function(a,b){return b.n-a.n;});
      $('#out').textContent=arr.map(function(x){return x.n+' 次\t'+x.k;}).join('\n')+'\n\n共 '+total+' 行，'+arr.length+' 种不同内容';
    };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#runBtn').click();
  };

  // 17. 文本随机打乱
  impl.wenbendaluan = function(){
    body.innerHTML =
      '<div class="checks"><label><input type="radio" name="sh" value="line" checked> 按行打乱</label><label><input type="radio" name="sh" value="char"> 按字符打乱</label><label><input type="radio" name="sh" value="word"> 按单词打乱</label></div>'+
      '<div class="field"><label class="field-label">输入文本</label><textarea class="tv" id="sh_in" style="min-height:170px">第一行\n第二行\n第三行\n第四行\n第五行</textarea></div>'+
      '<div class="btn-row"><button class="btn" id="runBtn">打乱</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label">结果</div><div class="result-box" id="out"></div>';
    function shuffle(a){ for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;} return a; }
    $('#runBtn').onclick=function(){
      var v=$('#sh_in').value,m=$('input[name=sh]:checked').value;
      if(m==='line')$('#out').textContent=shuffle(v.split('\n')).join('\n');
      else if(m==='char')$('#out').textContent=shuffle(v.split('')).join('');
      else $('#out').textContent=shuffle(v.split(/\s+/)).join(' ');
    };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#runBtn').click();
  };

  // 18. JSON 格式化
  impl.jsonformat = function(){
    body.innerHTML =
      '<div class="field"><label class="field-label">输入 JSON</label><textarea class="tv" id="j_in" style="min-height:180px">{"name":"五七查","tools":121,"categories":["编程","计算","生活"],"free":true}</textarea></div>'+
      '<div class="row"><div class="field"><label class="field-label">缩进</label><select class="tv" id="j_ind"><option value="2">2 空格</option><option value="4">4 空格</option><option value="\t">Tab</option></select></div>'+
      '<div class="field"><label class="field-label">操作</label><div class="btn-row" style="margin:0"><button class="btn" id="fmtBtn">格式化</button><button class="btn ghost" id="minBtn">压缩</button><button class="btn ghost" id="copyBtn">复制</button></div></div></div>'+
      '<div class="result-label">结果</div><div class="result-box" id="out"></div>';
    $('#fmtBtn').onclick=function(){
      try{ $('#out').textContent=JSON.stringify(JSON.parse($('#j_in').value),null,$('#j_ind').value); }
      catch(e){ $('#out').textContent='JSON 解析失败：'+e.message; }
    };
    $('#minBtn').onclick=function(){
      try{ $('#out').textContent=JSON.stringify(JSON.parse($('#j_in').value)); }
      catch(e){ $('#out').textContent='JSON 解析失败：'+e.message; }
    };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#fmtBtn').click();
  };

  // 19. Unicode 编码转换
  impl.unicode = function(){
    body.innerHTML =
      '<div class="field"><label class="field-label">输入文本</label><textarea class="tv" id="u_in" style="min-height:150px">五七查 hello 😀</textarea></div>'+
      '<div class="btn-row"><button class="btn" id="encBtn">编码为 Unicode</button><button class="btn ghost" id="decBtn">解码 Unicode</button><button class="btn ghost" id="copyBtn">复制结果</button></div>'+
      '<div class="result-label">结果</div><div class="result-box" id="out"></div>';
    $('#encBtn').onclick=function(){
      var s=$('#u_in').value,r='';
      for(var i=0;i<s.length;i++){
        var c=s.charCodeAt(i);
        if(c>0xFFFF){ var hi=Math.floor((c-0x10000)/0x400)+0xD800, lo=(c-0x10000)%0x400+0xDC00; r+='\\u'+hi.toString(16)+'\\u'+lo.toString(16); }
        else r+='\\u'+('0000'+c.toString(16)).slice(-4);
      }
      $('#out').textContent=r;
    };
    $('#decBtn').onclick=function(){
      var v=$('#u_in').value.trim(), out='';
      var re=/\\u([0-9a-fA-F]{4})/g, m, last=0;
      while((m=re.exec(v))!==null){
        out+=v.slice(last,m.index)+String.fromCharCode(parseInt(m[1],16));
        last=re.lastIndex;
      }
      out+=v.slice(last);
      $('#out').textContent=out;
    };
    $('#copyBtn').onclick=function(){copy($('#out').textContent,this);};
    $('#encBtn').click();
  };

  // 20. ICO 图标制作
  impl.ico = function(){
    body.innerHTML =
      '<div class="tip">上传一张图片（PNG/JPG），生成 16/32/48/64/128px 多尺寸 ICO 图标文件。</div>'+
      '<div class="field"><label class="field-label">选择图片</label><input class="tv" id="i_file" type="file" accept="image/*"></div>'+
      '<div class="field"><label class="field-label">图标尺寸 <span class="field-hint">按住 Ctrl 多选</span></label><select class="tv" id="i_sizes" multiple size="5"><option value="16" selected>16×16</option><option value="32" selected>32×32</option><option value="48" selected>48×48</option><option value="64" selected>64×64</option><option value="128" selected>128×128</option></select></div>'+
      '<div class="btn-row"><button class="btn" id="makeBtn">生成 ICO</button><button class="btn ghost" id="dlBtn" disabled>下载 ico.png 预览</button></div>'+
      '<div class="ico-preview" id="prev"></div>';
    var img=null;
    $('#i_file').onchange=function(e){
      var f=e.target.files[0]; if(!f)return;
      var r=new FileReader(); r.onload=function(){ img=new Image(); img.onload=function(){ drawPreviews(); }; img.src=r.result; }; r.readAsDataURL(f);
    };
    $('#i_sizes').onchange=drawPreviews;
    function selected(){ return [].slice.call($('#i_sizes').options).filter(function(o){return o.selected;}).map(function(o){return parseInt(o.value);}); }
    function drawPreviews(){
      if(!img)return; var p=$('#prev'); p.innerHTML='';
      selected().forEach(function(s){
        var c=document.createElement('canvas');c.width=c.height=s;var x=c.getContext('2d');x.drawImage(img,0,0,s,s);
        var wrap=document.createElement('div');wrap.style.textAlign='center';wrap.appendChild(c);
        var lb=document.createElement('div');lb.style.fontSize='11px';lb.style.color='#64748b';lb.textContent=s+'×'+s;wrap.appendChild(lb);p.appendChild(wrap);
      });
      $('#dlBtn').disabled=false;
    }
    $('#dlBtn').onclick=function(){
      if(!img)return; var s=selected()[selected().length-1]||32;
      var c=document.createElement('canvas');c.width=c.height=s;c.getContext('2d').drawImage(img,0,0,s,s);
      var a=document.createElement('a');a.download='icon-'+s+'.png';a.href=c.toDataURL('image/png');a.click();
    };
    $('#makeBtn').onclick=function(){
      if(!img){alert('请先选择图片');return;}
      drawPreviews(); $('#dlBtn').click();
      body.insertAdjacentHTML('beforeend','<div class="tip">已生成各尺寸预览，点击"下载"保存 PNG。真正的多尺寸 .ico 打包需本地工具，此处提供 PNG 版本。</div>');
    };
  };

  // MD5 实现（RFC 1321）
  function md5(input){
    function sa(x,y){var l=(x&0xffff)+(y&0xffff),m=(x>>16)+(y>>16)+(l>>16);return (m<<16)|(l&0xffff);}
    function rl(n,c){return (n<<c)|(n>>>(32-c));}
    function cmn(q,a,b,x,s,t){return sa(rl(sa(sa(a,q),sa(x,t)),s),b);}
    function ff(a,b,c,d,x,s,t){return cmn((b&c)|(~b&d),a,b,x,s,t);}
    function gg(a,b,c,d,x,s,t){return cmn((b&d)|(c&~d),a,b,x,s,t);}
    function hh(a,b,c,d,x,s,t){return cmn(b^c^d,a,b,x,s,t);}
    function ii(a,b,c,d,x,s,t){return cmn(c^(b|~d),a,b,x,s,t);}
    var s=unescape(encodeURIComponent(input)),x=[],i;
    for(i=0;i<s.length;i++)x[i>>2]|=s.charCodeAt(i)<<((i%4)*8);
    var len=s.length*8;x[len>>5]|=0x80<<(len%32);x[(((len+64)>>>9)<<4)+14]=len;
    var a=1732584193,b=-271733879,c=-1732584194,d=271733878,oa,ob,oc,od;
    for(i=0;i<x.length;i+=16){
      oa=a;ob=b;oc=c;od=d;
      a=ff(a,b,c,d,x[i],7,-680876936);d=ff(d,a,b,c,x[i+1],12,-389564586);c=ff(c,d,a,b,x[i+2],17,606105819);b=ff(b,c,d,a,x[i+3],22,-1044525330);
      a=ff(a,b,c,d,x[i+4],7,-176418897);d=ff(d,a,b,c,x[i+5],12,1200080426);c=ff(c,d,a,b,x[i+6],17,-1473231341);b=ff(b,c,d,a,x[i+7],22,-45705983);
      a=ff(a,b,c,d,x[i+8],7,1770035416);d=ff(d,a,b,c,x[i+9],12,-1958414417);c=ff(c,d,a,b,x[i+10],17,-42063);b=ff(b,c,d,a,x[i+11],22,-1990404162);
      a=ff(a,b,c,d,x[i+12],7,1804603682);d=ff(d,a,b,c,x[i+13],12,-40341101);c=ff(c,d,a,b,x[i+14],17,-1502002290);b=ff(b,c,d,a,x[i+15],22,1236535329);
      a=gg(a,b,c,d,x[i+1],5,-165796510);d=gg(d,a,b,c,x[i+6],9,-1069501632);c=gg(c,d,a,b,x[i+11],14,643717713);b=gg(b,c,d,a,x[i],20,-373897302);
      a=gg(a,b,c,d,x[i+5],5,-701558691);d=gg(d,a,b,c,x[i+10],9,38016083);c=gg(c,d,a,b,x[i+15],14,-660478335);b=gg(b,c,d,a,x[i+4],20,-405537848);
      a=gg(a,b,c,d,x[i+9],5,568446438);d=gg(d,a,b,c,x[i+14],9,-1019803690);c=gg(c,d,a,b,x[i+3],14,-187363961);b=gg(b,c,d,a,x[i+8],20,1163531501);
      a=gg(a,b,c,d,x[i+13],5,-1444681467);d=gg(d,a,b,c,x[i+2],9,-51403784);c=gg(c,d,a,b,x[i+7],14,1735328473);b=gg(b,c,d,a,x[i+12],20,-1926607734);
      a=hh(a,b,c,d,x[i+5],4,-378558);d=hh(d,a,b,c,x[i+8],11,-2022574463);c=hh(c,d,a,b,x[i+11],16,1839030562);b=hh(b,c,d,a,x[i+14],23,-35309556);
      a=hh(a,b,c,d,x[i+1],4,-1530992060);d=hh(d,a,b,c,x[i+4],11,1272893353);c=hh(c,d,a,b,x[i+7],16,-155497632);b=hh(b,c,d,a,x[i+10],23,-1094730640);
      a=hh(a,b,c,d,x[i+13],4,681279174);d=hh(d,a,b,c,x[i],11,-358537222);c=hh(c,d,a,b,x[i+3],16,-722521979);b=hh(b,c,d,a,x[i+6],23,76029189);
      a=hh(a,b,c,d,x[i+9],4,-640364487);d=hh(d,a,b,c,x[i+12],11,-421815835);c=hh(c,d,a,b,x[i+15],16,530742520);b=hh(b,c,d,a,x[i+2],23,-995338651);
      a=ii(a,b,c,d,x[i],6,-198630844);d=ii(d,a,b,c,x[i+7],10,1126891415);c=ii(c,d,a,b,x[i+14],15,-1416354905);b=ii(b,c,d,a,x[i+5],21,-57434055);
      a=ii(a,b,c,d,x[i+12],6,1700485571);d=ii(d,a,b,c,x[i+3],10,-1894986606);c=ii(c,d,a,b,x[i+10],15,-1051523);b=ii(b,c,d,a,x[i+1],21,-2054922799);
      a=ii(a,b,c,d,x[i+8],6,1873313359);d=ii(d,a,b,c,x[i+15],10,-30611744);c=ii(c,d,a,b,x[i+6],15,-1560198380);b=ii(b,c,d,a,x[i+13],21,1309151649);
      a=ii(a,b,c,d,x[i+4],6,-145523070);d=ii(d,a,b,c,x[i+11],10,-1120210379);c=ii(c,d,a,b,x[i+2],15,718787259);b=ii(b,c,d,a,x[i+9],21,-343485551);
      a=sa(a,oa);b=sa(b,ob);c=sa(c,oc);d=sa(d,od);
    }
    function hx(n){var r='';for(var k=0;k<4;k++)r+=((n>>>(k*8))&0xff).toString(16).padStart(2,'0');return r;}
    return hx(a)+hx(b)+hx(c)+hx(d);
  }

  // 复制辅助
  function copy(text,btn){
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){flash(btn);}); }
    else { var ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');flash(btn);}catch(e){}document.body.removeChild(ta); }
  }
  function flash(btn){ if(!btn)return; var o=btn.textContent;btn.textContent='已复制 ✓';setTimeout(function(){btn.textContent=o;},1200); }

  // ============ 路由器 ============
  function renderSidebar(filter){
    var q=(filter||'').trim().toLowerCase();
    sidebar.innerHTML='<div class="side-cat">编程开发工具</div>';
    data[0].tools.forEach(function(t){
      if(q && (t.name+' '+t.desc).toLowerCase().indexOf(q)<0) return;
      var d=document.createElement('div');
      d.className='side-tool'+(t._id===currentId?' active':'');
      d.innerHTML='<span class="side-dot"></span><span>'+esc(t.name)+'</span>';
      d.onclick=function(){ location.hash=t._id; };
      sidebar.appendChild(d);
    });
  }
  var currentId=null;
  function show(id){
    var t=byId[id];
    if(!t){ var first=data[0].tools[0]; location.hash=first._id; return; }
    currentId=id;
    titleEl.textContent=t.name;
    descEl.textContent=t.desc;
    iconEl.textContent=(t.name.match(/[a-zA-Z]/)?t.name.slice(0,2).toUpperCase():t.name.slice(0,2));
    iconEl.style.background=t._color;
    if(impl[id]) impl[id]();
    else body.innerHTML='<div class="tip">此工具正在开发中…</div>';
    renderSidebar(toolSearch.value);
  }
  window.addEventListener('hashchange',function(){ show(location.hash.replace('#','')); });
  toolSearch.addEventListener('input',function(){ renderSidebar(toolSearch.value); });
  show(location.hash.replace('#',''));
})();
