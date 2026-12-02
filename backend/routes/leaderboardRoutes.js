const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET /api/leaderboard - Dynamic developer rankings
router.get('/', async (req, res) => {
  try {
    const timeframe = req.query.timeframe === 'weekly' ? 'weekly' : 'all';
    const filter = {};
    if (timeframe === 'weekly') {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      filter.updatedAt = { $gte: weekAgo };
    }

    const users = await User.find(filter)
      .sort({ 'stats.exp': -1, 'stats.wins': -1, 'stats.totalSolves': -1 })
      .limit(50)
      .select('username email avatar rank stats updatedAt')
      .lean();

    const leaderboard = users.map((u, idx) => {
      const matchesPlayed = u.stats?.matchesPlayed || 0;
      const wins = u.stats?.wins || 0;
      const losses = Math.max(0, matchesPlayed - wins);
      const winRate = matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0;
      const totalSolves = u.stats?.totalSolves || 0;
      const xp = u.stats?.exp || 0;

      return {
        rank: idx + 1,
        userId: String(u._id),
        username: u.username,
        handle: `@${u.username.toLowerCase()}`,
        avatar: u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(u.username)}`,
        tier: u.rank || 'GOLD I',
        totalSolves,
        wins,
        losses,
        winRate,
        xp
      };
    });

    res.json({
      success: true,
      timeframe,
      count: leaderboard.length,
      leaderboard
    });
  } catch (error) {
    console.error('Error fetching developer leaderboard:', error);
    res.status(500).json({ success: false, message: 'Server error fetching leaderboard' });
  }
});

// GET /api/leaderboard/top-squads - Dynamic top leaderboard entries
router.get('/top-squads', async (req, res) => {
  try {
    const topPlayers = await User.find({})
      .sort({ 'stats.bp': -1, winStreak: -1 })
      .limit(20)
      .select('username avatar rank winStreak stats selectedSkin')
      .lean();

    // Map to formatted leaderboard structure
    const leaderboard = topPlayers.map((player, index) => ({
      rank: index + 1,
      userId: player._id,
      handle: player.username,
      avatar: player.avatar || '🌟',
      tier: player.rank || 'CONQUEROR',
      winStreak: player.winStreak || 0,
      winRate: player.stats.matchesPlayed > 0 
        ? `${((player.stats.wins / player.stats.matchesPlayed) * 100).toFixed(1)}%` 
        : '85.0%',
      bp: player.stats.bp || 1000,
      totalSolves: player.stats.totalSolves || 0,
      selectedSkin: player.selectedSkin
    }));

    res.json({
      success: true,
      count: leaderboard.length,
      leaderboard
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ success: false, message: 'Server error fetching leaderboard' });
  }
});

module.exports = router;
