// Ініціалізація
document.addEventListener('DOMContentLoaded', function () {
  const players = document.querySelectorAll('.wpsap-wrapper');
  players.forEach((player) => {
    const playlistId = player.dataset.playlistId;
    const customSettings = JSON.parse(player.dataset.customSettings || "{}");
    const settings = wpsapSettings;
    new WPSAP(player, playlistId, customSettings, settings);
  });
});
