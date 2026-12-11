export const orderStatuses = ['Pending', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Delivered']

export const mockOrders = [
  {
    id: 'ORD-2024-001',
    date: '2024-11-15',
    customerName: 'Priya Sharma',
    company: 'TechNova Solutions',
    products: 'Bamboo Welcome Hamper x 50',
    quantity: 50,
    total: 57500,
    status: 'Delivered',
    deliveryDate: '2024-11-22',
    address: 'TechNova Solutions, Whitefield, Bangalore - 560066',
    items: [
      { productId: 'p004', name: 'Premium Welcome Hamper Box', qty: 50, unitPrice: 1050, total: 52500 },
      { productId: 'p002', name: 'Artisan Seed Paper Notebook', qty: 50, unitPrice: 100, total: 5000 },
    ],
    tracking: [
      { status: 'Pending', date: '2024-11-15', note: 'Order placed' },
      { status: 'Confirmed', date: '2024-11-15', note: 'Payment confirmed' },
      { status: 'Processing', date: '2024-11-16', note: 'Hampers being assembled' },
      { status: 'Packed', date: '2024-11-19', note: 'All 50 hampers packed and labelled' },
      { status: 'Shipped', date: '2024-11-20', note: 'Dispatched via Blue Dart – AWB#123456' },
      { status: 'Delivered', date: '2024-11-22', note: 'Delivered successfully' },
    ],
  },
  {
    id: 'ORD-2024-002',
    date: '2024-11-28',
    customerName: 'Priya Sharma',
    company: 'TechNova Solutions',
    products: 'Diwali Eco Hamper x 100',
    quantity: 100,
    total: 98000,
    status: 'Shipped',
    deliveryDate: '2024-12-05',
    address: 'TechNova Solutions, Whitefield, Bangalore - 560066',
    items: [
      { productId: 'p006', name: 'Diwali Eco Hamper Collection', qty: 100, unitPrice: 980, total: 98000 },
    ],
    tracking: [
      { status: 'Pending', date: '2024-11-28', note: 'Order placed' },
      { status: 'Confirmed', date: '2024-11-28', note: 'Payment confirmed' },
      { status: 'Processing', date: '2024-11-29', note: 'Assembly in progress' },
      { status: 'Packed', date: '2024-12-02', note: 'All hampers packed' },
      { status: 'Shipped', date: '2024-12-03', note: 'Dispatched via DTDC – AWB#789012' },
    ],
  },
  {
    id: 'ORD-2024-003',
    date: '2024-12-01',
    customerName: 'Priya Sharma',
    company: 'TechNova Solutions',
    products: 'Copper Sipper x 25',
    quantity: 25,
    total: 17375,
    status: 'Processing',
    deliveryDate: '2024-12-10',
    address: 'TechNova Solutions, Whitefield, Bangalore - 560066',
    items: [
      { productId: 'p003', name: 'Copper Infused Sipper Bottle', qty: 25, unitPrice: 695, total: 17375 },
    ],
    tracking: [
      { status: 'Pending', date: '2024-12-01', note: 'Order placed' },
      { status: 'Confirmed', date: '2024-12-01', note: 'Payment confirmed' },
      { status: 'Processing', date: '2024-12-02', note: 'Assembly in progress' },
    ],
  },
]

export const allMockOrders = [
  ...mockOrders,
  {
    id: 'ORD-2024-004',
    date: '2024-12-03',
    customerName: 'Amit Joshi',
    company: 'GreenLeaf Consulting',
    products: 'Executive Leather Journal Set x 15',
    quantity: 15,
    total: 27750,
    status: 'Confirmed',
    deliveryDate: '2024-12-12',
    address: 'GreenLeaf Consulting, Nariman Point, Mumbai - 400021',
    items: [
      { productId: 'p005', name: 'Executive Leather Journal Set', qty: 15, unitPrice: 1850, total: 27750 },
    ],
    tracking: [
      { status: 'Pending', date: '2024-12-03', note: 'Order placed' },
      { status: 'Confirmed', date: '2024-12-03', note: 'Payment confirmed' },
    ],
  },
  {
    id: 'ORD-2024-005',
    date: '2024-12-05',
    customerName: 'Rupa Nair',
    company: 'FinServe India',
    products: 'Bamboo Wellness Kit x 200',
    quantity: 200,
    total: 170000,
    status: 'Pending',
    deliveryDate: '2024-12-18',
    address: 'FinServe India, BKC, Mumbai - 400051',
    items: [
      { productId: 'p001', name: 'Bamboo Wellness Kit', qty: 200, unitPrice: 850, total: 170000 },
    ],
    tracking: [
      { status: 'Pending', date: '2024-12-05', note: 'Order placed' },
    ],
  },
]
