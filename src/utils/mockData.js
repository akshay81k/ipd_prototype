// Utilities for generating mock blockchain/IPFS data

export function generateIPFSHash() {
  const chars = '0123456789abcdef';
  let hash = 'Qm';
  for (let i = 0; i < 44; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
}

export function generateTxHash() {
  const chars = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
}

export function generateCertId() {
  return 'ESG-2024-' + Math.floor(1000 + Math.random() * 9000);
}

export const HARDCODED_USERS = {
  ngo: { password: 'demo', role: 'NGO', displayName: 'NGO User' },
  verifier: { password: 'demo', role: 'Verifier', displayName: 'Verifier' },
  corporate: { password: 'demo', role: 'Corporate', displayName: 'Corporate Buyer' },
  admin: { password: 'demo', role: 'Admin', displayName: 'NCCR Admin' },
};

// Pre-populated listings for marketplace
export const INITIAL_LISTINGS = [
  {
    id: 'PRE-001',
    name: 'Vadhvan Mangrove Patch',
    location: 'Vadhvan, Palghar, Maharashtra',
    ecosystem: 'Mangrove',
    credits: 847,
    price: 850,
    verifiedDate: '2024-03-15',
    status: 'Credits Issued',
    area: 68.3,
    ipfsHash: 'QmVadhvan1234abcdef5678901234567890abcdef12345678',
    txHash: '0xabc123def456aaa111bbb222ccc333ddd444eee555fff666aaa777bbb888ccc',
    ndvi: 0.62,
    ngoUser: 'ngo',
    date: '2024-01-10',
  },
  {
    id: 'PRE-002',
    name: 'Dahanu Seagrass Zone',
    location: 'Dahanu, Palghar, Maharashtra',
    ecosystem: 'Seagrass',
    credits: 340,
    price: 920,
    verifiedDate: '2024-04-20',
    status: 'Credits Issued',
    area: 27.4,
    ipfsHash: 'QmDahanu5678bcdef9012abcdef3456789012345678abcdef',
    txHash: '0xdef456abc123bbb222ccc333ddd444eee555fff666aaa777bbb888ccc999ddd',
    ndvi: 0.51,
    ngoUser: 'ngo',
    date: '2024-02-05',
  },
  {
    id: 'PRE-003',
    name: 'Palghar Salt Marsh',
    location: 'Palghar, Maharashtra',
    ecosystem: 'Salt Marsh',
    credits: 210,
    price: 780,
    verifiedDate: '2024-05-10',
    status: 'Credits Issued',
    area: 16.9,
    ipfsHash: 'QmPalghar9012cdef3456bcde7890abcde1234567890abcd',
    txHash: '0x111aaa222bbb333ccc444ddd555eee666fff777000111222333444555666777',
    ndvi: 0.44,
    ngoUser: 'ngo',
    date: '2024-03-01',
  },
];

// Simulated NDVI monthly data for Jan–Dec 2024
export const NDVI_MONTHLY = [
  { month: 'Jan', baseline: 0.37, current: 0.41 },
  { month: 'Feb', baseline: 0.38, current: 0.44 },
  { month: 'Mar', baseline: 0.36, current: 0.46 },
  { month: 'Apr', baseline: 0.39, current: 0.48 },
  { month: 'May', baseline: 0.37, current: 0.50 },
  { month: 'Jun', baseline: 0.38, current: 0.52 },
  { month: 'Jul', baseline: 0.40, current: 0.54 },
  { month: 'Aug', baseline: 0.39, current: 0.57 },
  { month: 'Sep', baseline: 0.38, current: 0.59 },
  { month: 'Oct', baseline: 0.37, current: 0.61 },
  { month: 'Nov', baseline: 0.38, current: 0.63 },
  { month: 'Dec', baseline: 0.38, current: 0.65 },
];

// Admin bar chart — Credits issued per month
export const CREDITS_PER_MONTH = [
  { month: 'Jan', credits: 0 },
  { month: 'Feb', credits: 0 },
  { month: 'Mar', credits: 847 },
  { month: 'Apr', credits: 340 },
  { month: 'May', credits: 210 },
  { month: 'Jun', credits: 120 },
  { month: 'Jul', credits: 95 },
  { month: 'Aug', credits: 0 },
  { month: 'Sep', credits: 180 },
  { month: 'Oct', credits: 0 },
  { month: 'Nov', credits: 0 },
  { month: 'Dec', credits: 0 },
];

export const MONITORING_LOCATIONS = [
  { name: 'Vadhvan, Palghar', ndvi: 0.62, status: 'Healthy' },
  { name: 'Dahanu Coast', ndvi: 0.51, status: 'Moderate' },
  { name: 'Alibag Mangroves', ndvi: 0.44, status: 'Recovering' },
];

export function getStatusBadge(status) {
  const map = {
    'Pending': 'warning',
    'IPFS Stored': 'info',
    'Verified': 'primary',
    'Credits Issued': 'success',
    'Rejected': 'danger',
  };
  return map[status] || 'secondary';
}

export function formatINR(amount) {
  return '₹' + amount.toLocaleString('en-IN');
}
