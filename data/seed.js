// Seed data — Restaurants, Menu, Riders, City Graph

const RESTAURANTS = [
    { id: 'r1', name: 'Pizza Paradise', cuisine: 'Italian', rating: 4.5, orders: 3200, location: { lat: 28.4595, lng: 77.0266 }, area: 'Sector 29', deliveryTime: '25-30 min', image: 'pizza' },
    { id: 'r2', name: 'Burger Barn', cuisine: 'American', rating: 4.2, orders: 2800, location: { lat: 28.4650, lng: 77.0300 }, area: 'Sector 14', deliveryTime: '20-25 min', image: 'burger' },
    { id: 'r3', name: 'Tandoori Nights', cuisine: 'North Indian', rating: 4.7, orders: 5100, location: { lat: 28.4700, lng: 77.0350 }, area: 'DLF Phase 3', deliveryTime: '30-35 min', image: 'indian' },
    { id: 'r4', name: 'Dragon Wok', cuisine: 'Chinese', rating: 4.3, orders: 2400, location: { lat: 28.4550, lng: 77.0200 }, area: 'Sector 56', deliveryTime: '25-30 min', image: 'chinese' },
    { id: 'r5', name: 'Biryani Blues', cuisine: 'Hyderabadi', rating: 4.8, orders: 6200, location: { lat: 28.4620, lng: 77.0280 }, area: 'Sector 29', deliveryTime: '35-40 min', image: 'biryani' },
    { id: 'r6', name: 'Pasta Point', cuisine: 'Italian', rating: 4.1, orders: 1900, location: { lat: 28.4680, lng: 77.0320 }, area: 'Golf Course Road', deliveryTime: '20-25 min', image: 'pasta' },
    { id: 'r7', name: 'Dosa Factory', cuisine: 'South Indian', rating: 4.4, orders: 3500, location: { lat: 28.4570, lng: 77.0240 }, area: 'Sector 43', deliveryTime: '15-20 min', image: 'dosa' },
    { id: 'r8', name: 'Momos Mania', cuisine: 'Tibetan', rating: 4.0, orders: 2100, location: { lat: 28.4630, lng: 77.0310 }, area: 'Sector 15', deliveryTime: '15-20 min', image: 'momos' },
    { id: 'r9', name: 'Roll Republic', cuisine: 'Street Food', rating: 4.3, orders: 2700, location: { lat: 28.4610, lng: 77.0250 }, area: 'Huda Market', deliveryTime: '10-15 min', image: 'rolls' },
    { id: 'r10', name: 'Ice Cream Dreams', cuisine: 'Desserts', rating: 4.6, orders: 4100, location: { lat: 28.4660, lng: 77.0290 }, area: 'Sector 29', deliveryTime: '15-20 min', image: 'icecream' },
    { id: 'r11', name: 'Punjabi Dhaba', cuisine: 'Punjabi', rating: 4.5, orders: 3800, location: { lat: 28.4590, lng: 77.0220 }, area: 'Sector 47', deliveryTime: '25-30 min', image: 'punjabi' },
    { id: 'r12', name: 'Sushi Station', cuisine: 'Japanese', rating: 4.4, orders: 1500, location: { lat: 28.4710, lng: 77.0370 }, area: 'Cyber Hub', deliveryTime: '30-35 min', image: 'sushi' },
    { id: 'r13', name: 'Pita Pocket', cuisine: 'Lebanese', rating: 4.2, orders: 1800, location: { lat: 28.4640, lng: 77.0330 }, area: 'MG Road', deliveryTime: '20-25 min', image: 'lebanese' },
    { id: 'r14', name: 'Chai & Snacks', cuisine: 'Cafe', rating: 4.6, orders: 4500, location: { lat: 28.4580, lng: 77.0260 }, area: 'Sector 29', deliveryTime: '10-15 min', image: 'cafe' },
    { id: 'r15', name: 'Pizza Express', cuisine: 'Italian', rating: 4.3, orders: 2600, location: { lat: 28.4670, lng: 77.0340 }, area: 'Galleria Market', deliveryTime: '25-30 min', image: 'pizza' },
];

