// Sample realistic seed data to demonstrate live flow out of the box
const DEFAULT_PROVIDERS = [
  {
    id: 'provider-1',
    role: 'provider',
    name: 'Green Leaf Executive Hostel & Mess',
    email: 'mess@greenleaf.org',
    phone: '9876543210',
    address: 'Near Tech Park, 4th Cross, Indiranagar, Bengaluru',
    lat: 12.9716,
    lng: 77.6412,
    emailVerified: true,
    phoneVerified: true,
  },
  {
    id: 'provider-2',
    role: 'provider',
    name: 'Grand Royal Banquet & Hotel',
    email: 'events@grandroyal.com',
    phone: '9845123456',
    address: 'MG Road Central, Bengaluru',
    lat: 12.9752,
    lng: 77.6067,
    emailVerified: true,
    phoneVerified: true,
  }
];

const DEFAULT_NGOS = [
  {
    id: 'ngo-1',
    role: 'ngo',
    name: 'Robin Hood Food Relief Trust',
    email: 'contact@robinhoodtrust.org',
    phone: '9123456780',
    area: 'Indiranagar & Central Bengaluru',
    lat: 12.9784,
    lng: 77.6408,
    emailVerified: true,
    phoneVerified: true,
  },
  {
    id: 'ngo-2',
    role: 'ngo',
    name: 'FeedHunger Foundation',
    email: 'helpline@feedhunger.org',
    phone: '9988776655',
    area: 'Koramangala & HSR',
    lat: 12.9352,
    lng: 77.6245,
    emailVerified: true,
    phoneVerified: true,
  }
];

// Helper to get future date ISO string
const getFutureTime = (hoursFromNow) => {
  const d = new Date();
  d.setHours(d.getHours() + hoursFromNow);
  return d.toISOString();
};

const getPastTime = (hoursAgo) => {
  const d = new Date();
  d.setHours(d.getHours() - hoursAgo);
  return d.toISOString();
};

const DEFAULT_POSTS = [
  {
    id: 'post-101',
    providerId: 'provider-1',
    providerName: 'Green Leaf Executive Hostel & Mess',
    items: [
      { name: 'Steamed Rice', quantity: '8', unit: 'kg' },
      { name: 'Toor Dal Sambar with Drumstick', quantity: '6', unit: 'litres' },
      { name: 'Wheat Phulka / Roti', quantity: '45', unit: 'pieces' },
      { name: 'Mixed Veg Poriyal (Dry Sabzi)', quantity: '4', unit: 'kg' }
    ],
    totalQuantity: 'Around 35 - 40 people',
    foodType: 'veg',
    safeUntil: getFutureTime(4), // Valid for next 4 hours
    pickupLocation: {
      address: 'Green Leaf Mess, Backside Kitchen Gate, Indiranagar, Bengaluru',
      lat: 12.9716,
      lng: 77.6412
    },
    contactPhone: '9876543210',
    notes: 'Food was prepared at 12:30 PM for hostel lunch. Cleanly packed in large stainless steel containers. Please bring transport boxes or buckets.',
    status: 'Available', // 'Available' | 'Claimed' | 'Collected' | 'Expired'
    claimedBy: null,
    createdAt: getPastTime(1)
  },
  {
    id: 'post-102',
    providerId: 'provider-2',
    providerName: 'Grand Royal Banquet & Hotel',
    items: [
      { name: 'Vegetable Dum Biryani', quantity: '15', unit: 'kg' },
      { name: 'Mirchi Ka Salan & Raita', quantity: '5', unit: 'litres' },
      { name: 'Gulab Jamun Dessert', quantity: '30', unit: 'pieces' }
    ],
    totalQuantity: 'Around 50 - 60 people',
    foodType: 'veg',
    safeUntil: getFutureTime(6),
    pickupLocation: {
      address: 'Grand Royal Banquet Loading Dock, MG Road Central, Bengaluru',
      lat: 12.9752,
      lng: 77.6067
    },
    contactPhone: '9845123456',
    notes: 'Corporate conference lunch surplus. Untouched, maintained under thermal insulation.',
    status: 'Available',
    claimedBy: null,
    createdAt: getPastTime(2)
  },
  {
    id: 'post-103',
    providerId: 'provider-1',
    providerName: 'Green Leaf Executive Hostel & Mess',
    items: [
      { name: 'Idli with Coconut Chutney', quantity: '60', unit: 'pieces' },
      { name: 'Veg Upma', quantity: '5', unit: 'kg' }
    ],
    totalQuantity: 'Around 25 people',
    foodType: 'veg',
    safeUntil: getPastTime(2), // Expired
    pickupLocation: {
      address: 'Green Leaf Mess, 4th Cross, Indiranagar, Bengaluru',
      lat: 12.9716,
      lng: 77.6412
    },
    contactPhone: '9876543210',
    notes: 'Breakfast batch.',
    status: 'Expired',
    claimedBy: null,
    createdAt: getPastTime(8)
  },
  {
    id: 'post-104',
    providerId: 'provider-2',
    providerName: 'Grand Royal Banquet & Hotel',
    items: [
      { name: 'Chicken Curry & Naan', quantity: '20', unit: 'plates' },
      { name: 'Jeera Pulao', quantity: '6', unit: 'kg' }
    ],
    totalQuantity: 'Around 25 people',
    foodType: 'non-veg',
    safeUntil: getFutureTime(2),
    pickupLocation: {
      address: 'Grand Royal Banquet Loading Dock, MG Road, Bengaluru',
      lat: 12.9752,
      lng: 77.6067
    },
    contactPhone: '9845123456',
    notes: 'Collected yesterday evening by Robin Hood Trust volunteers.',
    status: 'Collected',
    claimedBy: {
      ngoId: 'ngo-1',
      ngoName: 'Robin Hood Food Relief Trust',
      claimedAt: getPastTime(14),
      collectedAt: getPastTime(12),
      phone: '9123456780',
      email: 'contact@robinhoodtrust.org'
    },
    createdAt: getPastTime(16)
  }
];

export { DEFAULT_PROVIDERS, DEFAULT_NGOS, DEFAULT_POSTS };
