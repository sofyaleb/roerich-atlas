(() => {
 const palettes = {
 himalayas:{accent:'#71638d',deep:'#292440',tint:'#eae5f1',bg:'#f6f5f8',swatch2:'#327b9d',swatch3:'#7776ad',swatch4:'#a087b9',swatch5:'#efb4ac'},
 kanchenjunga:{accent:'#476b91',deep:'#223850',tint:'#e3eaf1',bg:'#f5f7fa',swatch2:'#336c99',swatch3:'#8badd2',swatch4:'#d0c6bc',swatch5:'#e7c5a5'},
 bridge:{accent:'#687b73',deep:'#2c423d',tint:'#e5ebe5',bg:'#f5f7f5',swatch2:'#67766c',swatch3:'#8c9e9d',swatch4:'#c4ab8f',swatch5:'#e4c9a4'}
 };
 function apply(){let key='himalayas';try{key=localStorage.getItem('roerich-theme')||key;}catch{}for(const [name,value] of Object.entries(palettes[key]||palettes.himalayas))document.documentElement.style.setProperty('--'+name,value);}
 apply();window.addEventListener('storage',apply);
})();
