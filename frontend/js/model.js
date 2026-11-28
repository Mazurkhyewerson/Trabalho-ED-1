/* MODEL (frontend): estado local + chamadas à nossa API (/api/...). Nenhuma chave passa por aqui. */
window.App=window.App||{};
App.Model=(()=>{
let CODE=`#include <stdio.h>

int fat(int n) {
    return n <= 1 ? 1 : n * fat(n - 1);
}

int main(void) {
    for (int i = 1; i <= 5; i++)
        printf("%d! = %d\\n", i, fat(i));
    return 0;
}`;
const ST=[
 ['C','main.c','gcc main.c · código-fonte',CODE],
 ['#','Pré-processador','gcc -E · expande #include e #define','# 1 "main.c"\n# 1 "/usr/include/stdio.h" 1 3 4\n  ... (centenas de linhas do stdio.h)\nextern int printf(const char *, ...);\n# 2 "main.c" 2\n\nint fat(int n) { return n <= 1 ? 1 : n * fat(n - 1); }\nint main(void) { ... }'],
 ['⚙','Compilador','gcc -S · C → Assembly','fat:\n  push  rbp\n  mov   rbp, rsp\n  sub   rsp, 16\n  mov   DWORD PTR [rbp-4], edi\n  cmp   DWORD PTR [rbp-4], 1\n  jg    .L2\n  mov   eax, 1\n  jmp   .L3\n.L2:\n  mov   eax, DWORD PTR [rbp-4]\n  sub   eax, 1\n  call  fat\n  imul  eax, DWORD PTR [rbp-4]\n.L3:\n  leave\n  ret'],
 ['01','Assembler','as · Assembly → código objeto','main.o (ELF 64-bit relocável)\n\n55 48 89 e5 48 83 ec 10 89 7d fc 83\n7d fc 01 7f 07 b8 01 00 00 00 eb 0f\n8b 45 fc 83 e8 01 89 c7 e8 00 00 00\n00 0f af 45 fc c9 c3 ...'],
 ['🔗','Linker','ld · une main.o + libc','main.o + crt1.o + libc.so\n   ↓ resolvendo símbolos: printf, fat, main\n   ↓ definindo endereços\n→ a.out (executável ELF)'],
 ['▶','Executável','./a.out','$ ./a.out\n1! = 1\n2! = 2\n3! = 6\n4! = 24\n5! = 120\n\n[processo finalizado com código 0]']
];
let volume=15,videos=['Nh_oj5hsAbs','oWHqVrPFbVk','z71n9VJHPIs','B9gtpIYhRKU','5ZczJc7kvec'],idx=0;
const api=async(u,o)=>{const r=await fetch(u,o);if(!r.ok)throw 0;return r.json()};
async function init(){try{const c=await api('/api/config');volume=c.volume||15;if(c.videos&&c.videos.length)videos=c.videos}catch(e){}}
async function real(){try{const r=await api('/api/compile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:CODE})});
  if(r.preprocessado)ST[1][3]=r.preprocessado;if(r.assembly)ST[2][3]=r.assembly;
  if(r.opcodes)ST[3][3]='main.o · opcodes reais\n\n'+r.opcodes;
  if(r.saida)ST[5][3]='$ ./a.out\n'+r.saida+'\n[processo finalizado com código '+r.codigo+']'}catch(e){}}
const getCode=()=>CODE,setCode=t=>{CODE=t;ST[0][3]=t};
const etapas=()=>ST.map(([icone,nome,cmd,saida])=>({icone,nome,cmd,saida}));
async function loadRemoteCode(){try{const r=await api('/api/code');if(r.code){setCode(r.code);return r.code}}catch(e){}return null}
const track=d=>{idx=(idx+d+videos.length)%videos.length;return videos[idx]};
async function sprite(){try{return(await api('/api/pokemon')).sprite}catch(e){}
  /* sem backend (ex.: GitHub Pages): monta direto o link do sprite animado, sem consultar API */
  return'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/'+(1+Math.random()*649|0)+'.gif'}
return{init,get volume(){return volume},etapas,getCode,setCode,real,loadRemoteCode,track,sprite};
})();
