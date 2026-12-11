export const aiRecommendations = [
  {
    id: 'rec-001',
    title: 'Eco Wellness Welcome Hamper',
    description: 'A perfectly curated sustainable welcome hamper combining wellness essentials with eco-conscious choices. Ideal for new employee onboarding.',
    totalCost: 1095,
    budgetLeft: 105,
    sustainabilityScore: 94,
    aiExplanation: 'Based on your request for sustainable employee welcome hampers under ₹1,200, I\'ve curated a combination that maximises both impact and sustainability. The bamboo mug + copper bottle dual offering is especially appreciated by employees. These products align with your eco-friendly requirements and have been selected for durability and daily usability.',
    products: [
      { id: 'p001', name: 'Bamboo Wellness Kit', qty: 1, price: 850, image: 'https://images.unsplash.com/photo-1556228578-626de57dbe79?w=300&q=80' },
      { id: 'p002', name: 'Artisan Seed Paper Notebook', qty: 1, price: 245, image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&q=80' },
    ],
    tags: ['Eco-Friendly', 'Zero Plastic', 'Reusable'],
  },
  {
    id: 'rec-002',
    title: 'Premium Welcome Experience Kit',
    description: 'An elevated welcome kit that makes a memorable first-day impression. Features premium sustainable materials with personalisation options.',
    totalCost: 1150,
    budgetLeft: 50,
    sustainabilityScore: 88,
    aiExplanation: 'This hamper is designed around the unboxing experience. The jute tote serves as packaging that employees keep and use daily. The organic tea creates a mindful ritual. All materials are sustainably sourced and I\'ve kept this under ₹1,200 to match your budget.',
    products: [
      { id: 'p004', name: 'Premium Welcome Hamper Box', qty: 1, price: 1150, image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=300&q=80' },
    ],
    tags: ['Premium', 'Eco-Friendly', 'Complete Kit'],
  },
  {
    id: 'rec-003',
    title: 'Mindful Stationery & Wellness Bundle',
    description: 'A thoughtfully assembled bundle focusing on daily work essentials that employees will use and appreciate. Great balance of function and sustainability.',
    totalCost: 870,
    budgetLeft: 330,
    sustainabilityScore: 91,
    aiExplanation: 'If your priority is budget efficiency with high sustainability, this combination works well. The seed paper notebook doubles as a conversation starter and the copper bottle provides long-term health benefits. The remaining budget can be used for custom branding or added products.',
    products: [
      { id: 'p002', name: 'Artisan Seed Paper Notebook', qty: 1, price: 320, image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&q=80' },
      { id: 'p003', name: 'Copper Infused Sipper Bottle', qty: 1, price: 550, image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300&q=80' },
    ],
    tags: ['Budget Friendly', 'Practical', 'Sustainable'],
  },
]

export const chatDemoResponses = {
  greet: 'Hello! I\'m Kotravai Hamper\'s AI gifting assistant. I can help you discover the perfect sustainable corporate gifts, estimate budgets, and curate personalized hampers. What occasion are you planning for?',
  budget: (budget, qty) => `For a budget of ₹${budget} per hamper with ${qty} pieces, I'd recommend our Bamboo Wellness Kit + Artisan Notebook combination. This falls at ₹1,170 per hamper and has a 94% sustainability score. Want me to build a full hamper recommendation?`,
  occasion: (occasion) => `For ${occasion} gifting, I suggest our curated collections. Popular choices include the Diwali Eco Hamper (₹980), Premium Tea Collection (₹620), and the Festive Copper Gift Set (₹1,200). Should I filter by your budget?`,
  default: 'That\'s a great question! Based on your requirements, I can suggest several eco-friendly hamper combinations. Could you share your approximate budget per hamper and the total quantity you need? That will help me give you the most accurate recommendations.',
  products: 'We have over 50 sustainable products across 6 categories. Our top-rated items this month are the Copper Sipper Bottle (★4.9), Bamboo Wellness Kit (★4.8), and Premium Welcome Hamper Box (★4.9). Would you like me to filter by category or budget?',
}
