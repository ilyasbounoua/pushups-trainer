export type GuideSection = {
  id: 'technique' | 'easier' | 'warmup' | 'faq';
  title: string;
  intro?: string;
  items: { title: string; text: string }[];
};

export const GUIDE: GuideSection[] = [
  {
    id: 'technique',
    title: 'The push-up',
    intro: 'It works your chest, shoulders and triceps, while your core keeps you straight.',
    items: [
      {
        title: 'Hands',
        text: 'Flat on the floor under your shoulders, or a little wider. Fingers point forward.',
      },
      {
        title: 'Body',
        text: 'One straight line from head to heels. Tighten your belly and glutes so your hips neither sag nor stick up.',
      },
      {
        title: 'Down',
        text: 'Bend your elbows, keeping them at an angle to your body rather than straight out. Go down until your chest almost touches the floor.',
      },
      {
        title: 'Up',
        text: 'Push the floor away until your arms are straight, without locking your elbows hard.',
      },
      {
        title: 'Breathing',
        text: 'Breathe in on the way down, and out on the way up.',
      },
    ],
  },
  {
    id: 'easier',
    title: 'Too hard?',
    intro: 'Start with an easier version. Count it the same way, and switch when it feels light.',
    items: [
      {
        title: 'On your knees',
        text: 'Same movement, with your knees on something soft. Keep a straight line from head to knees.',
      },
      {
        title: 'Hands raised',
        text: 'Put your hands on a wall, a table or a stable bench. The higher your hands, the easier it gets.',
      },
      {
        title: 'Only the way down',
        text: 'Lower yourself as slowly as you can, then come back up using your knees.',
      },
    ],
  },
  {
    id: 'warmup',
    title: 'Warm-up',
    intro: 'About five minutes. Move smoothly, and stop if anything hurts.',
    items: [
      { title: 'March on the spot', text: 'One minute, swinging your arms.' },
      { title: 'Wrists', text: 'Ten slow circles each way, then gently stretch your palms.' },
      { title: 'Shoulders', text: 'Ten rolls back and ten forward. Then raise your arms out to the sides and overhead, ten times.' },
      { title: 'Elbows', text: 'Bend and straighten your arms 15 times.' },
      { title: 'Upper back', text: 'Hug yourself, then open your arms wide. Repeat 12 times.' },
      { title: 'Trunk', text: 'Turn slowly from side to side, ten times each.' },
      { title: 'Easy push-ups', text: 'Five against a wall or on your knees.' },
    ],
  },
  {
    id: 'faq',
    title: 'Questions',
    items: [
      {
        title: 'Do I have to warm up?',
        text: 'It is strongly advised. Cold wrists and shoulders get hurt more easily.',
      },
      {
        title: 'Do I have to take the rest days?',
        text: 'Muscles grow stronger while they recover, so try to. You can start early if you feel fresh, or wait longer if you are sore.',
      },
      {
        title: 'Do I have to use the whole rest between sets?',
        text: 'No. Skip it when you are ready, but short rests make the last sets much harder.',
      },
      {
        title: 'What if I cannot finish a set?',
        text: 'Set the number you really did with the minus button. At the end, choose "Repeat it" or "Too hard".',
      },
      {
        title: 'When should I stop?',
        text: 'Stop if you feel sharp pain, dizziness or chest pain, and see a doctor. Ask one first if you have a health condition.',
      },
    ],
  },
];
