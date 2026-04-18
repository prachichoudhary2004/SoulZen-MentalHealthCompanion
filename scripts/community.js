// Community Platform Frontend Logic

let posts = [];
let currentTopic = 'all';
let currentSort = 'recent';
let searchQuery = '';
let currentUserId = null;
let postsPerPage = 8;
let currentPage = 1;

// Parse JWT to get user ID
function getUserIdFromToken() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const payloadBase64 = token.split('.')[1];
    const decodedJson = atob(payloadBase64);
    const payload = JSON.parse(decodedJson);
    return payload.sub; // This is the user ID
  } catch (e) {
    return null;
  }
}

$(document).ready(function() {
  currentUserId = getUserIdFromToken();

  // Initial Fetch
  fetchPosts();

  // Topic filtering
  $('.topic-pill').click(function() {
    $('.topic-pill').removeClass('active');
    $(this).addClass('active');
    currentTopic = $(this).data('topic');
    currentPage = 1;
    renderPosts();
  });

  // Sort options
  $('.sort-btn').click(function() {
    $('.sort-btn').removeClass('active');
    $(this).addClass('active');
    currentSort = $(this).data('sort');
    currentPage = 1;
    renderPosts();
  });

  // Search functionality
  $('#searchPosts').on('input', function() {
    searchQuery = $(this).val().toLowerCase();
    currentPage = 1;
    renderPosts();
  });

  // Load More functionality
  $('#loadMoreBtn').click(function() {
    currentPage++;
    renderPosts();
  });
});

async function fetchPosts() {
  $('#postsFeed').html(`
    <div class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="sr-only">Loading...</span>
      </div>
    </div>
  `);

  try {
    const res = await fetch('http://localhost:4000/api/community');
    const data = await res.json();
    if (data.success) {
      posts = data.data;
      renderPosts();
      updateStats();
    }
  } catch (err) {
    console.error('Failed to fetch posts:', err);
    // Load enhanced sample content when backend is not available
    loadSamplePosts();
  }
}

