/* ============================================================
   The Celia Bistro — Authentic Menu Dataset & Demo Seed Data
   Source of Truth: Uploaded original menu cards (3 pages)
   Cafe Address: Shop no G-14, besides Dominos Pizza,
                 Destination Center, Nanded, Pune, Maharashtra 411068
   ============================================================ */

window.CELIA_DATA = (function () {
  const RESTAURANT_DEFAULT = {
    name: 'The Celia Bistro',
    tagline: 'Artisanal Bistro, Wood-Fired Thin Crusts & Craft Coffee',
    address: 'Shop no G-14, besides Dominos Pizza, Destination Center, Nanded, Pune, Maharashtra 411068',
    phone: '[Phone number — update in Admin Settings]',
    instagram: '[Instagram handle — update in Admin Settings]',
    email: 'theceliabistro@owner.com',
    hours: '[Opening hours — update in Admin Settings]',
    currency: '₹',
    commissionSavingsRate: 28, // Demo comparison vs typical aggregator commissions
    taxRatePercent: 5,         // Demo GST percentage label (transparently noted as demo)
    deliveryFeeDemo: 40,
    demoNotice: 'Frontend demo using browser LocalStorage. Payments and notifications are simulated.'
  };

  const CATEGORIES = [
    { id: 'all', label: 'All Menu', short: 'All' },
    { id: 'burgers', label: 'Burgers', short: 'Burgers' },
    { id: 'veg-pizza', label: 'Veg Pizza (10" Thin Crust)', short: 'Veg Pizza' },
    { id: 'nonveg-pizza', label: 'Non-Veg Pizza (10" Thin Crust)', short: 'Non-Veg Pizza' },
    { id: 'pasta', label: 'Pasta', short: 'Pasta' },
    { id: 'mains', label: 'Mains', short: 'Mains' },
    { id: 'hot-beverages', label: 'Hot Beverages', short: 'Hot Coffee' },
    { id: 'frappuccino', label: 'Frappuccino', short: 'Frappe' },
    { id: 'iced-coffee', label: 'Iced Coffee', short: 'Iced Coffee' },
    { id: 'iced-tea', label: 'Iced Tea', short: 'Iced Tea' }
  ];

  // Authentic cropped images available inside assets/menu/
  const MENU_IMAGES = [
    { id: 'burger', label: 'Burger (Card 1)', path: 'assets/menu/burger.jpg' },
    { id: 'veg-pizza', label: 'Whole Veg Pizza (Card 1)', path: 'assets/menu/veg-pizza.jpg' },
    { id: 'pizza-slice', label: 'Pizza Slice (Card 1)', path: 'assets/menu/pizza-slice.jpg' },
    { id: 'pasta-lasagna', label: 'Baked Lasagna / Pasta (Card 3)', path: 'assets/menu/pasta-lasagna.jpg' },
    { id: 'mains-khow-suey', label: 'Mains Rice Platter (Card 3)', path: 'assets/menu/mains-khow-suey.jpg' },
    { id: 'mains-chicken-steak', label: 'Chicken Steak Plate (Card 3)', path: 'assets/menu/mains-chicken-steak.jpg' },
    { id: 'hot-coffee', label: 'Latte / Hot Coffee Cup (Card 2)', path: 'assets/menu/hot-coffee.jpg' },
    { id: 'iced-tea', label: 'Iced Tea Glass (Card 2)', path: 'assets/menu/iced-tea.jpg' },
    { id: 'none', label: 'Editorial Placeholder (No Photo)', path: '' }
  ];

  const FLAVOR_ADDONS = [
    { name: 'Vanilla Syrup', price: 30 },
    { name: 'Hazelnut Syrup', price: 30 },
    { name: 'Caramel Syrup', price: 30 },
    { name: 'Honey', price: 30 }
  ];

  const PASTA_PRAWNS_ADDON = [{ name: 'Add on Prawns', price: 135 }];

  // Exact 50 items extracted from the 3 uploaded menu card images.
  // Items with price: null were obscured by a Snipping Tool overlay on the Beverages card.
  const MENU_ITEMS = [
    // ---- BURGERS (Card 1) ----
    {
      id: 'item-garden-veg-burger',
      name: 'Garden Veg Burger',
      category: 'burgers',
      dietary: 'veg',
      price: 280,
      priceVariants: null,
      addons: [],
      description: 'Fresh vegetable patty-lettuce-melted cheese-layered with sauces-served with fries and dip.',
      tags: ['Popular'],
      featured: true,
      available: true,
      image: 'assets/menu/burger.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },
    {
      id: 'item-crispy-chicken-burger',
      name: 'Crispy Chicken Burger',
      category: 'burgers',
      dietary: 'non-veg',
      price: 320,
      priceVariants: null,
      addons: [],
      description: 'Crispy fried chicken-lettuce-melted cheese-layered with sauces-served with fries and dip.',
      tags: ['Popular'],
      featured: true,
      available: true,
      image: 'assets/menu/burger.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },

    // ---- VEG PIZZA - THIN CRUST (10 INCH) (Card 1) ----
    {
      id: 'item-margherita',
      name: 'Margherita',
      category: 'veg-pizza',
      dietary: 'veg',
      price: 325,
      priceVariants: null,
      addons: [],
      description: 'Tomato sauce, mozzarella cheese, tomato, fresh basil.',
      tags: ['Thin Crust (10 Inch)'],
      featured: true,
      available: true,
      image: 'assets/menu/veg-pizza.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },
    {
      id: 'item-tandoori-paneer-pizza',
      name: 'Tandoori Paneer Pizza',
      category: 'veg-pizza',
      dietary: 'veg',
      price: 395,
      priceVariants: null,
      addons: [],
      description: 'Tomato sauce, tandoori-marinated paneer, mozzarella cheese, onion, capsicum, tomato, coriander.',
      tags: ['Thin Crust (10 Inch)'],
      featured: false,
      available: true,
      image: 'assets/menu/veg-pizza.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },
    {
      id: 'item-garden-veg-pizza',
      name: 'Garden Veg Pizza',
      category: 'veg-pizza',
      dietary: 'veg',
      price: 395,
      priceVariants: null,
      addons: [],
      description: 'Tomato sauce, mozzarella cheese, zucchini, broccoli, bell pepper, black olives, jalapeños, sweet corn, onion.',
      tags: ['Thin Crust (10 Inch)'],
      featured: false,
      available: true,
      image: 'assets/menu/veg-pizza.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },
    {
      id: 'item-peri-peri-paneer-pizza',
      name: 'Peri-peri Paneer Pizza',
      category: 'veg-pizza',
      dietary: 'veg',
      price: 395,
      priceVariants: null,
      addons: [],
      description: 'Tomato sauce, mozzarella cheese, peri-peri-marinated paneer, red bell pepper, jalapeños, black olives, onion.',
      tags: ['Thin Crust (10 Inch)', 'Spicy'],
      featured: false,
      available: true,
      image: 'assets/menu/veg-pizza.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },
    {
      id: 'item-verdure-royale',
      name: 'Verdure Royale',
      category: 'veg-pizza',
      dietary: 'veg',
      price: 395,
      priceVariants: null,
      addons: [],
      description: 'Basil pesto sauce, mozzarella cheese, baby corn, black olives, broccoli, cherry tomatoes, spinach, bell pepper.',
      tags: ['Thin Crust (10 Inch)'],
      featured: false,
      available: true,
      image: 'assets/menu/veg-pizza.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },
    {
      id: 'item-creamy-spinach-mushroom-pizza',
      name: 'Creamy Spinach & Mushroom Pizza',
      category: 'veg-pizza',
      dietary: 'veg',
      price: 395,
      priceVariants: null,
      addons: [],
      description: 'Creamy spinach, caramelized onion, confit tomato, sauteed mushroom, wilted spinach, herbed cream cheese',
      tags: ['Thin Crust (10 Inch)', "Chef's Special"],
      featured: true,
      available: true,
      image: 'assets/menu/veg-pizza.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },

    // ---- NON-VEG PIZZA - THIN CRUST (10 INCH) (Card 1) ----
    {
      id: 'item-tandoori-chicken-pizza',
      name: 'Tandoori Chicken Pizza',
      category: 'nonveg-pizza',
      dietary: 'non-veg',
      price: 415,
      priceVariants: null,
      addons: [],
      description: 'Tomato sauce, mozzarella cheese, smoked tandoori-marinated chicken, onion, green chilli, coriander',
      tags: ['Thin Crust (10 Inch)', "Chef's Special"],
      featured: true,
      available: true,
      image: 'assets/menu/pizza-slice.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },
    {
      id: 'item-barbeque-chicken-pizza',
      name: 'Barbeque Chicken Pizza',
      category: 'nonveg-pizza',
      dietary: 'non-veg',
      price: 415,
      priceVariants: null,
      addons: [],
      description: 'Smoaky bbq sauce, bbq chicken, bell peppers, onion, tomato, mozzarella cheese',
      tags: ['Thin Crust (10 Inch)'],
      featured: false,
      available: true,
      image: 'assets/menu/pizza-slice.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },
    {
      id: 'item-jamaican-jerk-chicken-pizza',
      name: 'Jamaican Jerk Chicken Pizza',
      category: 'nonveg-pizza',
      dietary: 'non-veg',
      price: 415,
      priceVariants: null,
      addons: [],
      description: 'Tomato sauce, mozzarella cheese, jerk-marinated spiced chicken, onion, green bell pepper, tomato.',
      tags: ['Thin Crust (10 Inch)'],
      featured: false,
      available: true,
      image: 'assets/menu/pizza-slice.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },
    {
      id: 'item-pesto-chicken-pizza',
      name: 'Pesto Chicken Pizza',
      category: 'nonveg-pizza',
      dietary: 'non-veg',
      price: 415,
      priceVariants: null,
      addons: [],
      description: 'Basil pesto, mozzarella cheese, marinated chicken, sundried tomato, black olives.',
      tags: ['Thin Crust (10 Inch)'],
      featured: false,
      available: true,
      image: 'assets/menu/pizza-slice.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },
    {
      id: 'item-peri-peri-chicken-pizza',
      name: 'Peri-Peri Chicken Pizza',
      category: 'nonveg-pizza',
      dietary: 'non-veg',
      price: 415,
      priceVariants: null,
      addons: [],
      description: 'Tomato sauce, mozzarella cheese, peri-peri-marinated chicken, red bell pepper, jalapeños, black olives, onion.',
      tags: ['Thin Crust (10 Inch)', 'Spicy'],
      featured: false,
      available: true,
      image: 'assets/menu/pizza-slice.jpg',
      sourceCard: 'Burgers & Pizzas (Card 1)'
    },

    // ---- PASTA (Card 3 — Veg / Chicken + Add on Prawns ₹135) ----
    {
      id: 'item-alfredo-pasta',
      name: 'Alfredo',
      category: 'pasta',
      dietary: 'both',
      price: 365,
      priceVariants: [
        { label: 'Veg', price: 365, dietary: 'veg' },
        { label: 'Chicken', price: 445, dietary: 'non-veg' }
      ],
      addons: PASTA_PRAWNS_ADDON,
      description: 'Penne tossed in creamy white sauce, olives, bell pepper, broccoli, onion, capsicum garnished with parmesan cheese.',
      tags: ['Veg / Chicken'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Pasta',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-arrabbiata-pasta',
      name: 'Arrabbiata Red Sauce',
      category: 'pasta',
      dietary: 'both',
      price: 365,
      priceVariants: [
        { label: 'Veg', price: 365, dietary: 'veg' },
        { label: 'Chicken', price: 445, dietary: 'non-veg' }
      ],
      addons: PASTA_PRAWNS_ADDON,
      description: 'Penne tossed in spicy tangy tomato sauce, olives, bell pepper, broccoli, onion, capsicum garnished with parmesan cheese.',
      tags: ['Veg / Chicken', 'Spicy'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Pasta',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-aglio-e-olio',
      name: 'Spaghetti Aglio e Olio',
      category: 'pasta',
      dietary: 'both',
      price: 365,
      priceVariants: [
        { label: 'Veg', price: 365, dietary: 'veg' },
        { label: 'Chicken', price: 445, dietary: 'non-veg' }
      ],
      addons: PASTA_PRAWNS_ADDON,
      description: 'Spaghetti tossed with olive oil, sliced garlic, chilli flakes, parsley.',
      tags: ['Veg / Chicken'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Pasta',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-pesto-alla-genovese',
      name: 'Pesto Alla Genovese',
      category: 'pasta',
      dietary: 'both',
      price: 365,
      priceVariants: [
        { label: 'Veg', price: 365, dietary: 'veg' },
        { label: 'Chicken', price: 445, dietary: 'non-veg' }
      ],
      addons: PASTA_PRAWNS_ADDON,
      description: 'Penne coated in fresh basil pesto with garlic, pine nuts.',
      tags: ['Veg / Chicken'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Pasta',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-rose-pasta',
      name: 'Rose Pasta',
      category: 'pasta',
      dietary: 'both',
      price: 365,
      priceVariants: [
        { label: 'Veg', price: 365, dietary: 'veg' },
        { label: 'Chicken', price: 445, dietary: 'non-veg' }
      ],
      addons: PASTA_PRAWNS_ADDON,
      description: 'Penne in spicy-creamy tomato sauce, veggies, perfectly balanced between tangy and rich.',
      tags: ['Veg / Chicken'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Pasta',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-lasagna',
      name: 'Lasagna',
      category: 'pasta',
      dietary: 'both',
      price: 375,
      priceVariants: [
        { label: 'Veg', price: 375, dietary: 'veg' },
        { label: 'Chicken', price: 445, dietary: 'non-veg' }
      ],
      addons: PASTA_PRAWNS_ADDON,
      description: 'Layers of pasta, fresh vegetables and creamy cheese baked to perfection.',
      tags: ['Celia Special', 'Veg / Chicken'],
      featured: true,
      available: true,
      image: 'assets/menu/pasta-lasagna.jpg',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-mac-n-cheese',
      name: 'Mac N Cheese',
      category: 'pasta',
      dietary: 'both',
      price: 375,
      priceVariants: [
        { label: 'Veg', price: 375, dietary: 'veg' },
        { label: 'Chicken', price: 445, dietary: 'non-veg' }
      ],
      addons: PASTA_PRAWNS_ADDON,
      description: 'American-style, macaroni folded in a rich creamy blend of white Sauce and parmesan cheese baked to golden perfection.',
      tags: ['Veg / Chicken'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Pasta',
      sourceCard: 'Pasta & Mains (Card 3)'
    },

    // ---- MAINS (Card 3) ----
    {
      id: 'item-khow-suey',
      name: 'Khow Suey',
      category: 'mains',
      dietary: 'both',
      price: 399,
      priceVariants: [
        { label: 'Veg', price: 399, dietary: 'veg' },
        { label: 'Chicken', price: 449, dietary: 'non-veg' }
      ],
      addons: [],
      description: 'Coconut milk flavoured curry served with burnt garlic noodles and accompaniments.',
      tags: ['Veg / Chicken'],
      featured: true,
      available: true,
      image: 'assets/menu/mains-khow-suey.jpg',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-green-thai-curry',
      name: 'Green Thai Curry',
      category: 'mains',
      dietary: 'both',
      price: 399,
      priceVariants: [
        { label: 'Veg', price: 399, dietary: 'veg' },
        { label: 'Chicken', price: 449, dietary: 'non-veg' }
      ],
      addons: [],
      description: 'Aromatic green curry made with bold herbs, coconut milk and warming spices, served with basil rice.',
      tags: ['Veg / Chicken'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Mains',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-red-thai-curry',
      name: 'Red Thai Curry',
      category: 'mains',
      dietary: 'both',
      price: 399,
      priceVariants: [
        { label: 'Veg', price: 399, dietary: 'veg' },
        { label: 'Chicken', price: 449, dietary: 'non-veg' }
      ],
      addons: [],
      description: 'Spicy and fragrant red curry made with bold herbs, coconut milk and warming spices, served with basil rice.',
      tags: ['Veg / Chicken', 'Spicy'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Mains',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-chicken-steak',
      name: 'Chicken Steak',
      category: 'mains',
      dietary: 'non-veg',
      price: 420,
      priceVariants: null,
      addons: [],
      description: 'Juicy grilled chicken breast, sides like mashed potato & sauteed vegetables, chicken jus.',
      tags: [],
      featured: true,
      available: true,
      image: 'assets/menu/mains-chicken-steak.jpg',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-chicken-stroganoff',
      name: 'Chicken Stroganoff',
      category: 'mains',
      dietary: 'non-veg',
      price: 420,
      priceVariants: null,
      addons: [],
      description: 'Creamy savoury dish featuring chicken strips and mushrooms in a rich sauce served with fresh herbs rice.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Mains',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-aji-de-pollo',
      name: 'Aji De Pollo',
      category: 'mains',
      dietary: 'non-veg',
      price: 420,
      priceVariants: null,
      addons: [],
      description: 'A creamy, mildly spicy shredded chicken with a rich nutty flavour served with rice and fried potato.',
      tags: ["Chef's Special"],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Mains',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-peri-peri-cottage-cheese',
      name: 'Peri Peri Cottage Cheese with Rice',
      category: 'mains',
      dietary: 'veg',
      price: 420,
      priceVariants: null,
      addons: [],
      description: 'Grilled cottage cheese served with exotic vegetables, garlic butter rice and Creamy peri peri sauce',
      tags: ['Spicy'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Mains',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-grilled-peri-peri-chicken',
      name: 'Grilled Peri Peri Chicken with Rice',
      category: 'mains',
      dietary: 'non-veg',
      price: 420,
      priceVariants: null,
      addons: [],
      description: 'Chicken steak served with exotic vegetables, butter parsley rice and Creamy peri peri sauce',
      tags: ['Spicy'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Mains',
      sourceCard: 'Pasta & Mains (Card 3)'
    },
    {
      id: 'item-chicken-steak-mushroom',
      name: 'Chicken Steak with Creamy Mushroom Sauce',
      category: 'mains',
      dietary: 'non-veg',
      price: 420,
      priceVariants: null,
      addons: [],
      description: 'Chicken steak served with exotic vegetables, butter parsley rice and Creamy mushroom sauce',
      tags: [],
      featured: false,
      available: true,
      image: 'assets/menu/mains-chicken-steak.jpg',
      sourceCard: 'Pasta & Mains (Card 3)'
    },

    // ---- HOT BEVERAGES (Card 2 — all Veg) ----
    {
      id: 'item-espresso',
      name: 'Espresso',
      category: 'hot-beverages',
      dietary: 'veg',
      price: 90,
      priceVariants: null,
      addons: [],
      description: 'A bold, rich shot of finely ground coffee.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Hot Coffee',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-americano',
      name: 'Americano',
      category: 'hot-beverages',
      dietary: 'veg',
      price: 150,
      priceVariants: null,
      addons: [],
      description: 'Espresso diluted with hot water for a smooth, full-bodied cup.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Hot Coffee',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-cappuccino',
      name: 'Cappuccino',
      category: 'hot-beverages',
      dietary: 'veg',
      price: 190,
      priceVariants: null,
      addons: FLAVOR_ADDONS,
      description: 'Equal parts espresso, steamed milk, and foam.',
      tags: ['Flavor +₹30'],
      featured: true,
      available: true,
      image: 'assets/menu/hot-coffee.jpg',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-mocha',
      name: 'Mocha',
      category: 'hot-beverages',
      dietary: 'veg',
      price: 190,
      priceVariants: null,
      addons: [],
      description: 'Espresso mixed with chocolate and steamed milk for a rich, indulgent drink.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Hot Coffee',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-macchiato',
      name: 'Macchiato',
      category: 'hot-beverages',
      dietary: 'veg',
      price: 190,
      priceVariants: null,
      addons: [],
      description: 'A strong espresso "stained" with a touch of milk.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Hot Coffee',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-flat-white',
      name: 'Flat White',
      category: 'hot-beverages',
      dietary: 'veg',
      price: 190,
      priceVariants: null,
      addons: [],
      description: 'Velvety steamed milk poured over espresso for a smooth finish.',
      tags: [],
      featured: false,
      available: true,
      image: 'assets/menu/hot-coffee.jpg',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-latte',
      name: 'Latte',
      category: 'hot-beverages',
      dietary: 'veg',
      price: 210,
      priceVariants: null,
      addons: FLAVOR_ADDONS,
      description: 'Smooth espresso blended with creamy steamed milk.',
      tags: ['Flavor +₹30'],
      featured: false,
      available: true,
      image: 'assets/menu/hot-coffee.jpg',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-hot-chocolate',
      name: 'Hot Chocolate',
      category: 'hot-beverages',
      dietary: 'veg',
      price: 220,
      priceVariants: null,
      addons: [],
      description: 'Rich, creamy chocolate blended with steamed milk.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Hot Beverage',
      sourceCard: 'Beverages (Card 2)'
    },

    // ---- FRAPPUCCINO (Card 2 — all Veg) ----
    {
      id: 'item-mocha-frappe',
      name: 'Mocha Frappe',
      category: 'frappuccino',
      dietary: 'veg',
      price: 220,
      priceVariants: null,
      addons: [],
      description: 'Blended coffee with rich chocolate and ice, topped creamy and smooth.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Frappuccino',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-hazelnut-frappe',
      name: 'Hazelnut Frappe',
      category: 'frappuccino',
      dietary: 'veg',
      price: 220,
      priceVariants: null,
      addons: [],
      description: 'Icy blended coffee infused with nutty hazelnut flavor.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Frappuccino',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-caramel-frappe',
      name: 'Caramel Frappe',
      category: 'frappuccino',
      dietary: 'veg',
      price: 220,
      priceVariants: null,
      addons: [],
      description: 'Smooth blended coffee with sweet caramel and ice.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Frappuccino',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-vanilla-frappe',
      name: 'Vanilla Frappe',
      category: 'frappuccino',
      dietary: 'veg',
      price: 220,
      priceVariants: null,
      addons: [],
      description: 'Creamy vanilla-flavored blended coffee, chilled to perfection.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Frappuccino',
      sourceCard: 'Beverages (Card 2)'
    },

    // ---- ICED COFFEE (Card 2 — all Veg; 3 obscured prices flagged honestly) ----
    {
      id: 'item-classic-cold-coffee',
      name: 'Classic Cold Coffee',
      category: 'iced-coffee',
      dietary: 'veg',
      price: 90,
      priceVariants: null,
      addons: [],
      description: 'Smooth blended coffee served chilled with milk.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Iced Coffee',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-thick-cold-coffee',
      name: 'Thick Cold Coffee',
      category: 'iced-coffee',
      dietary: 'veg',
      price: 105,
      priceVariants: null,
      addons: [],
      description: 'Rich, creamy cold coffee with a thicker, indulgent texture.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Iced Coffee',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-iced-americano',
      name: 'Iced Americano',
      category: 'iced-coffee',
      dietary: 'veg',
      price: 150,
      priceVariants: null,
      addons: [],
      description: 'Espresso poured over ice and cold water for a crisp, bold taste',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Iced Coffee',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-iced-mocha',
      name: 'Iced Mocha',
      category: 'iced-coffee',
      dietary: 'veg',
      price: 190,
      priceVariants: null,
      addons: [],
      description: 'Chilled espresso blended with chocolate and milk.',
      tags: [],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Iced Coffee',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-iced-latte',
      name: 'Iced Latte',
      category: 'iced-coffee',
      dietary: 'veg',
      price: null,
      pricePending: true,
      priceNote: 'Price obscured on uploaded menu card — set in Admin Menu Management',
      priceVariants: null,
      addons: [],
      description: 'Smooth espresso with cold milk served over ice.',
      tags: ['Price TBC'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Iced Coffee',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-tonic-espresso',
      name: 'Tonic Espresso',
      category: 'iced-coffee',
      dietary: 'veg',
      price: null,
      pricePending: true,
      priceNote: 'Price obscured on uploaded menu card — set in Admin Menu Management',
      priceVariants: null,
      addons: [],
      description: 'Espresso poured over chilled tonic a bright, refreshing twist.',
      tags: ['Price TBC'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Iced Coffee',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-vietnamese-cold-coffee',
      name: 'Vietnamese Cold Coffee',
      category: 'iced-coffee',
      dietary: 'veg',
      price: null,
      pricePending: true,
      priceNote: 'Price obscured on uploaded menu card — set in Admin Menu Management',
      priceVariants: null,
      addons: [],
      description: 'Strong brewed coffee sweetened with condensed milk and served over ice.',
      tags: ['Price TBC'],
      featured: false,
      available: true,
      image: '',
      placeholderType: 'Iced Coffee',
      sourceCard: 'Beverages (Card 2)'
    },

    // ---- ICED TEA (Card 2 — all Veg) ----
    {
      id: 'item-peach-iced-tea',
      name: 'Peach Iced Tea',
      category: 'iced-tea',
      dietary: 'veg',
      price: 180,
      priceVariants: null,
      addons: [],
      description: '',
      tags: [],
      featured: false,
      available: true,
      image: 'assets/menu/iced-tea.jpg',
      sourceCard: 'Beverages (Card 2)'
    },
    {
      id: 'item-lemon-iced-tea',
      name: 'Lemon Iced Tea',
      category: 'iced-tea',
      dietary: 'veg',
      price: 180,
      priceVariants: null,
      addons: [],
      description: '',
      tags: [],
      featured: false,
      available: true,
      image: 'assets/menu/iced-tea.jpg',
      sourceCard: 'Beverages (Card 2)'
    }
  ];

  // Demo restaurant tables (clearly marked as sample setup)
  const DEFAULT_TABLES = [
    { id: 'T01', label: 'Table 01', capacity: 2, zone: 'Window French Doors', status: 'Occupied' },
    { id: 'T02', label: 'Table 02', capacity: 4, zone: 'Main Dining', status: 'Available' },
    { id: 'T03', label: 'Table 03', capacity: 4, zone: 'Main Dining', status: 'Reserved' },
    { id: 'T04', label: 'Table 04', capacity: 2, zone: 'Coffee Bar', status: 'Available' },
    { id: 'T05', label: 'Table 05', capacity: 6, zone: 'Shuttered Wall Alcove', status: 'Available' },
    { id: 'T06', label: 'Table 06', capacity: 4, zone: 'Main Dining', status: 'Available' }
  ];

  function isoDaysAgo(daysAgo, hour, minute) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  }

  function dateDaysFromNow(daysAhead) {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().slice(0, 10);
  }

  // Clearly marked SAMPLE demo orders using only exact extracted menu items & prices
  const SAMPLE_ORDERS = [
    {
      id: 'CB-2041',
      isSample: true,
      customerName: 'Aarav Kulkarni',
      phone: '98220 00101',
      orderType: 'Dine-in',
      tableId: 'T01',
      deliveryAddress: '',
      paymentMethod: 'Pay at Counter',
      specialInstructions: 'Extra chilli flakes on the side.',
      status: 'Preparing',
      createdAt: isoDaysAgo(0, 18, 20),
      items: [
        { itemId: 'item-tandoori-chicken-pizza', name: 'Tandoori Chicken Pizza', variant: null, addons: [], unitPrice: 415, qty: 1 },
        { itemId: 'item-cappuccino', name: 'Cappuccino', variant: null, addons: [{ name: 'Hazelnut Syrup', price: 30 }], unitPrice: 220, qty: 2 }
      ],
      subtotal: 855,
      tax: 0,
      deliveryFee: 0,
      total: 855
    },
    {
      id: 'CB-2040',
      isSample: true,
      customerName: 'Meera Deshmukh',
      phone: '98220 00102',
      orderType: 'Takeaway',
      tableId: '',
      deliveryAddress: '',
      paymentMethod: 'Pay at Counter',
      specialInstructions: 'Pack dips separately.',
      status: 'Ready',
      createdAt: isoDaysAgo(0, 17, 10),
      items: [
        { itemId: 'item-garden-veg-burger', name: 'Garden Veg Burger', variant: null, addons: [], unitPrice: 280, qty: 2 },
        { itemId: 'item-peach-iced-tea', name: 'Peach Iced Tea', variant: null, addons: [], unitPrice: 180, qty: 1 }
      ],
      subtotal: 740,
      tax: 0,
      deliveryFee: 0,
      total: 740
    },
    {
      id: 'CB-2039',
      isSample: true,
      customerName: 'Rohan Joshi',
      phone: '98220 00103',
      orderType: 'Home Delivery (demo)',
      tableId: '',
      deliveryAddress: 'Nanded City, Pune 411041 (Demo Address)',
      paymentMethod: 'Cash on Delivery',
      specialInstructions: 'Call on arrival.',
      status: 'Pending',
      createdAt: isoDaysAgo(0, 19, 5),
      items: [
        { itemId: 'item-lasagna', name: 'Lasagna', variant: 'Chicken', addons: [], unitPrice: 445, qty: 1 },
        { itemId: 'item-creamy-spinach-mushroom-pizza', name: 'Creamy Spinach & Mushroom Pizza', variant: null, addons: [], unitPrice: 395, qty: 1 }
      ],
      subtotal: 840,
      tax: 0,
      deliveryFee: 40,
      total: 880
    },
    {
      id: 'CB-2038',
      isSample: true,
      customerName: 'Sneha Patil',
      phone: '98220 00104',
      orderType: 'Dine-in',
      tableId: 'T02',
      deliveryAddress: '',
      paymentMethod: 'Pay at Counter',
      specialInstructions: '',
      status: 'Completed',
      createdAt: isoDaysAgo(1, 20, 15),
      items: [
        { itemId: 'item-khow-suey', name: 'Khow Suey', variant: 'Veg', addons: [], unitPrice: 399, qty: 1 },
        { itemId: 'item-margherita', name: 'Margherita', variant: null, addons: [], unitPrice: 325, qty: 1 },
        { itemId: 'item-mocha-frappe', name: 'Mocha Frappe', variant: null, addons: [], unitPrice: 220, qty: 2 }
      ],
      subtotal: 1164,
      tax: 0,
      deliveryFee: 0,
      total: 1164
    },
    {
      id: 'CB-2037',
      isSample: true,
      customerName: 'Kabir Nair',
      phone: '98220 00105',
      orderType: 'Takeaway',
      tableId: '',
      deliveryAddress: '',
      paymentMethod: 'Pay at Counter',
      specialInstructions: '',
      status: 'Completed',
      createdAt: isoDaysAgo(2, 13, 45),
      items: [
        { itemId: 'item-chicken-steak', name: 'Chicken Steak', variant: null, addons: [], unitPrice: 420, qty: 1 },
        { itemId: 'item-classic-cold-coffee', name: 'Classic Cold Coffee', variant: null, addons: [], unitPrice: 90, qty: 2 }
      ],
      subtotal: 600,
      tax: 0,
      deliveryFee: 0,
      total: 600
    },
    {
      id: 'CB-2036',
      isSample: true,
      customerName: 'Priya Gokhale',
      phone: '98220 00106',
      orderType: 'Dine-in',
      tableId: 'T05',
      deliveryAddress: '',
      paymentMethod: 'Pay at Counter',
      specialInstructions: 'Less spicy.',
      status: 'Completed',
      createdAt: isoDaysAgo(3, 19, 30),
      items: [
        { itemId: 'item-alfredo-pasta', name: 'Alfredo', variant: 'Chicken', addons: [{ name: 'Add on Prawns', price: 135 }], unitPrice: 580, qty: 1 },
        { itemId: 'item-crispy-chicken-burger', name: 'Crispy Chicken Burger', variant: null, addons: [], unitPrice: 320, qty: 1 },
        { itemId: 'item-lemon-iced-tea', name: 'Lemon Iced Tea', variant: null, addons: [], unitPrice: 180, qty: 2 }
      ],
      subtotal: 1260,
      tax: 0,
      deliveryFee: 0,
      total: 1260
    }
  ];

  const SAMPLE_RESERVATIONS = [
    {
      id: 'RSV-501',
      isSample: true,
      name: 'Neha Kulkarni',
      phone: '98220 00201',
      date: dateDaysFromNow(0),
      time: '20:00',
      guests: 4,
      tableId: 'T03',
      requests: 'Quiet corner near the shuttered wall, anniversary dinner.',
      status: 'Approved',
      createdAt: isoDaysAgo(1, 14, 0)
    },
    {
      id: 'RSV-502',
      isSample: true,
      name: 'Vikram Sawant',
      phone: '98220 00202',
      date: dateDaysFromNow(1),
      time: '19:00',
      guests: 2,
      tableId: 'T01',
      requests: 'Window French door seating if available.',
      status: 'Pending',
      createdAt: isoDaysAgo(0, 12, 30)
    },
    {
      id: 'RSV-503',
      isSample: true,
      name: 'Ananya Shinde',
      phone: '98220 00203',
      date: dateDaysFromNow(2),
      time: '13:00',
      guests: 6,
      tableId: 'T05',
      requests: 'Birthday brunch gathering.',
      status: 'Pending',
      createdAt: isoDaysAgo(0, 15, 10)
    }
  ];

  return {
    RESTAURANT_DEFAULT,
    CATEGORIES,
    MENU_IMAGES,
    MENU_ITEMS,
    DEFAULT_TABLES,
    SAMPLE_ORDERS,
    SAMPLE_RESERVATIONS,
    ADMIN_CREDENTIALS: {
      email: 'theceliabistro@owner.com',
      password: 'theceliabistro@123'
    }
  };
})();
