// Mindo Dashboard Logic Replica
document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  if (!token) return;

  // Set User Greeting
  let userName = 'Friend';
  try {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user.name) userName = user.name.split(' ')[0];
    }
  } catch(e) {}
  
  const userNameSpan = document.getElementById('userNameSpan');
  if (userNameSpan) userNameSpan.textContent = userName;

  // Global State
  let dashboardData = { logs: [] };
  let moodChartInstance = null;

  // Initialization
  async function init() {
    await fetchDashboardData();
    populateTodayData();
    updateProgressBars();
    renderWeeklyChart();
  }

  async function fetchDashboardData() {
    try {
      const res = await fetch('http://localhost:4000/api/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        dashboardData = data;
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    }
  }

  const getEmojiForScore = (score) => {
    score = parseInt(score);
    if (score <= 3) return '😢';
    if (score <= 5) return '😐';
    if (score <= 7) return '😊';
    return '😄';
  };
  
  const getLabelForScore = (score) => {
    score = parseInt(score);
    if (score <= 3) return 'Low';
    if (score <= 5) return 'Standard';
    if (score <= 7) return 'Good';
    return 'Excellent';
  };

  // UI Interactive Elements
  const moodSlider = document.getElementById('mood-slider');
  const journalText = document.getElementById('journal-text');
  const emotionTags = document.querySelectorAll('.emotion-tag');
  let selectedEmotions = [];

  if (moodSlider) {
    moodSlider.addEventListener('input', (e) => {
      const val = e.target.value;
      document.getElementById('mood-emoji').textContent = getEmojiForScore(val);
      document.getElementById('mood-val-text').textContent = val + '/10';
      document.getElementById('mood-label').textContent = getLabelForScore(val);
    });

    // Handle small quick-save button
    const quickSave = document.getElementById('save-checkin-btn');
    if(quickSave) {
      quickSave.addEventListener('click', async () => submitCheckin(quickSave));
    }

    // Handle full check-in save button
    const fullSave = document.getElementById('save-full-checkin-btn');
    if(fullSave) {
      fullSave.addEventListener('click', async () => submitCheckin(fullSave));
    }
  }

  emotionTags.forEach(tag => {
    tag.addEventListener('click', () => {
      tag.classList.toggle('selected');
      const emotion = tag.getAttribute('data-emotion');
      if (tag.classList.contains('selected')) {
        selectedEmotions.push(emotion);
      } else {
        selectedEmotions = selectedEmotions.filter(e => e !== emotion);
      }
    });
  });

  async function submitCheckin(btnElement) {
    try {
      const originalText = btnElement.textContent;
      btnElement.textContent = 'Saving...';
      await fetch('http://localhost:4000/api/dashboard/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ 
          moodScore: parseInt(moodSlider.value), 
          emotions: selectedEmotions, 
          journal: journalText ? journalText.value : '' 
        })
      });
      btnElement.textContent = 'Saved ✔️';
      setTimeout(() => { btnElement.textContent = originalText; init(); }, 1500);
    } catch (err) { console.error(err); }
  }

  const saveHabitsBtn = document.getElementById('save-habits-btn');
  if(saveHabitsBtn) {
    saveHabitsBtn.addEventListener('click', async () => {
      try {
        saveHabitsBtn.textContent = 'Saving...';
        await fetch('http://localhost:4000/api/dashboard/habits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({
            sleepHours: parseInt(document.getElementById('habit-sleep').value) || 0,
            waterGlasses: parseInt(document.getElementById('habit-water').value) || 0,
            activityMins: parseInt(document.getElementById('habit-activity').value) || 0,
            meditationMins: parseInt(document.getElementById('habit-meditation').value) || 0
          })
        });
        saveHabitsBtn.textContent = 'Saved ✔️';
        setTimeout(() => { saveHabitsBtn.textContent = 'Save'; init(); }, 1500);
      } catch (err) { console.error(err); }
    });
  }

  function populateTodayData() {
    const logs = dashboardData.logs;
    const today = new Date().setHours(0,0,0,0);
    const todayLog = logs.find(log => new Date(log.date).getTime() === today) || {};
    
    // Check-in Widget
    const score = todayLog.moodScore || 5;
    if (moodSlider) {
      moodSlider.value = score;
      document.getElementById('mood-emoji').textContent = getEmojiForScore(score);
      document.getElementById('mood-val-text').textContent = score + '/10';
      document.getElementById('mood-label').textContent = getLabelForScore(score);
    }

    if (journalText) journalText.value = todayLog.journal || '';
    
    // Thought of the day & Journal Prompt
    const thoughts = [
      "Small steps every day lead to big changes.",
      "Be kind to your mind.",
      "Every day is a fresh start.",
      "Your mental health is a priority. Your happiness is an essential. Your self-care is a necessity.",
      "Take a deep breath and give yourself permission to step back."
    ];
    const prompts = [
      "What is one thing you are grateful for today?",
      "Describe a moment that made you smile recently.",
      "What is a challenge you overcame recently, and how did it make you feel?",
      "Write down three things you love about yourself.",
      "How are you really feeling right now, deep down?"
    ];
    
    const thoughtEl = document.getElementById('thought-of-the-day');
    const promptEl = document.getElementById('journal-prompt');
    
    if(thoughtEl && promptEl) {
      const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
      thoughtEl.textContent = `"${thoughts[dayOfYear % thoughts.length]}"`;
      promptEl.textContent = prompts[dayOfYear % prompts.length];
    }

    // Helper for Contextual Habit Feedback
    const updateHabitFeedback = (type, val) => {
      let feedback = '';
      val = parseInt(val);
      if(type === 'sleep') {
        if (val < 7) feedback = 'Below recommended ⚠️';
        else if (val > 9) feedback = 'Too much ⚠️';
        else feedback = 'Good 👍';
      } else if (type === 'water') {
        feedback = val >= 8 ? 'Good 👍' : 'Below recommended ⚠️';
      } else if (type === 'activity') {
        feedback = val >= 30 ? 'Good 👍' : 'Below recommended ⚠️';
      } else if (type === 'meditation') {
        feedback = val >= 10 ? 'Good 👍' : 'A start 🌱';
      }
      const el = document.getElementById(`${type}-feedback`);
      if(el) el.textContent = feedback ? `(${feedback})` : '';
    };

    // Wire Habit Sliders
    const sleepSlider = document.getElementById('habit-sleep');
    const waterSlider = document.getElementById('habit-water');
    const actSlider = document.getElementById('habit-activity');
    const medSlider = document.getElementById('habit-meditation');

    if(sleepSlider) sleepSlider.addEventListener('input', e => { 
      document.getElementById('sleep-val-display').textContent = e.target.value + ' hr'; 
      updateHabitFeedback('sleep', e.target.value);
      updateProgressBars();
    });
    if(waterSlider) waterSlider.addEventListener('input', e => { 
      document.getElementById('water-val-display').textContent = e.target.value + ' gl'; 
      updateHabitFeedback('water', e.target.value);
    });
    if(actSlider) actSlider.addEventListener('input', e => { 
      document.getElementById('activity-val-display').textContent = e.target.value + ' min'; 
      updateHabitFeedback('activity', e.target.value);
      updateProgressBars();
    });
    if(medSlider) medSlider.addEventListener('input', e => { 
      document.getElementById('meditation-val-display').textContent = e.target.value + ' min'; 
      updateHabitFeedback('meditation', e.target.value);
      updateProgressBars();
    });

    // Set Habits
    if(todayLog.habits) {
      if(sleepSlider) { sleepSlider.value = todayLog.habits.sleepHours || 0; document.getElementById('sleep-val-display').textContent = sleepSlider.value + ' hr'; updateHabitFeedback('sleep', sleepSlider.value); }
      if(waterSlider) { waterSlider.value = todayLog.habits.waterGlasses || 0; document.getElementById('water-val-display').textContent = waterSlider.value + ' gl'; updateHabitFeedback('water', waterSlider.value); }
      if(actSlider) { actSlider.value = todayLog.habits.activityMins || 0; document.getElementById('activity-val-display').textContent = actSlider.value + ' min'; updateHabitFeedback('activity', actSlider.value); }
      if(medSlider) { medSlider.value = todayLog.habits.meditationMins || 0; document.getElementById('meditation-val-display').textContent = medSlider.value + ' min'; updateHabitFeedback('meditation', medSlider.value); }
    } else {
      if(sleepSlider) { document.getElementById('sleep-val-display').textContent = sleepSlider.value + ' hr'; updateHabitFeedback('sleep', sleepSlider.value); }
      if(waterSlider) { document.getElementById('water-val-display').textContent = waterSlider.value + ' gl'; updateHabitFeedback('water', waterSlider.value); }
      if(actSlider) { document.getElementById('activity-val-display').textContent = actSlider.value + ' min'; updateHabitFeedback('activity', actSlider.value); }
      if(medSlider) { document.getElementById('meditation-val-display').textContent = medSlider.value + ' min'; updateHabitFeedback('meditation', medSlider.value); }
    }
    
    // Stress Level Widget (Reverse of Mood)
    const stressPct = Math.max(10, (10 - score) * 10);
    document.getElementById('stress-val').textContent = stressPct + '%';
    document.getElementById('stress-status').textContent = stressPct < 40 ? 'Low' : (stressPct > 70 ? 'High' : 'Standard');
    
    // Focus Power Widget (Activity Mins)
    const activityMins = (todayLog.habits && todayLog.habits.activityMins) ? todayLog.habits.activityMins : 42;
    document.getElementById('focus-val').textContent = activityMins;
    document.getElementById('focus-status').textContent = activityMins > 30 ? 'High' : 'Standard';

    // Streak
    const streakValEl = document.getElementById('streak-val');
    if (streakValEl) streakValEl.textContent = dashboardData.streak || 0;

    // Emotional Alert
    const past3Days = logs.slice(0, 3);
    if (past3Days.length >= 2 && past3Days.every(l => l.moodScore <= 3)) {
      const alertEl = document.getElementById('emotional-alert');
      if (alertEl) alertEl.style.display = 'flex';
    }

    calculateBehaviorInsights(logs);
    generateSmartRecommendations(todayLog);
    updateProgressBars();
  }

  function updateProgressBars() {
    const medVal = parseInt(document.getElementById('habit-meditation')?.value || 0);
    const excVal = parseInt(document.getElementById('habit-activity')?.value || 0);
    const slpVal = parseInt(document.getElementById('habit-sleep')?.value || 0);
    
    const medPct = Math.min(100, Math.round((medVal / 10) * 100));
    const excPct = Math.min(100, Math.round((excVal / 30) * 100));
    const slpPct = Math.min(100, Math.round((slpVal / 8) * 100)); // sleep goal 8 hours

    // Set Fill Widths
    const medFill = document.getElementById('path-med-fill');
    const excFill = document.getElementById('path-exc-fill');
    const slpFill = document.getElementById('path-slp-fill');
    
    if(medFill) medFill.style.width = medPct + '%';
    if(excFill) excFill.style.width = excPct + '%';
    if(slpFill) slpFill.style.width = slpPct + '%';

    // Set Pct Labels
    const medPctEl = document.getElementById('path-med-pct');
    const excPctEl = document.getElementById('path-exc-pct');
    const slpPctEl = document.getElementById('path-slp-pct');
    
    if(medPctEl) medPctEl.textContent = medPct + '%';
    if(excPctEl) excPctEl.textContent = excPct + '%';
    if(slpPctEl) slpPctEl.textContent = slpPct + '%';

    // Overall Pct
    const overall = Math.round((medPct + excPct + slpPct) / 3);
    const overallEl = document.getElementById('overall-pct');
    if(overallEl) overallEl.textContent = overall + '%';
  }

  function populateWeeklySummary(logs) {
    if (!logs || logs.length === 0) return;
    const weekLogs = logs.slice(0, 7);
    const avgMood = (weekLogs.reduce((acc, log) => acc + log.moodScore, 0) / weekLogs.length).toFixed(1);
    
    let bestDay = weekLogs[0];
    let lowestDay = weekLogs[0];

    weekLogs.forEach(log => {
      if (log.moodScore > bestDay.moodScore) bestDay = log;
      if (log.moodScore < lowestDay.moodScore) lowestDay = log;
    });

    const getDayName = (dateStr) => new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long' });

    const avgEl = document.getElementById('summary-avg-mood');
    const bestEl = document.getElementById('summary-best-day');
    const lowestEl = document.getElementById('summary-lowest-day');

    if (avgEl) avgEl.textContent = `${avgMood}/10`;
    if (bestEl) bestEl.textContent = getDayName(bestDay.date);
    if (lowestEl) lowestEl.textContent = getDayName(lowestDay.date);
  }

  function calculateBehaviorInsights(logs) {
    const container = document.getElementById('behavior-insights-container');
    if (!container) return;

    if (logs.length < 2) {
      container.innerHTML = `
        <div style="opacity: 0.6; font-size: 0.8rem;"><i class="fas fa-clock" style="color: #7b5cfa; width: 16px;"></i> Log 2+ days to see how your sleep affects your mood.</div>
        <div style="opacity: 0.6; font-size: 0.8rem;"><i class="fas fa-wand-sparkles" style="color: #7b5cfa; width: 16px;"></i> We'll reveal your activity patterns once you start logging!</div>
      `;
      return;
    }

    let goodSleepLogs = logs.filter(l => l.habits && l.habits.sleepHours >= 7);
    let badSleepLogs = logs.filter(l => l.habits && l.habits.sleepHours < 7);
    let goodActLogs = logs.filter(l => l.habits && l.habits.activityMins >= 30);
    
    let goodSleepMood = goodSleepLogs.length ? (goodSleepLogs.reduce((acc, l) => acc + l.moodScore, 0) / goodSleepLogs.length).toFixed(1) : null;
    let badSleepMood = badSleepLogs.length ? (badSleepLogs.reduce((acc, l) => acc + l.moodScore, 0) / badSleepLogs.length).toFixed(1) : null;
    let goodActMood = goodActLogs.length ? (goodActLogs.reduce((acc, l) => acc + l.moodScore, 0) / goodActLogs.length).toFixed(1) : null;

    let html = '';
    
    if (goodSleepMood && badSleepMood && goodSleepMood > badSleepMood) {
      html += `<div style="margin-bottom: 8px;"><i class="fas fa-bed" style="color: #7b5cfa; width: 16px;"></i> You feel better (<strong>${goodSleepMood}</strong>/10) on days with 7+ hours of sleep.</div>`;
    }
    
    if (goodActMood && goodActMood > 6) {
      html += `<div><i class="fas fa-running" style="color: #7b5cfa; width: 16px;"></i> Active days show higher mood levels (<strong>${goodActMood}</strong>/10).</div>`;
    }

    if (!html) {
      html = `<em>Keep logging your habits to unlock specific correlations.</em>`;
    }

    container.innerHTML = html;
  }

  function generateSmartRecommendations(todayLog) {
    const container = document.getElementById('recommendations-container');
    if (!container) return;
    
    let recommendations = [];
    const score = todayLog.moodScore || 5;
    const habits = todayLog.habits || {};

    if (score <= 4) {
      recommendations.push({
        title: "Take a Breather",
        desc: "It seems like a tough day. Try a 2-min guided breathing exercise.",
        action: "Start",
        link: "./breathe.html"
      });
      recommendations.push({
        title: "Clear your mind",
        desc: "Try journaling for 5 minutes to release your thoughts.",
        action: "Journal",
        link: "./diary.html"
      });
    } else if (score >= 8) {
      recommendations.push({
        title: "Keep the Momentum",
        desc: "You're doing great! Maintain your routine with a short walk.",
        action: "Let's Go",
        link: "#"
      });
    } else {
      if ((habits.sleepHours || 0) < 7) {
        recommendations.push({
          title: "Prioritize Sleep",
          desc: "You didn't get enough sleep. Consider a relaxing sleep sound tonight.",
          action: "Listen",
          link: "./music.html"
        });
      }
      if ((habits.activityMins || 0) < 30) {
        recommendations.push({
          title: "Get Moving",
          desc: "A quick 10-minute stretch can boost your energy.",
          action: "Try Now",
          link: "./yoga.html"
        });
      }
    }

    if (recommendations.length === 0) {
      recommendations.push({
        title: "Stay Consistent",
        desc: "You're perfectly balanced today. Keep logging your habits!",
        action: "Got it",
        link: "#"
      });
    }

    container.innerHTML = recommendations.map(rec => `
      <div style="background: white; border: 1px solid rgba(123,92,250,0.2); padding: 15px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 10px rgba(100,90,150,0.05);">
        <div>
          <div style="font-weight: 600; font-size: 0.85rem; color: #36304a; margin-bottom: 4px;">${rec.title}</div>
          <div style="font-size: 0.75rem; color: #5a5475; max-width: 200px;">${rec.desc}</div>
        </div>
        <a href="${rec.link}" style="background: #efeaf8; color: #7b5cfa; border: none; border-radius: 6px; padding: 6px 12px; font-size: 0.75rem; font-weight: 600; cursor: pointer; text-decoration: none;">${rec.action}</a>
      </div>
    `).join('');
  }

  // SECTION 9: Weekly Mood Graph
  let chartMode = 'daily';
  const dailyBtn = document.getElementById('chart-daily-btn');
  const weeklyBtn = document.getElementById('chart-weekly-btn');

  if (dailyBtn) dailyBtn.addEventListener('click', () => {
    chartMode = 'daily';
    dailyBtn.style.background = 'white'; dailyBtn.style.color = '#7b5cfa';
    weeklyBtn.style.background = 'transparent'; weeklyBtn.style.color = '#5a5475';
    renderWeeklyChart();
  });
  if (weeklyBtn) weeklyBtn.addEventListener('click', () => {
    chartMode = 'weekly';
    weeklyBtn.style.background = 'white'; weeklyBtn.style.color = '#7b5cfa';
    dailyBtn.style.background = 'transparent'; dailyBtn.style.color = '#5a5475';
    renderWeeklyChart();
  });

  function renderWeeklyChart() {
    const ctx = document.getElementById('weeklyMoodChart');
    if (!ctx) return;

    const logs = dashboardData.logs || [];
    let labels = [];
    let moodPoints = [];
    let sleepPoints = [];
    let waterPoints = [];
    let medPoints = [];
    const isSampleData = logs.length === 0;

    if (isSampleData) {
      if (chartMode === 'daily') {
        moodPoints = [5, 6, 5, 7, 8, 6, 7];
        sleepPoints = [4, 5, 4, 6, 7, 5, 6];
        waterPoints = [3, 4, 5, 6, 5, 6, 8];
        medPoints = [2, 3, 2, 4, 5, 3, 4];
        for (let i = 6; i >= 0; i--) {
          const d = new Date(); d.setDate(d.getDate() - i);
          labels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
        }
      } else {
        moodPoints = [6.2, 5.8, 7.1, 6.5];
        sleepPoints = [5.5, 6.0, 6.8, 6.2];
        waterPoints = [5.0, 5.5, 6.2, 7.0];
        medPoints = [4.5, 5.0, 5.8, 6.0];
        labels = ["Week 1", "Week 2", "Week 3", "Week 4"];
      }
    } else {
      if (chartMode === 'daily') {
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          labels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
          const log = logs.find(l => new Date(l.date).toDateString() === d.toDateString());
          
          moodPoints.push(log ? log.moodScore : null);
          
          if (log && log.habits) {
            const h = log.habits;
            sleepPoints.push(Math.min(10, (h.sleepHours / 9) * 10));
            waterPoints.push(Math.min(10, (h.waterGlasses / 10) * 10));
            medPoints.push(Math.min(10, (h.meditationMins / 20) * 10));
          } else {
            sleepPoints.push(null);
            waterPoints.push(null);
            medPoints.push(null);
          }
        }
      } else {
        // Last 4 Weeks (Averages)
        for (let i = 3; i >= 0; i--) {
          const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - (i * 7 + 6));
          const weekEnd = new Date(); weekEnd.setDate(weekEnd.getDate() - (i * 7));
          labels.push(`Week ${4 - i}`);
          const weekLogs = logs.filter(l => { const d = new Date(l.date); return d >= weekStart && d <= weekEnd; });
          
          if (weekLogs.length > 0) {
            moodPoints.push(parseFloat((weekLogs.reduce((acc, l) => acc + l.moodScore, 0) / weekLogs.length).toFixed(1)));
            sleepPoints.push(parseFloat((weekLogs.reduce((acc, l) => acc + (l.habits?.sleepHours || 0), 0) / weekLogs.length / 9 * 10).toFixed(1)));
            waterPoints.push(parseFloat((weekLogs.reduce((acc, l) => acc + (l.habits?.waterGlasses || 0), 0) / weekLogs.length / 10 * 10).toFixed(1)));
            medPoints.push(parseFloat((weekLogs.reduce((acc, l) => acc + (l.habits?.meditationMins || 0), 0) / weekLogs.length / 20 * 10).toFixed(1)));
          } else {
            moodPoints.push(null); sleepPoints.push(null); waterPoints.push(null); medPoints.push(null);
          }
        }
      }
    }

    if (moodChartInstance) {
      moodChartInstance.destroy();
    }

    const moodGradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 200);
    moodGradient.addColorStop(0, 'rgba(123, 92, 250, 0.4)');
    moodGradient.addColorStop(1, 'rgba(123, 92, 250, 0.05)');

    const sleepGradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 200);
    sleepGradient.addColorStop(0, 'rgba(74, 144, 226, 0.3)');
    sleepGradient.addColorStop(1, 'rgba(74, 144, 226, 0.05)');

    const waterGradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 200);
    waterGradient.addColorStop(0, 'rgba(72, 198, 239, 0.3)');
    waterGradient.addColorStop(1, 'rgba(72, 198, 239, 0.05)');

    const medGradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 200);
    medGradient.addColorStop(0, 'rgba(102, 187, 106, 0.3)');
    medGradient.addColorStop(1, 'rgba(102, 187, 106, 0.05)');

    moodChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Mood',
            data: moodPoints,
            borderColor: '#7b5cfa',
            backgroundColor: moodGradient,
            fill: true,
            borderWidth: 3,
            tension: 0.8,
            pointRadius: isSampleData ? 0 : 4,
            spanGaps: true
          },
          {
            label: 'Sleep',
            data: sleepPoints,
            borderColor: '#4a90e2',
            backgroundColor: sleepGradient,
            fill: true,
            borderWidth: 2,
            tension: 0.8,
            pointRadius: 0,
            spanGaps: true
          },
          {
            label: 'Water',
            data: waterPoints,
            borderColor: '#48c6ef',
            backgroundColor: waterGradient,
            fill: true,
            borderWidth: 2,
            tension: 0.8,
            pointRadius: 0,
            spanGaps: true
          },
          {
            label: 'Meditation',
            data: medPoints,
            borderColor: '#66bb6a',
            backgroundColor: medGradient,
            fill: true,
            borderWidth: 2,
            tension: 0.8,
            pointRadius: 0,
            spanGaps: true
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            min: 1,
            max: 10,
            grid: { color: 'rgba(255,255,255,0.4)', drawBorder: false },
            ticks: { color: '#5a5475', stepSize: 2 }
          },
          x: {
            grid: { display: false, drawBorder: false },
            ticks: { color: '#5a5475' }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function(context) {
                return 'Mood: ' + context.parsed.y;
              }
            }
          }
        }
      }
    });

    const insightEl = document.getElementById('graph-insight');
    if (insightEl) {
      if (isSampleData) {
        insightEl.textContent = "Showing sample data. Start logging to see your trends!";
        insightEl.style.color = '#7b5cfa';
      } else if (moodPoints.filter(n=>n!==null).length > 0) {
        insightEl.style.color = '#5a5475';
        const peakIndex = moodPoints.lastIndexOf(Math.max(...moodPoints.filter(n=>n!==null)));
        if (peakIndex >= 0) {
          if (chartMode === 'daily') {
            insightEl.textContent = `Your mood peaked on ${labels[peakIndex]}.`;
          } else {
            insightEl.textContent = `Highest average mood was in ${labels[peakIndex]}.`;
          }
        }
      }
    }
  }

  // Kickoff
  init();
});
