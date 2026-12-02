// Sorteia um Pokémon (1 a 649) e devolve o sprite ANIMADO (geração 5); se não houver, o estático.
async function sprite() {
  const id = 1 + Math.floor(Math.random() * 649);
  const j = await (
    await fetch("https://pokeapi.co/api/v2/pokemon/" + id)
  ).json();
  const bw =
    j.sprites.versions &&
    j.sprites.versions["generation-v"] &&
    j.sprites.versions["generation-v"]["black-white"];
  return (
    (bw && bw.animated && bw.animated.front_default) || j.sprites.front_default
  );
}
module.exports = { sprite };
