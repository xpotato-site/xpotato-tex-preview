(() => {
  const source = document.getElementById("source");
  const target = document.getElementById("preview");
  const status = document.getElementById("preview-status");
  const copyStatus = document.getElementById("copy-status");
  const samples = {
    integral: String.raw`\int_0^1 x^2\,dx = \frac{1}{3}`,
    matrix: String.raw`A = \begin{pmatrix}1 & 2\\3 & 4\end{pmatrix}`,
    align: String.raw`\begin{aligned}(x+1)^2 &= (x+1)(x+1)\\&= x^2+2x+1\end{aligned}`,
    laplace: String.raw`\mathcal{L}\{e^{-at}\}(s)=\frac{1}{s+a},\quad \operatorname{Re}(s+a)>0`
  };
  const mode = document.getElementById("display");
  const examples = document.getElementById("examples");
  let timer, composing = false;
  function update() {
    let tex = source.value.trim();
    target.replaceChildren();
    status.textContent = "";
    if (!tex) {status.textContent = "数式を入力してください。";return;}
    const wrappers = [["$$", "$$"], ["\\[", "\\]"], ["\\(", "\\)"], ["$", "$"]];
    for (const [left,right] of wrappers) {
      if(tex.length>left.length+right.length && tex.startsWith(left) && tex.endsWith(right)){
        tex=tex.slice(left.length,-right.length).trim();break;
      }
    }
    try{
      const scratch = document.createElement("div");
      globalThis.katex.render(tex,scratch,{output:"htmlAndMathml",displayMode:mode.checked,trust:false,throwOnError:true,strict:"ignore",maxExpand:150,maxSize:18,macros:{}});
      target.replaceChildren(...scratch.childNodes);
    }catch(error){
      if(globalThis.katex && error instanceof globalThis.katex.ParseError){
        const match=error.message.match(/position (\d+)/);
        status.textContent=match ? "数式を表示できません。式の "+match[1]+" 文字目付近を確認してください。" : "数式を表示できません。括弧やコマンドを確認してください。";
      }else{
        status.textContent="プレビューを読み込めませんでした。入力したTeXはそのままです。";
      }
    }
  }
  function queue(){clearTimeout(timer);if(!composing)timer=setTimeout(update,110);}
  source.addEventListener("compositionstart",()=>{composing=true;clearTimeout(timer);});
  source.addEventListener("compositionend",()=>{composing=false;queue();});
  source.addEventListener("input",()=>{examples.value="";copyStatus.textContent="";queue();});
  mode.addEventListener("change",queue);
  examples.addEventListener("change",()=>{if(samples[examples.value]){source.value=samples[examples.value];copyStatus.textContent="";queue();}});
  document.getElementById("copy").addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(source.value);copyStatus.textContent="コピーしました。";}
    catch{source.select();copyStatus.textContent="自動でコピーできませんでした。選択した入力をコピーしてください。";}
  });
  source.value=samples.integral;
  update();
})();
