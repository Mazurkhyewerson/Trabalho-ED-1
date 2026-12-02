// Lê a playlist do YouTube usando a chave guardada no servidor (nunca vai para o navegador).
async function listaDeVideos() {
  const { YT_API_KEY: key, YT_PLAYLIST_ID: pl, YT_VIDEOS } = process.env;
  if (key && pl) {
    try {
      const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId=${encodeURIComponent(pl)}&key=${encodeURIComponent(key)}`;
      const j = await (await fetch(url)).json();
      const v = (j.items || []).map((i) => i.contentDetails.videoId);
      if (v.length) return v;
    } catch (e) {}
  }
  return (YT_VIDEOS || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}
module.exports = { listaDeVideos };
