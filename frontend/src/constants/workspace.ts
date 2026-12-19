export type ArtworkType =
  | 'wellbeing'
  | 'rewards'
  | 'support'
  | 'growth'

export interface WorkspaceCategory {
  id: string
  number: string
  category: string
  title: string
  description: string
  question: string
  artwork: ArtworkType
  className: string
  wide: boolean
}

export const workspaceCategories: WorkspaceCategory[] = [
  {
    id: 'leave',
    number: '01',
    category: 'Wellbeing',
    title: 'Life beyond work.',
    description: 'Leave, holidays & flexibility',
    question: 'How many annual leave days do employees get?',
    artwork: 'wellbeing',
    className: 'bg-sage text-sage-foreground',
    wide: true,
  },
  {
    id: 'benefits',
    number: '02',
    category: 'Rewards',
    title: 'Know your worth.',
    description: 'Salary & employee benefits',
    question: 'When is my monthly salary credited?',
    artwork: 'rewards',
    className: 'bg-sand text-sand-foreground',
    wide: false,
  },
  {
    id: 'support',
    number: '03',
    category: 'Support',
    title: 'Stay connected.',
    description: 'IT & technical support',
    question: 'How do I resolve VPN error ERR-4031?',
    artwork: 'support',
    className: 'bg-lavender text-lavender-foreground',
    wide: false,
  },
  {
    id: 'growth',
    number: '04',
    category: 'Development',
    title: 'Never stop growing.',
    description: 'Invest in your professional journey.',
    question: 'What is the annual learning budget?',
    artwork: 'growth',
    className: 'bg-[#252b23] text-[#f0f2ea]',
    wide: true,
  },
]

export const suggestedQuestions = [
  'How many annual leave days do I get?',
  'What is my annual learning budget?',
  'How do I resolve VPN error ERR-4031?',
  'What are the core collaboration hours?',
]
