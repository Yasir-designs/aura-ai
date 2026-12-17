/* Content for the Aura prototype. All of it is sample data. */
(function () {
  const R = {
    recipes:
`Here are three recipes packed with protein, fibre and flavour:

1. Quinoa salad with avocado, spinach and pomegranate
Full of fibre, antioxidants and healthy fats. Add grilled chicken for about 32 g of protein.
• 1 cup quinoa (cooked)
• 1 ripe avocado (cubed)
• 2 cups fresh spinach leaves
• ½ cup pomegranate seeds
• 2 tbsp olive oil
• 1 tbsp lemon juice

2. Greek yogurt power bowl
• 250 g Greek yogurt
• 1 scoop whey or 30 g granola
• Berries and 1 tsp honey

3. Salmon, sweet potato and greens
• 150 g salmon fillet
• 1 medium sweet potato
• Steamed broccoli with a tahini drizzle

Eat one within two hours of training to help your legs recover.`,
    abs:
`Visible abs come mostly from lower body fat, so harder training helps but food does the heavy lifting. Here's a 20-minute session to make your ab days harder:

• Hanging knee raises · 3 × 12
• Weighted dead bugs · 3 × 10 each side
• Ab wheel rollouts · 3 × 8
• Side plank with reach · 3 × 30 s each side
• Hollow body hold · 3 × 30 s

Add 2 reps or 5 seconds every week. Pair it with a small daily deficit (about 300 kcal) and 1.8 g of protein per kg, and you should see a change in 8 to 12 weeks.`,
    squat:
`Your knees should track over your toes. Three fixes help the most:

• Push your knees out as you lower, like you're spreading the floor
• Widen your stance slightly and turn your toes out 15 to 30°
• Do 2 × 15 banded glute bridges before you squat to wake up your glutes

Film a set from the front next time and I'll check it with you.`,
    fatburn:
`Your 7-day fat burn plan is ready. Today is day 3:

• 20 min HIIT · 40 s on, 20 s off
• 10 min mobility cooldown
• 8,000 steps across the day
• 1,800 kcal with 140 g protein

Tomorrow is lower body strength, then an active recovery walk on day 5.`,
    sleep:
`A better wind-down routine, starting tonight:

• Screens off 45 minutes before bed
• Keep the room dark and at 18 to 19°C
• Try 4-7-8 breathing for five rounds
• No caffeine after 2 PM

You recover faster after 8 hours, so aim for lights out by 10:30 PM.`,
    macros:
`For cutting, aim for about 2 g of protein per kg of body weight. At 72.4 kg that's roughly:

• Protein · 145 g
• Carbs · 160 g
• Fat · 55 g
• Total · about 1,700 kcal

Keep protein high so you hold on to muscle while the scale goes down.`,
    workout:
`Here's a 20-minute full-body session you can do at home:

• 3 min warm-up · jumping jacks and hip circles
• Goblet squats · 3 × 12
• Push-ups · 3 × 10
• Reverse lunges · 3 × 10 each leg
• Plank · 3 × 40 s
• 2 min cooldown stretch

I've saved it to your plans. Tap Start on Home when you're ready.`,
    dinner:
`A 600 kcal dinner that fits today's macros:

Chicken, rice and roasted veg bowl
• 150 g chicken breast
• 120 g cooked basmati rice
• Peppers, courgette and red onion roasted in 1 tbsp olive oil
• A squeeze of lime and some chilli flakes

About 600 kcal · 48 g protein · 62 g carbs · 16 g fat.`,
    progress:
`Here's your month so far:

• 18 workouts completed, 3 more than last month
• Squat strength up 20%
• Weight down 1.2 kg
• Average sleep up 24 minutes

Take a rest day on Saturday so the progress keeps coming.`,
    health:
`Three small habits with big returns this week:

• Drink a glass of water before each meal
• Take a 10-minute walk after lunch
• Get morning daylight within an hour of waking

They help energy, digestion and sleep, which all make training easier.`,
    hello:
`Hey! I'm Aura, your fitness coach. I can plan workouts, suggest meals that fit your macros, check your form and keep you on track.

What would you like to work on today?`,
    fallback:
`Good question. Here's how I'd approach it:

• Start with something you can repeat three times a week
• Log it in Aura so I can adjust as you go
• Check in with me after a week and we'll level up

Tell me a bit more about your schedule and I'll make it specific.`
  };

  const MATCH = [
    ['dinner', ['dinner', 'kcal dinner', 'supper']],
    ['recipes', ['recipe', 'protein', 'meal', 'eat', 'food', 'breakfast', 'lunch', 'snack']],
    ['abs', ['abs', 'six-pack', 'six pack', 'sixpack', 'core', 'belly']],
    ['squat', ['squat', 'form', 'knee', 'technique']],
    ['sleep', ['sleep', 'tired', 'bed', 'rest', 'recover']],
    ['macros', ['macro', 'cutting', 'calorie', 'deficit', 'carb']],
    ['fatburn', ['fat burn', 'lose weight', 'weight loss', 'fat', 'slim']],
    ['progress', ['progress', 'trend', 'stats', 'month', 'review']],
    ['health', ['health', 'tip', 'habit', 'stress', 'water']],
    ['workout', ['workout', 'plan', 'exercise', 'hiit', 'train', 'routine', 'session', 'gym', 'cardio', 'run']],
    ['hello', ['hello', 'hi ', 'hey', 'who are you', 'what can you']]
  ];

  function reply(text) {
    const t = ' ' + String(text).toLowerCase() + ' ';
    for (const [key, words] of MATCH) if (words.some(w => t.includes(w))) return R[key];
    return R.fallback;
  }

  const workouts = [
    { id: 'lower', title: 'Lower body strength', mins: 35, level: 'Intermediate', kcal: 320, cat: 'Strength', icon: 'dumbbell',
      exercises: [
        ['Goblet squat', 12, 'reps', 45, 'Sit back into your heels and keep your chest tall.'],
        ['Romanian deadlift', 10, 'reps', 50, 'Keep your back flat and hinge from the hips.'],
        ['Walking lunges', 16, 'steps', 60, 'Take long steps and keep your front knee over your ankle.'],
        ['Glute bridge', 15, 'reps', 40, 'Squeeze your glutes at the top for a full second.'],
        ['Bulgarian split squat', 10, 'reps', 50, 'Most of your weight stays on the front leg.'],
        ['Calf raises', 20, 'reps', 30, 'Pause at the top and lower slowly.']
      ] },
    { id: 'hiit', title: 'HIIT cardio blast', mins: 20, level: 'Advanced', kcal: 260, cat: 'Cardio', icon: 'flame',
      exercises: [
        ['Jumping jacks', 40, 'sec', 40, 'Stay light on the balls of your feet.'],
        ['Burpees', 12, 'reps', 45, 'Land softly and keep your core tight.'],
        ['Mountain climbers', 40, 'sec', 40, 'Drive your knees towards your chest fast.'],
        ['High knees', 40, 'sec', 40, 'Pump your arms to keep the pace up.'],
        ['Squat jumps', 12, 'reps', 40, 'Explode up and land with soft knees.']
      ] },
    { id: 'mobility', title: 'Morning mobility', mins: 15, level: 'Beginner', kcal: 90, cat: 'Mobility', icon: 'heart',
      exercises: [
        ['Cat-cow', 10, 'reps', 40, 'Move with your breath, slow and controlled.'],
        ["World's greatest stretch", 6, 'each side', 50, 'Reach your top arm all the way to the ceiling.'],
        ['Hip circles', 10, 'each way', 40, 'Keep your upper body still.'],
        ['Thoracic rotations', 8, 'each side', 40, 'Follow your hand with your eyes.']
      ] },
    { id: 'core', title: 'Core & abs burner', mins: 20, level: 'Intermediate', kcal: 180, cat: 'Strength', icon: 'target',
      exercises: [
        ['Dead bugs', 10, 'each side', 45, 'Press your lower back into the floor.'],
        ['Plank', 40, 'sec', 40, 'Squeeze your glutes and breathe.'],
        ['Russian twists', 20, 'reps', 40, 'Rotate from your ribs, not your arms.'],
        ['Hollow hold', 30, 'sec', 30, 'Ribs down, legs long.']
      ] },
    { id: 'yoga', title: 'Evening yoga flow', mins: 25, level: 'Beginner', kcal: 120, cat: 'Yoga', icon: 'moon',
      exercises: [
        ['Child\u2019s pose', 60, 'sec', 60, 'Let your hips sink towards your heels.'],
        ['Downward dog', 45, 'sec', 45, 'Pedal your heels to open your calves.'],
        ['Low lunge', 45, 'each side', 50, 'Lift your chest and soften your shoulders.'],
        ['Supine twist', 45, 'each side', 50, 'Keep both shoulders on the mat.']
      ] },
    { id: 'upper', title: 'Upper body push', mins: 40, level: 'Intermediate', kcal: 300, cat: 'Strength', icon: 'dumbbell',
      exercises: [
        ['Push-ups', 12, 'reps', 45, 'Keep your body in one straight line.'],
        ['Pike push-ups', 10, 'reps', 45, 'Hips high, lower your head between your hands.'],
        ['Chair dips', 12, 'reps', 40, 'Keep your elbows pointing back.'],
        ['Shoulder taps', 20, 'reps', 40, 'Stop your hips from rocking.'],
        ['Diamond push-ups', 8, 'reps', 45, 'Hands together under your chest.']
      ] }
  ];

  const chats = [
    { id: 'recipes', title: 'Post leg-day recipes', when: 'today', time: '9:41',
      messages: [
        { role: 'voice', dur: 30, text: 'Hey Aura, I need a quick favour. Please give me 3 high-protein recipes for after leg day.' },
        { role: 'ai', text: R.recipes }
      ] },
    { id: 'squat', title: 'Fix my squat form', when: 'today', time: '8:12',
      messages: [
        { role: 'user', text: 'My knees cave in when I squat. How do I fix my form?' },
        { role: 'ai', text: R.squat }
      ] },
    { id: 'fatburn', title: '7-day fat burn plan', when: 'week', time: 'Mon',
      messages: [
        { role: 'user', text: 'Build me a 7-day fat burn plan I can do at home.' },
        { role: 'ai', text: R.fatburn }
      ] },
    { id: 'sleep', title: 'Better sleep routine', when: 'week', time: 'Sun',
      messages: [
        { role: 'user', text: 'I keep waking up tired. Can you help me sleep better?' },
        { role: 'ai', text: R.sleep }
      ] },
    { id: 'macros', title: 'Macros for cutting', when: 'week', time: 'Sat',
      messages: [
        { role: 'user', text: 'What macros should I eat while cutting?' },
        { role: 'ai', text: R.macros }
      ] }
  ];

  const inbox = [
    { id: 1, cat: 'Aura', icon: 'orb', title: 'Aura insight', text: 'You recover faster after 8 hours of sleep. Try an earlier night tonight.', time: '9:41', day: 'today', go: 'chat/sleep' },
    { id: 2, cat: 'Workouts', icon: 'clock', title: 'Workout in 1 hour', text: 'Lower body strength starts at 7:00 PM.', time: '8:00', day: 'today', go: 'workout/lower' },
    { id: 3, cat: 'Workouts', icon: 'flame', title: '12-day streak', text: "You're on fire. Keep it going today!", time: '7:30', day: 'today', go: 'progress', pink: true },
    { id: 4, cat: 'Aura', icon: 'dumbbell', title: 'New plan ready', text: 'Your 7-day Fat Burn Plan is waiting.', time: 'Mon', day: 'yesterday', go: 'chat/fatburn' },
    { id: 5, cat: 'Nutrition', icon: 'drop', title: 'Water goal reached', text: '2.5 L logged. Nice work!', time: 'Mon', day: 'yesterday', go: 'nutrition' }
  ];

  const progress = {
    Week: { labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], vals: [34, 64, 26, 70, 54, 0, 0], unit: 'min', delta: '+18% vs last week',
      stats: { weight: ['72.4 kg', '−1.2 kg'], streak: ['12 days', 'Best: 18'], sleep: ['7h 05m', '+24 min'], workouts: ['5 / 6', 'This week'] } },
    Month: { labels: ['W1', 'W2', 'W3', 'W4'], vals: [210, 248, 190, 265], unit: 'min', delta: '+9% vs last month',
      stats: { weight: ['72.4 kg', '−2.1 kg'], streak: ['12 days', 'Best: 18'], sleep: ['7h 02m', '+18 min'], workouts: ['18 / 24', 'This month'] } },
    Year: { labels: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'], vals: [420, 610, 580, 720, 690, 810, 640, 760, 880, 910, 940, 620], unit: 'min', delta: '+32% vs last year',
      stats: { weight: ['72.4 kg', '−6.8 kg'], streak: ['12 days', 'Best: 41'], sleep: ['6h 58m', '+31 min'], workouts: ['184', 'This year'] } }
  };

  const meals = [
    { slot: 'Breakfast', name: 'Greek yogurt bowl', kcal: 420 },
    { slot: 'Lunch', name: 'Quinoa & avocado salad', kcal: 560 },
    { slot: 'Snack', name: 'Protein shake', kcal: 180 }
  ];

  window.DATA = { R, reply, workouts, chats, inbox, progress, meals };
})();
