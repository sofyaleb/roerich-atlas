(function(){
  'use strict';
  const status=document.querySelector('#citation-status');
  document.querySelectorAll('[data-copy-citation]').forEach(button=>{
    button.addEventListener('click',async()=>{
      const source=document.getElementById(button.dataset.copyCitation);
      const text=source.textContent.trim();
      try{
        await navigator.clipboard.writeText(text);
        status.textContent=button.dataset.copyCitation==='citation-bibtex'?'BibTeX скопирован.':'Ссылка для цитирования скопирована.';
      }catch{
        const field=document.createElement('textarea');field.value=text;
        field.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(field);field.select();
        let copied=false;try{copied=document.execCommand('copy');}catch{}
        field.remove();button.focus();
        status.textContent=copied?'Скопировано.':'Не удалось скопировать автоматически. Выделите текст и скопируйте его вручную.';
      }
    });
  });
})();