const MENUS = {
    r1: [
        { id: 'm1', name: 'Margherita Pizza', price: 199, category: 'Pizza', veg: true, rating: 4.5, prepTime: 15 },
        { id: 'm2', name: 'Pepperoni Pizza', price: 299, category: 'Pizza', veg: false, rating: 4.6, prepTime: 18 },
        { id: 'm3', name: 'Farmhouse Pizza', price: 349, category: 'Pizza', veg: true, rating: 4.4, prepTime: 20 },
        { id: 'm4', name: 'Garlic Bread', price: 129, category: 'Sides', veg: true, rating: 4.2, prepTime: 8 },
        { id: 'm5', name: 'Pasta Alfredo', price: 249, category: 'Pasta', veg: true, rating: 4.3, prepTime: 12 },
    ],
    r2: [
        { id: 'm6', name: 'Classic Burger', price: 149, category: 'Burger', veg: false, rating: 4.3, prepTime: 10 },
        { id: 'm7', name: 'Cheese Burger', price: 179, category: 'Burger', veg: false, rating: 4.5, prepTime: 12 },
        { id: 'm8', name: 'Veggie Burger', price: 139, category: 'Burger', veg: true, rating: 4.1, prepTime: 10 },
        { id: 'm9', name: 'French Fries', price: 99, category: 'Sides', veg: true, rating: 4.0, prepTime: 8 },
        { id: 'm10', name: 'Chicken Wings', price: 199, category: 'Starters', veg: false, rating: 4.4, prepTime: 15 },
    ],
    r3: [
        { id: 'm11', name: 'Butter Chicken', price: 299, category: 'Main', veg: false, rating: 4.8, prepTime: 20 },
        { id: 'm12', name: 'Paneer Tikka', price: 249, category: 'Starters', veg: true, rating: 4.6, prepTime: 15 },
        { id: 'm13', name: 'Dal Makhani', price: 199, category: 'Main', veg: true, rating: 4.5, prepTime: 18 },
        { id: 'm14', name: 'Naan', price: 49, category: 'Breads', veg: true, rating: 4.3, prepTime: 5 },
        { id: 'm15', name: 'Chicken Tikka', price: 279, category: 'Starters', veg: false, rating: 4.7, prepTime: 15 },
    ],
    r4: [
        { id: 'm16', name: 'Hakka Noodles', price: 179, category: 'Noodles', veg: true, rating: 4.2, prepTime: 12 },
        { id: 'm17', name: 'Manchurian', price: 199, category: 'Starters', veg: true, rating: 4.3, prepTime: 15 },
        { id: 'm18', name: 'Fried Rice', price: 169, category: 'Rice', veg: true, rating: 4.1, prepTime: 12 },
        { id: 'm19', name: 'Spring Rolls', price: 149, category: 'Starters', veg: true, rating: 4.0, prepTime: 10 },
        { id: 'm20', name: 'Chilli Chicken', price: 229, category: 'Main', veg: false, rating: 4.4, prepTime: 18 },
    ],
    r5: [
        { id: 'm21', name: 'Chicken Biryani', price: 249, category: 'Biryani', veg: false, rating: 4.9, prepTime: 25 },
        { id: 'm22', name: 'Veg Biryani', price: 199, category: 'Biryani', veg: true, rating: 4.5, prepTime: 22 },
        { id: 'm23', name: 'Mutton Biryani', price: 349, category: 'Biryani', veg: false, rating: 4.8, prepTime: 30 },
        { id: 'm24', name: 'Raita', price: 49, category: 'Sides', veg: true, rating: 4.2, prepTime: 3 },
        { id: 'm25', name: 'Kebab Platter', price: 299, category: 'Starters', veg: false, rating: 4.6, prepTime: 18 },
    ],
    r6: [
        { id: 'm26', name: 'Penne Arrabiata', price: 229, category: 'Pasta', veg: true, rating: 4.2, prepTime: 12 },
        { id: 'm27', name: 'Carbonara', price: 279, category: 'Pasta', veg: false, rating: 4.4, prepTime: 15 },
        { id: 'm28', name: 'Bruschetta', price: 149, category: 'Starters', veg: true, rating: 4.1, prepTime: 8 },
    ],
    r7: [
        { id: 'm29', name: 'Masala Dosa', price: 99, category: 'Dosa', veg: true, rating: 4.5, prepTime: 10 },
        { id: 'm30', name: 'Idli Sambar', price: 79, category: 'Breakfast', veg: true, rating: 4.3, prepTime: 8 },
        { id: 'm31', name: 'Uttapam', price: 119, category: 'Dosa', veg: true, rating: 4.2, prepTime: 12 },
    ],
    r8: [
        { id: 'm32', name: 'Steamed Momos', price: 99, category: 'Momos', veg: true, rating: 4.1, prepTime: 12 },
        { id: 'm33', name: 'Fried Momos', price: 119, category: 'Momos', veg: true, rating: 4.3, prepTime: 15 },
        { id: 'm34', name: 'Chicken Momos', price: 129, category: 'Momos', veg: false, rating: 4.4, prepTime: 15 },
    ],
    r9: [
        { id: 'm35', name: 'Chicken Roll', price: 99, category: 'Rolls', veg: false, rating: 4.3, prepTime: 8 },
        { id: 'm36', name: 'Paneer Roll', price: 89, category: 'Rolls', veg: true, rating: 4.1, prepTime: 8 },
        { id: 'm37', name: 'Egg Roll', price: 79, category: 'Rolls', veg: false, rating: 4.2, prepTime: 6 },
    ],
    r10: [
        { id: 'm38', name: 'Chocolate Sundae', price: 149, category: 'Ice Cream', veg: true, rating: 4.7, prepTime: 5 },
        { id: 'm39', name: 'Butterscotch Shake', price: 129, category: 'Shake', veg: true, rating: 4.5, prepTime: 5 },
    ],
    r11: [
        { id: 'm40', name: 'Chole Bhature', price: 129, category: 'Main', veg: true, rating: 4.6, prepTime: 12 },
        { id: 'm41', name: 'Rajma Chawal', price: 139, category: 'Main', veg: true, rating: 4.4, prepTime: 15 },
        { id: 'm42', name: 'Lassi', price: 59, category: 'Drinks', veg: true, rating: 4.5, prepTime: 3 },
    ],
    r12: [
        { id: 'm43', name: 'California Roll', price: 399, category: 'Sushi', veg: false, rating: 4.5, prepTime: 20 },
        { id: 'm44', name: 'Miso Soup', price: 149, category: 'Soup', veg: true, rating: 4.2, prepTime: 8 },
    ],
    r13: [
        { id: 'm45', name: 'Falafel Wrap', price: 199, category: 'Wraps', veg: true, rating: 4.3, prepTime: 10 },
        { id: 'm46', name: 'Shawarma', price: 179, category: 'Wraps', veg: false, rating: 4.5, prepTime: 12 },
    ],
    r14: [
        { id: 'm47', name: 'Masala Chai', price: 39, category: 'Tea', veg: true, rating: 4.7, prepTime: 5 },
        { id: 'm48', name: 'Samosa', price: 29, category: 'Snacks', veg: true, rating: 4.4, prepTime: 3 },
        { id: 'm49', name: 'Vada Pav', price: 39, category: 'Snacks', veg: true, rating: 4.3, prepTime: 3 },
    ],
    r15: [
        { id: 'm50', name: 'BBQ Chicken Pizza', price: 329, category: 'Pizza', veg: false, rating: 4.4, prepTime: 18 },
        { id: 'm51', name: 'Paneer Tikka Pizza', price: 299, category: 'Pizza', veg: true, rating: 4.3, prepTime: 18 },
    ],
};

