/**
 * EndScreen renders the Win and Lose states with adventure completion messages,
 * performance summaries, final scores, level progression, and instant restart prompt.
 */
export class EndScreen {
  render(ctx, width, height, { mode, gameState, scoring, shaftSim }) {
    if (mode !== 'WIN' && mode !== 'LOSE') return;

    const isWin = mode === 'WIN';
    ctx.save();

    ctx.fillStyle = 'rgba(15, 17, 21, 0.78)';
    ctx.fillRect(0, 0, width, height);

    const boxW = Math.min(460, width - 40);
    const boxH = 260;
    const x = width / 2 - boxW / 2;
    const y = height / 2 - boxH / 2;

    ctx.fillStyle = 'rgba(22, 25, 32, 0.96)';
    ctx.strokeStyle = isWin ? '#d4af37' : '#c94a4a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, boxW, boxH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';

    ctx.fillStyle = isWin ? '#d4af37' : '#c94a4a';
    ctx.font = '800 20px "Segoe UI", sans-serif';
    ctx.fillText(
      isWin ? 'G1336 ATELIER MASTERED!' : 'CRITICAL OVERPRESSURE FAILURE',
      width / 2,
      y + 38
    );

    ctx.fillStyle = '#eef0f4';
    ctx.font = '400 12px "Segoe UI", sans-serif';
    ctx.fillText(
      isWin
        ? 'You calibrated all 5 calligraphy tachometer studios under extreme pressure.'
        : 'Central mechanical pressure exceeded critical redline limits.',
      width / 2,
      y + 64
    );

    // Performance summary
    ctx.fillStyle = '#8b93a7';
    ctx.font = '600 12px "Consolas", monospace';
    ctx.fillText(`FINAL SCORE: ${String(Math.floor(scoring.score)).padStart(5, '0')}`, width / 2, y + 106);
    ctx.fillText(`LEVEL REACHED: ${gameState.stats.level} / 5`, width / 2, y + 130);
    ctx.fillText(`DISTANCE TRAVELED: ${Math.round(gameState.stats.distanceTraveled)} px`, width / 2, y + 154);
    ctx.fillText(`FINAL SHAFT SYNC: ${shaftSim.syncPercent}%`, width / 2, y + 178);

    // Instant restart button/prompt
    ctx.fillStyle = isWin ? '#81c784' : '#d4af37';
    ctx.font = '700 13px "Segoe UI", sans-serif';
    ctx.fillText('Press [Enter] or [Click] for Instant Restart', width / 2, y + 224);

    ctx.restore();
  }
}
