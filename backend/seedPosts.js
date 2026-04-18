import mongoose from 'mongoose';
import Post from './models/Post.js';
import User from './models/User.js';

const MONGODB_URI = 'mongodb://127.0.0.1:27017/soulzen';

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to DB');

    // Make sure we have at least one user
    let user = await User.findOne();
    if (!user) {
      user = await User.create({
        name: 'Community Helper',
        email: 'helper@soulzen.com',
        password: 'password123'
      });
      console.log('Created dummy user');
    }

    // Create 10 posts
    const samplePosts = [
      {
        content: 'I took a week off social media and my anxiety levels dropped dramatically. The constant comparison and information overload was affecting me more than I realized.',
        authorName: 'Digital Detox',
        tags: ['social media', 'anxiety', 'mindfulness'],
        likes: [user._id, user._id], // Just putting some IDs to simulate likes
        comments: [
          { userName: 'Tech Free', text: 'I do digital detox weekends. It\'s like hitting a reset button for my brain.' },
          { userName: 'Mindful Scroller', text: 'Setting time limits on apps helped me reclaim my mental space.' }
        ]
      },
      {
        content: 'Exercise has been crucial for my mental health recovery. Running, yoga, and strength training help me manage my anxiety and depression symptoms.',
        authorName: 'Fitness Journey',
        tags: ['exercise', 'recovery', 'depression'],
        likes: [user._id],
        comments: [
          { userName: 'Gym Enthusiast', text: 'The endorphin rush from exercise is real! It\'s like natural medicine.' }
        ]
      },
      {
        content: 'I\'ve discovered the connection between nutrition and mental health. Eating whole foods and reducing sugar has helped my mood significantly.',
        authorName: 'Mindful Eater',
        tags: ['nutrition', 'wellness'],
        likes: [],
        comments: []
      },
      {
        content: 'Art therapy has been my lifeline during depression. Creating something beautiful from pain gives me hope. Has anyone else found healing through creative expression?',
        authorName: 'Creative Healer',
        tags: ['art therapy', 'healing'],
        likes: [user._id, user._id, user._id],
        comments: [
          { userName: 'Music Maker', text: 'Playing guitar saved me during my darkest times.' }
        ]
      },
      {
        content: 'Just started meditating using the Peace Box guided sessions. My mind wanders constantly but I\'m learning to be patient with myself. Any tips for beginners?',
        authorName: 'Meditation Beginner',
        tags: ['meditation', 'beginner'],
        likes: [user._id],
        comments: [
          { userName: 'Zen Master', text: 'Wandering mind is normal! Just gently return to your breath.' }
        ]
      },
      {
        content: 'I used to avoid all social situations due to anxiety, but I\'ve been gradually exposing myself and it\'s working. Small victories like going to the grocery store feel huge!',
        authorName: 'Social Anxiety Fighter',
        tags: ['anxiety', 'progress'],
        likes: [user._id, user._id],
        comments: []
      },
      {
        content: 'I started a self-care routine and it\'s transforming my mental health. Daily journaling, walks in nature, and setting boundaries has made such a difference.',
        authorName: 'Self-Care Warrior',
        tags: ['self-care', 'routine'],
        likes: [],
        comments: [
          { userName: 'Nature Lover', text: 'Being in nature is my go-to self-care.' }
        ]
      },
      {
        content: 'I\'m experiencing severe burnout from my job. The pressure is overwhelming and I feel like I\'m failing at everything. How do you cope with work-related stress?',
        authorName: 'Work Burnout',
        tags: ['work', 'stress'],
        likes: [user._id],
        comments: [
          { userName: 'Career Changer', text: 'I took a mental health day and it saved my sanity.' }
        ]
      },
      {
        content: 'I haven\'t slept well in weeks due to racing thoughts at night. The Peace Box music helps but I need more strategies. What do you do when your mind won\'t shut off?',
        authorName: 'Sleep Struggler',
        tags: ['sleep', 'anxiety'],
        likes: [user._id, user._id],
        comments: [
          { userName: 'Night Owl', text: 'I write down all my worries before bed.' }
        ]
      },
      {
        content: 'Today I finally took the first step and reached out to a therapist. It was scary but I feel proud of myself. Remember, seeking help is a sign of strength!',
        authorName: 'Hopeful Soul',
        tags: ['therapy', 'milestone'],
        likes: [user._id, user._id, user._id, user._id],
        comments: [
          { userName: 'Supportive Friend', text: 'Congratulations on taking this important step!' }
        ]
      }
    ];

    for (const postData of samplePosts) {
      await Post.create({
        ...postData,
        author: user._id
      });
    }

    console.log('Successfully seeded 10 posts!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
