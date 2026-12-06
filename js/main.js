(function(){
  var data = window.SITE_DATA || [];
  var content = document.getElementById('content');
  var catNav = document.querySelector('.cat-nav-inner');
  var search = document.getElementById('search');
  var searchCount = document.getElementById('searchCount');
  var emptyState = document.getElementById('emptyState');
  var total = data.reduce(function(s,c){return s+c.tools.length;},0);
  document.getElementById('statTools').textContent = total;
  searchCount.textContent = '共 ' + total + ' 个工具';

  // 生成工具卡片图标：取名称首字符或英文首字母
  function logoText(name){
    var m = name.match(/[a-zA-Z]/);
    if(m && /^[a-zA-Z]/.test(name)) return name.slice(0,2).toUpperCase();
    return name.replace(/在线|工具|计算器|生成|转换/g,'').slice(0,2);
  }
  function escapeHtml(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  // 编程开发类工具在本站运行，其余跳官方站
  function isLocal(t){ return t.url && /^(htmlcssjs|suijishu|stringarray|password|unix|jshtml|css|wenbenquchong|wenbendaoxu|base64|wenbenduibi|wangzhansuoluetu|wenbenshaixuan|md5jiami|addrow|chongfuhang|wenbendaluan|jsonformat|unicode|ico)\.57cha\.com/.test(t.url); }
  function localHref(t){ var m=t.url.match(/https:\/\/([^.]+)\./); return 'tools.html#'+(m?m[1]:''); }

  function render(list){
    content.innerHTML = '';
    list.forEach(function(cat){
      if(!cat.tools.length) return;
      var sec = document.createElement('section');
      sec.className = 'cat-section';
      sec.id = 'cat-' + cat.name;
      var localCount = cat.tools.filter(isLocal).length;
      var badge = localCount ? '<span class="count local-badge">'+localCount+' 个可直接使用</span>' : '';
      var html = '<div class="cat-title">' +
        '<span class="cat-icon" style="background:'+cat.color+'">'+escapeHtml(cat.icon)+'</span>' +
        '<h2>'+escapeHtml(cat.name)+'</h2>' +
        '<span class="count">'+cat.tools.length+' 个</span>'+badge+'</div>' +
        '<div class="tool-grid">';
      cat.tools.forEach(function(t){
        var local = isLocal(t);
        var href = local ? localHref(t) : escapeHtml(t.url);
        var target = local ? '' : ' target="_blank" rel="noopener noreferrer"';
        var tag = local ? '<span class="local-tag">站内</span>' : '';
        html += '<a class="tool-card'+(local?' local-card':'')+'" href="'+href+'"'+target+'>' +
          '<span class="tool-logo" style="background:'+cat.color+'">'+escapeHtml(logoText(t.name))+'</span>' +
          '<span class="tool-info"><span class="tool-name">'+escapeHtml(t.name)+tag+'</span>' +
          '<span class="tool-desc">'+escapeHtml(t.desc)+'</span></span></a>';
      });
      html += '</div>';
      sec.innerHTML = html;
      content.appendChild(sec);
    });
    emptyState.hidden = list.some(function(c){return c.tools.length>0;});
  }

  // 分类导航
  data.forEach(function(cat,i){
    var chip = document.createElement('a');
    chip.className = 'cat-chip' + (i===0?' active':'');
    chip.textContent = cat.name;
    chip.href = '#cat-' + cat.name;
    chip.onclick = function(){
      document.querySelectorAll('.cat-chip').forEach(function(x){x.classList.remove('active');});
      chip.classList.add('active');
    };
    catNav.appendChild(chip);
  });

  // 搜索过滤
  search.addEventListener('input', function(){
    var q = search.value.trim().toLowerCase();
    if(!q){ render(data); searchCount.textContent = '共 ' + total + ' 个工具'; return; }
    var filtered = data.map(function(cat){
      return {name:cat.name, icon:cat.icon, color:cat.color,
        tools: cat.tools.filter(function(t){
          return (t.name+' '+t.desc).toLowerCase().indexOf(q)>-1;
        })};
    }).filter(function(c){return c.tools.length;});
    var n = filtered.reduce(function(s,c){return s+c.tools.length;},0);
    searchCount.textContent = '找到 ' + n + ' 个';
    render(filtered);
  });

  render(data);
})();
