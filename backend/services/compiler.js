// Compila o código C de verdade (gcc do Godbolt) e devolve cada etapa.
const tx = (a) => (a || []).map((l) => l.text).join("\n");
async function gb(code, args, mode) {
  const filters = {
    intel: true,
    directives: true,
    commentOnly: true,
    labels: true,
    binary: mode === "bin",
    execute: mode === "run",
  };
  const r = await fetch(
    `https://godbolt.org/api/compiler/${process.env.GODBOLT_COMPILER || "cg132"}/compile`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        source: code,
        lang: "c",
        options: {
          userArguments: args,
          compilerOptions: { executorRequest: mode === "run" },
          filters,
        },
      }),
    },
  );
  if (!r.ok) throw new Error("godbolt " + r.status);
  return r.json();
}
async function compilar(code) {
  const [pp, as, bn, ex] = await Promise.allSettled([
    gb(code, "-E", "asm"),
    gb(code, "-O0", "asm"),
    gb(code, "-O0", "bin"),
    gb(code, "-O0", "run"),
  ]);
  const ok = (x) => (x.status === "fulfilled" ? x.value : {});
  const a = tx(ok(pp).asm);
  return {
    preprocessado: a ? a.split("\n").slice(-28).join("\n") : "",
    assembly: tx(ok(as).asm),
    opcodes: (ok(bn).asm || [])
      .filter((l) => l.opcodes)
      .map(
        (l) =>
          (l.address ? l.address.toString(16).padStart(4, "0") + "  " : "") +
          l.opcodes.join(" ").padEnd(22) +
          l.text,
      )
      .join("\n"),
    saida: tx(ok(ex).stdout),
    codigo: ok(ex).code,
  };
}
module.exports = { compilar };