const RIDERS = [
    { id: 'rid1', name: 'Rahul Kumar', location: { lat: 28.4600, lng: 77.0270 }, status: 'available', rating: 4.7, deliveries: 1250, vehicle: 'Bike' },
    { id: 'rid2', name: 'Amit Singh', location: { lat: 28.4650, lng: 77.0300 }, status: 'available', rating: 4.5, deliveries: 980, vehicle: 'Bike' },
    { id: 'rid3', name: 'Suresh Yadav', location: { lat: 28.4580, lng: 77.0250 }, status: 'on_delivery', rating: 4.8, deliveries: 1520, vehicle: 'Scooter' },
    { id: 'rid4', name: 'Vikram Raj', location: { lat: 28.4700, lng: 77.0350 }, status: 'available', rating: 4.3, deliveries: 650, vehicle: 'Bike' },
    { id: 'rid5', name: 'Deepak Mehra', location: { lat: 28.4560, lng: 77.0220 }, status: 'available', rating: 4.6, deliveries: 1100, vehicle: 'Scooter' },
    { id: 'rid6', name: 'Raj Patel', location: { lat: 28.4630, lng: 77.0310 }, status: 'available', rating: 4.4, deliveries: 870, vehicle: 'Bike' },
    { id: 'rid7', name: 'Karan Sharma', location: { lat: 28.4670, lng: 77.0280 }, status: 'on_delivery', rating: 4.9, deliveries: 2100, vehicle: 'Bike' },
    { id: 'rid8', name: 'Arun Nair', location: { lat: 28.4550, lng: 77.0230 }, status: 'available', rating: 4.2, deliveries: 430, vehicle: 'Scooter' },
];

