import express from 'express';
import { auth as protect } from '../middlewares/auth.js';
import DailyLog from '../models/DailyLog.js';

const router = express.Router();

// Protect all dashboard routes
router.use(protect);

// Helper function to get start of day
const getStartOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

// GET /api/dashboard - Get user's logs for the past 30 days and compute stats
router.get('/', async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const logs = await DailyLog.find({ 
      userId: req.userId,
      date: { $gte: thirtyDaysAgo }
    }).sort({ date: -1 });

    // Calculate Monthly Average
    let monthlyAverage = 0;
    if (logs.length > 0) {
      const sum = logs.reduce((acc, log) => acc + log.moodScore, 0);
      monthlyAverage = (sum / logs.length).toFixed(1);
    }

    // Calculate Streak
    // We check backwards day by day from today
    let streak = 0;
    let currentDate = getStartOfDay();
    
    // Find all unique dates logged by this user to compute streak accurately
    const allLogs = await DailyLog.find({ userId: req.userId }).sort({ date: -1 }).select('date');
    const logDates = new Set(allLogs.map(l => getStartOfDay(l.date).getTime()));
    
    const todayTime = currentDate.getTime();
    const yesterdayTime = todayTime - 86400000;

    if (logDates.has(todayTime)) {
      streak = 1;
      let checkTime = yesterdayTime;
      while (logDates.has(checkTime)) {
        streak++;
        checkTime -= 86400000;
      }
    } else if (logDates.has(yesterdayTime)) {
      streak = 1;
      let checkTime = yesterdayTime - 86400000;
      while (logDates.has(checkTime)) {
        streak++;
        checkTime -= 86400000;
      }
    }

    res.json({ success: true, logs, monthlyAverage, streak });
  } catch (error) {
    console.error('Dashboard GET Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/dashboard/checkin - Save or update today's mood/journal
router.post('/checkin', async (req, res) => {
  try {
    const { moodScore, emotions, journal } = req.body;
    const today = getStartOfDay();

    // Find if a log already exists for today
    let log = await DailyLog.findOne({ userId: req.userId, date: today });

    if (log) {
      log.moodScore = moodScore || log.moodScore;
      if (emotions) log.emotions = emotions;
      if (journal !== undefined) log.journal = journal;
      await log.save();
    } else {
      log = await DailyLog.create({
        userId: req.user._id,
        date: today,
        moodScore: moodScore || 5,
        emotions: emotions || [],
        journal: journal || ''
      });
    }

    res.json({ success: true, log });
  } catch (error) {
    console.error('Dashboard Checkin Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/dashboard/habits - Update today's habits
router.post('/habits', async (req, res) => {
  try {
    const { sleepHours, waterGlasses, activityMins, meditationMins } = req.body;
    const today = getStartOfDay();

    let log = await DailyLog.findOne({ userId: req.userId, date: today });

    if (log) {
      if (sleepHours !== undefined) log.habits.sleepHours = sleepHours;
      if (waterGlasses !== undefined) log.habits.waterGlasses = waterGlasses;
      if (activityMins !== undefined) log.habits.activityMins = activityMins;
      if (meditationMins !== undefined) log.habits.meditationMins = meditationMins;
      await log.save();
    } else {
      log = await DailyLog.create({
        userId: req.userId,
        date: today,
        habits: {
          sleepHours: sleepHours || 0,
          waterGlasses: waterGlasses || 0,
          activityMins: activityMins || 0,
          meditationMins: meditationMins || 0
        }
      });
    }

    res.json({ success: true, log });
  } catch (error) {
    console.error('Dashboard Habits Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});
// GET /api/dashboard/insights - Generate AI Insights using Groq API
router.get('/insights', async (req, res) => {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return res.json({ 
        success: true, 
        recommendation: "Your mood data is being tracked. Set GROQ_API_KEY on the server to enable AI recommendations.", 
        correlation: "Log more data to see correlations." 
      });
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const logs = await DailyLog.find({ 
      userId: req.user._id,
      date: { $gte: thirtyDaysAgo }
    }).sort({ date: -1 }).limit(14); // use last 14 days for token limit safety

    if (logs.length === 0) {
      return res.json({ 
        success: true, 
        recommendation: "Welcome to SoulZen! Start logging your mood to receive personalized recommendations.", 
        correlation: "We need a bit more data to find correlations between your habits and mood." 
      });
    }

    const todayLog = logs[0] || {};
    const logSummary = logs.map(l => 
      `Date: ${l.date.toISOString().split('T')[0]}, Mood: ${l.moodScore}/10, Emotions: ${l.emotions?.join(', ')}, Sleep: ${l.habits?.sleepHours}h, Activity: ${l.habits?.activityMins}m, Meditate: ${l.habits?.meditationMins}m, Journal: "${l.journal || ''}"`
    ).join('\n');

    const prompt = `You are SoulZen, an empathetic AI clinical psychology assistant. Analyze the following 14 days of user data:
${logSummary}

Based on this data, provide two short, highly personalized insights (max 2 sentences each):
1. 'recommendation': Based strictly on TODAY'S (the first entry) mood, emotions, and journal entry. Suggest a specific coping mechanism or encouragement.
2. 'correlation': Based on the trends over the past days comparing their habits (sleep, activity, meditation) to their mood scores. Point out an interesting correlation.

Return strictly in this JSON format: {"recommendation": "...", "correlation": "..."}`;

    // eslint-disable-next-line no-undef
    const _fetch = (typeof fetch !== 'undefined') ? fetch : (await import('node-fetch')).default;

    const response = await _fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.6,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      throw new Error('Groq API error');
    }

    const data = await response.json();
    const content = JSON.parse(data.choices[0].message.content);

    res.json({ 
      success: true, 
      recommendation: content.recommendation || "Maintain your current habits.", 
      correlation: content.correlation || "Keep logging data to discover insights." 
    });

  } catch (error) {
    console.error('Dashboard Insights Error:', error);
    res.json({ 
      success: false, 
      recommendation: "AI is temporarily taking a deep breath. Try again later.", 
      correlation: "Insight engine is currently offline." 
    });
  }
});

export default router;