function loadSamplePosts() {
  posts = [
    {
      id: 1,
      authorName: "Dr. Sarah Chen",
      content: "Remember: Your mental health journey is unique and valid. Today I want to share a simple grounding technique that has helped many of my patients: The 5-4-3-2-1 method. Name 5 things you can see, 4 things you can touch, 3 things you can hear, 2 things you can smell, and 1 thing you can taste. This brings you back to the present moment when anxiety feels overwhelming. You've got this! ?",
      tags: ["anxiety", "grounding", "therapist-tips", "mindfulness"],
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      likes: ["user1", "user2", "user3"],
      comments: [
        { authorName: "Anonymous", content: "This technique saved me during my panic attack yesterday. Thank you!", createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
        { authorName: "Mike R.", content: "Using this right now. It really works!", createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 2,
      authorName: "Recovery Warrior",
      content: "6 months clean today! ?? To anyone struggling: recovery is possible one day at a time. Some days are harder than others, but you're stronger than you think. Remember to celebrate small victories - today I'm celebrating making it through a tough work week without using unhealthy coping mechanisms. What's one small victory you're proud of today?",
      tags: ["recovery", "milestone", "addiction", "celebration"],
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      likes: ["user4", "user5", "user6", "user7"],
      comments: [
        { authorName: "Hopeful Heart", content: "Congratulations! Your strength inspires me ??", createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
        { authorName: "Anonymous", content: "3 months for me. Reading this gives me hope!", createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 3,
      authorName: "Anonymous",
      content: "Does anyone else experience 'productivity guilt' during depression? I beat myself up for not doing enough, but then the guilt makes it harder to do anything. Learning that rest is productive too has been game-changing. Sometimes just surviving the day is enough. You don't have to earn your rest.",
      tags: ["depression", "self-compassion", "productivity", "rest"],
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      likes: ["user8", "user9", "user10", "user11", "user12"],
      comments: [
        { authorName: "Gentle Reminder", content: "This resonates so deeply. Thank you for putting this into words.", createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
        { authorName: "Learning Daily", content: "I needed this today. The guilt is real.", createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() },
        { authorName: "Therapist-in-training", content: "Rest is not a reward, it's a necessity. You're absolutely right.", createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 4,
      authorName: "MindfulMom",
      content: "Parenting while managing anxiety is... a lot. Today I'm proud that I used my coping skills instead of snapping when my toddler had the 17th meltdown of the day. Deep breathing, counting to 10, and remembering this phase is temporary. Anyone else juggling mental health and parenting? Let's support each other!",
      tags: ["parenting", "anxiety", "coping-skills", "daily-life"],
      createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      likes: ["user13", "user14", "user15"],
      comments: [
        { authorName: "Fellow Parent", content: "You're doing amazing! Those little victories mean everything.", createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString() },
        { authorName: "New Dad", content: "This gives me hope. Thank you for sharing.", createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 5,
      authorName: "Sleepless Student",
      content: "Academic pressure + anxiety = perfect storm for insomnia. My therapist suggested the 'worry time' technique - setting aside 15 minutes daily to write down all worries, then telling myself 'I've dealt with these for today.' It's helping. What sleep strategies work for you guys? Desperate for finals week!",
      tags: ["anxiety", "sleep", "students", "academic-pressure"],
      createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
      likes: ["user16", "user17", "user18", "user19"],
      comments: [
        { authorName: "Night Owl Recovered", content: "Progressive muscle relaxation before bed changed my life!", createdAt: new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString() },
        { authorName: "Study Buddy", content: "No screens 1 hour before bed. Hard but worth it.", createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString() },
        { authorName: "Campus Counselor", content: "Great technique! Also try: no caffeine after 2pm, cool dark room, consistent wake time even weekends.", createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 6,
      authorName: "Workplace Wellness",
      content: "Today I successfully set a boundary at work! Instead of saying 'yes' to extra projects when I'm already overwhelmed, I said 'I'd love to help, but my plate is full right now. Can we revisit this next month?' My manager respected it. Small steps in learning that 'no' is a complete sentence.",
      tags: ["boundaries", "workplace", "self-advocacy", "burnout-prevention"],
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      likes: ["user20", "user21", "user22", "user23", "user24", "user25"],
      comments: [
        { authorName: "People Pleaser Recovery", content: "THIS! The guilt is real but the peace is worth it.", createdAt: new Date(Date.now() - 11 * 60 * 60 * 1000).toISOString() },
        { authorName: "Manager Here", content: "Good for you! We need more people setting healthy boundaries.", createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString() },
        { authorName: "Still Learning", content: "I'm practicing this too. It's scary but necessary!", createdAt: new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 7,
      authorName: "Trauma Survivor",
      content: "Trigger warning: Today marks 2 years since my assault. I'm sharing because I want others to know healing isn't linear. Some days I feel powerful, other days I'm right back in that moment. Both are valid. If you're surviving trauma, please know: your feelings are valid, your healing timeline is yours, and you deserve support and peace. ?",
      tags: ["trauma", "healing", "survivor", "anniversary"],
      createdAt: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(),
      likes: ["user26", "user27", "user28", "user29", "user30"],
      comments: [
        { authorName: "With You", content: "Your strength is incredible. Thank you for your courage in sharing.", createdAt: new Date(Date.now() - 13 * 60 * 60 * 1000).toISOString() },
        { authorName: "Fellow Survivor", content: "Healing isn't linear - this truth needs to be said more. You're not alone.", createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() },
        { authorName: "Sending Love", content: "Holding space for you today. You've come so far.", createdAt: new Date(Date.now() - 11 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 8,
      authorName: "Meditation Newbie",
      content: "Day 30 of consistent meditation! Started with just 3 minutes, now up to 15. The changes have been subtle but profound: I'm less reactive, more present, and my anxiety scores have dropped from 8/10 to 4/10. If you're thinking about starting, my advice: start smaller than you think you need to. Progress over perfection!",
      tags: ["meditation", "mindfulness", "consistency", "progress"],
      createdAt: new Date(Date.now() - 16 * 60 * 60 * 1000).toISOString(),
      likes: ["user31", "user32", "user33", "user34"],
      comments: [
        { authorName: "Zen Master", content: "Congratulations! The consistency is what creates the magic.", createdAt: new Date(Date.now() - 15 * 60 * 60 * 1000).toISOString() },
        { authorName: "Trying Again", content: "I keep quitting after day 3. Your 'start smaller' tip clicked!", createdAt: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString() },
        { authorName: "Curious", content: "What app do you use? Looking to start!", createdAt: new Date(Date.now() - 13 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 9,
      authorName: "LGBTQ+ Mental Health",
      content: "Finding a therapist who gets it changed everything. As a trans person, I spent years educating providers about basic terminology and respect. Now I have someone who understands intersectionality and doesn't pathologize my identity. If you're part of the LGBTQ+ community, you deserve care that affirms who you are. Resources exist!",
      tags: ["lgbtq", "therapy", "affirming-care", "identity"],
      createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
      likes: ["user35", "user36", "user37", "user38", "user39", "user40"],
      comments: [
        { authorName: "Seen and Heard", content: "This representation matters so much. Thank you for sharing.", createdAt: new Date(Date.now() - 17 * 60 * 60 * 1000).toISOString() },
        { authorName: "Ally Learning", content: "Important reminder for providers and allies alike.", createdAt: new Date(Date.now() - 16 * 60 * 60 * 1000).toISOString() },
        { authorName: "Questioning Youth", content: "This gives me hope. Thank you.", createdAt: new Date(Date.now() - 15 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 10,
      authorName: "Creative Expression",
      content: "Art therapy saved me when words failed. During my darkest depression, painting became my language. Today I finished this piece representing my journey - dark chaotic strokes giving way to color and light. You don't have to be 'good' at art to benefit. Just the act of creating can be healing. What creative outlets help you process emotions?",
      tags: ["art-therapy", "creativity", "expression", "depression"],
      createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
      likes: ["user41", "user42", "user43"],
      comments: [
        { authorName: "Fellow Artist", content: "Art as therapy is so real. Would love to see your piece!", createdAt: new Date(Date.now() - 19 * 60 * 60 * 1000).toISOString() },
        { authorName: "Can't Draw", content: "I stick to journaling but love this perspective!", createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString() },
        { authorName: "Music Healer", content: "Same with music! Sometimes melody says what words can't.", createdAt: new Date(Date.now() - 17 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 11,
      authorName: "Body Image Journey",
      content: "Today I looked in the mirror and felt neutral instead of hateful. For anyone struggling with body image and eating disorders: recovery looks different for everyone. Some days it's intuitive eating, others it's just getting through the meal. Your worth is not measured by your weight. You deserve nourishment and peace. Healing is possible.",
      tags: ["body-image", "eating-disorders", "recovery", "self-worth"],
      createdAt: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
      likes: ["user44", "user45", "user46", "user47", "user48", "user49", "user50"],
      comments: [
        { authorName: "In Recovery Too", content: "Neutral is HUGE! Celebrate that milestone!", createdAt: new Date(Date.now() - 21 * 60 * 60 * 1000).toISOString() },
        { authorName: "Dietitian Friend", content: "This wisdom needs to be shared everywhere. Thank you.", createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString() },
        { authorName: "Still Fighting", content: "Reading this through tears. Needed to hear this today.", createdAt: new Date(Date.now() - 19 * 60 * 60 * 1000).toISOString() }
      ]
    },
    {
      id: 12,
      authorName: "Grief Support",
      content: "It's been 8 months since losing my mom. Someone told me grief comes in waves, but nobody mentioned the undertow. Some days I'm fine, others I'm drowning in missing her. To anyone grieving: your timeline is yours. There's no 'moving on' - there's only learning to carry the love differently. Be gentle with yourself.",
      tags: ["grief", "loss", "bereavement", "self-compassion"],
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      likes: ["user51", "user52", "user53", "user54"],
      comments: [
        { authorName: "Holding Space", content: "The undertow metaphor is perfect. I'm so sorry for your loss.", createdAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString() },
        { authorName: "Also Grieving", content: "2 years for me and some days still knock me down. Thank you for this.", createdAt: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString() },
        { authorName: "Mom's Angel", content: "She's proud of you for sharing this and helping others.", createdAt: new Date(Date.now() - 21 * 60 * 60 * 1000).toISOString() }
      ]
    }
  ];
  
  renderPosts();
  updateStats();
}

function renderPosts() {
  let filteredPosts = posts.filter(post => {
    const contentMatch = post.content ? post.content.toLowerCase().includes(searchQuery) : false;
    const authorMatch = post.authorName ? post.authorName.toLowerCase().includes(searchQuery) : false;
    const tagMatch = post.tags ? post.tags.some(tag => tag.toLowerCase().includes(searchQuery)) : false;
    
    const matchesSearch = !searchQuery || contentMatch || authorMatch || tagMatch;
    const matchesTopic = currentTopic === 'all' || (post.tags && post.tags.some(tag => tag.toLowerCase().includes(currentTopic)));
    
    return matchesSearch && matchesTopic;
  });

  // Sort posts
  filteredPosts.sort((a, b) => {
    const likesA = a.likes ? a.likes.length : 0;
    const likesB = b.likes ? b.likes.length : 0;
    const commentsA = a.comments ? a.comments.length : 0;
    const commentsB = b.comments ? b.comments.length : 0;

    switch(currentSort) {
      case 'popular':
        return likesB - likesA;
      case 'trending':
        return (likesB + commentsB) - (likesA + commentsA);
      case 'recent':
      default:
        return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  const postsToShow = filteredPosts.slice(0, currentPage * postsPerPage);

  const feedHtml = postsToShow.map(post => {
    const timeAgo = getTimeAgo(new Date(post.createdAt));
    const authorInitials = getInitials(post.authorName || 'Anonymous');
    const tagsHtml = (post.tags || []).map(tag => `<span class="post-tag" onclick="searchTag('${tag}')">${tag}</span>`).join('');
    
    // Check if current user liked this
    const isLiked = currentUserId && post.likes && post.likes.includes(currentUserId);
    const likeClass = isLiked ? 'liked' : '';
    const likeIcon = isLiked ? 'fas fa-heart' : 'far fa-heart';
    
    const commentsHtml = renderComments(post);

    return `
      <div class="post-card">
        <div class="post-header">
          <div class="post-avatar">${authorInitials}</div>
          <div class="post-author-info">
            <div class="post-author">${escapeHtml(post.authorName || 'Anonymous')}</div>
            <div class="post-time">${timeAgo}</div>
          </div>
        </div>
        <div class="post-content">
          ${escapeHtml(post.content)}
        </div>
        <div class="post-tags">
          ${tagsHtml}
        </div>
        <div class="post-actions">
          <button class="post-action-btn ${likeClass}" onclick="likePost('${post._id}')">
            <i class="${likeIcon}"></i> ${post.likes ? post.likes.length : 0}
          </button>
          <button class="post-action-btn" onclick="toggleComments('${post._id}')">
            <i class="far fa-comment"></i> ${post.comments ? post.comments.length : 0}
          </button>
          <button class="post-action-btn" onclick="sharePost('${post._id}')">
            <i class="far fa-share-square"></i> Share
          </button>
        </div>
        <div class="comments-section" id="comments-${post._id}" style="display: none; margin-top: 15px; border-top: 1px solid #f0f0f0; padding-top: 15px;">
          ${commentsHtml}
          <div class="mt-3 d-flex gap-2">
            <input type="text" id="comment-input-${post._id}" class="form-control" placeholder="Write a comment..." style="border-radius: 20px;">
            <button class="btn btn-primary" onclick="addComment('${post._id}')" style="border-radius: 20px; padding: 6px 15px; margin-left: 10px;">Post</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (filteredPosts.length === 0) {
    $('#postsFeed').html('<div class="text-center text-muted py-5">No posts found matching your criteria.</div>');
    $('#loadMoreContainer').hide();
  } else {
    $('#postsFeed').html(feedHtml);
    if (filteredPosts.length > currentPage * postsPerPage) {
      $('#loadMoreContainer').show();
    } else {
      $('#loadMoreContainer').hide();
    }
  }
}

function renderComments(post) {
  if (!post.comments || post.comments.length === 0) return '<div class="text-muted small">No comments yet. Be the first!</div>';
  
  return post.comments.map(comment => `
    <div style="background: #f8f9fa; padding: 10px 15px; border-radius: 12px; margin-bottom: 8px;">
      <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
        <span style="font-weight: 600; font-size: 0.85rem;">${escapeHtml(comment.userName || 'Anonymous')}</span>
        <span style="font-size: 0.75rem; color: #888;">${getTimeAgo(new Date(comment.createdAt))}</span>
      </div>
      <div style="font-size: 0.9rem; color: #444;">${escapeHtml(comment.text)}</div>
    </div>
  `).join('');
}

// Interactivity Functions
window.openPostModal = function() {
  if (!localStorage.getItem('token')) {
    showNotification('Please login to create a post!', 'warning');
    setTimeout(() => window.location.href = './Login.html', 1500);
    return;
  }
  $('#postModal').modal('show');
};

window.submitPost = async function() {
  const authorName = $('#postAuthor').val().trim() || 'Anonymous';
  const content = $('#postContent').val().trim();
  const tagsStr = $('#postTags').val().trim();
  
  if (!content) {
    showNotification('Please write something to post...', 'warning');
    return;
  }

  const tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(t => t) : [];
  const token = localStorage.getItem('token');

  try {
    const res = await fetch('http://localhost:4000/api/community', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ content, authorName, tags })
    });
    const data = await res.json();
    
    if (data.success) {
      $('#postForm')[0].reset();
      $('#postModal').modal('hide');
      showNotification('Your post has been shared!', 'success');
      fetchPosts(); // Refresh feed
    } else {
      showNotification(data.error || 'Failed to create post', 'danger');
    }
  } catch (err) {
    showNotification('Server error', 'danger');
  }
};

window.likePost = async function(postId) {
  if (!localStorage.getItem('token')) {
    showNotification('Please login to like posts!', 'warning');
    return;
  }

  try {
    const res = await fetch(`http://localhost:4000/api/community/${postId}/support`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    const data = await res.json();
    if (data.success) {
      // Update local state and re-render efficiently or just re-fetch
      const postIndex = posts.findIndex(p => p._id === postId);
      if (postIndex !== -1) {
        posts[postIndex] = data.data;
        renderPosts();
      }
    }
  } catch (err) {
    console.error('Like failed', err);
  }
};

window.toggleComments = function(postId) {
  $(`#comments-${postId}`).slideToggle();
};

window.addComment = async function(postId) {
  if (!localStorage.getItem('token')) {
    showNotification('Please login to comment!', 'warning');
    return;
  }

  const inputEl = $(`#comment-input-${postId}`);
  const text = inputEl.val().trim();
  
  if (!text) return;

  try {
    const res = await fetch(`http://localhost:4000/api/community/${postId}/comment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ text })
    });
    
    const data = await res.json();
    if (data.success) {
      inputEl.val('');
      const postIndex = posts.findIndex(p => p._id === postId);
      if (postIndex !== -1) {
        posts[postIndex] = data.data;
        renderPosts();
        $(`#comments-${postId}`).show(); // ensure it stays open
      }
    }
  } catch (err) {
    console.error('Comment failed', err);
  }
};

window.searchTag = function(tag) {
  $('#searchPosts').val(tag);
  searchQuery = tag.toLowerCase();
  renderPosts();
};

window.sharePost = function(postId) {
  navigator.clipboard.writeText(window.location.origin + window.location.pathname + "?post=" + postId)
    .then(() => showNotification('Post link copied to clipboard!', 'success'))
    .catch(() => showNotification('Failed to copy link', 'warning'));
};

function updateStats() {
  $('#totalPosts').text(posts.length);
  const totalLikes = posts.reduce((sum, post) => sum + (post.likes ? post.likes.length : 0), 0);
  const totalComments = posts.reduce((sum, post) => sum + (post.comments ? post.comments.length : 0), 0);
  $('#totalLikes').text(totalLikes);
  $('#totalComments').text(totalComments);
}

// Utility Functions
function getTimeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " mins ago";
  return Math.floor(seconds) + " seconds ago";
}

function getInitials(name) {
  return name.charAt(0).toUpperCase();
}

function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return unsafe
       .replace(/&/g, "&amp;")
       .replace(/</g, "&lt;")
       .replace(/>/g, "&gt;")
       .replace(/"/g, "&quot;")
       .replace(/'/g, "&#039;");
}

function showNotification(message, type = 'info') {
  const colors = {
    success: '#4caf50',
    info: '#2196f3',
    warning: '#ff9800',
    danger: '#f44336'
  };
  
  const notification = $(`
    <div style="position: fixed; top: 20px; right: 20px; background: white; border-left: 4px solid ${colors[type]}; padding: 15px 25px; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); z-index: 1050; display: none; align-items: center; gap: 10px;">
      <span style="font-weight: 500; color: #333;">${message}</span>
    </div>
  `);
  
  $('body').append(notification);
  notification.fadeIn(300);
  
  setTimeout(() => {
    notification.fadeOut(300, function() {
      $(this).remove();
    });
  }, 3000);
}