// City road network for Dijkstra
const CITY_NODES = [
    { id: 'n1', name: 'Sector 29', lat: 28.4595, lng: 77.0266 },
    { id: 'n2', name: 'Sector 14', lat: 28.4650, lng: 77.0300 },
    { id: 'n3', name: 'DLF Phase 3', lat: 28.4700, lng: 77.0350 },
    { id: 'n4', name: 'Sector 56', lat: 28.4550, lng: 77.0200 },
    { id: 'n5', name: 'Golf Course Rd', lat: 28.4680, lng: 77.0320 },
    { id: 'n6', name: 'Sector 43', lat: 28.4570, lng: 77.0240 },
    { id: 'n7', name: 'MG Road', lat: 28.4640, lng: 77.0330 },
    { id: 'n8', name: 'Cyber Hub', lat: 28.4710, lng: 77.0370 },
    { id: 'n9', name: 'Huda Market', lat: 28.4610, lng: 77.0250 },
    { id: 'n10', name: 'Sector 47', lat: 28.4590, lng: 77.0220 },
    { id: 'n11', name: 'Galleria Mkt', lat: 28.4670, lng: 77.0340 },
    { id: 'n12', name: 'Sector 15', lat: 28.4630, lng: 77.0310 },
];

const CITY_EDGES = [
    { from: 'n1', to: 'n2', weight: 3, road: 'Sohna Road' },
    { from: 'n1', to: 'n9', weight: 2, road: 'Main Market Rd' },
    { from: 'n1', to: 'n6', weight: 4, road: 'Sector Rd' },
    { from: 'n2', to: 'n5', weight: 2, road: 'Golf Course Rd' },
    { from: 'n2', to: 'n12', weight: 1, road: 'NH-48' },
    { from: 'n3', to: 'n5', weight: 3, road: 'DLF Rd' },
    { from: 'n3', to: 'n8', weight: 2, road: 'Cyber City Rd' },
    { from: 'n4', to: 'n6', weight: 3, road: 'Sector Link' },
    { from: 'n4', to: 'n10', weight: 2, road: 'Inner Rd' },
    { from: 'n5', to: 'n7', weight: 2, road: 'MG Road Link' },
    { from: 'n5', to: 'n11', weight: 1, road: 'Galleria Link' },
    { from: 'n6', to: 'n9', weight: 2, road: 'Huda Link' },
    { from: 'n6', to: 'n10', weight: 3, road: 'South Rd' },
    { from: 'n7', to: 'n11', weight: 2, road: 'Market Rd' },
    { from: 'n7', to: 'n12', weight: 1, road: 'MG Connector' },
    { from: 'n8', to: 'n11', weight: 3, road: 'DLF Cyber' },
    { from: 'n9', to: 'n12', weight: 3, road: 'Sector Bridge' },
    { from: 'n10', to: 'n9', weight: 2, road: 'South Link' },
];

module.exports = { RESTAURANTS, MENUS, RIDERS, CITY_NODES, CITY_EDGES };
